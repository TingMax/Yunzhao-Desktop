import { t as ot, s as Jn, r as jn, f as He } from "./index-BhaYIO8m.js";
import {
    S as k,
    D as rn,
    I as $,
    l as ts,
    p as se,
    b as N,
    a as es,
    c as ns,
    m as ss,
    B as os,
} from "./settings-panel-D0XAuKdB.js";
const R = { x: 118, y: 331, width: 276, height: 72 },
    $t = 8,
    Nt = 11.8,
    Ft = R.x + R.width / 2,
    ln = R.y + R.height,
    ft = 520,
    hn = 0.68,
    dn = 340;
function G(t, e, n = 0) {
    const s = ft / (ft + ln - e),
        o = (t - Ft) * s;
    return { x: Ft + o, y: dn + (e - R.y) * hn * s - n * s };
}
function is(t) {
    const e = t.y - dn,
        n = R.y + (e * (ft + R.height)) / (ft * hn + e);
    return { x: Ft + ((t.x - Ft) * (ft + ln - n)) / ft, y: n };
}
function xt(t, e, n, s, o) {
    return [G(t, e, o), G(t + n, e, o), G(t + n, e + s, o), G(t, e + s, o)];
}
const ht = [
        [
            ["Escape", "esc"],
            ..."1234567890".split("").map((t) => [`Digit${t}`, t]),
            ["Minus", "−"],
            ["Equal", "+"],
            ["Backspace", "⌫", 1.8],
        ],
        [
            ["Tab", "⇥", 1.35],
            ..."QWERTYUIOP".split("").map((t) => [`Key${t}`, t]),
            ["BracketLeft", "["],
            ["BracketRight", "]"],
            ["Backslash", "\\", 1.45],
        ],
        [
            ["CapsLock", "⇪", 1.7],
            ..."ASDFGHJKL".split("").map((t) => [`Key${t}`, t]),
            ["Semicolon", ";"],
            ["Quote", "'"],
            ["Enter", "↵", 2.1],
        ],
        [
            ["ShiftLeft", "⇧", 2.15],
            ..."ZXCVBNM".split("").map((t) => [`Key${t}`, t]),
            ["Comma", ","],
            ["Period", "."],
            ["Slash", "/"],
            ["ShiftRight", "⇧", 2.65],
        ],
        [
            ["ControlLeft", "ctrl", 1.35],
            ["AltLeft", "⌥", 1.2],
            ["MetaLeft", "⌘", 1.35],
            ["Space", "", 5.5],
            ["MetaRight", "⌘", 1.3],
            ["AltRight", "⌥", 1.2],
            ["ControlRight", "ctrl"],
            ["ArrowLeft", "←"],
            ["ArrowDown", "↓"],
            ["ArrowRight", "→"],
        ],
    ],
    un = {
        Backquote: "^",
        KeyY: "Z",
        KeyZ: "Y",
        Minus: "ß",
        Equal: "´",
        BracketLeft: "Ü",
        BracketRight: "+",
        Semicolon: "Ö",
        Quote: "Ä",
        Backslash: "#",
        IntlBackslash: "<",
        Slash: "−",
        AltRight: "AltGr",
    },
    as = [
        [ht[0][0], ["Backquote", "^"], ...ht[0].slice(1)],
        [...ht[1].slice(0, -1), ["EnterUpper", "", 1.45]],
        [...ht[2].slice(0, -1), ["Backslash", "#"], ["Enter", "↵", 1.1]],
        [["ShiftLeft", "⇧", 1.15], ["IntlBackslash", "<"], ...ht[3].slice(1)],
        ht[4],
    ];
function cn(t) {
    return t.flatMap((e, n) => {
        const s = e.reduce((i, r) => i + (r[2] ?? 1), 0),
            o = (R.width - 12) / s;
        let a = 0;
        return e.flatMap(([i, r, l = 1]) => {
            const h = l * o - 2,
                d = {
                    code: i,
                    label: r,
                    x: R.x + R.width - 6 - a * o - h,
                    y: R.y + R.height - 6 - n * 12 - 10,
                    width: h,
                    height: 10,
                    side: a + l / 2 < s / 2 ? "right" : "left",
                };
            return (
                (a += l),
                i === "ArrowDown"
                    ? [
                          { ...d, height: 4.5 },
                          {
                              ...d,
                              code: "ArrowUp",
                              label: "↑",
                              y: d.y + 5.5,
                              height: 4.5,
                          },
                      ]
                    : [d]
            );
        });
    });
}
const rs = cn(ht),
    ve = cn(as),
    oe = ve.find((t) => t.code === "Enter"),
    Ut = ve.find((t) => t.code === "EnterUpper");
oe.extension = { width: Ut.width, height: Ut.y + Ut.height - oe.y - oe.height };
const he = { us: rs, de: ve.filter((t) => t !== Ut) },
    ls = { us: Ue(he.us), de: Ue(he.de) };
function Ue(t) {
    return new Map(t.map((e) => [e.code, e]));
}
function hs(t) {
    return he[t];
}
function fn(t, e = "us") {
    return ls[e].get(t);
}
function ds(t, e = "us") {
    return (e === "de" ? un[t] : void 0) ?? ot().keys.words[t] ?? yn(t, e);
}
function yn(t, e = "us") {
    return (
        (e === "de" ? un[t] : void 0) ??
        ot().keys.caps[t] ??
        ot().keys.words[t] ??
        fn(t, e)?.label ??
        t.replace(/^(Key|Digit)/, "").replace(/Left|Right/g, "")
    );
}
function ie(t, e = "us") {
    const n = fn(t, e);
    return n
        ? { ...G(n.x + n.width / 2, n.y + n.height / 2, Nt), side: n.side }
        : void 0;
}
function pn(t, e) {
    const n = Math.cos(t),
        s = Math.sin(t),
        o = Math.cos(e),
        a = Math.sin(e),
        i = Math.hypot(n, 0.76 * s),
        r = (h, d, u) => [h * n + u * s, d * o + (u * n - h * s) * a],
        l = (h, d, u) => [h * i + u * s, d * o + (u * n - h * s) * a];
    return {
        project: r,
        contour: l,
        crownControl: l(0, -38, -9),
        cy: n,
        cp: o,
    };
}
function Me(t) {
    return t.turn * 0.008 + t.headLean.x * 35e-5;
}
function de(t, e, n) {
    const s = (r, l, h = 0) => {
            const d = Math.max(0, (-36 - l) / 23) * n,
                u = -5 - (r - 34) * 0.5 + (l + 28) * 0.22 + h;
            return t(e * r + 0.38 * d, l, u - e * 0.4 * d);
        },
        o = s(50, -14),
        a = t(e * 57, 2, -3),
        i = [o[0] + (o[0] - a[0]) * 0.75, o[1] + (o[1] - a[1]) * 0.75];
    return {
        side: e,
        point: s,
        outer: o,
        outerBase: i,
        outerTip: s(47, -57),
        temple: a,
        inner: s(16, -34),
        innerBase: s(20, -36),
        innerTip: s(36, -61),
        tip: s(41, -59),
    };
}
function Vt(t) {
    const { project: e } = pn(t.headYaw, t.headPitch),
        n = Me(t),
        s = Math.cos(n),
        o = Math.sin(n),
        a = ([i, r]) => [231 + i * s - r * o, 126 + t.breath + i * o + r * s];
    return [-1, 1].map((i) => {
        const r = de(e, i, i < 0 ? t.earLeft : t.earRight),
            [l, h] = a(r.tip),
            [d, u] = a(r.outer),
            [c] = a(r.inner),
            f = Math.abs(d - c) + 2,
            p = u - h + 5;
        return {
            x: (l + (d + c) / 2) / 2 - f / 2,
            y: h - 1,
            width: f,
            height: p,
            kind: "ellipse",
        };
    });
}
const lt = 0.84,
    ue = { x: 96, y: 344 },
    Q = { left: 73, right: 106, top: 329, bottom: 361 },
    us = 450,
    Xe = 0.12,
    cs = 440,
    fs = 800,
    gn = 1e3;
function bn(t) {
    return t.startsWith("Wheel") ? gn : 1150;
}
const J = { left: { x: 209, y: 322 }, right: { x: 250, y: 323 } };
function $e(t, e, n) {
    const s = n ? 0 : 16 * Math.max(0, Math.min(1, 1 - (e - t.at) / 55));
    return { x: t.x, y: t.y - s };
}
function Ct(t) {
    const e = Math.max(0, Math.min(1, (312 - t) / 186));
    return e * (0.8 + 0.2 * e);
}
function Mt(t) {
    return {
        x: t.headLean.x + t.turn * 1.35,
        y: t.headLean.y + t.gaze.y * 0.65,
    };
}
function xn(t, e) {
    const n = Ct(211);
    return {
        x: (e === "left" ? 200 : 265) + t.trunk.x * n,
        y: 211 + (t.trunk.y + t.breath) * n,
    };
}
function Fe(t, e) {
    const n = J[e],
        s = t.keyboardReady;
    return {
        x: n.x + s * ((e === "left" ? 5 : 1) + t.trunk.x * Ct(257)),
        y: n.y + s * (258 + t.trunk.y * Ct(257) - n.y),
    };
}
function St(t, e) {
    const n = e * lt;
    return {
        x: (t.x - k.anchorX) / n + k.anchorX,
        y: (t.y - k.anchorY) / n + k.anchorY,
    };
}
function ys(t, e) {
    const n = e * lt;
    return {
        x: (t.x - k.anchorX) * n + k.anchorX,
        y: (t.y - k.anchorY) * n + k.anchorY,
    };
}
function Ge(t, e, n, s, o = !1) {
    if (s) {
        ((t.x = e.x), (t.y = e.y), (t.vx = t.vy = 0));
        return;
    }
    const a = Math.max(1, Math.ceil(n / (1 / 120))),
        i = Math.min(n / a, 1 / 120),
        r = o ? 3600 : 330,
        l = o ? 112 : 29;
    for (let h = 0; h < a; h++)
        ((t.vx += ((e.x - t.x) * r - t.vx * l) * i),
            (t.vy += ((e.y - t.y) * r - t.vy * l) * i),
            (t.x += t.vx * i),
            (t.y += t.vy * i));
}
const ae = { x: 173, y: 84, width: 116, height: 100, kind: "ellipse" },
    ps = [
        { x: 175, y: 154, width: 111, height: 100, kind: "ellipse" },
        { x: 163, y: 193, width: 135, height: 108, kind: "ellipse" },
        { x: 162, y: 239, width: 138, height: 93, kind: "ellipse" },
    ];
function gs(t, e) {
    const n = Ct(t.y + t.height / 2);
    return { ...t, x: t.x + e.x * n, y: t.y + e.y * n };
}
function bs(t, e) {
    return (
        (((t.x - e.x) / e.width) * 2 - 1) ** 2 +
            (((t.y - e.y) / e.height) * 2 - 1) ** 2 <=
        1
    );
}
function Ke(t, e) {
    return Te(Mt(e), e.trunk, e.tail, e.tailTip, Vt(e)).some((n) => bs(t, n));
}
const xs = Array.from({ length: 6 }, (t, e) => {
        const n = R.height / 6,
            s = R.y + e * n,
            o = [0, Nt].flatMap((r) => xt(R.x, s, R.width, n, r)),
            a = Math.min(...o.map((r) => r.x)),
            i = Math.min(...o.map((r) => r.y));
        return {
            x: a,
            y: i,
            width: Math.max(...o.map((r) => r.x)) - a,
            height: Math.max(...o.map((r) => r.y)) - i,
            kind: "rect",
        };
    }),
    ms = Vt({
        headYaw: 0,
        headPitch: 0,
        turn: 0,
        headLean: { x: 0 },
        breath: 0,
        earLeft: 0,
        earRight: 0,
    });
