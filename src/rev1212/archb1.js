// B1 카툰라이브러리 천장 — 설계도면 그대로 (비운 층 모드 전용)
// 출처: A-704 천장평면도 p4 · 기계 p44 (⑮ SA Ø480 ×5, ⑯ RA Ø480 ×5) · 소방기계 p16 · 마감표 105 (CH 3,000 / 우물 3,300, 단타공 · 라인타공 흡음판)
// 데이터: work/rev1212/arch/b1-ceiling.json. 서쪽 x −0.5 ~ 7.9 는 B1 천장 없음(1F 까지 뚫린 계단 보이드)
import * as THREE from 'three';
import { add, std, glow } from './kit.js';
import { acoustic, diffTex } from './arch1f.js';

export const ARCH_B1 = {
  FL: -5.4, CH: 3.0, zone: [7.9, 27.35, 23.7, 35.6],
  well: { rect: [16.1, 30.8, 23.7, 35.25], ch: 3.3, confirmed: false }, // 천장도 해치 없음 — 마감표 「우물 3,300」의 유일한 후보
  ledB: [33.71, 31.51, 29.32].flatMap((y) => [8.4, 10.8, 13.2, 15.6, 18.0, 20.4, 22.8].map((x) => [x, y])),
  sa: [9.6, 12.0, 14.4, 19.2, 21.6].map((x) => [x, 33.71]),
  ra: [9.6, 12.0, 14.4, 19.2, 21.6].map((x) => [x, 29.32]),
  speakers: [[9.6, 31.51], [21.6, 31.51]],
  sprinklers: [[9.06, 34.46], [11.75, 34.46], [14.41, 34.46], [17.11, 34.46], [19.8, 34.46], [22.48, 34.46], [9.06, 31.66], [11.75, 31.66], [14.41, 31.96], [17.11, 31.96], [19.8, 31.66], [22.48, 31.66], [9.06, 28.83], [11.75, 28.83], [14.41, 28.83], [17.11, 28.83], [19.8, 28.83], [22.48, 28.83]],
};

export function buildArchB1(g, glows) {
  const A = ARCH_B1, [x0, y0, x1, y1] = A.zone, [wa, wb, wc, wd] = A.well.rect, H = A.FL + A.CH, HW = A.FL + A.well.ch;
  const V2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, y));
  const dotM = new THREE.MeshStandardMaterial({ map: acoustic(false), roughness: 0.95, side: THREE.DoubleSide });
  const lineM = new THREE.MeshStandardMaterial({ map: acoustic(true), roughness: 0.95, side: THREE.DoubleSide });
  const sideM = std(0xe6e3dc, { roughness: 0.9, side: THREE.DoubleSide });
  const flat = (pts, holes, h, mat) => { const s = new THREE.Shape(V2(pts)); for (const p of holes) s.holes.push(new THREE.Path(V2(p))); const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2); add(g, geo, mat, 0, h, 0, false); };
  const sq = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  flat(sq(x0, y0, x1, y1), [sq(wa, wb, wc, wd)], H, dotM);
  flat(sq(wa, wb, wc, wd), [], HW, lineM);
  const side = (ax, ay, bx, by) => { const pg = new THREE.PlaneGeometry(Math.hypot(bx - ax, by - ay), HW - H); const m = add(g, pg, sideM, (ax + bx) / 2, (H + HW) / 2, -(ay + by) / 2, false); m.rotation.y = Math.atan2(-(by - ay), bx - ax); };
  side(wa, wb, wc, wb); side(wa, wb, wa, wd); side(wa, wd, wc, wd);
  // 보이드 쪽 천장 끝단 (x 7.9) — 300 내림 마감
  { const pg = new THREE.PlaneGeometry(y1 - y0, 0.3); const m = add(g, pg, sideM, x0, H - 0.15, -(y0 + y1) / 2, false); m.rotation.y = Math.PI / 2; }

  const inst = (geo, mat, pts, h) => { const im = new THREE.InstancedMesh(geo, mat, pts.length), m4 = new THREE.Matrix4(); pts.forEach(([x, y], i) => im.setMatrixAt(i, m4.makeTranslation(x, h, -y))); im.castShadow = false; g.add(im); };
  const plane = (w) => { const p = new THREE.PlaneGeometry(w, w); p.rotateX(Math.PI / 2); return p; };
  const disc = (r) => { const c = new THREE.CircleGeometry(r, 40); c.rotateX(Math.PI / 2); return c; };
  const ledM = glow(0xfff6ea, 1, 0xe6e2da); glows.push({ mat: ledM, base: 1, kind: 'panel' });
  const hOf = ([x, y]) => (x > wa && y > wb ? HW : H);
  const split = (pts) => [pts.filter((p) => hOf(p) === H), pts.filter((p) => hOf(p) === HW)];
  for (const [pts, h] of split(A.ledB).map((p, i) => [p, i ? HW : H])) { inst(plane(0.62), std(0xcfccc5, { roughness: 0.5 }), pts, h - 0.003); inst(plane(0.58), ledM, pts, h - 0.006); }
  for (const [pts, ra] of [[A.sa, false], [A.ra, true]]) for (const [p, i] of split(pts).map((p, i) => [p, i])) inst(disc(0.24), new THREE.MeshStandardMaterial({ map: diffTex(ra), roughness: 0.6, side: THREE.DoubleSide }), p, (i ? HW : H) - 0.004);
  for (const [p, i] of split(A.speakers).map((p, i) => [p, i])) inst(disc(0.11), std(0xf0efeb, { roughness: 0.7, side: THREE.DoubleSide }), p, (i ? HW : H) - 0.004);
  const head = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), chrome = std(0xd8d8d8, { metalness: 0.9, roughness: 0.3 });
  for (const [p, i] of split(A.sprinklers).map((p, i) => [p, i])) inst(head, chrome, p, (i ? HW : H) - 0.01);
}
