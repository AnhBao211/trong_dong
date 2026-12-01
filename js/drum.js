// =====================================================================
//  Dựng hình học trống đồng Ngọc Lũ + vật liệu đồng (Three.js)
//  Đơn vị: centimet. Gốc toạ độ: tâm đáy chân trống.
// =====================================================================
import * as THREE from 'three';
import { FACE_R, drawFace, drawSide, drawBraid } from './patterns.js';

const TAU = Math.PI * 2;
export const HEIGHT = 63;

// Biên dạng ngoài (r, y) theo ảnh chụp ngang trống Ngọc Lũ – từ mép mặt xuống chân
const PROFILE = [
  [39.2, 62.35], [39.45, 61.6], [39.85, 59.5], [40.25, 56.5], [40.35, 53.5],
  [39.95, 50.5], [38.9, 47.6], [37.3, 45.0], [35.4, 42.9], [33.9, 41.5],
  [33.35, 40.6], [32.95, 37.5], [32.3, 32.0], [31.55, 26.0], [31.05, 21.0],
  [31.1, 17.6], [31.6, 16.5], [32.3, 16.0], [33.6, 12.5], [35.3, 8.5],
  [37.3, 4.6], [39.1, 1.6], [39.9, 0.35], [40.0, 0.0],
];
const WALL = 0.55; // độ dày thành trống

function buildProfile(n) {
  const curve = new THREE.CatmullRomCurve3(PROFILE.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal');
  const pts = curve.getSpacedPoints(n - 1);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const S = len[len.length - 1];
  // pháp tuyến 2D hướng ra ngoài
  const nrm = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dr = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dr, dy) || 1;
    return [-dy / l, dr / l];
  });
  const yToS = y => { // y giảm dần theo i
    if (y >= pts[0].y) return 0;
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].y <= y) {
        const t = (pts[i - 1].y - y) / (pts[i - 1].y - pts[i].y);
        return len[i - 1] + t * (len[i] - len[i - 1]);
      }
    }
    return S;
  };
  const rAt = y => {
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].y <= y) {
        const t = (pts[i - 1].y - y) / (pts[i - 1].y - pts[i].y);
        return pts[i - 1].x + t * (pts[i].x - pts[i - 1].x);
      }
    }
    return pts[pts.length - 1].x;
  };
  return { pts, len, S, nrm, yToS, rAt };
}