function Te(t, e, n, s, o) {
    return [
        { ...ae, x: ae.x + t.x, y: ae.y + t.y },
        ...ps.map((a) => gs(a, e)),
        ...o.map((a) => ({ ...a, x: a.x + t.x, y: a.y + t.y })),
        { x: 277, y: 279, width: 46, height: 18, kind: "ellipse" },
        { x: 311, y: 260 + n * 0.28, width: 30, height: 31, kind: "ellipse" },
        { x: 330, y: 243 + s * 0.38, width: 43, height: 26, kind: "ellipse" },
    ];
}
function vs(
    t,
    e = ue,
    n = 0,
    s = 0,
    o = { x: 0, y: 0 },
    a = { x: 0, y: 0 },
    i = ms,
    r = Te(o, a, n, s, i),
) {
    return [
        ...r,
        ...xs,
        { x: e.x - 20, y: e.y - 16, width: 40, height: 41, kind: "ellipse" },
    ].map((h) => ({
        ...h,
        ...ys(h, t),
        width: h.width * t * lt,
        height: h.height * t * lt,
    }));
}
class mn {
    pose = {
        mouse: { ...ue },
        mouseReach: 0,
        headYaw: 0,
        headPitch: 0,
        left: { ...J.left, vx: 0, vy: 0 },
        right: { ...J.right, vx: 0, vy: 0 },
        trunk: { x: 0, y: 0 },
        headLean: { x: 0, y: 0 },
        keyboardReady: 0,
        gaze: { x: 0, y: 0 },
        turn: 0,
        breath: 0,
        closed: 0,
        petting: 0,
        tail: 0,
        tailTip: 0,
        earLeft: 0,
        earRight: 0,
        time: 0,
        active: !1,
        sleeping: !1,
        privacy: !1,
        paused: !1,
        anonymousTyping: !1,
        pressed: new Set(),
        buttons: new Set(),
        flashes: new Map(),
        bubbles: [],
    };
    frame = null;
    settings;
    seenPulse = 0;
    scrollBubble = null;
    latestPress = new Map();
    lastAction = Date.now();
    previousCursor = null;
    mouseSample = null;
    mouseTarget = { ...ue };
    capsOn = !1;
    lookUpUntil = 0;
    gripUntil = 0;
    graspStart = null;
    graspTime = 0;
    readyUntil = 0;
    keyDirection = 0;
    lastSeq = -1;
    breathPhase = 0;
    tailPhase = 0;
    nextBlink = 2.4;
    blinkIndex = 0;
    constructor(e) {
        this.settings = { ...e };
    }
    configure(e) {
        ((this.settings = { ...e }),
            e.paused || e.privacyMode
                ? this.resetInput(!0)
                : e.showKeyBubbles ||
                  ((this.pose.bubbles = []), (this.scrollBubble = null)));
    }
    receive(e, n = Date.now()) {
        if (e.seq <= this.lastSeq) return;
        ((this.lastSeq = e.seq), (this.frame = e), this.sampleMouse(e, n));
        const s =
            e.privacy ||
            e.systemPrivacy ||
            e.paused ||
            this.settings.privacyMode ||
            this.settings.paused;
        if (
            ((this.pose.privacy = !!(
                e.privacy ||
                e.systemPrivacy ||
                this.settings.privacyMode
            )),
            (this.pose.paused = e.paused || this.settings.paused),
            s)
        ) {
            this.resetInput(!0);
            return;
        }
        const o = !!(
            e.capsLock &&
            (!e.permissions.supported || e.permissions.listenerRunning)
        );
        (e.permissions.supported && !e.permissions.listenerRunning
            ? ((this.lookUpUntil = 0), (this.pose.capsAlpha = 0))
            : o !== this.capsOn &&
              ((this.lookUpUntil = n + 400), (this.lastAction = n)),
            (this.capsOn = o),
            (this.pose.pressed = new Set(e.keys)),
            (this.pose.buttons = new Set(e.buttons)));
        const a = e.pulses.at(-1);
        this.scrollBubble &&
            !(a && a.id > this.seenPulse && a.code.startsWith("Wheel")) &&
            Math.hypot(
                e.cursor.x - this.scrollBubble.cursor.x,
                e.cursor.y - this.scrollBubble.cursor.y,
            ) > 6 &&
            (this.scrollBubble = null);
        for (const i of e.pulses) {
            if (i.id <= this.seenPulse) continue;
            ((this.seenPulse = i.id),
                this.latestPress.set(i.code, i.atMs),
                this.pose.flashes.set(i.code, i.atMs),
                (this.lastAction = n));
            const r = i.code.startsWith("Wheel");
            if (
                (r || (this.scrollBubble = null),
                this.settings.showKeyBubbles && n - i.atMs < 1e3)
            ) {
                if (r) {
                    if (
                        this.scrollBubble &&
                        i.atMs - this.scrollBubble.atMs < gn
                    ) {
                        this.scrollBubble.cursor = e.cursor;
                        continue;
                    }
                    this.scrollBubble = { atMs: i.atMs, cursor: e.cursor };
                }
                const h =
                    i.code.startsWith("Mouse") || r
                        ? this.pose.mouse
                        : (ie(i.code, this.settings.keyboardLayout) ?? {
                              x: 248,
                              y: R.y,
                          });
                (this.pose.bubbles.push({
                    ...i,
                    x: h.x,
                    y: Math.min(h.y - 35, R.y - 26),
                }),
                    (this.pose.bubbles = this.pose.bubbles.slice(-7)));
            }
        }
        (e.keys.length || e.buttons.length) && (this.lastAction = n);
    }
    sampleMouse(e, n) {
        const { cursor: s } = e;
        if (
            e.paused ||
            this.settings.paused ||
            e.systemPrivacy ||
            !Number.isFinite(s.x) ||
            !Number.isFinite(s.y) ||
            (s.x === -1e4 && s.y === -1e4)
        ) {
            ((this.mouseSample = null),
                (this.gripUntil = 0),
                (this.mouseTarget = { ...this.pose.mouse }));
            return;
        }
        const o = this.mouseSample;
        if (((this.mouseSample = s), !o)) return;
        const a = s.x - o.x,
            i = s.y - o.y;
        if (!a && !i) return;
        const r = St(s, this.settings.scale);
        (Ke(r, this.pose) && e.buttons.length === 0) ||
            ((this.mouseTarget.x = Math.max(
                Q.left,
                Math.min(Q.right, this.mouseTarget.x - a * 0.16),
            )),
            (this.mouseTarget.y = Math.max(
                Q.top,
                Math.min(Q.bottom, this.mouseTarget.y - i * 0.16),
            )),
            (this.gripUntil = n + us));
    }
    resetInput(e = !1) {
        if (
            ((this.capsOn = !1),
            (this.lookUpUntil = 0),
            (this.pose.capsAlpha = 0),
            (this.scrollBubble = null),
            this.pose.pressed.clear(),
            this.pose.buttons.clear(),
            this.pose.flashes.clear(),
            (this.pose.bubbles = []),
            this.latestPress.clear(),
            this.readyUntil || !e)
        ) {
            ((this.pose.keyboardReady = 0),
                (this.pose.trunk = { x: 0, y: 0 }),
                (this.pose.headLean = { x: 0, y: 0 }),
                (this.pose.gaze = { x: 0, y: 0 }),
                (this.pose.turn = 0),
                (this.pose.headYaw = this.pose.headPitch = 0),
                (this.graspStart = null));
            for (const n of ["left", "right"])
                Object.assign(this.pose[n], J[n], { vx: 0, vy: 0 });
        }
        ((this.readyUntil = 0),
            (this.keyDirection = 0),
            e ||
                ((this.previousCursor = this.mouseSample = null),
                (this.gripUntil = 0),
                (this.mouseTarget = { ...this.pose.mouse })),
            this.frame &&
                (this.seenPulse = Math.max(
                    this.seenPulse,
                    ...this.frame.pulses.map((n) => n.id),
                )));
    }
    update(e, n) {
        e = Math.min(Math.max(e, 0), 0.15);
        const s = this.pose;
        ((s.time += e),
            (s.privacy = !!(
                this.frame?.privacy ||
                this.frame?.systemPrivacy ||
                this.settings.privacyMode
            )),
            (s.paused = !!(this.frame?.paused || this.settings.paused)),
            (s.privacy || s.paused) && this.resetInput(!0),
            (s.anonymousTyping = !!(
                this.settings.privacyMode &&
                this.frame?.typingActive &&
                !this.frame?.systemPrivacy &&
                !s.paused
            )));
        const o = this.mouseSample
                ? St(this.mouseSample, this.settings.scale)
                : { x: 230, y: 172 },
            a = this.previousCursor
                ? Math.hypot(
                      o.x - this.previousCursor.x,
                      o.y - this.previousCursor.y,
                  )
                : 0,
            i = this.mouseSample !== null && Ke(o, s);
        (i &&
            a > 0.15 &&
            a < 110 &&
            !s.paused &&
            ((s.petting = Math.min(1, s.petting + a * 0.014)),
            (this.lastAction = n)),
            (this.previousCursor = o),
            (s.petting = Math.max(0, s.petting - e * 0.6)),
            (a > 0.2 || s.anonymousTyping || i) &&
                !s.paused &&
                !this.frame?.systemPrivacy &&
                (this.lastAction = n),
            (s.sleeping = n - this.lastAction > 25e3 && !s.paused));
        const r = s.time - this.nextBlink,
            l = Math.max(0, Math.min(1, r / 0.09, (0.29 - r) / 0.16));
        r >= 0.29 && (this.nextBlink += [4.1, 5.7, 3.3][this.blinkIndex++ % 3]);
        const h =
                s.privacy || s.sleeping
                    ? 1
                    : this.settings.reducedMotion
                      ? 0
                      : l,
            d = i ? 0 : h;
        s.closed += (d - s.closed) * (1 - Math.exp(-32 * e));
        const u = { left: null, right: null };
        for (const P of s.pressed) {
            const Y = ie(P, this.settings.keyboardLayout);
            if (!Y) continue;
            const K = this.latestPress.get(P) ?? 0;
            (!u[Y.side] || K >= u[Y.side].at) &&
                (u[Y.side] = { x: Y.x, y: Y.y - 2, at: K });
        }
        const c = { left: !!u.left, right: !!u.right };
        for (const [P, Y] of s.flashes) {
            if (n - Y > 120) {
                n - Y > 500 && s.flashes.delete(P);
                continue;
            }
            const K = ie(P, this.settings.keyboardLayout);
            K &&
                !c[K.side] &&
                Y >= (u[K.side]?.at ?? 0) &&
                (u[K.side] = { x: K.x, y: K.y - 2, at: Y });
        }
        const f = [
                "MouseLeft",
                "MouseRight",
                "MouseMiddle",
                "MouseBack",
                "MouseForward",
                "WheelUp",
                "WheelDown",
            ].some((P) => n - (s.flashes.get(P) ?? 0) < 180),
            p = s.buttons.size > 0 || f || n < this.gripUntil,
            g = this.settings.reducedMotion ? 1 : 1 - Math.exp(-24 * e);
        ((s.mouse.x += (this.mouseTarget.x - s.mouse.x) * g),
            (s.mouse.y += (this.mouseTarget.y - s.mouse.y) * g));
        const x = s.paused || !!this.frame?.systemPrivacy,
            y = p && !x && !s.anonymousTyping,
            b = this.settings.reducedMotion ? 1 : 1 - Math.exp(-18 * e);
        if (
            ((s.mouseReach += (Number(y) - s.mouseReach) * b),
            u.left || u.right)
        ) {
            this.readyUntil = n + cs;
            const P =
                u.left && u.right
                    ? (u.left.x + u.right.x) / 2
                    : (u.left ?? u.right).x;
            this.keyDirection = Math.max(-1, Math.min(1, (P - 235) / 115));
        }
        const v = n < this.readyUntil || s.anonymousTyping,
            m = n < this.lookUpUntil,
            M = s.capsAlpha ?? 0;
        ((s.capsAlpha = this.capsOn
            ? Math.min(1, M + e / 0.12)
            : Math.max(0, M - e / 0.12)),
            this.updatePosture(e, v, o, x, m));
        const S = n < this.lookUpUntil + fs || (M > 0 && M < 1);
        ((s.active =
            m ||
            S ||
            v ||
            y ||
            s.pressed.size > 0 ||
            s.keyboardReady > 0.02 ||
            Math.abs(s.headLean.x) > 0.5 ||
            s.petting > 0.03 ||
            a > 0.2),
            this.updateIdleMotion(e));
        const C =
            y && u.left && (!u.right || u.left.at > u.right.at)
                ? u.left
                : u.right;
        let L = u.left
                ? $e(u.left, n, this.settings.reducedMotion)
                : Fe(s, "left"),
            z = C ? $e(C, n, this.settings.reducedMotion) : Fe(s, "right");
        if (s.anonymousTyping) {
            const P = this.settings.reducedMotion
                ? 0
                : Math.sin(s.time * 14) * 3;
            ((L = { x: 201, y: 348 + P }), (z = { x: 272, y: 350 + P }));
        } else x && ((L = J.left), (z = J.right));
        return (
            y
                ? this.moveToGrip(e)
                : ((this.graspStart = null),
                  Ge(s.left, L, e, this.settings.reducedMotion || x, !!u.left)),
            Ge(s.right, z, e, this.settings.reducedMotion || x, !!C),
            (s.bubbles = s.bubbles.filter((P) => n - P.atMs < bn(P.code))),
            s
        );
    }
    moveToGrip(e) {
        const { left: n, mouse: s } = this.pose;
        if (
            (this.graspStart ||
                ((this.graspStart = { x: n.x, y: n.y }), (this.graspTime = 0)),
            (this.graspTime += e),
            (n.vx = n.vy = 0),
            this.settings.reducedMotion || this.graspTime >= Xe)
        ) {
            ((n.x = s.x), (n.y = s.y - 5));
            return;
        }
        const o = this.graspTime / Xe,
            a = o * o * (3 - 2 * o);
        ((n.x = this.graspStart.x + (s.x - this.graspStart.x) * a),
            (n.y =
                this.graspStart.y +
                (s.y - 5 - this.graspStart.y) * a -
                5 * Math.sin(Math.PI * o) ** 2));
    }
    updatePosture(e, n, s, o, a) {
        const i = this.pose;
        if (this.settings.reducedMotion || o)
            ((i.keyboardReady = 0),
                (i.trunk.x = i.trunk.y = i.headLean.x = i.headLean.y = 0),
                (i.headYaw = i.headPitch = 0));
        else {
            const u = 1 - Math.exp(-(n ? 14 : 5) * e);
            i.keyboardReady += (Number(n) - i.keyboardReady) * u;
            const c = i.keyboardReady,
                f = i.mouseReach,
                p =
                    (i.mouse.x - 230) * 0.53 * f * (1 - 0.48 * c) +
                    23 * this.keyDirection * c * (1 - 0.65 * f),
                g = 13 * f + 24 * c - 10 * f * c,
                x = 1 - Math.exp(-7.4 * e),
                y = 1 - Math.exp(-14 * e);
            ((i.trunk.x += (p - i.trunk.x) * x),
                (i.trunk.y += (g - i.trunk.y) * x),
                (i.headLean.x += (i.trunk.x - i.headLean.x) * y),
                (i.headLean.y += (i.trunk.y - i.headLean.y) * y));
            const b = f * 0.32,
                v = (2 * (i.mouse.x - Q.left)) / (Q.right - Q.left) - 1,
                m = (2 * (i.mouse.y - Q.top)) / (Q.bottom - Q.top) - 1,
                M = Math.tanh((s.x - 231 - i.headLean.x) / 165),
                S = Math.tanh((s.y - 126 - i.headLean.y) / 165),
                C =
                    this.mouseSample && !i.sleeping
                        ? 1 - 0.82 * c * (1 - f)
                        : 0,
                L = 0.44 * C * (M * (1 - b) - v * b),
                z = 0.23 * C * (S * (1 - b) - m * b),
                P = 1 - Math.exp(-8 * e);
            ((i.headYaw += (L - i.headYaw) * P),
                (i.headPitch += (z - i.headPitch) * P));
        }
        const r = i.keyboardReady * (1 - i.mouseReach) * 0.85,
            l = a
                ? 0
                : Math.tanh((s.x - 230) / 170) * 7 * (1 - r) +
                  6 * this.keyDirection * r,
            h = a ? -7 : Math.tanh((s.y - 172) / 170) * 5 * (1 - r) + 5 * r,
            d = 1 - Math.exp(-13 * e);
        ((i.gaze.x += (l - i.gaze.x) * d),
            (i.gaze.y += (h - i.gaze.y) * d),
            (i.turn += (i.gaze.x * 0.7 - i.turn) * (1 - Math.exp(-6 * e))),
            !n &&
                i.keyboardReady < 0.002 &&
                ((this.keyDirection = 0), (this.readyUntil = 0)));
    }
    updateIdleMotion(e) {
        const n = this.pose;
        if (this.settings.reducedMotion) {
            n.breath = n.tail = n.tailTip = n.earLeft = n.earRight = 0;
            return;
        }
        ((this.breathPhase += e * (n.sleeping ? 1.25 : 2)),
            (this.tailPhase +=
                e * (n.sleeping ? 0.72 : n.active ? 2.35 : 1.45)),
            (n.breath = Math.sin(this.breathPhase) * 1.35));
        const s = n.sleeping ? 2 : n.active ? 7 : 5;
        ((n.tail +=
            (s * Math.sin(this.tailPhase) - n.tail) * (1 - Math.exp(-5 * e))),
            (n.tailTip +=
                (n.tail * 1.85 - n.tailTip) * (1 - Math.exp(-3 * e))));
        const o = (n.time + 4.3) % 7.6,
            a =
                !n.sleeping && o < 0.42
                    ? Math.sin((Math.PI * o) / 0.42) ** 2 * 9
                    : 0,
            i = n.sleeping ? 5 : 3 * n.petting,
            r = n.sleeping ? 0 : n.gaze.x * 0.65,
            l = 1 - Math.exp(-12 * e);
        ((n.earLeft += (r - i - a - n.earLeft) * l),
            (n.earRight += (r + i - n.earRight) * l));
    }
}
function ce(t, e, n, s, o, a) {
    const i = Math.max(0, Math.min(a, Math.abs(s) / 2, Math.abs(o) / 2));
    (t.moveTo(e + i, n),
        t.lineTo(e + s - i, n),
        t.arcTo(e + s, n, e + s, n + i, i),
        t.lineTo(e + s, n + o - i),
        t.arcTo(e + s, n + o, e + s - i, n + o, i),
        t.lineTo(e + i, n + o),
        t.arcTo(e, n + o, e, n + o - i, i),
        t.lineTo(e, n + i),
        t.arcTo(e, n, e + i, n, i),
        t.closePath());
}
function et(t, e) {
    const n = new Path2D(),
        s = (a, i) => ({ x: (a.x + i.x) / 2, y: (a.y + i.y) / 2 }),
        o = s(t[t.length - 1], t[0]);
    n.moveTo(o.x, o.y);
    for (let a = 0; a < t.length; a++) {
        const i = t[a],
            r = s(i, t[(a + 1) % t.length]);
        (n.arcTo(i.x, i.y, r.x, r.y, e), n.lineTo(r.x, r.y));
    }
    return (n.closePath(), n);
}
function nt(t, e, n) {
    ((t.fillStyle = n), t.fill(e));
}
function Ms(t, e, n, s, o, a, i) {
    const r = xt(t, e, n, s, a),
        l = xt(t, e, n, s, o);
    return { edge: et([r[0], r[1], r[2], l[2], l[3], r[3]], i), top: et(r, i) };
}
function Oe(t, e) {
    const n = Nt - (e ? 1.9 : 0),
        s = 1.15,
        o = Math.min(1.05, t.height * 0.12),
        a = xt(t.x, t.y, t.width, t.height, $t),
        i = xt(t.x + s, t.y + o, t.width - 2 * s, t.height - 2 * o, n),
        r = t.x + t.width / 2,
        l = t.y + t.height / 2,
        h = G(r, l, n),
        d = G(r + 1, l, n),
        u = G(r, l + 1, n),
        c = {
            skirt: et([i[0], i[1], a[1], a[2], a[3], a[0]], 0.75),
            front: et([i[3], i[2], a[2], a[3]], 0.55),
            top: et(i, 0.85),
            center: h,
            xx: h.x - d.x,
            xy: h.y - d.y,
            yx: h.x - u.x,
            yy: h.y - u.y,
        };
    if (t.extension) {
        const { width: f, height: p } = t.extension,
            g = (b, v) => {
                const m = t.x + b,
                    M = t.x + t.width - b,
                    S = t.x + f - b,
                    C = t.y + b,
                    L = t.y + t.height + 1 + b,
                    z = t.y + t.height + p - b;
                return [
                    [m, C],
                    [M, C],
                    [M, L],
                    [S, L],
                    [S, z],
                    [m, z],
                ].map(([P, Y]) => G(P, Y, v));
            },
            x = g(1, n),
            y = g(0, $t);
        ((c.skirt = et(y, 0.75)),
            (c.front = et([x[5], x[4], y[4], y[5]], 0.55)),
            (c.top = et(x, 0.85)));
    }
    return c;
}
function Ts(t) {
    const e = R;
    return {
        board: Ms(e.x, e.y, e.width, e.height, 0, $t, 3.1),
        plate: et(xt(e.x + 5, e.y + 5, e.width - 10, e.height - 10, $t), 2),
        caps: [...hs(t)]
            .sort((n, s) => n.y - s.y)
            .map((n) => ({ key: n, up: Oe(n, !1), down: Oe(n, !0) })),
    };
}
const ws = {};
function re(t, e, n, s) {
    const {
        board: o,
        plate: a,
        caps: i,
    } = (ws[n.keyboardLayout] ??= Ts(n.keyboardLayout));
    (nt(t, o.edge, "#232226"), nt(t, o.top, "#39373b"), nt(t, a, "#aba69d"));
    for (const { key: r, up: l, down: h } of i) {
        const d =
                !e.privacy &&
                !e.paused &&
                (e.pressed.has(r.code) ||
                    s - (e.flashes.get(r.code) ?? 0) < 135),
            u = d ? h : l,
            c = r.code === "Escape" || r.code === "Enter";
        (nt(t, u.skirt, d ? "#b6c36b" : c ? "#d8a358" : "#d3cdbf"),
            nt(t, u.front, d ? "#98a454" : c ? "#b88948" : "#b7b0a4"),
            nt(t, u.top, d ? "#d8ea82" : c ? "#f6bf60" : "#faf8f1"),
            n.showKeyLabels &&
                (t.save(),
                t.transform(u.xx, u.xy, u.yx, u.yy, u.center.x, u.center.y),
                (t.fillStyle = "#5c5752"),
                (t.textAlign = "center"),
                (t.textBaseline = "middle"),
                (t.font =
                    (r.height < 6 ? "4px" : "6px") +
                    " -apple-system, sans-serif"),
                t.fillText(yn(r.code, n.keyboardLayout), 0, 0),
                t.restore()));
    }
}
function ks(t, e, n) {
    const s = is({ x: e.mouse.x, y: e.mouse.y + 7 }),
        o = (y, b, v = 0) => G(s.x + y, s.y + b, v),
        a = (y, b, v, m) => y.bezierCurveTo(b.x, b.y, v.x, v.y, m.x, m.y),
        i = new Path2D(),
        r = o(0, -23, 10),
        l = o(0, 27, 3);
    (i.moveTo(r.x, r.y),
        a(i, o(12, -23, 11), o(21, -14, 11), o(21, -1, 8)),
        a(i, o(21, 6, 7), o(19, 13, 5), o(17, 17, 4)),
        a(i, o(14, 24, 3), o(7, 27, 3), l),
        a(i, o(-7, 27, 3), o(-14, 24, 3), o(-17, 17, 4)),
        a(i, o(-19, 13, 5), o(-21, 6, 7), o(-21, -1, 8)),
        a(i, o(-21, -14, 11), o(-12, -23, 11), r),
        i.closePath(),
        t.save(),
        t.translate(0, 2.7),
        nt(t, i, "#a69e96"),
        (t.lineWidth = 1.1),
        (t.strokeStyle = "#625d5b"),
        t.stroke(i),
        t.restore());
    const h = o(-8, -12, 12),
        d = t.createRadialGradient(h.x, h.y, 1, h.x, h.y, l.y - r.y);
    (d.addColorStop(0, "#fffdf6"),
        d.addColorStop(0.55, "#f5f1e8"),
        d.addColorStop(1, "#dad4ca"),
        (t.fillStyle = d),
        t.fill(i));
    const u = (y) => e.buttons.has(y) || n - (e.flashes.get(y) ?? 0) < 135,
        c = o(0, 0, 10);
    (t.save(), t.clip(i));
    for (const [y, b] of [
        ["MouseLeft", 1],
        ["MouseRight", -1],
    ]) {
        const v = new Path2D();
        (v.moveTo(c.x, c.y),
            a(v, o(b * 6, 0, 10), o(b * 13, 3, 8), o(b * 24, 4, 6)));
        const m = new Path2D(v),
            M = o(b * 26, 32),
            S = o(0, 32);
        (m.lineTo(M.x, M.y),
            m.lineTo(S.x, S.y),
            m.lineTo(l.x, l.y),
            a(m, o(0, 20, 5), o(0, 8, 10), c),
            m.closePath(),
            nt(t, m, u(y) ? "#d8e58e" : "rgba(255,253,247,0.38)"),
            (t.strokeStyle = "#cec7bb"),
            (t.lineWidth = 0.8),
            t.stroke(v));
    }
    const f = new Path2D();
    (f.moveTo(c.x, c.y),
        a(f, o(0, 8, 10), o(0, 20, 5), l),
        (t.strokeStyle = "#b6aea3"),
        (t.lineWidth = 1.05),
        t.stroke(f));
    for (const [y, b, v] of [
        ["MouseForward", 1, 7],
        ["MouseBack", -7, -1],
    ]) {
        const m = new Path2D(),
            M = o(16.6, b, 7.6),
            S = o(20.4, b, 7.4),
            C = o(20.4, v, 6.8),
            L = o(16.6, v, 7);
        (m.moveTo(M.x, M.y),
            m.lineTo(S.x, S.y),
            m.lineTo(C.x, C.y),
            m.lineTo(L.x, L.y),
            m.closePath(),
            nt(t, m, u(y) ? "#d8e58e" : "#e9e3d8"),
            (t.strokeStyle = "#b6aea3"),
            (t.lineWidth = 0.7),
            t.stroke(m));
    }
    const p = o(0, 15, 7.5),
        g = o(0, 18, 6.5),
        x = o(1, 15, 7.5).x - p.x;
    (t.translate(p.x, p.y),
        t.rotate(Math.atan2(p.x - g.x, g.y - p.y)),
        t.scale(x, x),
        t.beginPath(),
        ce(t, -3, -5.2, 6, 10.4, 3),
        (t.fillStyle = "#756b60"),
        t.fill(),
        t.beginPath(),
        ce(t, -2.05, -4.45, 4.1, 8.4, 2.05),
        (t.fillStyle = ["MouseMiddle", "WheelUp", "WheelDown"].some(u)
            ? "#b58a3d"
            : "#e0b56b"),
        t.fill(),
        t.beginPath(),
        t.moveTo(-1.2, -0.7),
        t.lineTo(1.2, -0.7),
        (t.strokeStyle = "#a17e4f"),
        (t.lineWidth = 0.8),
        t.stroke(),
        t.restore(),
        (t.strokeStyle = "#7d766e"),
        (t.lineWidth = 0.95),
        t.stroke(i));
}
const zt = "#fff4df",
    fe = "#aa632f",
    vn = "#d79754";
