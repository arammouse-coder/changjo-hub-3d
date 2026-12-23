import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- 기본 세팅 ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
scene.fog = new THREE.FogExp2(0x05060a, 0.025);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(14, 6, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 3, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 5;
controls.maxDistance = 45;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.4;

// ---------- 반사 바닥 ----------
const mirror = new Reflector(new THREE.CircleGeometry(40, 64), {
  textureWidth: window.innerWidth * 0.5,
  textureHeight: window.innerHeight * 0.5,
  color: 0x777777,
});
mirror.rotation.x = -Math.PI / 2;
scene.add(mirror);

const floorTint = new THREE.Mesh(
  new THREE.CircleGeometry(40, 64),
  new THREE.MeshStandardMaterial({ color: 0x0a0c14, roughness: 0.4, metalness: 0.2, transparent: true, opacity: 0.75 })
);
floorTint.rotation.x = -Math.PI / 2;
floorTint.position.y = 0.01;
scene.add(floorTint);

// 바닥 네온 링
const ringColors = [0x00e5ff, 0xff2bd6, 0x7c4dff];
[4, 8, 12].forEach((r, i) => {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r, r + 0.06, 128),
    new THREE.MeshBasicMaterial({ color: ringColors[i], side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);
});

// ---------- 중앙 조형물 ----------
const sculpture = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.8, 0.55, 300, 48, 2, 3),
  new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.08,
    iridescence: 1,
    iridescenceIOR: 1.8,
    iridescenceThicknessMinimum: 100,
    iridescenceThicknessMaximum: 800,
    clearcoat: 1,
  })
);
sculpture.position.y = 4.5;
scene.add(sculpture);

// 조형물 주변 궤도 링
const orbitRings = [];
for (let i = 0; i < 3; i++) {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(3.4 + i * 0.5, 0.025, 16, 200),
    new THREE.MeshBasicMaterial({ color: ringColors[i] })
  );
  m.position.y = 4.5;
  m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  orbitRings.push(m);
  scene.add(m);
}

// 받침대
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(1.4, 1.8, 0.6, 64),
  new THREE.MeshStandardMaterial({ color: 0x111318, metalness: 0.9, roughness: 0.2 })
);
pedestal.position.y = 0.3;
scene.add(pedestal);
const pedestalGlow = new THREE.Mesh(
  new THREE.TorusGeometry(1.42, 0.04, 16, 100),
  new THREE.MeshBasicMaterial({ color: 0x00e5ff })
);
pedestalGlow.rotation.x = Math.PI / 2;
pedestalGlow.position.y = 0.6;
scene.add(pedestalGlow);

// ---------- 네온 기둥 + 아치 ----------
const pillarCount = 12;
const pillarRadius = 16;
const pillarMat = new THREE.MeshStandardMaterial({ color: 0x15171f, metalness: 0.8, roughness: 0.3 });
const neonStrips = [];
for (let i = 0; i < pillarCount; i++) {
  const a = (i / pillarCount) * Math.PI * 2;
  const x = Math.cos(a) * pillarRadius;
  const z = Math.sin(a) * pillarRadius;

  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 14, 0.8), pillarMat);
  pillar.position.set(x, 7, z);
  pillar.lookAt(0, 7, 0);
  scene.add(pillar);

  const color = new THREE.Color().setHSL(0.5 + (i / pillarCount) * 0.4, 1, 0.55);
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 13, 0.08),
    new THREE.MeshBasicMaterial({ color })
  );
  strip.position.set(x * 0.97, 7, z * 0.97);
  scene.add(strip);
  neonStrips.push({ mesh: strip, base: color.clone(), phase: i * 0.5 });

  const light = new THREE.PointLight(color, 8, 12, 2);
  light.position.set(x * 0.9, 2, z * 0.9);
  scene.add(light);
}

// 천장 링 구조물
const ceilingRing = new THREE.Mesh(
  new THREE.TorusGeometry(pillarRadius, 0.35, 16, 128),
  pillarMat
);
ceilingRing.rotation.x = Math.PI / 2;
ceilingRing.position.y = 14;
scene.add(ceilingRing);
const ceilingNeon = new THREE.Mesh(
  new THREE.TorusGeometry(pillarRadius - 0.4, 0.05, 16, 200),
  new THREE.MeshBasicMaterial({ color: 0xff2bd6 })
);
ceilingNeon.rotation.x = Math.PI / 2;
ceilingNeon.position.y = 13.7;
scene.add(ceilingNeon);

// ---------- 떠다니는 큐브들 ----------
const floaters = [];
const cubeGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
for (let i = 0; i < 40; i++) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
    metalness: 0.2,
    roughness: 0.05,
    transmission: 0.9,
    thickness: 0.5,
  });
  const cube = new THREE.Mesh(cubeGeo, mat);
  const r = 6 + Math.random() * 8;
  const a = Math.random() * Math.PI * 2;
  cube.userData = { r, a, y: 1.5 + Math.random() * 10, speed: 0.05 + Math.random() * 0.15, spin: Math.random() * 2 };
  const s = 0.4 + Math.random() * 1.2;
  cube.scale.setScalar(s);
  floaters.push(cube);
  scene.add(cube);
}

// ---------- 파티클 ----------
const particleCount = 3000;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const r = Math.random() * 30;
  const a = Math.random() * Math.PI * 2;
  positions[i * 3] = Math.cos(a) * r;
  positions[i * 3 + 1] = Math.random() * 20;
  positions[i * 3 + 2] = Math.sin(a) * r;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(
  particleGeo,
  new THREE.PointsMaterial({ color: 0x9fdcff, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })
);
scene.add(particles);

// ---------- 조명 ----------
scene.add(new THREE.AmbientLight(0x404060, 0.5));
const spot = new THREE.SpotLight(0xffffff, 300, 30, Math.PI / 6, 0.5, 2);
spot.position.set(0, 14, 0);
spot.target = sculpture;
scene.add(spot);

// ---------- 포스트 프로세싱 (블룸) ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.9, 0.5, 0.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- 애니메이션 ----------
const start = performance.now();
function animate() {
  const t = (performance.now() - start) / 1000;

  sculpture.rotation.x = t * 0.2;
  sculpture.rotation.y = t * 0.3;
  sculpture.position.y = 4.5 + Math.sin(t * 0.8) * 0.3;

  orbitRings.forEach((r, i) => {
    r.rotation.x += 0.002 * (i + 1);
    r.rotation.y += 0.003 * (i + 1);
    r.position.y = sculpture.position.y;
  });

  neonStrips.forEach(({ mesh, base, phase }) => {
    const k = 0.6 + 0.4 * Math.sin(t * 2 + phase);
    mesh.material.color.copy(base).multiplyScalar(k * 1.5);
  });

  floaters.forEach((c) => {
    const d = c.userData;
    d.a += d.speed * 0.01;
    c.position.set(Math.cos(d.a) * d.r, d.y + Math.sin(t + d.r) * 0.5, Math.sin(d.a) * d.r);
    c.rotation.x = t * d.spin;
    c.rotation.y = t * d.spin * 0.7;
  });

  particles.rotation.y = t * 0.02;

  controls.update();
  composer.render();
  requestAnimationFrame(animate);
}
animate();

// 상호작용 시 자동회전 잠시 멈춤
controls.addEventListener('start', () => (controls.autoRotate = false));
controls.addEventListener('end', () => setTimeout(() => (controls.autoRotate = true), 4000));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  mirror.getRenderTarget().setSize(window.innerWidth * 0.5, window.innerHeight * 0.5);
});
