/*
 * iso-room-engine.js — an isometric room in hairlines, with furniture you can
 * move. The room is cut open toward you: two back walls (a door and a window)
 * on a floor slab, the furniture as solid shapes in
 * the page colour with one-pixel outlines, only the edges you'd see.
 *
 * Drag a piece to move it: it lifts off the floor, a dotted shadow stays under
 * it, the floor grid fades in, and it slides along walls and other pieces
 * rather than through them. Let go and it settles onto the grid. Double-click
 * it, press R, or use the turn handle over a selected piece to turn it a
 * quarter (Shift: an eighth). Arrow keys move the focused piece. While you
 * carry a piece it leans a little into the move, and lines up with the edges
 * and centres of the others (and the room's middle).
 *
 * Everything you see follows springs, so a piece always eases to where it's
 * going and can be caught mid-way.
 *
 * Units are metres. x runs along the right-hand back wall, y along the
 * left-hand one; the corner where they meet is (0, 0), at the top.
 */

const NS = "http://www.w3.org/2000/svg";
const C = Math.cos(Math.PI / 6), S = 0.5, K = 100; // isometric axes; px per metre in the drawing
const LIFT = 0.12;                                 // how high a piece rises while it's carried, m

const box = (x0, y0, x1, y1, z0, z1) => ({ t: "box", x0, y0, x1, y1, z0, z1 });
const cyl = (cx, cy, r0, z0, z1, r1 = r0) => ({ t: "cyl", cx, cy, r0, r1, z0, z1, x0: cx - Math.max(r0, r1), x1: cx + Math.max(r0, r1), y0: cy - Math.max(r0, r1), y1: cy + Math.max(r0, r1) });
const ball = (cx, cy, cz, r) => ({ t: "ball", cx, cy, cz, r, x0: cx - r, x1: cx + r, y0: cy - r, y1: cy + r, z0: cz - r, z1: cz + r });
const plane = (x0, y0, x1, y1, z) => ({ t: "plane", x0, y0, x1, y1, z0: z, z1: z });
/** A box rounded in plan (r: the corner radius), like a cushion. */
const rbox = (x0, y0, x1, y1, z0, z1, r) => ({ t: "rbox", x0, y0, x1, y1, z0, z1, r });
/** The outline of a rounded rectangle, the same way round as a box's corners. */
function rrect(x0, y0, x1, y1, r, seg = 5) {
  r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
  const out = [], arc = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * (Math.PI / 2); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(x1 - r, y0 + r, -Math.PI / 2); arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, Math.PI / 2); arc(x0 + r, y0 + r, Math.PI);
  return out;
}
/** Four square legs or feet, s wide, at (±x, ±y), from the floor up to h. */
const feet = (x, y, s, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => box(i * x - s / 2, j * y - s / 2, i * x + s / 2, j * y + s / 2, 0, h));

/**
 * The furniture: each piece's footprint (w along its own x, d along its own y,
 * its back on the -y side) and the simple solids it's made of, in metres from
 * its centre.
 */
export const CATALOG = {
  sofa: {
    label: "Sofa", w: 2.1, d: 0.9,
    parts: [
      ...feet(0.98, 0.38, 0.05, 0.07),
      rbox(-1.05, -0.45, -0.87, 0.45, 0.07, 0.6, 0.07), rbox(0.87, -0.45, 1.05, 0.45, 0.07, 0.6, 0.07),
      rbox(-0.87, -0.45, 0.87, -0.26, 0.07, 0.78, 0.06), rbox(-0.87, -0.26, 0.87, 0.45, 0.07, 0.35, 0.03),
      rbox(-0.86, -0.26, -0.006, 0.44, 0.35, 0.47, 0.07), rbox(0.006, -0.26, 0.86, 0.44, 0.35, 0.47, 0.07),
      rbox(-0.85, -0.26, -0.01, -0.1, 0.47, 0.73, 0.06), rbox(0.01, -0.26, 0.85, -0.1, 0.47, 0.73, 0.06),
    ],
  },
  armchair: {
    label: "Armchair", w: 0.85, d: 0.85,
    parts: [
      ...feet(0.36, 0.36, 0.05, 0.07),
      rbox(-0.425, -0.425, -0.28, 0.425, 0.07, 0.58, 0.06), rbox(0.28, -0.425, 0.425, 0.425, 0.07, 0.58, 0.06),
      rbox(-0.28, -0.425, 0.28, -0.25, 0.07, 0.76, 0.05), rbox(-0.28, -0.25, 0.28, 0.425, 0.07, 0.35, 0.03),
      rbox(-0.275, -0.25, 0.275, 0.41, 0.35, 0.46, 0.07), rbox(-0.27, -0.25, 0.27, -0.1, 0.46, 0.7, 0.06),
    ],
  },
  "coffee-table": {
    label: "Coffee table", w: 1.1, d: 0.6,
    parts: [...feet(0.5, 0.23, 0.035, 0.36), box(-0.55, -0.3, 0.55, 0.3, 0.36, 0.4)],
  },
  "side-table": {
    label: "Side table", w: 0.52, d: 0.52,
    parts: [cyl(0, 0, 0.17, 0, 0.015), cyl(0, 0, 0.018, 0.015, 0.5), cyl(0, 0, 0.26, 0.5, 0.53)],
  },
  lamp: {
    label: "Floor lamp", w: 0.44, d: 0.44,
    parts: [cyl(0, 0, 0.14, 0, 0.025), cyl(0, 0, 0.01, 0.025, 1.14), cyl(0, 0, 0.22, 1.12, 1.42, 0.15)],
  },
  plant: {
    label: "Plant", w: 0.5, d: 0.5,
    parts: [cyl(0, 0, 0.13, 0, 0.36, 0.17), cyl(0, 0, 0.01, 0.36, 0.5), ball(0, 0, 0.72, 0.23)],
  },
  sideboard: {
    label: "Sideboard", w: 1.4, d: 0.4,
    parts: [
      ...feet(0.64, 0.15, 0.03, 0.15),
      box(-0.7, -0.2, -0.235, 0.2, 0.15, 0.69), box(-0.235, -0.2, 0.235, 0.2, 0.15, 0.69), box(0.235, -0.2, 0.7, 0.2, 0.15, 0.69),
      box(-0.71, -0.21, 0.71, 0.21, 0.69, 0.72),
    ],
  },
  rug: {
    label: "Rug", w: 2.6, d: 1.8, flat: true,
    parts: [plane(-1.3, -0.9, 1.3, 0.9, 0.004)],
  },
};