function Z(t, e, n) {
    if (n === 0 || t === e) return t;
    if (n === 1) return e;
    const s = parseInt(t.slice(1), 16),
        o = parseInt(e.slice(1), 16),
        a = (i) => {
            const r = (s >> i) & 255,
                l = (o >> i) & 255;
            return Math.round(r + (l - r) * n);
        };
    return `rgb(${a(16)},${a(8)},${a(0)})`;
}
function we(t, e, n, s, o = 0) {
    const a = t.createLinearGradient(...e, ...n),
        i = Z(vn, "#be8046", o),
        r = Z("#bf7c40", "#a66d39", o),
        l = s ? 0.71 : 0.8;
    for (const [h, d] of [
        [0, i],
        [0.31, i],
        [0.33, r],
        [0.38, r],
        [0.4, i],
        [0.52, i],
        [0.54, r],
        [0.58, r],
        [0.6, i],
        [l, i],
        [l + 0.018, Z(zt, "#eddec6", o)],
    ])
        a.addColorStop(h, d);
    return a;
}
function Mn(t, e, n, s, o, a) {
    const i = (r) => {
        const l = 1 - r;
        return [0, 1].map(
            (h) =>
                l * l * l * e[h] +
                3 * l * l * r * n[h] +
                3 * l * r * r * s[h] +
                r * r * r * o[h],
        );
    };
    (t.save(), (t.lineWidth = a), (t.lineCap = "butt"));
    for (const [r, l, h] of [
        [0.08, 0.24, fe],
        [0.46, 0.64, fe],
        [0.82, 1, "#efc394"],
    ]) {
        (t.beginPath(), t.moveTo(...i(r)));
        for (let d = 1; d <= 8; d++) t.lineTo(...i(r + ((l - r) * d) / 8));
        ((t.strokeStyle = h), t.stroke());
    }
    ((t.fillStyle = "#efc394"),
        t.beginPath(),
        t.arc(...o, a / 2, 0, 2 * Math.PI),
        t.fill(),
        t.restore());
}
function Tn(t, e, n) {
    const s = (o, a, i, r) => n(o + (i - o) * e, a + (r - a) * e);
    ((t.fillStyle = zt),
        t.beginPath(),
        t.moveTo(...s(-46, -190, 64, -141)),
        t.bezierCurveTo(
            ...s(-32, -155, 67, -122),
            ...s(-16, -145, 62, -107),
            ...s(-13, -109, 60, -98),
        ),
        t.bezierCurveTo(
            ...s(-12, -41, 58, -92),
            ...s(-26, -18, 57, -83),
            ...s(-38, 3, 58, -75),
        ),
        t.lineTo(...s(37, 3, 80, -73)),
        t.lineTo(...s(13, -109, 97, -79)),
        t.quadraticCurveTo(...s(16, -144, 106, -98), ...s(48, -190, 86, -143)),
        t.closePath(),
        t.fill(),
        t.save(),
        t.rect(-2048, -2048, 4096, 4096),
        t.clip("evenodd"),
        (t.fillStyle = "#bf8046"));
    for (const o of [-1, 1])
        for (let a = 0; a < 3; a++) {
            const i = -130 + 23 * a,
                r = -65 + 27 * a + (o + 1) * 7;
            (t.beginPath(),
                t.moveTo(...s(o * 72, i, r, -192)),
                t.quadraticCurveTo(
                    ...s(o * 53, i + 15, r - 6, -148),
                    ...s(o * 38, i + 12, r + 7, -124 + (a % 2) * 11),
                ),
                t.quadraticCurveTo(
                    ...s(o * 55, i + 24, r + 10, -152),
                    ...s(o * 73, i + 9, r + 13, -192),
                ),
                t.fill());
        }
    t.restore();
}
function Ss(t, e) {
    ((t.fillStyle = zt),
        t.beginPath(),
        t.moveTo(...e(-52, 42, 3)),
        t.bezierCurveTo(...e(-35, 36, 12), ...e(-15, 37, 24), ...e(0, 31, 28)),
        t.bezierCurveTo(...e(14, 37, 24), ...e(36, 36, 12), ...e(52, 42, 3)),
        t.lineTo(...e(65, 73, 0)),
        t.lineTo(...e(-65, 73, 0)),
        t.fill(),
        (t.fillStyle = fe));
    for (const n of [-15, -5, 5, 15]) {
        const s = Math.abs(n) < 10;
        (t.beginPath(),
            t.moveTo(...e(n, -41, 2)),
            t.quadraticCurveTo(
                ...e(n - 5, -24, 16),
                ...e(n * 0.85, s ? -11 : -18, 21),
            ),
            t.quadraticCurveTo(...e(n + 4, -23, 16), ...e(n + 3, -41, 2)),
            t.fill());
    }
    for (const n of [-1, 1])
        for (const s of [8, 18])
            (t.beginPath(),
                t.moveTo(...e(n * 57, s - 8, 0)),
                t.quadraticCurveTo(
                    ...e(n * 44, s + 3, 10),
                    ...e(n * 32, s + 4, 21),
                ),
                t.quadraticCurveTo(
                    ...e(n * 42, s + 10, 12),
                    ...e(n * 57, s, 0),
                ),
                t.fill());
    ((t.fillStyle = "#af6d57"),
        t.beginPath(),
        t.moveTo(...e(-4, 17, 26)),
        t.quadraticCurveTo(...e(0, 15, 27), ...e(4, 17, 26)),
        t.quadraticCurveTo(...e(0, 25, 28), ...e(-4, 17, 26)),
        t.fill());
}
const Gt = {
    black: {
        fur: "#19171b",
        edge: "#333036",
        iris: "#e5f672",
        whisker: "#b4aead",
    },
    huangzongzi: {
        fur: vn,
        edge: "#8c603d",
        iris: "#b7be73",
        whisker: "#fff5df",
        tabby: !0,
    },
    siamese: {
        fur: "#eee2cf",
        edge: "#6c594a",
        iris: "#69d1ff",
        whisker: "#675044",
        point: "#3d2c22",
    },
};
function mt(t, e, n, s, o, a, i = 0) {
    (t.beginPath(),
        t.ellipse(e, n, s, o, i, 0, Math.PI * 2),
        (t.fillStyle = a),
        t.fill());
}
function Ps(t, e, n) {
    const s = e.tail * 0.28,
        o = e.tailTip * 0.38;
    (t.beginPath(),
        t.moveTo(282, 288),
        t.bezierCurveTo(304, 289, 314, 297, 325, 279 + s),
        t.bezierCurveTo(335, 262 + s, 343, 252 + o, 363, 252 + o),
        (t.strokeStyle = n.edge),
        (t.lineWidth = 18.5),
        t.stroke(),
        (t.strokeStyle = n.point ?? n.fur),
        (t.lineWidth = 17),
        t.stroke(),
        n.tabby &&
            Mn(
                t,
                [325, 279 + s],
                [335, 262 + s],
                [343, 252 + o],
                [363, 252 + o],
                17,
            ));
}
function _e(t, e, n, s, o, a, i) {
    const r = [
        ...ke(t, e, n, s),
        I(s, o, 0.6666666666666666),
        I(a, o, 0.6666666666666666),
        a,
    ];
    return { start: t, toe: s, end: a, curves: r, marking: i };
}
const j = {
    left: _e(
        [175, 314],
        [169, 325],
        [178, 333],
        [188, 330],
        [195, 329],
        [194, 322],
        [183, 325],
    ),
    right: _e(
        [265, 322],
        [264, 332],
        [276, 334],
        [283, 327],
        [288, 323],
        [284, 315],
        [277, 325],
    ),
};
function Ne(t, e, n) {
    for (let s = 0; s < e.length; s += 3)
        t.bezierCurveTo(...n(...e[s]), ...n(...e[s + 1]), ...n(...e[s + 2]));
}
function ye(t, e, n, s) {
    if (e.tabby) {
        mt(t, n, s, 14, 14, zt);
        return;
    }
    if (!e.point) return;
    const o = t.createLinearGradient(0, s - 12, 0, s + 2);
    (o.addColorStop(0, e.fur),
        o.addColorStop(0.6, "#765e4c"),
        o.addColorStop(1, e.point),
        mt(t, n, s, 12, 10, o));
}
function wn(t) {
    return [
        t(...j.left.end),
        t(209, 326, !0),
        t(249, 326, !0),
        t(...j.right.start),
    ];
}
function kn(t, e, n, s = (o, a) => [o, a]) {
    const o = (d, u) => {
            const c = Ct(u);
            return s(d + c * e.trunk.x, u + c * (e.trunk.y + e.breath));
        },
        a = Mt(e);
    (t.beginPath(),
        t.moveTo(...s(190 + a.x, 148 + a.y + e.breath)),
        t.bezierCurveTo(...o(185, 183), ...o(169, 216), ...o(163, 254)));
    const i = j;
    (t.bezierCurveTo(...o(158, 277), ...o(161, 302), ...s(...i.left.start)),
        Ne(t, i.left.curves, s));
    const [, r, l, h] = wn(s);
    (t.bezierCurveTo(...r, ...l, ...h),
        Ne(t, i.right.curves, s),
        t.bezierCurveTo(...o(304, 295), ...o(304, 260), ...o(294, 229)),
        t.bezierCurveTo(
            ...o(288, 209),
            ...o(277, 176),
            ...s(271 + a.x, 148 + a.y + e.breath),
        ),
        t.closePath(),
        (t.fillStyle = n.fur),
        t.fill(),
        (t.strokeStyle = n.edge),
        (t.lineWidth = 1),
        t.stroke(),
        (n.point || n.tabby) &&
            (t.save(),
            t.clip(),
            n.tabby && Tn(t, 0, (d, u) => o(231 + d, 330 + u)),
            ye(t, n, ...i.left.marking),
            ye(t, n, ...i.right.marking),
            t.restore()));
}
function Cs(t, e, n, s, o, a, i, r, l) {
    (t.save(),
        t.translate(...s),
        t.scale(o, a),
        t.rotate((n < 0 ? 0.12 : -0.1) * (1 - l)));
    const h = 1 - e.closed;
    if (h < 0.08)
        (t.beginPath(),
            t.moveTo(-13, 2),
            t.quadraticCurveTo(0, 7.5, 13, 1),
            (t.strokeStyle = i),
            (t.lineWidth = 1.35),
            t.stroke());
    else {
        t.scale(1, h);
        const d = -23 + 20 * r,
            u = n * (11 + 4 * l) * r;
        (r > 0 &&
            (t.beginPath(),
            t.moveTo(-21, d + u),
            t.lineTo(21, d - u),
            t.lineTo(21, 20),
            t.lineTo(-21, 20),
            t.closePath(),
            t.clip()),
            mt(t, 0, 0, 16.4, 14.7, i),
            t.save(),
            t.clip(),
            mt(t, e.gaze.x * 1.05, e.gaze.y * 1.05, 5.3, 10.1, "#151518"),
            r > 0 &&
                (t.beginPath(),
                t.moveTo(-21, d + u),
                t.lineTo(21, d - u),
                (t.strokeStyle = "#2e2422"),
                (t.lineWidth = 3 * r),
                t.stroke()),
            t.restore());
    }
    t.restore();
}
function wt(t, e, n) {
    const {
        outerBase: s,
        outerTip: o,
        outer: a,
        innerBase: i,
        innerTip: r,
        inner: l,
        tip: h,
    } = e;
    n
        ? (t.bezierCurveTo(...s, ...o, ...h), t.bezierCurveTo(...r, ...i, ...l))
        : (t.bezierCurveTo(...i, ...r, ...h),
          t.bezierCurveTo(...o, ...s, ...a));
}
function Sn(t, e, n, s = 0, o = 0, a) {
    t.save();
    const i = Mt(e);
    (t.translate(231 + i.x, 126 + i.y + e.breath), t.rotate(Me(e)));
    const {
            project: r,
            contour: l,
            crownControl: h,
            cy: d,
            cp: u,
        } = pn(e.headYaw, e.headPitch),
        c = (T, B, A) =>
            o === 0 ? T : [T[0] + (B - T[0]) * o, T[1] + (A - T[1]) * o],
        f = de(r, -1, e.earLeft),
        p = de(r, 1, e.earRight);
    o > 0 &&
        ((f.temple = c(f.temple, -46, 9)),
        (f.outer = c(f.outer, -35, -7)),
        (f.outerBase = c(f.outerBase, -37, -17)),
        (f.outerTip = c(f.outerTip, -40, -51)),
        (f.tip = c(f.tip, -34, -55)),
        (f.innerTip = c(f.innerTip, -29, -59)),
        (f.innerBase = c(f.innerBase, -10, -43)),
        (f.inner = c(f.inner, 1, -32)),
        (p.inner = c(p.inner, -7, -42)),
        (p.innerBase = c(p.innerBase, -4, -52)),
        (p.innerTip = c(p.innerTip, 1, -66)),
        (p.tip = c(p.tip, 9, -62)),
        (p.outerTip = c(p.outerTip, 15, -60)),
        (p.outerBase = c(p.outerBase, 27, -42)),
        (p.outer = c(p.outer, 30, -32)),
        (p.temple = c(p.temple, 44, -22)));
    const g = new Path2D(),
        x = c(l(-49, 42, 5), -34, 47);
    (g.moveTo(...x),
        g.bezierCurveTo(...c(l(-62, 26, 0), -52, 37), ...f.temple, ...f.outer),
        (t.strokeStyle = n.edge));
    const y = new Path2D();
    (y.moveTo(...f.outer),
        wt(y, f, !0),
        y.quadraticCurveTo(...c(h, -2, -38), ...p.inner),
        wt(y, p, !1));
    const b = c(l(49, 40, 5), 39, 24),
        v = c(l(61, 23, 0), 46, -4);
    (y.bezierCurveTo(...p.temple, ...v, ...b),
        wt(g, f, !0),
        g.quadraticCurveTo(...c(h, -2, -38), ...p.inner),
        wt(g, p, !1),
        g.bezierCurveTo(...p.temple, ...v, ...b),
        o < 1 &&
            (t.save(),
            (t.globalAlpha *= 1 - o),
            (t.lineWidth = 0.85),
            t.stroke(g),
            t.restore()));
    const m = c(l(36, 56, 12), 33, 48),
        M = c(l(-34, 58, 12), -13, 51);
    if (
        (g.bezierCurveTo(...m, ...M, ...x),
        g.closePath(),
        (t.fillStyle = n.fur),
        t.fill(g),
        o > 0)
    ) {
        if ((t.save(), (t.globalAlpha *= o), a)) {
            const B = new Path2D();
            (B.rect(-350, -350, 700, 700),
                B.addPath(
                    a.path,
                    t.getTransform().inverse().multiply(a.transform),
                ),
                t.clip(B, "evenodd"));
        }
        const T = new Path2D();
        (T.moveTo(...b),
            T.bezierCurveTo(...m, ...M, ...x),
            (t.lineWidth = 1.9),
            t.stroke(T),
            t.restore());
    }
    o > 0 &&
        (t.save(),
        (t.globalAlpha *= o),
        (t.lineWidth = 1.9),
        t.stroke(y),
        t.restore());
    const S = e.gaze.y * 0.55 + 6 * e.keyboardReady,
        C = Math.sin(e.headYaw);
    if (n.point) {
        (t.save(),
            t.clip(g),
            t.save(),
            t.translate(...c(r(0, S + 6, 17), 31, 18)),
            t.scale(54 * d + (47 - 54 * d) * o, 38 * u));
        const T = t.createRadialGradient(0, 0, 0, 0, 0, 1);
        (T.addColorStop(0, n.point),
            T.addColorStop(0.48, "#453126"),
            T.addColorStop(0.72, "#846b58"),
            T.addColorStop(1, "rgba(238,226,207,0)"),
            mt(t, 0, 0, 1, 1, T));
        const [B, A] = c(r(0, S + 14, 24), 38, 26);
        (t.restore(),
            t.save(),
            t.beginPath(),
            t.moveTo(B - 3.1 * d, A),
            t.quadraticCurveTo(B, A - 2, B + 3.1 * d, A),
            t.quadraticCurveTo(B, A + 5, B - 3.1 * d, A),
            (t.fillStyle = "#f6e9d8"),
            t.fill(),
            t.restore());
        const H = new Path2D();
        for (const W of [f, p]) {
            if (o > 0) {
                (H.moveTo(...W.outer), wt(H, W, !0));
                const tt = W.side < 0;
                (H.bezierCurveTo(
                    ...c(W.point(24, -33), tt ? -25 : 0, tt ? -40 : -42),
                    ...c(W.point(40, -25), tt ? -43 : 13, tt ? -25 : -40),
                    ...W.outer,
                ),
                    H.closePath());
                continue;
            }
            const Tt = Math.max(0, W.side * C) * (9 - 12 * e.headPitch);
            (H.moveTo(...W.tip),
                H.bezierCurveTo(...W.innerTip, ...W.innerBase, ...W.inner),
                H.bezierCurveTo(
                    ...W.point(24, -33),
                    ...W.point(40, -25 - Tt),
                    ...W.point(50, -14 - Tt),
                ),
                H.lineTo(...W.point(74, -10 - Tt)),
                H.lineTo(...W.point(74, -76)),
                H.lineTo(...W.point(41, -76)),
                H.closePath());
        }
        ((t.fillStyle = n.point), t.fill(H), t.restore());
    }
    if (n.tabby) {
        (t.save(),
            t.clip(g),
            Ss(t, (T, B, A) =>
                c(r(T, B, A), 17 + T * 0.65 + A * 0.45, B * 0.91 + 7),
            ));
        for (const T of [f, p]) {
            const B = (W) => I(T.tip, W, 0.7),
                A = B(T.outer),
                H = B(T.inner);
            (t.beginPath(),
                t.moveTo(...I(T.tip, A, 0.2)),
                t.lineTo(...A),
                t.lineTo(...H),
                (t.fillStyle = "#e9ac83"),
                t.fill());
        }
        t.restore();
    }
    const L = new Path2D(),
        z = new Path2D(),
        P = c(r(0, S + 20, 26), 26, 38),
        Y = s * (d + (1.12 - d) * o),
        K = s * u,
        O = (T, B) => [
            T * (1 + (T < 0 ? 0.07 : -0.46) * o),
            B * (T > 0 ? 1 - 0.18 * o : 1) - 0.14 * T * o,
        ],
        Jt = Math.min(1, s * 8),
        Nn = Jt * Jt * (3 - 2 * Jt),
        Re = 14,
        Be = 36,
        Ae = 8 + 8 * s,
        jt = s > 0 && o > 0 ? t.getTransform() : void 0,
        Vn = jt ? (s * (Be - Re) * jt.b) / jt.d : 0;
    for (const T of [-1, 1]) {
        const B = Math.max(0, T * C),
            A = T < 0,
            H = c(
                r(T * 23 + e.turn * 0.35, S, 16 - 24 * B),
                A ? Re : Be,
                A ? Ae : Ae - Vn,
            ),
            W =
                (Math.cos(e.headYaw + T * 0.29) / Math.cos(0.29)) *
                (1 - 0.12 * B),
            Tt = A ? 1.02 + 0.1 * s : 0.32;
        if ((Cs(t, e, T, H, W + (Tt - W) * o, u, n.iris, s, o), !A && o === 1))
            continue;
        const tt = A ? L : z;
        for (let X = 0; X < 3; X++) {
            const te = 25 + X * 5 + 6 * e.keyboardReady,
                ze = -0.6 + X * 3.4,
                We = c(r(T * (29 + X * 0.5), te, 31), A ? 0 : 38, 26 + X * 5),
                De = c(
                    r(T * 38, te + ze * 0.5 - 0.45, 40),
                    A ? -11 : 38,
                    26 + X * 5,
                ),
                Ye = c(
                    r(T * (X === 1 ? 48 : 46.5), te + ze, 50),
                    A ? -24 : 38,
                    A ? 22 + X * 8 : 26 + X * 5,
                );
            if (s > 0) {
                const [Qn, Zn] = O(T * (X === 1 ? 9 : 7), X * 2.3 - 2),
                    ee = P[0] + Qn * Y,
                    ne = P[1] + Zn * K,
                    Ie =
                        (X === 1 ? 34 : 31) * (A ? 1 - 0.15 * o : 1 - 0.78 * o),
                    qe = (X - 1) * 7;
                (tt.moveTo(...I(We, [ee, ne], Nn)),
                    tt.quadraticCurveTo(
                        ...I(De, [ee + T * Ie * 0.5, ne + qe * 0.35 - 1], s),
                        ...I(Ye, [ee + T * Ie, ne + qe], s),
                    ));
            } else (tt.moveTo(...We), tt.quadraticCurveTo(...De, ...Ye));
        }
    }
    (s > 0 &&
        (t.save(),
        t.translate(...P),
        t.scale(Y, K),
        t.beginPath(),
        t.moveTo(...O(-14, -2)),
        t.quadraticCurveTo(...O(-10, -9), ...O(0, -4)),
        t.quadraticCurveTo(...O(11, -9), ...O(14, -1)),
        t.bezierCurveTo(...O(15, 8), ...O(6, 11), ...O(0, 4)),
        t.bezierCurveTo(...O(-7, 12), ...O(-17, 8), ...O(-14, -2)),
        (t.fillStyle = n.point ? "#eedcca" : "#ded4c4"),
        t.fill(),
        (t.strokeStyle = n.edge),
        (t.lineWidth = 1.8),
        t.stroke(),
        t.restore()),
        (t.lineWidth = 1.35));
    for (const [T, B] of [
        [z, 1 - o * o],
        [L, 1],
    ])
        B !== 0 &&
            (t.save(),
            (t.globalAlpha *= B),
            (t.strokeStyle = n.tabby ? "#f2e4cd" : "#676269"),
            t.stroke(T),
            t.clip(g),
            (t.strokeStyle = n.whisker),
            t.stroke(T),
            t.restore());
    t.restore();
}
function I(t, e, n) {
    return [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n];
}
function ke(t, e, n, s) {
    const o = I(t, e, 0.5),
        a = I(e, n, 0.5),
        i = I(n, s, 0.5),
        r = I(o, a, 0.5),
        l = I(a, i, 0.5);
    return [o, r, I(r, l, 0.5), l, i, s];
}
function Pn(t, e, n, s = 0, o = 0) {
    const a = Math.hypot(e.x - t.x, e.y - t.y) || 1,
        i = Math.hypot(n.x - e.x, n.y - e.y) || 1,
        r = { x: (e.x - t.x) / a, y: (e.y - t.y) / a },
        l = { x: (n.x - e.x) / i, y: (n.y - e.y) / i },
        h = 10.2 - 2.4 * o,
        d = 15 + 7 * s,
        u = 6.5 + 1.2 * s,
        c = [t.x - r.y * d, t.y + r.x * d],
        f = [t.x + r.y * d, t.y - r.x * d],
        p = [e.x - (r.y + l.y) * u, e.y + (r.x + l.x) * u],
        g = [2 * e.x - p[0], 2 * e.y - p[1]],
        x = [n.x - l.y * h, n.y + l.x * h],
        y = [n.x + l.y * h, n.y - l.x * h],
        b = [x[0] + l.x * 14, x[1] + l.y * 14],
        v = [y[0] + l.x * 14, y[1] + l.y * 14];
    return {
        left: c,
        curveLeft: p,
        wristLeft: x,
        tipLeft: b,
        tipRight: v,
        wristRight: y,
        curveRight: g,
        right: f,
        width: h,
        direction: l,
    };
}
function Cn(t, e, n) {
    const {
        left: s,
        curveLeft: o,
        wristLeft: a,
        tipLeft: i,
        tipRight: r,
        wristRight: l,
        curveRight: h,
        right: d,
        width: u,
    } = Pn(t, e, n);
    return {
        contour: [
            s,
            I(s, o, 2 / 3),
            I(a, o, 2 / 3),
            a,
            ...ke(a, i, r, l),
            I(l, h, 2 / 3),
            I(d, h, 2 / 3),
            d,
        ],
        width: u,
    };
}
function Ls(t, e, n, s, o, a, i = 0, r = !1) {
    const {
            left: l,
            curveLeft: h,
            wristLeft: d,
            tipLeft: u,
            tipRight: c,
            wristRight: f,
            curveRight: p,
            right: g,
            width: x,
            direction: y,
        } = Pn(e, n, s, o, i),
        b = new Path2D();
    if (
        (b.moveTo(...l),
        b.quadraticCurveTo(...h, ...d),
        b.bezierCurveTo(...u, ...c, ...f),
        b.quadraticCurveTo(...p, ...g),
        o > 0)
    ) {
        const v = x + 2 * o,
            m = new Path2D();
        (m.moveTo(-31, 8),
            m.bezierCurveTo(-18, 8, -13, v, -5, v),
            m.lineTo(0, v),
            m.bezierCurveTo(14, v, 14, -v, 0, -v),
            m.lineTo(-5, -v),
            m.bezierCurveTo(-13, -v, -18, -8, -31, -8),
            m.closePath(),
            b.addPath(m, { a: y.x, b: y.y, c: -y.y, d: y.x, e: s.x, f: s.y }));
    }
    Ln(t, b, e, n, s, x, a, i, void 0, r);
}
function Es(t, e, n, s, o) {
    const a = o?.amount ?? 0;
    if (!e.point && (!o?.far || a === 0)) return e.fur;
    const i = o?.far,
        r = (h, d) => h + (d - h) * a,
        l = t.createLinearGradient(
            r(n.x, s.x),
            r(n.y, o?.top ?? n.y),
            s.x,
            r(s.y, o?.bottom ?? s.y),
        );
    if (e.point) {
        const h = i ? Math.max(0, (a - 0.9) * 10) : 0;
        (l.addColorStop(0, Z(e.fur, "#b49a81", h)),
            l.addColorStop(r(0.22, 0.2), Z(e.fur, "#b1987e", h)),
            l.addColorStop(
                r(0.49, 0.57),
                Z("#d4c2ac", i ? "#ac9178" : e.fur, a),
            ),
            l.addColorStop(
                r(0.76, 0.85),
                Z("#856a55", i ? "#705945" : "#b8a18a", a),
            ),
            l.addColorStop(
                r(0.98, 1),
                Z(e.point, i ? "#584333" : "#79614c", a),
            ));
    } else
        (l.addColorStop(0, Z(e.fur, "#211f22", a)),
            l.addColorStop(1, Z(e.fur, "#171619", a)));
    return l;
}
function Ln(t, e, n, s, o, a, i, r = 0, l, h = !1) {
    const d = l?.amount ?? 0,
        u = 1 - d,
        c = new Path2D();
    (c.moveTo(n.x, n.y), c.quadraticCurveTo(s.x, s.y, o.x, o.y));
    const f = t.createLinearGradient(n.x, n.y, o.x, o.y),
        p = i.tabby ? "142,96,62" : i.point ? "104,84,68" : "234,232,227";
    (f.addColorStop(0.28, `rgba(${p},0)`),
        f.addColorStop(0.55, `rgba(${p},0.65)`),
        f.addColorStop(1, i.point || i.tabby ? i.edge : "#eeece6"),
        t.save(),
        (t.globalAlpha *= u * (1 - 0.83 * r)),
        (t.strokeStyle = f),
        (t.lineWidth = 3.6),
        t.stroke(e),
        u > 0 && ((t.lineWidth = (a * 2 + 3.6) * u), t.stroke(c)),
        t.restore());
    const g = l?.bottom ?? o.y,
        x = i.tabby
            ? we(
                  t,
                  I([n.x, n.y], [o.x, g - 66], d),
                  [o.x, o.y + (g - o.y) * d],
                  h,
                  l?.far ? d : 0,
              )
            : Es(t, i, n, o, l);
    if (
        ((t.fillStyle = x),
        t.fill(e),
        u > 0 && ((t.strokeStyle = x), (t.lineWidth = a * 2 * u), t.stroke(c)),
        l && d > 0)
    ) {
        const y = t.createLinearGradient(n.x, n.y, o.x, o.y),
            b = Math.max(0, (d - 0.83) / 0.17);
        (y.addColorStop(
            0,
            i.edge +
                Math.round(255 * b)
                    .toString(16)
                    .padStart(2, "0"),
        ),
            y.addColorStop(0.18 + 0.42 * u, i.edge),
            t.save(),
            (t.globalAlpha *= d),
            (t.strokeStyle = y),
            (t.lineWidth = l.far ? 1.7 : 1.9),
            t.stroke(e),
            t.restore());
    }
    if (r > 0)
        for (const y of [-1, 0, 1])
            mt(
                t,
                o.x + y * 5.4 * r,
                o.y + (y === 0 ? 5.5 : 4) * r,
                r * 4.8,
                r * 5.1,
                i.tabby ? zt : (i.point ?? i.fur),
            );
}
const Lt = {
    approachEnd: 1550,
    braceEnd: 2420,
    duelEnd: 5420,
    turnEnd: 6e3,
    exitEnd: 7920,
    watchEnd: 8150,
    walkEnd: 9250,
    sitEnd: 10200,
    end: 10580,
};
function w(t, e, n) {
    return t + (e - t) * n;
}
function U(t) {
    return t * t * (3 - 2 * t);
}
function q(t, e, n) {
    return Math.max(0, Math.min(1, (t - e) / (n - e)));
}
function Ve(t, e, n, s) {
    const o = Lt,
        a = U(q(n, 0, o.approachEnd)),
        i = U(q(n, o.approachEnd, o.braceEnd)),
        r = U(q(n, o.approachEnd + 190, o.braceEnd)),
        l = U(q(n, o.duelEnd + 40, o.duelEnd + 365)),
        h = U(q(n, o.duelEnd + 140, o.turnEnd)),
        d = q(n, o.turnEnd, o.exitEnd),
        u = U(q(n, o.duelEnd + 100, o.duelEnd + 680)),
        c = U(q(n, o.watchEnd, o.walkEnd)),
        f = U(q(n, o.walkEnd + 280, o.sitEnd)),
        p = Math.max(-52, St({ x: 4, y: 0 }, s).x),
        g = Math.min(518, St({ x: k.width - 6, y: 0 }, s).x),
        x = p - 140,
        y = U(q(n, o.walkEnd - 80, o.walkEnd + 420)),
        b = Math.max(0, St({ x: 5, y: 0 }, s).x - 4),
        v = w(w(w(x, 54, a), 115 + b, i), 231, c),
        m = q(n, o.braceEnd, o.duelEnd),
        M = 1.55 * U(q(m, 0, 0.16)) + 0.3 * Math.sin(m * Math.PI * 4),
        S =
            Math.sin(Math.PI * a) +
            0.5 * Math.sin(Math.PI * i) +
            Math.sin(Math.PI * c),
        C = {
            breed: e,
            x: v,
            y: w(324, 330, c),
            settlingAtKeys: y > 0,
            stand: 1 - f,
            heading: 1 - y,
            look: (0.53 + r * 0.12 + u * 0.09 - c * 0.21) * (1 - y) * (1 - f),
            pitch: -0.035 * u * (1 - c),
            tension: r * (1 - u),
            lean: M * r * (1 - u),
            stride: S,
            step: ((v - x) / 86) * 2 * Math.PI,
            crouch: U(q(n, o.walkEnd + 130, o.walkEnd + 350)) * (1 - f),
            working: U(q(n, o.sitEnd, o.end)),
        },
        L = 344 + b,
        z = d < 0.16 ? (d * d) / 0.32 : d - 0.08,
        P = ((g + 136 - L) * z) / 0.92,
        Y = {
            breed: t,
            x: w(231, L, i) + P,
            y: w(330, 324, i),
            stand: i,
            turningToExit: h > 0 && h < 1,
            heading: w(-1, 1, h),
            look: w(-0.53 - 0.12 * r, 0.6, l) * U(q(n, 470, o.approachEnd)),
            pitch: 0,
            tension: r * (1 - l),
            lean: M * r * (1 - l),
            stride:
                0.75 * Math.sin(Math.PI * i) +
                0.38 * Math.sin(Math.PI * h) +
                U(q(d, 0, 0.16)),
            step: i * Math.PI * 2.5 + h * Math.PI + (P / 118) * 2 * Math.PI,
            crouch: Math.sin(Math.PI * i) + 0.22 * Math.sin(Math.PI * h),
            working: 1 - U(q(n, 540, o.approachEnd)),
        };
    return {
        resident: n < o.exitEnd ? Y : null,
        visitor: C,
        leftEdge: p,
        rightEdge: g,
    };
}
class Rs {
    chosen;
    play;
    get playing() {
        return this.play !== void 0;
    }
    get duelStart() {
        return this.play ? this.play.start + Lt.braceEnd : null;
    }
    select(e, n, s) {
        const o = this.chosen;
        ((this.chosen = e),
            s
                ? o &&
                  o !== e &&
                  !this.play &&
                  (this.play = { from: o, to: e, start: n })
                : (this.play = void 0));
    }
    frame(e, n) {
        const s = this.play;
        return s
            ? e - s.start < Lt.end
                ? Ve(s.from, s.to, e - s.start, n)
                : ((this.play = void 0),
                  this.chosen && this.chosen !== s.to
                      ? ((this.play = {
                            from: s.to,
                            to: this.chosen,
                            start: e,
                        }),
                        Ve(s.to, this.chosen, 0, n))
                      : null)
            : null;
    }
}
const Et = new mn(rn).pose;
function En(t, e) {
    const n = t.working;
    if (n === 1) return e;
    const s = (o, a) => ({ x: w(o.x, a.x, n), y: w(o.y, a.y, n) });
    return {
        ...e,
        headYaw: w(t.look, e.headYaw, n),
        headPitch: w(t.pitch, e.headPitch, n),
        gaze: s({ x: t.look * 9, y: t.pitch * 12 }, e.gaze),
        turn: e.turn * n,
        headLean: s(Et.headLean, e.headLean),
        trunk: s(Et.trunk, e.trunk),
        left: { ...e.left, ...s(J.left, e.left) },
        right: { ...e.right, ...s(J.right, e.right) },
        closed: e.closed * n,
        breath: e.breath * n,
        tail: e.tail * n,
        tailTip: e.tailTip * n,
        earLeft: e.earLeft * n,
        earRight: e.earRight * n,
        keyboardReady: e.keyboardReady * n,
        mouseReach: e.mouseReach * n,
    };
}
function qt(t, e, n) {
    const s = t.step + (n ? 0 : Math.PI) + (e ? 0 : Math.PI);
    return {
        x: t.stride * 24 * Math.sin(s),
        y: -t.stride * 19 * Math.max(0, Math.cos(s)),
    };
}
function Rn(t) {
    const e = t.stand,
        n = -2.4 * t.stride * Math.sin(t.step) ** 2,
        s = 12 * t.crouch + n,
        o = e * t.heading * (69 + t.lean),
        a = w(-147, -111, t.tension),
        i = t.settlingAtKeys ? -211 : -134,
        r = w(-204, w(i, a, Math.abs(t.heading)), e) + s,
        l = e * Math.min(1, Math.abs(t.look) / 0.49),
        h = t.settlingAtKeys || (t.turningToExit && Gt[t.breed].tabby),
        d = 0.035 * t.tension + 0.56 * t.pitch;
    return {
        bob: s,
        headX: o,
        headY: r,
        profile: l,
        nod: d,
        landingArms: h ? Hs.map((u) => Us(t, u)) : void 0,
        landingBelly: h ? qs(t) : void 0,
        fore: qt(t, !0, !0),
        hind: qt(t, !1, !0),
        farFore: qt(t, !0, !1),
        farHind: qt(t, !1, !1),
    };
}
const pt = {
        seated: [
            [40, -182],
            [34, -207, -34, -193, -43, -166],
            [-52, -139, -61, -115, -68, -76],
            [-72, -57, -70, -36, -56, -16],
            [-61, -11, -60, -4, -55, -1],
            [-52, 3, -47, 3, -43, 0],
            [-40, 0, -37, -3, -37, -8],
            [-36, -8, -34, -7, -33, -7],
            [-32, -7, -30, -7, -29, -8],
            [-29, -8, -29, -8, -29, -7],
            [-29, -1, -25, 3, -19, 3],
            [-13, 3, -9, 0, -9, -7],
            [26, -15, 73, -62, 63, -101],
            [54, -127, 46, -157, 40, -182],
        ],
        walking: [
            [51, -159],
            [21, -143, -1, -170, -39, -161],
            [-69, -156, -84, -128, -83, -100],
            [-82, -71, -92, -54, -90, -18],
            [-91, -12, -95, -2, -85, 0],
            [-80, 1, -73, 1, -68, 0],
            [-62, -1, -63, -11, -69, -15],
            [-67, -38, -44, -58, -25, -83],
            [-11, -77, 10, -73, 18, -76],
            [15, -56, 23, -31, 25, -13],
            [21, 0, 29, 2, 40, 1],
            [50, 2, 55, -7, 46, -15],
            [48, -34, 65, -65, 75, -84],
            [106, -96, 89, -139, 51, -159],
        ],
        braced: [
            [55, -148],
            [27, -182, 6, -197, -22, -190],
            [-57, -189, -82, -160, -90, -120],
            [-94, -95, -90, -59, -96, -16],
            [-99, -11, -101, -2, -91, 0],
            [-84, 1, -78, 1, -73, 0],
            [-66, -2, -69, -13, -76, -16],
            [-72, -42, -54, -68, -35, -83],
            [-18, -84, 0, -75, 12, -68],
            [22, -47, 32, -27, 36, -14],
            [34, -2, 42, 2, 52, 0],
            [64, 2, 70, -10, 58, -17],
            [53, -32, 44, -51, 46, -67],
            [100, -49, 96, -115, 55, -148],
        ],
    },
    Bs = [
        [26, -135],
        [9, -148, -9, -146, -28, -136],
        [-47, -126, -57, -90, -52, -61],
        [-50, -44, -45, -23, -44, -13],
        [-48, -6, -46, 0, -39, 1],
        [-34, 2, -29, 2, -24, 0],
        [-17, -3, -19, -10, -24, -13],
        [-25, -25, -27, -33, -25, -39],
        [-23, -43, -17, -46, -19, -51],
        [-21, -37, -23, -20, -25, -13],
        [-29, -5, -27, 1, -18, 1],
        [-11, 2, -6, 0, -7, -10],
        [16, -18, 44, -58, 46, -83],
        [45, -108, 41, -124, 26, -135],
    ],
    As = [
        [-67, -156, -64, -142, -64, -122],
        [-62, -91, -59, -48, -59, -15],
        [-62, -10, -62, -1, -55, 0],
        [-50, 1, -42, 1, -38, 0],
        [-32, -2, -34, -12, -40, -15],
        [-41, -47, -39, -88, -34, -119],
    ],
    zs = [
        [22, -116, 25, -110, 26, -101],
        [30, -79, 34, -30, 34, -9],
        [32, -3, 35, 2, 41, 2],
        [48, 3, 54, 1, 55, -4],
        [56, -9, 55, -13, 53, -15],
        [68, -36, 73, -70, 63, -101],
    ],
    Ws = [
        [20, -117, 20, -119, 19, -119],
        [15, -84, 9, -36, 9, -7],
        [9, -1, 13, 3, 19, 3],
        [25, 3, 29, 0, 29, -7],
        [29, -39, 46, -85, 49, -119],
    ],
    Qt = ([t, e]) => [t - 231, e - 330];
