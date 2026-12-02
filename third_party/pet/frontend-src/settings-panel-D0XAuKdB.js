import { l as V, i as v, t as w, b as Le, f as P } from "./index-BhaYIO8m.js";
const q = "Mimi",
    ie = {
        windows: [
            {
                label: "main",
                title: "Mimi",
                width: 564,
                height: 480,
                resizable: !1,
                decorations: !1,
                transparent: !0,
                shadow: !1,
                alwaysOnTop: !0,
                skipTaskbar: !0,
                focus: !1,
                focusable: !1,
                backgroundThrottling: "disabled",
                backgroundColor: "#00000000",
            },
        ],
    },
    oe = {
        width: ie.windows[0].width,
        height: ie.windows[0].height,
        anchorX: 230,
        anchorY: 405,
    },
    Ae = { black: "黑猫", siamese: "暹罗猫", huangzongzi: "黄粽子" },
    be = {
        mahjong: "Rainy75 · 麻将音",
        "mx-clear": "MX Clear · 段落轴",
        "mx-blue": "MX Blue · 青轴",
    },
    ve = { crisp: "清脆点击", g502: "罗技 G502" },
    fe = {
        language: "auto",
        keyboardSound: !1,
        mouseSound: !1,
        keyboardTone: "mx-blue",
        mouseTone: "crisp",
        keyboardVolume: 100,
        mouseVolume: 100,
        keyboardLayout: "us",
        breed: "black",
        handoverAnimation: !0,
        duelVoice: !0,
        scale: 1,
        showKeyLabels: !0,
        showKeyBubbles: !0,
        privacyMode: !1,
        paused: !1,
        clickThrough: !1,
        alwaysOnTop: !0,
        showOnAllSpaces: !0,
        reducedMotion: !1,
        hideInFullscreen: !0,
        fullscreenTargets: [],
    },
    I = "0.2.37",
    re = "mimi.preview.breed",
    le = [
        "MouseLeft",
        "MouseMiddle",
        "MouseRight",
        "MouseBack",
        "MouseForward",
    ],
    ce = ["handoverAnimation", "duelVoice", "keyboardSound", "mouseSound"],
    b = "__TAURI_INTERNALS__" in window,
    E = b && navigator.platform.startsWith("Win");
