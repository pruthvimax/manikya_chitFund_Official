// Isometric "Near branches" scene geometry (shared by the app). Pure data, no React.
const S = 18, CX = 150, CY = 74, C = Math.cos(Math.PI / 6);
export const Pr = (x, y, z) => [(x - y) * C * S, (x + y) * 0.5 * S - z * S];
export const P = (x, y, z) => { const a = Pr(x, y, z); return [a[0] + CX, a[1] + CY]; };
const pts = (a) => a.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
const poly = (a, f, o, s) => ({ t: "poly", p: pts(a), f, o: o == null ? 1 : o, s: s || "" });
const EDGE = "rgba(0,0,0,0.18)";

export function box(fn, x, y, w, d, h, pal, z0) {
  z0 = z0 || 0; const z1 = z0 + h;
  return [
    poly([fn(x, y + d, z0), fn(x + w, y + d, z0), fn(x + w, y + d, z1), fn(x, y + d, z1)], pal.l, 1, EDGE),
    poly([fn(x + w, y, z0), fn(x + w, y + d, z0), fn(x + w, y + d, z1), fn(x + w, y, z1)], pal.r, 1, EDGE),
    poly([fn(x, y, z1), fn(x + w, y, z1), fn(x + w, y + d, z1), fn(x, y + d, z1)], pal.t, 1, EDGE),
  ];
}

const CREAM = { t: "#f7efd8", l: "#e6d8b2", r: "#cdbd93", win: "#4f7183", lit: "#ffe08a" };
const GLASS = { t: "#b4eaf2", l: "#3aa6b9", r: "#2b8397", win: "#8fdcea", lit: "#effcff" };
const BRICK = { t: "#efb08a", l: "#cc7550", r: "#a85a38", win: "#35505b", lit: "#ffd978" };
const GOLD = { t: "#fff3b0", l: "#e8c75a", r: "#b98a1c", win: "#7a4b00", lit: "#fff7cc" };
const ROOFBOX = { t: "#cfd8dc", l: "#9aa7ad", r: "#7d8b92" };

// windows on the face at y+d (left) and x+w (right)
function windows(x, y, w, d, h, pal, seed, gz, rows, colsL, colsR) {
  const o = [], mx = 0.1, rh = (h - gz - 0.15) / rows;
  for (let r = 0; r < rows; r++) {
    const z0 = gz + r * rh + rh * 0.2, z1 = z0 + rh * 0.6;
    const cw = (w - 2 * mx) / colsL;
    for (let c = 0; c < colsL; c++) {
      const x0 = x + mx + c * cw + cw * 0.18, x1 = x0 + cw * 0.64, lit = (r * 3 + c * 5 + seed) % 4 === 0;
      o.push(poly([P(x0, y + d, z0), P(x1, y + d, z0), P(x1, y + d, z1), P(x0, y + d, z1)], lit ? pal.lit : pal.win, lit ? 1 : 0.92));
    }
    const dw = (d - 2 * mx) / colsR;
    for (let c = 0; c < colsR; c++) {
      const y0 = y + mx + c * dw + dw * 0.18, y1 = y0 + dw * 0.64, lit = (r * 5 + c * 3 + seed) % 4 === 1;
      o.push(poly([P(x + w, y0, z0), P(x + w, y1, z0), P(x + w, y1, z1), P(x + w, y0, z1)], lit ? pal.lit : pal.win, lit ? 0.95 : 0.8));
    }
  }
  return o;
}