/** A living room, 5 × 4 m. */
export const DEFAULT_ITEMS = [
  { kind: "rug", x: 2.3, y: 1.55 },
  { kind: "sofa", x: 2.3, y: 0.5 },
  { kind: "coffee-table", x: 2.3, y: 1.65 },
  { kind: "armchair", x: 4.25, y: 1.75, rotation: 90 },
  { kind: "lamp", x: 3.6, y: 1.05 },
  { kind: "side-table", x: 0.86, y: 0.5 },
  { kind: "plant", x: 0.35, y: 0.35 },
  { kind: "sideboard", x: 0.25, y: 3.0, rotation: -90 },
];

const proj = (x, y, z) => [(x - y) * C * K, (x + y) * S * K - z * K];
const pts = list => list.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
const el = (name, attrs = {}) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

/** A spring for one number: it eases toward `to`, and can be caught at any point. */
class Spring {
  constructor(x) { this.x = x; this.v = 0; }
  step(to, w, z, dt) {
    const n = 2, h = dt / n;
    for (let i = 0; i < n; i++) { this.v += (w * w * (to - this.x) - 2 * z * w * this.v) * h; this.x += this.v * h; }
    return Math.abs(to - this.x) > 1e-4 || Math.abs(this.v) > 1e-3;
  }
  set(x) { this.x = x; this.v = 0; }
}

/**
 * Which of two boxes (in a plane where the eye looks along v) is drawn first:
 * -1 a, 1 b, 0 can't tell from their footprints. Footprints that overlap stack:
 * the lower one first.
 */
function order(a, b, vx, vy, e = 1e-6) {
  let vote = 0;
  const cast = (sideOfA, vd) => { if (Math.abs(vd) < 1e-6) return; const r = sideOfA * Math.sign(vd); vote = vote === 0 ? r : vote === r ? r : 2; };
  if (a.x1 <= b.x0 + e) cast(-1, vx);       // a on b's -x side: the eye looks +x, so a is further
  else if (b.x1 <= a.x0 + e) cast(1, vx);
  if (a.y1 <= b.y0 + e) cast(-1, vy);
  else if (b.y1 <= a.y0 + e) cast(1, vy);
  if (vote === -1 || vote === 1) return vote;
  const sepX = a.x1 <= b.x0 + e || b.x1 <= a.x0 + e, sepY = a.y1 <= b.y0 + e || b.y1 <= a.y0 + e;
  if (!sepX && !sepY && Math.abs(a.z0 - b.z0) > 1e-6) return a.z0 < b.z0 ? -1 : 1;
  return 0;
}

/** Sort for painting: far to near, using `order` where it can tell and depth along v where it can't. */
function paintSort(list, vx, vy) {
  const n = list.length, depth = i => ((list[i].x0 + list[i].x1) * vx + (list[i].y0 + list[i].y1) * vy) / 2 + list[i].z0 * 1e-3;
  const after = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const o = order(list[i], list[j], vx, vy);
    if (o === -1) { after[i].push(j); indeg[j]++; } else if (o === 1) { after[j].push(i); indeg[i]++; }
  }
  const out = [], done = new Array(n).fill(false);
  for (let k = 0; k < n; k++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || depth(i) < depth(best))) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || depth(i) < depth(best))) best = i; // a cycle: nearest-last
    done[best] = true; out.push(list[best]);
    for (const j of after[best]) indeg[j]--;
  }
  return out;
}

