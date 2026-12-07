// =====================================================================
//  Hoa văn trống đồng Ngọc Lũ – vẽ bằng Canvas 2D thành "bản đồ độ cao"
//  (trắng = phần đúc nổi, đen = nền). Đơn vị vẽ: centimet thật.
// =====================================================================
const { cos, sin, PI, round, floor } = Math;
const TAU = PI * 2;

export const FACE_R = 39.65; // bán kính mặt trống (Ø 79,3 cm)

// --------------------------- tiện ích vẽ ------------------------------
function path(ctx, pts, close = false) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
function L(ctx, pts, w) { if (w) ctx.lineWidth = w; path(ctx, pts); ctx.stroke(); }
function F(ctx, pts) { path(ctx, pts, true); ctx.fill(); }
function C(ctx, x, y, r, fill = true) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  fill ? ctx.fill() : ctx.stroke();
}
function El(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill();
}
const INK = '#fff', CUT = '#000';
function ink(ctx) { ctx.fillStyle = ctx.strokeStyle = INK; }
function cut(ctx) { ctx.fillStyle = ctx.strokeStyle = CUT; }

// Khắc các đường gạch chéo (màu nền) bên trong một hình đã tô
function hatch(ctx, x0, y0, x1, y1, step, slope = 0.6, w = 0.05) {
  cut(ctx); ctx.lineWidth = w; ctx.beginPath();
  for (let x = x0 - (y1 - y0) * Math.abs(slope); x < x1; x += step) {
    ctx.moveTo(x, y0); ctx.lineTo(x + (y1 - y0) * slope, y1);
  }
  ctx.stroke(); ink(ctx);
}

// =====================================================================
//  CÁC HÌNH NGƯỜI / VẬT  (toạ độ cục bộ: x = hướng đi tới, y = hướng lên)
// =====================================================================

// Người hoá trang lông chim (cao ≈ 4.7)
export function dancer(ctx, v = 'spear', seed = 0) {
  ink(ctx); ctx.lineWidth = 0.11;
  const st = (seed % 3) * 0.08;
  // chân (bước đi)
  L(ctx, [[0.06, 1.45], [0.38 + st, 0.78], [0.3 + st, 0.04]]);
  L(ctx, [[-0.06, 1.45], [-0.32, 0.75], [-0.5, 0.06]]);
  L(ctx, [[0.3 + st, 0.04], [0.55 + st, 0.04]], 0.09);
  L(ctx, [[-0.5, 0.06], [-0.28, 0.06]], 0.09);
  // váy lông chim xoè về phía sau
  ctx.lineWidth = 0.07;
  for (let i = 0; i < 6; i++) L(ctx, [[-0.08, 1.6], [-0.75 - i * 0.07, 1.0 + i * 0.17]]);
  // thân
  F(ctx, [[-0.22, 1.42], [0.2, 1.42], [0.17, 2.5], [-0.17, 2.5]]);
  cut(ctx); C(ctx, 0.0, 1.95, 0.07); ink(ctx);
  // đầu
  C(ctx, 0.06, 2.78, 0.25);
  cut(ctx); C(ctx, 0.15, 2.82, 0.055); ink(ctx);
  // mũ lông chim: chùm lông dài ngả ra sau
  ctx.lineWidth = 0.075;
  for (let i = 0; i < 9; i++) {
    const a = (100 + i * 10) * PI / 180, len = 1.75 - Math.abs(i - 4) * 0.08;
    L(ctx, [[0.0, 3.0], [cos(a) * len, 3.0 + sin(a) * len]]);
  }
  L(ctx, [[0.1, 3.0], [0.42, 3.75]], 0.08);
  // tay + vật cầm
  ctx.lineWidth = 0.1;
  if (v === 'spear') {
    L(ctx, [[0.12, 2.3], [0.55, 2.05], [0.72, 2.45]]);
    L(ctx, [[0.78, 0.35], [0.66, 4.1]], 0.08);
    F(ctx, [[0.6, 4.05], [0.8, 4.08], [0.64, 4.6]]);
    L(ctx, [[-0.12, 2.3], [-0.55, 2.0]]);
  } else if (v === 'axe') {
    L(ctx, [[0.12, 2.35], [0.5, 2.95], [0.62, 3.35]]);
    L(ctx, [[0.48, 3.0], [0.98, 3.6]], 0.08);
    F(ctx, [[0.88, 3.45], [1.25, 3.25], [1.2, 3.95]]);
    L(ctx, [[-0.12, 2.3], [-0.5, 1.95], [-0.45, 1.7]]);
  } else if (v === 'khen') {
    L(ctx, [[0.12, 2.35], [0.45, 2.55]]);
    L(ctx, [[0.3, 2.6], [0.9, 2.95], [1.1, 3.6], [1.0, 4.0]], 0.13);
    El(ctx, 0.55, 2.68, 0.2, 0.14, 0.4);
    L(ctx, [[-0.12, 2.3], [0.25, 2.2]]);
  } else if (v === 'shield') {
    L(ctx, [[0.12, 2.3], [0.55, 2.25]]);
    El(ctx, 0.7, 2.15, 0.28, 0.62, 0.05);
    cut(ctx); ctx.lineWidth = 0.04; L(ctx, [[0.7, 1.65], [0.7, 2.65]]); ink(ctx);
    ctx.lineWidth = 0.1;
    L(ctx, [[-0.12, 2.35], [-0.45, 2.85], [-0.4, 3.2]]);
    L(ctx, [[-0.5, 2.9], [-0.95, 3.5]], 0.08);
    F(ctx, [[-0.85, 3.35], [-1.2, 3.25], [-1.12, 3.85]]);
  } else { // múa
    L(ctx, [[0.12, 2.3], [0.6, 2.65], [0.8, 2.6]]);
    L(ctx, [[-0.12, 2.3], [-0.6, 2.05], [-0.8, 2.15]]);
  }
}