function building(b) {
  const x = b[0], y = b[1], w = b[2], d = b[3], h = b[4], pal = b[5], seed = b[6], door = b[7];
  const gz = h < 1.4 ? 0.34 : 0.5;
  let o = box(P, x, y, w, d, h, pal);
  o.push(poly([P(x + 0.1, y + 0.1, h), P(x + w - 0.1, y + 0.1, h), P(x + w - 0.1, y + d - 0.1, h), P(x + 0.1, y + d - 0.1, h)], "#000", 0.09));
  o = o.concat(box(P, x + w * 0.5, y + d * 0.2, w * 0.28, d * 0.3, 0.18, ROOFBOX, h));
  const rows = Math.max(1, Math.round((h - gz - 0.15) / 0.55));
  o = o.concat(windows(x, y, w, d, h, pal, seed, gz, rows, Math.max(2, Math.round(w / 0.45)), Math.max(2, Math.round(d / 0.45))));
  if (door) {
    const x0 = x + w * 0.4, x1 = x + w * 0.6;
    o.push(poly([P(x0, y + d, 0), P(x1, y + d, 0), P(x1, y + d, 0.3), P(x0, y + d, 0.3)], "#3b2a1a"));
    o.push(poly([P(x0 - 0.06, y + d, 0.36), P(x1 + 0.06, y + d, 0.36), P(x1 + 0.06, y + d + 0.14, 0.3), P(x0 - 0.06, y + d + 0.14, 0.3)], "#ef4444"));
  }
  return o;
}

function office() {
  let o = box(P, 6.9, 0.4, 1.3, 1.4, 3.2, GOLD);
  o = o.concat(windows(6.9, 0.4, 1.3, 1.4, 3.2, GOLD, 2, 0.62, 5, 3, 3));
  o = o.concat(box(P, 7.1, 0.6, 0.9, 1.0, 1.1, GOLD, 3.2));
  // upper windows (hand placed, z offset 3.2)
  for (let r = 0; r < 2; r++) {
    const z0 = 3.2 + 0.18 + r * 0.45, z1 = z0 + 0.28;
    for (let c = 0; c < 2; c++) {
      const x0 = 7.15 + c * 0.4;
      o.push(poly([P(x0, 1.6, z0), P(x0 + 0.28, 1.6, z0), P(x0 + 0.28, 1.6, z1), P(x0, 1.6, z1)], (r + c) % 2 ? GOLD.lit : GOLD.win, 0.9));
      const y0 = 0.68 + c * 0.45;
      o.push(poly([P(8.0, y0, z0), P(8.0, y0 + 0.28, z0), P(8.0, y0 + 0.28, z1), P(8.0, y0, z1)], GOLD.win, 0.8));
    }
  }
  // pyramid crown
  const ap = P(7.55, 1.1, 5.0);
  o.push({ t: "poly", p: pts([P(7.1, 1.6, 4.3), P(8.0, 1.6, 4.3), ap]), f: "#fff3b0", o: 1, s: EDGE });
  o.push({ t: "poly", p: pts([P(8.0, 0.6, 4.3), P(8.0, 1.6, 4.3), ap]), f: "#d9ad32", o: 1, s: EDGE });
  // flag
  const fb = P(7.55, 1.1, 5.0), ft = P(7.55, 1.1, 5.9);
  o.push({ t: "line", d: "M" + fb[0] + " " + fb[1] + " L" + ft[0] + " " + ft[1], s: "#e5e7eb", w: 1.3 });
  o.push(poly([ft, [ft[0] + 9, ft[1] + 2.5], [ft[0], ft[1] + 5.5]], "#c64900"));
  // entrance
  o.push(poly([P(7.3, 1.8, 0), P(7.8, 1.8, 0), P(7.8, 1.8, 0.5), P(7.3, 1.8, 0.5)], "#27363d"));
  o.push(poly([P(7.2, 1.8, 0.56), P(7.9, 1.8, 0.56), P(7.9, 2.0, 0.5), P(7.2, 2.0, 0.5)], "#c64900"));
  return o;
}

