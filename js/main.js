// =====================================================================
//  Trình xem 3D & Chế độ Tham quan bảo tàng – Trống đồng Ngọc Lũ (Three.js)
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { GLTFExporter } from '../lib/GLTFExporter.js';
import { buildDrum, HEIGHT } from './drum.js';
import { PROJECT_META, buildSlides } from './info.js';
import { buildMuseum } from './museum.js';

const $ = id => document.getElementById(id);

// ?capture=1 : chế độ chụp ảnh minh hoạ (nền trong suốt, ẩn giao diện & phòng)
const PARAMS = new URLSearchParams(window.location.search);
const CAPTURE = PARAMS.get('capture') === '1';
const NO_HUD = PARAMS.get('hud') === '0';
const EMBEDDED = window.parent !== window;
if (CAPTURE) document.body.classList.add('capture');
if (NO_HUD) document.body.classList.add('no-hud');
if (EMBEDDED) document.body.classList.add('embedded');

// ------------------------ Khởi tạo Three.js --------------------------
const wrap = $('canvas-wrap');
const renderer = new THREE.WebGLRenderer({
  antialias: true, alpha: true, preserveDrawingBuffer: CAPTURE, powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const museum = buildMuseum(renderer);
if (CAPTURE) {
  scene.background = null;
  renderer.setClearColor(0x000000, 0);
} else {
  scene.background = new THREE.Color(museum.background);
  scene.fog = new THREE.FogExp2(museum.background, 0.0013);
}

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.5, 900);
camera.position.set(106, 86, 108);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.target.set(0, 32, 0);
controls.minDistance = 26;
controls.maxDistance = 280;
controls.maxPolarAngle = Math.PI * 0.92; // cho phép nhìn xuống dưới đáy xem lòng trống
controls.autoRotate = !CAPTURE && !NO_HUD;
controls.autoRotateSpeed = 0.55;

// Môi trường phản xạ kim loại đồng (PMREM)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

// ------------------------ Hệ thống đèn bảo tàng ----------------------
const hemiLight = new THREE.HemisphereLight(0xf8eedc, 0x2e2219, 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
keyLight.position.set(85, 130, 75);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 20;
keyLight.shadow.camera.far = 320;
keyLight.shadow.camera.left = -70;
keyLight.shadow.camera.right = 70;
keyLight.shadow.camera.top = 75;
keyLight.shadow.camera.bottom = -70;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight);

// Đèn xiên nhẹ nhấn nổi hoa văn mặt trống & tang
const rakeLight = new THREE.DirectionalLight(0xffe5b8, 1.15);
rakeLight.position.set(-90, 88, -45);
scene.add(rakeLight);

// Đèn bổ trợ mặt trước-trái & mặt sau-phải để mọi góc quay đều sáng rõ
const fillLight = new THREE.DirectionalLight(0xf3e4c6, 0.95);
fillLight.position.set(70, 52, -95);
scene.add(fillLight);

// Đèn viền xanh nhẹ tôn dáng trống và lớp patina
const rimLight = new THREE.DirectionalLight(0xa3cec0, 0.9);
rimLight.position.set(-65, 42, 95);
scene.add(rimLight);

// Đèn hắt nhẹ từ dưới để nhìn rõ lòng trống rỗng khi xoay xuống đáy
const underLight = new THREE.PointLight(0xe5cfa0, 0.7, 180, 1.4);
underLight.position.set(0, -18, 0);
scene.add(underLight);

// ------------------------ Phòng trưng bày bảo tàng -------------------
// Sàn đá, bục khảm đồng, đế sơn mài (ẩn khi xem lòng trống) + tường, đèn rọi, bụi sáng
const pedestalGroup = museum.stage;
scene.add(pedestalGroup);
scene.add(museum.room);
if (CAPTURE) {
  pedestalGroup.visible = false;
  museum.room.visible = false;
  // mặt phẳng chỉ nhận bóng đổ để ảnh minh hoạ có bóng mềm dưới chân trống
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.28 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.receiveShadow = true;
  scene.add(catcher);
}

// ------------------------ Biến trạng thái ----------------------------
let drumGroup = null;
let slides = [];
let currentSlide = 0;
let isPresenting = false;
let showHotspots = true;
let brightMode = false;
let scriptFontSize = 16;
const hotspotEls = [];

// Camera flight animation
let camAnim = null;
function flyTo(pos, target, duration = 1050, onDone = null) {
  camAnim = {
    t0: performance.now(),
    dur: duration,
    p0: camera.position.clone(),
    p1: pos.clone(),
    g0: controls.target.clone(),
    g1: target.clone(),
    onDone,
  };
}
controls.addEventListener('start', () => {
  camAnim = null; // người dùng tự xoay → nhường điều khiển ngay
  if (controls.autoRotate) setAutoRotate(false);
});

// ------------------------ Toast thông báo ----------------------------
let toastTimer = null;
function showToast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ------------------------ Điền thông tin dự án -----------------------
function renderMeta() {
  $('team-names').textContent = PROJECT_META.members.join(' · ');
  $('loader-members').textContent = `Nhóm thực hiện: ${PROJECT_META.members.join(' · ')}`;

  const specList = $('spec-list');
  specList.innerHTML = PROJECT_META.specs
    .map(s => `<div class="spec-row"><strong>${s.label}</strong><span>${s.value}</span></div>`)
    .join('');

  $('modal-members').innerHTML = PROJECT_META.members.map(m => `<li>${m}</li>`).join('');
  $('modal-sources').innerHTML = PROJECT_META.sources
    .map(s => s.url
      ? `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`
      : `<li>${s.name}</li>`)
    .join('');
}

// ------------------------ Điểm chú thích 3D --------------------------
function createHotspots() {
  const layer = $('hotspots-layer');
  layer.innerHTML = '';
  hotspotEls.length = 0;

  slides.forEach((s, idx) => {
    if (!s.hotspot) return;
    const btn = document.createElement('button');
    btn.className = 'hotspot';
    btn.type = 'button';
    btn.title = `${idx + 1}. ${s.title}`;
    btn.innerHTML = `<span class="hs-num">${idx + 1}</span><span class="hs-label">${s.short}</span>`;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openPresentation(idx);
    });
    layer.appendChild(btn);
    hotspotEls.push({ el: btn, pos: s.hotspot.clone(), slideIndex: idx });
  });
}

