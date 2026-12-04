//! Windows low-level keyboard/mouse hooks, emitting pet-input frames.
//! IMPORTANT: hooks must always call CallNextHookEx so keystrokes/clicks
//! continue to reach every other application (never swallow input here).
use crate::state::{AppState, Cursor, InputFrame, Permissions, Pulse, EVENT_PET_INPUT};
use serde_json::json;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Instant, SystemTime, UNIX_EPOCH};
use tauri::{Emitter, Manager};
use windows::Win32::Foundation::{LPARAM, LRESULT, POINT, WPARAM};
use windows::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_CAPITAL};
use windows::Win32::UI::WindowsAndMessaging::{
    CallNextHookEx, GetCursorPos, GetMessageW, SetWindowsHookExW,
    TranslateMessage, DispatchMessageW, UnhookWindowsHookEx, KBDLLHOOKSTRUCT,
    MSG, MSLLHOOKSTRUCT, WH_KEYBOARD_LL, WH_MOUSE_LL, WM_KEYDOWN, WM_KEYUP, WM_LBUTTONDOWN,
    WM_LBUTTONUP, WM_MBUTTONDOWN, WM_MBUTTONUP, WM_MOUSEMOVE, WM_MOUSEWHEEL, WM_RBUTTONDOWN,
    WM_RBUTTONUP, WM_SYSKEYDOWN, WM_SYSKEYUP, WM_XBUTTONDOWN, WM_XBUTTONUP,
};

static APP: OnceLock<tauri::AppHandle> = OnceLock::new();
static HOOK_STATE: OnceLock<Arc<HookState>> = OnceLock::new();
static RUNNING: AtomicBool = AtomicBool::new(false);

struct HookState {
    keys: Mutex<Vec<String>>,
    buttons: Mutex<Vec<String>>,
    cursor: Mutex<Cursor>,
    last_move: Mutex<Instant>,
}

fn key_name(vk: u32) -> String {
    let name = match vk {
        0x08 => "Backspace", 0x09 => "Tab", 0x0D => "Enter", 0x10 => "Shift",
        0x11 => "Control", 0x12 => "Alt", 0x13 => "Pause", 0x14 => "CapsLock",
        0x1B => "Escape", 0x20 => "Space", 0x21 => "PageUp", 0x22 => "PageDown",
        0x23 => "End", 0x24 => "Home", 0x25 => "ArrowLeft", 0x26 => "ArrowUp",
        0x27 => "ArrowRight", 0x28 => "ArrowDown", 0x2D => "Insert", 0x2E => "Delete",
        0x30..=0x39 => return format!("Digit{}", vk - 0x30),
        0x41..=0x5A => return format!("Key{}", (vk as u8 as char).to_ascii_uppercase()),
        0x60..=0x69 => return format!("NumPad{}", vk - 0x60),
        0x70..=0x7B => return format!("F{}", vk - 0x6F),
        0x90 => "NumLock", 0x91 => "ScrollLock", 0xA0 => "ShiftLeft", 0xA1 => "ShiftRight",
        0xA2 => "ControlLeft", 0xA3 => "ControlRight", 0xA4 => "AltLeft", 0xA5 => "AltRight",
        0xBA => "Semicolon", 0xBB => "Equal", 0xBC => "Comma", 0xBD => "Minus",
        0xBE => "Period", 0xBF => "Slash", 0xC0 => "Backquote",
        0xDB => "BracketLeft", 0xDC => "Backslash", 0xDD => "BracketRight", 0xDE => "Quote",
        _ => return format!("Key{vk:#04x}"),
    };
    name.to_string()
}

/// Screen cursor → logical coords relative to the pet window's top-left.
/// The renderer treats cursor as scene/window space (eyes look from the cat's
/// face). Absolute screen pixels made the gaze orbit a fixed desktop point.
fn cursor_relative_to_pet(app: &tauri::AppHandle, absolute: Cursor) -> Cursor {
    let Some(window) = app.get_webview_window("main") else {
        return absolute;
    };
    let Ok(origin) = window.outer_position() else {
        return absolute;
    };
    let scale = window.scale_factor().unwrap_or(1.0).max(0.1);
    Cursor {
        x: ((absolute.x as f64 - origin.x as f64) / scale).round() as i32,
        y: ((absolute.y as f64 - origin.y as f64) / scale).round() as i32,
    }
}

/// Build ONE self-consistent frame from shared hook state.
/// `pulse_code` is the single event that just happened (key press or mouse button).
fn emit_frame(pulse_code: Option<&str>) {
    let (Some(app), Some(hook)) = (APP.get(), HOOK_STATE.get()) else { return };

    let settings = app.state::<AppState>().settings.lock().unwrap().clone();
    let keys = hook.keys.lock().unwrap().clone();
    let buttons = hook.buttons.lock().unwrap().clone();
    let cursor = cursor_relative_to_pet(app, hook.cursor.lock().unwrap().clone());
    let input_running = app.state::<AppState>().input_running.load(Ordering::Relaxed);
    let seq = app.state::<AppState>().next_frame_seq();
    let caps = unsafe { GetAsyncKeyState(VK_CAPITAL.0 as i32) } & 1 != 0;

    let pulses: Vec<Pulse> = pulse_code
        .map(|code| {
            let st = app.state::<AppState>();
            Pulse {
                id: st.next_pulse_id(),
                code: code.to_string(),
                at_ms: SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_millis() as u64,
            }
        })
        .into_iter()
        .collect();

    // Privacy mode uses typingActive for the paw-tap path; keys held means typing.
    let typing_active = !keys.is_empty();
    let frame = InputFrame {
        caps_lock: caps,
        seq,
        privacy: settings.privacy_mode,
        typing_active,
        system_privacy: false,
        paused: settings.paused,
        permissions: Permissions {
            input_monitoring: true,
            accessibility: true,
            supported: true,
            listener_running: input_running,
            message: String::new(),
        },
        keys,
        buttons,
        cursor,
        pulses,
    };
    let _ = app.emit(EVENT_PET_INPUT, json!(frame));
}

