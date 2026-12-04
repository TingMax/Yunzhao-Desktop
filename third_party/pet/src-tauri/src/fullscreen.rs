//! Hide the pet while a full-screen / borderless game covers the screen.
use crate::state::{AppState, EVENT_PET_ACTION};
use std::sync::atomic::Ordering;
use tauri::{Emitter, Manager};
use windows::Win32::Foundation::{HWND, RECT};
use windows::Win32::Graphics::Gdi::{
    GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONULL,
};
use windows::Win32::UI::Shell::SHQueryUserNotificationState;
use windows::Win32::UI::WindowsAndMessaging::{
    GetForegroundWindow, GetWindowLongW, GetWindowRect, GetWindowThreadProcessId, IsIconic,
    IsWindowVisible, GWL_STYLE, WS_CAPTION, WS_THICKFRAME,
};

fn covers_monitor(hwnd: HWND) -> bool {
    unsafe {
        if !IsWindowVisible(hwnd).as_bool() || IsIconic(hwnd).as_bool() {
            return false;
        }
        let style = GetWindowLongW(hwnd, GWL_STYLE);
        if style & (WS_CAPTION.0 as i32 | WS_THICKFRAME.0 as i32) != 0 {
            return false;
        }
        let monitor = MonitorFromWindow(hwnd, MONITOR_DEFAULTTONULL);
        if monitor.is_invalid() {
            return false;
        }
        let mut mi = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        if !GetMonitorInfoW(monitor, &mut mi).as_bool() {
            return false;
        }
        let mut frame = RECT::default();
        if GetWindowRect(hwnd, &mut frame).is_err() {
            return false;
        }
        frame.left <= mi.rcMonitor.left + 2
            && frame.top <= mi.rcMonitor.top + 2
            && frame.right >= mi.rcMonitor.right - 2
            && frame.bottom >= mi.rcMonitor.bottom - 2
    }
}

fn exclusive_fullscreen() -> bool {
    unsafe {
        match SHQueryUserNotificationState() {
            // QUNS_RUNNING_D3D_FULL_SCREEN == 3
            Ok(state) => state.0 == 3,
            Err(_) => false,
        }
    }
}

fn foreground_fullscreen(our_pid: u32) -> bool {
    if exclusive_fullscreen() {
        return true;
    }
    unsafe {
        let fg = GetForegroundWindow();
        if fg.0.is_null() {
            return false;
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(fg, Some(&mut pid));
        if pid == 0 || pid == our_pid {
            return false;
        }
        covers_monitor(fg)
    }
}

/// Poll fullscreen coverage and tuck the pet when the user asked for it.
pub fn watch(app: tauri::AppHandle) {
    std::thread::spawn(move || {
        let our_pid = std::process::id();
        let mut auto_hidden = false;
        loop {
            std::thread::sleep(std::time::Duration::from_millis(750));
            let state = app.state::<AppState>();
            let enabled = state.settings.lock().unwrap().hide_in_fullscreen;
            let user_hidden = state.hidden.load(Ordering::Relaxed);
            if !enabled {
                if auto_hidden && !user_hidden {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                    }
                    state.exposed.store(true, Ordering::Relaxed);
                    let _ = app.emit(EVENT_PET_ACTION, "exposed");
                }
                auto_hidden = false;
                continue;
            }
            if user_hidden {
                continue;
            }
            let covered = foreground_fullscreen(our_pid);
            if covered && !auto_hidden {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.hide();
                }
                state.exposed.store(false, Ordering::Relaxed);
                let _ = app.emit(EVENT_PET_ACTION, "occluded");
                auto_hidden = true;
            } else if !covered && auto_hidden {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                }
                state.exposed.store(true, Ordering::Relaxed);
                let _ = app.emit(EVENT_PET_ACTION, "exposed");
                auto_hidden = false;
            }
        }
    });
}
