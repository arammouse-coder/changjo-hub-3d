// rev1212 — B1 상상케이브 · 1F 컬쳐고멧 재설정안 3D 시안 (약식)
// 골조: /skp/b1f1.dae (서울창조산업허브_모델링.skp) · 배치: 12-11 구조 FIX 판
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildStructure } from '../library/structure.js';
import { buildSite } from './site.js';
import { buildStair } from './stair.js';
import { LOOK } from './look.js';
import { CUTS } from './cuts.js';

const params = new URLSearchParams(location.search);
const cutId = params.get('cut');
const CUT_MODE = !!cutId;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: CUT_MODE });
renderer.setPixelRatio(CUT_MODE ? 1 : Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping; // 원색이 바래지 않게
renderer.toneMappingExposure = LOOK.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d0e12);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.05, 300);
camera.rotation.order = 'YXZ';

// ───── 광원: 부팅 때 전부 만들고 그 뒤로 수를 바꾸지 않는다 (끌 때는 세기 0) ─────
const hemi = new THREE.HemisphereLight(0xfff3e4, 0x6b6359, 0.2);
scene.add(hemi);
const down = new THREE.DirectionalLight(0xfff1de, 0.3); // 천장 판 몫 · 그림자 하나
down.castShadow = true;
down.shadow.mapSize.set(2048, 2048);
Object.assign(down.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 0.02, far: 9 });
down.shadow.bias = -0.0006; down.shadow.normalBias = 0.025;
scene.add(down, down.target);
const POOL = 12;
const pool = Array.from({ length: POOL }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 2); scene.add(l); return l; });

// ───── 후처리: 블룸 (발광 재질을 「보이게만」) ─────
const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const rpass = new RenderPass(scene, camera); composer.addPass(rpass);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), LOOK.bloom.strength, LOOK.bloom.radius, LOOK.bloom.threshold);
if (CUT_MODE) bloom.strength = LOOK.bloom.cut; // 캡처는 그림의 밑그림 — 번짐이 글자 · 물건 윤곽을 지우지 않게
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ───── 골조 ─────
const loadingEl = document.getElementById('loading');
const info = await buildStructure(scene, renderer, { wide: true }); // 로비 · 복도 · 옆방까지 SKP 한 층 전체
info.groups.B1Ceiling.visible = false; // B1 천장고 3.0 기준 — 인테리어가 −2.4 에 천장을 단다
{
  const tone = {
    'S_floor|B1': [0xcbc4b8, 0.6], 'S_wall|B1': [0xeeebe4, 0.92], 'S_concrete|B1': [0xe9e6df, 0.9], 'S_ceiling|B1': [0xeae6dc, 0.95],
    'S_floor|F1': [0xb4aea4, 0.55], 'S_wall|F1': [0xeceae4, 0.92], 'S_ceiling|F1': [0xe8e5dd, 0.95], 'S_concrete|F1': [0xd9d6cf, 0.9],
    'S_floor|ST': [0xbdb7ac, 0.6], 'S_wall|ST': [0xe9e6df, 0.9], 'S_concrete|ST': [0xd5d2cb, 0.9],
  };
  const seen = new Set();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (!m || seen.has(m)) continue; seen.add(m);
      const t = tone[m.name]; if (t) { m.color.setHex(t[0]); m.roughness = t[1]; }
      if (m.userData.kind === 'glass') { m.color.setHex(0xeef4f3); m.opacity = 0.035; m.envMapIntensity = 0.25; } // 맑은 유리 — 겹쳐도 뿌옇지 않게
    }
  });
}

// ───── 창밖 · 로비: 장면마다 바깥 풍경이 달라지지 않게 한 가지로 고정 ─────
const outside = new THREE.Group(); outside.name = 'outside'; scene.add(outside);
{
  const R = 30, n = 8, h = (2 * Math.PI * R / n) * 878 / 2048;
  const tx = await new THREE.TextureLoader().loadAsync('/ref/outside.jpg');
  tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(n, 1); tx.anisotropy = 4;
  // 검토 9차: 진짜 바깥은 서쪽 · 북쪽 창과 건물 남쪽 끝 너머뿐 — 원통은 서쪽 반만, 나머지는 건물 밖 평면 (동 · 남쪽 유리 너머는 실내 로비)
  const om = (t) => new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: new THREE.Color(1.25, 1.25, 1.25) });
  const half = tx.clone(); half.repeat.set(n / 2, 1); half.needsUpdate = true;
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, 64, 1, true, Math.PI, Math.PI), om(half));
  cy.position.set(11, h / 2 - 3.6, -23); outside.add(cy);
  const L = 78, seg = 2 * Math.PI * R / n;
  for (const my of [-7, 53]) { const t = tx.clone(); t.repeat.set(L / seg, 1); t.needsUpdate = true; const p = new THREE.Mesh(new THREE.PlaneGeometry(L, h), om(t)); p.position.set(11 + L / 2, h / 2 - 3.6, -my); outside.add(p); }
  // 1F 실내 로비 (라이브러리 남쪽 · 동쪽) 와 동쪽 옆방의 천장 · 조명판 — 벽 · 기둥 · 승강기는 SKP 모델 그대로
  const wall = new THREE.MeshStandardMaterial({ color: 0xeceae4, roughness: 0.95 }), lit = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), m); o.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2); outside.add(o); };
  bx(18.2, 48, -0.6, 27.0, 3.5, 3.6, wall); bx(-1, 18.2, -0.6, 11.15, 3.5, 3.6, wall); bx(24.0, 48, 27.0, 35.7, 3.5, 3.6, wall);
  for (let x = 20.6; x < 47; x += 2.4) for (const y of [1.6, 5.2, 8.8, 12.5, 14.9, 17.3, 19.7, 22.1, 24.5]) bx(x - 0.6, x + 0.6, y - 0.3, y + 0.3, 3.492, 3.5, lit);
  for (let x = 1.4; x < 18; x += 2.4) for (const y of [1.6, 5.2, 8.8]) bx(x - 0.6, x + 0.6, y - 0.3, y + 0.3, 3.492, 3.5, lit);
  for (let x = 26; x < 38; x += 2.4) for (const y of [29, 31.4, 33.8]) bx(x - 0.6, x + 0.6, y - 0.3, y + 0.3, 3.492, 3.5, lit);
}