function Bn(t) {
    return [0, 3, 6].map((e) => t.slice(e, e + 3).flatMap(Qt));
}
const Ds = [
        [40, -182],
        [28, -200, -36, -208, -41, -182],
        [-46, -147, -62, -114, -68, -76],
        [-73, -53, -70, -28, ...Qt(j.left.start)],
        ...Bn(j.left.curves),
    ],
    pe = [73, -35, 73, -70, 63, -101],
    Ys = [57, -121, 46, -154, 40, -182],
    Is = [
        [28, -89, 28, -82, 26, -76],
        [31, -56, 35, -24, ...Qt(j.right.start)],
        ...Bn(j.right.curves),
        [57, -31, 56, -56, 48, -77],
    ];
function ut(t, e, n, s = !1) {
    const o = t.stand,
        a = s ? 12 * Math.max(0, 1 - (e / 37) ** 2) : 0;
    if (t.turningToExit) {
        const l = s ? 32 * Math.max(0, 1 - (e / 45) ** 2) : 0;
        return [e * 0.9, n * 0.67 - l];
    }
    const i = Math.max(0, Math.min(1, (-n - 16) / 60)),
        r =
            Math.min(1, Math.max(0, (Math.abs(e) - 30) / 30)) *
            Math.max(0, 1 - Math.abs(n + 65) / 65);
    return [
        e * (1 - 0.09 * o * i),
        n +
            o *
                (Math.max(0, Math.min(1, (-n - 16) / 166)) *
                    (12 * t.crouch - 7) -
                    15 * r * i -
                    a),
    ];
}
function Xt([t, e]) {
    return { x: t, y: e };
}
function qs(t) {
    const e = wn((n, s, o) => ut(t, n - 231, s - 330, o));
    return ke(...e);
}
const Hs = ["left", "right"].map((t) => {
    const e = xn(Et, t),
        n = J[t],
        s = [e.x - 231, e.y - 330],
        o = [n.x - 231, n.y - 330],
        a = [
            (s[0] + o[0]) / 2 + (t === "left" ? -4 : 4),
            (s[1] + o[1]) / 2 + 9,
        ],
        i = Cn(Xt(s), Xt(a), Xt(o)).contour[6];
    return { start: s, control: a, end: o, toe: i };
});
function Us(t, e) {
    const n = (i) => Xt(ut(t, ...i)),
        s = Cn(n(e.start), n(e.control), n(e.end)),
        o = e.toe[0] - s.contour[6][0],
        a = e.toe[1] - s.contour[6][1];
    for (const i of s.contour) ((i[0] += o), (i[1] += a));
    return s;
}
function D(t, e, n, s, o = !1, a = !1) {
    const i = t.stand,
        r = Math.abs(t.heading),
        l = pt.seated[n],
        h = pt.walking[n],
        d = pt.braced[n],
        u = Bs[n],
        c = o && n >= 2 && n <= 7,
        f = c ? As[n - 2] : d;
    let p = w(h[s], f[s], t.tension),
        g = w(h[s + 1], f[s + 1], t.tension);
    const x = g,
        y = n >= 8,
        b = o ? (y ? e.farFore : e.farHind) : y ? e.fore : e.hind,
        v = Math.max(0, Math.min(1, (x + 82) / 69));
    if (
        ((p += b.x * v),
        (g += b.y * v),
        o &&
            ((p += (y ? 17 : 35) * (0.2 + 0.8 * v) * (c ? 1 - t.tension : 1)),
            (g -= 8 * v)),
        (g += (1 - v) * e.bob),
        e.landingArms)
    ) {
        const L = y && (o || a || (n >= 9 && n <= 11));
        let z;
        if (L) {
            const P = n === 8 ? 0 : 1 + (n - 9) * 3 + s / 2;
            z = e.landingArms[o ? 1 : 0].contour[P];
        } else if (!o && (n === 7 || n === 8))
            z = e.landingBelly[(n - 7) * 3 + s / 2];
        else {
            const P = o ? Is[n - 2] : n === 12 ? pe : n === 13 ? Ys : Ds[n];
            z = ut(t, P[s], P[s + 1]);
        }
        return [w(z[0], p, r), w(z[1], g, r)];
    }
    let m = l[s],
        M = l[s + 1],
        S = u[s],
        C = u[s + 1];
    if (o && !y) {
        const L = zs[n - 2];
        ((m = L[s]), (M = L[s + 1]), (S += 64 + 16 * v), (C -= 6 * v));
    } else if (y && (o || a)) {
        const L = Ws[n - 8];
        M = L[s + 1];
        const z = Math.max(0, Math.min(1, (-M - 16) / 100));
        ((m = L[s] - (o ? 0 : 38 + 26 * z)),
            (S += m - l[s]),
            (C += M - l[s + 1]),
            o && (C -= 4 * v));
    }
    return [w(m, w(S, p, r), i), w(M, w(C + (1 - v) * e.bob, g, r), i)];
}
function gt(t, e, n = !1) {
    return { fore: D(t, e, 10, 4, n), hind: D(t, e, 5, 4, n) };
}
function Qe(t, e, n = !1) {
    const s = new Path2D();
    s.moveTo(...D(t, e, 0, 0));
    for (let o = 1; o < pt.seated.length; o++) {
        if (n && o === 3) {
            const a = D(t, e, 2, 4),
                i = D(t, e, 7, 4);
            (s.quadraticCurveTo(a[0], i[1], ...i), (o = 7));
            continue;
        }
        if (n && o === 9) {
            const a = D(t, e, 8, 4),
                i = D(t, e, 12, 4),
                r = 18 * t.stand * Math.abs(t.heading);
            (s.bezierCurveTo(a[0], a[1] - r, i[0], i[1] - r, ...i), (o = 12));
            continue;
        }
        s.bezierCurveTo(...D(t, e, o, 0), ...D(t, e, o, 2), ...D(t, e, o, 4));
    }
    return (s.closePath(), s);
}
function Kt(t, e, n, s, o) {
    if (e.tabby) return we(t, [0, s - 66], [0, s], o, o ? 1 : 0);
    const a = t.createLinearGradient(0, n, 0, Math.max(n + 1, s));
    return (
        e.point
            ? (a.addColorStop(0, o ? "#b49a81" : e.fur),
              a.addColorStop(0.57, o ? "#ac9178" : e.fur),
              a.addColorStop(0.85, o ? "#705945" : "#b8a18a"),
              a.addColorStop(1, o ? "#584333" : "#79614c"))
            : (a.addColorStop(0, o ? "#211f22" : e.fur),
              a.addColorStop(1, o ? "#171619" : e.fur)),
        a
    );
}
function dt(t, e, n, s) {
    const o = n ? 9 : 3,
        a = n ? 12 : 7,
        i = (h, d) => D(t, e, h, d, s, n),
        r = new Path2D(),
        l = i(o - 1, 4);
    r.moveTo(...l);
    for (let h = o; h <= a; h++)
        r.bezierCurveTo(...i(h, 0), ...i(h, 2), ...i(h, 4));
    return (
        r.quadraticCurveTo(l[0], Math.min(l[1] - 5, -98), ...l),
        r.closePath(),
        r
    );
}
function Ze(t, e, n, s) {
    ((t.fillStyle = Kt(t, n, -137, s, !0)),
        t.fill(e),
        (t.strokeStyle = n.edge),
        (t.lineWidth = 1.7),
        t.stroke(e));
}
function An(t, e, n) {
    const s = new Path2D();
    (s.rect(-350, -350, 700, 700),
        s.addPath(e, new DOMMatrix().translate(0, -240 * n)),
        t.clip(s, "evenodd"));
}
function Xs(t, e, n, s) {
    const o = zn(e, s);
    (t.beginPath(),
        t.moveTo(...o[0]),
        t.bezierCurveTo(...o[1], ...o[2], ...o[3]),
        t.bezierCurveTo(...o[4], ...o[5], ...o[6]),
        (t.strokeStyle = n.edge),
        (t.lineWidth = w(18.5, 22, e.stand)),
        t.stroke(),
        (t.strokeStyle = n.point ?? n.fur),
        (t.lineWidth = w(17, 20, e.stand)),
        t.stroke(),
        n.tabby && Mn(t, o[3], o[4], o[5], o[6], t.lineWidth));
}
function zn(t, e) {
    const n = [
        [-67, -112],
        [-91, -131],
        [-102, -162],
        [-99, -193],
        [-98, -215],
        [-86, -234],
        [-70, -239],
    ];
    return [
        [51, -42],
        [73, -41],
        [83, -33],
        [94, -51],
        [104, -68],
        [112, -78],
        [132, -78],
    ].map(([o, a], i) => {
        const r = i / 6,
            l = Math.abs(t.heading),
            h = t.heading < 0 ? -1 : 1,
            d = n[i][1] + (1 - t.tension) * 21 * r,
            u = r * 4 * t.stride * Math.sin(t.step - r),
            c = w(o * h, n[i][0], l);
        return [w(o * h, c, t.stand), w(a, w(a, d, l) + u + e.bob, t.stand)];
    });
}
function kt(t, e, n, s, o) {
    const a = Math.abs(e.heading),
        i = n.landingArms[o ? 1 : 0],
        r = (y, b) => D(e, n, y, b, o, !0),
        l = new Path2D(),
        h = r(8, 4);
    l.moveTo(...h);
    for (let y = 9; y <= 12; y++)
        l.bezierCurveTo(...r(y, 0), ...r(y, 2), ...r(y, 4));
    const d = (y, b) => ({ x: (y[0] + b[0]) / 2, y: (y[1] + b[1]) / 2 }),
        u = d(h, r(12, 4)),
        c = d(r(9, 4), r(11, 4)),
        f = d(r(9, 0), r(12, 2)),
        p = { x: 1.5 * f.x - 0.5 * u.x, y: 1.5 * f.y - 0.5 * u.y },
        g = Math.round(a * 255) / 255,
        x =
            g > 0
                ? {
                      amount: g,
                      far: o,
                      top: o ? -137 : -148 + n.bob,
                      bottom: r(10, 4)[1],
                  }
                : void 0;
    Ln(t, l, u, p, c, i.width, s, 0, x, o);
}
function Wn(t, e, n, s) {
    const o = n.stand * Math.abs(n.heading);
    (t.save(),
        t.clip(e),
        Tn(t, o, (a, i) => {
            const r = s.landingArms ? ut(n, a, i) : [a, i],
                l = Math.min(1, Math.max(0, -i / 120));
            return [
                w(r[0], a, o),
                w(r[1], i + s.bob * l + (1 - n.tension) * 18 * l, o),
            ];
        }),
        t.restore());
}
function $s(t, e, n, s) {
    const o = Math.abs(e.heading),
        a = 1 - o;
    if (o === 0) {
        (t.save(),
            t.translate(-231, -330),
            kn(t, Et, s, (S, C, L = !1) => {
                const [z, P] = ut(e, S - 231, C - 330, L);
                return [231 + z, 330 + P];
            }),
            t.restore(),
            kt(t, e, n, s, !0),
            kt(t, e, n, s, !1));
        return;
    }
    const i = (M, S) => D(e, n, M, S),
        r = new Path2D();
    r.moveTo(...i(0, 0));
    for (let M = 1; M <= 8; M++)
        r.bezierCurveTo(...i(M, 0), ...i(M, 2), ...i(M, 4));
    const l = new Path2D(r),
        h = ut(e, ...Qt(j.right.end)),
        d = pt.walking[8],
        u = pt.walking[12],
        c = [w(h[0], d[4], o), w(h[1], d[5] + n.bob, o)];
    r.lineTo(...c);
    const f = (M, S) => {
            const C = ut(e, pe[M], pe[M + 1]);
            return [
                w(C[0], w(d[4], u[4], S), o),
                w(C[1], w(d[5], u[5], S) + n.bob, o),
            ];
        },
        p = f(0, 1 / 3),
        g = f(2, 2 / 3),
        x = new Path2D();
    (x.moveTo(...c),
        x.bezierCurveTo(...p, ...g, ...i(12, 4)),
        r.bezierCurveTo(...p, ...g, ...i(12, 4)),
        l.moveTo(...i(12, 4)));
    for (const M of [r, l])
        M.bezierCurveTo(...i(13, 0), ...i(13, 2), ...i(13, 4));
    r.closePath();
    const y = dt(e, n, !1, !0),
        b = gt(e, n),
        v = gt(e, n, !0);
    ((t.strokeStyle = s.edge),
        (t.lineWidth = w(1, 1.9, o)),
        (t.fillStyle = s.fur),
        t.fill(y),
        t.save(),
        (t.globalAlpha *= o),
        (t.fillStyle = Kt(t, s, -137, v.hind[1], !0)),
        t.fill(y),
        t.restore(),
        t.stroke(y));
    const m = Math.min(1, a / 0.5);
    if (
        (!s.tabby && m < 1 && (t.save(), kt(t, e, n, s, !0), t.restore()),
        (t.fillStyle = s.fur),
        t.fill(r),
        t.save(),
        (t.globalAlpha *= o),
        s.tabby && t.clip(dt(e, n, !1, !1)),
        (t.fillStyle = Kt(t, s, -148 + n.bob, b.hind[1], !1)),
        t.fill(r),
        t.restore(),
        s.tabby && Wn(t, r, e, n),
        t.stroke(l),
        t.save(),
        (t.globalAlpha *= a),
        t.stroke(x),
        t.restore(),
        (s.point || s.tabby) && a > 0)
    ) {
        const M = new Path2D(r);
        (M.addPath(y), t.save(), t.clip(M), (t.globalAlpha *= a));
        for (const [S, C] of [
            [j.left, b.hind],
            [j.right, v.hind],
        ]) {
            const L = S.toe;
            ye(
                t,
                s,
                C[0] + (S.marking[0] - L[0]),
                C[1] + (S.marking[1] - L[1]),
            );
        }
        t.restore();
    }
    return (
        t.save(),
        s.tabby
            ? An(t, r, m)
            : m < 1 && (t.clip(r), (t.globalAlpha *= m * m * (3 - 2 * m))),
        kt(t, e, n, s, !0),
        t.restore(),
        kt(t, e, n, s, !1),
        r
    );
}
function Fs(t, e) {
    const n = Rn(e),
        s = Gt[e.breed],
        o = e.heading < 0 ? -1 : 1;
    (t.save(), t.translate(e.x, e.y), t.scale(o, 1), Xs(t, e, s, n));
    const a = n.landingArms ? $s(t, e, n, s) : Gs(t, e, n, s),
        i = a && { path: a, transform: t.getTransform() };
    t.translate(o * n.headX, n.headY);
    const r = (e.look < 0 ? -1 : 1) * o;
    (t.scale(r, 1),
        t.rotate(n.nod),
        t.translate(-231, -126),
        Sn(
            t,
            {
                ...Et,
                headYaw: Math.abs(e.look),
                headPitch: e.pitch,
                gaze: { x: Math.abs(e.look) * 10, y: e.pitch * 10 },
            },
            s,
            e.tension,
            n.profile,
            i,
        ),
        t.restore());
}
function Gs(t, e, n, s) {
    const o = dt(e, n, !0, !0),
        a = gt(e, n, !0);
    (Ze(t, dt(e, n, !1, !0), s, a.hind[1]), Ze(t, o, s, a.fore[1]));
    const i = Qe(e, n),
        r = e.stand * Math.abs(e.heading),
        l = Math.max(0, 1 - r / 0.7);
    if (s.tabby) {
        const h = Qe(e, n, !0),
            d = gt(e, n),
            u = dt(e, n, !1, !1),
            c = dt(e, n, !0, !1),
            f = (p, g, x) => {
                const y = [g[0], w(g[1] - 66, -118, l)];
                ((t.fillStyle = we(t, y, g, x)), t.fill(p));
                const b = t.createLinearGradient(...y, ...g);
                (b.addColorStop(0, "transparent"),
                    b.addColorStop(0.65, s.edge),
                    (t.strokeStyle = b),
                    (t.lineWidth = 1.7),
                    t.stroke(p));
            };
        ((t.fillStyle = s.fur),
            t.fill(i),
            t.save(),
            t.clip(i),
            f(u, d.hind, !1),
            f(c, d.fore, !1),
            t.restore(),
            (t.fillStyle = s.fur),
            t.fill(h),
            t.save(),
            t.clip(i),
            Wn(t, h, e, n),
            t.restore(),
            (t.strokeStyle = s.edge),
            (t.lineWidth = w(1, 1.9, e.stand)),
            t.stroke(i),
            l > 0 &&
                (t.save(),
                t.clip(i),
                An(t, i, l),
                f(o, a.fore, !0),
                f(c, d.fore, !1),
                t.restore()));
    } else {
        if (((t.fillStyle = s.fur), t.fill(i), e.stand > 0)) {
            (t.save(), t.clip(i));
            const h = D(e, n, 8, 2)[0];
            for (const d of [!1, !0]) {
                const u = D(e, n, d ? 10 : 5, 4);
                ((t.fillStyle = Kt(
                    t,
                    s,
                    w(-17, -148 + n.bob, e.stand),
                    u[1],
                    !1,
                )),
                    d
                        ? t.fillRect(h, -300, 320, 410)
                        : t.fillRect(-300, -300, h + 300, 410));
            }
            t.restore();
        }
        ((t.strokeStyle = s.edge),
            (t.lineWidth = w(1, 1.9, e.stand)),
            t.stroke(i));
    }
    if (e.tension * e.stand > 0.03) {
        const h = D(e, n, 1, 4),
            d = e.tension * e.stand;
        (t.save(), t.translate(...h), t.scale(d, d));
        const u = new Path2D();
        (u.moveTo(-14, 4),
            u.quadraticCurveTo(-8, 0, -3, 0),
            u.lineTo(-8, -3),
            u.quadraticCurveTo(0, -3, 5, 0),
            u.lineTo(1, -4),
            u.quadraticCurveTo(10, -2, 17, 4));
        const c = new Path2D(u);
        (c.lineTo(16, 7),
            c.lineTo(-14, 7),
            (t.fillStyle = s.fur),
            t.fill(c),
            (t.strokeStyle = s.edge),
            (t.lineWidth = 1.4),
            t.stroke(u),
            t.restore());
    }
    if (!s.tabby && l > 0) {
        (t.save(), (t.globalAlpha *= l * l * (3 - 2 * l)));
        for (const h of [!0, !1]) {
            h || t.clip(i);
            const d = h ? o : dt(e, n, !0, !1),
                u = gt(e, n, h).fore,
                c = t.createLinearGradient(0, -118, 0, u[1]);
            (c.addColorStop(0.22, s.fur),
                c.addColorStop(0.76, s.point ? "#856a55" : s.fur),
                c.addColorStop(1, s.point ?? s.fur),
                (t.fillStyle = c),
                t.fill(d));
            const f = t.createLinearGradient(0, -118, 0, u[1]);
            (f.addColorStop(0.28, "transparent"),
                f.addColorStop(1, s.point || s.tabby ? s.edge : "#eeece6"),
                (t.strokeStyle = f),
                (t.lineWidth = 1.7),
                t.stroke(d));
        }
        t.restore();
    }
    return i;
}
function Ks(t, e) {
    const n = [];
    for (const s of [t.resident, t.visitor]) {
        if (!s) continue;
        if (s.stand === 0) {
            const f = En(s, e);
            n.push(...Te(Mt(f), f.trunk, f.tail, f.tailTip, Vt(f)));
            continue;
        }
        const o = Rn(s),
            a = s.heading < 0 ? -1 : 1,
            i = (f, p, g, x) => {
                const y = Math.max(t.leftEdge, s.x + a * f - g),
                    b = Math.min(t.rightEdge, s.x + a * f + g);
                b > y &&
                    n.push({
                        kind: "ellipse",
                        x: y,
                        y: s.y + p - x,
                        width: b - y,
                        height: 2 * x,
                    });
            };
        i(a * o.headX, o.headY, 48, 44);
        const r = Math.sign(s.look) * a;
        for (const f of [-1, 1])
            i(
                a * o.headX + w(f * 36, f < 0 ? -34 : 6, o.profile) * r,
                o.headY - 44,
                12,
                17,
            );
        const l = D(s, o, 1, 4),
            h = D(s, o, 2, 4),
            d = D(s, o, 8, 4);
        i(
            (h[0] + d[0] + 26) / 2,
            (l[1] + d[1]) / 2,
            Math.max(35, (d[0] + 35 - h[0]) / 2),
            (d[1] - l[1]) / 2 + 3,
        );
        const u = D(s, o, 12, 4);
        i((d[0] + u[0]) / 2, (l[1] + u[1]) / 2 + 10, 32, 44);
        for (const [f, p] of [
            [3, 5],
            [9, 10],
        ]) {
            const g = D(s, o, f - 1, 4, !1, !!o.landingArms && p === 10),
                x = D(s, o, p, 4);
            (i(
                (g[0] + x[0]) / 2,
                (g[1] + x[1]) / 2,
                15,
                Math.abs(x[1] - g[1]) / 2 + 5,
            ),
                i(x[0], x[1] - 4, 13, 8));
        }
        for (const f of [!1, !0]) {
            const p = gt(s, o, !0),
                g = f ? p.fore : p.hind;
            i(g[0], g[1] - 4, 12, 10);
        }
        const c = zn(s, o);
        for (const f of [0, 3])
            for (let p = 1; p <= 4; p++) {
                const g = p / 4,
                    x = 1 - g,
                    y = (b) =>
                        x ** 3 * c[f][b] +
                        3 * x * x * g * c[f + 1][b] +
                        3 * x * g * g * c[f + 2][b] +
                        g ** 3 * c[f + 3][b];
                i(y(0), y(1), 10, 10);
            }
    }
    return n;
}
function Os(t, e, n) {
    return { x: t.x + (e.x - t.x) * n, y: t.y + (e.y - t.y) * n };
}
function _s(t, e) {
    const n = xn(t, e),
        s = t[e],
        o = t.keyboardReady * Math.max(0, Math.min(1, (J[e].y - s.y) / 48)),
        a = {
            x: (n.x + s.x) / 2 + (e === "left" ? -1 : 1) * (4 + 20 * o),
            y: (n.y + s.y) / 2 + 9 + 27 * o,
        },
        i =
            Math.min(1, t.mouseReach / 0.85) *
            Math.max(0, Math.min(1, (n.x - s.x - 8) / 42));
    if (e === "right" || i === 0)
        return { start: n, control: a, paw: s, grip: 0 };
    const r = n.x - s.x,
        l = n.y - s.y,
        h = Math.hypot(r, l),
        d = 0.13 * Math.sqrt(Math.max(0, 98 ** 2 - (h / 2) ** 2)),
        u = {
            x: (n.x + s.x) / 2 + ((2 * l) / h) * d,
            y: (n.y + s.y) / 2 - ((2 * r) / h) * d,
        };
    return { start: n, control: Os(a, u, i), paw: s, grip: i };
}
class Ns {
    canvas;
    ctx;
    keyboardLayer;
    constructor(e) {
        this.canvas = e;
        const n = e.getContext("2d");
        if (!n) throw new Error("当前系统无法创建 Canvas 2D 画布。");
        ((this.ctx = n), this.resize());
    }
    resize() {
        const e = Math.min(window.devicePixelRatio || 1, 2.5);
        ((this.canvas.width = Math.round(k.width * e)),
            (this.canvas.height = Math.round(k.height * e)),
            (this.canvas.style.width = `${k.width}px`),
            (this.canvas.style.height = `${k.height}px`));
    }
    draw(e, n, s, o = null) {
        const a = this.ctx,
            i = this.canvas.width / k.width;
        (a.setTransform(i, 0, 0, i, 0, 0),
            a.clearRect(0, 0, k.width, k.height),
            a.save(),
            a.translate(k.anchorX, k.anchorY),
            a.scale(n.scale * lt, n.scale * lt),
            a.translate(-230, -405),
            (a.lineJoin = "round"),
            (a.lineCap = "round"));
        const r = o ? new Path2D() : null;
        if (o && r) {
            (r.rect(o.leftEdge, -480, o.rightEdge - o.leftEdge, 3 * k.height),
                a.save(),
                a.clip(r));
            for (const d of [o.resident, o.visitor])
                d && this.shadow(d.x, d.y, 75, 6, 0.23);
            a.restore();
        } else this.shadow(229, 330, 75, 6, 0.23);
        (this.shadow(257, 382, 140, 7, 0.1),
            this.shadow(e.mouse.x - 4, e.mouse.y + 20, 19, 4.3, 0.2));
        let l = o ? null : e,
            h = Gt[n.breed];
        if (o && r) {
            const { resident: d, visitor: u } = o;
            (a.save(), a.clip(r));
            const c = d && d.y > u.y ? [u, d] : [d, u];
            for (const f of c)
                f &&
                    (f.stand > 0
                        ? Fs(a, f)
                        : ((l = En(f, e)), (h = Gt[f.breed])));
            a.restore();
        }
        if (
            (l && (Ps(a, l, h), kn(a, l, h)),
            this.keyboard(e, n, s, i),
            ks(a, e, s),
            l &&
                (this.drawArm(l, "left", h),
                this.drawArm(l, "right", h),
                Sn(a, l, h)),
            !o && e.capsAlpha)
        ) {
            const d = Mt(e);
            a.save();
            const u = k.anchorY - k.anchorY / (n.scale * lt) + 18;
            (a.translate(231 + d.x, Math.max(50 + d.y, u)),
                (a.globalAlpha = e.capsAlpha),
                (a.fillStyle = "#edaf40"),
                (a.shadowColor = "#ffc35c"),
                (a.shadowBlur = 5),
                a.beginPath(),
                a.moveTo(0, -13),
                a.lineTo(14, 2),
                a.lineTo(6, 2),
                a.lineTo(6, 13),
                a.lineTo(-6, 13),
                a.lineTo(-6, 2),
                a.lineTo(-14, 2),
                a.closePath(),
                a.fill(),
                a.restore());
        }
        (!o &&
            n.showKeyBubbles &&
            !e.privacy &&
            !e.paused &&
            this.drawBubbles(e, s, n),
            !o && e.sleeping && this.drawSleep(n.reducedMotion ? 0 : e.time),
            a.restore());
    }
    keyboard(e, n, s, o) {
        const a = this.ctx;
        if (
            !e.privacy &&
            !e.paused &&
            (e.pressed.size ||
                Array.from(e.flashes).some(
                    ([r, l]) =>
                        !r.startsWith("Mouse") &&
                        !r.startsWith("Wheel") &&
                        s - l < 135,
                ))
        ) {
            re(a, e, n, s);
            return;
        }
        let i = this.keyboardLayer;
        if (
            !i ||
            i.dpr !== o ||
            i.scale !== n.scale ||
            i.layout !== n.keyboardLayout ||
            i.labels !== n.showKeyLabels
        ) {
            const r = a.getTransform(),
                l = R.y + R.height,
                h = G(R.x, l),
                d = G(R.x + R.width, l),
                u = G(R.x, R.y, Nt),
                c = Math.floor(h.x * r.a + r.e) - 1,
                f = Math.floor(u.y * r.d + r.f) - 1,
                p = document.createElement("canvas");
            ((p.width = Math.ceil(d.x * r.a + r.e) - c + 1),
                (p.height = Math.ceil(d.y * r.d + r.f) - f + 1));
            const g = p.getContext("2d");
            if (!g) {
                re(a, e, n, s);
                return;
            }
            (g.setTransform(r.a, 0, 0, r.d, r.e - c, r.f - f),
                re(g, e, n, s),
                (i = this.keyboardLayer =
                    {
                        image: p,
                        x: c,
                        y: f,
                        dpr: o,
                        scale: n.scale,
                        labels: n.showKeyLabels,
                        layout: n.keyboardLayout,
                    }));
        }
        (a.save(),
            a.resetTransform(),
            a.drawImage(i.image, i.x, i.y),
            a.restore());
    }
    ellipse(e, n, s, o, a, i, r = 0) {
        const l = this.ctx;
        (l.beginPath(),
            l.ellipse(e, n, s, o, r, 0, Math.PI * 2),
            (l.fillStyle = a),
            l.fill(),
            i && ((l.strokeStyle = i), (l.lineWidth = 2), l.stroke()));
    }
    roundRect(e, n, s, o, a, i, r) {
        const l = this.ctx;
        (l.beginPath(),
            ce(l, e, n, s, o, a),
            (l.fillStyle = i),
            l.fill(),
            r && ((l.strokeStyle = r), (l.lineWidth = 1.5), l.stroke()));
    }
    shadow(e, n, s, o, a) {
        const i = this.ctx;
        (i.save(), i.translate(e, n), i.scale(s, o));
        const r = i.createRadialGradient(0, 0, 0, 0, 0, 1);
        (r.addColorStop(0, `rgba(25,23,27,${a})`),
            r.addColorStop(1, "rgba(25,23,27,0)"),
            this.ellipse(0, 0, 1, 1, r),
            i.restore());
    }
    drawArm(e, n, s) {
        const { start: o, control: a, paw: i, grip: r } = _s(e, n);
        Ls(this.ctx, o, a, i, r, s, 0, n === "right");
    }
    drawBubbles(e, n, s) {
        const o = this.ctx;
        e.bubbles.forEach((a) => {
            const i = Math.max(0, (n - a.atMs) / 1e3),
                r =
                    Math.min(1, i * 10) *
                    Math.min(1, (bn(a.code) / 1e3 - i) * 3);
            if (r <= 0) return;
            const l = ds(a.code, s.keyboardLayout);
            (o.save(),
                (o.globalAlpha = r),
                (o.font = "600 14px -apple-system, sans-serif"));
            const h = Math.max(28, o.measureText(l).width + 18),
                d = a.x + Math.sin(a.id * 2.4) * i * 9,
                u = a.y - i * 65,
                { x: c, y: f } = Vs(d, u, h, 28, s.scale);
            (this.roundRect(c - h / 2, f + 3, h, 25, 8, "#595459"),
                this.roundRect(c - h / 2, f, h, 25, 8, "#fffdf6", "#b0aaab"),
                (o.fillStyle = "#302d32"),
                (o.textAlign = "center"),
                (o.textBaseline = "middle"),
                o.fillText(l, c, f + 12),
                o.restore());
        });
    }
    drawSleep(e) {
        const n = this.ctx;
        (n.save(),
            (n.font = "600 15px Georgia, serif"),
            (n.fillStyle = "#6d9475"),
            (n.globalAlpha = 0.5 + Math.sin(e * 1.5) * 0.2),
            n.fillText("z", 283, 134 + Math.sin(e) * 3),
            (n.font = "600 10px Georgia, serif"),
            n.fillText("z", 295, 118 + Math.sin(e + 1) * 3),
            n.restore());
    }
}
function Vs(t, e, n, s, o) {
    const a = o * lt,
        i = 4 / a,
        r = k.anchorX - k.anchorX / a + n / 2 + i,
        l = k.anchorX + (k.width - k.anchorX) / a - n / 2 - i,
        h = k.anchorY - k.anchorY / a + i,
        d = k.anchorY + (k.height - k.anchorY) / a - s - i;
    return {
        x: r <= l ? Math.min(l, Math.max(r, t)) : (r + l) / 2,
        y: h <= d ? Math.min(d, Math.max(h, e)) : (h + d) / 2,
    };
}
const Qs = "/assets/duel-X4pZSTD1.wav",
    Je = (Lt.duelEnd - Lt.braceEnd) / 1e3;