// Một người (tóc búi dài) – dùng cho cảnh giã gạo, đánh trống
function person(ctx, pose) {
  ink(ctx); ctx.lineWidth = 0.1;
  if (pose === 'sit') {
    L(ctx, [[-0.05, 0.9], [0.45, 0.85], [0.5, 0.1]]);
    L(ctx, [[0.1, 0.85], [0.6, 0.8], [0.65, 0.12]]);
    F(ctx, [[-0.2, 0.8], [0.2, 0.8], [0.15, 1.8], [-0.15, 1.8]]);
    C(ctx, 0.05, 2.05, 0.22);
    ctx.lineWidth = 0.07;
    for (let i = 0; i < 5; i++) L(ctx, [[0, 2.25], [-0.5 - i * 0.12, 2.6 + i * 0.12]]);
    return;
  }
  L(ctx, [[0.05, 1.4], [0.25, 0.7], [0.2, 0.04]]);
  L(ctx, [[-0.05, 1.4], [-0.25, 0.7], [-0.35, 0.04]]);
  F(ctx, [[-0.2, 1.35], [0.18, 1.35], [0.15, 2.4], [-0.15, 2.4]]);
  ctx.lineWidth = 0.07;
  for (let i = 0; i < 4; i++) L(ctx, [[-0.1, 1.5], [-0.55 - i * 0.05, 1.1 + i * 0.15]]);
  C(ctx, 0.05, 2.68, 0.24);
  // búi tóc dài vắt ra sau
  L(ctx, [[-0.1, 2.85], [-0.55, 3.25], [-0.9, 3.15]], 0.09);
}

// Cảnh giã gạo chày đôi (rộng ≈ 3.2)
function ricePounding(ctx) {
  ink(ctx);
  ctx.save(); ctx.translate(-1.05, 0); person(ctx); ctx.restore();
  ctx.save(); ctx.translate(1.05, 0); ctx.scale(-1, 1); person(ctx); ctx.restore();
  // cối
  F(ctx, [[-0.42, 0], [0.42, 0], [0.52, 0.85], [-0.52, 0.85]]);
  cut(ctx); ctx.lineWidth = 0.05; L(ctx, [[-0.36, 0.45], [0.36, 0.45]]); ink(ctx);
  // chày (một chày nâng cao, một chày đang giã)
  L(ctx, [[-0.18, 0.75], [-0.18, 4.0]], 0.12);
  L(ctx, [[0.2, 1.5], [0.2, 4.7]], 0.12);
  // tay
  ctx.lineWidth = 0.09;
  L(ctx, [[-0.9, 2.2], [-0.18, 2.5]]); L(ctx, [[-0.9, 2.1], [-0.18, 3.0]]);
  L(ctx, [[0.9, 2.2], [0.2, 2.8]]); L(ctx, [[0.9, 2.1], [0.2, 3.3]]);
}

// Nhà sàn mái cong hình thuyền (rộng ≈ 6.4, cao ≈ 5.1)
function stiltHouse(ctx) {
  ink(ctx);
  ctx.lineWidth = 0.13;
  for (const x of [-2.0, -0.75, 0.75, 2.0]) L(ctx, [[x, 0], [x, 1.45]]);
  F(ctx, [[-2.45, 1.4], [2.45, 1.4], [2.45, 1.62], [-2.45, 1.62]]);
  // cầu thang
  ctx.lineWidth = 0.07;
  L(ctx, [[2.45, 1.5], [3.1, 0]]); L(ctx, [[2.7, 1.5], [3.35, 0]]);
  for (let i = 1; i < 4; i++) L(ctx, [[2.45 + i * 0.16, 1.5 - i * 0.37], [2.7 + i * 0.16, 1.5 - i * 0.37]]);
  // vách + người trong nhà
  ctx.lineWidth = 0.1;
  L(ctx, [[-1.7, 1.6], [-1.7, 2.75]]); L(ctx, [[1.7, 1.6], [1.7, 2.75]]);
  ctx.save(); ctx.translate(-0.7, 1.6); ctx.scale(0.55, 0.5); person(ctx, 'sit'); ctx.restore();
  ctx.save(); ctx.translate(0.7, 1.6); ctx.scale(-0.55, 0.5); person(ctx, 'sit'); ctx.restore();
  // mái cong yên ngựa, hai đầu vểnh lên
  ctx.beginPath();
  ctx.moveTo(-1.9, 2.7);
  ctx.lineTo(1.9, 2.7);
  ctx.quadraticCurveTo(2.9, 2.85, 3.15, 4.75);
  ctx.quadraticCurveTo(0, 3.65, -3.15, 4.75);
  ctx.quadraticCurveTo(-2.9, 2.85, -1.9, 2.7);
  ctx.fill();
  // hoa văn mái
  cut(ctx); ctx.lineWidth = 0.05;
  for (let x = -2.3; x <= 2.3; x += 0.32) L(ctx, [[x, 2.85], [x * 1.12, 3.75 + Math.abs(x) * 0.18]]);
  ctx.beginPath(); ctx.moveTo(-2.6, 3.35); ctx.quadraticCurveTo(0, 2.95, 2.6, 3.35); ctx.stroke();
  ink(ctx);
  // đầu chim ở hai đầu mái
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1);
    C(ctx, 3.25, 4.92, 0.18);
    L(ctx, [[3.35, 4.95], [3.85, 4.75]], 0.07);
    ctx.restore();
  }
  // chim đậu trên nóc
  El(ctx, 0, 4.25, 0.35, 0.14);
  C(ctx, 0.35, 4.42, 0.1);
  L(ctx, [[0.4, 4.44], [0.75, 4.38]], 0.05);
  L(ctx, [[-0.3, 4.25], [-0.65, 4.5]], 0.06);
}

