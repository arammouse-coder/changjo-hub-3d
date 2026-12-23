import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const status = document.getElementById('status');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe6ee);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.2));
const sun = new THREE.DirectionalLight(0xfff2e0, 2.5);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
scene.add(sun);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 5000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

function addModel(obj) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      [].concat(o.material).forEach((m) => { if (m) m.side = THREE.DoubleSide; });
    }
  });
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3()).length();
  const c = box.getCenter(new THREE.Vector3());
  controls.target.copy(c);
  camera.position.copy(c).add(new THREE.Vector3(size * 0.5, size * 0.35, size * 0.5));
  camera.near = size / 2000; camera.far = size * 10; camera.updateProjectionMatrix();
  sun.position.copy(c).add(new THREE.Vector3(size, size * 1.5, size * 0.6));
  sun.target.position.copy(c); scene.add(sun.target);
  const s = sun.shadow.camera; s.left = s.bottom = -size / 2; s.right = s.top = size / 2; s.far = size * 4; s.updateProjectionMatrix();
  status.textContent = '로드 완료';
}

new GLTFLoader().load('/model/hub.glb', (g) => addModel(g.scene), undefined, () =>
  new ColladaLoader().load('/model/hub.dae', (d) => addModel(d.scene), undefined, () =>
    (status.textContent = '모델 파일 없음: public/model/hub.glb 또는 hub.dae')));

// WASD 이동
const keys = {};
addEventListener('keydown', (e) => (keys[e.code] = true));
addEventListener('keyup', (e) => (keys[e.code] = false));
const fwd = new THREE.Vector3(), right = new THREE.Vector3();
function move() {
  const sp = camera.position.distanceTo(controls.target) * 0.01 + 0.05;
  camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  right.crossVectors(fwd, camera.up);
  const d = new THREE.Vector3();
  if (keys.KeyW) d.add(fwd); if (keys.KeyS) d.sub(fwd);
  if (keys.KeyD) d.add(right); if (keys.KeyA) d.sub(right);
  d.multiplyScalar(sp); camera.position.add(d); controls.target.add(d);
}

renderer.setAnimationLoop(() => { move(); controls.update(); renderer.render(scene, camera); });
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