buildSite(scene, info, outside);
buildStair(scene, info);

// ───── 평면용 단면선: 골조를 수평면 h 에서 자른 선분 (모델 좌표 x, y) ─────
function sectionCut(groups, h, r) {
  const seen = new Set(), out = [];
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const q = (n) => Math.round(n * 200) / 200;
  for (const grp of groups) grp.traverse((o) => {
    if (!o.isMesh) return;
    o.updateMatrixWorld();
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const gs = o.geometry.groups.length ? o.geometry.groups : [{ start: 0, count: n, materialIndex: 0 }];
    for (const g of gs) {
      const kind = (mats[g.materialIndex] || mats[0]).userData.kind === 'glass' ? 'g' : (o.userData.model && o.userData.model.level === 'ST' ? 's' : 'w');
      for (let i = g.start; i < Math.min(n, g.start + g.count); i += 3) {
        for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
        const d = v.map((p) => p.y - h);
        if ((d[0] > 0 && d[1] > 0 && d[2] > 0) || (d[0] < 0 && d[1] < 0 && d[2] < 0)) continue;
        const pts = [];
        for (let k = 0; k < 3; k++) {
          const a = v[k], b = v[(k + 1) % 3], da = d[k], db = d[(k + 1) % 3];
          if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); pts.push([a.x + (b.x - a.x) * t, -(a.z + (b.z - a.z) * t)]); }
        }
        if (pts.length !== 2) continue;
        const [p, s] = pts, mx = (p[0] + s[0]) / 2, my = (p[1] + s[1]) / 2;
        if (mx < r.x0 || mx > r.x1 || my < r.y0 || my > r.y1) continue;
        const seg = [q(p[0]), q(p[1]), q(s[0]), q(s[1])];
        if (seg[0] === seg[2] && seg[1] === seg[3]) continue;
        const key = (seg[0] < seg[2] || (seg[0] === seg[2] && seg[1] < seg[3]) ? seg : [seg[2], seg[3], seg[0], seg[1]]).join(',') + kind;
        if (seen.has(key)) continue; seen.add(key);
        out.push([...seg, kind]);
      }
    }
  });
  return out;
}
if (params.has('section')) {
  const G = info.groups;
  window.__sections = {
    B1: sectionCut([G.B1Group, G.StairGroup], -5.4 + 1.2, { x0: -1.5, x1: 29.2, y0: 26.6, y1: 40.2 }),
    F1: sectionCut([G.F1Group, G.StairGroup], 1.2, { x0: -1.5, x1: 26.5, y0: 10.4, y1: 40.5 }),
    columns: info.columns,
  };
  // 계단: 높이를 촘촘히 바꿔 가며 잘라 디딤선을 모은다 [x0,y0,x1,y1,kind,h]
  const st = new Map();
  for (let h = -5.33; h <= 0.82; h += 0.085) for (const s of sectionCut([G.StairGroup], h, { x0: -1.5, x1: 9, y0: 26.6, y1: 37 })) {
    const k = s.join(','); if (!st.has(k)) st.set(k, [...s, +h.toFixed(2)]);
  }
  window.__sections.stair = [...st.values()];
}