// Nhà mái vòm (rộng ≈ 4.6)
function domeHouse(ctx) {
  ink(ctx);
  ctx.lineWidth = 0.13;
  for (const x of [-1.6, -0.5, 0.5, 1.6]) L(ctx, [[x, 0], [x, 1.5]]);
  F(ctx, [[-2.0, 1.45], [2.0, 1.45], [2.0, 1.66], [-2.0, 1.66]]);
  ctx.beginPath();
  ctx.moveTo(-2.1, 1.66);
  ctx.bezierCurveTo(-2.1, 4.6, 2.1, 4.6, 2.1, 1.66);
  ctx.closePath(); ctx.fill();
  cut(ctx); ctx.lineWidth = 0.05;
  for (let i = 1; i < 5; i++) {
    const k = i / 5;
    ctx.beginPath(); ctx.moveTo(-2.1 * (1 - k * 0.5), 1.66 + k * 0.1);
    ctx.bezierCurveTo(-2.1 * (1 - k * 0.5), 4.6 - k * 1.2, 2.1 * (1 - k * 0.5), 4.6 - k * 1.2, 2.1 * (1 - k * 0.5), 1.66 + k * 0.1);
    ctx.stroke();
  }
  F(ctx, [[-0.45, 1.7], [0.45, 1.7], [0.45, 2.65], [-0.45, 2.65]]);
  ink(ctx);
  El(ctx, 0, 4.18, 0.32, 0.13);
  C(ctx, 0.32, 4.33, 0.09);
  L(ctx, [[0.38, 4.34], [0.7, 4.3]], 0.05);
}

// Cảnh đánh trống đồng trên sàn (rộng ≈ 5)
function drummers(ctx) {
  ink(ctx);
  ctx.lineWidth = 0.13;
  L(ctx, [[-2.3, 0], [-2.3, 2.0]]); L(ctx, [[2.3, 0], [2.3, 2.0]]);
  F(ctx, [[-2.55, 1.95], [2.55, 1.95], [2.55, 2.15], [-2.55, 2.15]]);
  // 4 trống đồng xếp hàng dưới sàn
  for (const x of [-1.6, -0.55, 0.55, 1.6]) {
    F(ctx, [[x - 0.38, 0.05], [x + 0.38, 0.05], [x + 0.3, 0.55], [x + 0.42, 1.05], [x - 0.42, 1.05], [x - 0.3, 0.55]]);
    cut(ctx); ctx.lineWidth = 0.04; L(ctx, [[x - 0.3, 0.6], [x + 0.3, 0.6]]); ink(ctx);
  }
  // hai người ngồi trên sàn cầm chày dài đánh trống
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 1.05, 2.15); ctx.scale(-s * 0.95, 0.95); person(ctx, 'sit'); ctx.restore();
    const xs = s * 1.6, xs2 = s * 0.55;
    L(ctx, [[xs, 1.1], [xs, 4.0]], 0.09);
    L(ctx, [[xs2, 1.1], [xs2, 3.6]], 0.09);
    ctx.lineWidth = 0.08;
    L(ctx, [[s * 1.0, 3.35], [xs, 3.5]]); L(ctx, [[s * 1.0, 3.25], [xs2, 3.2]]);
  }
}

