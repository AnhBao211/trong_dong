// =====================================================================
//  Phòng trưng bày bảo tàng cho trống đồng Ngọc Lũ
//  Tường vữa màu đất nung, diềm hoa văn chim Lạc, sàn đá, bục sơn mài,
//  đèn rọi từ trần và bụi sáng lơ lửng. Đơn vị: cm (như mô hình trống).
// =====================================================================
import * as THREE from 'three';
import { chimLac, standingBird, drawFace } from './patterns.js';

const TAU = Math.PI * 2;
const FLOOR_Y = -14.06;

// ---------------------------- tiện ích -------------------------------
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function texFrom(c, renderer, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
// Rải đốm nhiễu nhẹ cho bề mặt vữa/đá
function speckle(ctx, w, h, n, seed, colors, rMin, rMax) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.globalAlpha = 0.04 + r() * 0.08;
    const rad = rMin + r() * (rMax - rMin);
    ctx.beginPath();
    ctx.arc(r() * w, r() * h, rad, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// Vẽ hình (mực trắng) lên canvas đen rồi đổi thành mặt nạ màu tuỳ chọn
function tintMask(src, rgb) {
  const w = src.width, h = src.height;
  const ctx = src.getContext('2d');
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i];
    d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = a;
  }
  ctx.putImageData(img, 0, 0);
  return src;
}

// ------------------------- tường bảo tàng ----------------------------
// Một đoạn tường (lặp 8 lần quanh phòng). Toạ độ v tính từ trên xuống.
const WALL_R = 300, WALL_H = 240, WALL_TOP = FLOOR_Y + WALL_H;
const vOf = y => (WALL_TOP - y) / WALL_H;

