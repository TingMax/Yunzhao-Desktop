const __vite__mapDeps = (
    i,
    m = __vite__mapDeps,
    d = m.f ||
        (m.f = [
            "assets/settings-panel-D0XAuKdB.js",
            "assets/index-BhaYIO8m.js",
            "assets/index-BmaOMY2y.css",
        ]),
) => i.map((i) => d[i]);
import {
    S as r,
    R as U,
    i as t,
    l as S,
    o as q,
    e as G,
    a as H,
    T as o,
    r as D,
    s as V,
    t as J,
} from "./index-BhaYIO8m.js";
const $ = "modulepreload",
    j = function (i) {
        return "/" + i;
    },
    x = {},
    Z = function (e, n, l) {
        let a = Promise.resolve();
        if (n && n.length > 0) {
            let E = function (u) {
                return Promise.all(
                    u.map((b) =>
                        Promise.resolve(b).then(
                            (p) => ({ status: "fulfilled", value: p }),
                            (p) => ({ status: "rejected", reason: p }),
                        ),
                    ),
                );
            };
            document.getElementsByTagName("link");
            const s = document.querySelector("meta[property=csp-nonce]"),
                c = s?.nonce || s?.getAttribute("nonce");
            a = E(
                n.map((u) => {
                    if (((u = j(u)), u in x)) return;
                    x[u] = !0;
                    const b = u.endsWith(".css"),
                        p = b ? '[rel="stylesheet"]' : "";
                    if (document.querySelector(`link[href="${u}"]${p}`)) return;
                    const h = document.createElement("link");
                    if (
                        ((h.rel = b ? "stylesheet" : $),
                        b || (h.as = "script"),
                        (h.crossOrigin = ""),
                        (h.href = u),
                        c && h.setAttribute("nonce", c),
                        document.head.appendChild(h),
                        b)
                    )
                        return new Promise((M, F) => {
                            (h.addEventListener("load", M),
                                h.addEventListener("error", () =>
                                    F(
                                        new Error(
                                            `Unable to preload CSS for ${u}`,
                                        ),
                                    ),
                                ));
                        });
                }),
            );
        }
        function m(s) {
            const c = new Event("vite:preloadError", { cancelable: !0 });
            if (((c.payload = s), window.dispatchEvent(c), !c.defaultPrevented))
                throw s;
        }
        return a.then((s) => {
            for (const c of s || []) c.status === "rejected" && m(c.reason);
            return e().catch(m);
        });
    };