// Hươu (đực có sừng) – dài ≈ 3.2
function deer(ctx, male = true) {
  ink(ctx);
  El(ctx, 0, 1.45, 1.0, 0.4, 0.04);
  F(ctx, [[0.7, 1.55], [0.95, 1.4], [1.35, 2.25], [1.15, 2.4]]);
  El(ctx, 1.4, 2.38, 0.27, 0.15, -0.35);
  L(ctx, [[1.55, 2.3], [1.85, 2.15]], 0.09);
  L(ctx, [[1.25, 2.5], [1.05, 2.85]], 0.07);
  // chân
  ctx.lineWidth = 0.1;
  L(ctx, [[0.7, 1.25], [0.85, 0.65], [0.75, 0.02]]);
  L(ctx, [[0.5, 1.2], [0.45, 0.6], [0.55, 0.02]]);
  L(ctx, [[-0.6, 1.2], [-0.8, 0.65], [-0.65, 0.02]]);
  L(ctx, [[-0.8, 1.25], [-1.05, 0.6], [-0.95, 0.02]]);
  L(ctx, [[-0.95, 1.6], [-1.25, 1.85]], 0.08);
  // đốm trên lưng
  cut(ctx);
  for (let i = 0; i < 5; i++) C(ctx, -0.6 + i * 0.3, 1.45 + (i % 2) * 0.12, 0.06);
  ink(ctx);
  if (male) {
    ctx.lineWidth = 0.07;
    L(ctx, [[1.3, 2.55], [1.1, 3.1], [0.75, 3.45]]);
    L(ctx, [[1.18, 2.9], [1.5, 3.25]]);
    L(ctx, [[1.0, 3.25], [1.2, 3.55]]);
    L(ctx, [[0.88, 3.38], [0.6, 3.2]]);
  }
}

// Chim mỏ ngắn đang bay (nhỏ)
function smallBird(ctx) {
  ink(ctx);
  El(ctx, 0, 1.9, 0.6, 0.2);
  C(ctx, 0.6, 2.0, 0.15);
  F(ctx, [[0.72, 2.05], [1.05, 1.95], [0.72, 1.92]]);
  F(ctx, [[-0.15, 2.0], [-0.55, 3.0], [-0.2, 3.05], [0.25, 2.05]]);
  F(ctx, [[-0.55, 1.9], [-1.1, 2.25], [-1.15, 1.6]]);
  cut(ctx); ctx.lineWidth = 0.04;
  L(ctx, [[-0.3, 2.4], [0.0, 2.45]]); L(ctx, [[-0.4, 2.7], [-0.1, 2.75]]);
  ink(ctx);
}

// Chim Lạc đang bay: mỏ dài, mào dài, cánh xoè, đuôi dài (dài ≈ 5.5)
function chimLac(ctx) {
  ink(ctx);
  // thân thon dài
  ctx.beginPath();
  ctx.moveTo(1.15, 2.85);
  ctx.quadraticCurveTo(0.3, 2.95, -1.25, 2.55);
  ctx.quadraticCurveTo(0.2, 2.25, 1.15, 2.6);
  ctx.closePath(); ctx.fill();
  // đầu + mỏ dài
  C(ctx, 1.3, 2.78, 0.22);
  F(ctx, [[1.42, 2.88], [3.0, 2.68], [1.45, 2.66]]);
  cut(ctx); C(ctx, 1.33, 2.82, 0.06); ink(ctx);
  // mào dài vắt ra sau
  ctx.lineWidth = 0.07;
  L(ctx, [[1.2, 2.98], [0.6, 3.55], [0.05, 3.7]]);
  L(ctx, [[1.15, 2.95], [0.45, 3.3]]);
  // cánh trên
  F(ctx, [[0.55, 2.82], [-0.45, 4.85], [0.15, 4.95], [0.95, 2.85]]);
  // cánh dưới
  F(ctx, [[0.4, 2.45], [-0.6, 0.55], [0.0, 0.45], [0.85, 2.5]]);
  cut(ctx); ctx.lineWidth = 0.045;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    L(ctx, [[0.55 - 1.0 * t, 2.82 + 2.03 * t], [0.95 - 0.8 * t, 2.85 + 2.1 * t]]);
    L(ctx, [[0.4 - 1.0 * t, 2.45 - 1.9 * t], [0.85 - 0.85 * t, 2.5 - 2.05 * t]]);
  }
  ink(ctx);
  // đuôi nhiều lông
  ctx.lineWidth = 0.08;
  L(ctx, [[-1.2, 2.58], [-2.3, 3.05], [-2.55, 3.4]]);
  L(ctx, [[-1.2, 2.55], [-2.45, 2.6]]);
  L(ctx, [[-1.2, 2.52], [-2.3, 2.05], [-2.55, 1.75]]);
  ctx.lineWidth = 0.05;
  for (let i = 0; i < 4; i++) {
    const x = -1.5 - i * 0.25;
    L(ctx, [[x, 2.6 + (x + 1.2) * -0.42], [x - 0.12, 2.85 + (x + 1.2) * -0.42]]);
  }
  // chân co
  L(ctx, [[-0.4, 2.42], [-1.2, 2.05], [-1.35, 1.85]], 0.06);
}

// Chim đứng mỏ dài (cò)
function standingBird(ctx) {
  ink(ctx);
  ctx.lineWidth = 0.08;
  L(ctx, [[0.0, 0.02], [0.08, 1.45]]);
  L(ctx, [[0.32, 0.02], [0.22, 1.45]]);
  L(ctx, [[-0.12, 0.02], [0.15, 0.02]]); L(ctx, [[0.2, 0.02], [0.47, 0.02]]);
  El(ctx, 0.05, 1.8, 0.72, 0.36, 0.25);
  cut(ctx); ctx.lineWidth = 0.04;
  for (let i = 0; i < 4; i++) L(ctx, [[-0.45 + i * 0.25, 1.62 + i * 0.05], [-0.25 + i * 0.25, 1.98 + i * 0.05]]);
  ink(ctx);
  L(ctx, [[0.6, 2.05], [0.8, 2.75], [0.6, 3.25]], 0.11);
  C(ctx, 0.65, 3.38, 0.18);
  F(ctx, [[0.78, 3.43], [1.75, 3.15], [0.78, 3.3]]);
  L(ctx, [[0.55, 3.55], [0.1, 3.95]], 0.06);
  L(ctx, [[-0.6, 1.65], [-1.15, 1.25]], 0.08);
  L(ctx, [[-0.6, 1.7], [-1.2, 1.5]], 0.06);
}