function drawWall(W, H) {
  const c = canvas(W, H), ctx = c.getContext('2d');
  const Y = y => vOf(y) * H;

  // nền vữa đất nung: tối dần lên trần
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#160f0b');
  g.addColorStop(0.25, '#2e1f16');
  g.addColorStop(0.55, '#55392a');
  g.addColorStop(0.84, '#4b3326');
  g.addColorStop(1.0, '#3a281d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 2600, 7, ['#000', '#7a5640', '#2a1b12'], 1, 7);

  // vệt sáng hình vỏ sò của đèn rọi tường
  ctx.globalCompositeOperation = 'lighter';
  const sx = W / 2, sy = Y(150);
  ctx.save();
  ctx.translate(sx, sy); ctx.scale(1, 1.55);
  const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, W * 0.42);
  rg.addColorStop(0, 'rgba(255, 196, 140, 0.30)');
  rg.addColorStop(0.45, 'rgba(220, 150, 95, 0.12)');
  rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(0, 0, W * 0.42, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';

  // tấm bảng trưng bày có bản dập mặt trống mờ
  {
    const x0 = W * 0.2, x1 = W * 0.8, y0 = Y(84), y1 = Y(30);
    ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(176, 141, 87, 0.55)'; ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12);
    const size = Math.round(Math.min(x1 - x0, y1 - y0) * 0.86);
    const face = canvas(size, size);
    drawFace(face);
    tintMask(face, [190, 152, 98]);
    ctx.globalAlpha = 0.32;
    ctx.drawImage(face, (x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size / 2);
    ctx.globalAlpha = 1;
  }

  // diềm hoa văn chim Lạc chạy quanh phòng
  {
    const y0 = Y(126), y1 = Y(98), bh = y1 - y0;
    ctx.fillStyle = '#2a1c13'; ctx.fillRect(0, y0, W, bh);
    ctx.fillStyle = '#8f6f43';
    ctx.fillRect(0, y0, W, 3); ctx.fillRect(0, y1 - 3, W, 3);
    ctx.fillRect(0, y0 + 8, W, 1.5); ctx.fillRect(0, y1 - 9.5, W, 1.5);

    const band = canvas(W, Math.round(bh)), bctx = band.getContext('2d');
    bctx.fillStyle = '#000'; bctx.fillRect(0, 0, W, band.height);
    bctx.lineCap = 'round'; bctx.lineJoin = 'round';
    const s = bh / 6.6, n = 4, step = W / n;
    for (let i = 0; i < n; i++) {
      for (const [fn, off, sc] of [[chimLac, 0.3, 1], [standingBird, 0.78, 1.05]]) {
        bctx.save();
        bctx.translate(i * step + step * off, band.height - bh * 0.17);
        bctx.scale(s * sc, -s * sc);
        fn(bctx);
        bctx.restore();
      }
    }
    tintMask(band, [196, 160, 104]);
    ctx.globalAlpha = 0.85;
    ctx.drawImage(band, 0, y0 + 1.5);
    ctx.globalAlpha = 1;
  }
  // gờ chỉ phía trên
  ctx.fillStyle = 'rgba(143, 111, 67, 0.55)';
  ctx.fillRect(0, Y(160), W, 2); ctx.fillRect(0, Y(157), W, 1);

  // ốp gỗ chân tường
  {
    const y0 = Y(24);
    const wg = ctx.createLinearGradient(0, y0, 0, H);
    wg.addColorStop(0, '#3b271a'); wg.addColorStop(1, '#1d130d');
    ctx.fillStyle = wg; ctx.fillRect(0, y0, W, H - y0);
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(0, y0, W, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, y0 + 4, W, 3);
    const r = rng(3);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) {
      const yy = y0 + 10 + r() * (H - y0 - 12);
      ctx.beginPath(); ctx.moveTo(0, yy);
      ctx.bezierCurveTo(W * 0.3, yy + r() * 6 - 3, W * 0.6, yy + r() * 6 - 3, W, yy);
      ctx.stroke();
    }
  }

  // cột gỗ ở mép mỗi đoạn tường
  for (const x of [0, W]) {
    const pw = W * 0.035;
    const pg = ctx.createLinearGradient(x - pw, 0, x + pw, 0);
    pg.addColorStop(0, '#1f150e'); pg.addColorStop(0.5, '#3d2a1c'); pg.addColorStop(1, '#1f150e');
    ctx.fillStyle = pg; ctx.fillRect(x - pw, 0, pw * 2, H);
  }
  return c;
}

// --------------------------- sàn đá ----------------------------------
function drawFloor(S) {
  const c = canvas(S, S), ctx = c.getContext('2d');
  const n = 4, t = S / n, r = rng(11);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const k = (r() - 0.5) * 10;
    ctx.fillStyle = `rgb(${54 + k}, ${45 + k}, ${37 + k})`;
    ctx.fillRect(i * t, j * t, t, t);
  }
  speckle(ctx, S, S, 5000, 5, ['#000', '#6d5c4b', '#211a14'], 0.6, 3.2);
  ctx.fillStyle = '#1c1611';
  for (let i = 0; i <= n; i++) {
    ctx.fillRect(i * t - 2, 0, 4, S);
    ctx.fillRect(0, i * t - 2, S, 4);
  }
  return c;
}