// ───── 인테리어 ─────
const floors = {};
const mods = import.meta.glob(['./b1.js', './f1.js']);
if (!params.has('shell')) { // 한 층이 깨져도 다른 층은 뜨게
  // 12-15: 비운 층(1F 콘텐츠바 작업) 동안은 B1 인테리어를 짓지 않는다 — 메모리 · 로딩 절약. 골조(SKP)만 남김. B1 작업 시작할 때 다시 연결
  const skipB1 = window.__BARE === true || params.has('bare');
  if (!skipB1) try { if (mods['./b1.js']) floors.B1 = (await mods['./b1.js']()).buildB1(scene, info); } catch (e) { console.error('B1 빌드 실패', e); }
  try { if (mods['./f1.js']) floors.F1 = (await mods['./f1.js']()).buildF1(scene, info); } catch (e) { console.error('F1 빌드 실패', e); }
}
const FLOOR = {
  B1: { y: -5.4, top: -2.46, cx: 12, cz: -31.5, start: { pos: [18.6, -3.9, -32.9], yaw: 2.05, pitch: -0.08 } },
  F1: { y: 0, top: 3.3, cx: 9.5, cz: -23.5, start: { pos: [15.5, 1.5, -13.5], yaw: 0.6, pitch: -0.05 } },
};

