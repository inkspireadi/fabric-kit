"use client";

import * as React from "react";

const SP = 16;          // px between the cloth's points
const HZ = 90;          // simulation steps a second
const ITERS = 7;        // constraint passes a step
const BRUSH = 56;       // px, the patch of cloth under the pointer that it carries
const MAXOFF = 22;      // px, the furthest that patch is carried from where it lies
const LIFT = 6;         // px, the most the patch lifts as it's carried
const LAG = 7;          // the trailing spring: the carry is the gap between the pointer and it
const G = 1400;         // px/s², what lays it back down
const F = 900;          // px, perspective (a lifted point reads a touch nearer)

/**
 * The hero's background: a sheet of the library's sheer cloth, barely there,
 * lying over the middle and lower part of the hero (the top is plain).
 * Move the mouse across it and the cloth under the pointer is brushed along
 * a little, like a hand passing over a sheet on a table: it keeps its length,
 * so it gathers into faint, soft creases ahead of the pointer (the same cloth
 * as the Map's sheet, held down at its edges and top), then eases flat once
 * the pointer rests. Touch and reduced motion: the still cloth only.
 */
export function FabricField({ className }: { className?: string }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  // a fresh canvas each time the browser gives back a lost drawing context (see below)
  const [gen, setGen] = React.useState(0);

  React.useEffect(() => {
    const cv = canvas.current!;
    const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    // The browser keeps only so many WebGL canvases per page and drops the oldest when more are made
    // (it would show this one white, with a sad face). Lost: hide it (the page shows through) and ask
    // for it back; given back: start over on a fresh canvas.
    const lost = (e: Event) => { e.preventDefault(); cv.style.visibility = "hidden"; cancelAnimationFrame(raf); raf = 0; };
    const restored = () => setGen(g => g + 1);
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", restored);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ------------------------------------------------------------ drawing
    const vs = `#version 300 es
      in vec2 aP; in vec3 aN; in vec2 aR; in float aS;
      uniform vec2 uSize;
      out vec3 vN; out vec2 vR; out float vS;
      void main() {
        vN = aN; vR = aR; vS = aS;
        gl_Position = vec4(aP.x / uSize.x * 2.0 - 1.0, 1.0 - aP.y / uSize.y * 2.0, 0.0, 1.0);
      }`;
    const fs = `#version 300 es
      precision highp float;
      in vec3 vN; in vec2 vR; in float vS;
      uniform vec2 uSize; uniform float uLight;
      out vec4 o;
      void main() {
        // where the cloth shows: from a third of the way down, fading at the sides and the bottom
        // a soft oval under the middle of the hero, fading to nothing well before the sides, top and bottom
        // (no band of grey across the page)
        vec2 c = (vR - vec2(uSize.x * 0.5, uSize.y * 0.68)) / vec2(uSize.x * 0.36, uSize.y * 0.34);
        float show = 1.0 - smoothstep(0.35, 1.0, length(c));
        if (show <= 0.0) discard;
        // the knit: rows of little loops, each row offset by half a loop (as the library's cloth)
        vec2 k = vR / vec2(4.0, 3.6);
        k.x += 0.5 * mod(floor(k.y), 2.0);
        vec2 f = fract(k) - 0.5;
        float d = length(f * vec2(1.0, 1.3));
        float aa = fwidth(d) + 0.02;
        float thread = smoothstep(0.27 - aa, 0.27 + aa, d);
        // light: soft shade on the far side of each wrinkle, a soft sheen on the near side
        vec3 n = normalize(vN);
        vec3 K = normalize(vec3(-0.45, -0.6, 1.0));
        float lit = dot(n, K) / K.z;
        float dark = clamp((1.0 - lit) * 3.0, 0.0, 1.0);
        float lite = clamp((lit - 1.0) * 3.0, 0.0, 1.0);
        // dark: pale threads and a sheen over the dark page; light: grey threads on white, softer shade
        float knit = thread * mix(0.03, 0.022, uLight) * (1.0 - dark * 0.7) * (1.0 - min(0.5, vS * 3.0));
        float sheen = lite * 0.15 * (1.0 - uLight);
        float shade = dark * mix(0.26, 0.1, uLight);
        vec3 ink = mix(vec3(0.88), vec3(0.0), uLight);
        o = vec4(ink * knit + vec3(0.88) * sheen, knit + sheen + shade) * show;
      }`;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const prog = gl.createProgram()!;
    const vsh = sh(gl.VERTEX_SHADER, vs), fsh = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(prog, vsh); gl.attachShader(prog, fsh); gl.linkProgram(prog); gl.useProgram(prog);
    const uSize = gl.getUniformLocation(prog, "uSize");
    const uLight = gl.getUniformLocation(prog, "uLight");
    const vbo = gl.createBuffer(), ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    const attr = (name: string, size: number, off: number) => {
      const l = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off * 4);
    };
    attr("aP", 2, 0); attr("aN", 3, 2); attr("aR", 2, 5); attr("aS", 1, 7);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // ------------------------------------------------------------ the cloth
    let W = 0, H = 0, nx = 0, ny = 0, n = 0, count = 0;
    let p = new Float32Array(0), q = p, pp = p, r = p, hold = p, V = p, C = p;
    let acc = 0;
    // the pointer, and a point that trails it on a spring: the patch is carried by the gap
    const P = { x: NaN, y: NaN }, Lg = { x: 0, y: 0, vx: 0, vy: 0 }, D = { x: 0, y: 0 };

    const smooth01 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const build = () => {
      const rc = cv.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = rc.width; H = rc.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      nx = Math.ceil(W / SP) + 1; ny = Math.ceil(H / SP) + 1; n = nx * ny;
      p = new Float32Array(3 * n); r = new Float32Array(2 * n); hold = new Float32Array(n); V = new Float32Array(8 * n);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, x = Math.min(W, i * SP), y = Math.min(H, j * SP);
        r[2 * k] = x; r[2 * k + 1] = y; p[3 * k] = x; p[3 * k + 1] = y;
        // how firmly each point is held where it lies: fixed across the top and at the edges,
        // and a light grip everywhere (like cloth on a table), so a pull only reaches so far
        const top = 1 - smooth01((y - H * 0.22) / (H * 0.3));
        const edge = 1 - smooth01(Math.min(x, W - x, H - y) / 90);
        hold[k] = Math.max(top, edge);
      }
      q = p.slice(); pp = p.slice();
      const c: number[] = [];
      const add = (a: number, b: number, s: number) => c.push(a, b, Math.hypot(r[2 * b] - r[2 * a], r[2 * b + 1] - r[2 * a + 1]), s);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        if (i + 1 < nx) add(k, k + 1, 1);
        if (j + 1 < ny) add(k, k + nx, 1);
        if (i + 1 < nx && j + 1 < ny) add(k, k + nx + 1, 0.5);
        if (i > 0 && j + 1 < ny) add(k, k + nx - 1, 0.5);
        if (i + 2 < nx) add(k, k + 2, 0.08);          // a little stiffness: it wrinkles rather than crumples
        if (j + 2 < ny) add(k, k + 2 * nx, 0.08);
      }
      C = new Float32Array(c);
      const idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
      let m = 0;
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1;
        idx[m++] = a; idx[m++] = b; idx[m++] = cc; idx[m++] = b; idx[m++] = d; idx[m++] = cc;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      count = m; acc = 0;
    };

    const step = (h: number) => {
      const g = G * h * h;
      if (P.x === P.x) {   // a pointer over it: the trailing point follows (a touch under-damped)
        const z = 0.75;
        Lg.vx += (-(LAG * LAG) * (Lg.x - P.x) - 2 * z * LAG * Lg.vx) * h; Lg.x += Lg.vx * h;
        Lg.vy += (-(LAG * LAG) * (Lg.y - P.y) - 2 * z * LAG * Lg.vy) * h; Lg.y += Lg.vy * h;
        let dx = P.x - Lg.x, dy = P.y - Lg.y;
        const d = Math.hypot(dx, dy);
        if (d > 1e-3) { const s = (MAXOFF * Math.tanh(d / MAXOFF)) / d; dx *= s; dy *= s; }   // gives, then stops giving
        D.x = d < 0.02 ? 0 : dx; D.y = d < 0.02 ? 0 : dy;
      } else { D.x = D.y = 0; }
      for (let i = 0; i < n; i++) {
        const a = 3 * i;
        const vx = (p[a] - q[a]) * 0.98, vy = (p[a + 1] - q[a + 1]) * 0.98, vz = (p[a + 2] - q[a + 2]) * 0.96;
        q[a] = p[a]; q[a + 1] = p[a + 1]; q[a + 2] = p[a + 2];
        p[a] += vx; p[a + 1] += vy; p[a + 2] += vz - g;
      }
      // the table's grip: it eases back home, and resists being slid, so it gathers instead
      const home = 0.02;
      const m = C.length / 4;
      for (let it = 0; it < ITERS; it++) {
        for (let c = 0; c < m; c++) {
          const a = 3 * C[4 * c], b = 3 * C[4 * c + 1];
          const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < 1e-6) continue;
          const f = ((d - C[4 * c + 2]) / d) * 0.5 * C[4 * c + 3];
          p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f;
          p[b] -= dx * f; p[b + 1] -= dy * f; p[b + 2] -= dz * f;
        }
        for (let i = 0; i < n; i++) {
          // fixed where it's held; elsewhere the table's grip draws it back across (not down:
          // that's gravity's job, so cloth pushed together has to rise into a crease)
          const a = 3 * i, w = Math.min(1, hold[i] + home);
          p[a] += (r[2 * i] - p[a]) * w; p[a + 1] += (r[2 * i + 1] - p[a + 1]) * w; p[a + 2] -= p[a + 2] * hold[i];
          if (p[a + 2] < 0) p[a + 2] = 0;
        }
        // the patch under the pointer goes where the carry takes it (most in the middle), lifting a little
        if (D.x || D.y) {
          const i0 = Math.round(P.x / SP), j0 = Math.round(P.y / SP), R = Math.ceil(BRUSH / SP);
          const lift = Math.min(LIFT, Math.hypot(D.x, D.y) * 0.35);
          for (let j = Math.max(0, j0 - R); j <= Math.min(ny - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(nx - 1, i0 + R); i++) {
            const k = j * nx + i, d = Math.hypot(r[2 * k] - P.x, r[2 * k + 1] - P.y);
            if (d >= BRUSH) continue;
            const w = (1 - hold[k]) * (1 - smooth01(d / BRUSH)), a = 3 * k, s2 = w * 0.6;
            p[a] += (r[2 * k] + D.x * w - p[a]) * s2; p[a + 1] += (r[2 * k + 1] + D.y * w - p[a + 1]) * s2;
            p[a + 2] += (lift * w - p[a + 2]) * s2;
          }
        }
      }
      // lying on the surface, it grips a little
      for (let i = 0; i < n; i++) {
        const a = 3 * i;
        if (p[a + 2] <= 0.05) { p[a] = q[a] + (p[a] - q[a]) * 0.86; p[a + 1] = q[a + 1] + (p[a + 1] - q[a + 1]) * 0.86; }
      }
    };

    const draw = () => {
      // between the last two steps, so it moves smoothly at any frame rate
      const f = Math.min(1, acc * HZ), cx = W / 2, cy = H / 2;
      const at = (k: number, c: number) => pp[3 * k + c] + (p[3 * k + c] - pp[3 * k + c]) * f;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, o = 8 * k;
        const l = j * nx + Math.max(0, i - 1), rr = j * nx + Math.min(nx - 1, i + 1);
        const u = Math.max(0, j - 1) * nx + i, d = Math.min(ny - 1, j + 1) * nx + i;
        const ax = at(rr, 0) - at(l, 0), ay = at(rr, 1) - at(l, 1), az = at(rr, 2) - at(l, 2);
        const bx = at(d, 0) - at(u, 0), by = at(d, 1) - at(u, 1), bz = at(d, 2) - at(u, 2);
        const x = at(k, 0), y = at(k, 1), z = at(k, 2), s = F / (F - z);
        V[o] = cx + (x - cx) * s; V[o + 1] = cy + (y - cy) * s;
        V[o + 2] = ay * bz - az * by; V[o + 3] = az * bx - ax * bz; V[o + 4] = ax * by - ay * bx;
        V[o + 5] = r[2 * k]; V[o + 6] = r[2 * k + 1];
        const sa = Math.hypot(ax, ay, az) / Math.max(1e-3, r[2 * rr] - r[2 * l]);
        const sb = Math.hypot(bx, by, bz) / Math.max(1e-3, r[2 * d + 1] - r[2 * u + 1]);
        V[o + 7] = Math.max(0, sa - 1) + Math.max(0, sb - 1);
      }
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uSize, W, H);
      gl.uniform1f(uLight, document.documentElement.dataset.theme === "light" ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    };

    // ------------------------------------------------------------ running
    let raf = 0, last = 0, visible = true;
    const settled = () => {
      if (D.x || D.y || (P.x === P.x && Math.hypot(P.x - Lg.x, P.y - Lg.y) > 0.02)) return false;
      for (let i = 0; i < n; i++) {
        const a = 3 * i;
        if (Math.abs(p[a] - r[2 * i]) > 0.05 || Math.abs(p[a + 1] - r[2 * i + 1]) > 0.05 || p[a + 2] > 0.05) return false;
      }
      return true;
    };
    const tick = (now: number) => {
      raf = 0;
      const h = 1 / HZ;
      // (a frame's time can be a hair before the kick that asked for it)
      acc = Math.min(4 * h, acc + Math.min(1 / 30, Math.max(0, now - last) / 1000)); last = now;
      while (acc >= h) { pp.set(p); step(h); acc -= h; }
      draw();
      if (settled()) {   // flat again: lay it exactly home and stop
        for (let i = 0; i < n; i++) { p[3 * i] = r[2 * i]; p[3 * i + 1] = r[2 * i + 1]; p[3 * i + 2] = 0; }
        q.set(p); pp.set(p); draw(); return;
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && visible && !reduce) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    build(); draw();
    const host = cv.parentElement!;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduce) return;
      const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      if (P.x !== P.x) { Lg.x = x; Lg.y = y; Lg.vx = Lg.vy = 0; }   // coming in: no jump from nowhere
      P.x = x; P.y = y;
      kick();
    };
    const leave = () => { P.x = P.y = NaN; kick(); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); });
    io.observe(cv);
    // the theme switched: draw it again in the new colours
    const mo = new MutationObserver(() => draw());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      ro.disconnect(); io.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", restored);
      gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteProgram(prog); gl.deleteShader(vsh); gl.deleteShader(fsh);
      // gone from the page for good (not just re-run): give its context back, so it doesn't count against the limit
      setTimeout(() => { if (!cv.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); });
    };
  }, [gen]);

  return <canvas key={gen} ref={canvas} aria-hidden="true" className={className} />;
}