class Ee {
    cleanups = [];
    async start(a, n, o) {
        return (
            this.cleanups.push(
                await V("pet-input", (r) => a(r.payload), { target: "main" }),
            ),
            this.cleanups.push(await V("pet-settings", (r) => n(r.payload))),
            this.cleanups.push(await V("pet-action", (r) => o(r.payload))),
            v("get_state")
        );
    }
    updateSettings(a) {
        return v("update_settings", { patch: a });
    }
    hitRegions(a) {
        return v("set_hit_regions", { regions: a });
    }
    async permission(a, n = !1) {
        return v(n ? "open_privacy_settings" : "request_permission", {
            kind: a,
        });
    }
    drag() {
        return v("begin_drag");
    }
    checkUpdate() {
        return v("check_update");
    }
    async downloadUpdate(a) {
        return (await v("download_update", { file: a })).path;
    }
    cancelUpdate() {
        return v("cancel_update");
    }
    revealDownload(a) {
        return v("reveal_download", { path: a });
    }
    openLink(a) {
        return v("open_link", { url: a });
    }
    autostartEnabled() {
        return v("autostart_enabled");
    }
    diagNote(a) {
        return v("diag_note", { note: a });
    }
    showPetMenu() {
        return v("show_pet_menu");
    }
    petHidden() {
        return v("pet_hidden");
    }
    setPetHidden(a) {
        return v("set_pet_hidden", { hidden: a });
    }
    pickFullscreenApp() {
        return v("pick_fullscreen_app");
    }
    listRunningApps() {
        return v("list_running_apps");
    }
    setAutostart(a) {
        return v("set_autostart", { enabled: a });
    }
    async onUpdateProgress(a) {
        return V("update-progress", (n) => a(n.payload));
    }
    reset() {
        return v("reset_position");
    }
    resetWindowBounds(a, n) {
        return v("reset_window_bounds", { width: a, height: n });
    }
    quit() {
        return v("quit_app");
    }
    demo() {}
    dispose() {
        (this.cleanups.forEach((a) => a()), (this.cleanups = []));
    }
}
const de = () => ({
    inputMonitoring: !1,
    accessibility: !1,
    supported: !1,
    listenerRunning: !1,
    message: w().toast.previewOnlyGlobal,
});
class Ce {
    settings = { ...fe };
    keys = new Set();
    buttons = new Set();
    pulses = [];
    cursor = { x: 345, y: 135 };
    seq = 0;
    pulseId = 0;
    onInput = null;
    onSettings = null;
    cleanups = [];
    timers = [];
    interval = null;
    anonymousUntil = 0;
    capsLock = !1;
    frame() {
        this.pulses = this.pulses
            .filter((n) => Date.now() - n.atMs < 1500)
            .slice(-48);
        const a = this.settings.paused || this.settings.privacyMode;
        return {
            capsLock: !a && this.capsLock,
            seq: ++this.seq,
            keys: a ? [] : [...this.keys],
            buttons: a ? [] : [...this.buttons],
            cursor: { ...this.cursor },
            pulses: a ? [] : [...this.pulses],
            privacy: this.settings.privacyMode,
            typingActive:
                this.settings.privacyMode &&
                !this.settings.paused &&
                Date.now() < this.anonymousUntil,
            systemPrivacy: !1,
            paused: this.settings.paused,
            permissions: de(),
        };
    }
    pulse(a) {
        !this.settings.paused &&
            !this.settings.privacyMode &&
            this.pulses.push({ id: ++this.pulseId, code: a, atMs: Date.now() });
    }
    async start(a, n) {
        ((this.onInput = a), (this.onSettings = n));
        try {
            const r = localStorage.getItem(re);
            r && Object.hasOwn(Ae, r) && (this.settings.breed = r);
            const c = (p) => localStorage.getItem("mimi.preview." + p);
            this.settings.keyboardLayout =
                c("keyboardLayout") === "de" ? "de" : "us";
            const f = c("keyboardTone"),
                m = c("mouseTone");
            (f && Object.hasOwn(be, f) && (this.settings.keyboardTone = f),
                m && Object.hasOwn(ve, m) && (this.settings.mouseTone = m));
            for (const p of ["keyboardVolume", "mouseVolume"]) {
                const u = c(p),
                    T = Number(u);
                u &&
                    Number.isInteger(T) &&
                    T >= 0 &&
                    T <= 100 &&
                    (this.settings[p] = T);
            }
            for (const p of ce) {
                const u = localStorage.getItem("mimi.preview." + p);
                u !== null && (this.settings[p] = u !== "false");
            }
        } catch {}
        const o = (r, c) => {
            (window.addEventListener(r, c),
                this.cleanups.push(() => window.removeEventListener(r, c)));
        };
        return (
            o("keydown", (r) => {
                if (
                    ((this.capsLock = r.getModifierState("CapsLock")),
                    !r.target?.closest('input,button,[role="dialog"]') &&
                        !this.settings.paused)
                ) {
                    if (this.settings.privacyMode) {
                        this.anonymousUntil = Date.now() + 400;
                        return;
                    }
                    (this.keys.has(r.code) || this.pulse(r.code),
                        this.keys.add(r.code),
                        ["Space", "ArrowDown", "ArrowUp"].includes(r.code) &&
                            r.preventDefault());
                }
            }),
            o("keyup", (r) => {
                ((this.capsLock = r.getModifierState("CapsLock")),
                    this.keys.delete(r.code));
            }),
            o("blur", () => {
                (this.keys.clear(), this.buttons.clear(), (this.pulses = []));
            }),
            o("pointermove", (r) => {
                const c = document.querySelector("canvas");
                if (!c) return;
                const f = c.getBoundingClientRect();
                this.cursor = {
                    x: ((r.clientX - f.left) * oe.width) / f.width,
                    y: ((r.clientY - f.top) * oe.height) / f.height,
                };
            }),
            o("pointerdown", (r) => {
                if (
                    r.target?.closest('button,input,[role="dialog"]') ||
                    this.settings.paused ||
                    this.settings.privacyMode
                )
                    return;
                const c = le[r.button];
                c &&
                    (this.buttons.has(c) || this.pulse(c), this.buttons.add(c));
            }),
            o("pointerup", (r) => {
                const c = le[r.button];
                c && this.buttons.delete(c);
            }),
            o("wheel", (r) => {
                r.target?.closest('[role="dialog"]') ||
                    this.pulse(r.deltaY < 0 ? "WheelUp" : "WheelDown");
            }),
            (this.interval = setInterval(
                () => this.onInput?.(this.frame()),
                33,
            )),
            { settings: this.settings, input: this.frame(), version: I }
        );
    }
    async updateSettings(a) {
        this.settings = { ...this.settings, ...a };
        try {
            a.breed && localStorage.setItem(re, a.breed);
            for (const n of [
                ...ce,
                "keyboardLayout",
                "keyboardTone",
                "mouseTone",
                "keyboardVolume",
                "mouseVolume",
            ])
                a[n] !== void 0 &&
                    localStorage.setItem("mimi.preview." + n, String(a[n]));
        } catch {}
        return (
            (this.anonymousUntil = 0),
            (this.settings.paused || this.settings.privacyMode) &&
                (this.keys.clear(), this.buttons.clear(), (this.pulses = [])),
            this.onSettings?.(this.settings),
            this.settings
        );
    }
    async hitRegions() {}
    async permission() {
        return de();
    }
    async drag() {}
    async reset() {
        this.cursor = { x: 345, y: 135 };
    }
    async resetWindowBounds() {
        return "";
    }
    async quit() {}
    demo(a) {
        if (
            (this.timers.forEach(clearTimeout),
            (this.timers = []),
            this.keys.clear(),
            this.buttons.clear(),
            a === "typing")
        )
            [
                "KeyM",
                "KeyO",
                "KeyS",
                "KeyS",
                "KeyL",
                "KeyI",
                "KeyN",
                "KeyG",
                "Space",
                "KeyA",
                "KeyS",
                "KeyD",
            ].forEach((o, r) => {
                (this.timers.push(
                    setTimeout(() => {
                        if (!this.settings.paused) {
                            if (this.settings.privacyMode) {
                                this.anonymousUntil = Date.now() + 400;
                                return;
                            }
                            (this.keys.add(o), this.pulse(o));
                        }
                    }, r * 165),
                ),
                    this.timers.push(
                        setTimeout(() => this.keys.delete(o), r * 165 + 120),
                    ));
            });
        else if (a === "hold")
            ((this.keys = new Set(["ShiftLeft", "KeyA", "KeyL"])),
                this.keys.forEach((n) => this.pulse(n)),
                this.timers.push(setTimeout(() => this.keys.clear(), 4e3)));
        else if (a === "mouse")
            for (let n = 0; n < 70; n++)
                this.timers.push(
                    setTimeout(() => {
                        ((this.cursor = {
                            x: 230 + Math.cos(n / 12) * 170,
                            y: 185 + Math.sin(n / 10) * 120,
                        }),
                            n % 14 === 0 &&
                                (this.buttons.add("MouseLeft"),
                                this.pulse("MouseLeft")),
                            n % 14 === 7 && this.buttons.delete("MouseLeft"));
                    }, n * 35),
                );
        else if (a === "petting")
            for (let n = 0; n < 90; n++)
                this.timers.push(
                    setTimeout(() => {
                        this.cursor = {
                            x: 230 + Math.sin(n * 0.4) * 48,
                            y: 153 + Math.cos(n * 0.3) * 10,
                        };
                    }, n * 33),
                );
    }
    async checkUpdate() {
        return {
            current: I,
            available: !1,
            version: null,
            notes: null,
            size: null,
            file: null,
        };
    }
    async downloadUpdate() {
        throw new Error(w().toast.previewOnlyUpdate);
    }
    async cancelUpdate() {}
    async revealDownload() {}
    async openLink(a) {
        window.open(a, "_blank", "noopener");
    }
    async autostartEnabled() {
        return { enabled: !1, requiresApproval: !1 };
    }
    async diagNote() {}
    async showPetMenu() {}
    async petHidden() {
        return !1;
    }
    async setPetHidden() {}
    async pickFullscreenApp() {
        return null;
    }
    async listRunningApps() {
        return [];
    }
    async setAutostart() {
        throw new Error(w().toast.previewOnlyAutostart);
    }
    async onUpdateProgress() {
        return () => {};
    }
    dispose() {
        (this.cleanups.forEach((a) => a()),
            this.timers.forEach(clearTimeout),
            this.interval && clearInterval(this.interval));
    }
}
const h = b ? new Ee() : new Ce(),
    _e = "/assets/mahjong-Bh9MpIJ0.wav",
    Ne = "/assets/mx-clear-C6CfiewP.wav",
    xe = "/assets/mx-blue-oA6fP-ra.wav",
    Pe = "/assets/crisp-Cz-KoJKX.wav",
    qe = "/assets/g502-CUf1JhZ5.wav",
    Ie = { mahjong: _e, "mx-clear": Ne, "mx-blue": xe, crisp: Pe, g502: qe };
