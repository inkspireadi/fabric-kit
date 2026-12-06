import { ClothDrop } from "./cloth-drop";
import { Dither } from "./dither";
import { snapshot } from "./snapshot";

/*
 * pull-refresh-engine.js — Pull to refresh, in cloth.
 *
 * At the top of the list, pull it down (drag, touch, or scroll up past the
 * top on a trackpad) and the list is a sheet of cloth in your hand: the bit
 * you hold comes with you, the corners lag behind, so its top edge dips to
 * your finger, and tension folds fan out from it to the edge. Past the line,
 * let go: it springs back taut, the corners swing past and settle, and it
 * hangs open over the spinner while it refreshes, then slides shut. Let go
 * short of the line and it springs back closed.
 *
 * The cloth is a WebGL mesh textured with a picture of the list's first
 * screen (its real HTML and CSS, see snapshot.js), with the library's
 * dithered fold light; it reaches up to the panel's top edge, where it's held,
 * stretched over the spinner, so the folds run through the whole panel as one
 * sheet. Its shape is worked out, not simulated: the pull, how
 * far the corners lag and the folds' depth each ride a spring. Once it's flat
 * again it's handed back to the real list, just moved down, so what's left of
 * the motion is the list itself.
 *
 * Markup (inside root, .ptr):
 *   .ptr-status (the spinner, .ptr-label)   .ptr-scroll > .ptr-content   .ptr-canvas
 * Sets on root: data-state (pull | ready | refreshing | done), --ptr-p (how
 * far to the line, 0–1), --ptr-pull (px).
 */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

export class PullToRefresh {
  static HZ = 120;
  static F = 900;          // perspective, px
  static MAX = 150;        // the pull, however far you drag, stays under this (px)
  static HOLD = 56;        // open over the spinner, while refreshing (px)
  static CELL = 12;        // the mesh's spacing, px
  static DITHER = 2;