const tmpV = new THREE.Vector3();
const drumCenter = new THREE.Vector3(0, 32, 0);
function updateHotspots() {
  if (!hotspotEls.length) return;
  const w = window.innerWidth, h = window.innerHeight;
  const camDist = camera.position.distanceTo(drumCenter);

  for (const hs of hotspotEls) {
    if (!showHotspots) {
      hs.el.classList.add('hidden');
      continue;
    }
    tmpV.copy(hs.pos).project(camera);
    if (tmpV.z > 1) {
      hs.el.classList.add('hidden');
      continue;
    }
    hs.el.classList.remove('hidden');
    const sx = (tmpV.x * 0.5 + 0.5) * w;
    const sy = (-tmpV.y * 0.5 + 0.5) * h;
    hs.el.style.left = `${sx.toFixed(1)}px`;
    hs.el.style.top = `${sy.toFixed(1)}px`;

    // Làm mờ nhẹ các điểm nằm phía mặt khuất của trống
    const ptDist = camera.position.distanceTo(hs.pos);
    const occluded = ptDist > camDist + 16;
    hs.el.classList.toggle('occluded', occluded && !(isPresenting && currentSlide === hs.slideIndex));
    hs.el.classList.toggle('active', isPresenting && currentSlide === hs.slideIndex);
  }
}

// ------------------------ Chế độ Tham quan ---------------------------
function renderStepDots() {
  const wrapDots = $('pres-steps');
  wrapDots.innerHTML = slides
    .map((s, i) => `<button class="step-dot" type="button" data-i="${i}" title="${i + 1}. ${s.short}">${i + 1}</button>`)
    .join('');
  wrapDots.querySelectorAll('.step-dot').forEach(btn => {
    btn.addEventListener('click', () => goSlide(Number(btn.dataset.i)));
  });
}

function goSlide(index) {
  if (!slides.length) return;
  currentSlide = Math.max(0, Math.min(slides.length - 1, index));
  const s = slides[currentSlide];

  $('pres-tag').textContent = s.tag;
  $('pres-title').textContent = s.title;
  $('pres-points').innerHTML = s.points.map(p => `<li>${p}</li>`).join('');
  $('pres-script').textContent = s.script;
  $('pres-progress-fill').style.width = `${((currentSlide + 1) / slides.length) * 100}%`;

  const dots = $('pres-steps').querySelectorAll('.step-dot');
  dots.forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
    d.classList.toggle('done', i < currentSlide);
  });

  $('btn-prev').disabled = currentSlide === 0;
  $('btn-prev').style.opacity = currentSlide === 0 ? '0.45' : '1';
  $('btn-next').textContent = currentSlide === slides.length - 1 ? 'Quay lại đầu ↺' : 'Tiếp theo ▸';

  // Di chuyển bệ & camera
  pedestalGroup.visible = !CAPTURE;
  setAutoRotate(false);
  clearCamActive();
  flyTo(s.camPos, s.target, 1050, () => {
    if (s.autoRotate) setAutoRotate(true);
  });
  $('pres-body').scrollTop = 0;
}

