//! Tauri command handlers exposed to the frontend.
use crate::state::{AppState, FullscreenTarget, HitRegion, EVENT_PET_SETTINGS, EVENT_UPDATE_PROGRESS};
use crate::store;
use serde_json::{json, Value};
use std::fs;
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Emitter, Manager};

static DOWNLOAD_CANCEL: AtomicBool = AtomicBool::new(false);

fn main_window(app: &tauri::AppHandle) -> Result<tauri::WebviewWindow, String> {
    app.get_webview_window("main")
        .ok_or_else(|| "window not found".to_string())
}

#[tauri::command]
pub fn get_state(state: tauri::State<'_, AppState>) -> Result<Value, String> {
    // Use live memory filled at startup / by the host poll. Reloading pet-ui.json
    // onto defaults would wipe breed/scale/sounds when the host wrote a partial patch.
    let settings = state.settings.lock().unwrap().clone();
    let mut frame = state.frame.lock().unwrap();
    frame.seq = state.next_frame_seq();
    frame.paused = settings.paused;
    frame.privacy = settings.privacy_mode;
    frame.permissions.supported = true;
    frame.permissions.listener_running = state.input_running.load(Ordering::Relaxed);
    Ok(json!({
        "settings": settings,
        "input": frame.clone(),
        "hidden": state.hidden.load(Ordering::Relaxed),
        "exposed": state.exposed.load(Ordering::Relaxed),
    }))
}

#[tauri::command]
pub fn get_settings_state(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
) -> Result<Value, String> {
    let settings = store::load(&app);
    // Frontend accepts only "zh" or "en".
    let system_language = "zh".to_string();
    let mut settings_value = serde_json::to_value(&settings).map_err(|e| e.to_string())?;
    if let Some(obj) = settings_value.as_object_mut() {
        obj.insert("systemLanguage".into(), json!(system_language));
    }
    let frame = state.frame.lock().unwrap();
    let status = json!({
        "permissions": {
            "inputMonitoring": true,
            "accessibility": true,
            "supported": true,
            "listenerRunning": state.input_running.load(Ordering::Relaxed),
            "message": ""
        },
        "paused": settings.paused,
        "systemPrivacy": frame.system_privacy,
    });
    drop(frame);
    Ok(json!({ "settings": settings_value, "systemLanguage": system_language, "status": status }))
}

#[tauri::command]
pub fn update_settings(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
    patch: Value,
) -> Result<Value, String> {
    let mut current = serde_json::to_value(store::load(&app)).map_err(|e| e.to_string())?;
    if let (Some(dst), Some(src)) = (current.as_object_mut(), patch.as_object()) {
        for (k, v) in src {
            dst.insert(k.clone(), v.clone());
        }
    }
    let settings: crate::state::Settings = serde_json::from_value(current).map_err(|e| e.to_string())?;
    store::save(&app, &settings)?;
    *state.settings.lock().unwrap() = settings.clone();
    {
        let mut frame = state.frame.lock().unwrap();
        frame.paused = settings.paused;
        frame.privacy = settings.privacy_mode;
    }
    app.emit(EVENT_PET_SETTINGS, &settings).map_err(|e| e.to_string())?;
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_ignore_cursor_events(settings.click_through);
        let _ = window.set_always_on_top(settings.always_on_top);
    }
    // Let the host settings page show the values the pet is actually using.
    let _ = store::publish_state(&app, &settings);
    Ok(serde_json::to_value(settings).unwrap())
}

/// Preferences written by the host settings page. The pet merges them into its own.
#[tauri::command]
pub fn read_host_pet_settings() -> Option<Value> {
    store::read_host_settings()
}

/// Current preferences, so the host settings page can display them.
#[tauri::command]
pub fn publish_host_pet_settings(app: tauri::AppHandle) -> Result<(), String> {
    let settings = store::load(&app);
    store::publish_state(&app, &settings)
}

#[tauri::command]
pub fn set_hit_regions(state: tauri::State<'_, AppState>, regions: Vec<HitRegion>) -> Result<(), String> {
    *state.regions.lock().unwrap() = regions;
    Ok(())
}