unsafe extern "system" fn keyboard_hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    // Record state first, pass the key on immediately, then emit. Emitting into
    // Tauri before CallNextHookEx stalled every app's keyboard when the pet was busy.
    let mut pulse: Option<Option<String>> = None;
    if code >= 0 {
        let msg = wparam.0 as u32;
        if msg == 0x0008 {
            // WM_KILLFOCUS never arrives on WH_KEYBOARD_LL; kept as a no-op clear.
            if let Some(hook) = HOOK_STATE.get() {
                hook.keys.lock().unwrap().clear();
                hook.buttons.lock().unwrap().clear();
            }
        } else if matches!(msg, WM_KEYDOWN | WM_SYSKEYDOWN | WM_KEYUP | WM_SYSKEYUP) {
            let info = &*(lparam.0 as *const KBDLLHOOKSTRUCT);
            let name = key_name(info.vkCode);
            let down = matches!(msg, WM_KEYDOWN | WM_SYSKEYDOWN);
            if let Some(hook) = HOOK_STATE.get() {
                let mut keys = hook.keys.lock().unwrap();
                if down {
                    if !keys.contains(&name) {
                        keys.push(name.clone());
                    }
                    pulse = Some(Some(name));
                } else {
                    keys.retain(|k| k != &name);
                    pulse = Some(None);
                }
            }
        }
    }
    let next = CallNextHookEx(None, code, wparam, lparam);
    if let Some(code) = pulse {
        emit_frame(code.as_deref());
    }
    next
}

unsafe extern "system" fn mouse_hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    let mut pulse: Option<Option<&str>> = None;
    let mut emit_move = false;
    if code >= 0 {
        let msg = wparam.0 as u32;
        if msg == WM_MOUSEMOVE {
            if let Some(hook) = HOOK_STATE.get() {
                let mut pt = POINT { x: 0, y: 0 };
                let _ = GetCursorPos(&mut pt);
                *hook.cursor.lock().unwrap() = Cursor { x: pt.x, y: pt.y };
                let mut last = hook.last_move.lock().unwrap();
                if last.elapsed().as_millis() >= 30 {
                    *last = Instant::now();
                    emit_move = true;
                }
            }
        } else {
            let (btn, down, pulse_code): (Option<&str>, bool, Option<&str>) = match msg {
                WM_LBUTTONDOWN => (Some("MouseLeft"), true, Some("MouseLeft")),
                WM_LBUTTONUP => (Some("MouseLeft"), false, None),
                WM_RBUTTONDOWN => (Some("MouseRight"), true, Some("MouseRight")),
                WM_RBUTTONUP => (Some("MouseRight"), false, None),
                WM_MBUTTONDOWN => (Some("MouseMiddle"), true, Some("MouseMiddle")),
                WM_MBUTTONUP => (Some("MouseMiddle"), false, None),
                WM_XBUTTONDOWN => (Some("MouseForward"), true, Some("MouseForward")),
                WM_XBUTTONUP => (Some("MouseForward"), false, None),
                WM_MOUSEWHEEL => {
                    let info = &*(lparam.0 as *const MSLLHOOKSTRUCT);
                    let delta = (info.mouseData >> 16) as i16;
                    (None, true, Some(if delta > 0 { "WheelUp" } else { "WheelDown" }))
                }
                _ => (None, false, None),
            };
            if let Some(hook) = HOOK_STATE.get() {
                if let Some(b) = btn {
                    let mut buttons = hook.buttons.lock().unwrap();
                    if down {
                        if !buttons.contains(&b.to_string()) {
                            buttons.push(b.to_string());
                        }
                    } else {
                        buttons.retain(|x| x != b);
                    }
                }
            }
            if btn.is_some() || pulse_code.is_some() {
                pulse = Some(pulse_code);
            }
        }
    }
    let next = CallNextHookEx(None, code, wparam, lparam);
    if emit_move {
        emit_frame(None);
    } else if let Some(code) = pulse {
        emit_frame(code);
    }
    next
}

pub fn start(app: tauri::AppHandle) {
    if RUNNING.swap(true, Ordering::SeqCst) {
        return;
    }
    let _ = APP.set(app.clone());
    let _ = HOOK_STATE.set(Arc::new(HookState {
        keys: Mutex::new(Vec::new()),
        buttons: Mutex::new(Vec::new()),
        cursor: Mutex::new(Cursor { x: 0, y: 0 }),
        last_move: Mutex::new(Instant::now()),
    }));
    std::thread::spawn(|| {
        unsafe {
            let keyboard = SetWindowsHookExW(WH_KEYBOARD_LL, Some(keyboard_hook), None, 0).ok();
            let mouse = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_hook), None, 0).ok();
            if keyboard.is_some() && mouse.is_some() {
                if let Some(app) = APP.get() {
                    app.state::<AppState>()
                        .input_running
                        .store(true, Ordering::Relaxed);
                }
            }
            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).as_bool() {
                let _ = TranslateMessage(&msg);
                let _ = DispatchMessageW(&msg);
            }
            if let Some(k) = keyboard {
                if !k.is_invalid() {
                    let _ = UnhookWindowsHookEx(k);
                }
            }
            if let Some(m) = mouse {
                if !m.is_invalid() {
                    let _ = UnhookWindowsHookEx(m);
                }
            }
        }
        RUNNING.store(false, Ordering::Relaxed);
    });
}