function openPresentation(index = 0) {
  isPresenting = true;
  document.body.classList.add('presenting');
  $('pres-panel').classList.add('open');
  $('btn-present').classList.add('active');
  $('btn-present-label').textContent = 'Đang tham quan';
  goSlide(index);
}

function closePresentation() {
  isPresenting = false;
  document.body.classList.remove('presenting');
  $('pres-panel').classList.remove('open');
  $('btn-present').classList.remove('active');
  $('btn-present-label').textContent = 'Tham quan';
}

// ------------------------ Góc nhìn nhanh & Điều khiển ----------------
function setAutoRotate(on) {
  controls.autoRotate = on;
  $('btn-rotate').classList.toggle('active', on);
}

function clearCamActive() {
  document.querySelectorAll('.cam-bar [data-view]').forEach(b => b.classList.remove('active'));
}

const CAM_VIEWS = {
  hero:   { pos: new THREE.Vector3(106, 86, 108), target: new THREE.Vector3(0, 32, 0), pedestal: true },
  face:   { pos: new THREE.Vector3(0, 186, 8),    target: new THREE.Vector3(0, HEIGHT, 0), pedestal: true },
  side:   { pos: new THREE.Vector3(134, 34, 24),  target: new THREE.Vector3(0, 31, 0), pedestal: true },
  handle: { pos: new THREE.Vector3(64, 41, 64),   target: new THREE.Vector3(24, 39, 24), pedestal: true },
  inside: { pos: new THREE.Vector3(58, -44, 58),  target: new THREE.Vector3(0, 26, 0), pedestal: false },
};

function setView(name) {
  const v = CAM_VIEWS[name];
  if (!v) return;
  clearCamActive();
  const btn = document.querySelector(`.cam-bar [data-view="${name}"]`);
  if (btn) btn.classList.add('active');
  pedestalGroup.visible = v.pedestal && !CAPTURE;
  setAutoRotate(false);
  flyTo(v.pos, v.target, 900);
}

function toggleLighting() {
  brightMode = !brightMode;
  $('btn-light').classList.toggle('active', brightMode);
  if (brightMode) {
    renderer.toneMappingExposure = 1.62;
    hemiLight.intensity = 1.3;
    keyLight.intensity = 3.1;
    rakeLight.intensity = 1.65;
    fillLight.intensity = 1.4;
    rimLight.intensity = 1.25;
    showToast('Chế độ ánh sáng rõ (dễ soi hoa văn)');
  } else {
    renderer.toneMappingExposure = 1.28;
    hemiLight.intensity = 0.85;
    keyLight.intensity = 2.5;
    rakeLight.intensity = 1.15;
    fillLight.intensity = 0.95;
    rimLight.intensity = 0.9;
    showToast('Chế độ ánh sáng bảo tàng');
  }
}

function exportGLB() {
  if (!drumGroup) return;
  showToast('Đang xuất file mô hình 3D (.glb)…', 4000);
  const exporter = new GLTFExporter();
  exporter.parse(
    drumGroup,
    result => {
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'trong-dong-ngoc-lu.glb';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast('Đã tải xuống trong-dong-ngoc-lu.glb');
    },
    err => {
      console.error(err);
      showToast('Lỗi khi xuất file .glb');
    },
    { binary: true }
  );
}