function tree(x, y) {
  const g = P(x, y, 0), t = P(x, y, 0.5), c = P(x, y, 0.85);
  return [
    { t: "ell", cx: g[0], cy: g[1], rx: 6, ry: 2.6, f: "#000", o: 0.3 },
    { t: "line", d: "M" + g[0] + " " + g[1] + " L" + t[0] + " " + t[1], s: "#6b4423", w: 2.6 },
    { t: "circ", cx: c[0], cy: c[1], r: 6.8, f: "#2f9e5b", o: 1 },
    { t: "circ", cx: c[0] - 1.8, cy: c[1] - 2, r: 3.6, f: "#5eea8c", o: 0.85 },
  ];
}
function lamp(x, y) {
  const g = P(x, y, 0), t = P(x, y, 1.3);
  return [
    { t: "line", d: "M" + g[0] + " " + g[1] + " L" + t[0] + " " + t[1], s: "#cbd5e1", w: 1.4 },
    { t: "circ", cx: t[0], cy: t[1], r: 5.5, f: "#fde68a", o: 0.3 },
    { t: "circ", cx: t[0], cy: t[1], r: 2, f: "#fff3b0", o: 1 },
  ];
}

export function buildScene() {
  let o = [];
  const flat = (a, f, op, s) => o.push(poly(a.map((q) => P(q[0], q[1], 0)), f, op, s));
  flat([[-0.5, -0.5], [8.5, -0.5], [8.5, 8.5], [-0.5, 8.5]], "#0f3d2c", 1, "rgba(43,176,122,0.5)");
  flat([[-0.5, 3.3], [8.5, 3.3], [8.5, 4.7], [-0.5, 4.7]], "#9aa8a3", 1);
  flat([[5.3, -0.5], [6.7, -0.5], [6.7, 3.3], [5.3, 3.3]], "#9aa8a3", 1);
  flat([[-0.5, 3.6], [8.5, 3.6], [8.5, 4.4], [-0.5, 4.4]], "#26343a", 1);
  flat([[5.6, -0.5], [6.4, -0.5], [6.4, 3.6], [5.6, 3.6]], "#26343a", 1);
  flat([[6.4, 1.35], [6.95, 1.35], [6.95, 1.95], [6.4, 1.95]], "#d9cfa8", 1);
  for (let i = 0; i < 6; i++) flat([[4.9, 3.65 + i * 0.14], [5.3, 3.65 + i * 0.14], [5.3, 3.72 + i * 0.14], [4.9, 3.72 + i * 0.14]], "#f1f5f9", 0.85);
  const a = P(-0.4, 4, 0), b = P(8.4, 4, 0);
  o.push({ t: "line", d: "M" + a[0] + " " + a[1] + " L" + b[0] + " " + b[1], s: "#fde68a", w: 1.2, dash: "5 5", o: 0.7 });
  const list = [
    [0.3, 0.4, 1.6, 1.8, 2.2, CREAM, 0, false], [2.4, 0.5, 1.4, 1.5, 3.2, GLASS, 1, false], [4.0, 0.4, 1.2, 1.6, 1.5, BRICK, 2, false],
    [0.4, 5.5, 1.5, 1.6, 1.0, BRICK, 3, true], [2.4, 5.7, 1.5, 1.5, 1.3, CREAM, 0, true], [4.4, 5.5, 1.4, 1.7, 0.9, GLASS, 2, true], [6.4, 5.8, 1.5, 1.5, 1.1, CREAM, 1, true],
  ].map((q) => ({ k: q[0] + q[2] / 2 + q[1] + q[3] / 2, g: building(q) }));
  list.push({ k: 8.65, g: office() });
  [[1.2, 4.55], [3.2, 4.55], [4.7, 4.55], [7.7, 4.55], [1.6, 3.45], [3.6, 3.45]].forEach((q) => list.push({ k: q[0] + q[1], g: tree(q[0], q[1]) }));
  [[6.62, 2.9], [5.38, 2.9]].forEach((q) => list.push({ k: q[0] + q[1], g: lamp(q[0], q[1]) }));
  list.sort((p, q) => p.k - q.k).forEach((e) => { o = o.concat(e.g); });
  return o;
}