// ───── 전체 한눈 보기 (돌하우스): B1 을 들어 1F 동쪽 옆에 놓고, 천장은 숨기고, 벽은 바닥 위 cut 에서 자른다 ─────
const OV = { on: false, which: null, prep: null };
const LIFT = 7; // ov:'stack' — 1F 를 띄우는 높이 (m)
function prepOverview() {
  const O = LOOK.overview, G = info.groups, lv = info.levels;
  const b1 = lv.B1.model, f1 = lv.F1.model, m = 0.45;
  const off = new THREE.Vector3(f1.north.x[1] + O.gap - b1.x[0], -lv.B1.y, -((f1.north.y[0] - O.gap) - b1.y[1]));
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), O.cut);
  const region = (x0, x1, y0, y1) => [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -x0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), x1),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), -y0), new THREE.Plane(new THREE.Vector3(0, 0, 1), y1),
  ];
  // ov:'stack' — B1 제자리 · 1F 를 LIFT 만큼 수직으로 띄움, 층마다 제 바닥 위 cut 에서 자른다
  const cutB = new THREE.Plane(new THREE.Vector3(0, -1, 0), lv.B1.y + O.cut), cutF = new THREE.Plane(new THREE.Vector3(0, -1, 0), LIFT + O.cut);
  const planesS = {
    F1: [...region(f1.x[0] - m, f1.north.x[1] + m, f1.y[0] - m, f1.north.y[1] + m), cutF],
    B1: [...region(b1.x[0] - m, b1.x[1] + m, b1.y[0] - m, b1.y[1] + m), cutB],
    ST: [cutB],
  };
  const planes = {
    F1: [...region(f1.x[0] - m, f1.north.x[1] + m, f1.y[0] - m, f1.north.y[1] + m), cut],
    B1: [...region(b1.x[0] - m + off.x, b1.x[1] + m + off.x, b1.y[0] - m - off.z, b1.y[1] + m - off.z), cut],
    ST: [cut, new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.3)],
  };
  const mats = new Map();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const mt of (Array.isArray(o.material) ? o.material : [o.material])) {
      const k = mt && mt.name && mt.name.startsWith('S_') ? mt.name.split('|')[1] : null;
      if (k && planes[k] && !mats.has(mt)) mats.set(mt, { orig: mt.clippingPlanes, ov: planes[k], ovS: planesS[k] });
    }
  });
  // 실내 가구 묶음: 천장 같은 것은 숨기고, 천장까지 닿는 벽은 cut 에서 자른다
  const hide = [], clip = [], box = new THREE.Box3();
  for (const [name, fl] of Object.entries(floors)) {
    const fy = FLOOR[name].y, glowMats = new Set((fl.glows || []).map((x) => x.mat));
    fl.group.updateMatrixWorld(true);
    fl.group.traverse((o) => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) { o.computeBoundingBox(); box.copy(o.boundingBox).applyMatrix4(o.matrixWorld); }
      else { o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); }
      const wide = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) > 2.5;
      if ((box.min.y > fy + 2.45 && wide) || box.max.x > 26) hide.push(o); // 천장 · 긴 복도 바닥
      else if (box.max.y > fy + O.cut + 0.12 && box.max.y - box.min.y > 1.8 && !glowMats.has(o.material)) {
        const cm = o.material.clone(); cm.clippingPlanes = [cut]; cm.clipShadows = true;
        const cmS = o.material.clone(); cmS.clippingPlanes = [name === 'B1' ? cutB : cutF]; cmS.clipShadows = true;
        clip.push({ o, orig: o.material, cm, cmS });
      }
    });
  }
  // 받침판
  const ext = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
  const fpF1 = ext(f1.x[0], f1.y[0], f1.north.x[1], f1.north.y[1]);
  const fpB1 = ext(b1.x[0] + off.x, b1.y[0] - off.z, b1.x[1] + off.x, b1.y[1] - off.z);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: O.plate, roughness: 0.95 }));
  plate.receiveShadow = true; plate.visible = false; scene.add(plate);
  // 두 층을 잇는 가는 세로 점선 (계단 보이드 네 모서리 + 건물 모서리)
  const v = info.voids[0], vx0 = v.minX, vx1 = v.maxX, vy0 = -v.maxZ, vy1 = -v.minZ;
  const posts = [[vx0, vy0], [vx1, vy0], [vx0, vy1], [vx1, vy1], [b1.x[0], b1.y[0]], [b1.x[1], b1.y[0]], [b1.x[0], b1.y[1]], [b1.x[1], b1.y[1]]];
  const z0 = lv.B1.y, z1 = LIFT + lv.F1.slab[0], DL = 0.32, GP = 0.22, per = Math.floor((z1 - z0) / (DL + GP));
  const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, DL, 0.05), new THREE.MeshBasicMaterial({ color: 0x3d3a34 }), posts.length * per);
  const m4 = new THREE.Matrix4(); let n = 0;
  for (const [x, y] of posts) for (let k = 0; k < per; k++) { m4.makeTranslation(x, z0 + k * (DL + GP) + DL / 2, -y); dash.setMatrixAt(n++, m4); }
  dash.visible = false; dash.frustumCulled = false; scene.add(dash);
  const fpB1s = { ...ext(b1.x[0], b1.y[0], b1.x[1], b1.y[1]), h: [lv.B1.y, lv.B1.y + O.cut] }, fpF1s = { ...fpF1, h: [LIFT + lv.F1.slab[0], LIFT + O.cut] };
  return { off, mats, hide, clip, plate, fpF1, fpB1, dash, fpB1s, fpF1s };
}
function setOverview(which) {
  const on = !!which;
  if (on && !OV.prep) OV.prep = prepOverview();
  if (!OV.prep) return;
  const P = OV.prep, G = info.groups, O = LOOK.overview;
  OV.on = on; OV.which = which;
  const stack = which === 'stack', zero = new THREE.Vector3();
  const showB1 = !on || which === 'both' || stack, offB = on && !stack ? P.off : zero, lift = stack ? new THREE.Vector3(0, LIFT, 0) : zero;
  G.B1Group.position.copy(offB);
  if (floors.B1) { floors.B1.group.position.copy(offB); floors.B1.group.visible = showB1; }
  G.B1Group.visible = showB1;
  G.F1Group.position.copy(lift); if (floors.F1) floors.F1.group.position.copy(lift);
  P.dash.visible = stack;
  outside.visible = !on; G.F1Ceiling.visible = !on && !window.__BARE && !new URLSearchParams(location.search).has('bare'); G.ExteriorGroup.visible = !on; G.StairGroup.visible = true;
  for (const [mt, s] of P.mats) { mt.clippingPlanes = on ? (stack ? s.ovS : s.ov) : s.orig; mt.needsUpdate = true; }
  for (const o of P.hide) o.visible = !on;
  for (const c of P.clip) c.o.material = on ? (stack ? c.cmS : c.cm) : c.orig;
  // 받침판: 보이는 층 발자국 + 여백
  const fps = which === 'f1' ? [P.fpF1] : stack ? [P.fpF1s, P.fpB1s] : [P.fpF1, P.fpB1];
  const x0 = Math.min(...fps.map((f) => f.x0)) - O.margin, x1 = Math.max(...fps.map((f) => f.x1)) + O.margin;
  const y0 = Math.min(...fps.map((f) => f.y0)) - O.margin, y1 = Math.max(...fps.map((f) => f.y1)) + O.margin;
  P.plate.visible = on;
  P.plate.scale.set(x1 - x0, 0.3, y1 - y0); P.plate.position.set((x0 + x1) / 2, (stack ? info.levels.B1.y : 0) + O.plateTop - 0.15, -(y0 + y1) / 2);
  OV.fps = fps;
  if (on) {
    // 해: 남남동 위에서
    const cx = (x0 + x1) / 2, cz = -(y0 + y1) / 2, sb = rad(O.sun[0]), se = rad(O.sun[1]), D = 60;
    down.position.set(cx + Math.sin(sb) * Math.cos(se) * D, Math.sin(se) * D, cz - Math.cos(sb) * Math.cos(se) * D);
    down.target.position.set(cx, 0, cz); down.target.updateMatrixWorld();
    const half = Math.max(x1 - x0, y1 - y0) / 2 + 2;
    Object.assign(down.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 140 });
  } else Object.assign(down.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 0.02, far: 9 });
  down.shadow.camera.updateProjectionMatrix();
  if (down.shadow.map) { down.shadow.map.dispose(); down.shadow.map = null; }
  scene.background.setHex(on ? O.bg : LOOK[mode].bg);
  applyLights();
}
const rad = (d) => (d * Math.PI) / 180;
// 축측 컷 카메라: 방위(북에서 시계) · 고도 · 화각으로 보이는 발자국을 꽉 채운다
function fitOverview(c) {
  const b = rad(c.bearing), e = rad(c.elev), back = new THREE.Vector3(Math.sin(b) * Math.cos(e), Math.sin(e), -Math.cos(b) * Math.cos(e));
  const f = back.clone().negate(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
  const pts = [];
  for (const p of OV.fps) for (const [x, y] of [[p.x0, p.y0], [p.x1, p.y0], [p.x0, p.y1], [p.x1, p.y1]]) for (const h of p.h || [0, 2.7]) pts.push(new THREE.Vector3(x, h, -y));
  const T = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  for (let k = 0; k < 3; k++) { // 가운데 맞춤
    const pr = pts.map((p) => p.clone().sub(T)), xs = pr.map((p) => p.dot(r)), ys = pr.map((p) => p.dot(u));
    T.addScaledVector(r, (Math.max(...xs) + Math.min(...xs)) / 2).addScaledVector(u, (Math.max(...ys) + Math.min(...ys)) / 2);
  }
  const tv = Math.tan(rad(c.fov) / 2), th = tv * camera.aspect;
  let D = 0;
  for (const p of pts) { const q = p.clone().sub(T); D = Math.max(D, Math.abs(q.dot(r)) / th - q.dot(f), Math.abs(q.dot(u)) / tv - q.dot(f)); }
  D *= c.pad || 1.07;
  for (let k = 0; k < 6; k++) { // 원근으로 다시 가운데 맞춤 (아래쪽이 잘리지 않게)
    const n = pts.map((p) => { const q = p.clone().sub(T), z = D + q.dot(f); return [q.dot(r) / z, q.dot(u) / z]; }), X = n.map((p) => p[0]), Yy = n.map((p) => p[1]);
    T.addScaledVector(r, (Math.max(...X) + Math.min(...X)) / 2 * D).addScaledVector(u, (Math.max(...Yy) + Math.min(...Yy)) / 2 * D);
    D *= Math.max((Math.max(...X) - Math.min(...X)) / 2 / th, (Math.max(...Yy) - Math.min(...Yy)) / 2 / tv) * (c.pad || 1.07);
  }
  camera.near = Math.max(0.5, D - 70); camera.far = D + 90; camera.updateProjectionMatrix();
  return { pos: T.clone().addScaledVector(back, D).toArray(), target: T.toArray(), fov: c.fov };
}

let mode = params.get('mood') === 'day' ? 'day' : 'mood';
let curFloor = null, cutLamps = null;
function applyLights() {
  const L = OV.on ? LOOK.overview : LOOK[mode];
  scene.environmentIntensity = L.env; hemi.intensity = L.hemi; hemi.groundColor.setHex(L.ground || 0x6b6359); down.intensity = L.down;
  let list = (floors[curFloor] && floors[curFloor].lights) || [];
  if (cutLamps) list = [...cutLamps, ...list].slice(0, POOL);   // 로비에서 보는 컷: 입구 외관 앞 빛을 풀 안에서 바꿔 쓴다
  if (OV.on) { // 두 층 빛을 모아 고정 풀 12 안에서: 채움 먼저
    const st = OV.which === 'stack', off = st ? new THREE.Vector3() : OV.prep.off, lf = st ? LIFT : 0;
    const all = ((floors.F1 && floors.F1.lights) || []).map((s) => ({ ...s, p: [s.p[0], s.p[1] + lf, s.p[2]] }));
    if ((OV.which === 'both' || st) && floors.B1) for (const s of floors.B1.lights || []) all.push({ ...s, p: [s.p[0] + off.x, s.p[1] + off.y, s.p[2] + off.z] });
    list = [...all.filter((s) => s.kind === 'fill'), ...all.filter((s) => s.kind !== 'fill')].slice(0, POOL);
  }
  pool.forEach((l, i) => {
    const s = list[i];
    if (!s) { l.intensity = 0; return; }
    l.position.set(...s.p); l.color.setHex(s.c); l.distance = s.d; l.decay = 2;
    l.intensity = s.i * (s.kind === 'fill' ? L.fill : L.lamp);
  });
  if (list.length > POOL) console.warn('광원 풀 초과', curFloor, list.length);
  for (const fl of Object.values(floors)) for (const gl of fl.glows || []) {
    gl.mat.emissiveIntensity = gl.kind === 'panel' ? L.panel : gl.kind === 'felt' ? gl.base * L.felt : gl.base * L.glow;
  }
}
function setFloor(name) {
  if (name === curFloor) return;
  curFloor = name;
  if (!OV.on) {
    const F = FLOOR[name];
    down.position.set(F.cx + 0.5, F.top, F.cz + 0.35);
    down.target.position.set(F.cx, F.top - 8, F.cz);
    down.target.updateMatrixWorld();
  }
  applyLights();
  document.querySelectorAll('[data-floor]').forEach((b) => b.classList.toggle('on', b.dataset.floor === name));
}
const floorOf = (y) => (y < -1.6 ? 'B1' : 'F1');

// ───── 카메라 · 걷기 (끌어서 둘러보기 · 포인터 잠금 없음) ─────
let yaw = 0, pitch = 0;
function setCam(pos, look) {
  camera.position.set(...pos);
  if (look.target) {
    const d = new THREE.Vector3(...look.target).sub(camera.position);
    yaw = Math.atan2(-d.x, -d.z); pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  } else { yaw = look.yaw; pitch = look.pitch; }
  if (look.fov) { camera.fov = look.fov; camera.updateProjectionMatrix(); }
  camera.rotation.set(pitch, yaw, 0);
  setFloor(floorOf(camera.position.y));
}
const el = renderer.domElement;
let drag = null;
el.addEventListener('pointerdown', (e) => { if (e.button === 0) { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); } });
el.addEventListener('pointermove', (e) => {
  if (!drag) return;
  yaw -= (e.clientX - drag.x) * 0.0042;   // 끄는 쪽을 본다
  pitch = Math.max(-1.3, Math.min(1.3, pitch - (e.clientY - drag.y) * 0.0042));
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = () => { drag = null; };
el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyL') toggleMood(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function blocked(x, z) {
  const f = floors[curFloor]; if (!f) return false;
  const b = f.bounds, r = 0.28;
  if (b && (x < b.x0 + r || x > b.x1 - r || z < b.z0 + r || z > b.z1 - r)) return true;
  for (const k of f.blockers || []) {
    if (k.arc) {
      const dx = x - k.arc.cx, dz = z - k.arc.cz, d = Math.hypot(dx, dz);
      if (d < k.arc.r0 - r || d > k.arc.r1 + r) continue;
      let a = Math.atan2(-dz, dx); const pad = r / d;
      for (const t of [a, a + Math.PI * 2, a - Math.PI * 2]) if (t > k.arc.a0 - pad && t < k.arc.a1 + pad) return true;
    } else if (x > k.x0 - r && x < k.x1 + r && z > k.z0 - r && z < k.z1 + r) return true;
  }
  return false;
}
const fwd = new THREE.Vector3(), right = new THREE.Vector3();
function walk(dt) {
  const sp = (keys.ShiftLeft || keys.ShiftRight ? 5 : 2.2) * dt;
  fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)); right.set(Math.cos(yaw), 0, -Math.sin(yaw));
  let mx = 0, mz = 0, my = 0;
  if (keys.KeyW || keys.ArrowUp) { mx += fwd.x; mz += fwd.z; }
  if (keys.KeyS || keys.ArrowDown) { mx -= fwd.x; mz -= fwd.z; }
  if (keys.KeyD || keys.ArrowRight) { mx += right.x; mz += right.z; }
  if (keys.KeyA || keys.ArrowLeft) { mx -= right.x; mz -= right.z; }
  if (keys.KeyE) my += 1; if (keys.KeyQ) my -= 1;
  const n = Math.hypot(mx, mz);
  if (n > 0) {
    mx = mx / n * sp; mz = mz / n * sp;
    const p = camera.position, F = FLOOR[curFloor];
    const walking = Math.abs(p.y - (F.y + LOOK.eye)) < 0.6; // 눈높이일 때만 충돌 (조감은 통과)
    if (!walking || !blocked(p.x + mx, p.z)) p.x += mx;
    if (!walking || !blocked(p.x, p.z + mz)) p.z += mz;
  }
  if (my) { camera.position.y += my * sp; setFloor(floorOf(camera.position.y)); }
}