// Cá (dưới thuyền)
function fish(ctx) {
  ink(ctx);
  El(ctx, 0, 0, 0.8, 0.25);
  F(ctx, [[-0.7, 0], [-1.15, 0.3], [-1.15, -0.3]]);
  cut(ctx); C(ctx, 0.5, 0.05, 0.05); ink(ctx);
}

// =====================================================================
//  DẢI HOA VĂN HÌNH HỌC TRÊN MẶT TRỐNG (toạ độ cực)
// =====================================================================
function circleLine(ctx, r, w = 0.07) {
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
}
function radialTicks(ctx, r0, r1, step, slant = 0, w = 0.065) {
  const n = round(TAU * (r0 + r1) / 2 / step);
  ctx.lineWidth = w; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = a + slant / r1;
    ctx.moveTo(r0 * cos(a), r0 * sin(a)); ctx.lineTo(r1 * cos(b), r1 * sin(b));
  }
  ctx.stroke();
}
function circlesTangent(ctx, r0, r1) {
  const rm = (r0 + r1) / 2, h = r1 - r0, cr = h * 0.33;
  const n = round(TAU * rm / (h * 1.32));
  const P = (a, r) => [r * cos(a), r * sin(a)];
  ctx.lineWidth = 0.06;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, a2 = (i + 1) / n * TAU;
    const [cx, cy] = P(a, rm);
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, cr * 0.55, 0, TAU); ctx.stroke();
    C(ctx, cx, cy, cr * 0.2);
    // tiếp tuyến nối vòng tròn này với vòng tròn kế tiếp
    const p1 = P(a + cr * 0.25 / rm, rm + cr), p2 = P(a2 - cr * 0.25 / rm, rm - cr);
    L(ctx, [p1, p2]);
  }
}
function herringRing(ctx, r0, r1, step) {
  const rm = (r0 + r1) / 2, n = round(TAU * rm / step);
  ctx.lineWidth = 0.06; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, d = step * 0.9 / rm;
    ctx.moveTo(r0 * cos(a), r0 * sin(a));
    ctx.lineTo(rm * cos(a + d), rm * sin(a + d));
    ctx.lineTo(r1 * cos(a), r1 * sin(a));
  }
  ctx.stroke();
}
function dotsRing(ctx, r, step, rad) {
  const n = round(TAU * r / step);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; C(ctx, r * cos(a), r * sin(a), rad); }
}

