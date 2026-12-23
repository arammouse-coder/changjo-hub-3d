// 콘텐츠라이브러리&숍 — 뷰어
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStructure } from './structure.js';

const params = new URLSearchParams(location.search);
const cutId = params.get('cut');
const CUT_MODE = !!cutId;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: CUT_MODE });
renderer.setPixelRatio(CUT_MODE ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 500);
camera.position.set(40, 28, 5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(10, -2, -24);
controls.enabled = !CUT_MODE;

// ───── 조명 ─────
const hemi = new THREE.HemisphereLight(0xe6eef6, 0x8c8478, 0.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3e2, 3.0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera;
sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 160;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.target.position.set(11, -2, -24);
scene.add(sun, sun.target);

// 실내 보조광 (그림자 없음)
const interiorLights = [];
function addPoint(x, y, z, base) {
  const l = new THREE.PointLight(0xfff1dd, base, 16, 1.6);
  l.position.set(x, y, z);
  l.userData.base = base;
  scene.add(l);
  interiorLights.push(l);
}
// B1 (FL -5.4, 천장 -3.0) 라이브러리 띠 x -0.6~23.7, Z -36~-27.3
for (const x of [6, 11, 16, 21]) addPoint(x, -2.8, -31.6, 8);
// 1F (FL 0, 천장 2.49)
for (const x of [4, 11.5]) for (const z of [-14, -20, -26]) addPoint(x, 3.0, z, 10);
addPoint(13, 3.0, -32, 10); addPoint(20, 3.0, -31.5, 8);
addPoint(4, 1.2, -31.5, 7); // 계단 보이드

// ───── 하늘 배경 ─────
function gradientTex(top, bottom) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const SKY = {
  낮: gradientTex('#a9c6df', '#eef1f2'),
  '해 질 녘': gradientTex('#3d3f6b', '#f0a070'),
};

let currentTime = '낮';
export function setTime(t = '낮') {
  currentTime = t;
  if (t === '해 질 녘') {
    scene.background = SKY['해 질 녘'];
    sun.color.set(0xff9a5c); sun.intensity = 1.3;
    sun.position.set(-38, 9, 22);
    hemi.color.set(0x8f8fc0); hemi.groundColor.set(0x5a4a40); hemi.intensity = 0.3;
    scene.environmentIntensity = 0.35;
    renderer.toneMappingExposure = 0.95;
    for (const l of interiorLights) { l.color.set(0xffc58f); l.intensity = l.userData.base * 2.0; }
  } else {
    scene.background = SKY['낮'];
    sun.color.set(0xfff3e2); sun.intensity = 3.0;
    sun.position.set(32, 42, 30);
    hemi.color.set(0xe6eef6); hemi.groundColor.set(0x8c8478); hemi.intensity = 0.45;
    scene.environmentIntensity = 0.55;
    renderer.toneMappingExposure = 0.92;
    for (const l of interiorLights) { l.color.set(0xfff1dd); l.intensity = l.userData.base; }
  }
  sun.position.add(sun.target.position);
}
setTime('낮');

// ───── 골조 ─────
const loadingEl = document.createElement('div');
loadingEl.textContent = '모델 불러오는 중…';
loadingEl.style.cssText = 'position:fixed;right:24px;bottom:20px;font:12px sans-serif;color:#555;';
if (!CUT_MODE) document.body.appendChild(loadingEl);
const info = await buildStructure(scene, renderer);
loadingEl.remove();

// ───── 가시성/뷰 ─────
const TOGGLES = ['F1Group', 'F1Ceiling', 'B1Ceiling', 'B1Group', 'StairGroup', 'ExteriorGroup'];
function setVisible(map = {}) {
  for (const n of TOGGLES) {
    const o = scene.getObjectByName(n);
    if (o) o.visible = map[n] !== undefined ? map[n] : true;
  }
  // F1Ceiling 은 이름이 같은 객체가 하나뿐
}
const VIEWS = {
  all: { label: '전체', pos: [40, 28, 5], target: [10, -2, -24], fov: 45, hide: ['F1Ceiling'] },
  B1: { label: 'B1 상상케이브', pos: [26, 12, -12], target: [11, -5.4, -31.5], fov: 45, hide: ['F1Group', 'B1Ceiling', 'ExteriorGroup'] },
  F1: { label: '1F 컬쳐고멧', pos: [36, 22, 4], target: [9, 0, -24], fov: 45, hide: ['F1Ceiling'] },
  stair: { label: '계단', pos: [10.2, 1.7, -31.2], target: [3.0, -3.6, -32.8], fov: 60, hide: [] },
  B1in: { label: 'B1 실내', pos: [21.5, -3.8, -28.4], target: [5, -4.2, -33], fov: 64, hide: [] },
  F1in: { label: '1F 실내', pos: [16.5, 1.6, -12.5], target: [4, 1.0, -30], fov: 64, hide: [] },
};

let anim = null;
function applyHide(hide = []) {
  const m = {};
  for (const n of hide) m[n] = false;
  setVisible(m);
}
function goView(v, instant = false) {
  applyHide(v.hide);
  if (v.time) setTime(v.time);
  const toPos = new THREE.Vector3(...v.pos), toTgt = new THREE.Vector3(...v.target);
  const toFov = v.fov || 50;
  if (instant) {
    camera.position.copy(toPos); controls.target.copy(toTgt); camera.fov = toFov;
    camera.updateProjectionMatrix(); camera.lookAt(toTgt);
    anim = null; return;
  }
  anim = { t: 0, fromPos: camera.position.clone(), fromTgt: controls.target.clone(), fromFov: camera.fov, toPos, toTgt, toFov };
}

// ───── UI ─────
const ui = document.getElementById('ui');
if (CUT_MODE && ui) ui.style.display = 'none';
const viewBar = document.getElementById('views');
if (viewBar) {
  for (const [k, v] of Object.entries(VIEWS)) {
    const b = document.createElement('button');
    b.textContent = v.label; b.dataset.view = k;
    b.onclick = () => { setTime('낮'); goView(v); };
    viewBar.appendChild(b);
  }
}
const timeBtn = document.getElementById('timeBtn');
if (timeBtn) timeBtn.onclick = () => { setTime(currentTime === '낮' ? '해 질 녘' : '낮'); timeBtn.textContent = currentTime; };

// ───── WASD ─────
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; });
addEventListener('keyup', (e) => { keys[e.code] = false; });
const tmpF = new THREE.Vector3(), tmpR = new THREE.Vector3();
function walk(dt) {
  const sp = (keys.ShiftLeft ? 9 : 4) * dt;
  camera.getWorldDirection(tmpF); tmpF.y = 0; tmpF.normalize();
  tmpR.crossVectors(tmpF, camera.up).normalize();
  const mv = new THREE.Vector3();
  if (keys.KeyW) mv.add(tmpF); if (keys.KeyS) mv.sub(tmpF);
  if (keys.KeyD) mv.add(tmpR); if (keys.KeyA) mv.sub(tmpR);
  if (keys.KeyE) mv.y += 1; if (keys.KeyQ) mv.y -= 1;
  if (mv.lengthSq() > 0) {
    mv.normalize().multiplyScalar(sp);
    camera.position.add(mv); controls.target.add(mv);
  }
}

