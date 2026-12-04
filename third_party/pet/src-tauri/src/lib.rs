//! Yunzhao Pet — a desktop companion that follows your keyboard and mouse.
//!
//! Assembles the app: registers commands, wires the input hooks to the frontend,
//! manages the always-on-top pet window and the tray menu.
//!
//! The pet runs as a child process of the Yunzhao desktop app. Preferences are
//! shared with the host settings page through files under %LOCALAPPDATA%\Yunzhao.
mod commands;
mod fullscreen;
mod input;
mod menu;
mod state;
mod store;

use state::AppState;
use tauri::{Emitter, Manager};

/// Settings written by the host settings page are picked up by this poll.
fn watch_host_settings(app: tauri::AppHandle) {
    let path = match store::settings_path(&app) {
        Ok(p) => p,
        Err(_) => return,
    };
    let mut last = std::fs::metadata(&path)
        .and_then(|m| m.modified())
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_nanos());
    let mut last_at: i64 = 0;
    let mut applied_at = std::collections::HashMap::<String, i64>::new();

    std::thread::spawn(move || loop {
        std::thread::sleep(std::time::Duration::from_secs(2));
        let stamp = std::fs::metadata(&path)
            .and_then(|m| m.modified())
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_nanos());
        if stamp.is_none() || stamp == last {
            continue;
        }
        last = stamp;

        // Partial patch from the host: only keys present in the file. Reloading
        // Settings::default() for missing keys wiped breed/scale/sounds.
        let Some(patch) = store::read_host_settings() else { continue };
        let at = patch.get("at").and_then(|v| v.as_i64()).unwrap_or(0);
        if at != 0 && at == last_at {
            continue;
        }
        if at != 0 {
            last_at = at;
        }
        let take = |key: &str, map: &mut std::collections::HashMap<String, i64>| -> bool {
            if at != 0 && map.get(key) == Some(&at) {
                return false;
            }
            if at != 0 {
                map.insert(key.to_string(), at);
            }
            true
        };
        if patch.get("quitPet").and_then(|v| v.as_bool()) == Some(true) && take("quitPet", &mut applied_at) {
            app.exit(0);
            continue;
        }
        if patch.get("resetPosition").and_then(|v| v.as_bool()) == Some(true) && take("resetPosition", &mut applied_at) {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_position(tauri::Position::Logical(tauri::LogicalPosition {
                    x: 230.0,
                    y: 405.0,
                }));
            }
        }

        let settings = {
            let state = app.state::<AppState>();
            let mut guard = state.settings.lock().unwrap();
            let mut value = serde_json::to_value(&*guard).unwrap_or_default();
            if let (Some(dst), Some(src)) = (value.as_object_mut(), patch.as_object()) {
                for (key, v) in src {
                    if key == "at" || key == "quitPet" || key == "resetPosition" {
                        continue;
                    }
                    if dst.contains_key(key) {
                        dst.insert(key.clone(), v.clone());
                    }
                }
            }
            let next: state::Settings = serde_json::from_value(value).unwrap_or_else(|_| guard.clone());
            *guard = next.clone();
            next
        };
        {
            let state = app.state::<AppState>();
            let mut frame = state.frame.lock().unwrap();
            frame.paused = settings.paused;
            frame.privacy = settings.privacy_mode;
        }
        let _ = app.emit(state::EVENT_PET_SETTINGS, &settings);
        apply_window_prefs(&app, &settings);
        let _ = store::publish_state(&app, &settings);
    });
}

fn apply_window_prefs(app: &tauri::AppHandle, settings: &state::Settings) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let _ = window.set_ignore_cursor_events(settings.click_through);
    let _ = window.set_always_on_top(settings.always_on_top);
}

pub fn run() {
    // Yunzhao owns the process while YUNZHAO_HOST is set; do not also register
    // a logon autostart that would bring the pet back after the host killed it.
    let hosted = std::env::var_os("YUNZHAO_HOST").is_some();
    let mut builder = tauri::Builder::default();
    if !hosted {
        builder = builder.plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ));
    }
    builder
        .manage(AppState::default())
        .setup(|app| {
            let handle = app.handle().clone();
            // Prefer the full state the pet last published; fall back to a host
            // patch merged onto defaults (first run / missing state file).
            let settings = store::load_from_state().unwrap_or_else(|| store::load(&handle));
            let initial = settings.clone();
            *app.state::<AppState>().settings.lock().unwrap() = settings.clone();

            if let Some(window) = app.get_webview_window("main") {
                apply_window_prefs(&handle, &settings);
                // Restore the pet's last position, if one was saved.
                // Guard against positions that are off-screen (monitor changed / removed).
                if let Some(pos) = store::load_position(&handle) {
                    let (x, y) = (pos.x as f64, pos.y as f64);
                    let valid = window
                        .available_monitors()
                        .ok()
                        .and_then(|monitors| {
                            monitors.into_iter().find(|m| {
                                let p = m.position();
                                let s = m.size();
                                x >= p.x as f64 - 50.0
                                    && y >= p.y as f64 - 50.0
                                    && x <= (p.x as f64 + s.width as f64) - 50.0
                                    && y <= (p.y as f64 + s.height as f64) - 50.0
                            })
                        })
                        .is_some();
                    if valid {
                        let _ = window.set_position(tauri::Position::Logical(
                            tauri::LogicalPosition { x, y },
                        ));
                    }
                }
                // Persist position whenever the user drags the pet.
                let save_handle = handle.clone();
                window.on_window_event(move |event| {
                    if let tauri::WindowEvent::Moved(pos) = event {
                        let _ = store::save_position(
                            &save_handle,
                            &state::SavedPosition {
                                x: pos.x,
                                y: pos.y,
                                monitor: None,
                            },
                        );
                    }
                });
            }
            menu::setup_tray(&handle)?;
            input::start(handle.clone());
            watch_host_settings(handle.clone());
            fullscreen::watch(handle.clone());
            // Publish the starting values so the host settings page can show them.
            let _ = store::publish_state(&handle, &initial);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_state,
            commands::get_settings_state,
            commands::update_settings,
            commands::read_host_pet_settings,
            commands::publish_host_pet_settings,
            commands::set_hit_regions,
            commands::request_permission,
            commands::open_privacy_settings,
            commands::begin_drag,
            commands::check_update,
            commands::download_update,
            commands::cancel_update,
            commands::reveal_download,
            commands::open_link,
            commands::autostart_enabled,
            commands::set_autostart,
            commands::diag_note,
            commands::show_pet_menu,
            commands::pet_hidden,
            commands::set_pet_hidden,
            commands::pick_fullscreen_app,
            commands::list_running_apps,
            commands::reset_position,
            commands::reset_window_bounds,
            commands::quit_app,
        ])
        .run(tauri::generate_context!())
        .expect("Yunzhao Pet could not start");
}