// ---------------- mặt bục tròn có đường khảm đồng --------------------
function drawDais(S, R) {
  const c = canvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#251e19'; ctx.fillRect(0, 0, S, S);
  speckle(ctx, S, S, 4000, 13, ['#000', '#5d4d3e'], 0.8, 3);
  const k = S / (2 * R);
  ctx.translate(S / 2, S / 2); ctx.scale(k, k);
  ctx.strokeStyle = ctx.fillStyle = '#a8864e';
  const ring = (rr, w = 0.22) => { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); };
  ring(56); ring(57.2, 0.12);
  // vạch răng lược
  ctx.lineWidth = 0.14; ctx.beginPath();
  for (let i = 0, N = 360; i < N; i++) {
    const a = i / N * TAU;
    ctx.moveTo(57.6 * Math.cos(a), 57.6 * Math.sin(a));
    ctx.lineTo(60.4 * Math.cos(a), 60.4 * Math.sin(a));
  }
  ctx.stroke();
  ring(60.8, 0.12);
  // vòng tròn tiếp tuyến
  {
    const rm = 66.5, cr = 2.2, N = 90;
    ctx.lineWidth = 0.16;
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, a2 = (i + 1) / N * TAU;
      const x = rm * Math.cos(a), y = rm * Math.sin(a);
      ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, cr * 0.4, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.moveTo((rm + cr) * Math.cos(a + 0.012), (rm + cr) * Math.sin(a + 0.012));
      ctx.lineTo((rm - cr) * Math.cos(a2 - 0.012), (rm - cr) * Math.sin(a2 - 0.012));
      ctx.stroke();
    }
  }
  ring(72.2, 0.12); ring(73.4);
  // dải chữ V
  {
    const r0 = 82, r1 = 86, N = 220;
    ctx.lineWidth = 0.16; ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, d = 0.6 * TAU / N;
      ctx.moveTo(r0 * Math.cos(a), r0 * Math.sin(a));
      ctx.lineTo(((r0 + r1) / 2) * Math.cos(a + d), ((r0 + r1) / 2) * Math.sin(a + d));
      ctx.lineTo(r1 * Math.cos(a), r1 * Math.sin(a));
    }
    ctx.stroke();
  }
  ring(81.3, 0.12); ring(86.8, 0.12); ring(90.5); ring(R - 0.8, 0.35);
  return c;
}

// --------------------- băng hoa văn quanh bục sơn mài -----------------
function drawPedestalBand(W, H) {
  const c = canvas(W, H), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#4a2418'); g.addColorStop(0.5, '#3a1b12'); g.addColorStop(1, '#2a130c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = ctx.fillStyle = '#c3a062';
  const yc = H * 0.5, h = H * 0.22, N = 72, d = W / N, cr = h * 0.42;
  ctx.fillRect(0, yc - h * 0.95, W, 2); ctx.fillRect(0, yc + h * 0.95 - 2, W, 2);
  ctx.lineWidth = 2;
  for (let i = 0; i < N; i++) {
    const x = i * d + d / 2;
    ctx.beginPath(); ctx.arc(x, yc, cr, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, yc, cr * 0.35, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + cr * 0.3, yc - cr); ctx.lineTo(x + d - cr * 0.3, yc + cr); ctx.stroke();
  }
  return c;
}

// --------------------------- bụi sáng --------------------------------
function dustSprite() {
  const c = canvas(64, 64), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,215,1)');
  g.addColorStop(0.35, 'rgba(255,225,180,0.45)');
  g.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return c;
}

