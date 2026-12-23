// 콘텐츠라이브러리&숍 — 골조 (SketchUp 모델 기준)
// 형상: /skp/b1f1.dae (SketchUp B1+1F, Z_UP, inch) → ColladaLoader 가 Y-up·m 로 변환
// 좌표: three X = 모델 x(동), three Y = 모델 z(위), three Z = -모델 y(북 = -Z)
import * as THREE from 'three';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';

export const m2t = (x, y, z = 0) => [x, z, -y]; // 모델(x,y,z) → three [X,Y,Z]

// 레벨 (three Y) — interior.js 호환용
export const LV = {
  B1: { y: -5.4, ceil: -2.4, slabTop: -5.4 },
  F1: { y: 0, ceil: 3.5, wallTop: 5.08 },
  F2: { y: 5.4 },
};
// 인테리어용 공용 재질 (중립)
export const MAT = {
  wallB1: new THREE.MeshStandardMaterial({ color: 0xefeeea, roughness: 0.9 }),
  wallF1: new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: 0.9 }),
  column: new THREE.MeshStandardMaterial({ color: 0xe9e8e4, roughness: 0.85 }),
  stair: new THREE.MeshStandardMaterial({ color: 0xd9d6cf, roughness: 0.7 }),
  floor: new THREE.MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.8 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.95 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xdbeaec, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false }),
};

// 영역 (모델 좌표, m)
const REGION = {
  B1: { x0: -1.5, x1: 29.2, y0: 26.6, y1: 40.2 }, // 북측 띠(라이브러리) + 계단실#1/AV/TPS/화장실
  F1: { x0: -1.5, x1: 24.5, y0: 10.4, y1: 40.5 }, // L자 라이브러리 + 북측 코어
};
const F1_EXCLUDE = (cx, cy) => cx > 18.8 && cy < 26.8; // 1F 라이브러리 동측 바깥(남동)

function planesFor(r) {
  return [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -r.x0),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), r.x1),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), -r.y0), // 모델 y >= y0  ⇔  Z <= -y0
    new THREE.Plane(new THREE.Vector3(0, 0, 1), r.y1), //  모델 y <= y1  ⇔  Z >= -y1
  ];
}
const PLANES = { B1: planesFor(REGION.B1), F1: planesFor(REGION.F1), ST: [] };
// wide: 건물 한 층 전체 (로비 · 복도 · 옆방까지 실제 모델 그대로) — rev1212 검토 9차
const WIDE = { x0: -3, x1: 92, y0: -8, y1: 62 };

// 재질 분류 → 중립 재질
function classify(name = '') {
  const n = name.toLowerCase();
  if (/glass|유리/.test(n)) return 'glass';
  if (/천장/.test(n)) return 'ceiling';
  if (/잔디/.test(n)) return 'grass';
  if (/검정|charcoa|edge_color/.test(n)) return 'dark';
  if (/알루미늄|멀리언|frame|창호|문틀|금속|난간|스테인리스|metal|손잡이|승강기|meji/.test(n)) return 'metal';
  if (/콘크리트|_col/.test(n)) return 'concrete';
  if (/바닥|데에크|석재/.test(n)) return 'floor';
  if (/wood/.test(n)) return 'wood';
  return 'wall';
}
const BASE = {
  wall: { color: 0xefeeea, roughness: 0.9 },
  ceiling: { color: 0xf6f6f4, roughness: 0.95 },
  floor: { color: 0xd8d5ce, roughness: 0.8 },
  concrete: { color: 0xc4c1bb, roughness: 0.9 },
  metal: { color: 0x9a9ea2, roughness: 0.45, metalness: 0.5 },
  dark: { color: 0x55575a, roughness: 0.7 },
  wood: { color: 0xd2c6b2, roughness: 0.75 },
  grass: { color: 0x8fa772, roughness: 1 },
};
const matCache = new Map();
function getMat(kind, lv) {
  const key = kind + '|' + lv;
  if (matCache.has(key)) return matCache.get(key);
  let m;
  if (kind === 'glass') {
    m = new THREE.MeshPhysicalMaterial({
      color: 0xdbeaec, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2,
    });
  } else {
    m = new THREE.MeshStandardMaterial({ ...BASE[kind], side: THREE.DoubleSide });
  }
  m.name = 'S_' + key;
  m.userData.kind = kind;
  if (PLANES[lv].length) { m.clippingPlanes = PLANES[lv]; m.clipShadows = true; }
  matCache.set(key, m);
  return m;
}

function ancestry(o) {
  const a = [];
  for (let p = o; p; p = p.parent) if (p.name) a.push(p.name);
  return a.join('/');
}