class Z {
    context;
    buffers = new Map();
    sources = new Set();
    revision = 0;
    async play(a, n) {
        if (n <= 0) return;
        const o = (this.context ??= new AudioContext()),
            r = this.revision,
            c = performance.now();
        this.buffers.has(a) ||
            this.buffers.set(
                a,
                fetch(Ie[a])
                    .then((u) => {
                        if (!u.ok) throw new Error("无法读取键鼠音效");
                        return u.arrayBuffer();
                    })
                    .then((u) => o.decodeAudioData(u))
                    .catch((u) => {
                        throw (this.buffers.delete(a), u);
                    }),
            );
        const [f] = await Promise.all([
            this.buffers.get(a),
            o.state === "running" ? void 0 : o.resume(),
        ]);
        if (r !== this.revision || performance.now() - c > 200) return;
        const m = o.createGain();
        m.gain.value = n / 100;
        const p = o.createBufferSource();
        ((p.buffer = f),
            p.connect(m).connect(o.destination),
            this.sources.add(p),
            (p.onended = () => {
                (this.sources.delete(p), p.disconnect(), m.disconnect());
            }),
            p.start());
    }
    stop() {
        this.revision++;
        for (const a of this.sources) a.stop();
        this.sources.clear();
    }
    dispose() {
        (this.stop(),
            this.context && this.context.close(),
            (this.context = void 0),
            this.buffers.clear());
    }
}
class Re {
    players = { keyboard: new Z(), mouse: new Z() };
    lastPulse = 0;
    blocked = !1;
    configure(a, n) {
        for (const o of ["keyboard", "mouse"])
            (n.paused ||
                n.privacyMode ||
                a[`${o}Sound`] !== n[`${o}Sound`] ||
                a[`${o}Tone`] !== n[`${o}Tone`] ||
                a[`${o}Volume`] !== n[`${o}Volume`]) &&
                this.players[o].stop();
    }
    receive(a, n, o) {
        const r =
            !o ||
            a.privacy ||
            a.systemPrivacy ||
            a.paused ||
            n.paused ||
            n.privacyMode;
        (r &&
            !this.blocked &&
            (this.players.keyboard.stop(), this.players.mouse.stop()),
            (this.blocked = !!r));
        const c = Date.now();
        for (const f of a.pulses) {
            if (
                f.id <= this.lastPulse ||
                ((this.lastPulse = f.id),
                r || c - f.atMs > 200 || f.code.startsWith("Wheel"))
            )
                continue;
            const m = f.code.startsWith("Mouse") ? "mouse" : "keyboard";
            n[`${m}Sound`] &&
                this.players[m]
                    .play(n[`${m}Tone`], n[`${m}Volume`])
                    .catch((p) => console.warn("键鼠音效播放失败", p));
        }
    }
    dispose() {
        (this.players.keyboard.dispose(), this.players.mouse.dispose());
    }
}
const De = [
    {
        match: /^网络不通，无法获取更新信息$/,
        en: () => "No network connection — could not fetch update info.",
    },
    {
        match: /^更新服务返回 (\d+)$/,
        en: (l) => `The update service returned a ${l[1]} error.`,
    },
    {
        match: /^读取更新信息失败$/,
        en: () => "Could not read the update info.",
    },
    {
        match: /^更新信息体积异常$/,
        en: () => "The update info has an unexpected size.",
    },
    {
        match: /^更新信息编码异常$/,
        en: () => "The update info could not be decoded.",
    },
    {
        match: /^更新信息格式不正确$/,
        en: () => "The update info is malformed.",
    },
    {
        match: /^更新信息里的版本号无效$/,
        en: () => "The update info has an invalid version number.",
    },
    {
        match: /^更新信息未通过签名校验，已停止$/,
        en: () =>
            "Update info failed signature verification; the update was stopped.",
    },
    {
        match: /^内置公钥损坏$/,
        en: () => "The built-in public key is corrupted.",
    },
    {
        match: /^内置公钥长度不对$/,
        en: () => "The built-in public key has the wrong length.",
    },
    {
        match: /^内置公钥无效$/,
        en: () => "The built-in public key is invalid.",
    },
    {
        match: /^更新签名格式不正确$/,
        en: () => "The update signature is malformed.",
    },
    {
        match: /^更新签名长度不正确$/,
        en: () => "The update signature has the wrong length.",
    },
    { match: /^无法初始化网络$/, en: () => "Could not initialise networking." },
    { match: /^请先检查更新$/, en: () => "Check for updates first." },
    {
        match: /^当前系统没有对应的安装包$/,
        en: () => "There is no installer for this system.",
    },
    {
        match: /^下载文件名不合法$/,
        en: () => "The download file name is not valid.",
    },
    { match: /^下载请求失败$/, en: () => "The download request failed." },
    {
        match: /^下载失败，服务器返回 (\d+)$/,
        en: (l) => `The download failed — the server returned a ${l[1]} error.`,
    },
    {
        match: /^无法写入下载目录$/,
        en: () => "Could not write to the download folder.",
    },
    { match: /^已取消下载$/, en: () => "The download was cancelled." },
    { match: /^下载中断$/, en: () => "The download was interrupted." },
    {
        match: /^写入下载文件失败$/,
        en: () => "Could not write the downloaded file.",
    },
    {
        match: /^下载的文件大小不正确，已删除$/,
        en: () => "The downloaded file had the wrong size and was deleted.",
    },
    {
        match: /^文件校验失败，已删除，请重新下载$/,
        en: () =>
            "File verification failed and the file was deleted; please download again.",
    },
    {
        match: /^无法保存下载的文件$/,
        en: () => "Could not save the downloaded file.",
    },
    {
        match: /^选择安装包保存位置$/,
        en: () => "Choose where to save the installer",
    },
    { match: /^已取消选择保存位置$/, en: () => "No save location was chosen." },
    { match: /^文件不存在$/, en: () => "File not found." },
    { match: /^无法打开访达$/, en: () => "Could not open Finder." },
    {
        match: /^无法打开资源管理器$/,
        en: () => "Could not open File Explorer.",
    },
    { match: /^当前系统暂不支持$/, en: () => "Not supported on this system." },
    { match: /^不允许打开该地址$/, en: () => "That address is not allowed." },
    { match: /^无法打开浏览器$/, en: () => "Could not open the browser." },
    {
        match: /^当前系统不支持$/,
        en: () => "Launch at login is not supported on this system.",
    },
    {
        match: /^系统没有接受这个设置$/,
        en: () => "The system did not accept the change.",
    },
    {
        match: /^无法读取开机自启状态$/,
        en: () => "Could not read the launch-at-login state.",
    },
    {
        match: /^无法确认开机自启状态$/,
        en: () => "Could not confirm the launch-at-login state.",
    },
    {
        match: /^当前是从磁盘映像或临时位置运行的，请先把 Mimi 拖进「应用程序」文件夹再开启$/,
        en: () =>
            "Mimi is running from a disk image or temporary location. Drag it to the Applications folder first.",
    },
    {
        match: /^请选择应用程序（\.app 包）$/,
        en: () => "Please choose an application (.app bundle).",
    },
    {
        match: /^无法读取这个应用的标识$/,
        en: () => "Could not read this app’s identifier.",
    },
    { match: /^无法读取文件名$/, en: () => "Could not read the file name." },
    {
        match: /^当前系统无法创建 Canvas 2D 画布。$/,
        en: () => "This system could not create a Canvas 2D context.",
    },
    {
        match: /^这次操作没有完成，请从菜单栏重试。$/,
        en: () => "That didn’t work — try again from the menu bar.",
    },
];
function F(l) {
    if (Le() === "zh") return l;
    for (const a of De) {
        const n = l.match(a.match);
        if (n) return a.en(n);
    }
    return l;
}
const Oe =
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19.5 4.5C11 2 4 7 5 13c.6 3.9 4.9 6.1 8.5 4.2C18 14.9 19.5 9.9 19.5 4.5Z" fill="currentColor" opacity=".22"/><path d="M5 20c2-5 5-8 10-11M19.5 4.5C11 2 4 7 5 13c.6 3.9 4.9 6.1 8.5 4.2C18 14.9 19.5 9.9 19.5 4.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    Ue =
        '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    e = w(),
    W = [
        {
            id: "general",
            title: e.pages.general,
            path: "M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10 M10 3.5v5m4 1v5m-8 1v5",
        },
        {
            id: "input",
            title: e.pages.input,
            path: "M4 6.5h16a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 16V8A1.5 1.5 0 0 1 4 6.5Z M6.5 10h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M7 14h.1m3 0h6",
        },
        {
            id: "privacy",
            title: e.pages.privacyNav,
            path: "M12 2.8c2.8 2 5.6 3.2 8 3.6v5.3c0 4.9-3.6 8.1-8 10.2-4.4-2.1-8-5.3-8-10.2V6.4c2.4-.4 5.2-1.6 8-3.6Z M8.7 11.9l2.2 2.2 4.6-4.6",
        },
        {
            id: "about",
            title: e.pages.about,
            path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 8.2v.1m0 3.2v5.5",
        },
    ],
    ue = "https://gitee.com/chingyim/mimi",
    pe = "https://github.com/Chingyim/Mimi",
    Ve = {
        handoverAnimation: e.general.handoverAnimation,
        keyboardSound: e.input.keyboardSound,
        mouseSound: e.input.mouseSound,
        duelVoice: e.general.duelVoice,
        showOnAllSpaces: e.general.showOnAllSpaces,
        alwaysOnTop: e.general.alwaysOnTop,
        clickThrough: e.general.clickThrough,
        reducedMotion: e.general.reducedMotion,
        paused: e.input.paused,
        showKeyBubbles: e.input.keyBubbles,
        showKeyLabels: e.input.keyLabels,
        privacyMode: e.privacy.privacyMode,
        hideInFullscreen: e.general.workMode,
    };