class Zs {
    context;
    recording;
    source;
    cue = null;
    revision = 0;
    sync(e, n) {
        const s = e !== null && n < e + Je * 1e3 ? e : null;
        if (s === this.cue) return;
        this.cue = s;
        const o = ++this.revision;
        (this.source &&
            (this.source.stop(),
            this.source.disconnect(),
            (this.source = void 0)),
            s !== null &&
                this.play(s, o).catch((a) =>
                    console.warn("对峙配音播放失败", a),
                ));
    }
    async play(e, n) {
        const s = (this.context ??= new AudioContext());
        this.recording ??= fetch(Qs)
            .then((h) => {
                if (!h.ok) throw new Error("无法读取猫叫录音");
                return h.arrayBuffer();
            })
            .then((h) => s.decodeAudioData(h))
            .catch((h) => {
                throw ((this.recording = void 0), h);
            });
        const [o] = await Promise.all([
            this.recording,
            s.state === "running" ? void 0 : s.resume(),
        ]);
        if (n !== this.revision) return;
        const a = (e - performance.now()) / 1e3,
            i = Math.max(0, -a),
            r = Math.min(Je, o.duration) - i;
        if (r <= 0) return;
        const l = s.createBufferSource();
        ((l.buffer = o),
            l.connect(s.destination),
            l.start(s.currentTime + Math.max(0, a), i, r),
            (this.source = l));
    }
    dispose() {
        (this.sync(null, performance.now()),
            this.context && this.context.close());
    }
}
document.body.classList.toggle("preview", !$);
const Dn = document.querySelector("#app");
Dn.style.setProperty("--stage-width", k.width + "px");
const it = ot();
Dn.innerHTML = `
  <div class="preview-heading"><span class="brand-mark">${ts}</span><div><h1>${se}</h1><p>${it.about.tagline}</p></div></div>
  <div class="stage-shell">
    <section class="pet-stage" aria-label="${se}">
      <canvas id="pet" role="img" aria-label="${se}"></canvas>
      <div class="preview-tag"><span></span>${it.status.preview}</div>
      <div class="pet-controls">
        <span class="status-pill" id="status" hidden><span class="status-dot"></span><span id="status-text"></span><button id="dismiss-notice" type="button" class="icon-button" hidden>×</button></span>
      </div>
      <div class="toast" id="toast" role="status" hidden></div>
    </section>
  </div>
  <section class="preview-footer"><div class="demo-buttons"><button data-demo="typing">${it.preview.typing}</button><button data-demo="hold">${it.preview.hold}</button><button data-demo="mouse">${it.preview.mouse}</button><button data-demo="petting">${it.preview.petting}</button><button id="preview-prefs">${it.preview.settings}</button></div><p>${it.preview.note}</p></section>
`;
const _ = (t) => document.querySelector(t),
    Rt = _("#pet"),
    Yn = new Ns(Rt);