function toggleMood() {
  mode = mode === 'mood' ? 'day' : 'mood'; applyLights();
  if (!OV.on) scene.background.setHex(LOOK[mode].bg);
  const b = document.getElementById('moodBtn'); if (b) b.textContent = mode === 'mood' ? '무드 조명' : '천장 조명 켬';
}

// ───── UI ─────
const ui = document.getElementById('ui');
if (CUT_MODE && ui) ui.style.display = 'none';
const cutsEl = document.getElementById('cuts');
const DOORS = []; scene.traverse((o) => { if (o.userData.openAngle != null) DOORS.push(o); });
function goCut(c) {
  if ((c.lamps || null) !== cutLamps) { cutLamps = c.lamps || null; applyLights(); }
  if (c.mood && c.mood !== mode) toggleMood();
  const open = new Set(c.open || []);
  for (const d of DOORS) { d.rotation.y = open.has(d.name) ? d.userData.openAngle * (c.openK || 1) : (d.userData.closedAngle || 0); if (d.userData.setState) { d.userData.setState(c.puzzle || (open.has(d.name) ? 'ok' : 'turn')); applyLights(); } }
  if (c.ov) { camera.clearViewOffset(); setOverview(c.ov); const v = fitOverview(c); setCam(v.pos, v); return; }
  if (OV.on) setOverview(null);
  camera.near = 0.05; camera.far = 300; camera.updateProjectionMatrix();
  setCam(c.pos, { target: c.target, fov: c.fov });
  // 건축 사진처럼 세로선을 곧게: 카메라는 수평, 내려다보는 몫은 렌즈 시프트로 (구도는 그대로). tilt: true 인 컷은 제외
  camera.clearViewOffset();
  if (CUT_MODE && !c.tilt) {
    const W = innerWidth, H = innerHeight, sh = -Math.tan(pitch) / Math.tan(rad(camera.fov) / 2) * H / 2;
    camera.setViewOffset(W, H, 0, sh, W, H); pitch = 0; camera.rotation.set(0, yaw, 0);
  }
}
if (cutsEl) for (const c of CUTS) {
  const b = document.createElement('button');
  b.textContent = c.title; b.onclick = () => goCut(c);
  cutsEl.appendChild(b);
}
document.querySelectorAll('[data-floor]').forEach((b) => { b.onclick = () => { if (OV.on) setOverview(null); const s = FLOOR[b.dataset.floor].start; camera.fov = 62; camera.near = 0.05; camera.far = 300; camera.updateProjectionMatrix(); setCam(s.pos, s); }; });
const moodBtn = document.getElementById('moodBtn'); if (moodBtn) moodBtn.onclick = toggleMood;

