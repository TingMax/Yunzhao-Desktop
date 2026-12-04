//! Tray icon, right-click context menu and settings window management.
use crate::commands;
use crate::state::AppState;
use serde_json::json;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, WebviewWindowBuilder};

const ID_SETTINGS: &str = "settings";
const ID_PAUSE: &str = "pause";
const ID_PRIVACY: &str = "privacy";
const ID_CLICKTHROUGH: &str = "clickthrough";
const ID_RESET: &str = "reset";
const ID_SWAP_BLACK: &str = "swap-black";
const ID_SWAP_SIAMESE: &str = "swap-siamese";
const ID_SWAP_ZONGZI: &str = "swap-huangzongzi";
const ID_QUIT: &str = "quit";

/// Build the menu used both by the tray and by right-clicking the pet.
fn build_menu(app: &AppHandle) -> Result<Menu<tauri::Wry>, Box<dyn std::error::Error>> {
    let settings = MenuItem::with_id(app, ID_SETTINGS, "设置...", true, None::<&str>)?;
    let pause = MenuItem::with_id(app, ID_PAUSE, "暂停 / 继续", true, None::<&str>)?;
    let privacy = MenuItem::with_id(app, ID_PRIVACY, "切换隐私模式", true, None::<&str>)?;
    let clickthrough = MenuItem::with_id(app, ID_CLICKTHROUGH, "切换鼠标穿透", true, None::<&str>)?;
    let reset = MenuItem::with_id(app, ID_RESET, "重置桌宠位置", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;

    let black = MenuItem::with_id(app, ID_SWAP_BLACK, "黑猫", true, None::<&str>)?;
    let siamese = MenuItem::with_id(app, ID_SWAP_SIAMESE, "暹罗猫", true, None::<&str>)?;
    let zongzi = MenuItem::with_id(app, ID_SWAP_ZONGZI, "黄粽子", true, None::<&str>)?;
    let breeds = Submenu::with_items(app, "换猫", true, &[&black, &siamese, &zongzi])?;

    let sep2 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, ID_QUIT, "退出 Mimi", true, None::<&str>)?;

    let menu = Menu::with_items(
        app,
        &[&settings, &sep1, &pause, &privacy, &clickthrough, &reset, &breeds, &sep2, &quit],
    )?;
    Ok(menu)
}

fn hosted_by_yunzhao() -> bool {
    std::env::var_os("YUNZHAO_HOST").is_some()
}

/// When Yunzhao hosts the pet, open the host settings page instead of a second
/// settings window that duplicates the same controls.
fn open_host_pet_settings() -> bool {
    let Ok(exe) = std::env::current_exe() else {
        return false;
    };
    let Some(dir) = exe.parent() else {
        return false;
    };
    // Development: .../Yunzhao/Pet/yunzhao-pet.exe → .../Yunzhao/Settings/
    // Packaged: same relative layout beside the pet binary.
    let candidates = [
        dir.join("..").join("Settings").join("Yunzhao.Settings.exe"),
        dir.join("Yunzhao.Settings.exe"),
        dir.join("Settings").join("Yunzhao.Settings.exe"),
    ];
    for path in candidates {
        if !path.is_file() {
            continue;
        }
        match std::process::Command::new(&path)
            .args(["--page", "pet"])
            .spawn()
        {
            Ok(_) => return true,
            Err(e) => eprintln!("open Yunzhao settings: {e}"),
        }
    }
    false
}

/// Create (or focus) the settings window.
pub fn open_settings(app: &AppHandle) {
    if hosted_by_yunzhao() && open_host_pet_settings() {
        return;
    }

    // Decide a position near the pet window before creating/showing settings.
    let (x, y): (f64, f64) = match app.get_webview_window("main").and_then(|w| w.outer_position().ok()) {
        Some(pos) => {
            // Place settings just to the right of the pet, clamped into a sane area.
            let px = pos.x as f64 + 590.0;
            let py = (pos.y as f64).max(40.0);
            (px, py)
        }
        None => (200.0, 120.0),
    };

    if let Some(window) = app.get_webview_window(ID_SETTINGS) {
        let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition { x, y }));
        let _ = window.show();
        let _ = window.set_focus();
        return;
    }
    match WebviewWindowBuilder::new(app, ID_SETTINGS, tauri::WebviewUrl::App("settings.html".into()))
        .title("Mimi 设置")
        .inner_size(900.0, 640.0)
        .position(x, y)
        .resizable(true)
        .visible(true)
        .build()
    {
        Ok(_) => {}
        Err(e) => eprintln!("Mimi settings window: {e}"),
    }
}