export class IsoRoom {
  /**
   * @param {HTMLElement} root  the .iso element; the drawing goes inside it
   * @param {{ width?: number, depth?: number, wallHeight?: number, items?: Array<{ id?: string, kind: string, x: number, y: number, rotation?: number, label?: string }>, snap?: number, onChange?: (items: Array<{ id: string, kind: string, x: number, y: number, rotation: number }>) => void }} [options]
   *   width, depth: the room inside the walls, m (default 5 × 4) · wallHeight: how tall the two back walls are, m (default 1.5) ·
   *   items: the furniture (kinds: sofa, armchair, coffee-table, side-table, lamp, plant, sideboard, rug) ·
   *   snap: the grid a piece settles onto when let go, m (default 0.1; 0 for none) · onChange: after each move or turn
   */
  constructor(root, options = {}) {
    this.root = root;
    this.reduce = matchMedia("(prefers-reduced-motion: reduce)");
    this.opts = { width: 5, depth: 4, wallHeight: 1.5, snap: 0.1, items: DEFAULT_ITEMS, onChange: null, ...options };
    this.svg = el("svg", { class: "iso-svg", role: "group", "aria-label": "Room" });
    const defs = el("defs");
    const pat = el("pattern", { id: (this.pid = "iso-dots-" + Math.random().toString(36).slice(2, 8)), width: 4, height: 4, patternUnits: "userSpaceOnUse" });
    pat.append(el("rect", { x: 0, y: 0, width: 1.6, height: 1.6, class: "iso-dot" }), el("rect", { x: 2, y: 2, width: 1.6, height: 1.6, class: "iso-dot" }));
    defs.append(pat);
    this.gBack = el("g", { class: "iso-walls" });
    this.gGrid = el("g", { class: "iso-grid" });
    this.gFlat = el("g");
    this.gItems = el("g");
    this.gTags = el("g", { class: "iso-tags", "aria-hidden": "true" });
    this.svg.append(defs, this.gBack, this.gGrid, this.gFlat, this.gItems, this.gTags);
    root.append(this.svg);

    this.items = [];
    this.raf = 0;
    this.last = 0;
    this.drag = null;
    this.hover = null;
    this.selected = null;
    this.grid = new Spring(0);
    this.#build();
    this.#listen();
    this.#frame(performance.now(), true);
  }