function he(l) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${l}"/></svg>`;
}
const Be = e.general.workMode[1];
function $(l, a) {
    const [n, o] = Ve[l];
    return `<div class="pref-row">
    <div><span class="pref-label" id="label-${l}">${n}</span><p id="note-${l}">${a ?? o}</p></div>
    <button class="switch" type="button" role="switch" aria-checked="false"
      aria-labelledby="label-${l}" aria-describedby="note-${l}" data-setting="${l}"><span></span></button>
  </div>`;
}
const G = ["keyboard", "mouse"];
function Ke(l) {
    l === "keyboard" ? e.input.keyboard : e.input.mouse;
    const a = l === "keyboard" ? be : ve,
        n = l === "keyboard" ? e.input.keyboardTone : e.input.mouseTone,
        o = l === "keyboard" ? e.input.keyboardVolume : e.input.mouseVolume,
        r = l === "keyboard" ? e.input.previewKeyboard : e.input.previewMouse;
    return `<div class="pref-group">
    ${$(`${l}Sound`)}
    <div class="pref-row">
      <label class="pref-label" for="${l}-tone">${n}</label>
      <div class="sound-options">
        <select class="breed-select" id="${l}-tone">
          ${Object.entries(a)
              .map(
                  ([c]) =>
                      `<option value="${c}">${e.general.tones[c] ?? c}</option>`,
              )
              .join("")}
        </select>
        <button class="secondary-button" id="${l}-preview" type="button" aria-label="${r}">${e.input.previewTone}</button>
      </div>
    </div>
    <div class="pref-row">
      <label class="pref-label" for="${l}-volume">${o}</label>
      <div class="scale-control">
        <input id="${l}-volume" type="range" min="0" max="100" step="1">
        <output id="${l}-value" for="${l}-volume"></output>
      </div>
    </div>
  </div>`;
}
function ze(l, a) {
    const n = (t) => l.querySelector(t);
    let o = { ...fe };
    const r = new Z();
    let c,
        f = 0,
        m;
    l.innerHTML = `
    <section class="settings-panel" id="settings" role="dialog" aria-label="${q} ${e.frame.title}">
      <div class="panel-titlebar" data-tauri-drag-region>
        <button class="icon-button" id="close-settings" type="button" aria-label="${e.frame.close}">${Ue}</button>
      </div>
      <div class="panel-layout">
        <aside class="panel-sidebar">
          <h2>${e.frame.title}</h2>
          <nav aria-label="${e.frame.nav}">${W.map(
              ({ id: t, title: s, path: i }) => `
            <button type="button" data-page="${t}" aria-controls="page-${t}" ${t === "general" ? 'aria-current="page"' : ""}>
              ${he(i)}<span>${s}</span>
            </button>`,
          ).join("")}
          </nav>
          <footer class="panel-footer">
            <div><strong>${q}</strong><span>${I}</span></div>
            <button class="icon-button" id="quit" type="button" aria-label="${e.frame.quit} ${q}" title="${e.frame.quit} ${q}">${he("M12 3v8m-4.5-6a8 8 0 1 0 9 0")}</button>
          </footer>
        </aside>
        <div class="panel-scroll">
          <section id="page-general" aria-labelledby="title-general">
            <h1 id="title-general">${e.general.title}</h1>
            <h3>${e.general.appearance}</h3>
            <div class="pref-group">
              <div class="pref-row language-row">
                <div>
                  <label class="pref-label" id="label-language" for="language"><span lang="zh">${w("zh").general.language}</span> / <span lang="en">${w("en").general.language}</span></label>
                  <p id="language-note"><span lang="zh">${w("zh").general.languageNote}</span> <span lang="en">${w("en").general.languageNote}</span></p>
                </div>
                <select id="language" class="breed-select" aria-describedby="language-note">
                  <option value="auto">${w("zh").general.languageAuto} / ${w("en").general.languageAuto}</option>
                  <option value="zh">中文 / Chinese</option>
                  <option value="en">英文 / English</option>
                </select>
              </div>
              <div class="pref-row">
                <label class="pref-label" for="breed">${e.general.breed}</label>
                <select id="breed" class="breed-select">
                  ${Object.entries(e.general.breeds)
                      .map(([t, s]) => `<option value="${t}">${s}</option>`)
                      .join("")}
                </select>
              </div>
              ${$("handoverAnimation")}
              ${$("duelVoice")}
              <div class="pref-row scale-row">
                <label class="pref-label" for="scale">${e.general.petSize}</label>
                <div class="scale-control">
                  <input id="scale" type="range" min="40" max="140" step="5" value="100"/>
                  <output id="scale-value" for="scale">100%</output>
                </div>
              </div>
              ${$("reducedMotion")}
            </div>
            <h3>${e.general.behavior}</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label" id="label-visible">${e.general.showPet[0]}</span>
                <p>${e.general.showPet[1]}</p></div>
                <button class="switch" id="visible-switch" type="button" role="switch" aria-checked="true"
                  aria-labelledby="label-visible"><span></span></button>
              </div>
              ${$("hideInFullscreen", Be)}
              <div class="fullscreen-add">
                <button class="secondary-button" id="add-fullscreen-app" type="button">${e.general.addApp}</button>
                <button class="secondary-button" id="browse-fullscreen-app" type="button" ${E ? "" : "hidden"}>${e.general.browse}</button>
              </div>
              <div id="running-apps" class="running-apps-host"></div>
              <div id="fullscreen-apps" class="fullscreen-apps"></div>
            </div>
            <h3>${e.general.desktop}</h3>
            <div class="pref-group">
              ${$("alwaysOnTop")}
              ${b && navigator.platform.startsWith("Mac") ? $("showOnAllSpaces") : ""}
              ${$("clickThrough")}
              <div class="pref-row">
                <div><span class="pref-label">${e.general.position}</span><p>${e.general.positionNote}</p></div>
                <button class="secondary-button" id="reset-position" type="button">${e.general.findPet}</button>
              </div>
            </div>
          </section>
          <section id="page-input" aria-labelledby="title-input" hidden>
            <h1 id="title-input">${e.input.title}</h1>
            <h3>${e.input.connection}</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label">${e.input.globalMonitor}</span><p id="permission-description">${e.input.badge.detecting}</p></div>
                <span class="connection-status" id="permission-badge" role="status">${e.input.badge.detecting}</span>
              </div>
              <div class="pref-row connection-help" id="connection-help" hidden>
                <p>${e.input.status.help}</p>
                <button type="button" class="secondary-button" data-open-privacy>${e.input.status.viewPermission}</button>
              </div>
              ${$("paused")}
            </div>
            <h3>${e.input.keyboardFeedback}</h3>
            <div class="pref-group"><div class="pref-row"><label class="pref-label" for="keyboard-layout">${e.input.keyboardLayout}</label>
              <select class="breed-select" id="keyboard-layout">${Object.entries(
                  e.input.layouts,
              )
                  .map(([t, s]) => `<option value="${t}">${s}</option>`)
                  .join(
                      "",
                  )}</select></div>${$("showKeyBubbles")}${$("showKeyLabels")}</div>
            <h3>${e.input.sounds}</h3>
            ${G.map(Ke).join("")}
          </section>
          <section id="page-privacy" aria-labelledby="title-privacy" hidden>
            <h1 id="title-privacy">${e.privacy.title}</h1>
            <h3>${e.privacy.privacy}</h3>
            <div class="pref-group">${$("privacyMode")}</div>
            <p class="pref-note">${e.privacy.note}</p>
            <h3>${e.privacy.launch}</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label" id="label-autostart">${e.privacy.launchAtLogin[0]}</span>
                <p id="note-autostart">${e.privacy.launchAtLogin[1]}</p></div>
                <button class="switch" id="autostart-switch" type="button" role="switch" aria-checked="false"
                  aria-labelledby="label-autostart" aria-describedby="note-autostart"><span></span></button>
              </div>
            </div>
            <h3>${e.privacy.permissions}</h3>
            ${E ? `<p class="pref-note">${e.privacy.windowsNote}</p>` : ""}
            <div class="pref-group" ${E ? "hidden" : ""}>
              <div class="pref-row permission-row">
                <div><span class="pref-label">${e.privacy.inputMonitoring}</span><p id="input-permission-note">${e.privacy.inputMonitoringNote}</p></div>
                <div class="permission-actions">
                  <button class="primary-button" id="request-input" type="button">${e.privacy.enableInput}</button>
                  <button class="secondary-button" id="open-input-settings" type="button">${e.privacy.systemSettings} ↗</button>
                </div>
              </div>
              <div class="pref-row permission-row">
                <div><span class="pref-label">${e.privacy.accessibility}</span><p>${e.privacy.accessibilityNote}</p></div>
                <button class="secondary-button" id="request-accessibility" type="button">${e.privacy.grantAccessibility}</button>
              </div>
            </div>
          </section>
          <section id="page-about" aria-labelledby="title-about" hidden>
            <h1 id="title-about">${e.about.title}</h1>
            <div class="pref-group about-brand">
              <strong>${q}</strong>
              <span>${e.about.version} ${I}</span>
              <p>${e.about.tagline}</p>
            </div>
            <h3>${e.about.updates}</h3>
            <div class="pref-group" id="update-card">
              <div id="update-body" class="update-body"></div>
            </div>
            <h3>${e.about.downloadSection}</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label">${e.about.chinaNetwork}</span><p>gitee.com/chingyim/mimi</p></div>
                <button class="secondary-button" type="button" data-link="${ue}">${e.about.open}</button>
              </div>
              <div class="pref-row">
                <div><span class="pref-label">${e.about.worldNetwork}</span><p>github.com/Chingyim/Mimi</p></div>
                <button class="secondary-button" type="button" data-link="${pe}">${e.about.open}</button>
              </div>
            </div>
            <h3>${e.about.privacySection}</h3>
            <div class="pref-group notes">
              <p class="pref-note">${e.about.privacyNotes[0]}</p>
              <p class="pref-note">${e.about.privacyNotes[1]}</p>
              <p class="pref-note">${e.about.privacyNotes[E ? 3 : 2]}</p>
            </div>
          </section>
        </div>
      </div>
      <div class="toast" id="panel-toast" role="status" hidden></div>
    </section>`;
    const p = n("#settings"),
        u = n("#scale"),
        T = n("#keyboard-layout");
    T.addEventListener("change", () => {
        M({ keyboardLayout: T.value });
    });
    const B = n("#breed"),
        K = n("#language"),
        ge = [...p.querySelectorAll("[data-setting]")];
    function X(t) {
        for (const { id: s } of W) {
            const i = s === t,
                d = n(`[data-page="${s}"]`);
            (i
                ? d.setAttribute("aria-current", "page")
                : d.removeAttribute("aria-current"),
                (n(`#page-${s}`).hidden = !i));
        }
        n(".panel-scroll").scrollTop = 0;
    }
    for (const { id: t } of W)
        n(`[data-page="${t}"]`).addEventListener("click", () => X(t));
    n("[data-open-privacy]").addEventListener("click", () => {
        (X("privacy"), n('[data-page="privacy"]').focus());
    });
    function Y(t) {
        ((n("#scale-value").textContent = `${t}%`),
            u.setAttribute("aria-valuetext", `${t}%`));
        const s = (t - Number(u.min)) / (Number(u.max) - Number(u.min));
        u.style.setProperty("--filled", `${100 * s}%`);
    }
    function J(t, s) {
        const i = n(`#${t}-volume`);
        ((n(`#${t}-value`).textContent = `${s}%`),
            i.setAttribute("aria-valuetext", `${s}%`),
            i.style.setProperty("--filled", `${s}%`));
    }
    function k(t) {
        const s = n("#panel-toast");
        ((s.textContent = t),
            (s.hidden = !1),
            clearTimeout(m),
            (m = setTimeout(() => {
                s.hidden = !0;
            }, 4500)));
    }
    function g(t) {
        (console.error(t), k(typeof t == "string" ? F(t) : e.toast.failed));
    }
    function z(t) {
        ((o = { ...t }),
            (T.value = o.keyboardLayout),
            (B.value = o.breed),
            (K.value = o.language));
        for (const i of G) {
            n(`#${i}-tone`).value = o[`${i}Tone`];
            const d = o[`${i}Volume`];
            ((n(`#${i}-volume`).value = String(d)), J(i, d));
        }
        for (const i of ge) {
            const d = i.dataset.setting;
            i.setAttribute("aria-checked", String(o[d]));
        }
        const s = Math.round(o.scale * 100);
        ((u.value = String(s)), Y(s), me(), c && Q(c));
    }
    async function M(t) {
        const s = ++f;
        try {
            const i = await h.updateSettings(t);
            s === f && z(i);
        } catch (i) {
            (g(i), z(o));
        }
    }
    function Q(t) {
        const s = t.permissions,
            i = s.listenerRunning,
            d =
                t.paused || o.paused
                    ? e.input.status.paused
                    : t.systemPrivacy
                      ? e.input.status.secure
                      : o.privacyMode
                        ? e.privacy.privacyMode[0]
                        : e.input.status.following;
        n("#permission-description").textContent = b
            ? i
                ? d
                : E
                  ? e.input.status.connecting
                  : s.message || e.input.status.waiting
            : e.input.status.preview;
        const A = n("#permission-badge");
        ((A.textContent = b
            ? i
                ? e.input.badge.connected
                : s.inputMonitoring
                  ? e.input.badge.connecting
                  : e.input.badge.pending
            : e.input.badge.preview),
            A.classList.toggle("is-ready", b && i),
            (n("#connection-help").hidden = !b || i || s.inputMonitoring));
        const N = s.inputMonitoring || i;
        ((n("#input-permission-note").textContent = b
            ? N
                ? e.privacy.inputMonitoringGranted
                : e.privacy.inputMonitoringPending
            : e.input.status.disabled),
            (n("#request-input").hidden = !b || N),
            (n("#open-input-settings").disabled = !b));
        const ae = n("#request-accessibility");
        ((ae.disabled = !b || s.accessibility),
            (ae.textContent = s.accessibility
                ? e.privacy.granted
                : e.privacy.grantAccessibility));
    }
    function ye(t) {
        ((c = t), Q(t));
    }
    for (const t of G) {
        const s = n(`#${t}-tone`),
            i = n(`#${t}-volume`),
            d = () => {
                (r.stop(), r.play(s.value, Number(i.value)).catch(g));
            };
        (s.addEventListener("change", () => {
            (d(), M({ [`${t}Tone`]: s.value }));
        }),
            i.addEventListener("input", () => J(t, Number(i.value))),
            i.addEventListener("change", () => {
                (d(), M({ [`${t}Volume`]: Number(i.value) }));
            }),
            n(`#${t}-preview`).addEventListener("click", d));
    }
    function me() {
        const t = l.querySelector("#fullscreen-apps");
        if (!t) return;
        const s = o.fullscreenTargets ?? [];
        if (s.length === 0) {
            t.innerHTML = `<p class="pref-note fullscreen-empty">${e.general.appsEmpty}</p>`;
            return;
        }
        t.innerHTML = `<div class="pill-row">${s
            .map(
                (i, d) => `
      <span class="app-pill" title="${i.id}">
        <span class="app-pill-name">${i.name}</span>
        <button class="app-pill-remove" type="button" data-fullscreen-remove="${d}"
          aria-label="${e.general.removeApp} ${i.name}">×</button>
      </span>`,
            )
            .join("")}</div>`;
    }
    l.querySelector("#fullscreen-apps")?.addEventListener("click", (t) => {
        const s = t.target.closest("[data-fullscreen-remove]");
        if (!s) return;
        const i = Number(s.dataset.fullscreenRemove),
            d = (o.fullscreenTargets ?? []).filter((A, N) => N !== i);
        M({ fullscreenTargets: d });
    });
    const C = l.querySelector("#running-apps");
    function $e() {
        C && (C.innerHTML = "");
    }
    async function we() {
        if (C)
            try {
                const t = (await h.listRunningApps()).filter(
                    (s) =>
                        !(o.fullscreenTargets ?? []).some((i) => i.id === s.id),
                );
                if (t.length === 0) {
                    C.innerHTML = `<p class="pref-note fullscreen-empty">${e.general.pickerEmpty}</p>`;
                    return;
                }
                C.innerHTML = `<div class="running-apps">
        ${t
            .map(
                (
                    s,
                ) => `<button type="button" class="running-app" data-running-app="${s.id}"
            data-running-name="${s.appName}" data-running-dir="${s.dir ?? ""}" title="${s.title}">
          <span class="running-app-name">${s.appName}</span>
          <span class="running-app-title">${s.title}</span>
        </button>`,
            )
            .join("")}
      </div>`;
            } catch (t) {
                g(t);
            }
    }
    (C?.addEventListener("click", (t) => {
        const s = t.target.closest("[data-running-app]");
        if (!s) return;
        const i = s.dataset.runningApp,
            d = (s.dataset.runningName ?? i).trim(),
            A = s.dataset.runningDir || void 0,
            N = [...(o.fullscreenTargets ?? []), { id: i, name: d, dir: A }];
        ($e(), M({ fullscreenTargets: N }));
    }),
        l
            .querySelector("#add-fullscreen-app")
            ?.addEventListener("click", () => {
                if (E) {
                    we();
                    return;
                }
                h.pickFullscreenApp()
                    .then((t) => {
                        t && k(P(e.toast.added, { name: t.name }));
                    })
                    .catch(g);
            }),
        l
            .querySelector("#browse-fullscreen-app")
            ?.addEventListener("click", () => {
                h.pickFullscreenApp()
                    .then((t) => {
                        t && k(P(e.toast.added, { name: t.name }));
                    })
                    .catch(g);
            }));
    const D = n("#visible-switch");
    function x(t) {
        (D.setAttribute("aria-checked", String(t)), (D.disabled = !b));
    }
    async function ee() {
        if (!b) {
            x(!0);
            return;
        }
        try {
            x(!(await h.petHidden()));
        } catch (t) {
            (x(!0), g(t));
        }
    }
    (D.addEventListener("click", async () => {
        if (!b) return;
        const t = D.getAttribute("aria-checked") !== "true";
        x(t);
        try {
            await h.setPetHidden(!t);
        } catch (s) {
            (x(!t), g(s));
        }
        ee();
    }),
        ee());
    const O = n("#autostart-switch"),
        H = n("#note-autostart");
    let U = !1;
    function S(t) {
        (O.setAttribute("aria-checked", String(t.enabled)),
            (O.disabled = !b || U),
            b
                ? t.requiresApproval
                    ? (H.textContent = e.toast.autostartPending)
                    : (H.textContent = e.privacy.launchAtLogin[1])
                : (H.textContent = e.toast.autostartUnsupported));
    }
    async function ke() {
        if (!b) {
            S({ enabled: !1, requiresApproval: !1 });
            return;
        }
        try {
            S(await h.autostartEnabled());
        } catch (t) {
            (S({ enabled: !1, requiresApproval: !1 }), g(t));
        }
    }
    (O.addEventListener("click", async () => {
        if (!b || U) return;
        const t = O.getAttribute("aria-checked") !== "true";
        ((U = !0), S({ enabled: !t, requiresApproval: !1 }));
        try {
            const s = await h.setAutostart(t);
            (S(s),
                s.requiresApproval
                    ? k(e.toast.autostartPending)
                    : s.enabled && k(e.toast.autostartOn));
        } catch (s) {
            (S({ enabled: !t, requiresApproval: !1 }), g(s));
        } finally {
            U = !1;
            try {
                S(await h.autostartEnabled());
            } catch {
                S({ enabled: !1, requiresApproval: !1 });
            }
        }
    }),
        ke());
    let y = { kind: "idle" },
        R = null;
    function L(t) {
        return t.replace(
            /[&<>"']/g,
            (s) =>
                ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;",
                })[s],
        );
    }
    function Te(t) {
        return t
            ? t >= 1024 * 1024
                ? `${(t / 1024 / 1024).toFixed(1)} MB`
                : `${Math.round(t / 1024)} KB`
            : "";
    }
    function te() {
        return `<p class="update-links">${e.about.webDownload}
      <button type="button" class="link-button" data-link="${ue}/releases">${e.about.gitee}</button>
      <button type="button" class="link-button" data-link="${pe}/releases">${e.about.github}</button></p>`;
    }
    function _() {
        const t = n("#update-body"),
            s = y;
        s.kind === "idle"
            ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${e.about.currentVersion} ${L(I)}</span>
        <p>${b ? e.about.checkNote : e.about.checkDisabled}</p></div>
        <button class="secondary-button" type="button" data-update="check" ${b ? "" : "disabled"}>${e.about.check}</button>
      </div>`)
            : s.kind === "checking"
              ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${e.about.checking}</span><p>${e.about.checkingNote}</p></div>
        <button class="secondary-button" type="button" disabled>${e.about.checkingButton}</button>
      </div>`)
              : s.kind === "current"
                ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${e.about.currentVersion} ${L(s.version)}</span><p>${e.about.upToDate}</p></div>
        <button class="secondary-button" type="button" data-update="check">${e.about.checkAgain}</button>
      </div>`)
                : s.kind === "available"
                  ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${P(e.about.available, { version: L(s.version) })}${s.size ? ` (${Te(s.size)})` : ""}</span>
        ${s.notes ? `<p class="update-notes">${L(s.notes)}</p>` : ""}</div>
        <button class="primary-button" type="button" data-update="download">${e.about.download}</button>
      </div>${te()}`)
                  : s.kind === "downloading"
                    ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${P(e.about.downloading, { version: L(s.version), percent: s.percent })}</span>
        <div class="update-progress" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100">
          <span style="width:${s.percent}%"></span></div></div>
        <button class="secondary-button" type="button" data-update="cancel">${e.about.cancel}</button>
      </div>`)
                    : s.kind === "done"
                      ? (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${P(e.about.downloaded, { version: L(s.version) })}</span>
        <p>${e.about.installNote}</p>
        ${E ? "" : `<p>${e.about.gatekeeperNote}</p>`}</div>
        <button class="secondary-button" type="button" data-update="reveal">${e.about.reveal}</button>
      </div>`)
                      : (t.innerHTML = `<div class="update-row">
        <div><span class="pref-label">${e.about.failed}</span><p>${L(s.message)}</p></div>
        <button class="secondary-button" type="button" data-update="check">${e.about.retry}</button>
      </div>${te()}`);
    }
    async function Me() {
        ((y = { kind: "checking" }), _());
        try {
            const t = await h.checkUpdate();
            t.available && t.version && t.file
                ? ((R = { file: t.file }),
                  (y = {
                      kind: "available",
                      version: t.version,
                      notes: t.notes,
                      size: t.size,
                      file: t.file,
                  }))
                : (y = { kind: "current", version: t.current });
        } catch (t) {
            y = {
                kind: "failed",
                message: typeof t == "string" ? F(t) : e.toast.updateOffline,
            };
        }
        _();
    }
    async function Se() {
        if (!R) return;
        const t = y.kind === "available" ? y.version : "";
        ((y = { kind: "downloading", version: t, percent: 0 }), _());
        try {
            const s = await h.downloadUpdate(R.file);
            y = { kind: "done", version: t, path: s };
        } catch (s) {
            y = {
                kind: "failed",
                message: typeof s == "string" ? F(s) : e.toast.updateFailed,
            };
        }
        _();
    }
    (n("#update-body").addEventListener("click", (t) => {
        const s = t.target,
            i = s.closest("[data-link]");
        if (i) {
            h.openLink(i.dataset.link).catch(g);
            return;
        }
        const d = s.closest("[data-update]")?.dataset.update;
        d === "check"
            ? Me()
            : d === "download"
              ? Se()
              : d === "cancel"
                ? h.cancelUpdate()
                : d === "reveal" &&
                  y.kind === "done" &&
                  h.revealDownload(y.path).catch(g);
    }),
        h.onUpdateProgress(({ downloaded: t, total: s }) => {
            if (y.kind !== "downloading") return;
            const i = s > 0 ? Math.min(100, Math.round((t / s) * 100)) : 0;
            i !== y.percent && ((y = { ...y, percent: i }), _());
        }),
        p.querySelectorAll("[data-link]").forEach((t) => {
            t.closest("#update-body") ||
                t.addEventListener("click", () => {
                    h.openLink(t.dataset.link).catch(g);
                });
        }),
        _());
    function se() {
        (r.dispose(), a());
    }
    (n("#close-settings").addEventListener("click", se),
        l.addEventListener("keydown", (t) => {
            if (
                (t.key === "Escape" && (t.preventDefault(), se()),
                t.key === "Tab" && !b)
            ) {
                const s = [
                        ...p.querySelectorAll(
                            "button:enabled, input:enabled, select:enabled",
                        ),
                    ].filter((A) => A.getClientRects().length > 0),
                    i = s[0],
                    d = s.at(-1);
                t.shiftKey && document.activeElement === i
                    ? (t.preventDefault(), d?.focus())
                    : !t.shiftKey &&
                      document.activeElement === d &&
                      (t.preventDefault(), i?.focus());
            }
        }),
        p.addEventListener("click", (t) => {
            const i = t.target.closest("[data-setting]")?.dataset.setting;
            i && M({ [i]: !o[i] });
        }));
    let j;
    function ne() {
        clearTimeout(j);
        const t = Number(u.value) / 100;
        t !== o.scale && M({ scale: t });
    }
    return (
        u.addEventListener("input", () => {
            (Y(Number(u.value)), clearTimeout(j), (j = setTimeout(ne, 120)));
        }),
        u.addEventListener("change", ne),
        K.addEventListener("change", () => {
            const t = K.value;
            h.updateSettings({ language: t })
                .then(() => window.location.reload())
                .catch(g);
        }),
        B.addEventListener("change", () => {
            M({ breed: B.value });
        }),
        n("#request-input").addEventListener("click", () => {
            h.permission("inputMonitoring")
                .then(() => k(e.toast.requestInput))
                .catch(g);
        }),
        n("#open-input-settings").addEventListener("click", () => {
            h.permission("inputMonitoring", !0).catch(g);
        }),
        n("#request-accessibility").addEventListener("click", () => {
            h.permission("accessibility")
                .then(() => k(e.toast.requestAccessibility))
                .catch(g);
        }),
        n("#reset-position").addEventListener("click", () => {
            h.reset()
                .then(() => k(e.toast.positionReset))
                .catch(g);
        }),
        n("#quit").addEventListener("click", () => {
            b ? h.quit().catch(g) : k(e.toast.previewQuit);
        }),
        { setSettings: z, setStatus: ye, report: g }
    );
}
const je = Object.freeze(
    Object.defineProperty(
        { __proto__: null, leafIcon: Oe, mountSettingsPanel: ze },
        Symbol.toStringTag,
        { value: "Module" },
    ),
);
export {
    Ae as B,
    fe as D,
    b as I,
    oe as S,
    Re as a,
    h as b,
    F as c,
    Oe as l,
    ze as m,
    q as p,
    je as s,
};