// ------------------------ Gắn sự kiện UI -----------------------------
function bindEvents() {
  $('btn-present').addEventListener('click', () => {
    if (isPresenting) closePresentation();
    else openPresentation(currentSlide);
  });
  $('btn-pres-close').addEventListener('click', closePresentation);
  $('btn-prev').addEventListener('click', () => goSlide(currentSlide - 1));
  $('btn-next').addEventListener('click', () => {
    if (currentSlide >= slides.length - 1) goSlide(0);
    else goSlide(currentSlide + 1);
  });

  // Cỡ chữ & ẩn hiện phần thuyết minh
  $('btn-font-dec').addEventListener('click', () => {
    scriptFontSize = Math.max(13, scriptFontSize - 1.5);
    document.documentElement.style.setProperty('--script-size', `${scriptFontSize}px`);
  });
  $('btn-font-inc').addEventListener('click', () => {
    scriptFontSize = Math.min(24, scriptFontSize + 1.5);
    document.documentElement.style.setProperty('--script-size', `${scriptFontSize}px`);
  });
  $('btn-toggle-script').addEventListener('click', () => {
    const box = $('script-box');
    const collapsed = box.classList.toggle('collapsed');
    $('btn-toggle-script').textContent = collapsed ? 'Hiện thuyết minh' : 'Ẩn thuyết minh';
  });

  // Camera bar
  document.querySelectorAll('.cam-bar [data-view]').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });
  $('btn-rotate').addEventListener('click', () => setAutoRotate(!controls.autoRotate));
  $('btn-hotspots').addEventListener('click', () => {
    showHotspots = !showHotspots;
    $('btn-hotspots').classList.toggle('active', showHotspots);
  });
  $('btn-light').addEventListener('click', toggleLighting);
  $('btn-info').addEventListener('click', () => $('info-modal').classList.add('open'));
  $('btn-modal-close').addEventListener('click', () => $('info-modal').classList.remove('open'));
  $('info-modal').addEventListener('click', e => {
    if (e.target === $('info-modal')) $('info-modal').classList.remove('open');
  });
  $('btn-export').addEventListener('click', exportGLB);

  // Quay về trang giới thiệu (đóng lớp phủ nếu đang mở trong trang chủ)
  $('btn-home').addEventListener('click', () => {
    if (EMBEDDED) window.parent.postMessage({ type: 'close-3d' }, '*');
    else window.location.href = 'index.html';
  });

  // Phím tắt điều hướng điểm tham quan
  window.addEventListener('keydown', e => {
    if ($('info-modal').classList.contains('open')) {
      if (e.key === 'Escape') $('info-modal').classList.remove('open');
      return;
    }
    if (!isPresenting) return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      goSlide(currentSlide >= slides.length - 1 ? 0 : currentSlide + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goSlide(currentSlide - 1);
    } else if (e.key === 'Escape') {
      closePresentation();
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// ------------------------ Vòng lặp render ----------------------------
function animate() {
  requestAnimationFrame(animate);
  if (camAnim) {
    const t = Math.min(1, (performance.now() - camAnim.t0) / camAnim.dur);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(camAnim.p0, camAnim.p1, e);
    controls.target.lerpVectors(camAnim.g0, camAnim.g1, e);
    if (t >= 1) {
      const done = camAnim.onDone;
      camAnim = null;
      if (done) done();
    }
  }
  controls.update();
  if (!CAPTURE) museum.update(performance.now() / 1000);
  renderer.render(scene, camera);
  updateHotspots();
}

// ------------------------ Khởi chạy ----------------------------------
async function init() {
  renderMeta();
  bindEvents();
  animate();

  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  try {
    const res = await buildDrum({
      quality: isMobile ? 'standard' : 'high',
      anisotropy: maxAniso,
      onProgress: (p, msg) => {
        $('loader-fill').style.width = `${Math.round(p * 100)}%`;
        $('loader-status').textContent = msg;
      },
    });
    drumGroup = res.group;
    scene.add(drumGroup);

    slides = buildSlides(res.info);
    createHotspots();
    renderStepDots();

    // Hỗ trợ tham số URL (?view=face|side|handle|inside, ?slide=1..10, ?hotspots=0, ?light=bright)
    const params = new URLSearchParams(window.location.search);
    if (params.get('hotspots') === '0') {
      showHotspots = false;
      $('btn-hotspots').classList.remove('active');
    }
    if (params.get('light') === 'bright') toggleLighting();
    const qSlide = params.get('slide');
    const qView = params.get('view');
    if (qSlide !== null && !Number.isNaN(Number(qSlide))) {
      const idx = Math.max(0, Math.min(slides.length - 1, Number(qSlide) - 1));
      openPresentation(idx);
      const s = slides[idx];
      camAnim = null;
      camera.position.copy(s.camPos);
      controls.target.copy(s.target);
      controls.update();
    } else if (qView && CAM_VIEWS[qView]) {
      setView(qView);
      const v = CAM_VIEWS[qView];
      camAnim = null;
      camera.position.copy(v.pos);
      controls.target.copy(v.target);
      controls.update();
    }
    // Camera tuỳ chọn cho ảnh minh hoạ: ?cam=x,y,z&tgt=x,y,z
    const qCam = params.get('cam'), qTgt = params.get('tgt');
    if (qCam && qTgt) {
      setAutoRotate(false);
      camAnim = null;
      camera.position.fromArray(qCam.split(',').map(Number));
      controls.target.fromArray(qTgt.split(',').map(Number));
      controls.update();
    }
    if (CAPTURE) setAutoRotate(false);

    // Lưu tham chiếu để debug nếu cần
    window.__DRUM_APP__ = { scene, camera, controls, drumGroup, slides, openPresentation, goSlide, setView };

    // Ẩn màn hình chờ ngay khi dựng xong
    $('loader').classList.add('hidden');
  } catch (err) {
    console.error(err);
    $('loader-status').textContent = 'Không thể khởi tạo mô hình 3D: ' + err.message;
  }
}

init();