let E = { ...rn };
const F = new mn(E),
    vt = new Rs(),
    Wt = new es(),
    In = new Zs();
let st = null,
    je = 0,
    V = null,
    yt,
    at,
    tn,
    en = "",
    Ot = performance.now(),
    ge = Ot,
    nn = "",
    qn = [],
    Ht = null,
    le = !1,
    Hn = [];
const rt = (t) => Math.round(t / 3) * 3;
function Un(t) {
    const e = Mt(t);
    return [
        Math.round(t.mouse.x),
        Math.round(t.mouse.y),
        rt(t.tail),
        rt(t.tailTip),
        rt(e.x),
        rt(e.y),
        rt(t.trunk.x),
        rt(t.trunk.y),
        Math.round(t.headYaw * 16),
        Math.round(t.headPitch * 20),
        Math.round(Me(t) * 45),
        rt(t.earLeft),
        rt(t.earRight),
        Math.round(t.breath),
    ];
}
let Se = !1,
    Xn = !1,
    be = "",
    Bt = !0,
    xe = !0,
    $n = !1;
const ct = () => ($ ? Bt && xe : !document.hidden);
let sn = 0;
function Js(t) {
    const e = _("#toast");
    ((e.textContent = t),
        (e.hidden = !1),
        clearTimeout(tn),
        (tn = setTimeout(() => {
            e.hidden = !0;
        }, 4500)));
}
function Dt(t) {
    (console.error(t), Js(typeof t == "string" ? ns(t) : ot().toast.failed));
}
function Pe(t) {
    ((st = vt.frame(t, E.scale)),
        In.sync(E.duelVoice ? vt.duelStart : null, t));
}
function _t(t) {
    (Wt.configure(E, t),
        t.clickThrough && Zt(),
        (E = { ...t }),
        F.configure(E),
        Jn(jn(E.language, E.systemLanguage)));
    const e = performance.now();
    (vt.select(
        E.breed,
        e,
        E.handoverAnimation && ct() && !E.reducedMotion && !E.paused,
    ),
        Pe(e),
        Ce(),
        yt?.setSettings(t),
        document.body.classList.toggle("is-private", E.privacyMode),
        document.body.classList.toggle("is-paused", E.paused),
        Le(),
        Yt(),
        It());
}
function Ce() {
    const t = ot().general.breeds[E.breed] ?? os[E.breed],
        e = ot();
    Rt.setAttribute(
        "aria-label",
        st
            ? He(e.status.switching, { breed: t })
            : He(e.status.petHere, { breed: t }),
    );
}
async function js(t) {
    const e = ++sn;
    try {
        const n = await N.updateSettings(t);
        e === sn && _t(n);
    } catch (n) {
        (Dt(n), _t(E));
    }
}
let Fn = !1;
const bt = _("#dismiss-notice");
bt.addEventListener("click", () => {
    ((Fn = !0), Le());
});
function Le() {
    const t = V?.permissions,
        e = ot().status;
    let n = e.preview;
    if ($) {
        if (((n = ""), !Fn && t && !t.listenerRunning)) {
            let s = e.guideSettings;
            (t.supported
                ? t.inputMonitoring && (s = e.guideReopen)
                : (s = e.guideUnsupported),
                (n = `${e.disconnected}
${s}`));
        }
    } else
        E.privacyMode
            ? (n = V?.typingActive ? e.privacyTyping : e.privacyIdle)
            : E.paused && (n = e.paused);
    ((bt.hidden = !$ || !n),
        bt.setAttribute("aria-label", e.dismissNotice),
        (bt.title = e.dismissNotice),
        n !== en &&
            ((en = n),
            (_("#status-text").textContent = n),
            (_("#status").hidden = !n),
            Yt()),
        _("#status").classList.toggle("needs-permission", $ && !!n),
        _("#status").classList.toggle("private-status", !$ && E.privacyMode));
}
async function Yt() {
    const t = [],
        e = _(".pet-stage").getBoundingClientRect();
    if (!bt.hidden) {
        const n = bt.getBoundingClientRect();
        t.push({
            kind: "control",
            x: n.left - e.left,
            y: n.top - e.top,
            width: n.width,
            height: n.height,
        });
    }
    ((qn = t), await Gn());
}
async function Gn(t = Un(F.pose)) {
    Hn = t;
    const [e, n, s, o, a, i, r, l] = t,
        h = Vt(F.pose),
        d = st ? Ks(st, F.pose) : void 0;
    if (
        ((Ht = [
            ...vs(
                E.scale,
                { x: e, y: n },
                s,
                o,
                { x: a, y: i },
                { x: r, y: l },
                h,
                d,
            ),
            ...qn,
        ]),
        !le)
    ) {
        le = !0;
        try {
            for (; Ht;) {
                const u = Ht;
                Ht = null;
                const c = JSON.stringify(u);
                c !== nn && (await N.hitRegions(u), (nn = c));
            }
        } catch (u) {
            Dt(u);
        } finally {
            le = !1;
        }
    }
}
function Kn() {
    at ||
        ((at = document.createElement("div")),
        (at.className = "preview-settings"),
        document.body.append(at),
        (yt = ss(at, () => {
            (at?.remove(), (at = void 0), (yt = void 0));
        })),
        yt.setSettings(E),
        V && yt.setStatus(V),
        at.querySelector("#close-settings")?.focus());
}
function on(t) {
    const e = V,
        n = ct();
    (Wt.receive(t, E, $ ? Bt : n),
        (V = t),
        n && F.receive(t),
        Le(),
        yt?.setStatus(t),
        (!e ||
            t.cursor.x !== e.cursor.x ||
            t.cursor.y !== e.cursor.y ||
            t.pulses.at(-1)?.id !== e.pulses.at(-1)?.id ||
            t.typingActive !== e.typingActive ||
            t.keys.length !== e.keys.length ||
            t.buttons.length !== e.buttons.length ||
            t.capsLock !== e.capsLock ||
            t.paused !== e.paused ||
            t.privacy !== e.privacy ||
            t.systemPrivacy !== e.systemPrivacy) &&
            It());
}
async function On() {
    const t = () =>
        window.innerWidth >= k.width - 2 && window.innerHeight >= k.height - 2;
    if (!t()) {
        for (let e = 0; e < 2 && !t(); e++)
            try {
                ((be = await N.resetWindowBounds(
                    Math.round(k.width * devicePixelRatio),
                    Math.round(k.height * devicePixelRatio),
                )),
                    await new Promise((n) => setTimeout(n, 300)));
            } catch (n) {
                console.warn("窗口尺寸校准失败", n);
            }
        t() ||
            ((Xn = !0),
            console.warn(
                "视口与场景不一致",
                window.innerWidth,
                window.innerHeight,
                window.devicePixelRatio,
            ));
    }
}
function to() {
    const t = Rt.getContext("2d");
    if (!t) return;
    (t.save(),
        t.setTransform(1, 0, 0, 1, 0, 0),
        (t.fillStyle = "#b3261e"),
        (t.font = `600 ${Math.round(13 * devicePixelRatio)}px sans-serif`));
    const e = `视口 ${window.innerWidth}×${window.innerHeight} @${devicePixelRatio.toFixed(2)}x${be ? ` · ${be}` : ""}`;
    (t.fillText(e, 8 * devicePixelRatio, 18 * devicePixelRatio), t.restore());
}
function eo(t) {
    const e = F.update((t - ge) / 1e3, Date.now()),
        n = st !== null;
    (Pe(t),
        (n || st) && (e.bubbles.length = 0),
        n && !st && Ce(),
        Yn.draw(e, E, Date.now(), st),
        (ge = t),
        (Ot = t),
        Xn && to());
    const s = Un(e);
    (st ? t - je >= 33 : n || s.some((o, a) => o !== Hn[a])) &&
        ((je = t), Gn(s));
}
let an = 0,
    Pt,
    At;