// ---------------------- xử lý ảnh độ cao -----------------------------
function boxBlur(src, w, h, r, wrapX = false) {
  if (r < 1) return src;
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const d = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const o = y * w; let acc = 0;
    for (let k = -r; k <= r; k++) {
      const x = wrapX ? (k + w) % w : Math.min(w - 1, Math.max(0, k)); acc += src[o + x];
    }
    for (let x = 0; x < w; x++) {
      tmp[o + x] = acc / d;
      const xa = wrapX ? (x - r + w) % w : Math.max(0, x - r);
      const xb = wrapX ? (x + r + 1) % w : Math.min(w - 1, x + r + 1);
      acc += src[o + xb] - src[o + xa];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / d;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

// nhiễu giá trị (tuần hoàn theo x) để tạo lớp gỉ đồng loang lổ
function noiseCanvas(w, h, seed, periodicX) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
  const acc = new Float32Array(w * h);
  let amp = 1, tot = 0;
  for (let cell = Math.max(w, h) / 4; cell >= 2; cell /= 2) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
    const g = new Float32Array(gw * gh).map(rnd);
    const pw = periodicX ? Math.round(w / cell) : gw;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy);
      let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const X0 = ix % pw, X1 = (ix + 1) % pw;
      const v = (g[iy * gw + X0] * (1 - tx) + g[iy * gw + X1] * tx) * (1 - ty)
        + (g[(iy + 1) * gw + X0] * (1 - tx) + g[(iy + 1) * gw + X1] * tx) * ty;
      acc[y * w + x] += v * amp;
    }
    tot += amp; amp *= 0.55;
  }
  for (let i = 0; i < w * h; i++) {
    const v = acc[i] / tot * 255;
    img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// lưới nhiễu nhỏ, lấy mẫu song tuyến khi cần (tiết kiệm bộ nhớ)
function makeNoise(seed, periodicX, aspect) {
  const w = 384, h = Math.max(96, Math.round(384 / aspect));
  const c = noiseCanvas(w, h, seed, periodicX);
  const d = c.getContext('2d').getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = d[i * 4] / 255;
  return { g, w, h };
}
function lowres(src, w, h, f) { // thu nhỏ f lần (trung bình khối)
  const lw = Math.ceil(w / f), lh = Math.ceil(h / f), out = new Float32Array(lw * lh), cnt = new Float32Array(lw * lh);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = Math.floor(y / f) * lw + Math.floor(x / f); out[i] += src[y * w + x]; cnt[i]++;
  }
  for (let i = 0; i < out.length; i++) out[i] /= cnt[i];
  return { g: out, w: lw, h: lh };
}
function bil(m, fx, fy, wrapX) { // fx, fy trong [0,1]
  let x = fx * m.w - 0.5, y = Math.min(m.h - 1.001, Math.max(0, fy * m.h - 0.5));
  if (wrapX) x = (x + m.w) % m.w; else x = Math.min(m.w - 1.001, Math.max(0, x));
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
  const x1 = wrapX ? (x0 + 1) % m.w : Math.min(m.w - 1, x0 + 1), y1 = Math.min(m.h - 1, y0 + 1);
  const g = m.g;
  return (g[y0 * m.w + x0] * (1 - tx) + g[y0 * m.w + x1] * tx) * (1 - ty) + (g[y1 * m.w + x0] * (1 - tx) + g[y1 * m.w + x1] * tx) * ty;
}

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Từ canvas độ cao → {H (Float32), normalCanvas, colorCanvas, roughCanvas}
function processHeight(canvas, { blur, strength, wrapX, seed, isSide = false }) {
  const w = canvas.width, h = canvas.height;
  const d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  let H = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) H[i] = d[i * 4] / 255;
  H = boxBlur(boxBlur(H, w, h, blur, wrapX), w, h, blur, wrapX); // cạnh đúc tròn
  const f = 4, lr = lowres(H, w, h, f);
  lr.g = boxBlur(boxBlur(lr.g, lr.w, lr.h, 2, wrapX), lr.w, lr.h, 2, wrapX);
  const nz1 = makeNoise(seed, wrapX, w / h), nz2 = makeNoise(seed * 7 + 3, wrapX, w / h);

  const nc = document.createElement('canvas'); nc.width = w; nc.height = h;
  const cc = document.createElement('canvas'); cc.width = w; cc.height = h;
  const rc = document.createElement('canvas'); rc.width = w; rc.height = h;
  const nImg = nc.getContext('2d').createImageData(w, h);
  const cImg = cc.getContext('2d').createImageData(w, h);
  const rImg = rc.getContext('2d').createImageData(w, h);
  const N = nImg.data, Cd = cImg.data, Rd = rImg.data;
  for (let y = 0; y < h; y++) {
    const ya = Math.max(0, y - 1) * w, yb = Math.min(h - 1, y + 1) * w, yo = y * w;
    const fy = (y + 0.5) / h;
    // chân trống hơi sẫm màu đất/gỉ cổ hơn phần tang trên (giống hiện vật bảo tàng)
    const footDark = isSide ? sstep(0.68, 0.98, fy) * 0.28 : 0;
    for (let x = 0; x < w; x++) {
      const xa = wrapX ? (x - 1 + w) % w : Math.max(0, x - 1), xb = wrapX ? (x + 1) % w : Math.min(w - 1, x + 1);
      const i = yo + x;
      let nx = (H[yo + xa] - H[yo + xb]) * strength, ny = (H[yb + x] - H[ya + x]) * strength;
      const l = Math.hypot(nx, ny, 1);
      N[i * 4] = (nx / l * 0.5 + 0.5) * 255; N[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255;
      N[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; N[i * 4 + 3] = 255;

      // ---- màu đồng: nâu ô-liu + gỉ xanh (patina) + phần nổi ánh đồng + bóng trong khe ----
      const fx = (x + 0.5) / w;
      const hv = H[i], a = bil(nz1, fx, fy, wrapX), b = bil(nz2, fx, fy, wrapX);
      const bigv = bil(lr, fx, fy, wrapX);
      let r = 98, g = 86, bl = 56;                         // đồng thau cổ
      const pat = sstep(0.46, 0.72, a) * 0.88;             // mảng patina xanh xám đặc trưng Ngọc Lũ
      r += (72 - r) * pat; g += (96 - g) * pat; bl += (77 - bl) * pat;
      const dark = sstep(0.55, 0.82, b) * 0.48 + footDark; // vết sạm tự nhiên
      r *= 1 - dark * 0.45; g *= 1 - dark * 0.42; bl *= 1 - dark * 0.36;
      const crevice = Math.max(0, bigv - hv);
      const ao = Math.min(1, Math.max(0.46, 1 - crevice * 1.9));
      r *= ao; g *= ao; bl *= ao;
      const hi = hv * 0.58;                                // gờ hoa văn đúc nổi bắt sáng đồng ấm
      r += (184 - r) * hi; g += (158 - g) * hi; bl += (102 - bl) * hi;
      const grain = (b - 0.5) * 14;
      Cd[i * 4] = Math.min(255, Math.max(0, r + grain));
      Cd[i * 4 + 1] = Math.min(255, Math.max(0, g + grain));
      Cd[i * 4 + 2] = Math.min(255, Math.max(0, bl + grain));
      Cd[i * 4 + 3] = 255;

      // ---- bản đồ độ nhám (roughness): patina/khe nhám lì, gờ nổi bóng kim loại ----
      let rough = 0.54 + pat * 0.24 + crevice * 0.35 - hv * 0.22 + (b - 0.5) * 0.1 + footDark * 0.25;
      rough = Math.min(0.92, Math.max(0.24, rough)) * 255;
      Rd[i * 4] = rough; Rd[i * 4 + 1] = rough; Rd[i * 4 + 2] = rough; Rd[i * 4 + 3] = 255;
    }
  }
  nc.getContext('2d').putImageData(nImg, 0, 0);
  cc.getContext('2d').putImageData(cImg, 0, 0);
  rc.getContext('2d').putImageData(rImg, 0, 0);
  return { H, w, h, normalCanvas: nc, colorCanvas: cc, roughCanvas: rc };
}

function sampleH(m, u, v, wrapX) {
  let x = u * (m.w - 1), y = (1 - v) * (m.h - 1);
  if (wrapX) x = ((x % m.w) + m.w) % m.w;
  const x0 = Math.floor(x), y0 = Math.max(0, Math.min(m.h - 2, Math.floor(y)));
  const x1 = wrapX ? (x0 + 1) % m.w : Math.min(m.w - 1, x0 + 1);
  const tx = x - x0, ty = y - y0, H = m.H;
  return (H[y0 * m.w + x0] * (1 - tx) + H[y0 * m.w + x1] * tx) * (1 - ty)
    + (H[(y0 + 1) * m.w + x0] * (1 - tx) + H[(y0 + 1) * m.w + x1] * tx) * ty;
}

function tex(canvas, color, aniso) {
  const t = new THREE.CanvasTexture(canvas);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

const tick = () => new Promise(r => setTimeout(r, 0));

// =====================================================================
export async function buildDrum({ quality = 'high', anisotropy = 8, onProgress = () => {} }) {
  const hi = quality === 'high';
  const FACE_TEX = hi ? 3072 : 2048;
  const SIDE_W = hi ? 4096 : 2048, SIDE_H = hi ? 1536 : 768;
  const FR = hi ? 300 : 150, FT = hi ? 1200 : 560;  // lưới mặt trống
  const SP = hi ? 380 : 190, ST = hi ? 1200 : 560;  // lưới tang/thân

  const group = new THREE.Group();
  const prof = buildProfile(SP);
  const topY = HEIGHT;

  // ---------------- hoa văn ----------------
  onProgress(0.05, 'Đang vẽ hoa văn mặt trống…'); await tick();
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = FACE_TEX;
  const faceInfo = drawFace(faceCanvas);
  onProgress(0.15, 'Đang vẽ hoa văn tang và thân trống…'); await tick();
  const sideCanvas = document.createElement('canvas'); sideCanvas.width = SIDE_W; sideCanvas.height = SIDE_H;
  const sideInfo = drawSide(sideCanvas, { S: prof.S, yToS: prof.yToS, rAt: prof.rAt });

  onProgress(0.25, 'Đang tạo bề mặt đúc nổi (mặt trống)…'); await tick();
  const faceM = processHeight(faceCanvas, { blur: hi ? 2 : 1, strength: hi ? 9 : 5, wrapX: false, seed: 11 });
  onProgress(0.5, 'Đang tạo bề mặt đúc nổi (tang, thân)…'); await tick();
  const sideM = processHeight(sideCanvas, { blur: hi ? 2 : 1, strength: hi ? 7 : 4, wrapX: true, seed: 29, isSide: true });

  // ---------------- vật liệu ----------------
  const baseMat = {
    metalness: 0.76, roughness: 1.0, envMapIntensity: 1.15,
  };
  const faceMat = new THREE.MeshStandardMaterial({
    ...baseMat,
    map: tex(faceM.colorCanvas, true, anisotropy),
    normalMap: tex(faceM.normalCanvas, false, anisotropy),
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: tex(faceM.roughCanvas, false, anisotropy),
  });
  const sideMat = new THREE.MeshStandardMaterial({
    ...baseMat,
    map: tex(sideM.colorCanvas, true, anisotropy),
    normalMap: tex(sideM.normalCanvas, false, anisotropy),
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: tex(sideM.roughCanvas, false, anisotropy),
  });
  sideMat.map.wrapS = sideMat.normalMap.wrapS = sideMat.roughnessMap.wrapS = THREE.RepeatWrapping;
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x332e21, metalness: 0.55, roughness: 0.78, side: THREE.DoubleSide });

  // ---------------- mặt trống (lưới cực, đúc nổi thật) ----------------
  onProgress(0.72, 'Đang dựng mặt trống 3D…'); await tick();
  {
    const pos = new Float32Array((FR + 1) * (FT + 1) * 3), uv = new Float32Array((FR + 1) * (FT + 1) * 2);
    let p = 0, q = 0;
    for (let k = 0; k <= FR; k++) {
      const rho = FACE_R * Math.pow(k / FR, 0.92);
      for (let i = 0; i <= FT; i++) {
        const th = i / FT * TAU, X = rho * Math.cos(th), Y = rho * Math.sin(th);
        const u = 0.5 + X / (2 * FACE_R), v = 0.5 + Y / (2 * FACE_R);
        let d = sampleH(faceM, u, v, false) * 0.11;
        if (rho < 7.6) d *= 1.7;                        // ngôi sao nổi cao hơn
        if (rho < 1.6) d += 0.12;                       // núm giữa
        d -= Math.max(0, rho - 39.0) * 0.18;            // vê tròn mép
        pos[p++] = X; pos[p++] = topY + d; pos[p++] = -Y;
        uv[q++] = u; uv[q++] = v;
      }
    }
    const idx = [];
    for (let k = 0; k < FR; k++) for (let i = 0; i < FT; i++) {
      const a = k * (FT + 1) + i, b = a + FT + 1, c = b + 1, d = a + 1;
      idx.push(a, b, d, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, faceMat); m.castShadow = m.receiveShadow = true; m.name = 'MatTrong';
    group.add(m);
  }

  // ---------------- tang + thân + chân (lathe, đúc nổi) ----------------
  onProgress(0.82, 'Đang dựng tang, thân và chân trống…'); await tick();
  {
    const n = prof.pts.length;
    // đoạn nối mép mặt trống xuống biên dạng
    const ring = [[FACE_R - 0.05, topY - 0.05], [FACE_R, topY - 0.3], [39.6, topY - 0.55]];
    const rows = ring.map(([r, y]) => ({ r, y, n: [1, 0], s: 0 }))
      .concat(prof.pts.map((pt, j) => ({ r: pt.x, y: pt.y, n: prof.nrm[j], s: prof.len[j] })));
    const R = rows.length;
    const pos = new Float32Array(R * (ST + 1) * 3), uv = new Float32Array(R * (ST + 1) * 2);
    let p = 0, q = 0;
    for (let j = 0; j < R; j++) {
      const row = rows[j], v = 1 - row.s / prof.S;
      for (let i = 0; i <= ST; i++) {
        const th = i / ST * TAU, u = i / ST;
        const d = j >= ring.length ? sampleH(sideM, u, v, true) * 0.08 : 0;
        const r = row.r + row.n[0] * d, y = row.y + row.n[1] * d;
        pos[p++] = r * Math.cos(th); pos[p++] = y; pos[p++] = -r * Math.sin(th);
        uv[q++] = u; uv[q++] = v;
      }
    }
    const idx = [];
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < ST; i++) {
      const a = j * (ST + 1) + i, b = a + ST + 1, c = b + 1, d = a + 1;
      idx.push(a, b, d, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    // vá đường nối u=0/u=1 để pháp tuyến liền mạch
    const nm = g.attributes.normal;
    for (let j = 0; j < R; j++) {
      const a = j * (ST + 1), b = a + ST;
      const x = (nm.getX(a) + nm.getX(b)) / 2, y = (nm.getY(a) + nm.getY(b)) / 2, z = (nm.getZ(a) + nm.getZ(b)) / 2;
      nm.setXYZ(a, x, y, z); nm.setXYZ(b, x, y, z);
    }
    const m = new THREE.Mesh(g, sideMat); m.castShadow = m.receiveShadow = true; m.name = 'TangThanChan';
    group.add(m);

    // lòng trống (mặt trong) + vành đáy + mặt dưới của mặt trống
    const inner = prof.pts.filter((_, j) => j % 4 === 0 || j === n - 1)
      .map(pt => new THREE.Vector2(pt.x - WALL, pt.y)).reverse();
    inner.push(new THREE.Vector2(FACE_R - 1.0, topY - 0.6));
    const innerG = new THREE.LatheGeometry(inner, 160);
    const im = new THREE.Mesh(innerG, innerMat); im.receiveShadow = true; group.add(im);
    const foot = new THREE.RingGeometry(40.0 - WALL, 40.0, 160, 1);
    foot.rotateX(Math.PI / 2); foot.translate(0, 0.02, 0);
    group.add(new THREE.Mesh(foot, innerMat));
    const under = new THREE.CircleGeometry(FACE_R - 0.9, 160);
    under.rotateX(Math.PI / 2); under.translate(0, topY - 0.6, 0);
    group.add(new THREE.Mesh(under, innerMat));
  }

  // ---------------- 4 đôi quai bện thừng ----------------
  onProgress(0.92, 'Đang dựng 4 đôi quai…'); await tick();
  const handleAngles = [];
  {
    const bc = document.createElement('canvas'); bc.width = 512; bc.height = 256;
    drawBraid(bc);
    const bm = processHeight(bc, { blur: 2, strength: 6, wrapX: true, seed: 5 });
    const nT = tex(bm.normalCanvas, false, anisotropy), cT = tex(bm.colorCanvas, true, anisotropy), rT = tex(bm.roughCanvas, false, anisotropy);
    for (const t of [nT, cT, rT]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    const hMat = new THREE.MeshStandardMaterial({ ...baseMat, map: cT, normalMap: nT, roughnessMap: rT, normalScale: new THREE.Vector2(1.6, 1.6) });

    // đường cong quai trong mặt phẳng (r, y) – ăn khớp thành ngoài, không xuyên vào lòng trống
    const RY = [[37.2, 45.4], [39.0, 44.9], [40.5, 43.0], [40.9, 40.2], [40.2, 37.6],
      [38.3, 35.6], [35.6, 34.6], [33.6, 34.7], [32.95, 35.1]];
    const curve2 = new THREE.CatmullRomCurve3(RY.map(([r, y]) => new THREE.Vector3(r, y, 0)));
    const SEG = 90, CS = 28, Wd = 1.65, Th = 0.55;
    const cpts = curve2.getSpacedPoints(SEG);
    const clen = curve2.getLength();
    for (let pair = 0; pair < 4; pair++) {
      const phi = pair * TAU / 4 + TAU / 8;
      handleAngles.push(phi);
      for (const side of [-1, 1]) {
        const ph = phi + side * 2.35 / 37;
        const c = Math.cos(ph), s = -Math.sin(ph);
        const pos = [], uv = [], idx = [];
        for (let a = 0; a <= SEG; a++) {
          const P = cpts[a], Pn = cpts[Math.min(SEG, a + 1)], Pp = cpts[Math.max(0, a - 1)];
          let tr = Pn.x - Pp.x, ty = Pn.y - Pp.y; const tl = Math.hypot(tr, ty); tr /= tl; ty /= tl;
          const nr = ty, ny = -tr;                      // pháp tuyến trong mặt phẳng (hướng ra)
          for (let b = 0; b <= CS; b++) {
            const ang = b / CS * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
            const ex = Math.sign(ca) * Math.pow(Math.abs(ca), 0.6) * Wd;   // ngang (tiếp tuyến trống)
            const ey = Math.sign(sa) * Math.pow(Math.abs(sa), 0.6) * Th;   // dày
            const r = P.x + nr * ey, y = P.y + ny * ey;
            // hướng tiếp tuyến của trống tại góc ph
            const tx = -Math.sin(ph), tz = -Math.cos(ph);
            pos.push(r * c + tx * ex, y, r * s + tz * ex);
            uv.push(a / SEG * clen / 3.2, 0.5 + ex / (2 * Wd) * 0.98);
          }
        }
        for (let a = 0; a < SEG; a++) for (let b = 0; b < CS; b++) {
          const i0 = a * (CS + 1) + b, i1 = i0 + CS + 1;
          idx.push(i0, i0 + 1, i1, i1, i0 + 1, i1 + 1);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, hMat); m.castShadow = m.receiveShadow = true; m.name = 'Quai';
        group.add(m);
      }
    }
  }
  onProgress(1, 'Hoàn tất'); await tick();

  return {
    group,
    info: { face: faceInfo, side: sideInfo, handles: handleAngles, rAt: prof.rAt },
  };
}

// Toạ độ 3D của một điểm trên mặt trống (θ theo hệ của hoa văn, r cm)
export function facePoint(theta, r) {
  return new THREE.Vector3(r * Math.cos(theta), HEIGHT + 0.2, -r * Math.sin(theta));
}
export function sidePoint(theta, y, rAt) {
  const r = rAt(y) + 0.3;
  return new THREE.Vector3(r * Math.cos(theta), y, -r * Math.sin(theta));
}
