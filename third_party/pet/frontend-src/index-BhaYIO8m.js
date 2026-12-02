(function () {
    const t = document.createElement("link").relList;
    if (t && t.supports && t.supports("modulepreload")) return;
    for (const i of document.querySelectorAll('link[rel="modulepreload"]'))
        o(i);
    new MutationObserver((i) => {
        for (const a of i)
            if (a.type === "childList")
                for (const c of a.addedNodes)
                    c.tagName === "LINK" && c.rel === "modulepreload" && o(c);
    }).observe(document, { childList: !0, subtree: !0 });
    function n(i) {
        const a = {};
        return (
            i.integrity && (a.integrity = i.integrity),
            i.referrerPolicy && (a.referrerPolicy = i.referrerPolicy),
            i.crossOrigin === "use-credentials"
                ? (a.credentials = "include")
                : i.crossOrigin === "anonymous"
                  ? (a.credentials = "omit")
                  : (a.credentials = "same-origin"),
            a
        );
    }
    function o(i) {
        if (i.ep) return;
        i.ep = !0;
        const a = n(i);
        fetch(i.href, a);
    }
})();
function u(e, t, n, o) {
    if (typeof t == "function" ? e !== t || !o : !t.has(e))
        throw new TypeError(
            "Cannot read private member from an object whose class did not declare it",
        );
    return n === "m" ? o : n === "a" ? o.call(e) : o ? o.value : t.get(e);
}
function h(e, t, n, o, i) {
    if (typeof t == "function" ? e !== t || !0 : !t.has(e))
        throw new TypeError(
            "Cannot write private member to an object whose class did not declare it",
        );
    return (t.set(e, n), n);
}
var r;
const f = "__TAURI_TO_IPC_KEY__";
function y(e, t = !1) {
    return window.__TAURI_INTERNALS__.transformCallback(e, t);
}
async function s(e, t = {}, n) {
    return window.__TAURI_INTERNALS__.invoke(e, t, n);
}
class v {
    get rid() {
        return u(this, r, "f");
    }
    constructor(t) {
        (r.set(this, void 0), h(this, r, t));
    }
    async close() {
        return s("plugin:resources|close", { rid: this.rid });
    }
    async [((r = new WeakMap()), Symbol.asyncDispose)]() {
        await this.close();
    }
}
var d;
(function (e) {
    ((e.WINDOW_RESIZED = "tauri://resize"),
        (e.WINDOW_MOVED = "tauri://move"),
        (e.WINDOW_CLOSE_REQUESTED = "tauri://close-requested"),
        (e.WINDOW_DESTROYED = "tauri://destroyed"),
        (e.WINDOW_FOCUS = "tauri://focus"),
        (e.WINDOW_BLUR = "tauri://blur"),
        (e.WINDOW_SCALE_FACTOR_CHANGED = "tauri://scale-change"),
        (e.WINDOW_THEME_CHANGED = "tauri://theme-changed"),
        (e.WINDOW_CREATED = "tauri://window-created"),
        (e.WINDOW_SUSPENDED = "tauri://suspended"),
        (e.WINDOW_RESUMED = "tauri://resumed"),
        (e.WEBVIEW_CREATED = "tauri://webview-created"),
        (e.DRAG_ENTER = "tauri://drag-enter"),
        (e.DRAG_OVER = "tauri://drag-over"),
        (e.DRAG_DROP = "tauri://drag-drop"),
        (e.DRAG_LEAVE = "tauri://drag-leave"));
})(d || (d = {}));
async function p(e, t) {
    (window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(e, t),
        await s("plugin:event|unlisten", { event: e, eventId: t }));
}
async function g(e, t, n) {
    var o;
    const i =
        typeof n?.target == "string"
            ? { kind: "AnyLabel", label: n.target }
            : (o = n?.target) !== null && o !== void 0
              ? o
              : { kind: "Any" };
    return s("plugin:event|listen", {
        event: e,
        target: i,
        handler: y(t),
    }).then((a) => async () => p(e, a));
}
async function C(e, t, n) {
    return g(
        e,
        (o) => {
            (p(e, o.id), t(o));
        },
        n,
    );
}
async function S(e, t) {
    await s("plugin:event|emit", { event: e, payload: t });
}
async function A(e, t, n) {
    await s("plugin:event|emit_to", {
        target: typeof e == "string" ? { kind: "AnyLabel", label: e } : e,
        event: t,
        payload: n,
    });
}
const k = {
        frame: {
            title: "Settings",
            close: "Close settings",
            nav: "Settings sections",
            quit: "Quit",
            windowTitle: "Settings",
        },
        pages: {
            general: "General",
            input: "Input",
            privacy: "Privacy & Permissions",
            privacyNav: "Privacy",
            about: "About",
        },
        general: {
            title: "General",
            appearance: "Appearance",
            language: "Language",
            languageNote: "Changes apply immediately.",
            languageAuto: "Follow system",
            breed: "Breed",
            breeds: {
                black: "Black cat",
                siamese: "Siamese",
                huangzongzi: "Zongzi",
            },
            tones: {
                mahjong: "Rainy75 · Mahjong",
                "mx-clear": "MX Clear · Tactile",
                "mx-blue": "MX Blue · Clicky",
                crisp: "Crisp click",
                g502: "Logitech G502",
            },
            handoverAnimation: [
                "Cat swap animation",
                "Play the handover when you change breeds here or choose “Switch cat” from the right-click menu.",
            ],
            duelVoice: [
                "Face-off meow",
                "Plays a meow when the two cats face off during the swap animation.",
            ],
            petSize: "Pet size",
            reducedMotion: [
                "Reduce motion",
                "Reduces body sway and bounce while keeping keystroke feedback.",
            ],
            behavior: "Behavior",
            showPet: [
                "Show pet",
                "When off, the pet is hidden. Reopen settings from the menu bar (tray) icon.",
            ],
            workMode: [
                "Work / video mode",
                "Pick apps on this computer; Mimi hides itself while they are full screen. (Mimi can’t stay on top of games in exclusive fullscreen mode; other window modes are unaffected.)",
            ],
            addApp: "Add app…",
            browse: "Browse…",
            appsEmpty:
                "No apps yet. While this list is empty, nothing hides the pet.",
            pickerEmpty: "No running apps to add — try “Browse…”.",
            removeApp: "Remove",
            desktop: "Desktop window",
            showOnAllSpaces: [
                "Show on all desktops",
                "Keep the same cat with you when switching desktops.",
            ],
            alwaysOnTop: [
                "Always on top",
                "Keeps the pet above other windows.",
            ],
            clickThrough: [
                "Click-through",
                "Clicks pass through the pet to the window behind it. To turn it off, click the menu bar (tray) icon and choose “Toggle full click-through”; restarting the app also turns it off.",
            ],
            position: "Pet position",
            positionNote: "Moves the pet back to a visible part of the screen.",
            findPet: "Find pet",
        },
        input: {
            title: "Input",
            connection: "Connection",
            globalMonitor: "Global input monitoring",
            badge: {
                detecting: "Detecting",
                connected: "Connected",
                connecting: "Connecting",
                pending: "Needs permission",
                preview: "Preview",
            },
            status: {
                following: "Following your keyboard and mouse.",
                paused: "Sync is paused.",
                secure: "Paused by secure input.",
                connecting: "Connecting…",
                waiting: "Waiting for Input Monitoring to connect.",
                preview:
                    "The browser preview only responds to input on this page.",
                disabled: "Global monitoring is available in the desktop app.",
                help: "Allow Mimi in System Settings → Privacy & Security → Input Monitoring.",
                viewPermission: "View permission settings",
            },
            paused: [
                "Pause input sync",
                "While paused, the pet stops following your keyboard and mouse.",
            ],
            keyboardFeedback: "Keyboard feedback",
            keyBubbles: [
                "Key bubbles",
                "Shows the key name above the pet’s keyboard while you type.",
            ],
            keyLabels: [
                "Keycap labels",
                "Displays key characters on the pet’s keyboard.",
            ],
            sounds: "Input sounds",
            keyboardSound: [
                "Keyboard sound",
                "Plays once per physical press; holding a key does not repeat it.",
            ],
            mouseSound: [
                "Mouse sound",
                "Plays on left, right or middle click.",
            ],
            keyboard: "Keyboard",
            mouse: "Mouse",
            keyboardLayout: "Keyboard layout",
            layouts: { us: "US · QWERTY", de: "German · QWERTZ" },
            keyboardTone: "Keyboard tone",
            mouseTone: "Mouse tone",
            keyboardVolume: "Keyboard volume",
            mouseVolume: "Mouse volume",
            previewTone: "Preview",
            previewKeyboard: "Preview keyboard tone",
            previewMouse: "Preview mouse tone",
        },
        privacy: {
            title: "Privacy & Permissions",
            privacy: "Privacy",
            privacyMode: [
                "Privacy mode",
                "While you type, only the tapping paws are shown; key names and key positions are hidden.",
            ],
            note: "Input state is handled in memory on this computer only. While macOS secure input is active, the pet pauses keyboard feedback.",
            launch: "Launch",
            launchAtLogin: ["Launch at login", "Opens Mimi when you log in."],
            permissions: "System permissions",
            windowsNote:
                "On Windows the app connects to input as soon as it starts. You can pause it under “Input”, or turn on Privacy mode at any time.",
            inputMonitoring: "Input Monitoring",
            inputMonitoringNote:
                "Lets the pet follow your keyboard and mouse in other apps.",
            inputMonitoringGranted:
                "Mimi can follow your keyboard and mouse in other apps.",
            inputMonitoringPending:
                "Enable Mimi in Privacy & Security → Input Monitoring, then reopen the app as prompted.",
            enableInput: "Enable Input Monitoring",
            systemSettings: "System Settings",
            accessibility: "Accessibility",
            accessibilityNote:
                "Helps detect some password fields. You can turn on Privacy mode when entering sensitive information.",
            grantAccessibility: "Grant Accessibility",
            granted: "Granted",
        },
        about: {
            title: "About",
            version: "Version",
            tagline: "A cat that keeps you company while you type.",
            updates: "Updates",
            currentVersion: "Current version",
            checkNote:
                "Checking for updates requires a network connection and happens only when you click.",
            checkDisabled: "The browser preview can’t check for updates.",
            check: "Check for updates",
            checking: "Checking…",
            checkingNote: "Takes up to 10 seconds.",
            checkingButton: "Checking",
            upToDate: "You’re up to date.",
            checkAgain: "Check again",
            available: "Version {version} available",
            download: "Download",
            downloading: "Downloading {version} — {percent}%",
            cancel: "Cancel",
            downloaded: "{version} downloaded and verified",
            installNote:
                "The installer closes the running Mimi automatically — just install it.",
            gatekeeperNote:
                "On macOS with “Apple cannot verify”: click Done → System Settings → Privacy & Security → Open Anyway.",
            reveal: "Show in folder",
            failed: "Check failed",
            retry: "Retry",
            webDownload: "Download from the web:",
            gitee: "Gitee (China)",
            github: "GitHub (outside China)",
            downloadSection: "Download & feedback",
            chinaNetwork: "Gitee (China)",
            worldNetwork: "GitHub (outside China)",
            open: "Open",
            privacySection: "Privacy",
            privacyNotes: [
                "Mimi is completely free. It collects nothing, stores no keystrokes and uploads no data.",
                "Apart from “Check for updates” on this page, the app makes no network requests. Checks run only when you click, read only the release manifest, and include no device identifier.",
                "The system may block the first launch (the installer is not code-signed). macOS: click Done → System Settings → Privacy & Security → scroll to Mimi → Open Anyway → enter your password → click Open again.",
                "The system may block the first launch (the installer is not code-signed). Windows: click More info → Run anyway.",
            ],
        },
        status: {
            preview: "The pet is here · browser preview",
            dismissNotice: "Dismiss connection notice until restart",
            disconnected: "Input sync disconnected",
            guideSettings:
                "System Settings → Privacy & Security → Input Monitoring, enable Mimi",
            guideUnsupported:
                "Global input monitoring is not supported on this system",
            guideReopen: "If it stays disconnected, quit and reopen Mimi",
            privacyTyping: "Safe typing · anonymous taps",
            privacyIdle: "Safe typing · privacy mode",
            paused: "Taking a break — the cat is here",
            petHere:
                "{breed} is sitting on the floor, reaching for the keyboard and mouse",
            switching: "Switching cats — {breed} selected",
            connectFailed: "Could not connect. Quit and reopen Mimi.",
        },
        toast: {
            added: "Added: {name}",
            failed: "That didn’t work — try again from the menu bar.",
            positionReset: "The pet is back on screen.",
            requestInput:
                "Allow Mimi in the system prompt or in Privacy & Security → Input Monitoring.",
            requestAccessibility:
                "Allow Mimi under Accessibility in System Settings.",
            autostartPending:
                "Registered — allow Mimi in System Settings → General → Login Items.",
            autostartOn: "On — Mimi will open the next time you log in.",
            autostartEphemeral:
                "Mimi is running from a disk image or temporary location. Drag it to the Applications folder first.",
            updateOffline: "No network connection — try again later.",
            updateFailed: "The download didn’t finish.",
            previewOnlyGlobal:
                "The browser demo only responds to input on this page. Install the desktop app for global sync.",
            previewOnlyUpdate:
                "Update downloads are only available in the desktop app.",
            previewOnlyAutostart:
                "Launch at login is only available in the desktop app.",
            previewNoUpdate: "The browser preview can’t check for updates.",
            previewQuit: "In the browser preview, just close the tab.",
            autostartUnsupported:
                "Launch at login is only available in the desktop app.",
        },
        preview: {
            typing: "Try typing",
            hold: "Combo hold",
            mouse: "Move the mouse",
            petting: "Pet the head",
            settings: "Settings",
            note: "This page previews the look and feel. Global input sync, always-on-top and click-through need the desktop app.",
        },
        keys: {
            caps: {
                Space: "␣",
                Enter: "↵",
                Tab: "⇥",
                Backspace: "⌫",
                Escape: "⎋",
                Shift: "⇧",
                Control: "⌃",
                Alt: "⌥",
                Meta: "⌘",
                CapsLock: "⇪",
            },
            words: {
                Space: "Space",
                MouseLeft: "Left click",
                MouseRight: "Right click",
                MouseMiddle: "Middle click",
                MouseBack: "Back",
                MouseForward: "Forward",
                WheelUp: "↑ scroll",
                WheelDown: "↓ scroll",
            },
        },
    },
    w = {
        frame: {
            title: "设置",
            close: "关闭设置",
            nav: "设置分类",
            quit: "退出",
            windowTitle: "设置",
        },
        pages: {
            general: "通用",
            input: "键鼠同步",
            privacy: "隐私与权限",
            privacyNav: "隐私与权限",
            about: "关于",
        },
        general: {
            title: "通用",
            appearance: "外观与动效",
            language: "语言",
            languageNote: "切换后立即生效。",
            languageAuto: "跟随系统",
            breed: "品种",
            breeds: { black: "黑猫", siamese: "暹罗猫", huangzongzi: "黄粽子" },
            tones: {
                mahjong: "Rainy75 · 麻将音",
                "mx-clear": "MX Clear · 段落轴",
                "mx-blue": "MX Blue · 青轴",
                crisp: "清脆点击",
                g502: "罗技 G502",
            },
            handoverAnimation: [
                "换班动画",
                "在这里切换品种，或从右键菜单选择「换班」时，播放两只猫交接的动画。",
            ],
            duelVoice: ["对峙配音", "换班动画中，两只猫对峙时播放猫叫声。"],
            petSize: "桌宠大小",
            reducedMotion: [
                "减少动态效果",
                "减轻身体晃动和回弹，保留敲击反馈。",
            ],
            behavior: "行为",
            showPet: [
                "显示桌宠",
                "关闭后桌宠会隐藏，可从菜单栏（托盘）图标重新打开设置。",
            ],
            workMode: [
                "工作/视频模式",
                "选择本机应用，全屏时自动隐藏 Mimi。（游戏独占全屏 Mimi 无法置顶，其他窗口模式不受影响）",
            ],
            addApp: "添加应用…",
            browse: "浏览文件…",
            appsEmpty: "还没有添加应用。列表为空时，任何应用全屏都不会隐藏。",
            pickerEmpty: "没有可添加的正在运行的应用，试试「浏览文件…」。",
            removeApp: "移除",
            desktop: "桌面窗口",
            showOnAllSpaces: [
                "在所有桌面显示",
                "切换桌面时，让同一只猫跟过来。",
            ],
            alwaysOnTop: ["始终置顶", "让小猫显示在其他窗口上方。"],
            clickThrough: [
                "鼠标穿透",
                "点击会穿过小猫落到后面的窗口。需要关闭时，用菜单栏（托盘）图标里的「切换完全穿透」；重启应用也会自动关闭。",
            ],
            position: "桌宠位置",
            positionNote: "将小猫移回屏幕可见区域。",
            findPet: "找回桌宠",
        },
        input: {
            title: "键鼠同步",
            connection: "连接状态",
            globalMonitor: "全局键鼠监听",
            badge: {
                detecting: "检测中",
                connected: "已连接",
                connecting: "连接中",
                pending: "待授权",
                preview: "预览",
            },
            status: {
                following: "小猫正在跟随键盘和鼠标。",
                paused: "同步已暂停，小猫暂时不会响应键鼠。",
                secure: "系统安全输入保护中，键盘反馈已暂停。",
                connecting:
                    "正在连接键鼠。如果持续未连接，请退出并重新打开应用。",
                waiting: "等待输入监控连接。",
                preview: "浏览器预览仅响应当前页面。",
                disabled: "桌面版可开启全局监听。",
                help: "在「系统设置 → 隐私与安全性 → 输入监控」中开启 Mimi。",
                viewPermission: "查看权限",
            },
            paused: ["暂停键鼠同步", "暂停期间，小猫会停止跟随键盘和鼠标。"],
            keyboardFeedback: "键盘反馈",
            keyBubbles: ["按键气泡", "按下键盘时，在小猫的键盘上方显示键名。"],
            keyLabels: ["键帽刻字", "在小猫的键盘上显示按键字符。"],
            sounds: "键鼠音效",
            keyboardSound: [
                "键盘敲击声",
                "实际按下时播放一次，长按不会连续播放。",
            ],
            mouseSound: ["鼠标点击声", "点击左键、右键或中键时播放。"],
            keyboard: "键盘",
            mouse: "鼠标",
            keyboardLayout: "键盘布局",
            layouts: { us: "美式 · QWERTY", de: "德国 · QWERTZ" },
            keyboardTone: "键盘音色",
            mouseTone: "鼠标音色",
            keyboardVolume: "键盘音量",
            mouseVolume: "鼠标音量",
            previewTone: "试听",
            previewKeyboard: "试听键盘音色",
            previewMouse: "试听鼠标音色",
        },
        privacy: {
            title: "隐私与权限",
            privacy: "隐私",
            privacyMode: [
                "隐私模式",
                "打字时只显示双爪轻拍，隐藏键名和具体键位。",
            ],
            note: "键鼠状态只在本机内存中处理。系统安全输入生效时，小猫会暂停键盘反馈。",
            launch: "启动方式",
            launchAtLogin: ["开机自启", "登录系统时自动打开 Mimi。"],
            permissions: "系统权限",
            windowsNote:
                "Windows 会在应用启动时连接键鼠。可在「键鼠同步」中暂停，也可以随时开启隐私模式。",
            inputMonitoring: "输入监控",
            inputMonitoringNote: "允许小猫在其他应用中跟随键盘和鼠标。",
            inputMonitoringGranted: "已允许小猫在其他应用中监听键鼠。",
            inputMonitoringPending:
                "在「隐私与安全性 → 输入监控」中开启 Mimi，按系统提示重新打开。",
            enableInput: "开启输入监控",
            systemSettings: "系统设置",
            accessibility: "辅助功能",
            accessibilityNote:
                "帮助识别部分密码输入框。输入敏感信息时，可主动开启隐私模式。",
            grantAccessibility: "授权辅助功能",
            granted: "已授权",
        },
        about: {
            title: "关于",
            version: "版本",
            tagline: "一只陪你敲键盘的猫。",
            updates: "版本更新",
            currentVersion: "当前版本",
            checkNote: "检查更新需要联网，只在你点击时请求。",
            checkDisabled: "浏览器预览不支持检查更新。",
            check: "检查更新",
            checking: "正在检查…",
            checkingNote: "最多等 10 秒。",
            checkingButton: "检查中",
            upToDate: "已是最新版本。",
            checkAgain: "重新检查",
            available: "发现新版本 {version}",
            download: "下载更新",
            downloading: "正在下载 {version} {percent}%",
            cancel: "取消",
            downloaded: "{version} 已下载，通过校验",
            installNote: "安装程序会自动关闭正在运行的 Mimi，直接安装即可。",
            gatekeeperNote:
                "macOS 若提示「Apple 无法验证」：点「完成」→ 系统设置 → 隐私与安全性 → 仍要打开。",
            reveal: "打开所在文件夹",
            failed: "检查失败",
            retry: "重试",
            webDownload: "去网页下载：",
            gitee: "国内网络 Gitee",
            github: "海外网络 GitHub",
            downloadSection: "下载与反馈",
            chinaNetwork: "国内网络",
            worldNetwork: "海外网络",
            open: "打开",
            privacySection: "关于隐私",
            privacyNotes: [
                "Mimi 完全免费，不采集任何信息，不保存按键记录，不上传任何数据。",
                "除本页的「检查更新」外，应用不会发起任何网络请求。检查更新只在你点击时触发，只读取版本清单，不携带设备标识。",
                "首次打开时系统可能拦截（安装包没有代码签名）。macOS：弹窗里点「完成」→ 系统设置 → 隐私与安全性 → 往下滚找到 Mimi → 点「仍要打开」→ 输入密码 → 再点一次「打开」。",
                "首次打开时系统可能拦截（安装包没有代码签名）。Windows：点「更多信息」→「仍要运行」。",
            ],
        },
        status: {
            preview: "小猫在这里 · 页面预览",
            dismissNotice: "本次运行隐藏连接提示",
            disconnected: "键鼠同步未连接",
            guideSettings: "系统设置 → 隐私与安全性 → 输入监控，开启 Mimi",
            guideUnsupported: "当前系统暂不支持全局键鼠监听",
            guideReopen: "若持续未连接，请退出并重新打开 Mimi",
            privacyTyping: "安心输入 · 匿名轻拍",
            privacyIdle: "安心输入 · 隐私模式",
            paused: "休息一下，小猫也在",
            petHere: "{breed}坐在地上，伸爪操作面前的键盘和鼠标",
            switching: "正在切换猫咪，已选{breed}",
            connectFailed: "连接未完成，请退出并重新打开 Mimi",
        },
        toast: {
            added: "已添加：{name}",
            failed: "这次操作没有完成，请从菜单栏重试。",
            positionReset: "小猫已回到可见的桌面位置。",
            requestInput:
                "请在系统提示或「隐私与安全性 → 输入监控」中开启 Mimi。",
            requestAccessibility: "请在系统设置中为 Mimi 开启辅助功能。",
            autostartPending:
                "已登记，请到「系统设置 → 通用 → 登录项」中允许 Mimi。",
            autostartOn: "已开启：下次登录系统时会自动打开。",
            autostartEphemeral:
                "当前是从磁盘映像或临时位置运行的，请先把 Mimi 拖进「应用程序」文件夹再开启",
            updateOffline: "网络不通，请稍后重试",
            updateFailed: "下载没有完成",
            previewOnlyGlobal:
                "浏览器演示仅响应当前页面的键鼠。安装桌面版后可开启全局同步。",
            previewOnlyUpdate: "桌面版才支持下载更新",
            previewOnlyAutostart: "桌面版才支持开机自启",
            previewNoUpdate: "浏览器预览不支持检查更新。",
            previewQuit: "浏览器预览可以直接关闭标签页。",
            autostartUnsupported: "浏览器预览不支持开机自启。",
        },
        preview: {
            typing: "试试打字",
            hold: "组合长按",
            mouse: "移动鼠标",
            petting: "摸摸脑袋",
            settings: "设置",
            note: "这是外观与交互预览。全局键鼠同步、透明悬浮与穿透需要桌面版。",
        },
        keys: {
            caps: {
                Space: "空格",
                Enter: "回车",
                Tab: "Tab",
                Backspace: "退格",
                Escape: "Esc",
                Shift: "Shift",
                Control: "Ctrl",
                Alt: "Alt",
                Meta: "⌘",
                CapsLock: "Caps",
            },
            words: {
                Space: "空格",
                MouseLeft: "左键",
                MouseRight: "右键",
                MouseMiddle: "中键",
                MouseBack: "后退键",
                MouseForward: "前进键",
                WheelUp: "↑ 滚动",
                WheelDown: "↓ 滚动",
            },
        },
    };
let l = "zh";
const m = { zh: w, en: k };
function N() {
    return l;
}
function M(e) {
    ((l = e),
        typeof document < "u" &&
            (document.documentElement.lang = e === "zh" ? "zh-CN" : "en"));
}
function b() {
    return /^zh(?:[-_]|$)/i.test(navigator.language) ? "zh" : "en";
}
function _(e, t) {
    return e === "zh" || e === "en" ? e : (t ?? b());
}
function O(e = l) {
    return m[e];
}
function P(e, t) {
    return e.replace(/\{(\w+)\}/g, (n, o) => (o in t ? String(t[o]) : n));
}
export {
    v as R,
    f as S,
    d as T,
    A as a,
    N as b,
    S as e,
    P as f,
    s as i,
    g as l,
    C as o,
    _ as r,
    M as s,
    O as t,
};