class A {
    constructor(...e) {
        ((this.type = "Logical"),
            e.length === 1
                ? "Logical" in e[0]
                    ? ((this.width = e[0].Logical.width),
                      (this.height = e[0].Logical.height))
                    : ((this.width = e[0].width), (this.height = e[0].height))
                : ((this.width = e[0]), (this.height = e[1])));
    }
    toPhysical(e) {
        return new y(this.width * e, this.height * e);
    }
    [r]() {
        return { width: this.width, height: this.height };
    }
    toJSON() {
        return this[r]();
    }
}
class y {
    constructor(...e) {
        ((this.type = "Physical"),
            e.length === 1
                ? "Physical" in e[0]
                    ? ((this.width = e[0].Physical.width),
                      (this.height = e[0].Physical.height))
                    : ((this.width = e[0].width), (this.height = e[0].height))
                : ((this.width = e[0]), (this.height = e[1])));
    }
    toLogical(e) {
        return new A(this.width / e, this.height / e);
    }
    [r]() {
        return { width: this.width, height: this.height };
    }
    toJSON() {
        return this[r]();
    }
}
class g {
    constructor(e) {
        this.size = e;
    }
    toLogical(e) {
        return this.size instanceof A ? this.size : this.size.toLogical(e);
    }
    toPhysical(e) {
        return this.size instanceof y ? this.size : this.size.toPhysical(e);
    }
    [r]() {
        return {
            [`${this.size.type}`]: {
                width: this.size.width,
                height: this.size.height,
            },
        };
    }
    toJSON() {
        return this[r]();
    }
}
class I {
    constructor(...e) {
        ((this.type = "Logical"),
            e.length === 1
                ? "Logical" in e[0]
                    ? ((this.x = e[0].Logical.x), (this.y = e[0].Logical.y))
                    : ((this.x = e[0].x), (this.y = e[0].y))
                : ((this.x = e[0]), (this.y = e[1])));
    }
    toPhysical(e) {
        return new d(this.x * e, this.y * e);
    }
    [r]() {
        return { x: this.x, y: this.y };
    }
    toJSON() {
        return this[r]();
    }
}
class d {
    constructor(...e) {
        ((this.type = "Physical"),
            e.length === 1
                ? "Physical" in e[0]
                    ? ((this.x = e[0].Physical.x), (this.y = e[0].Physical.y))
                    : ((this.x = e[0].x), (this.y = e[0].y))
                : ((this.x = e[0]), (this.y = e[1])));
    }
    toLogical(e) {
        return new I(this.x / e, this.y / e);
    }
    [r]() {
        return { x: this.x, y: this.y };
    }
    toJSON() {
        return this[r]();
    }
}
class v {
    constructor(e) {
        this.position = e;
    }
    toLogical(e) {
        return this.position instanceof I
            ? this.position
            : this.position.toLogical(e);
    }
    toPhysical(e) {
        return this.position instanceof d
            ? this.position
            : this.position.toPhysical(e);
    }
    [r]() {
        return {
            [`${this.position.type}`]: {
                x: this.position.x,
                y: this.position.y,
            },
        };
    }
    toJSON() {
        return this[r]();
    }
}
class _ extends U {
    constructor(e) {
        super(e);
    }
    static async new(e, n, l) {
        return t("plugin:image|new", { rgba: e, width: n, height: l }).then(
            (a) => new _(a),
        );
    }
    static async fromBytes(e) {
        return t("plugin:image|from_bytes", { bytes: e }).then((n) => new _(n));
    }
    static async fromPath(e) {
        return t("plugin:image|from_path", { path: e }).then((n) => new _(n));
    }
    async rgba() {
        return t("plugin:image|rgba", { rid: this.rid }).then(
            (e) => new Uint8Array(e),
        );
    }
    async size() {
        return t("plugin:image|size", { rid: this.rid });
    }
}
function C(i) {
    return i == null
        ? null
        : typeof i == "string"
          ? i
          : i instanceof _
            ? i.rid
            : i;
}
var P;
(function (i) {
    ((i[(i.Critical = 1)] = "Critical"),
        (i[(i.Informational = 2)] = "Informational"));
})(P || (P = {}));
class Q {
    constructor(e) {
        ((this._preventDefault = !1), (this.event = e.event), (this.id = e.id));
    }
    preventDefault() {
        this._preventDefault = !0;
    }
    isPreventDefault() {
        return this._preventDefault;
    }
}
var W;
(function (i) {
    ((i.None = "none"),
        (i.Normal = "normal"),
        (i.Indeterminate = "indeterminate"),
        (i.Paused = "paused"),
        (i.Error = "error"));
})(W || (W = {}));
function N() {
    return new B(window.__TAURI_INTERNALS__.metadata.currentWindow.label, {
        skip: !0,
    });
}
async function f() {
    return t("plugin:window|get_all_windows").then((i) =>
        i.map((e) => new B(e, { skip: !0 })),
    );
}
const z = ["tauri://created", "tauri://error"];
class B {
    constructor(e, n = {}) {
        var l;
        ((this.label = e),
            (this.listeners = Object.create(null)),
            n?.skip ||
                t("plugin:window|create", {
                    options: {
                        ...n,
                        parent:
                            typeof n.parent == "string"
                                ? n.parent
                                : (l = n.parent) === null || l === void 0
                                  ? void 0
                                  : l.label,
                        label: e,
                    },
                })
                    .then(async () => this.emit("tauri://created"))
                    .catch(async (a) => this.emit("tauri://error", a)));
    }
    static async getByLabel(e) {
        var n;
        return (n = (await f()).find((l) => l.label === e)) !== null &&
            n !== void 0
            ? n
            : null;
    }
    static getCurrent() {
        return N();
    }
    static async getAll() {
        return f();
    }
    static async getFocusedWindow() {
        for (const e of await f()) if (await e.isFocused()) return e;
        return null;
    }
    async listen(e, n) {
        return this._handleTauriEvent(e, n)
            ? () => {
                  const l = this.listeners[e];
                  l.splice(l.indexOf(n), 1);
              }
            : S(e, n, { target: { kind: "Window", label: this.label } });
    }
    async once(e, n) {
        return this._handleTauriEvent(e, n)
            ? () => {
                  const l = this.listeners[e];
                  l.splice(l.indexOf(n), 1);
              }
            : q(e, n, { target: { kind: "Window", label: this.label } });
    }
    async emit(e, n) {
        if (z.includes(e)) {
            for (const l of this.listeners[e] || [])
                l({ event: e, id: -1, payload: n });
            return;
        }
        return G(e, n);
    }
    async emitTo(e, n, l) {
        if (z.includes(n)) {
            for (const a of this.listeners[n] || [])
                a({ event: n, id: -1, payload: l });
            return;
        }
        return H(e, n, l);
    }
    _handleTauriEvent(e, n) {
        return z.includes(e)
            ? (e in this.listeners
                  ? this.listeners[e].push(n)
                  : (this.listeners[e] = [n]),
              !0)
            : !1;
    }
    async scaleFactor() {
        return t("plugin:window|scale_factor", { label: this.label });
    }
    async innerPosition() {
        return t("plugin:window|inner_position", { label: this.label }).then(
            (e) => new d(e),
        );
    }
    async outerPosition() {
        return t("plugin:window|outer_position", { label: this.label }).then(
            (e) => new d(e),
        );
    }
    async innerSize() {
        return t("plugin:window|inner_size", { label: this.label }).then(
            (e) => new y(e),
        );
    }
    async outerSize() {
        return t("plugin:window|outer_size", { label: this.label }).then(
            (e) => new y(e),
        );
    }
    async isFullscreen() {
        return t("plugin:window|is_fullscreen", { label: this.label });
    }
    async isMinimized() {
        return t("plugin:window|is_minimized", { label: this.label });
    }
    async isMaximized() {
        return t("plugin:window|is_maximized", { label: this.label });
    }
    async isFocused() {
        return t("plugin:window|is_focused", { label: this.label });
    }
    async isDecorated() {
        return t("plugin:window|is_decorated", { label: this.label });
    }
    async isResizable() {
        return t("plugin:window|is_resizable", { label: this.label });
    }
    async isMaximizable() {
        return t("plugin:window|is_maximizable", { label: this.label });
    }
    async isMinimizable() {
        return t("plugin:window|is_minimizable", { label: this.label });
    }
    async isClosable() {
        return t("plugin:window|is_closable", { label: this.label });
    }
    async isVisible() {
        return t("plugin:window|is_visible", { label: this.label });
    }
    async title() {
        return t("plugin:window|title", { label: this.label });
    }
    async theme() {
        return t("plugin:window|theme", { label: this.label });
    }
    async isAlwaysOnTop() {
        return t("plugin:window|is_always_on_top", { label: this.label });
    }
    async activityName() {
        return t("plugin:window|activity_name", { label: this.label });
    }
    async sceneIdentifier() {
        return t("plugin:window|scene_identifier", { label: this.label });
    }
    async center() {
        return t("plugin:window|center", { label: this.label });
    }
    async requestUserAttention(e) {
        let n = null;
        return (
            e &&
                (e === P.Critical
                    ? (n = { type: "Critical" })
                    : (n = { type: "Informational" })),
            t("plugin:window|request_user_attention", {
                label: this.label,
                value: n,
            })
        );
    }
    async setResizable(e) {
        return t("plugin:window|set_resizable", {
            label: this.label,
            value: e,
        });
    }
    async setEnabled(e) {
        return t("plugin:window|set_enabled", { label: this.label, value: e });
    }
    async isEnabled() {
        return t("plugin:window|is_enabled", { label: this.label });
    }
    async setMaximizable(e) {
        return t("plugin:window|set_maximizable", {
            label: this.label,
            value: e,
        });
    }
    async setMinimizable(e) {
        return t("plugin:window|set_minimizable", {
            label: this.label,
            value: e,
        });
    }
    async setClosable(e) {
        return t("plugin:window|set_closable", { label: this.label, value: e });
    }
    async setTitle(e) {
        return t("plugin:window|set_title", { label: this.label, value: e });
    }
    async maximize() {
        return t("plugin:window|maximize", { label: this.label });
    }
    async unmaximize() {
        return t("plugin:window|unmaximize", { label: this.label });
    }
    async toggleMaximize() {
        return t("plugin:window|toggle_maximize", { label: this.label });
    }
    async minimize() {
        return t("plugin:window|minimize", { label: this.label });
    }
    async unminimize() {
        return t("plugin:window|unminimize", { label: this.label });
    }
    async show() {
        return t("plugin:window|show", { label: this.label });
    }
    async hide() {
        return t("plugin:window|hide", { label: this.label });
    }
    async close() {
        return t("plugin:window|close", { label: this.label });
    }
    async destroy() {
        return t("plugin:window|destroy", { label: this.label });
    }
    async setDecorations(e) {
        return t("plugin:window|set_decorations", {
            label: this.label,
            value: e,
        });
    }
    async setShadow(e) {
        return t("plugin:window|set_shadow", { label: this.label, value: e });
    }
    async setEffects(e) {
        return t("plugin:window|set_effects", { label: this.label, value: e });
    }
    async clearEffects() {
        return t("plugin:window|set_effects", {
            label: this.label,
            value: null,
        });
    }
    async setAlwaysOnTop(e) {
        return t("plugin:window|set_always_on_top", {
            label: this.label,
            value: e,
        });
    }
    async setAlwaysOnBottom(e) {
        return t("plugin:window|set_always_on_bottom", {
            label: this.label,
            value: e,
        });
    }
    async setContentProtected(e) {
        return t("plugin:window|set_content_protected", {
            label: this.label,
            value: e,
        });
    }
    async setSize(e) {
        return t("plugin:window|set_size", {
            label: this.label,
            value: e instanceof g ? e : new g(e),
        });
    }
    async setMinSize(e) {
        return t("plugin:window|set_min_size", {
            label: this.label,
            value: e instanceof g ? e : e ? new g(e) : null,
        });
    }
    async setMaxSize(e) {
        return t("plugin:window|set_max_size", {
            label: this.label,
            value: e instanceof g ? e : e ? new g(e) : null,
        });
    }
    async setSizeConstraints(e) {
        function n(l) {
            return l ? { Logical: l } : null;
        }
        return t("plugin:window|set_size_constraints", {
            label: this.label,
            value: {
                minWidth: n(e?.minWidth),
                minHeight: n(e?.minHeight),
                maxWidth: n(e?.maxWidth),
                maxHeight: n(e?.maxHeight),
            },
        });
    }
    async setPosition(e) {
        return t("plugin:window|set_position", {
            label: this.label,
            value: e instanceof v ? e : new v(e),
        });
    }
    async setFullscreen(e) {
        return t("plugin:window|set_fullscreen", {
            label: this.label,
            value: e,
        });
    }
    async setFullscreenOnMonitor(e) {
        return t("plugin:window|set_fullscreen_on_monitor", {
            label: this.label,
            value: e,
        });
    }
    async setSimpleFullscreen(e) {
        return t("plugin:window|set_simple_fullscreen", {
            label: this.label,
            value: e,
        });
    }
    async setFocus() {
        return t("plugin:window|set_focus", { label: this.label });
    }
    async setFocusable(e) {
        return t("plugin:window|set_focusable", {
            label: this.label,
            value: e,
        });
    }
    async setIcon(e) {
        return t("plugin:window|set_icon", { label: this.label, value: C(e) });
    }
    async setSkipTaskbar(e) {
        return t("plugin:window|set_skip_taskbar", {
            label: this.label,
            value: e,
        });
    }
    async setCursorGrab(e) {
        return t("plugin:window|set_cursor_grab", {
            label: this.label,
            value: e,
        });
    }
    async setCursorVisible(e) {
        return t("plugin:window|set_cursor_visible", {
            label: this.label,
            value: e,
        });
    }
    async setCursorIcon(e) {
        return t("plugin:window|set_cursor_icon", {
            label: this.label,
            value: e,
        });
    }
    async setBackgroundColor(e) {
        return t("plugin:window|set_background_color", {
            label: this.label,
            value: e,
        });
    }
    async setCursorPosition(e) {
        return t("plugin:window|set_cursor_position", {
            label: this.label,
            value: e instanceof v ? e : new v(e),
        });
    }
    async setIgnoreCursorEvents(e) {
        return t("plugin:window|set_ignore_cursor_events", {
            label: this.label,
            value: e,
        });
    }
    async startDragging() {
        return t("plugin:window|start_dragging", { label: this.label });
    }
    async startResizeDragging(e) {
        return t("plugin:window|start_resize_dragging", {
            label: this.label,
            value: e,
        });
    }
    async setBadgeCount(e) {
        return t("plugin:window|set_badge_count", {
            label: this.label,
            value: e,
        });
    }
    async setBadgeLabel(e) {
        return t("plugin:window|set_badge_label", {
            label: this.label,
            value: e,
        });
    }
    async setOverlayIcon(e) {
        return t("plugin:window|set_overlay_icon", {
            label: this.label,
            value: e ? C(e) : void 0,
        });
    }
    async setProgressBar(e) {
        return t("plugin:window|set_progress_bar", {
            label: this.label,
            value: e,
        });
    }
    async setVisibleOnAllWorkspaces(e) {
        return t("plugin:window|set_visible_on_all_workspaces", {
            label: this.label,
            value: e,
        });
    }
    async setTitleBarStyle(e) {
        return t("plugin:window|set_title_bar_style", {
            label: this.label,
            value: e,
        });
    }
    async setTheme(e) {
        return t("plugin:window|set_theme", { label: this.label, value: e });
    }
    async onResized(e) {
        return this.listen(o.WINDOW_RESIZED, (n) => {
            ((n.payload = new y(n.payload)), e(n));
        });
    }
    async onMoved(e) {
        return this.listen(o.WINDOW_MOVED, (n) => {
            ((n.payload = new d(n.payload)), e(n));
        });
    }
    async onCloseRequested(e) {
        return this.listen(o.WINDOW_CLOSE_REQUESTED, async (n) => {
            const l = new Q(n);
            (await e(l), l.isPreventDefault() || (await this.destroy()));
        });
    }
    async onDragDropEvent(e) {
        const n = await this.listen(o.DRAG_ENTER, (s) => {
                e({
                    ...s,
                    payload: {
                        type: "enter",
                        paths: s.payload.paths,
                        position: new d(s.payload.position),
                    },
                });
            }),
            l = await this.listen(o.DRAG_OVER, (s) => {
                e({
                    ...s,
                    payload: {
                        type: "over",
                        position: new d(s.payload.position),
                    },
                });
            }),
            a = await this.listen(o.DRAG_DROP, (s) => {
                e({
                    ...s,
                    payload: {
                        type: "drop",
                        paths: s.payload.paths,
                        position: new d(s.payload.position),
                    },
                });
            }),
            m = await this.listen(o.DRAG_LEAVE, (s) => {
                e({ ...s, payload: { type: "leave" } });
            });
        return async () => {
            await Promise.all([n(), a(), l(), m()]);
        };
    }
    async onFocusChanged(e) {
        const n = await this.listen(o.WINDOW_FOCUS, (a) => {
                e({ ...a, payload: !0 });
            }),
            l = await this.listen(o.WINDOW_BLUR, (a) => {
                e({ ...a, payload: !1 });
            });
        return async () => {
            await Promise.all([n(), l()]);
        };
    }
    async onScaleChanged(e) {
        return this.listen(o.WINDOW_SCALE_FACTOR_CHANGED, (n) => {
            ((n.payload.size = new y(n.payload.size)), e(n));
        });
    }
    async onThemeChanged(e) {
        return this.listen(o.WINDOW_THEME_CHANGED, e);
    }
}
var O;
(function (i) {
    ((i.Disabled = "disabled"),
        (i.Throttle = "throttle"),
        (i.Suspend = "suspend"));
})(O || (O = {}));
var k;
(function (i) {
    ((i.Default = "default"), (i.FluentOverlay = "fluentOverlay"));
})(k || (k = {}));
var R;
(function (i) {
    ((i.AppearanceBased = "appearanceBased"),
        (i.Light = "light"),
        (i.Dark = "dark"),
        (i.MediumLight = "mediumLight"),
        (i.UltraDark = "ultraDark"),
        (i.Titlebar = "titlebar"),
        (i.Selection = "selection"),
        (i.Menu = "menu"),
        (i.Popover = "popover"),
        (i.Sidebar = "sidebar"),
        (i.HeaderView = "headerView"),
        (i.Sheet = "sheet"),
        (i.WindowBackground = "windowBackground"),
        (i.HudWindow = "hudWindow"),
        (i.FullScreenUI = "fullScreenUI"),
        (i.Tooltip = "tooltip"),
        (i.ContentBackground = "contentBackground"),
        (i.UnderWindowBackground = "underWindowBackground"),
        (i.UnderPageBackground = "underPageBackground"),
        (i.LiquidGlassRegular = "liquidGlassRegular"),
        (i.LiquidGlassClear = "liquidGlassClear"),
        (i.Mica = "mica"),
        (i.Blur = "blur"),
        (i.Acrylic = "acrylic"),
        (i.Tabbed = "tabbed"),
        (i.TabbedDark = "tabbedDark"),
        (i.TabbedLight = "tabbedLight"));
})(R || (R = {}));
var T;
(function (i) {
    ((i.FollowsWindowActiveState = "followsWindowActiveState"),
        (i.Active = "active"),
        (i.Inactive = "inactive"));
})(T || (T = {}));
document.body.classList.toggle(
    "mac-settings",
    navigator.platform.startsWith("Mac"),
);
const L = document.querySelector("#app");
let w;
async function K() {
    const i = await t("get_settings_state"),
        e = D(i.settings.language, i.settings.systemLanguage);
    (V(e), (document.title = `Mimi ${J().frame.title}`));
    const { mountSettingsPanel: n } = await Z(
        async () => {
            const { mountSettingsPanel: l } =
                await import("./settings-panel-D0XAuKdB.js").then((a) => a.s);
            return { mountSettingsPanel: l };
        },
        __vite__mapDeps([0, 1, 2]),
    );
    ((w = n(L, () => {
        N().close().catch(w?.report);
    })),
        await S("pet-settings", ({ payload: l }) => {
            if (
                l.language === "auto" &&
                i.settings.language === "auto" &&
                D(l.language, l.systemLanguage) !== e
            ) {
                window.location.reload();
                return;
            }
            w?.setSettings(l);
        }),
        await S("panel-status", (l) => w?.setStatus(l.payload), {
            target: "settings",
        }),
        w.setSettings(i.settings),
        w.setStatus(i.status),
        L.focus());
}
L.tabIndex = -1;
K().catch((i) => w?.report(i));