// ───── 도면 시점: 층마다 평면 · 천장평면(반사도) · 조감 — 전역 자름면으로 층을 썰어 본다 ─────
// 평면 = 위에서 직교, 바닥 + 1.4 에서 자름 · 천장평면 = 아래에서 직교(도면 관례대로 좌우를 뒤집어 평면과 겹치게), 천장 띠만 · 조감 = 천장을 걷고 남서 위에서
const VIEW = { on: null, ortho: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 200), zoom: 1, cx: 0, cy: 0 };
const EXT = { B1: [-1.5, 24.8, 25.6, 37.0], F1: [-1.5, 25.5, 10.4, 37.0] }; // 라이브러리 + 계단 보이드 (모델 x0, x1, y0, y1)
const CHT = { B1: 3.0, F1: 3.5 };
const VIEWS = [];
for (const F of ['B1', 'F1']) for (const [k, t] of [['plan', '평면'], ['rcp', '천장평면'], ['bird', '조감'], ['iso', 'ISO']]) VIEWS.push({ id: `${F}_${k}`, F, k, title: `${F === 'B1' ? 'B1F' : '1F'} ${t}` });
const ISO_EL = Math.atan(Math.SQRT1_2); // 등각 투상의 올려본각 35.26°
function fitOrtho() {
  const [x0, x1, y0, y1] = EXT[VIEW.F], a = innerWidth / innerHeight, m = 1.08 / VIEW.zoom;
  let w = (x1 - x0) / 2 * m, h = (y1 - y0) / 2 * m;
  if (VIEW.k === 'iso') { const s = (x1 - x0 + y1 - y0) * Math.SQRT1_2; w = s / 2 * m; h = (s * Math.sin(ISO_EL) + CHT[VIEW.F] * Math.cos(ISO_EL)) / 2 * m; }
  if (w / h > a) h = w / a; else w = h * a;
  Object.assign(VIEW.ortho, { left: -w, right: w, top: h, bottom: -h }); VIEW.ortho.updateProjectionMatrix();
}
function setView(v) {
  const clear = () => { renderer.clippingPlanes = []; scene.scale.x = 1; rpass.camera = camera; outside.visible = true; VIEW.on = null; scene.background.setHex(LOOK[mode].bg); };
  clear(); if (!v) return;
  if (OV.on) setOverview(null);
  if (mode !== 'day') toggleMood();
  const F = v.F, FL = FLOOR[F].y, [x0, x1, y0, y1] = EXT[F], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, CHf = CHT[F];
  VIEW.on = v.id; VIEW.F = F; VIEW.k = v.k; VIEW.zoom = 1; VIEW.cx = cx; VIEW.cy = cy;
  outside.visible = false; scene.background.setHex(0xf2f0eb);
  const P = (nx, ny, nz, c) => new THREE.Plane(new THREE.Vector3(nx, ny, nz), c);
  if (v.k === 'plan') {
    renderer.clippingPlanes = [P(0, -1, 0, FL + 1.4)];
    VIEW.ortho.position.set(cx, FL + 60, -cy); VIEW.ortho.up.set(0, 0, -1); VIEW.ortho.lookAt(cx, FL, -cy);
    fitOrtho(); rpass.camera = VIEW.ortho;
  } else if (v.k === 'rcp') {
    renderer.clippingPlanes = [P(0, 1, 0, -(FL + CHf - 0.45)), P(0, -1, 0, FL + CHf + 0.8)];
    scene.scale.x = -1; // 위를 올려다보면 동서가 뒤집혀 보인다 → 장면을 거울로 돌려 평면과 같은 방향
    VIEW.ortho.position.set(-cx, FL - 40, -cy); VIEW.ortho.up.set(0, 0, -1); VIEW.ortho.lookAt(-cx, FL + CHf, -cy);
    fitOrtho(); rpass.camera = VIEW.ortho;
  } else if (v.k === 'iso') { // 직교 등각 — 천장을 걷고 모서리 위에서 (?isofrom=sw|se|nw|ne, 기본 남서)
    renderer.clippingPlanes = [P(0, -1, 0, FL + CHf - 0.06)];
    const from = params.get('isofrom') || 'sw', sx = from.includes('w') ? -1 : 1, sz = from.includes('s') ? 1 : -1, c = Math.cos(ISO_EL) * Math.SQRT1_2, D = 90;
    const [ix, iy] = (params.get('isoc') || (F === 'F1' ? '9.3,24.5' : `${cx},${cy}`)).split(',').map(Number); // 화면 중심에 둘 모델 좌표 (1F 는 라이브러리 한가운데)
    VIEW.zoom = +params.get('isozoom') || (F === 'F1' ? 1.2 : 1);
    VIEW.ortho.up.set(0, 1, 0); VIEW.ortho.position.set(ix + sx * c * D, FL + CHf / 2 + Math.sin(ISO_EL) * D, -iy + sz * c * D); VIEW.ortho.lookAt(ix, FL + CHf / 2, -iy);
    fitOrtho(); rpass.camera = VIEW.ortho;
  } else {
    renderer.clippingPlanes = [P(0, -1, 0, FL + CHf - 0.06)];
    camera.clearViewOffset(); camera.near = 0.1; camera.far = 300;
    setCam([x0 - 6, FL + 24, -(y0 - 9)], { target: [cx + 1, FL, -(cy + 0.5)], fov: 45 });
  }
  setFloor(F); applyLights();
}
{
  const bar = document.createElement('div'); bar.id = 'views';
  bar.style.cssText = 'margin-top:6px;display:flex;flex-wrap:wrap;gap:4px';
  for (const v of VIEWS) { const b = document.createElement('button'); b.textContent = v.title; b.onclick = () => { setView(v); b.blur(); }; bar.appendChild(b); }
  const off = document.createElement('button'); off.textContent = '걷기로'; off.onclick = () => { setView(null); const s = FLOOR[curFloor || 'F1'].start; camera.fov = 62; camera.updateProjectionMatrix(); setCam(s.pos, s); off.blur(); }; bar.appendChild(off);
  // 콘텐츠바 라이팅 박스 한 덩이 ↔ 두 덩이 비교 (bar2.js)
  const lb1 = scene.getObjectByName('LB_one'), lb2 = scene.getObjectByName('LB_two');
  if (lb1 && lb2) { const t = document.createElement('button'); const lab = () => (t.textContent = lb2.visible ? '라이팅: 두 덩이' : '라이팅: 한 덩이'); lab(); t.onclick = () => { lb2.visible = !lb2.visible; lb1.visible = !lb2.visible; lab(); t.blur(); }; bar.appendChild(t); }
  if (ui) ui.appendChild(bar);
  // 직교 시점: 끌면 이동, 휠로 확대
  el.addEventListener('wheel', (e) => { if (!VIEW.on || VIEW.k === 'bird') return; e.preventDefault(); VIEW.zoom = Math.min(8, Math.max(0.5, VIEW.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); fitOrtho(); }, { passive: false });
  el.addEventListener('pointermove', (e) => {
    if (!drag || !VIEW.on || VIEW.k === 'bird') return;
    const s = (VIEW.ortho.right - VIEW.ortho.left) / innerWidth, o = VIEW.ortho;
    o.position.x += (VIEW.k === 'rcp' ? 1 : -1) * e.movementX * s; o.position.z -= e.movementY * s; // 올려다보는 카메라는 화면 오른쪽 = 서쪽
  });
}
for (const b of document.querySelectorAll('#cuts button, [data-floor]')) b.addEventListener('click', () => { if (VIEW.on) setView(null); }, true);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  if (VIEW.on && VIEW.k !== 'bird') fitOrtho();
});