  /** Change the room or the furniture. */
  set(options) {
    const rebuild = ["width", "depth", "wallHeight", "items"].some(k => k in options && options[k] !== this.opts[k]);
    Object.assign(this.opts, options);
    if (rebuild) { this.#build(); this.#frame(performance.now(), true); }
  }

  /** Where everything is now (positions in m from the back corner, turns in degrees). */
  layout() {
    return this.items.map(it => ({ id: it.id, kind: it.kind, x: +it.tx.toFixed(3), y: +it.ty.toFixed(3), rotation: ((it.tr % 360) + 360) % 360 }));
  }

  destroy() { cancelAnimationFrame(this.raf); this.svg.remove(); }

  // ------------------------------------------------------------ build

  #build() {
    const { width: W, depth: D, wallHeight: H } = this.opts, T = 0.12;
    this.W = W; this.D = D;
    // fit the drawing: the walls, and room above them for a tall lamp
    const corners = [];
    for (const x of [-T, W]) for (const y of [-T, D]) for (const z of [-0.16, Math.max(H, 1.6)]) corners.push(proj(x, y, z));
    const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]), pad = 24;
    const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad, vw = Math.max(...xs) - minX + pad, vh = Math.max(...ys) - minY + pad;
    this.svg.setAttribute("viewBox", `${minX.toFixed(1)} ${minY.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);

    // the room, cut open toward you: two back walls on a floor slab, only the
    // edges you'd see, one even line. A door through the right-hand wall, a
    // window through the left one
    this.gBack.replaceChildren();
    this.svg.querySelectorAll("defs clipPath").forEach(c => c.remove());
    const P = a => proj(...a), F = 0.16;
    const line = (a, b) => { const p = P(a), q = P(b); this.gBack.append(el("line", { x1: p[0].toFixed(2), y1: p[1].toFixed(2), x2: q[0].toFixed(2), y2: q[1].toFixed(2) })); };
    const path = list => { for (let i = 0; i < list.length - 1; i++) line(list[i], list[i + 1]); };
    const face = (cls, list) => this.gBack.append(el("polygon", { class: cls, points: pts(list.map(P)) }));
    // the slab: its two front faces
    path([[W, -T, 0], [W, D, 0], [-T, D, 0]]);
    path([[W, -T, -F], [W, D, -F], [-T, D, -F]]);
    for (const [x, y] of [[W, -T], [W, D], [-T, D]]) line([x, y, 0], [x, y, -F]);
    // the walls: their cut tops, inner edges, the back corner and the two open ends
    face("iso-cap", [[-T, -T, H], [W, -T, H], [W, 0, H], [0, 0, H], [0, D, H], [-T, D, H]]);
    path([[W, -T, H], [-T, -T, H], [-T, D, H]]);
    path([[W, 0, H], [0, 0, H], [0, D, H]]);
    line([W, -T, H], [W, 0, H]); line([-T, D, H], [0, D, H]);
    for (const [x, y] of [[W, -T], [W, 0], [-T, D], [0, D], [0, 0]]) line([x, y, 0], [x, y, H]);
    // an opening through a wall: its edge on the room side, and (seen through
    // it, clipped to it) the far edge of the wall and the reveal between
    const opening = (inner, outer, open) => {
      const id = `${this.pid}-o${this.gBack.childElementCount}`;
      const cp = el("clipPath", { id }); cp.append(el("polygon", { points: pts(inner.map(P)) }));
      this.svg.querySelector("defs").append(cp);
      const seen = el("g", { "clip-path": `url(#${id})` }), save = this.gBack;
      this.gBack.append(seen); this.gBack = seen;
      path([...outer, outer[0]]);
      for (let i = 0; i < 4; i++) line(inner[i], outer[i]);
      this.gBack = save;
      path(open ? inner : [...inner, inner[0]]);
      return seen;
    };
    // the door, in the right-hand wall
    const dw = Math.min(0.85, W * 0.18), dx1 = W - Math.min(0.7, W * 0.14), dx0 = dx1 - dw, dz = Math.min(H * 0.8, 1.1);
    if (W > 2.5 && H > 0.9) {
      path([[0, 0, 0], [dx0, 0, 0]]); path([[dx1, 0, 0], [W, 0, 0]]);
      opening([[dx0, 0, 0], [dx0, 0, dz], [dx1, 0, dz], [dx1, 0, 0]], [[dx0, -T, 0], [dx0, -T, dz], [dx1, -T, dz], [dx1, -T, 0]], true);
    } else path([[W, 0, 0], [0, 0, 0]]);
    line([0, 0, 0], [0, D, 0]);
    // the window, in the left-hand wall, with a bar down the middle of its glass
    if (D > 2.4 && H > 0.9) {
      const y0 = Math.min(0.9, D * 0.22), y1 = y0 + Math.min(1.15, D * 0.3), z0 = Math.min(0.4, H * 0.3), z1 = H * 0.82, ym = (y0 + y1) / 2;
      const seen = opening([[0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]], [[-T, y0, z0], [-T, y1, z0], [-T, y1, z1], [-T, y0, z1]], false);
      const save = this.gBack; this.gBack = seen; line([-T / 2, ym, z0], [-T / 2, ym, z1]); this.gBack = save;
    }

    // the floor grid, shown while a piece is carried
    this.gGrid.replaceChildren();
    const step = 0.5;
    for (let x = step; x < W - 1e-6; x += step) for (let y = step; y < D - 1e-6; y += step) {
      const p = proj(x, y, 0);
      this.gGrid.append(el("circle", { cx: p[0].toFixed(2), cy: p[1].toFixed(2), r: 1.1 }));
    }

    // the furniture
    this.gFlat.replaceChildren(); this.gItems.replaceChildren(); this.gTags.replaceChildren();
    this.items = this.opts.items.map((spec, i) => {
      const cat = CATALOG[spec.kind];
      if (!cat) throw new Error(`IsoRoom: no piece called "${spec.kind}"`);
      const r = spec.rotation ?? 0;
      const it = {
        id: spec.id ?? `${spec.kind}-${i}`, kind: spec.kind, cat, label: spec.label ?? cat.label,
        tx: spec.x, ty: spec.y, tr: r,
        x: new Spring(spec.x), y: new Spring(spec.y), r: new Spring(r), z: new Spring(0), tag: new Spring(0), turnA: new Spring(0), lx: new Spring(0), ly: new Spring(0),
      };
      it.g = el("g", { class: "iso-item", tabindex: 0, role: "button", "data-id": it.id, "aria-label": `${it.label}. Drag to move, double-click or press R to turn.` });
      it.tagEl = el("g", { class: "iso-tag" });
      const txt = el("text", { "text-anchor": "middle", y: 4 });
      const dim = el("tspan", { class: "iso-tag__dim" });
      txt.textContent = it.label;
      dim.textContent = `  ${Math.round(cat.w * 100)}×${Math.round(cat.d * 100)}`;
      txt.append(dim);
      it.tagBg = el("rect", { height: 18, y: -9, rx: 5 });
      // the turn handle, beside the tag on a selected piece
      it.turnEl = el("g", { class: "iso-turn", "data-id": it.id, role: "button", "aria-label": `Turn the ${it.label.toLowerCase()}` });
      it.turnEl.innerHTML = '<circle r="10"/><path d="M3.6 -2.6A4.6 4.6 0 1 0 4.4 1.6"/><path d="M3.9 -5.4L3.6 -2.6L0.9 -3.3"/>';
      it.tagEl.append(it.tagBg, txt, it.turnEl);
      it.tagTxt = txt;
      (cat.flat ? this.gFlat : this.gItems).append(it.g);
      this.gTags.append(it.tagEl);
      return it;
    });
    // pieces placed overlapping, or outside the walls, are nudged to the nearest free spot
    for (const it of this.items) { const p = this.#free(it, it.tx, it.ty, it.tr); it.tx = p[0]; it.ty = p[1]; it.x.set(p[0]); it.y.set(p[1]); }
  }

  // ------------------------------------------------------------ placing

  /** Half the footprint along x and y at a turn (in degrees). */
  #half(it, rot) {
    const a = (rot * Math.PI) / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), { w, d } = it.cat;
    return [(c * w + s * d) / 2, (s * w + c * d) / 2];
  }

  #inside(it, x, y, rot) {
    const [hx, hy] = this.#half(it, rot);
    return [Math.min(Math.max(x, hx), this.W - hx), Math.min(Math.max(y, hy), this.D - hy)];
  }

  #hits(it, x, y, rot) {
    if (it.cat.flat) return null;
    const [hx, hy] = this.#half(it, rot);
    for (const o of this.items) {
      if (o === it || o.cat.flat) continue;
      const [ox, oy] = this.#half(o, o.tr);
      if (Math.abs(x - o.tx) < hx + ox - 1e-6 && Math.abs(y - o.ty) < hy + oy - 1e-6) return o;
    }
    return null;
  }

  /** Move from (x, y) toward (gx, gy), sliding along walls and other pieces instead of passing through. */
  #slide(it, x, y, gx, gy) {
    const rot = it.tr, [hx, hy] = this.#half(it, rot);
    [gx, gy] = this.#inside(it, gx, gy, rot);
    if (it.cat.flat) return [gx, gy];
    let nx = gx;
    for (const o of this.items) {
      if (o === it || o.cat.flat) continue;
      const [ox, oy] = this.#half(o, o.tr);
      if (Math.abs(y - o.ty) >= hy + oy - 1e-6) continue;
      if (x <= o.tx && nx > o.tx - ox - hx) nx = Math.max(x, o.tx - ox - hx);
      if (x > o.tx && nx < o.tx + ox + hx) nx = Math.min(x, o.tx + ox + hx);
    }
    let ny = gy;
    for (const o of this.items) {
      if (o === it || o.cat.flat) continue;
      const [ox, oy] = this.#half(o, o.tr);
      if (Math.abs(nx - o.tx) >= hx + ox - 1e-6) continue;
      if (y <= o.ty && ny > o.ty - oy - hy) ny = Math.max(y, o.ty - oy - hy);
      if (y > o.ty && ny < o.ty + oy + hy) ny = Math.min(y, o.ty + oy + hy);
    }
    return [nx, ny];
  }

  /** The nearest spot to (x, y) where the piece fits, at a turn. */
  #free(it, x, y, rot) {
    [x, y] = this.#inside(it, x, y, rot);
    if (!this.#hits(it, x, y, rot)) return [x, y];
    for (let r = 0.05; r < Math.max(this.W, this.D); r += 0.05) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2, [px, py] = this.#inside(it, x + Math.cos(a) * r, y + Math.sin(a) * r, rot);
        if (!this.#hits(it, px, py, rot)) return [px, py];
      }
    }
    return [x, y];
  }

  #snap(it, keepX = false, keepY = false) {
    const s = this.opts.snap;
    if (!s) return;
    const [x, y] = this.#inside(it, keepX ? it.tx : Math.round(it.tx / s) * s, keepY ? it.ty : Math.round(it.ty / s) * s, it.tr);
    if (!this.#hits(it, x, y, it.tr)) { it.tx = x; it.ty = y; }
  }

  #turn(it, step = 90) {
    const rot = it.tr + step;
    const [x, y] = this.#free(it, it.tx, it.ty, rot);
    if (Math.hypot(x - it.tx, y - it.ty) > 1.2) { it.r.v += 260; return this.#kick(); } // no room to turn: a shrug
    it.tr = rot; it.tx = x; it.ty = y;
    this.#changed();
    this.#kick();
  }

  /**
   * Line a carried piece up with another's edge or centre (or the middle of
   * the room) when it's close, if it fits there. Says which way it lined up.
   */
  #align(it) {
    const thr = 0.07, [hx, hy] = this.#half(it, it.tr), out = { x: false, y: false };
    const span = (o, ax) => { const [ox, oy] = this.#half(o, o.tr); return ax === "x" ? [o.tx - ox, o.tx, o.tx + ox] : [o.ty - oy, o.ty, o.ty + oy]; };
    for (const ax of ["x", "y"]) {
      const h = ax === "x" ? hx : hy, c = ax === "x" ? it.tx : it.ty, mine = [c - h, c, c + h];
      let best = null;
      const consider = (v, kinds, o) => { for (const k of kinds) { const d = v - mine[k]; if (Math.abs(d) < thr && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, o }; } };
      for (const o of this.items) {
        if (o === it || o.cat.flat !== it.cat.flat) continue;
        const [a, m, b] = span(o, ax);
        consider(a, [0, 2], o); consider(b, [0, 2], o); consider(m, [1], o);
      }
      consider((ax === "x" ? this.W : this.D) / 2, [1], null);
      if (!best) continue;
      const nx = ax === "x" ? it.tx + best.d : it.tx, ny = ax === "y" ? it.ty + best.d : it.ty, [ix, iy] = this.#inside(it, nx, ny, it.tr);
      if (Math.abs(ix - nx) > 1e-6 || Math.abs(iy - ny) > 1e-6 || this.#hits(it, nx, ny, it.tr)) continue;
      it.tx = nx; it.ty = ny; out[ax] = true;
    }
    return out;
  }

  #changed() { this.opts.onChange?.(this.layout()); }

  // ------------------------------------------------------------ input

  #listen() {
    const svg = this.svg;
    const itemOf = e => { const g = e.target.closest?.(".iso-item"); return g && this.items.find(i => i.g === g); };
    const toSvg = e => { const m = svg.getScreenCTM(); return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : new DOMPoint(); };
    const toFloor = (dx, dy) => { const a = dx / (C * K), b = dy / (S * K); return [(a + b) / 2, (b - a) / 2]; };

    svg.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      const handle = e.target.closest?.(".iso-turn");
      if (handle) {
        e.preventDefault();
        const t = this.items.find(i => i.id === handle.dataset.id);
        if (t) { this.#turn(t, e.shiftKey ? 45 : 90); t.g.focus({ preventScroll: true }); }
        return;
      }
      const it = itemOf(e);
      this.#select(it);
      if (!it) { if (this.svg.contains(document.activeElement)) document.activeElement.blur(); return; }
      e.preventDefault();
      it.g.focus({ preventScroll: true });
      const p = toSvg(e);
      this.drag = { it, id: e.pointerId, px: p.x, py: p.y, sx: it.tx, sy: it.ty, moved: false };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", e => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id) {
        const it = e.pointerType === "mouse" ? itemOf(e) : null;
        if (it !== this.hover) { this.hover = it; this.#kick(); }
        return;
      }
      const p = toSvg(e), [fx, fy] = toFloor(p.x - d.px, p.y - d.py);
      if (!d.moved && Math.hypot(p.x - d.px, p.y - d.py) < 3) return;
      if (!d.moved) { d.moved = true; this.root.dataset.dragging = ""; }
      const it = d.it, gx = d.sx + fx, gy = d.sy + fy;
      // where the pointer is, if the piece fits there; otherwise as far as it slides
      const [ix, iy] = this.#inside(it, gx, gy, it.tr);
      if (!this.#hits(it, ix, iy, it.tr)) { it.tx = ix; it.ty = iy; }
      else [it.tx, it.ty] = this.#slide(it, it.tx, it.ty, gx, gy);
      const al = this.#align(it);
      d.alignX = al.x; d.alignY = al.y;
      this.#kick();
    });
    const end = e => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      this.drag = null;
      delete this.root.dataset.dragging;
      if (d.moved) { this.#snap(d.it, d.alignX, d.alignY); this.#changed(); this.tap = null; }
      else {
        // a second tap on the same piece, quickly: turn it (dblclick doesn't reach the piece while the pointer is captured)
        const t = performance.now();
        if (this.tap && this.tap.it === d.it && t - this.tap.t < 380) { this.tap = null; this.#turn(d.it); }
        else this.tap = { it: d.it, t };
      }
      this.#kick();
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    svg.addEventListener("pointerleave", () => { if (this.hover) { this.hover = null; this.#kick(); } });
    svg.addEventListener("focusin", e => { const it = itemOf(e); if (it && it !== this.selected) this.#select(it); });
    svg.addEventListener("keydown", e => {
      const it = itemOf(e);
      if (!it) return;
      const step = e.shiftKey ? 0.5 : this.opts.snap || 0.1;
      // the arrows move along the screen: up goes to the back, left to the left
      const dir = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1] }[e.key];
      if (dir) {
        e.preventDefault();
        const len = Math.SQRT1_2 * step;
        [it.tx, it.ty] = this.#slide(it, it.tx, it.ty, it.tx + dir[0] * len, it.ty + dir[1] * len);
        this.#changed(); this.#kick();
      } else if (e.key === "r" || e.key === "R") { e.preventDefault(); this.#turn(it, e.shiftKey ? 45 : 90); }
      else if (e.key === "Escape") { this.#select(null); it.g.blur(); }
    });
  }

  #select(it) {
    if (this.selected === it) return;
    this.selected?.g.removeAttribute("data-selected");
    this.selected = it;
    it?.g.setAttribute("data-selected", "");
    this.#kick();
  }

  // ------------------------------------------------------------ drawing

  #kick() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.#tick); } }

  #tick = now => { this.raf = 0; this.#frame(now, false); };

  #frame(now, still) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000)); this.last = now;
    const instant = still || this.reduce.matches;
    let moving = false;
    const carried = this.drag?.moved ? this.drag.it : null;
    for (const it of this.items) {
      const held = it === carried;
      const shown = held || it === this.hover || it === this.selected;
      const turnable = it === this.selected && !held;
      if (instant) { it.x.set(it.tx); it.y.set(it.ty); it.r.set(it.tr); it.z.set(held ? LIFT : 0); it.tag.set(shown ? 1 : 0); it.turnA.set(turnable ? 1 : 0); it.lx.set(0); it.ly.set(0); continue; }
      // carried: close behind the pointer; let go: a soft settle onto the grid
      const w = held ? 34 : 20;
      moving = it.x.step(it.tx, w, 1, dt) | moving;
      moving = it.y.step(it.ty, w, 1, dt) | moving;
      moving = it.r.step(it.tr, 15, 0.68, dt) | moving;
      moving = it.z.step(held ? LIFT : 0, 22, held ? 0.8 : 0.62, dt) | moving;
      if (it.z.x < 0) { it.z.x = 0; it.z.v = -it.z.v * 0.25; }   // it lands, it doesn't sink
      moving = it.tag.step(shown ? 1 : 0, 26, 1, dt) | moving;
      moving = it.turnA.step(turnable ? 1 : 0, 26, 1, dt) | moving;
      // a lean into the move, from how fast it's going; it rocks back upright when it stops
      let lx = it.x.v * 0.03, ly = it.y.v * 0.03;
      const m = Math.hypot(lx, ly), cap = 0.1;
      if (m > cap) { lx *= cap / m; ly *= cap / m; }
      moving = it.lx.step(lx, 13, 0.5, dt) | moving;
      moving = it.ly.step(ly, 13, 0.5, dt) | moving;
    }
    if (instant) this.grid.set(carried ? 1 : 0); else moving = this.grid.step(carried ? 1 : 0, 18, 1, dt) | moving;
    this.gGrid.style.opacity = this.grid.x.toFixed(3);

    // paint order: far to near (the eye looks along +x +y)
    const boxes = [];
    for (const it of this.items) {
      const [hx, hy] = this.#half(it, it.r.x);
      it.box = { it, x0: it.x.x - hx, x1: it.x.x + hx, y0: it.y.x - hy, y1: it.y.x + hy, z0: 0 };
      this.#draw(it);
      if (!it.cat.flat) boxes.push(it.box);
    }
    const sorted = paintSort(boxes, 1, 1).map(b => b.it.g);
    const now_ = [...this.gItems.children];
    if (sorted.some((g, i) => now_[i] !== g)) {
      const focused = document.activeElement;
      for (const g of sorted) this.gItems.append(g);
      if (focused && this.gItems.contains(focused) && document.activeElement !== focused) focused.focus({ preventScroll: true });
    }
    if (moving) this.#kick();
  }

  /** One piece: its dotted shadow while it's off the floor, then its solids, far to near. */
  #draw(it) {
    const a = (it.r.x * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), X = it.x.x, Y = it.y.x, lift = it.z.x;
    const w2 = (lx, ly) => [X + lx * ca - ly * sa, Y + lx * sa + ly * ca];
    const LX = it.lx.x, LY = it.ly.x;
    const P = (lx, ly, z) => { const [x, y] = w2(lx, ly); return proj(x + LX * z, y + LY * z, z + lift); };
    const out = [];
    const lifted = Math.min(1, Math.max(0, lift / LIFT));
    if (lifted > 0.01 && !it.cat.flat) {
      const { w, d } = it.cat, f = [w2(-w / 2, -d / 2), w2(w / 2, -d / 2), w2(w / 2, d / 2), w2(-w / 2, d / 2)].map(([x, y]) => proj(x, y, 0));
      out.push(`<polygon class="iso-shadow" style="fill:url(#${this.pid});opacity:${lifted.toFixed(3)}" points="${pts(f)}"/>`);
    }
    // the eye's direction in the piece's own frame decides which part is in front
    const vx = ca + sa, vy = -sa + ca;
    for (const p of paintSort(it.cat.parts, vx, vy)) {
      if (p.t === "box" || p.t === "rbox") {
        const poly = p.t === "box" ? [[p.x0, p.y0], [p.x1, p.y0], [p.x1, p.y1], [p.x0, p.y1]] : rrect(p.x0, p.y0, p.x1, p.y1, p.r);
        const n = poly.length, vis = poly.map((A, i) => { const B = poly[(i + 1) % n]; return (B[1] - A[1]) * vx - (B[0] - A[0]) * vy > 1e-9; });
        // each run of sides that face the eye is one band: its outline is the silhouette.
        // Sharp corners inside it get their edge; round ones don't
        for (let s0 = 0; s0 < n; s0++) {
          if (!vis[s0] || vis[(s0 - 1 + n) % n]) continue;
          let e = s0; while (vis[(e + 1) % n] && (e + 1) % n !== s0) e++;
          const idx = []; for (let k = s0; k <= (e < s0 ? e + n : e) + 1; k++) idx.push(k % n);
          const bot = idx.map(k => P(poly[k][0], poly[k][1], p.z0)), top = idx.map(k => P(poly[k][0], poly[k][1], p.z1));
          out.push(`<polygon points="${pts([...bot, ...top.reverse()])}"/>`);
          for (let j = 1; j < idx.length - 1; j++) {
            const A = poly[idx[j - 1]], B = poly[idx[j]], Cc = poly[idx[j + 1]];
            const d1 = [B[0] - A[0], B[1] - A[1]], d2 = [Cc[0] - B[0], Cc[1] - B[1]];
            const turn = Math.abs(Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]));
            if (turn > 0.5) { const q0 = P(B[0], B[1], p.z0), q1 = P(B[0], B[1], p.z1); out.push(`<path class="iso-edge" d="M${q0[0].toFixed(2)},${q0[1].toFixed(2)}L${q1[0].toFixed(2)},${q1[1].toFixed(2)}"/>`); }
          }
        }
        out.push(`<polygon points="${pts(poly.map(q => P(q[0], q[1], p.z1)))}"/>`);
      } else if (p.t === "cyl") {
        const [cx, top] = P(p.cx, p.cy, p.z1), [bx, bot] = P(p.cx, p.cy, p.z0);
        const rx0 = p.r0 * C * Math.SQRT2 * K, ry0 = p.r0 * S * Math.SQRT2 * K, rx1 = p.r1 * C * Math.SQRT2 * K, ry1 = p.r1 * S * Math.SQRT2 * K;
        const f = n => n.toFixed(2);
        out.push(`<path d="M${f(cx - rx1)},${f(top)} L${f(bx - rx0)},${f(bot)} A${f(rx0)},${f(ry0)} 0 0 0 ${f(bx + rx0)},${f(bot)} L${f(cx + rx1)},${f(top)} A${f(rx1)},${f(ry1)} 0 0 1 ${f(cx - rx1)},${f(top)} Z"/>`);
        out.push(`<ellipse cx="${f(cx)}" cy="${f(top)}" rx="${f(rx1)}" ry="${f(ry1)}"/>`);
      } else if (p.t === "ball") {
        const [cx, cy] = P(p.cx, p.cy, p.cz);
        out.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(p.r * C * Math.SQRT2 * K).toFixed(2)}"/>`);
      } else if (p.t === "plane") {
        out.push(`<polygon class="iso-plane" points="${pts([[p.x0, p.y0], [p.x1, p.y0], [p.x1, p.y1], [p.x0, p.y1]].map(q => P(q[0], q[1], p.z0)))}"/>`);
      }
    }
    it.g.innerHTML = out.join("");

    // its name and size, over its highest point
    const top = Math.max(...it.cat.parts.map(p => p.z1));
    const [tx, ty] = proj(X + LX * top, Y + LY * top, top + lift);
    if (it.tag.x > 0.002) {
      if (!it.tagW) {
        it.tagW = it.tagTxt.getComputedTextLength();
        it.tagBg.setAttribute("x", (-it.tagW / 2 - 7).toFixed(1)); it.tagBg.setAttribute("width", (it.tagW + 14).toFixed(1));
        it.turnEl.setAttribute("transform", `translate(${(it.tagW / 2 + 7 + 16).toFixed(1)} 0)`);
      }
      it.tagEl.setAttribute("transform", `translate(${tx.toFixed(1)} ${(ty - 20 - 5 * it.tag.x).toFixed(1)})`);
    }
    it.tagEl.style.opacity = it.tag.x.toFixed(3);
    it.turnEl.style.opacity = (it.turnA.x / Math.max(it.tag.x, 1e-3)).toFixed(3);   // only on the selected piece
    it.turnEl.style.pointerEvents = it.turnA.x > 0.5 ? "auto" : "none";
  }
}