  /**
   * @param {HTMLElement} root
   * @param {{ onRefresh?: () => (Promise<unknown> | void), threshold?: number, labels?: { pull?: string, release?: string, refreshing?: string, done?: string }, haptics?: boolean }} [options]
   */
  constructor(root, { onRefresh, threshold = 72, labels = {}, haptics = true } = {}) {
    Object.assign(this, { root, onRefresh, threshold, haptics });
    this.labels = { pull: "Pull to refresh", release: "Release to refresh", refreshing: "Refreshing", done: "Up to date" };
    for (const [k, v] of Object.entries(labels)) if (v != null) this.labels[k] = v;
    this.scroller = root.querySelector(".ptr-scroll");
    this.content = root.querySelector(".ptr-content");
    this.canvas = root.querySelector(".ptr-canvas");
    this.labelEl = root.querySelector(".ptr-label");
    this.reduce = matchMedia("(prefers-reduced-motion: reduce)");

    this.P = 0; this.Pv = 0;       // the pull, px, and its speed
    this.s = 0; this.sv = 0;       // how much it's shaped by the hand (corners lagging, folds): 0 flat
    this.target = 0;
    this.mode = "idle";            // idle | pull | settle
    this.busy = false;             // refreshing
    this.grab = null;              // { kind, id, x0, y0, D0, fx, fy }
    this.tex = null;               // { key, tex, uv } | null
    this.job = null;
    this.raf = 0;
    this.frame = this.frame.bind(this);

    const sc = this.scroller;
    root.addEventListener("pointerdown", e => this.#pdown(e));
    root.addEventListener("pointermove", e => this.#pmove(e));
    root.addEventListener("pointerup", e => this.#pup(e));
    root.addEventListener("pointercancel", e => this.#pup(e));
    root.addEventListener("lostpointercapture", e => this.#pup(e));
    sc.addEventListener("touchstart", e => this.#tdown(e), { passive: true });
    sc.addEventListener("touchmove", e => this.#tmove(e), { passive: false });
    sc.addEventListener("touchend", e => this.#tup(e));
    sc.addEventListener("touchcancel", e => this.#tup(e));
    sc.addEventListener("wheel", e => this.#wheel(e), { passive: false });
    // a drag isn't a click on what it started on
    root.addEventListener("click", e => { if (this.dragged) { e.preventDefault(); e.stopPropagation(); this.dragged = false; } }, true);
    root.addEventListener("pointerenter", () => { this.hover = true; this.#warm(); }, { passive: true });
    root.addEventListener("pointerleave", () => { this.hover = false; }, { passive: true });
    root.addEventListener("focusin", () => this.#warm());
    // the list changed (new rows): a new picture, when it's likely to be needed
    new MutationObserver(() => { if (this.hover) this.#warm(); })
      .observe(this.content, { childList: true, subtree: true, characterData: true, attributes: true });
    new MutationObserver(() => { if (this.hover) this.#warm(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    this.#status();
  }

  set({ onRefresh, threshold, labels, haptics } = {}) {
    if (onRefresh !== undefined) this.onRefresh = onRefresh;
    if (threshold !== undefined) this.threshold = threshold;
    if (haptics !== undefined) this.haptics = haptics;
    if (labels) { for (const [k, v] of Object.entries(labels)) if (v != null) this.labels[k] = v; this.#status(); }
  }

  /** Refresh as if pulled: it opens over the spinner, refreshes, and closes. */
  refresh() {
    if (this.busy) return;
    this.scroller.scrollTo({ top: 0 });
    this.#release(true);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.wheelT); clearTimeout(this.warmT); clearTimeout(this.doneT);
    if (this.gl) {
      if (this.tex?.tex) this.gl.deleteTexture(this.tex.tex);
      this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }

  // ------------------------------------------------------------ input

  /** How far it's pulled for a drag of D px: all of it at first, less and less after. */
  static rubber(D) { const M = PullToRefresh.MAX; return M * (1 - Math.exp(-Math.max(0, D) / (M * 1.15))); }
  static unrubber(P) { const M = PullToRefresh.MAX; return -M * 1.15 * Math.log(1 - Math.min(P, M - 0.01) / M); }

  #atTop() { return this.scroller.scrollTop <= 0; }

  /** Take hold at (x, y) on the page: the point of the cloth under it, at rest. */
  #take(kind, id, x, y) {
    const R = this.root.getBoundingClientRect();
    this.grab = { kind, id, x0: x, y0: y, D0: PullToRefresh.unrubber(this.P), fx: x - R.left, fy: Math.max(20, y - R.top - this.P) };
    this.mode = "pull";
    this.dragged = true;
    this.#warm(true);
    this.#run();
  }

  #drag(y) {
    const g = this.grab;
    const P = PullToRefresh.rubber(g.D0 + (y - g.y0));
    const was = this.P >= this.threshold;
    this.P = P;
    if (!was && P >= this.threshold && this.haptics && !this.busy) navigator.vibrate?.(8);
    this.#status();
  }

  #pdown(e) {
    if (e.pointerType === "touch" || e.button !== 0 || this.grab || !this.#atTop()) return;
    if (!this.scroller.contains(e.target)) return;
    this.dragged = false;
    this.maybe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    // a drag on the list isn't a text selection (but a field or a button still takes focus)
    if (!e.target.closest("input, textarea, select, [contenteditable]")) e.preventDefault();
  }

  #pmove(e) {
    if (this.grab?.kind === "pointer" && e.pointerId === this.grab.id) { this.#drag(e.clientY); return; }
    const m = this.maybe;
    if (!m || m.id !== e.pointerId) return;
    const dy = e.clientY - m.y;
    if (dy < -4 || Math.abs(e.clientX - m.x) > 12 + Math.abs(dy)) { this.maybe = null; return; }
    if (dy > 4) {
      this.maybe = null;
      this.root.setPointerCapture?.(e.pointerId);
      this.#take("pointer", e.pointerId, m.x, m.y);
      this.#drag(e.clientY);
    }
  }

  #pup(e) {
    if (this.maybe?.id === e.pointerId) this.maybe = null;
    if (this.grab?.kind === "pointer" && e.pointerId === this.grab.id) this.#release();
  }

  #tdown(e) {
    if (this.grab || e.touches.length !== 1) return;
    const t = e.touches[0];
    this.maybe = this.#atTop() ? { id: t.identifier, x: t.clientX, y: t.clientY, touch: true } : null;
  }

  #tmove(e) {
    const t = [...e.changedTouches].find(t => t.identifier === (this.grab?.id ?? this.maybe?.id));
    if (!t) return;
    if (this.grab?.kind === "touch") { e.preventDefault(); this.#drag(t.clientY); return; }
    const m = this.maybe, dy = t.clientY - m.y;
    if (dy < 0 || !this.#atTop() || Math.abs(t.clientX - m.x) > 12 + dy) { this.maybe = null; return; }
    if (dy > 6) {
      e.preventDefault();
      this.maybe = null;
      this.#take("touch", t.identifier, m.x, m.y);
      this.#drag(t.clientY);
    }
  }

  #tup(e) {
    const id = this.grab?.id ?? this.maybe?.id;
    if (![...e.changedTouches].some(t => t.identifier === id)) return;
    this.maybe = null;
    if (this.grab?.kind === "touch") this.#release();
  }

  /** A trackpad: scrolling up past the top pulls it; when the scrolling stops, it's let go. */
  #wheel(e) {
    if (e.ctrlKey) return;
    const g = this.grab;
    if (g && g.kind !== "wheel") return;
    if (!g && (e.deltaY >= 0 || !this.#atTop())) return;
    e.preventDefault();
    const dy = -e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    if (!g) {
      this.#take("wheel", -1, e.clientX, e.clientY);
      this.grab.y0 = 0; this.grab.at = 0;
    }
    this.grab.at += dy * 0.8;
    if (this.grab.at + this.grab.D0 <= 0 && dy < 0) { this.grab.at = -this.grab.D0; this.#drag(this.grab.at); this.#release(); return; }
    this.#drag(this.grab.at);
    clearTimeout(this.wheelT);
    this.wheelT = setTimeout(() => { if (this.grab?.kind === "wheel") this.#release(); }, 160);
  }

  /** Let go: past the line, refresh; short of it, close. */
  #release(force = false) {
    clearTimeout(this.wheelT);
    this.grab = null;
    this.maybe = null;
    if ((force || this.P >= this.threshold) && !this.busy && this.onRefresh) this.#start();
    this.target = this.busy ? PullToRefresh.HOLD : 0;
    this.mode = "settle";
    this.#status();
    this.#run();
  }

  async #start() {
    this.busy = true;
    this.#status();
    try { await this.onRefresh?.(); } catch { /* it's closed either way */ }
    if (this.dead) return;
    this.busy = false;
    this.done = true;
    this.#status();
    clearTimeout(this.doneT);
    this.doneT = setTimeout(() => { this.done = false; this.#status(); }, 900);
    if (!this.grab) { this.target = 0; this.mode = "settle"; this.#run(); }
  }

  #status() {
    const P = this.P, ready = P >= this.threshold;
    const state = this.busy ? "refreshing" : this.done ? "done" : this.grab ? (ready ? "ready" : "pull") : P > 0.5 ? "pull" : "";
    if (state) this.root.dataset.state = state; else delete this.root.dataset.state;
    const text = this.labels[state === "ready" ? "release" : state === "refreshing" ? "refreshing" : state === "done" ? "done" : "pull"];
    if (this.labelEl && this.labelEl.textContent !== text) this.labelEl.textContent = text;
  }

  // ------------------------------------------------------------ motion

  #run() {
    if (!this.raf && !this.dead) { this.last = performance.now(); this.acc = 0; this.raf = requestAnimationFrame(this.frame); }
  }

  frame(now) {
    this.raf = 0;
    if (this.dead) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const h = 1 / PullToRefresh.HZ;
    this.acc += dt;
    const spring = (x, v, to, w, z) => { v += (w * w * (to - x) - 2 * z * w * v) * h; return [x + v * h, v]; };
    while (this.acc >= h) {
      this.acc -= h;
      if (this.mode === "pull") {
        // in the hand: shaped by it, in a moment
        [this.s, this.sv] = spring(this.s, this.sv, 1, 24, 1);
      } else {
        // let go: back taut, the corners swinging past and settling
        [this.P, this.Pv] = spring(this.P, this.Pv, this.target, 15, this.target ? 0.72 : 0.86);
        if (this.P < 0) { this.P = 0; this.Pv = Math.max(0, this.Pv); }
        [this.s, this.sv] = spring(this.s, this.sv, 0, 15, 0.26);
      }
    }
    const flat = Math.abs(this.s) < 0.004 && Math.abs(this.sv) < 0.06;
    const still = this.mode !== "pull" && Math.abs(this.P - this.target) < 0.25 && Math.abs(this.Pv) < 2;
    if (still && flat) { this.P = this.target; this.Pv = 0; this.s = this.sv = 0; this.mode = "idle"; }
    this.#show(flat);
    this.#status();
    if (this.mode !== "idle") this.raf = requestAnimationFrame(this.frame);
  }

  /** The list where it is: as cloth while it's shaped, otherwise the list itself, moved down. */
  #show(flat) {
    const P = this.P;
    this.root.style.setProperty("--ptr-pull", P.toFixed(2) + "px");
    this.root.style.setProperty("--ptr-p", clamp(P / this.threshold, 0, 1).toFixed(3));
    this.content.style.transform = P > 0.01 ? `translate3d(0, ${P.toFixed(2)}px, 0)` : "";
    const cloth = !flat && this.tex && !this.reduce.matches && this.#gl();
    if (cloth) {
      this.content.style.visibility = "hidden";
      this.#draw();
    } else if (this.clothOn) {
      this.content.style.visibility = "";
      this.canvas.style.display = "none";
    }
    this.clothOn = !!cloth;
  }

  /**
   * The cloth's shape. Each point, at rest (x, y), comes down with the pull;
   * above the hand the corners lag (more the further from the hand, across and
   * up), drawn in a little toward it, and folds run out from the hand in rays.
   */
  #shape() {
    const { NX, NY, NE, Wm, Hm, s } = this, P = this.P, p = this.pos, NC = NY - NE;
    const g = this.grab || this.lastGrab || { fx: Wm / 2, fy: 60 };
    if (this.grab) this.lastGrab = this.grab;
    const fx = clamp(g.fx, 0, Wm), fy = clamp(g.fy, 20, Hm), sig = Wm * 0.3;
    // the list
    for (let j = NE; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i, x = (i / (NX - 1)) * Wm, y = ((j - NE) / (NC - 1)) * Hm;
        const gx = Math.exp(-((x - fx) ** 2) / (2 * sig * sig));
        const up = y < fy ? (1 - y / fy) ** 0.8 : 0;                      // 1 on the top edge, 0 level with the hand
        const lag = s * (0.5 * (1 - gx) + 0.1) * up;
        p[3 * k] = x + s * (fx - x) * 0.1 * (P / 120) * up * (1 - gx);
        p[3 * k + 1] = y + P * (1 - lag);
      }
    // and the cloth it's pulled out of: from the top of the panel, where it's held, down to the list
    for (let j = 0; j < NE; j++)
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i, top = NE * NX + i, t = j / NE, x = (i / (NX - 1)) * Wm;
        p[3 * k] = x + (p[3 * top] - x) * t;
        p[3 * k + 1] = p[3 * top + 1] * t;
      }
    // folds, in rays from the hand, across all of it as one sheet. They fade out
    // in a soft oval round the hand (furthest up, toward the top where it's
    // held; least below), so they're gone well before any edge and the dither
    // thins away to nothing instead of stopping in a line
    const amp = 0.075 * P, Fx = fx, Fy = fy + P;
    const Rx = Wm * 0.3, Ru = Math.max(60, Fy * 0.55), Rd = 70;
    for (let k = 0, n = NX * NY; k < n; k++) {
      const X = p[3 * k], Y = p[3 * k + 1], dx = X - Fx, dy = Y - Fy;
      const r = Math.hypot(dx, dy), th = Math.atan2(dx, -dy);
      const oval = Math.exp(-((dx / Rx) ** 2) - ((dy / (dy < 0 ? Ru : Rd)) ** 2));
      const edge = smooth(Y / 40) * smooth(X / 70) * smooth((Wm - X) / 70);
      const env = s * edge * oval * smooth((r - 6) / 46);
      p[3 * k + 2] = amp * Math.sin(th * 7 + 0.6) * env;
    }
  }

  // ------------------------------------------------------------ drawing

  #gl() {
    if (this.gl !== undefined) return this.gl;
    this.gl = this.canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }) || null;
    if (this.gl) {
      try { this.#initGL(); } catch { this.gl = null; }
    }
    return this.gl;
  }

  #initGL() {
    const gl = this.gl;
    const vs = `
      attribute vec3 aP; attribute vec3 aN; attribute vec2 aUV;
      uniform vec2 uCanvas; uniform vec2 uPad; uniform vec2 uUV;
      varying vec3 vN; varying vec2 vUV;
      void main() {
        vec2 p = aP.xy + uPad;
        gl_Position = vec4(p.x / uCanvas.x * 2.0 - 1.0, 1.0 - p.y / uCanvas.y * 2.0, clamp(-aP.z / 700.0, -1.0, 1.0), 1.0);
        vN = aN; vUV = aUV * uUV;
      }`;
    const fs = `
      precision highp float;
      uniform sampler2D uTex; uniform float uCell; uniform float uFold;
      varying vec3 vN; varying vec2 vUV;
      ${Dither.GLSL}
      void main() {
        // above the list it's the panel showing through (the spinner): only the folds' light is drawn
        bool over = vUV.y < 0.0;
        vec4 c = over ? vec4(0.0) : texture2D(uTex, vUV);
        if (!over && c.a < 0.003) discard;
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        vec3 L = normalize(vec3(-0.4, -0.55, 1.0));
        float lit = dot(n, L) / L.z;   // exactly 1 when flat
        float dark = clamp((1.0 - lit) * 1.7 - 0.04, 0.0, 1.0);
        float lite = clamp((lit - 1.0) * 1.5 - 0.04, 0.0, 1.0);
        float b = bayer4(gl_FragCoord.xy / uCell) + 1.0 / 32.0;
        float qd = (floor(dark * 4.0) + step(b, fract(dark * 4.0))) / 4.0;
        float ql = (floor(lite * 3.0) + step(b, fract(lite * 3.0))) / 3.0;
        if (over) gl_FragColor = vec4(vec3(ql * 0.12), qd * uFold);
        else gl_FragColor = vec4(c.rgb * (1.0 - qd * uFold) + vec3(ql * 0.12) * c.a, c.a);
      }`;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.prog = prog;
    const L = n => gl.getUniformLocation(prog, n);
    this.loc = {
      aP: gl.getAttribLocation(prog, "aP"), aN: gl.getAttribLocation(prog, "aN"), aUV: gl.getAttribLocation(prog, "aUV"),
      uCanvas: L("uCanvas"), uPad: L("uPad"), uUV: L("uUV"), uCell: L("uCell"), uTex: L("uTex"), uFold: L("uFold"),
    };
    this.idxBuf = gl.createBuffer(); this.uvBuf = gl.createBuffer(); this.pBuf = gl.createBuffer(); this.nBuf = gl.createBuffer();
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
  }

  /** The mesh for a W × H picture (made again when the size changes). */
  #mesh(W, H) {
    if (this.Wm === W && this.Hm === H) return;
    const gl = this.gl, C = PullToRefresh.CELL;
    // NE rows above the list (the cloth stretched over the spinner), then the list's
    const NE = 12, NX = clamp(Math.round(W / C) + 1, 8, 80), NC = clamp(Math.round(H / C) + 1, 4, 100), NY = NE + NC, n = NX * NY;
    Object.assign(this, { Wm: W, Hm: H, NX, NY, NE });
    const idx = [], uv = new Float32Array(n * 2);
    for (let j = 0; j < NY - 1; j++)
      for (let i = 0; i < NX - 1; i++) {
        const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    // (above the list, v < 0: no picture there, only the folds' light)
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) uv.set([i / (NX - 1), j < NE ? -1 : (j - NE) / (NC - 1)], (j * NX + i) * 2);
    this.count = idx.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    this.pos = new Float32Array(n * 3); this.bP = new Float32Array(n * 3); this.bN = new Float32Array(n * 3);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferData(gl.ARRAY_BUFFER, this.bP.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.nBuf); gl.bufferData(gl.ARRAY_BUFFER, this.bN.byteLength, gl.DYNAMIC_DRAW);
  }

  #draw() {
    const gl = this.gl, t = this.tex;
    this.#mesh(t.W, t.H);
    this.#shape();
    const R = this.root.getBoundingClientRect(), C = this.content.getBoundingClientRect();
    // the canvas over the list's window, on whole device pixels (so the hand-off to the list doesn't shift it)
    const dpr = ClothDrop.density(R.width, R.height);
    const ox = C.left - R.left, oy = R.top;   // the list's left inside the root; the root's top on the page
    const fx = ((R.left * dpr) % 1 + 1) % 1 / dpr, fy = ((oy * dpr) % 1 + 1) % 1 / dpr;
    const pw = Math.ceil((R.width + 1) * dpr), ph = Math.ceil((R.height + 1) * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
    const cs = this.canvas.style;
    cs.width = pw / dpr + "px"; cs.height = ph / dpr + "px"; cs.left = -fx + "px"; cs.top = -fy + "px"; cs.display = "block";
    const fold = parseFloat(getComputedStyle(this.root).getPropertyValue("--fabric-fold-shade")) || 0.62;

    const { F } = PullToRefresh, { NX, NY, pos: p, bP, bN } = this, n = NX * NY;
    const cx = R.width / 2 - ox, cy = R.height / 2;
    for (let k = 0; k < n; k++) {
      const k3 = 3 * k, z = p[k3 + 2], q = F / (F - Math.min(z, F * 0.8));
      bP[k3] = cx + (p[k3] - cx) * q;
      bP[k3 + 1] = cy + (p[k3 + 1] - cy) * q;
      bP[k3 + 2] = z;
    }
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const a = 3 * (j * NX + Math.max(0, i - 1)), b = 3 * (j * NX + Math.min(NX - 1, i + 1));
        const c = 3 * (Math.max(0, j - 1) * NX + i), d = 3 * (Math.min(NY - 1, j + 1) * NX + i);
        const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
        const vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1, o = 3 * (j * NX + i);
        bN[o] = nx / l; bN[o + 1] = ny / l; bN[o + 2] = nz / l;
      }
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog);
    gl.uniform2f(this.loc.uCanvas, pw / dpr, ph / dpr);
    gl.uniform2f(this.loc.uPad, ox + fx, fy);
    gl.uniform1f(this.loc.uCell, PullToRefresh.DITHER * dpr);
    gl.uniform1f(this.loc.uFold, fold);
    gl.uniform2f(this.loc.uUV, ...t.uv);
    gl.uniform1i(this.loc.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    const attr = (buf, loc, size, data) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      if (data) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr(this.pBuf, this.loc.aP, 3, bP);
    attr(this.nBuf, this.loc.aN, 3, bN);
    attr(this.uvBuf, this.loc.aUV, 2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }

  // ------------------------------------------------------------ the picture

  #key() {
    const theme = this.root.closest("[data-theme]")?.getAttribute("data-theme") || "";
    const el = this.content, H = Math.min(el.offsetHeight, this.scroller.clientHeight);
    return theme + ":" + getComputedStyle(this.root).backgroundColor + ":" + ClothDrop.density(el.offsetWidth, H).toFixed(2) + ":" +
      el.offsetWidth + "x" + H + ":" + el.innerHTML;
  }

  /** Make the list's picture, if it's out of date (a moment later, unless it's needed now). */
  #warm(now = false) {
    clearTimeout(this.warmT);
    this.warmT = setTimeout(() => this.#picture(), now ? 0 : 120);
  }

  async #picture() {
    if (this.dead || this.reduce.matches || !this.#gl()) return;
    const key = this.#key();
    if (this.tex?.key === key || this.jobKey === key) return;
    this.jobKey = key;
    try { await document.fonts?.ready; } catch { /* fine */ }
    const el = this.content, H = Math.min(el.offsetHeight, this.scroller.clientHeight);
    const bg = getComputedStyle(this.root).backgroundColor;
    try {
      const cv = await snapshot(el, this.root, { height: H, style: `background-color:${bg};` });
      if (this.dead || this.jobKey !== key) return;
      const gl = this.gl, tex = this.tex?.tex || gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.tex = { key, tex, uv: [cv.cw / cv.width, cv.ch / cv.height], W: el.offsetWidth, H };
    } catch { /* no picture: it moves as the plain list */ } finally {
      if (this.jobKey === key) this.jobKey = null;
    }
  }
}