export const A = P(0.2, 4, 0), B = P(6, 4, 0), D = P(6, 1.6, 0), ROOF = P(7.55, 1.1, 5.0);

const RED = { t: "#ff6b6b", l: "#e11d48", r: "#be123c" }, CAB = { t: "#ffb4b4", l: "#c81e4a", r: "#a3173b" };
const GL = "#bfe9ff";
export function buildCar(orient) {
  const X = orient === "x", W = X ? 0.8 : 0.42, Dd = X ? 0.42 : 0.8, x = -W / 2, y = -Dd / 2;
  let o = [{ t: "ell", cx: 0, cy: 1.2, rx: 12, ry: 5, f: "#000", o: 0.35 }];
  o = o.concat(box(Pr, x, y, W, Dd, 0.2, RED, 0.06));
  const cx0 = X ? x + 0.14 : x + 0.04, cw = X ? 0.46 : W - 0.08, cy0 = X ? y + 0.04 : y + 0.14, cd = X ? Dd - 0.08 : 0.46;
  o = o.concat(box(Pr, cx0, cy0, cw, cd, 0.2, CAB, 0.26));
  const z0 = 0.3, z1 = 0.43, yy = cy0 + cd, xx = cx0 + cw;
  const q = (a, f) => o.push(poly(a, f));
  if (X) {
    q([Pr(cx0 + 0.04, yy, z0), Pr(cx0 + 0.2, yy, z0), Pr(cx0 + 0.2, yy, z1), Pr(cx0 + 0.04, yy, z1)], GL);
    q([Pr(cx0 + 0.26, yy, z0), Pr(cx0 + 0.42, yy, z0), Pr(cx0 + 0.42, yy, z1), Pr(cx0 + 0.26, yy, z1)], GL);
    q([Pr(xx, cy0 + 0.05, z0), Pr(xx, yy - 0.05, z0), Pr(xx, yy - 0.05, z1), Pr(xx, cy0 + 0.05, z1)], "#9fd8f5");
    [x + 0.2, x + 0.6].forEach((wx) => { const c = Pr(wx, y + Dd, 0.07); o.push({ t: "circ", cx: c[0], cy: c[1], r: 2.5, f: "#111827", o: 1 }); o.push({ t: "circ", cx: c[0], cy: c[1], r: 1, f: "#9ca3af", o: 1 }); });
    [y + 0.08, y + Dd - 0.08].forEach((hy) => { const c = Pr(x + W, hy, 0.15); o.push({ t: "circ", cx: c[0], cy: c[1], r: 1.4, f: "#fff7cc", o: 1 }); });
  } else {
    q([Pr(cx0 + 0.05, yy, z0), Pr(cx0 + cw - 0.05, yy, z0), Pr(cx0 + cw - 0.05, yy, z1), Pr(cx0 + 0.05, yy, z1)], GL);
    q([Pr(xx, cy0 + 0.04, z0), Pr(xx, cy0 + 0.2, z0), Pr(xx, cy0 + 0.2, z1), Pr(xx, cy0 + 0.04, z1)], GL);
    q([Pr(xx, cy0 + 0.26, z0), Pr(xx, cy0 + 0.42, z0), Pr(xx, cy0 + 0.42, z1), Pr(xx, cy0 + 0.26, z1)], GL);
    [y + 0.22, y + 0.58].forEach((wy) => { const c = Pr(x + W, wy, 0.07); o.push({ t: "circ", cx: c[0], cy: c[1], r: 2.5, f: "#111827", o: 1 }); o.push({ t: "circ", cx: c[0], cy: c[1], r: 1, f: "#9ca3af", o: 1 }); });
    [x + 0.08, x + W - 0.08].forEach((tx) => { const c = Pr(tx, y + Dd, 0.15); o.push({ t: "circ", cx: c[0], cy: c[1], r: 1.4, f: "#ff3b3b", o: 1 }); });
  }
  return o;
}