// 실측(평면 이미지) 기둥 — DAE 탐지 실패 시 사용 (모델 좌표)
const COLUMNS_FALLBACK = [
  [0, 11.9], [7.9, 11.9], [15.8, 11.9],
  [0, 15.8], [7.9, 15.8], [15.8, 15.8],
  [0, 19.8], [7.9, 19.8], [15.8, 19.8],
  [7.9, 27.7], [15.8, 27.7], [23.7, 27.7],
  [15.8, 35.6], [23.7, 35.6],
];

export async function buildStructure(scene, renderer, { wide = false } = {}) {
  if (wide) for (const k of ['B1', 'F1']) { Object.assign(REGION[k], WIDE); PLANES[k] = planesFor(WIDE); }
  if (renderer) renderer.localClippingEnabled = true;

  const B1Group = new THREE.Group(); B1Group.name = 'B1Group';
  const F1Group = new THREE.Group(); F1Group.name = 'F1Group';
  const StairGroup = new THREE.Group(); StairGroup.name = 'StairGroup';
  const B1Ceiling = new THREE.Group(); B1Ceiling.name = 'B1Ceiling';
  const F1Ceiling = new THREE.Group(); F1Ceiling.name = 'F1Ceiling';
  const ExteriorGroup = new THREE.Group(); ExteriorGroup.name = 'ExteriorGroup';
  B1Group.add(B1Ceiling); F1Group.add(F1Ceiling);
  scene.add(B1Group, F1Group, StairGroup, ExteriorGroup);

  const collada = await new ColladaLoader().loadAsync('/skp/b1f1.dae');
  const root = collada.scene;
  root.updateMatrixWorld(true);

  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });

  const box = new THREE.Box3();
  const glass = [];
  const colBoxes = [];
  let kept = 0, dropped = 0;

  for (const o of meshes) {
    o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    // 모델 좌표 bbox
    const bx0 = box.min.x, bx1 = box.max.x, by0 = -box.max.z, by1 = -box.min.z, bz0 = box.min.y, bz1 = box.max.y;
    const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, cz = (bz0 + bz1) / 2;
    const anc = ancestry(o);

    let lv;
    if (/연결계단/.test(anc)) lv = 'ST';
    else if (cz >= -1.6) lv = 'F1';
    else lv = 'B1';

    // '05 계단·승강기' 그룹에 같은 연결계단이 중복돼 있음 → 제거 (StairGroup 만 사용)
    if (lv !== 'ST' && /계단/.test(anc) && bx0 > -0.3 && bx1 < 8.0 && by0 > 27.4 && by1 < 35.7 && bz0 > -5.5 && bz1 < 1.0) { dropped++; continue; }
    if (lv !== 'ST') {
      const r = REGION[lv];
      const intersects = bx1 > r.x0 && bx0 < r.x1 && by1 > r.y0 && by0 < r.y1;
      const centerIn = cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1;
      const big = (bx1 - bx0) > 12 || (by1 - by0) > 12;
      let keep = intersects && (centerIn || big);
      if (keep && !wide && lv === 'F1' && !big && F1_EXCLUDE(cx, cy)) keep = false;
      if (!keep) { dropped++; continue; }
    }

    // 재질 교체
    const srcMats = Array.isArray(o.material) ? o.material : [o.material];
    const kinds = srcMats.map((m) => classify(m && m.name));
    const newMats = kinds.map((k) => getMat(k, lv));
    o.material = Array.isArray(o.material) ? newMats : newMats[0];
    const allGlass = kinds.every((k) => k === 'glass');
    const isCeil = kinds.some((k) => k === 'ceiling') || /천장/.test(anc);
    o.castShadow = !allGlass;
    o.receiveShadow = true;
    o.userData.model = { bbox: [bx0, bx1, by0, by1, bz0, bz1], level: lv, path: anc };

    if (allGlass || kinds.includes('glass')) glass.push({ level: lv, bbox: [bx0, bx1, by0, by1, bz0, bz1].map((v) => +v.toFixed(2)), path: anc.split('/').slice(0, 3).join('/') });
    if (/기둥/.test(anc) && (bx1 - bx0) < 1.6 && (by1 - by0) < 1.6 && (bz1 - bz0) > 2) colBoxes.push({ x: cx, y: cy, z0: bz0, z1: bz1, w: bx1 - bx0, d: by1 - by0 });

    // 월드 행렬 보존한 채 그룹으로 이동
    const m = o.matrixWorld.clone();
    o.parent.remove(o);
    m.decompose(o.position, o.quaternion, o.scale);
    let target;
    if (lv === 'ST') target = StairGroup;
    else if (lv === 'B1') target = (isCeil && cz > -3.3) ? B1Ceiling : B1Group;
    else target = (isCeil && cz > 2.2) ? F1Ceiling : F1Group;
    target.add(o);
    kept++;
  }

  // 지반(GL ±0) — 외부 맥락용
  // 계단 보이드(모델 x −0.2~7.9, y 27.5~35.7) 부분은 구멍 → 1F 에서 보이드 아래가 보이도록
  const gShape = new THREE.Shape([[-68, -56], [92, -56], [92, 104], [-68, 104]].map(([x, y]) => new THREE.Vector2(x, y)));
  gShape.holes.push(new THREE.Path([[-0.2, 27.5], [-0.2, 35.7], [7.9, 35.7], [7.9, 27.5]].map(([x, y]) => new THREE.Vector2(x, y))));
  if (wide) gShape.holes.push(new THREE.Path([[-16, 19.7], [-0.7, 19.7], [-0.7, 36.15], [15.3, 36.15], [15.3, 41], [-16, 41]].map(([x, y]) => new THREE.Vector2(x, y)))); // 5.4 m 아래 광장 (site.js)
  const gGeo = new THREE.ShapeGeometry(gShape); gGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ color: 0xd9d8d2, roughness: 1 }));
  ground.position.set(0, -0.06, 0);
  ground.receiveShadow = true;
  // 건물 영역 구멍 대신: 지반은 1F 슬래브 아래(-0.06)에 두어 실내에는 안 보임
  ExteriorGroup.add(ground);

  // 기둥 정리 (중복 제거)
  const columns = [];
  for (const c of colBoxes) {
    const same = columns.find((k) => Math.abs(k.x - c.x) < 0.5 && Math.abs(k.y - c.y) < 0.5);
    const lvl = c.z1 <= 0.1 ? 'B1' : 'F1';
    if (same) { same.levels.add(lvl); continue; }
    columns.push({ x: +c.x.toFixed(2), y: +c.y.toFixed(2), w: +c.w.toFixed(2), d: +c.d.toFixed(2), levels: new Set([lvl]) });
  }
  const columnsOut = (columns.length ? columns.map((c) => ({ ...c, levels: [...c.levels] })) : COLUMNS_FALLBACK.map(([x, y]) => ({ x, y, w: 0.8, d: 0.8, levels: ['F1'] })))
    .map((c) => ({ ...c, three: { x: c.x, z: -c.y } }));

  const tb = (x0, x1, y0, y1) => ({ minX: x0, maxX: x1, minZ: -y1, maxZ: -y0 });
  const info = {
    coord: 'three X=모델x(동), Y=모델z(위), Z=-모델y (북=-Z). 단위 m',
    levels: {
      B1: { y: -5.4, ceiling: -2.4, slab: [-5.72, -5.4], bounds: tb(-0.6, 23.7, 27.3, 36.0), model: { x: [-0.6, 23.7], y: [27.3, 36.0] } },
      F1: { y: 0, ceiling: 3.5, wallTop: 5.08, slab: [-1.45, 0], bounds: tb(-0.6, 17.9, 11.3, 35.8),
        boundsNorth: tb(-0.6, 23.8, 27.5, 35.8), model: { x: [-0.6, 17.9], y: [11.3, 35.8], north: { x: [-0.6, 23.8], y: [27.5, 35.8] } } },
    },
    stair: {
      model: { x: [-0.18, 7.9], y: [27.47, 35.64], z: [-5.42, 0.81] },
      bounds: tb(-0.18, 7.9, 27.47, 35.64),
      b1Enclosure: tb(-0.1, 4.05, 31.0, 35.6),
      b1Flight: tb(4.05, 6.3, 34.0, 35.2),
    },
    voids: [{ name: '1F 바닥 오픈(계단 보이드)', ...tb(-0.2, 7.9, 27.5, 35.7) }],
    columns: columnsOut,
    glass,
    stats: { kept, dropped, meshes: meshes.length },
    notes: 'SketchUp 모델 기준 골조. B1 라이브러리 = 모델 북측 띠(x -0.6~23.7, y 27.3~36.0). 1F = L자(남측 x≤17.9, 북측 y≥27.5 는 x≤23.8).',
    groups: { B1Group, F1Group, StairGroup, B1Ceiling, F1Ceiling, ExteriorGroup },
    m2t,
  };
  console.log('[structure]', JSON.stringify(info.stats), 'columns', columnsOut.length);
  return info;
}