fn handle_menu_event(app: &AppHandle, id: &str) {
    let state = app.state::<AppState>();
    match id {
        ID_SETTINGS => {
            open_settings(app);
            return;
        }
        ID_QUIT => {
            app.exit(0);
            return;
        }
        ID_PAUSE | ID_PRIVACY | ID_CLICKTHROUGH => {
            let patch = match id {
                ID_PAUSE => {
                    let next = !state.settings.lock().unwrap().paused;
                    json!({ "paused": next })
                }
                ID_PRIVACY => {
                    let next = !state.settings.lock().unwrap().privacy_mode;
                    json!({ "privacyMode": next })
                }
                ID_CLICKTHROUGH => {
                    let next = !state.settings.lock().unwrap().click_through;
                    if let Some(w) = app.get_webview_window("main") {
                        let _ = w.set_ignore_cursor_events(next);
                    }
                    json!({ "clickThrough": next })
                }
                _ => unreachable!(),
            };
            let _ = commands::update_settings(app.clone(), state, patch);
        }
        ID_RESET => {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.set_position(tauri::Position::Logical(tauri::LogicalPosition {
                    x: 230.0,
                    y: 405.0,
                }));
            }
        }
        ID_SWAP_BLACK | ID_SWAP_SIAMESE | ID_SWAP_ZONGZI => {
            let breed = match id {
                ID_SWAP_SIAMESE => "siamese",
                ID_SWAP_ZONGZI => "huangzongzi",
                _ => "black",
            };
            let _ = commands::update_settings(app.clone(), state, json!({ "breed": breed }));
        }
        _ => {}
    }
}

pub fn setup_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let menu = build_menu(app)?;
    let menu_for_events = menu.clone();

    // Global handler: covers BOTH tray menu and popup (right-click cat) menu.
    app.on_menu_event(|app, event| {
        handle_menu_event(app, event.id().as_ref());
    });

    let _tray = TrayIconBuilder::with_id("mossling-tray")
        .icon(app.default_window_icon().ok_or("no default icon")?.clone())
        .menu(&menu)
        .show_menu_on_left_click(false)
        .show_menu_on_right_click(true)
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                // Left-clicking the tray icon opens Settings directly.
                open_settings(tray.app_handle());
            }
        })
        .build(app)?;

    // Store the menu so right-clicking the pet can pop it at the cursor.
    app.state::<AppState>(); // ensure state exists
    MENU.set(menu_for_events).ok();
    Ok(())
}

use std::sync::OnceLock;
static MENU: OnceLock<Menu<tauri::Wry>> = OnceLock::new();

/// Called by the `show_pet_menu` command when the user right-clicks the cat.
pub fn show_pet_menu_at_cursor(app: &AppHandle) -> Result<(), String> {
    let Some(window) = app.get_webview_window("main") else {
        return Err("window not found".into());
    };
    use tauri::menu::ContextMenu;
    let native_window = window.as_ref().window().clone();
    let menu = MENU.get().ok_or("menu not initialized")?;

    // popup_at expects coordinates relative to the window's top-left corner.
    // Use the real OS cursor position minus the window origin for reliability.
    #[cfg(windows)]
    {
        use windows::Win32::Foundation::POINT;
        let mut pt = POINT { x: 0, y: 0 };
        unsafe { windows::Win32::UI::WindowsAndMessaging::GetCursorPos(&mut pt) }
            .map_err(|e| e.to_string())?;
        let origin = window.outer_position().map_err(|e| e.to_string())?;
        let rel = tauri::PhysicalPosition {
            x: pt.x - origin.x,
            y: pt.y - origin.y,
        };
        return menu.popup_at(native_window, rel).map_err(|e| e.to_string());
    }
    #[allow(unreachable_code)]
    {
        let position = window.cursor_position().map_err(|e| e.to_string())?;
        menu.popup_at(native_window, position).map_err(|e| e.to_string())
    }
}