// =====================================================================
export function buildMuseum(renderer) {
  const stage = new THREE.Group(); // sàn, bục, đế (ẩn khi xem lòng trống)
  const room = new THREE.Group();  // tường, đèn, bụi sáng
  stage.name = 'SanTrungBay'; room.name = 'PhongTrungBay';

  // ---- sàn đá ----
  {
    const t = texFrom(drawFloor(1024), renderer);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 2.6);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.58, metalness: 0.05, envMapIntensity: 0.35 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(WALL_R + 2, 96), m);
    floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; floor.receiveShadow = true;
    stage.add(floor);
  }

  // ---- bục tròn khảm đồng ----
  {
    const R = 96;
    const side = new THREE.MeshStandardMaterial({ color: 0x221b16, roughness: 0.5, metalness: 0.08 });
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 1.5, 4, 128, 1, true), side);
    dais.position.y = FLOOR_Y + 2; dais.receiveShadow = true;
    stage.add(dais);
    const top = new THREE.Mesh(new THREE.CircleGeometry(R, 128),
      new THREE.MeshStandardMaterial({ map: texFrom(drawDais(2048, R), renderer), roughness: 0.42, metalness: 0.18, envMapIntensity: 0.5 }));
    top.rotation.x = -Math.PI / 2; top.position.y = FLOOR_Y + 4.01; top.receiveShadow = true;
    stage.add(top);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(R, 0.35, 12, 160),
      new THREE.MeshStandardMaterial({ color: 0xa8864e, roughness: 0.35, metalness: 0.85 }));
    edge.rotation.x = Math.PI / 2; edge.position.y = FLOOR_Y + 4;
    stage.add(edge);
  }

  // ---- đế sơn mài đỏ son, viền vàng ----
  {
    const bandT = texFrom(drawPedestalBand(2048, 128), renderer);
    bandT.wrapS = THREE.RepeatWrapping;
    const lacquer = { roughness: 0.3, metalness: 0.05, clearcoat: 0.85, clearcoatRoughness: 0.18 };
    const sideMat = new THREE.MeshPhysicalMaterial({ ...lacquer, map: bandT });
    const capMat = new THREE.MeshPhysicalMaterial({ ...lacquer, color: 0x3b1c13 });
    const h = 10;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(51, 53, h, 128), [sideMat, capMat, capMat]);
    base.position.y = FLOOR_Y + 4 + h / 2; base.receiveShadow = true; base.castShadow = true;
    stage.add(base);
    const gold = new THREE.MeshStandardMaterial({ color: 0xc09a58, roughness: 0.3, metalness: 0.9 });
    for (const [r, y] of [[51.05, -0.2], [52.95, FLOOR_Y + 4.3]]) {
      const tr = new THREE.Mesh(new THREE.TorusGeometry(r, 0.28, 14, 160), gold);
      tr.rotation.x = Math.PI / 2; tr.position.y = y;
      stage.add(tr);
    }
  }

  // ---- tường vòng quanh phòng ----
  {
    const t = texFrom(drawWall(1024, 1024), renderer);
    t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1);
    const m = new THREE.MeshStandardMaterial({
      map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.32,
      roughness: 0.92, metalness: 0, side: THREE.BackSide,
    });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(WALL_R, WALL_R, WALL_H, 160, 1, true), m);
    wall.position.y = FLOOR_Y + WALL_H / 2;
    wall.rotation.y = TAU / 16; // để cột gỗ không nằm ngay sau trống ở góc nhìn chính
    room.add(wall);
    // trần tối
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(WALL_R, 64),
      new THREE.MeshBasicMaterial({ color: 0x0f0a07 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = WALL_TOP - 0.5;
    room.add(ceil);
  }

  // ---- đèn rọi từ trần xuống trống ----
  const spot = new THREE.SpotLight(0xffe0b5, 2.2, 0, 0.3, 0.75, 0);
  spot.position.set(26, 225, 34);
  spot.target.position.set(0, 18, 0);
  room.add(spot, spot.target);

  // ---- bụi sáng lơ lửng trong luồng đèn ----
  const N = 260, pos = new Float32Array(N * 3), seeds = new Float32Array(N);
  const r = rng(21);
  for (let i = 0; i < N; i++) {
    const a = r() * TAU, rad = Math.sqrt(r()) * 62;
    pos[i * 3] = Math.cos(a) * rad;
    pos[i * 3 + 1] = 70 + r() * 150;
    pos[i * 3 + 2] = Math.sin(a) * rad;
    seeds[i] = r() * 100;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(dustSprite()), size: 0.9, sizeAttenuation: true,
    transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
  }));
  room.add(dust);
  const base = pos.slice();

  function update(t) {
    const p = dg.attributes.position.array;
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      p[i * 3] = base[i * 3] + Math.sin(t * 0.13 + s) * 3.2;
      p[i * 3 + 1] = 70 + ((base[i * 3 + 1] - 70 + t * 0.9 * (0.4 + (s % 1))) % 150);
      p[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.11 + s * 1.3) * 3.2;
    }
    dg.attributes.position.needsUpdate = true;
  }

  return { stage, room, spot, update, background: 0x150f0b };
}