#[tauri::command]
pub fn request_permission(state: tauri::State<'_, AppState>, kind: String) -> Result<Value, String> {
    // Windows has no macOS-style TCC prompts: the low-level hook needs no consent dialog.
    let mut permissions = state.frame.lock().unwrap().permissions.clone();
    permissions.supported = true;
    permissions.input_monitoring = true;
    permissions.accessibility = true;
    permissions.listener_running = state.input_running.load(Ordering::Relaxed);
    if kind == "accessibility" {
        permissions.accessibility = true;
    }
    Ok(serde_json::to_value(permissions).unwrap())
}

#[tauri::command]
pub fn open_privacy_settings(kind: String) -> Result<(), String> {
    let target = if kind.contains("accessibility") {
        "ms-settings:easeofaccess-eyecontrol"
    } else {
        "ms-settings:privacy"
    };
    std::process::Command::new("cmd")
        .args(["/C", "start", "", target])
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn begin_drag(window: tauri::Window) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

/// Release manifest endpoints. Point these at your own release feed to enable
/// self-update; leaving them unreachable simply reports "no update available".
const UPDATE_MANIFEST_URLS: [&str; 2] = [
    "https://gitee.com/chingyim/mimi/raw/master/latest.json",
    "https://raw.githubusercontent.com/Chingyim/Mimi/main/latest.json",
];

#[tauri::command]
pub async fn check_update() -> Result<Value, String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|e| e.to_string())?;
    for url in UPDATE_MANIFEST_URLS {
        if let Ok(response) = client.get(url).send().await {
            if response.status().is_success() {
                if let Ok(json) = response.json::<Value>().await {
                    return Ok(json);
                }
            }
        }
    }
    // No reachable manifest: report "up to date" instead of an error so the
    // About panel does not show a failure banner on every check.
    Ok(json!({
        "available": false,
        "version": env!("CARGO_PKG_VERSION"),
        "file": "",
        "notes": "",
        "size": 0,
        "current": env!("CARGO_PKG_VERSION"),
    }))
}

#[tauri::command]
pub async fn download_update(
    app: tauri::AppHandle,
    file: String,
) -> Result<Value, String> {
    DOWNLOAD_CANCEL.store(false, Ordering::Relaxed);
    let dir = app.path().download_dir().map_err(|e| e.to_string())?;
    let _ = fs::create_dir_all(&dir);
    // Only accept a plain file name from the remote manifest; never allow path separators.
    let name = std::path::Path::new(&file)
        .file_name()
        .and_then(|n| n.to_str())
        .filter(|n| !n.is_empty() && !n.contains('/') && !n.contains('\\'))
        .unwrap_or("Mimi-update.exe")
        .to_string();
    let path = dir.join(&name);
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| e.to_string())?;
    let mut response = client.get(&file).send().await.map_err(|e| e.to_string())?;
    let total = response.content_length().unwrap_or(0);
    let mut downloaded = 0u64;
    let mut f = fs::File::create(&path).map_err(|e| e.to_string())?;
    use std::io::Write;
    while let Some(chunk) = response.chunk().await.map_err(|e| e.to_string())? {
        if DOWNLOAD_CANCEL.load(Ordering::Relaxed) {
            let _ = fs::remove_file(&path);
            return Err("Update canceled".into());
        }
        f.write_all(&chunk).map_err(|e| e.to_string())?;
        downloaded += chunk.len() as u64;
        let _ = app.emit(
            EVENT_UPDATE_PROGRESS,
            json!({ "downloaded": downloaded, "total": total }),
        );
    }
    Ok(json!({ "path": path.to_string_lossy().to_string() }))
}

#[tauri::command]
pub fn cancel_update() -> Result<(), String> {
    DOWNLOAD_CANCEL.store(true, Ordering::Relaxed);
    Ok(())
}