function Ee() {
    (Pt !== void 0 && cancelAnimationFrame(Pt),
        window.clearTimeout(At),
        (Pt = At = void 0));
}
function It() {
    !$n ||
        Se ||
        !ct() ||
        Pt !== void 0 ||
        (window.clearTimeout(At),
        (Pt = requestAnimationFrame(me)),
        (At = window.setTimeout(() => me(performance.now()), 65)));
}
function me(t) {
    if ((Ee(), !(Se || !ct()))) {
        if (t - Ot >= 1e3 / 60 - 1)
            try {
                (eo(t), (an = 0));
            } catch (e) {
                (++an === 1 &&
                    (console.error("绘制失败", e),
                    N.diagNote(`render ${e?.message ?? e}`).catch(() => {})),
                    (Ot = t));
            }
        (F.pose.active && !E.paused) || vt.playing || F.pose.bubbles.length
            ? It()
            : (At = window.setTimeout(() => me(performance.now()), 125));
    }
}
function _n() {
    (Ee(),
        Zt(),
        F.resetInput(),
        (ge = performance.now()),
        ct() ? It() : (V && (!$ || !Bt) && Wt.receive(V, E, !1), no()));
}
_(".pet-stage").addEventListener("contextmenu", (t) => {
    (t.preventDefault(), $ && N.showPetMenu().catch(Dt));
});
let Zt = () => {};
if ($ && !navigator.platform.startsWith("Mac")) {
    let t = null;
    (Rt.addEventListener("pointerdown", (e) => {
        e.button === 0 && !e.ctrlKey && (t = { x: e.clientX, y: e.clientY });
    }),
        Rt.addEventListener("pointermove", (e) => {
            t &&
                Math.hypot(e.clientX - t.x, e.clientY - t.y) > 5 &&
                ((t = null), N.drag().catch(Dt));
        }),
        window.addEventListener("pointerup", () => {
            t = null;
        }),
        (Zt = () => {
            t = null;
        }));
}
window.addEventListener("blur", () => {
    (Zt(), F.resetInput());
});
function no() {
    if (!vt.playing) return;
    const t = performance.now();
    (vt.select(E.breed, t, !1), Pe(t), Ce(), Yt());
}
document.addEventListener("visibilitychange", () => {
    $ || _n();
});
window.addEventListener("resize", () => {
    (Yn.resize(), Yt(), On());
});
for (const t of document.querySelectorAll("[data-demo]"))
    t.addEventListener("click", () => {
        (N.demo(t.dataset.demo),
            t.classList.add("playing"),
            setTimeout(() => t.classList.remove("playing"), 1400));
    });
