//! Shared data contracts: persisted settings, input frames and hit regions.
use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Mutex;

pub const EVENT_PET_INPUT: &str = "pet-input";
pub const EVENT_PET_SETTINGS: &str = "pet-settings";
pub const EVENT_PET_ACTION: &str = "pet-action";
pub const EVENT_UPDATE_PROGRESS: &str = "update-progress";
pub const EVENT_PANEL_STATUS: &str = "panel-status";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FullscreenTarget {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub dir: String,
    #[serde(default)]
    pub app_name: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub path: String,
    #[serde(default)]
    pub enabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub language: String,
    pub keyboard_sound: bool,
    pub mouse_sound: bool,
    pub keyboard_tone: String,
    pub mouse_tone: String,
    pub keyboard_volume: u8,
    pub mouse_volume: u8,
    pub keyboard_layout: String,
    pub breed: String,
    pub handover_animation: bool,
    pub duel_voice: bool,
    pub scale: f64,
    pub show_key_labels: bool,
    pub show_key_bubbles: bool,
    pub privacy_mode: bool,
    pub paused: bool,
    pub click_through: bool,
    pub always_on_top: bool,
    pub show_on_all_spaces: bool,
    pub reduced_motion: bool,
    pub hide_in_fullscreen: bool,
    pub fullscreen_targets: Vec<FullscreenTarget>,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            language: "zh".into(),
            keyboard_sound: false,
            mouse_sound: false,
            keyboard_tone: "mx-blue".into(),
            mouse_tone: "crisp".into(),
            keyboard_volume: 100,
            mouse_volume: 100,
            keyboard_layout: "us".into(),
            breed: "black".into(),
            handover_animation: true,
            duel_voice: true,
            scale: 1.0,
            show_key_labels: true,
            show_key_bubbles: true,
            privacy_mode: false,
            paused: false,
            click_through: false,
            always_on_top: true,
            show_on_all_spaces: true,
            reduced_motion: false,
            hide_in_fullscreen: true,
            fullscreen_targets: vec![],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Permissions {
    pub input_monitoring: bool,
    pub accessibility: bool,
    pub supported: bool,
    pub listener_running: bool,
    pub message: String,
}

impl Default for Permissions {
    fn default() -> Self {
        Self {
            input_monitoring: true,
            accessibility: true,
            supported: true,
            listener_running: false,
            message: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Cursor {
    pub x: i32,
    pub y: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Pulse {
    pub id: u64,
    pub code: String,
    pub at_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InputFrame {
    pub caps_lock: bool,
    pub seq: u64,
    pub keys: Vec<String>,
    pub buttons: Vec<String>,
    pub cursor: Cursor,
    pub pulses: Vec<Pulse>,
    pub privacy: bool,
    pub typing_active: bool,
    pub system_privacy: bool,
    pub paused: bool,
    pub permissions: Permissions,
}

impl Default for InputFrame {
    fn default() -> Self {
        Self {
            caps_lock: false,
            seq: 0,
            keys: vec![],
            buttons: vec![],
            cursor: Cursor { x: 0, y: 0 },
            pulses: vec![],
            privacy: false,
            typing_active: false,
            system_privacy: false,
            paused: false,
            permissions: Permissions::default(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HitRegion {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    #[serde(default)]
    pub action: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SavedPosition {
    pub x: i32,
    pub y: i32,
    #[serde(default)]
    pub monitor: Option<String>,
}

pub struct AppState {
    pub settings: Mutex<Settings>,
    pub frame: Mutex<InputFrame>,
    pub regions: Mutex<Vec<HitRegion>>,
    pub hidden: AtomicBool,
    pub exposed: AtomicBool,
    pub input_running: AtomicBool,
    pub pulse_seq: AtomicU64,
    pub frame_seq: AtomicU64,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            settings: Mutex::new(Settings::default()),
            frame: Mutex::new(InputFrame::default()),
            regions: Mutex::new(Vec::new()),
            hidden: AtomicBool::new(false),
            exposed: AtomicBool::new(true),
            input_running: AtomicBool::new(false),
            pulse_seq: AtomicU64::new(0),
            frame_seq: AtomicU64::new(0),
        }
    }
}

impl AppState {
    pub fn next_pulse_id(&self) -> u64 {
        self.pulse_seq.fetch_add(1, Ordering::Relaxed) + 1
    }
    pub fn next_frame_seq(&self) -> u64 {
        self.frame_seq.fetch_add(1, Ordering::Relaxed) + 1
    }
}