#[tauri::command]
pub fn reveal_download(path: String) -> Result<(), String> {
    std::process::Command::new("explorer.exe")
        .arg(format!("/select,{path}"))
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn open_link(url: String) -> Result<(), String> {
    std::process::Command::new("cmd")
        .args(["/C", "start", "", &url])
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn autostart_enabled(app: tauri::AppHandle) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    Ok(app.autolaunch().is_enabled().unwrap_or(false))
}

#[tauri::command]
pub fn set_autostart(app: tauri::AppHandle, enabled: bool) -> Result<(), String> {
    use tauri_plugin_autostart::ManagerExt;
    if enabled {
        app.autolaunch().enable().map_err(|e| e.to_string())?
    } else {
        app.autolaunch().disable().map_err(|e| e.to_string())?
    }
    Ok(())
}

#[tauri::command]
pub fn diag_note(app: tauri::AppHandle, note: String) -> Result<(), String> {
    store::append_log(&app, &note)
}

#[tauri::command]
pub fn show_pet_menu(app: tauri::AppHandle) -> Result<(), String> {
    crate::menu::show_pet_menu_at_cursor(&app)
}

#[tauri::command]
pub fn pet_hidden(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    Ok(state.hidden.load(Ordering::Relaxed))
}

#[tauri::command]
pub fn set_pet_hidden(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
    hidden: bool,
) -> Result<(), String> {
    state.hidden.store(hidden, Ordering::Relaxed);
    let window = main_window(&app)?;
    if hidden {
        window.hide().map_err(|e| e.to_string())?;
        let _ = app.emit(crate::state::EVENT_PET_ACTION, "hide");
    } else {
        window.show().map_err(|e| e.to_string())?;
        let _ = app.emit(crate::state::EVENT_PET_ACTION, "show");
    }
    let _ = app.emit(crate::state::EVENT_PANEL_STATUS, status_snapshot(&state));
    Ok(())
}

fn status_snapshot(state: &tauri::State<'_, AppState>) -> Value {
    let settings = state.settings.lock().unwrap();
    let frame = state.frame.lock().unwrap();
    json!({
        "permissions": {
            "inputMonitoring": true,
            "accessibility": true,
            "supported": true,
            "listenerRunning": state.input_running.load(Ordering::Relaxed),
            "message": ""
        },
        "paused": settings.paused,
        "systemPrivacy": frame.system_privacy,
    })
}

#[tauri::command]
pub fn pick_fullscreen_app() -> Result<Option<FullscreenTarget>, String> {
    let file = rfd::FileDialog::new()
        .add_filter("Applications", &["exe"])
        .pick_file();
    Ok(file.map(|path| {
        let name = path
            .file_stem()
            .map(|s| s.to_string_lossy().to_string())
            .unwrap_or_default();
        let dir = path.parent().map(|p| p.to_string_lossy().to_string()).unwrap_or_default();
        FullscreenTarget {
            id: path.to_string_lossy().to_string(),
            name: name.clone(),
            dir,
            app_name: name.clone(),
            title: name,
            path: path.to_string_lossy().to_string(),
            enabled: true,
        }
    }))
}

#[tauri::command]
pub fn list_running_apps() -> Result<Vec<FullscreenTarget>, String> {
    let output = std::process::Command::new("tasklist")
        .args(["/FO", "CSV", "/NH"])
        .output()
        .map_err(|e| e.to_string())?;
    let text = String::from_utf8_lossy(&output.stdout);
    let mut result = Vec::new();
    for line in text.lines() {
        let name = line.split(',').next().unwrap_or("").trim_matches('"').to_string();
        if !name.is_empty() {
            result.push(FullscreenTarget {
                id: name.clone(),
                name: name.clone(),
                dir: String::new(),
                app_name: name.clone(),
                title: name,
                path: String::new(),
                enabled: false,
            });
        }
    }
    Ok(result)
}

#[tauri::command]
pub fn reset_position(app: tauri::AppHandle) -> Result<(), String> {
    let window = main_window(&app)?;
    window
        .set_position(tauri::Position::Logical(tauri::LogicalPosition {
            x: 230.0,
            y: 405.0,
        }))
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn reset_window_bounds(app: tauri::AppHandle, width: u32, height: u32) -> Result<(), String> {
    let window = main_window(&app)?;
    window
        .set_size(tauri::Size::Logical(tauri::LogicalSize { width: width as f64, height: height as f64 }))
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn quit_app(app: tauri::AppHandle) -> Result<(), String> {
    app.exit(0);
    Ok(())
}