$ || _("#preview-prefs").addEventListener("click", Kn);
async function so() {
    try {
        let t = !1,
            e = !1,
            n = !1;
        const s = await N.start(
            on,
            (a) => {
                ((t = !0), _t(a));
            },
            (a) => {
                const i = ct();
                ((a === "hide" || a === "show") &&
                    ((e = !0), (Bt = a === "show")),
                    (a === "exposed" || a === "occluded") &&
                        ((n = !0), (xe = a === "exposed")),
                    i !== ct()
                        ? _n()
                        : a === "hide" && V && Wt.receive(V, E, !1));
            },
        );
        (e || (Bt = !s.hidden),
            n || (xe = s.exposed ?? !0),
            t || _t(s.settings),
            on(s.input),
            await Yt(),
            On());
        const o = new URLSearchParams(location.search).get("demo");
        (!$ && o && setTimeout(() => N.demo(o), 600),
            $ ||
                Object.assign(window, {
                    __mosslingDebug: {
                        demo: (a) => N.demo(a),
                        openSettings: Kn,
                        setSettings: (a) => js(a),
                        snapshot: () => ({
                            settings: E,
                            input: V,
                            pose: {
                                ...F.pose,
                                pressed: [...F.pose.pressed],
                                buttons: [...F.pose.buttons],
                                flashes: [...F.pose.flashes],
                            },
                        }),
                    },
                }));
    } catch (t) {
        (Dt(t),
            (_("#status-text").textContent = ot().status.connectFailed),
            (_("#status").hidden = !1));
    }
    (($n = !0), It());
}
window.addEventListener("beforeunload", () => {
    ((Se = !0), Ee(), Wt.dispose(), In.dispose(), N.dispose());
});
so();