// ───── 리사이즈 ─────
addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ───── 선택 모듈 (interior.js / cuts.js) ─────
const optional = import.meta.glob(['./interior.js', './cuts.js']);
let interiorUpdate = null;
let interiorApi = null;
let CUTS = [];

async function init() {
  if (optional['./interior.js'] && !params.has('shell')) { // ?shell → 골조만
    try {
      const mod = await optional['./interior.js']();
      if (mod.buildInterior) {
        const r = await mod.buildInterior(scene, info, { setTime, renderer, camera });
        if (r && typeof r.update === 'function') interiorUpdate = r.update;
        interiorApi = r;
      }
    } catch (e) { console.error('interior.js 오류', e); }
  }
  if (optional['./cuts.js']) {
    try { const mod = await optional['./cuts.js'](); CUTS = mod.CUTS || mod.default || []; } catch (e) { console.error('cuts.js 오류', e); }
  }
  const cutsEl = document.getElementById('cuts');
  if (cutsEl && !CUT_MODE) {
    for (const c of CUTS) {
      const b = document.createElement('button');
      b.textContent = `${String(c.no).padStart(2, '0')} ${c.title} · ${c.time}`;
      b.title = c.seen || '';
      b.onclick = () => goView(c);
      cutsEl.appendChild(b);
    }
  }
  if (CUT_MODE && cutId.startsWith('plan_')) {
    await planMode(cutId.slice(5));
    return;
  }
  if (CUT_MODE) {
    let c = CUTS.find((x) => String(x.id) === cutId || String(x.no) === cutId) || VIEWS[cutId];
    if (!c && params.get('cam')) { // ?cut=dbg&cam=x,y,z,tx,ty,tz,fov&hide=a,b
      const v = params.get('cam').split(',').map(Number);
      c = { pos: v.slice(0, 3), target: v.slice(3, 6), fov: v[6] || 60, hide: (params.get('hide') || '').split(',').filter(Boolean) };
    }
    if (c) { setTime(c.time || '낮'); goView(c, true); if (interiorApi && interiorApi.setState) interiorApi.setState(c.state || null); }
    else console.warn('cut not found', cutId);
    let frames = 0;
    const tick = () => {
      camera.lookAt(controls.target);
      if (interiorUpdate) interiorUpdate(0.016, frames * 0.016);
      renderer.render(scene, camera);
      if (++frames >= 8) { window.__ready = true; return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } else {
    goView(VIEWS.all, true);
    renderer.setAnimationLoop(loop);
  }
}

// ───── 평면 배치도 (탑뷰 정사영 + SVG 오버레이) ─────
async function planMode(lv) {
  const is1F = lv === '1F';
  const zones = ((interiorApi && interiorApi.zones) || []).filter((z) => z.lv === lv);
  // 가시성 / 단면 높이
  applyHide(is1F ? ['F1Ceiling', 'B1Group', 'ExteriorGroup'] : ['F1Group', 'B1Ceiling', 'ExteriorGroup']);
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), is1F ? 1.8 : -3.6)];
  scene.background = new THREE.Color(0xffffff);
  scene.environmentIntensity = 0.9;
  hemi.intensity = 1.1; hemi.color.set(0xffffff); hemi.groundColor.set(0xdddddd);
  sun.intensity = 1.6; sun.position.set(14, 60, -20); sun.target.position.set(11, -2, -26); sun.castShadow = false;
  renderer.toneMappingExposure = 1.0;
  const W = innerWidth, H = innerHeight;
  const ppm = is1F ? 37.2 : 60; // px per m
  const cx = is1F ? 22.7 : 11.5, cz = is1F ? -24.34 : -29.83;
  const hw = W / ppm / 2, hh = H / ppm / 2;
  const cam = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 1, 200);
  cam.position.set(cx, 80, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  for (let i = 0; i < 4; i++) renderer.render(scene, cam);
  const px = (x, z) => [(x - (cx - hw)) * ppm, (z - (cz - hh)) * ppm];

  // SVG
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  svg.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;font-family:"Malgun Gothic","Pretendard",sans-serif';
  const el = (tag, attrs, parent = svg, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; parent.appendChild(e); return e; };
  const defs = el('defs', {});
  const pat = el('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#888', 'stroke-width': 1.2 }, pat);

  // 계단
  const stairRects = is1F
    ? [[-0.2, 7.9, -35.7, -27.5, '계단 보이드', true], [5.7, 7.6, -35.2, -33.9, '상부 런 ↓']]
    : [[4.05, 6.3, -35.2, -34.0, '마지막 런 ↓'], [-0.1, 4.05, -35.6, -31.0, '']];
  for (const [x0, x1, z0, z1, t, dash] of stairRects) {
    const [a, b] = px(x0, z0), [c, d] = px(x1, z1);
    el('rect', { x: a, y: b, width: c - a, height: d - b, fill: 'url(#hatch)', 'fill-opacity': dash ? 0.25 : 0.6, stroke: '#555', 'stroke-width': 1.2, 'stroke-dasharray': dash ? '6 4' : '' });
  }
  // 존 하이라이트
  const labels = [];
  for (const zn of zones) {
    const s = zn.shape; let lx, ly;
    const fill = zn.clear ? 'url(#hatch)' : zn.axis ? '#2ECDD0' : '#2ECDD0';
    const fo = zn.clear ? 0.5 : zn.axis ? 0.12 : 0.32;
    const stroke = zn.clear ? '#777' : '#10a7aa';
    if (s.r) {
      const [a, b] = px(s.r[0], s.r[2]), [c, d] = px(s.r[1], s.r[3]);
      el('rect', { x: a, y: b, width: Math.max(2, c - a), height: Math.max(2, d - b), fill, 'fill-opacity': fo, stroke, 'stroke-width': zn.entry ? 4 : 1.6, 'stroke-dasharray': zn.axis ? '8 5' : '' });
      lx = (a + c) / 2; ly = (b + d) / 2;
    } else if (s.c) {
      const [a, b] = px(s.c[0], s.c[1]);
      el('circle', { cx: a, cy: b, r: s.c[2] * ppm, fill, 'fill-opacity': fo, stroke, 'stroke-width': 1.6 });
      lx = a; ly = b;
    }
    if (zn.extra) { const [a, b] = px(zn.extra.r[0], zn.extra.r[2]), [c, d] = px(zn.extra.r[1], zn.extra.r[3]); el('rect', { x: a, y: b, width: c - a, height: d - b, fill: 'none', stroke: '#f07a1f', 'stroke-width': 1.6, 'stroke-dasharray': '7 4' }); }
    labels.push({ zn, lx, ly });
  }
  // 기둥
  for (const c of (info.columns || [])) {
    const has = is1F ? c.levels.includes('F1') : c.levels.includes('B1');
    if (!has) continue;
    const [a, b] = px(c.x - c.w / 2, -c.y - c.d / 2);
    el('rect', { x: a, y: b, width: Math.max(4, c.w * ppm), height: Math.max(4, c.d * ppm), fill: '#222' });
  }
  // 창호 (바닥부터 시작하는 유리)
  const FL = is1F ? 0 : -5.4;
  for (const g of (info.glass || [])) {
    let [x0, x1, y0, y1, z0] = g.bbox;
    const cl = (v, a, b) => Math.min(b, Math.max(a, v));
    const [ya, yb] = is1F ? [11.2, 36.2] : [27.2, 36.2];
    x0 = cl(x0, -0.8, 24.2); x1 = cl(x1, -0.8, 24.2); y0 = cl(y0, ya, yb); y1 = cl(y1, ya, yb);
    if ((g.level === 'F1') !== is1F || g.level === 'ST' || z0 > FL + 1.2 || z0 < FL - 0.5) continue;
    if (x1 - x0 < 0.3 && y1 - y0 < 0.3) continue;
    const [a, b] = px(x0, -y0), [c, d] = px(x1, -y1);
    el('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#1CA9FC', 'stroke-width': 4, 'stroke-linecap': 'butt', opacity: 0.85 });
  }
  // 라벨 (번호 원)
  for (const { zn, lx, ly } of labels) {
    if (!zn.no) {
      const t = el('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', 'font-size': 12, fill: '#444', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 3 }, svg, zn.name);
      if (zn.entry) { t.setAttribute('y', ly + 22); t.textContent = '▲ ' + zn.name; t.setAttribute('font-weight', 700); }
      if (zn.axis) { t.setAttribute('y', ly + 4); }
      continue;
    }
    el('circle', { cx: lx, cy: ly, r: 12, fill: '#0f8f92', stroke: '#fff', 'stroke-width': 2 });
    el('text', { x: lx, y: ly + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#fff' }, svg, zn.no);
  }
  // 범례 / 제목
  const LX = is1F ? 1090 : 60, LY = is1F ? 70 : 790;
  el('text', { x: LX, y: LY, 'font-size': 30, 'font-weight': 800, fill: '#111' }, svg, is1F ? '1F 컬쳐고멧 — 존 배치도' : 'B1 상상케이브 — 존 배치도');
  el('text', { x: LX, y: LY + 26, 'font-size': 14, fill: '#666' }, svg, is1F ? 'SketchUp 골조 기준 · 탑뷰 정사영(천장 숨김, 단면 FL+1.8m) · FL 0 / 천장 3.5' : 'SketchUp 골조 기준 · 탑뷰 정사영(천장 숨김, 단면 FL+1.8m) · FL −5.4 / 천장 −2.4');
  const numbered = zones.filter((z) => z.no).sort((a, b) => a.no - b.no);
  const total = numbered.reduce((s, z) => s + (z.books || 0), 0);
  numbered.forEach((zn, i) => {
    const col = is1F ? 0 : Math.floor(i / 5), row = is1F ? i : i % 5;
    const x = LX + col * 640, y = LY + 70 + row * (is1F ? 34 : 34);
    el('circle', { cx: x + 12, cy: y - 5, r: 12, fill: '#0f8f92' });
    el('text', { x: x + 12, y: y, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#fff' }, svg, zn.no);
    el('text', { x: x + 34, y: y, 'font-size': 17, fill: '#222' }, svg, zn.name);
    if (zn.books) el('text', { x: x + (is1F ? 600 : 600), y: y, 'text-anchor': 'end', 'font-size': 15, fill: '#0f8f92', 'font-weight': 700 }, svg, zn.books.toLocaleString() + '권');
  });
  const ly2 = is1F ? LY + 70 + numbered.length * 34 + 10 : LY + 70 + 5 * 34 + 4;
  const sumTxt = is1F ? `1F 진열 합계 ${total.toLocaleString()}권 (+반올림 → 16,000) · 하부 서랍 스톡 4,000 (바·기둥 하부)` : `B1 진열 합계 ${total.toLocaleString()}권 (+기타 450 → 8,000) · 하부 서랍 스톡 2,000 (계단식 라이저·패널벽 내부) · 전체 30,000권`;
  el('text', { x: LX, y: ly2, 'font-size': 15, fill: '#333', 'font-weight': 700 }, svg, sumTxt);
  // 범례 기호
  const lg = is1F ? [LX, ly2 + 40] : [LX + 1310, LY + 70];
  const items = [['zone', '존 (#2ECDD0)'], ['col', '구조 기둥'], ['glass', '창호 / 유리'], ['stair', '계단 / 비움'], ['dash', '캐노피 (상부)']];
  items.forEach(([k, t], i) => {
    const x = lg[0] + (is1F ? (i % 3) * 200 : 0), y = lg[1] + (is1F ? Math.floor(i / 3) * 30 : i * 30);
    if (k === 'zone') el('rect', { x, y: y - 14, width: 26, height: 16, fill: '#2ECDD0', 'fill-opacity': 0.4, stroke: '#10a7aa' });
    if (k === 'col') el('rect', { x: x + 6, y: y - 14, width: 14, height: 14, fill: '#222' });
    if (k === 'glass') el('line', { x1: x, y1: y - 6, x2: x + 26, y2: y - 6, stroke: '#1CA9FC', 'stroke-width': 4 });
    if (k === 'stair') el('rect', { x, y: y - 14, width: 26, height: 16, fill: 'url(#hatch)', stroke: '#555' });
    if (k === 'dash') el('rect', { x, y: y - 14, width: 26, height: 16, fill: 'none', stroke: '#f07a1f', 'stroke-dasharray': '5 3', 'stroke-width': 1.6 });
    el('text', { x: x + 34, y, 'font-size': 14, fill: '#333' }, svg, t);
  });
  // 방위 / 축척
  const [nx, ny] = is1F ? [1840, 990] : [1850, 1010];
  el('path', { d: `M${nx} ${ny - 34} L${nx - 12} ${ny} L${nx} ${ny - 8} L${nx + 12} ${ny} Z`, fill: '#111' });
  el('text', { x: nx, y: ny + 20, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700 }, svg, 'N');
  const [sx, sy] = is1F ? [1560, 1000] : [1530, 1020];
  el('rect', { x: sx, y: sy - 8, width: 5 * ppm, height: 8, fill: '#111' });
  el('text', { x: sx, y: sy + 18, 'font-size': 13 }, svg, '0');
  el('text', { x: sx + 5 * ppm, y: sy + 18, 'font-size': 13, 'text-anchor': 'middle' }, svg, '5m');
  document.body.appendChild(svg);
  renderer.render(scene, cam);
  window.__ready = true;
}

const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (anim) {
    anim.t = Math.min(1, anim.t + dt / 0.9);
    const k = anim.t < 0.5 ? 2 * anim.t * anim.t : 1 - Math.pow(-2 * anim.t + 2, 2) / 2;
    camera.position.lerpVectors(anim.fromPos, anim.toPos, k);
    controls.target.lerpVectors(anim.fromTgt, anim.toTgt, k);
    camera.fov = anim.fromFov + (anim.toFov - anim.fromFov) * k;
    camera.updateProjectionMatrix();
    if (anim.t >= 1) anim = null;
  }
  walk(dt);
  controls.update();
  if (interiorUpdate) interiorUpdate(dt, clock.elapsedTime);
  renderer.render(scene, camera);
}

window.__app = { THREE, scene, camera, renderer, controls, info, setTime, goView, VIEWS, get CUTS() { return CUTS; } };
init();