// Đặt một hình lên vành tròn: chân hướng vào tâm, đi ngược chiều kim đồng hồ
function onRing(ctx, theta, r, fn, s = 1) {
  ctx.save();
  ctx.translate(r * cos(theta), r * sin(theta));
  ctx.rotate(theta - PI / 2);
  ctx.scale(-s, s);
  fn(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------------
//  Bố cục 16 vành của mặt trống (bán kính tính bằng cm)
// ---------------------------------------------------------------------
export const FACE_LAYOUT = {
  starOut: 7.4, starIn: 2.15, boss: 1.6, starRing: 7.8,
  scene: [11.75, 17.4], animals: [21.0, 24.6], birds: [27.9, 33.4],
};

export function drawFace(canvas) {
  const S = canvas.width, ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = CUT; ctx.fillRect(0, 0, S, S);
  const k = S / (2 * FACE_R);
  ctx.setTransform(k, 0, 0, -k, S / 2, S / 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ink(ctx);
  const lay = FACE_LAYOUT, info = {};

  // ---- Ngôi sao 14 cánh + núm ----
  const N = 14;
  ctx.beginPath();
  for (let i = 0; i < 2 * N; i++) {
    const r = i % 2 ? lay.starIn : lay.starOut, a = i * PI / N + PI / 2;
    i ? ctx.lineTo(r * cos(a), r * sin(a)) : ctx.moveTo(r * cos(a), r * sin(a));
  }
  ctx.closePath(); ctx.fill();
  C(ctx, 0, 0, lay.boss);
  // hoạ tiết lông công giữa các cánh sao
  for (let i = 0; i < N; i++) {
    const am = (i + 0.5) * TAU / N + PI / 2, hw = PI / N;
    ctx.lineWidth = 0.07;
    for (const [r0, r1, f] of [[3.0, 7.0, 0.62], [3.9, 7.0, 0.36]]) {
      L(ctx, [[r1 * cos(am - hw * f), r1 * sin(am - hw * f)], [r0 * cos(am), r0 * sin(am)],
        [r1 * cos(am + hw * f), r1 * sin(am + hw * f)]]);
    }
    C(ctx, 6.15 * cos(am), 6.15 * sin(am), 0.26, false);
    C(ctx, 6.15 * cos(am), 6.15 * sin(am), 0.1);
    ctx.lineWidth = 0.045;
    for (let r = 4.6; r < 5.6; r += 0.25) {
      const f = 0.36 * (r - 3.9) / 3.1;
      L(ctx, [[r * cos(am - hw * f), r * sin(am - hw * f)], [r * cos(am + hw * f), r * sin(am + hw * f)]]);
    }
  }
  circleLine(ctx, lay.starRing, 0.09);

  // ---- Các vành hình học + 3 vành hiện thực ----
  // A
  radialTicks(ctx, 7.85, 8.75, 0.22);
  circleLine(ctx, 8.8);
  // B
  circlesTangent(ctx, 8.8, 10.6);
  circleLine(ctx, 10.6);
  // C
  radialTicks(ctx, 10.65, 11.5, 0.2, 0.18);
  circleLine(ctx, 11.55); circleLine(ctx, 11.7, 0.05);

  // E – vành chính: người hoá trang lông chim, nhà sàn, giã gạo, đánh trống
  const rb = lay.scene[0] + 0.15;
  const items = [
    ['house', 6.6, stiltHouse], ['rice', 3.4, ricePounding],
    ['d', 2.2, c => dancer(c, 'khen', 0)], ['d', 2.2, c => dancer(c, 'spear', 1)],
    ['d', 2.2, c => dancer(c, 'axe', 2)], ['d', 2.2, c => dancer(c, 'spear', 0)],
    ['d', 2.2, c => dancer(c, 'dance', 1)], ['d', 2.2, c => dancer(c, 'axe', 2)],
    ['drum', 5.4, drummers], ['dome', 4.8, domeHouse],
  ];
  const total = items.reduce((s, it) => s + it[1], 0);
  const gap = (PI * rb - total) / items.length;
  info.scene = {};
  for (let h = 0; h < 2; h++) {
    let arc = 0;
    for (const [name, w, fn] of items) {
      const theta = h * PI + PI / 2 + (arc + w / 2) / rb;
      onRing(ctx, theta, rb, fn, 1.0);
      if (h === 0 && !info.scene[name]) info.scene[name] = theta;
      arc += w + gap;
    }
  }
  circleLine(ctx, 17.5, 0.05); circleLine(ctx, 17.65);
  // F G H
  radialTicks(ctx, 17.7, 18.4, 0.2);
  circleLine(ctx, 18.45);
  circlesTangent(ctx, 18.45, 20.0);
  circleLine(ctx, 20.0);
  radialTicks(ctx, 20.05, 20.75, 0.2, -0.18);
  circleLine(ctx, 20.8); circleLine(ctx, 20.95, 0.05);

  // I – vành hươu và chim
  {
    const r0 = lay.animals[0] + 0.12, n = 10, step = TAU / n;
    info.animals = PI / 2 + step * 0.17;
    for (let i = 0; i < n; i++) {
      const a = PI / 2 + i * step;
      onRing(ctx, a + step * 0.17, r0, c => deer(c, true), 0.95);
      onRing(ctx, a + step * 0.5, r0, c => deer(c, false), 0.9);
      onRing(ctx, a + step * 0.8, r0 + 0.1, smallBird, 0.95);
    }
  }
  circleLine(ctx, 24.7, 0.05); circleLine(ctx, 24.85);
  // J K L
  radialTicks(ctx, 24.9, 25.5, 0.2);
  circleLine(ctx, 25.55);
  circlesTangent(ctx, 25.55, 27.0);
  circleLine(ctx, 27.0);
  radialTicks(ctx, 27.05, 27.7, 0.2, 0.18);
  circleLine(ctx, 27.75); circleLine(ctx, 27.9, 0.05);

  // M – vành chim Lạc bay xen chim đứng
  {
    const r0 = lay.birds[0] + 0.1, n = 18, step = TAU / n;
    info.birds = PI / 2 + step * 0.36;
    for (let i = 0; i < n; i++) {
      const a = PI / 2 + i * step;
      onRing(ctx, a + step * 0.36, r0, chimLac, 1.0);
      onRing(ctx, a + step * 0.83, r0, standingBird, 1.12);
    }
  }
  circleLine(ctx, 33.5, 0.05); circleLine(ctx, 33.65);
  // N O P
  radialTicks(ctx, 33.7, 34.3, 0.2);
  circleLine(ctx, 34.35);
  circlesTangent(ctx, 34.35, 35.8);
  circleLine(ctx, 35.8);
  radialTicks(ctx, 35.85, 36.5, 0.2, -0.18);
  circleLine(ctx, 36.55);
  // vành ngoài: hoa văn chữ V
  herringRing(ctx, 36.6, 37.9, 0.42);
  circleLine(ctx, 37.95, 0.08);
  circleLine(ctx, 39.35, 0.06);
  return info;
}

// =====================================================================
//  TANG + THÂN TRỐNG: ảnh trải phẳng (u = góc, v = độ dài dọc biên dạng)
// =====================================================================
// sideMap: { yToS(y), S (tổng độ dài), rAt(y) }
export function drawSide(canvas, sideMap) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = CUT; ctx.fillRect(0, 0, W, H);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pxY = H / sideMap.S;
  const info = {};

  // chọn hệ toạ độ cho một dải tại bán kính r: x = cm theo chu vi, y = s (cm, hướng xuống)
  const band = r => {
    const T = TAU * r;
    ctx.setTransform(W / T, 0, 0, pxY, 0, 0); ink(ctx);
    return T;
  };
  const sY = y => sideMap.yToS(y);
  const hline = (y, w = 0.07) => {
    const T = band(sideMap.rAt(y)); ctx.lineWidth = w;
    L(ctx, [[-1, sY(y)], [T + 1, sY(y)]]);
  };
  const vticks = (y0, y1, step, slant = 0) => {
    const T = band(sideMap.rAt((y0 + y1) / 2)), n = round(T / step), d = T / n;
    ctx.lineWidth = 0.065; ctx.beginPath();
    for (let i = -1; i <= n; i++) { ctx.moveTo(i * d, sY(y0)); ctx.lineTo(i * d + slant, sY(y1)); }
    ctx.stroke();
  };
  const circlesT = (y0, y1) => {
    const T = band(sideMap.rAt((y0 + y1) / 2));
    const s0 = sY(y0), s1 = sY(y1), sm = (s0 + s1) / 2, h = s1 - s0, cr = h * 0.33;
    const n = round(T / (h * 1.32)), d = T / n;
    ctx.lineWidth = 0.06;
    for (let i = -1; i <= n; i++) {
      const x = i * d;
      C(ctx, x, sm, cr, false); C(ctx, x, sm, cr * 0.55, false); C(ctx, x, sm, cr * 0.2);
      L(ctx, [[x + cr * 0.25, sm - cr], [x + d - cr * 0.25, sm + cr]]);
    }
  };
  // vẽ một hình (y lên trên) tại vị trí x (cm chu vi), chân ở độ cao yBase; tự lặp qua đường nối
  const figure = (r, x, yBase, fn, s = 1, flip = false) => {
    const T = band(r);
    for (const off of [-T, 0, T]) {
      ctx.save();
      ctx.translate(x + off, sY(yBase));
      ctx.scale(flip ? -s : s, -s);
      fn(ctx);
      ctx.restore();
    }
    return T;
  };

  // ---------------- TANG TRỐNG ----------------
  hline(61.7);
  vticks(61.65, 60.95, 0.22);
  hline(60.9);
  circlesT(60.9, 59.3);
  hline(59.3);
  vticks(59.25, 58.6, 0.22, 0.15);
  hline(58.55); hline(58.35, 0.05);

  // 6 thuyền chiến
  {
    const yB = 50.6, r = sideMap.rAt(53), T = TAU * r;
    info.boats = [];
    for (let i = 0; i < 6; i++) {
      const xc = (i + 0.5) / 6 * T;
      figure(r, xc, yB, c => boat(c, i), 1.0);
      figure(r, xc + T / 12, 47.3, standingBird, 1.55);
      figure(r, xc + T / 12 + 1.6, 47.6, c => { c.translate(0, 0.1); fish(c); }, 1.2);
      info.boats.push(xc / T * TAU);
    }
  }
  hline(46.9, 0.05); hline(46.7);
  vticks(46.65, 46.05, 0.22);
  hline(46.0);

  // ---------------- THÂN TRỐNG ----------------
  hline(41.2);
  vticks(41.15, 40.45, 0.22);
  hline(40.4);
  circlesT(40.4, 38.8);
  hline(38.8);
  vticks(38.75, 38.1, 0.22, -0.15);
  hline(38.05); hline(37.85, 0.05);
  // 8 ô chữ nhật, mỗi ô 2 chiến binh; ngăn cách bởi dải chữ V dọc
  {
    const r = sideMap.rAt(31), T = TAU * r, n = 8, w = T / n;
    const s0 = sY(37.7), s1 = sY(25.2);
    info.panels = [];
    for (let i = 0; i < n; i++) {
      band(r);
      const x0 = i * w;
      // dải phân cách
      for (const off of [0, T]) {
        const xa = x0 + off - 1.1, xb = x0 + off + 1.1;
        ctx.lineWidth = 0.07;
        L(ctx, [[xa, s0], [xa, s1]]); L(ctx, [[xb, s0], [xb, s1]]);
        ctx.lineWidth = 0.055; ctx.beginPath();
        for (let s = s0 + 0.2; s < s1 - 0.3; s += 0.42) {
          ctx.moveTo(xa + 0.15, s); ctx.lineTo(x0 + off, s + 0.32); ctx.lineTo(xb - 0.15, s);
        }
        ctx.stroke();
      }
      const xc = x0 + w / 2;
      figure(r, xc - w * 0.2, 25.6, c => dancer(c, i % 2 ? 'shield' : 'axe', i), 2.2);
      figure(r, xc + w * 0.2, 25.6, c => dancer(c, i % 2 ? 'axe' : 'shield', i + 1), 2.2);
      info.panels.push(xc / T * TAU);
    }
  }
  hline(25.1, 0.05); hline(24.9);
  vticks(24.85, 24.15, 0.22);
  hline(24.1);
  circlesT(24.1, 22.5);
  hline(22.5);
  vticks(22.45, 21.8, 0.22, 0.15);
  hline(21.75);
  hline(16.4, 0.09);
  return info;
}

// Thuyền chiến: thân cong, mũi đầu chim, chiến binh đội mũ lông chim
function boat(ctx, idx) {
  ink(ctx);
  // thân thuyền
  ctx.beginPath();
  ctx.moveTo(-14.2, 4.0);
  ctx.bezierCurveTo(-10, -0.5, 10, -0.5, 14.2, 4.4);
  ctx.lineTo(13.4, 4.5);
  ctx.bezierCurveTo(9.5, 1.15, -9.5, 1.15, -13.4, 4.0);
  ctx.closePath(); ctx.fill();
  cut(ctx); ctx.lineWidth = 0.06;
  ctx.beginPath(); ctx.moveTo(-12.6, 3.2); ctx.bezierCurveTo(-9, 0.15, 9, 0.15, 12.6, 3.5); ctx.stroke();
  for (let x = -10; x <= 10; x += 0.55) {
    const y = 0.25 + 0.0105 * x * x;
    L(ctx, [[x, y + 0.08], [x + 0.2, y + 0.5]]);
  }
  ink(ctx);
  // mũi thuyền hình đầu chim
  ctx.lineWidth = 0.14;
  L(ctx, [[13.9, 4.3], [14.5, 5.6], [14.4, 6.4]]);
  C(ctx, 14.45, 6.55, 0.32);
  F(ctx, [[14.65, 6.62], [16.4, 6.25], [14.65, 6.4]]);
  cut(ctx); C(ctx, 14.5, 6.6, 0.08); ink(ctx);
  L(ctx, [[14.3, 6.8], [13.6, 7.6]], 0.07);
  // đuôi thuyền xoè lông
  ctx.lineWidth = 0.09;
  for (let i = 0; i < 5; i++) L(ctx, [[-14.0, 4.0], [-15.2 - i * 0.12, 6.4 - i * 0.55]]);
  const deck = x => 1.25 + 0.0118 * x * x;
  // người lái với mái chèo dài
  ctx.save(); ctx.translate(-10.8, deck(-10.8)); ctx.scale(1.15, 1.15); dancer(ctx, 'dance', idx); ctx.restore();
  L(ctx, [[-10.0, 4.1], [-13.8, -1.2]], 0.1);
  F(ctx, [[-13.6, -0.6], [-14.3, -0.9], [-14.0, -2.0]]);
  // các chiến binh
  const crew = [[-6.6, 'axe'], [-3.4, 'spear'], [4.0, 'shield'], [7.2, 'spear']];
  for (const [x, v] of crew) {
    ctx.save(); ctx.translate(x, deck(x)); ctx.scale(1.15, 1.15); dancer(ctx, v, idx + x); ctx.restore();
  }
  // người bắn cung
  ctx.save(); ctx.translate(10.3, deck(10.3)); ctx.scale(1.15, 1.15);
  dancer(ctx, 'none', idx);
  ctx.lineWidth = 0.09;
  ctx.beginPath(); ctx.arc(0.75, 2.4, 0.85, -1.2, 1.2); ctx.stroke();
  L(ctx, [[0.3, 2.4], [2.0, 2.4]], 0.06);
  F(ctx, [[2.0, 2.52], [2.3, 2.4], [2.0, 2.28]]);
  ctx.restore();
  // sàn giữa thuyền với trống đồng
  F(ctx, [[-1.6, deck(0) + 0.1], [1.6, deck(0) + 0.1], [1.6, deck(0) + 1.5], [-1.6, deck(0) + 1.5]]);
  cut(ctx); ctx.lineWidth = 0.05;
  for (let x = -1.4; x < 1.5; x += 0.35) L(ctx, [[x, deck(0) + 0.25], [x, deck(0) + 1.35]]);
  ink(ctx);
  ctx.save(); ctx.translate(0, deck(0) + 1.5);
  F(ctx, [[-0.5, 0], [0.5, 0], [0.4, 0.45], [0.55, 0.9], [-0.55, 0.9], [-0.4, 0.45]]);
  ctx.translate(0.9, 0); ctx.scale(-1.0, 1.0); person(ctx, 'sit');
  ctx.restore();
  L(ctx, [[0.6, deck(0) + 3.2], [0.1, deck(0) + 2.4]], 0.08);
}

// Dùng lại các hình người/vật cho phòng trưng bày và trang giới thiệu
export { chimLac, standingBird, deer, smallBird, boat };

// Họa tiết bện thừng cho quai trống (lát gạch lặp)
export function drawBraid(canvas) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, 1);
  ctx.lineCap = 'round';
  // 3 dải bông lúa dọc theo chiều dài (trục x), mỗi dải là chuỗi chữ V
  const rows = 3, rh = H / rows;
  for (let r = 0; r < rows; r++) {
    const yc = rh * (r + 0.5);
    for (let x = -W / 8; x < W + W / 8; x += W / 8) {
      for (const s of [-1, 1]) {
        const grd = ctx.createLinearGradient(x, yc, x + W / 10, yc + s * rh * 0.45);
        grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#555');
        ctx.strokeStyle = grd; ctx.lineWidth = rh * 0.22;
        ctx.beginPath(); ctx.moveTo(x, yc); ctx.lineTo(x + W / 10, yc + s * rh * 0.38); ctx.stroke();
      }
    }
  }
  void g;
}

