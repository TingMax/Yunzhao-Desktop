//! Persistence for the pet preferences and the daily log files.
//!
//! Preferences live next to the host application's other modules so the
//! Yunzhao settings page can read and write them directly:
//!   %LOCALAPPDATA%\Yunzhao\pet-ui.json       written by the settings page
//!   %LOCALAPPDATA%\Yunzhao\pet-ui-state.json written by the pet, read back by the page
use crate::state::{SavedPosition, Settings};
use serde_json::{json, Value};
use std::fs;
use std::path::PathBuf;
use tauri::AppHandle;

/// Folder shared with the host application.
pub fn host_dir() -> Result<PathBuf, String> {
    let base = std::env::var("LOCALAPPDATA")
        .map_err(|_| "LOCALAPPDATA is not set.".to_string())?;
    let dir = PathBuf::from(base).join("Yunzhao");
    fs::create_dir_all(&dir).map_err(|e| format!("Cannot create settings folder: {e}"))?;
    Ok(dir)
}

/// Preferences file shared with the settings page.
pub fn settings_path(_app: &AppHandle) -> Result<PathBuf, String> {
    Ok(host_dir()?.join("pet-ui.json"))
}

/// State file the settings page reads back to show current values.
pub fn state_path() -> Result<PathBuf, String> {
    Ok(host_dir()?.join("pet-ui-state.json"))
}

fn apply_json(target: &mut Value, source: &Value) {
    if let (Some(dst), Some(src)) = (target.as_object_mut(), source.as_object()) {
        for (key, value) in src {
            // The settings page writes a timestamp alongside the edits; it is
            // not a preference and must not leak into the settings struct.
            if key == "at" {
                continue;
            }
            dst.insert(key.clone(), value.clone());
        }
    }
}

pub fn load(app: &AppHandle) -> Settings {
    let path = match settings_path(app) {
        Ok(p) => p,
        Err(e) => {
            eprintln!("Pet uses default preferences: {e}");
            return Settings::default();
        }
    };
    let text = match fs::read_to_string(&path) {
        Ok(t) => t,
        Err(_) => return Settings::default(),
    };
    let value: Value = match serde_json::from_str(&text) {
        Ok(v) => v,
        Err(e) => {
            eprintln!("Cannot read settings: {e}");
            return Settings::default();
        }
    };
    // Accepts both the flat layout and the wrapped { "settings": {...} } layout.
    let inner = value.get("settings").cloned().unwrap_or(value);
    let mut settings = serde_json::to_value(Settings::default()).unwrap();
    if let (Some(dst), Some(src)) = (settings.as_object_mut(), inner.as_object()) {
        for (key, v) in src {
            if dst.contains_key(key) {
                dst.insert(key.clone(), v.clone());
            }
        }
    }
    serde_json::from_value(settings).unwrap_or_default()
}

pub fn save(app: &AppHandle, settings: &Settings) -> Result<(), String> {
    let path = settings_path(app)?;
    let mut value: Value = match fs::read_to_string(&path) {
        Ok(text) => serde_json::from_str(&text).unwrap_or_else(|_| json!({})),
        Err(_) => json!({}),
    };
    apply_json(&mut value, &serde_json::to_value(settings).map_err(|e| e.to_string())?);
    fs::write(&path, serde_json::to_string_pretty(&value).map_err(|e| e.to_string())?)
        .map_err(|e| format!("Cannot save settings: {e}"))
}

/// Publish the current preferences so the settings page can display them.
pub fn publish_state(_app: &AppHandle, settings: &Settings) -> Result<(), String> {
    let path = state_path()?;
    let text = serde_json::to_string(settings).map_err(|e| e.to_string())?;
    fs::write(path, text).map_err(|e| e.to_string())
}

/// Read the preferences the settings page has written, if any.
pub fn read_host_settings() -> Option<Value> {
    let text = std::fs::read_to_string(host_dir().ok()?.join("pet-ui.json")).ok()?;
    serde_json::from_str(&text).ok()
}

/// Full preferences the pet last published for the host settings page.
pub fn load_from_state() -> Option<Settings> {
    let text = fs::read_to_string(state_path().ok()?).ok()?;
    serde_json::from_str(&text).ok()
}

pub fn append_log(_app: &AppHandle, note: &str) -> Result<(), String> {
    let dir = host_dir()?.join("logs");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let today = chrono_like_today();
    let path = dir.join(format!("{today}.log"));
    use std::io::Write;
    let mut file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(path)
        .map_err(|e| e.to_string())?;
    writeln!(file, "{note}").map_err(|e| e.to_string())
}

fn chrono_like_today() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let days = secs / 86400;
    // Civil date from days since epoch (Howard Hinnant algorithm), sufficient for log naming.
    let z = days as i64 + 719468;
    let era = if z >= 0 { z } else { z - 146096 } / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = mp + if mp < 10 { 3 } else { -9 };
    let year = y + if m <= 2 { 1 } else { 0 };
    format!("{year:04}-{m:02}-{d:02}")
}

/// Read a saved pet position from the settings file, if any.
pub fn load_position(app: &AppHandle) -> Option<SavedPosition> {
    let path = settings_path(app).ok()?;
    let text = fs::read_to_string(path).ok()?;
    let value: Value = serde_json::from_str(&text).ok()?;
    // Position may live in the wrapped layout or at the top level of a flat file.
    let holder = value.get("position").unwrap_or(&value);
    serde_json::from_value(holder.clone()).ok()
}

/// Persist pet position without touching the settings object.
pub fn save_position(app: &AppHandle, pos: &SavedPosition) -> Result<(), String> {
    let path = settings_path(app)?;
    let mut value: Value = match fs::read_to_string(&path) {
        Ok(text) => serde_json::from_str(&text).unwrap_or_else(|_| json!({})),
        Err(_) => json!({}),
    };
    if let Some(obj) = value.as_object_mut() {
        obj.insert("position".into(), serde_json::to_value(pos).map_err(|e| e.to_string())?);
    }
    fs::write(path, serde_json::to_string_pretty(&value).map_err(|e| e.to_string())?)
        .map_err(|e| e.to_string())
}