// ───── 시작 ─────
if (loadingEl) loadingEl.remove();
let startCut = CUTS.find((c) => c.id === cutId);
if (CUT_MODE && !startCut && params.get('cam')) { // ?cut=dbg&cam=x,y,z,tx,ty,tz,fov
  const v = params.get('cam').split(',').map(Number);
  startCut = { pos: v.slice(0, 3), target: v.slice(3, 6), fov: v[6] || 62 };
}
scene.background.setHex(LOOK[mode].bg);
if (startCut) goCut(startCut);
else { const s = floors.B1 ? FLOOR.B1.start : FLOOR.F1.start; setCam(s.pos, s); }
if (params.get('hide')) for (const n of params.get('hide').split(',')) { const o = scene.getObjectByName(n); if (o) o.visible = false; }

const clock = new THREE.Clock();
let frames = 0, readyAt = 6;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!CUT_MODE) walk(dt);
  camera.rotation.set(pitch, yaw, 0);
  composer.render();
  if (++frames === readyAt) window.__ready = true;
}
renderer.setAnimationLoop(loop);
// 캡처 빠른 길 — 페이지를 다시 열지 않고 컷만 바꾼다 (tools/cap1212.mjs 가 쓴다)
window.__cutNow = cutId;
const MODE0 = params.get('mood') === 'day' ? 'day' : 'mood'; // mood 가 없는 컷은 처음 모드로 되돌린다 (새로 연 것과 같게)
window.__goCut = (id) => { const c = CUTS.find((k) => k.id === id); if (!c) return false; window.__ready = false; if (!c.mood && mode !== MODE0) toggleMood(); goCut(c); readyAt = frames + 3; window.__cutNow = id; return true; };
window.__view = (id) => { const v = VIEWS.find((k) => k.id === id); window.__ready = false; setView(v || null); readyAt = frames + 4; return !!v; };
window.__app = { THREE, scene, camera, renderer, info, floors, setCam, get yaw() { return yaw; }, get floor() { return curFloor; }, get frames() { return frames; } };
