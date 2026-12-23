// rev1212 — B1 상상케이브 「구멍마다 다른 세계 · 겉은 고요, 속은 원색」
// 자리 · 크기는 평면 합의안(plan-data.mjs 의 B1.items · STAIR)을 그대로 읽는다 — 숫자를 베껴 적지 않는다.
// 좌표: 모델(x 동, y 북) → three (X = x, Z = −y). B1 FL −5.4, 천장고 3.0 (12-07 결정)
import * as THREE from 'three';
import { B1 as PLAN, STAIR, B1BOX as BOX, B1GRID as GRID, B1ISLAND as ISL } from './plan-data.mjs';
import { buildB1Sign } from './facade.js';
import { BARE } from './bare.mjs';
import { buildArchB1 } from './archb1.js';
import {
  COL, FADED, PICTURE, shade, std, metal, glow, add, box, rbox, cyl, planExtrude, sectorShape, rad, books, rng, canvasTex,
  mushroomLamp, blockTable, moonRocker, surf, meterUV, polyShape, rrectShape, insetPoly,
} from './kit.js';
import * as CHARS from './chars.js';
const { makeHaechi, makeFriend, makeTiger } = CHARS;
// 창틀 빼꼼 판 — 공식 가이드 2D 그림(38 · 52 · 59 쪽)을 고치지 않고 외곽선대로 따낸 것
const PEEK = Object.fromEntries(await Promise.all(['hechi', 'hou2', 'moo'].map(async (n) => { const t = await new THREE.TextureLoader().loadAsync('/ref/peek-' + n + '.png'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [n, t]; })));

const FL = -5.4, CH = 3.0;
const Y = (h) => FL + h;
const HAECHI_RY = 0.87, HAECHI_S = 0.8; // 큰 해치 방향(로컬 −X = 얼굴 → 남서) · 크기 (1 = 3.0 m)

// ── 마감 색 (work/rev1212/finish-r14.json) — B1 에서 되풀이되는 재질은 여기 값만 쓴다 ──
const FIN = {
  ply: 0xb17a54, plyEdge: 0x8a5535, maple: 0xb48059, oak: 0xb88560, back: 0xf3ead6,
  tomato: COL.tomato, tomatoDk: COL.tomatoDk, terra: 0xc8643c, caveYellow: 0xf2c14a, caveMint: 0xa9e0cc, caveCream: 0xf6e7cc,
  ringW: 0xb4c224, ringM: 0xe0341f, ringE: 0x1f47d6, cobalt: COL.cobalt, cream: 0xf3ead6, fridge: 0xf4ead0, lightbox: 0xfff1dc, wall: 0xf1ede4, carpet: COL.carpet,
};
const RING = { '#b4c224': FIN.ringW, '#e0341f': FIN.ringM, '#1f47d6': FIN.ringE };

// ── 나무 (가는 결) — 텍스처 한 장 0.9 × 0.45 m, 결 굵기 1 ~ 2 mm. kind: 'birch' 거의 무늬 없음 / 'oak' 조금 또렷 ──
const woodTex = {}, woodCache = new Map();
function wood(color, o = {}, kind = 'oak') {
  const key = color + kind + JSON.stringify(o);
  if (woodCache.has(key)) return woodCache.get(key);
  if (!woodTex[kind]) {
    const rr = rng(kind === 'oak' ? 77 : 41), a = kind === 'oak' ? 0.16 : 0.12; // 10차: 월넛 무늬목 — 가는 곧은결
    woodTex[kind] = canvasTex(1024, 512, (c, w, h) => {
      c.fillStyle = '#fbfaf8'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const y0 = rr() * h, amp = 0.6 + rr() * 2.2, ph = rr() * 6.283, n = 1 + Math.floor(rr() * 2);
        c.strokeStyle = 'rgba(70,34,14,' + (a * (0.2 + 0.8 * rr() * rr())).toFixed(3) + ')'; c.lineWidth = 0.6 + rr() * 1.3;
        c.beginPath(); for (let x = 0; x <= w; x += 32) { const y = y0 + amp * Math.sin(ph + n * 6.283 * x / w); if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
      }
      for (let i = 0; i < 500; i++) { c.fillStyle = 'rgba(60,28,12,' + (a * 0.7 * rr()).toFixed(3) + ')'; c.fillRect(rr() * w, rr() * h, 8 + rr() * 26, 1); } // 짧은 물관
    }, { repeat: [1 / 0.9, 1 / 0.45] });
  }
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, map: woodTex[kind], ...o });
  m.userData.meterUV = true; woodCache.set(key, m);
  return m;
}

// ── 그림책 표지 그림 48 종 (한 장에 8 × 6) — 자리마다 정해진 번호 → 어느 컷에서 봐도 같은 책 ──
const ART_C = 10, ART_R = 8, ART_N = ART_C * ART_R, ART_I = 48;
const ART_PAL = [ // [바탕, 큰 꼴, 강조]
  [0xd96f4f, 0xf6e7c6, 0x2f4a6b], [0x4f7fb0, 0xf4efe4, 0xf2c14a], [0xeac35a, 0xb4472f, 0x33506e], [0x6f9a6a, 0xf6e7c6, 0xd9583a], [0xf0e4cc, 0xd9583a, 0x2f6b62],
  [0xd58a96, 0xf7efe2, 0x8c2f3a], [0x34507a, 0xe9c65e, 0xf4efe4], [0x9cc9bd, 0x2f4a6b, 0xe06a3c], [0xb8493a, 0xf4e3b8, 0x2a2f3a], [0xf3f0e6, 0x3f74b0, 0xeab23e],
];
const ART_T = ['해', '집', '나무', '물고기', '달', '고양이', '배', '꽃', '풍선', '산', '새', '곰'];
const artPal = (i) => ART_PAL[(i * 3 + Math.floor(i / 12)) % ART_PAL.length];
const ART_BG2 = [0xf4efe4, 0x1f3f8a, 0xf2c14a, 0xd9432f, 0xf7f4ec, 0x9fd3c0, 0x23283a, 0xf0b7ae, 0x2f6b4a, 0xe8e2d4, 0xe06a2c, 0xbcd6ea];
const artBg = (i) => (i < ART_I ? artPal(i)[0] : ART_BG2[(i * 5 + 1) % 12]);
const css = (h) => '#' + h.toString(16).padStart(6, '0');
function drawArt2(c, i, w, h) { // 표지 가족 다섯 — 한 선반에서 같은 꼴이 되풀이되지 않게
  const k = (i - ART_I) % 5, v = Math.floor((i - ART_I) / 5), rr = rng(900 + i), bg = css(artBg(i)), dark = [1, 3, 6, 8, 10].includes((i * 5 + 1) % 12), ink = dark ? '#f7f2e6' : '#23283a';
  const P = ['#d9432f', '#1f47d6', '#f2c14a', '#2f7a58', '#f0a6a0', '#7fb6d8', '#23283a'], p = (n) => P[(i + n * 3 + v) % P.length];
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (k === 0) { // 수채 풍경 (그림이 끝까지)
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#f7d9b8', '#cfe3ee', '#e9d3e2'][v % 3]); g.addColorStop(1, '#f6efe0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.85; c.fillStyle = '#f5f0df'; c.beginPath(); c.arc(w * (0.3 + 0.4 * rr()), h * 0.28, w * 0.13, 0, 7); c.fill();
    for (let m = 0; m < 4; m++) { c.globalAlpha = 0.55 + m * 0.1; c.fillStyle = ['#8fb0a6', '#5f8f86', '#3f6f74', '#274c58'][m]; c.beginPath(); c.moveTo(0, h); const b = h * (0.48 + m * 0.13), a = 8 + rr() * 14, ph = rr() * 6; for (let x = 0; x <= w; x += 8) c.lineTo(x, b + a * Math.sin(ph + x / w * (3 + m))); c.lineTo(w, h); c.fill(); }
    c.globalAlpha = 1;
  } else if (k === 1) { // 종이 콜라주
    for (let m = 0; m < 5; m++) { c.save(); c.translate(w * (0.2 + 0.6 * rr()), h * (0.36 + 0.5 * rr())); c.rotate((rr() - 0.5) * 1.2); c.fillStyle = p(m); const a = w * (0.16 + 0.22 * rr()), b = h * (0.1 + 0.2 * rr()); if (m % 2) c.fillRect(-a / 2, -b / 2, a, b); else { c.beginPath(); c.arc(0, 0, a * 0.5, 0, m % 4 ? 7 : Math.PI); c.fill(); } c.restore(); }
    c.fillStyle = ink; c.fillRect(w * 0.1, h * 0.1, w * 0.5, h * 0.035); c.fillRect(w * 0.1, h * 0.16, w * 0.3, h * 0.02);
  } else if (k === 2) { // 큰 글자
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(h * 0.6) + 'px "Malgun Gothic", sans-serif'; c.fillText(['ㄱ', '1', 'ㅎ', '3', 'ㅁ', '5', 'ㅇ'][v % 7], w / 2, h * 0.5);
    c.fillStyle = p(1); c.beginPath(); c.arc(w * 0.78, h * 0.82, w * 0.09, 0, 7); c.fill();
  } else if (k === 3) { // 무늬
    c.fillStyle = p(0); if (v % 3 === 0) for (let y = 0; y < h; y += h / 8) c.fillRect(0, y, w, h / 16); else if (v % 3 === 1) for (let a = 0; a < 6; a++) for (let b = 0; b < 7; b++) { c.beginPath(); c.arc((a + 0.5) * w / 6, (b + 0.5) * h / 7, w * 0.05, 0, 7); c.fill(); } else for (let a = 0; a < 5; a++) for (let b = 0; b < 6; b++) if ((a + b) % 2) c.fillRect(a * w / 5, b * h / 6, w / 5, h / 6);
    c.fillStyle = '#f7f2e6'; c.fillRect(w * 0.22, h * 0.36, w * 0.56, h * 0.24); c.fillStyle = '#23283a'; c.fillRect(w * 0.3, h * 0.43, w * 0.4, h * 0.03); c.fillRect(w * 0.36, h * 0.5, w * 0.28, h * 0.02);
  } else { // 선화 + 한 색
    c.strokeStyle = ink; c.lineWidth = 2.4; c.lineCap = 'round'; c.fillStyle = p(2); c.beginPath(); c.arc(w * 0.5, h * 0.56, w * 0.3, 0, 7); c.fill();
    for (let m = 0; m < 5; m++) { c.beginPath(); c.moveTo(w * (0.14 + m * 0.18), h * 0.9); c.quadraticCurveTo(w * (0.1 + 0.8 * rr()), h * 0.6, w * (0.14 + m * 0.18), h * (0.28 + 0.16 * rr())); c.stroke(); c.beginPath(); c.arc(w * (0.14 + m * 0.18), h * 0.3, w * 0.05, 0, 7); c.stroke(); }
    c.fillStyle = ink; c.fillRect(w * 0.3, h * 0.1, w * 0.4, h * 0.03);
  }
}
function drawArt(c, i, w, h) {
  if (i >= ART_I) return drawArt2(c, i, w, h);
  const [bg, fg, ac] = artPal(i).map(css), k = i % ART_T.length, X = (v) => v * w, YY = (v) => v * h;
  const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), YY(y), X(r), 0, 6.2832); c.fill(); };
  const oval = (x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(X(x), YY(y), X(rx), X(ry), rot, 0, 6.2832); c.fill(); };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], j) => (j ? c.lineTo(X(x), YY(y)) : c.moveTo(X(x), YY(y)))); c.closePath(); c.fill(); };
  const rect = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(X(x), YY(y), X(ww), YY(hh)); };
  rect(0, 0, 1, 1, bg);
  if (k === 0) { disc(0.5, 0.56, 0.24, fg); for (let j = 0; j < 12; j++) { const a = j * 0.5236, s = Math.sin(a), q = Math.cos(a); c.strokeStyle = fg; c.lineWidth = X(0.04); c.beginPath(); c.moveTo(X(0.5 + q * 0.29), YY(0.56) + X(s * 0.29)); c.lineTo(X(0.5 + q * 0.38), YY(0.56) + X(s * 0.38)); c.stroke(); } disc(0.42, 0.54, 0.025, ac); disc(0.58, 0.54, 0.025, ac); }
  if (k === 1) { rect(0, 0.8, 1, 0.2, ac); rect(0.26, 0.5, 0.48, 0.32, fg); poly([[0.18, 0.52], [0.5, 0.3], [0.82, 0.52]], ac); rect(0.44, 0.62, 0.13, 0.2, bg); rect(0.3, 0.57, 0.1, 0.08, ac); }
  if (k === 2) { rect(0, 0.84, 1, 0.16, ac); rect(0.46, 0.55, 0.08, 0.31, ac); disc(0.5, 0.46, 0.22, fg); disc(0.33, 0.55, 0.14, fg); disc(0.67, 0.55, 0.14, fg); disc(0.42, 0.46, 0.03, bg); disc(0.6, 0.52, 0.03, bg); }
  if (k === 3) { oval(0.46, 0.55, 0.28, 0.17, fg); poly([[0.7, 0.55], [0.9, 0.43], [0.9, 0.67]], fg); disc(0.31, 0.52, 0.035, ac); for (const [x, y] of [[0.14, 0.38], [0.2, 0.3], [0.12, 0.72]]) disc(x, y, 0.03, ac); rect(0, 0.82, 1, 0.18, ac); }
  if (k === 4) { disc(0.5, 0.55, 0.28, fg); disc(0.62, 0.49, 0.24, bg); for (const [x, y, r] of [[0.75, 0.42, 0.03], [0.82, 0.62, 0.022], [0.2, 0.34, 0.025], [0.68, 0.72, 0.028]]) disc(x, y, r, ac); }
  if (k === 5) { poly([[0.28, 0.5], [0.3, 0.32], [0.46, 0.43]], fg); poly([[0.72, 0.5], [0.7, 0.32], [0.54, 0.43]], fg); disc(0.5, 0.57, 0.25, fg); disc(0.41, 0.55, 0.03, ac); disc(0.59, 0.55, 0.03, ac); poly([[0.47, 0.61], [0.53, 0.61], [0.5, 0.645]], ac); }
  if (k === 6) { rect(0, 0.74, 1, 0.26, ac); poly([[0.2, 0.68], [0.8, 0.68], [0.68, 0.8], [0.32, 0.8]], fg); poly([[0.48, 0.32], [0.48, 0.65], [0.24, 0.65]], fg); poly([[0.53, 0.38], [0.53, 0.65], [0.74, 0.65]], fg); }
  if (k === 7) { rect(0.48, 0.55, 0.04, 0.4, ac); for (let j = 0; j < 6; j++) disc(0.5 + 0.17 * Math.cos(j * 1.047), 0.5 + 0.17 * w / h * Math.sin(j * 1.047), 0.11, fg); disc(0.5, 0.5, 0.09, ac); oval(0.62, 0.8, 0.12, 0.045, ac, -0.5); }
  if (k === 8) { oval(0.5, 0.48, 0.23, 0.27, fg); rect(0.46, 0.3, 0.08, 0.4, ac); rect(0.4, 0.8, 0.2, 0.09, ac); c.strokeStyle = fg; c.lineWidth = X(0.012); c.beginPath(); c.moveTo(X(0.36), YY(0.66)); c.lineTo(X(0.42), YY(0.8)); c.moveTo(X(0.64), YY(0.66)); c.lineTo(X(0.58), YY(0.8)); c.stroke(); }
  if (k === 9) { disc(0.74, 0.38, 0.09, ac); poly([[0, 0.9], [0.36, 0.4], [0.72, 0.9]], fg); poly([[0.4, 0.95], [0.72, 0.55], [1, 0.95]], ac); rect(0, 0.88, 1, 0.12, fg); }
  if (k === 10) { oval(0.48, 0.56, 0.25, 0.18, fg); disc(0.68, 0.44, 0.12, fg); poly([[0.78, 0.41], [0.92, 0.45], [0.78, 0.49]], ac); disc(0.7, 0.42, 0.022, ac); oval(0.44, 0.56, 0.14, 0.08, ac, 0.4); rect(0.42, 0.7, 0.025, 0.12, ac); rect(0.52, 0.7, 0.025, 0.12, ac); }
  if (k === 11) { disc(0.32, 0.4, 0.09, fg); disc(0.68, 0.4, 0.09, fg); disc(0.5, 0.56, 0.26, fg); oval(0.5, 0.64, 0.12, 0.09, bg); disc(0.5, 0.61, 0.035, ac); disc(0.4, 0.53, 0.026, ac); disc(0.6, 0.53, 0.026, ac); }
  // 제목 (두 글자 남짓 · 크게) + 지은이 줄
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(h * 0.15) + 'px "Malgun Gothic", "Noto Sans KR", sans-serif'; c.fillText(ART_T[k], w / 2, h * 0.145);
  rect(0.36, 0.935, 0.28, 0.018, fg);
}
let coverM = null;
function coverMat() {
  if (coverM) return coverM;
  const cw = 160, ch = 200;
  const t = canvasTex(cw * ART_C, ch * ART_R, (c) => { for (let i = 0; i < ART_N; i++) { c.save(); c.translate((i % ART_C) * cw, Math.floor(i / ART_C) * ch); c.beginPath(); c.rect(0, 0, cw, ch); c.clip(); drawArt(c, i, cw, ch); c.restore(); } });
  coverM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 }); coverM.userData.atlas = true;
  return coverM;
}
const artUV = (i) => { const e = 0.002, x = i % ART_C, y = Math.floor(i / ART_C); return [x / ART_C + e, 1 - (y + 1) / ART_R + e, (x + 1) / ART_C - e, 1 - y / ART_R - e]; };
// 책 묶음 + 표지 그림: it.art = 표지 번호 (로컬 +z 면, it.both 면 뒤에도)
function shelve(parent, items) {
  books(parent, items);
  const pos = [], uv = [], nor = [], q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), n = new THREE.Vector3();
  for (const it of items) if (it.art != null) {
    e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); q.setFromEuler(e);
    const [u0, v0, u1, v1] = artUV(it.art), z = it.d / 2 + 0.0015, a = it.w / 2, b = it.h / 2;
    for (const s of it.both ? [1, -1] : [1]) {
      n.set(0, 0, s).applyQuaternion(q);
      for (const [x, y, u, v] of [[-a, -b, u0, v0], [a, -b, u1, v0], [a, b, u1, v1], [-a, -b, u0, v0], [a, b, u1, v1], [-a, b, u0, v1]]) {
        p.set(x * s, y, z * s).applyQuaternion(q); pos.push(p.x + it.x, p.y + it.y, p.z + it.z); uv.push(u, v); nor.push(n.x, n.y, n.z);
      }
    }
  }
  if (!pos.length) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  add(parent, geo, coverMat(), 0, 0, 0, false);
}
// 평면 판의 uv 를 nx × ny 칸 가운데 한 칸으로
function cellUV(geo, u0, v0, u1, v1) { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u0 + (u1 - u0) * a.getX(i), v0 + (v1 - v0) * a.getY(i)); return geo; }

// ── 평면 데이터 읽기 ──
const item = (no) => PLAN.items.find((it) => it.no === no);
const S = (no) => item(no).shapes;
const hexOf = (style) => parseInt(/fill="#([0-9a-f]{6})"/i.exec(style)[1], 16);
const rrOf = (poly) => {
  const [a, b, , d] = poly;
  return { x: poly.reduce((s, p) => s + p[0], 0) / 4, y: poly.reduce((s, p) => s + p[1], 0) / 4, w: Math.hypot(b[0] - a[0], b[1] - a[1]), h: Math.hypot(d[0] - a[0], d[1] - a[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
};

export function buildB1(scene, info) {
  const g = new THREE.Group(); g.name = 'B1Interior'; scene.add(g);
  const blockers = [], glows = [], lights = [];
  const lamp = (color, base, kind = 'lamp') => { const m = glow(color, base); glows.push({ mat: m, base, kind }); return m; };
  buildB1Sign(g, { FL: -5.4, glows });   // 40 복도 천장의 빛 공 글자 간판
  const R = rng(1212), RA = rng(514);
  const pick = (pal) => pal[Math.floor(R() * pal.length)];
  let artN = 3, artK2 = 5; let artK = 0; const nextArt = () => { artK++; if (artK % 4 === 1) { artN = (artN + 7 + Math.floor(RA() * 5)) % ART_I; return artN; } artK2 = (artK2 + 3 + Math.floor(RA() * 4)) % (ART_N - ART_I); return ART_I + artK2; }; // 아이콘 표지는 넷 중 하나, 나머지는 새 가족
  const blockRect = (x0, y0, x1, y1) => blockers.push({ x0, x1, z0: -y1, z1: -y0 });
  // 모델 좌표 상자: x0..x1, y0..y1, 높이 h0..h1
  const mbox = (mat, x0, y0, x1, y1, h0, h1, cast = true) => box(g, x1 - x0, h1 - h0, y1 - y0, mat, (x0 + x1) / 2, Y((h0 + h1) / 2), -(y0 + y1) / 2, cast);
  const mrbox = (mat, x0, y0, x1, y1, h0, h1, r, cast = true) => rbox(g, x1 - x0, h1 - h0, y1 - y0, r, mat, (x0 + x1) / 2, Y((h0 + h1) / 2), -(y0 + y1) / 2, cast, 2);
  const slab = (shape, h0, h1, mat, cast = true) => add(g, planExtrude(shape, h1 - h0), mat, 0, Y(h0), 0, cast);

  // ── 재질 ──
  const M = {
    plaster: surf(COL.plaster, 'plaster', { roughness: 0.96 }),
    oak: wood(FIN.oak),
    ash: wood(FIN.oak),
    ply: wood(FIN.ply, {}, 'birch'),
    fluted: surf(FIN.oak, 'fluted', { roughness: 0.66 }),
    carpet: surf(FIN.carpet, 'carpet', { roughness: 1 }),
    cream: surf(FIN.cream, 'lacquer', { roughness: 0.6 }),
    red: surf(FIN.tomato, 'lacquer', { roughness: 0.6 }),
    cobalt: surf(FIN.cobalt, 'lacquer', { roughness: 0.42 }),
    vermil: surf(COL.red, 'lacquer', { roughness: 0.45 }),
    yellow: surf(COL.yellow, 'lacquer', { roughness: 0.5 }),
    seam: std(0x2a2420, { roughness: 1 }),
    seamRed: std(0x5e1a0f, { roughness: 1 }),
    plinth: std(0x2e2721, { roughness: 0.9 }),
    brass: metal(COL.brass, 0.3),
    chrome: metal(COL.chrome, 0.16),
    steel: metal(COL.steel, 0.35),
    dark: std(0x232427, { roughness: 0.5 }),
  };
  const fabric = (c, k = 1) => surf(shade(c, k), 'fabric', { roughness: 1 });

  // 책 한 칸 채우기 (책등이 바깥) — ox,oz: 칸 시작 앞 모서리(three), ry: 방향 (진행 = (cos, −sin), 바깥 = (sin, cos))
  function fillRun(list, ox, oz, ry, len, baseY, maxH, dep, pal, skip = []) {
    const dx = Math.cos(ry), dz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
    let s = 0.012 + R() * 0.02;
    while (s < len - 0.02) {
      const sk = skip.find(([a, b]) => s + 0.05 > a && s < b); if (sk) { s = sk[1] + 0.006; continue; }
      if (R() < 0.06) { s += 0.03 + R() * 0.08; continue; }
      if (R() < 0.05 && len - s > 0.3 && !skip.some(([a]) => a > s && a < s + 0.25)) { // 눕힌 더미
        const bw = 0.15 + R() * 0.07, bd = Math.min(dep, 0.14 + R() * 0.06), n = 2 + Math.floor(R() * 3); let y = baseY;
        for (let k = 0; k < n; k++) {
          const t = 0.018 + R() * 0.022, c = s + bw / 2 + (R() - 0.5) * 0.02, off = -(0.015 + bd / 2);
          list.push({ x: ox + dx * c + nx * off, y: y + t / 2, z: oz + dz * c + nz * off, w: bw, h: t, d: bd, ry: ry + (R() - 0.5) * 0.12, color: pick(pal) }); y += t;
        }
        s += bw + 0.015; continue;
      }
      const t = 0.016 + R() * R() * 0.042, h = Math.min(maxH - 0.025, 0.17 + R() * 0.15), d = Math.min(dep, 0.13 + R() * 0.09);
      if (s + t > len - 0.01) break;
      const c = s + t / 2, off = -(0.012 + R() * 0.015 + d / 2);
      list.push({ x: ox + dx * c + nx * off, y: baseY + h / 2, z: oz + dz * c + nz * off, w: t, h, d, ry, rz: R() < 0.05 ? (R() - 0.5) * 0.2 : 0, color: pick(pal) });
      s += t + 0.0015;
    }
  }
  const BOOKF = [[0.19, 0.255], [0.215, 0.215], [0.165, 0.22], [0.225, 0.3], [0.2, 0.26]]; // 판형
  // 앞보기 책 (표지가 바깥, 살짝 뒤로 기댐) — 표지 그림은 정해진 번호
  function faceRun(list, ox, oz, ry, len, baseY, maxH, back = 0.07) {
    const dx = Math.cos(ry), dz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
    let s = 0.03 + R() * 0.03;
    while (s < len - 0.14) {
      const [fw, fh] = BOOKF[Math.floor(R() * BOOKF.length)], kf = Math.min(1, (maxH - 0.03) / fh), w = fw * kf, h = fh * kf;
      if (s + w > len - 0.02) break;
      const c = s + w / 2;
      const art = nextArt();
      list.push({ x: ox + dx * c - nx * back, y: baseY + h / 2, z: oz + dz * c - nz * back, w, h, d: 0.012, ry, rx: -0.14, color: artBg(art), art });
      s += w + 0.03 + R() * 0.07;
    }
  }

  // ── 곡면 · 판 도우미 (모델 x, y, 높이 h → three) ──
  const DS = THREE.DoubleSide, PH = 0.1; // PH = 이야기 굴 나무 단 높이
  const W3 = (x, y, h) => [x, Y(h), -y];
  function paramGeo(nu, nv, fn) { // fn(u, v) → three [X, Y, Z]
    const pos = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...fn(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  const triGeo = (pos) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return geo; };
  const quad = (arr, a, b, c, d) => arr.push(...a, ...b, ...c, ...a, ...c, ...d);
  function placed(geo, mat, m4, cast = true) { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.matrix.copy(m4); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; }
  // 판 (모양 좌표 sx, sy = 높이) — yhM: sx = 모델 y, 두께는 xFace 에서 −dir·x 쪽 / xhM: sx = 모델 x, 두께는 yFace 에서 +dir·y 쪽
  const yhM = (xFace, dir) => new THREE.Matrix4().set(0, 0, -dir, xFace, 0, 1, 0, FL, -1, 0, 0, 0, 0, 0, 0, 1);
  const xhM = (yFace, dir) => new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, FL, 0, 0, -dir, -yFace, 0, 0, 0, 1);
  const slabGeo = (shape, t) => new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 40 });
  function notchShape(s0, s1, H, notches = [], holes = []) { // 바닥에서 솟은 아치 자리(notch)를 따낸 판 + 둥근 구멍
    const s = new THREE.Shape(); s.moveTo(s0, 0);
    for (const [a, b, h] of [...notches].sort((p, q) => p[0] - q[0])) { const r = (b - a) / 2; s.lineTo(a, 0); s.lineTo(a, h - r); s.absarc((a + b) / 2, h - r, r, Math.PI, 0, true); s.lineTo(b, 0); }
    s.lineTo(s1, 0); s.lineTo(s1, H); s.lineTo(s0, H); s.closePath();
    for (const [c, h, r] of holes) { const p = new THREE.Path(); p.absarc(c, h, r, 0, Math.PI * 2, true); s.holes.push(p); }
    return s;
  }
  // 아치 띠: 바깥 반지름 r · 꼭대기 높이 h · 안 반지름 r2 (바닥은 열림)
  function archBand(c, r, h, r2) {
    const s = new THREE.Shape(), hc = h - r;
    s.moveTo(c - r, 0); s.lineTo(c - r, hc); s.absarc(c, hc, r, Math.PI, 0, true); s.lineTo(c + r, 0);
    s.lineTo(c + r2, 0); s.lineTo(c + r2, hc); s.absarc(c, hc, r2, 0, Math.PI, false); s.lineTo(c - r2, 0); s.closePath();
    return s;
  }
  const plyMat = wood(FIN.ply, { side: DS }, 'birch'); // 자작 합판 — 굴 · 책 서가벽 한 색
  M.maple = wood(FIN.maple, {}, 'birch');
  M.ceilW = surf(0xf1ece2, 'plaster', { roughness: 0.96 });

  const edgeW = wood(FIN.plyEdge, { side: DS }), backM = surf(FIN.back, 'lacquer', { roughness: 0.8, side: DS }), blackM = std(0x1c1b1a, { roughness: 0.45, side: DS });
  const opalM = lamp(COL.opal, 1.4);
  // 쌍등: 검은 대 하나에서 좌우로 휘어 내린 지팡이 꼴 가지 둘 + 오팔 구 Ø190 (레퍼런스) — (tx, ty) = 가지가 벌어지는 방향
  const twinLamp = (x, y, h0, tx, ty) => {
    const q = new THREE.Group(); q.position.set(x, Y(0), -y); q.rotation.y = Math.atan2(ty, tx); g.add(q);
    cyl(q, 0.035, 0.012, blackM, 0, h0 + 0.006, 0, 24);
    for (const [s, hc, r] of [[-1, 2.26, 0.115], [1, 2.1, 0.115]]) {
      const pts = [new THREE.Vector3(s * 0.006, h0, 0), new THREE.Vector3(s * 0.006, hc - 0.12, 0)];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14); pts.push(new THREE.Vector3(s * (0.006 + r + r * Math.cos(a)), hc + r * Math.sin(a), 0)); }
      add(q, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0085, 10), blackM);
      cyl(q, 0.028, 0.045, blackM, s * (0.006 + 2 * r), hc - 0.012, 0, 20);
      add(q, new THREE.SphereGeometry(0.095, 36, 24), opalM, s * (0.006 + 2 * r), hc - 0.118, 0, false);
    }
  };
  // P(s, off) → 모델 [x, y] (s = 벽을 따라, off = 벽에서 앞으로), ctrl = [[s, d]…] 첫 단 앞선
  const tierShelf = ({ P, L, ctrl, o = [0, 0.13, 0.26, 0.39], RE = 0.24, fill = 0.96, lamps = [] }) => {
    const H = [0.3, 0.72, 1.14, 1.62], LIP = 0.015, PK = 0.035, N = 150;
    const d = (s) => { for (let i = 1; i < ctrl.length; i++) if (s <= ctrl[i][0] || i === ctrl.length - 1) { const [a, da] = ctrl[i - 1], [b, db] = ctrl[i], q = Math.min(1, Math.max(0, (s - a) / (b - a))); return da + (db - da) * q * q * (3 - 2 * q); } };
    const off = (k, s) => { const D0 = Math.max(0.02, d(s) - o[k]), e = Math.max(0, Math.min(s, L - s)), r = Math.min(RE, D0); return e < r ? D0 - r + Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : D0; };
    const sU = (u) => L * (0.5 - 0.5 * Math.cos(Math.PI * u)), at = (k, s, m, h) => W3(...P(s, Math.max(0, off(k, s) - m)), h), body = plyMat;
    for (let k = 0; k < 4; k++) {
      const h0 = k ? H[k - 1] - PK : 0.025, h1 = H[k];
      add(g, paramGeo(N, 1, (u, v) => at(k, sU(u), 0, h0 + (h1 - h0) * v)), body);
      if (k < 3) {
        add(g, paramGeo(N, 1, (u, v) => at(k, sU(u), LIP * v, h1)), edgeW, 0, 0, 0, false);
        add(g, paramGeo(N, 1, (u, v) => at(k, sU(u), LIP, h1 - PK * v)), body, 0, 0, 0, false);
        add(g, paramGeo(N, 1, (u, v) => { const s = sU(u), a = Math.max(0, off(k, s) - LIP), b = Math.min(a, off(k + 1, s)); return W3(...P(s, a + (b - a) * v), h1 - PK); }), body, 0, 0, 0, false);
      } else add(g, paramGeo(N, 1, (u, v) => W3(...P(sU(u), off(k, sU(u)) * (1 - v)), h1)), edgeW);
    }
    add(g, paramGeo(N, 1, (u, v) => at(0, sU(u), 0.025, 0.025 * v)), M.plinth, 0, 0, 0, false);
    const items = [];
    if (fill) for (let k = 0; k < 3; k++) {
      let s = 0.16 + R() * 0.08;
      while (s < L - 0.34) {
        const [w, h] = BOOKF[Math.floor(R() * BOOKF.length)]; if (s + w > L - 0.16) break;
        const c = s + w / 2;
        if (R() < fill) {
          const p = P(c, 0), q = P(c, 1), ta = P(c - 0.05, off(k + 1, c - 0.05)), tb = P(c + 0.05, off(k + 1, c + 0.05));
          let nx = -(tb[1] - ta[1]), ny = tb[0] - ta[0]; const l = Math.hypot(nx, ny), sg = (nx * (q[0] - p[0]) + ny * (q[1] - p[1])) < 0 ? -1 : 1; nx *= sg / l; ny *= sg / l;
          const LE = 0.17, put = (dx, ex) => { const art = nextArt(), [x, y] = P(c + dx, off(k + 1, c + dx)), m = 0.014 + ex + h / 2 * Math.sin(LE); items.push({ x: x + nx * m, y: Y(H[k] - PK) + h / 2 * Math.cos(LE) + 0.004, z: -(y + ny * m), w, h, d: 0.016 + R() * 0.012, ry: Math.atan2(nx, -ny), rx: -LE, color: artBg(art), art }); };
          put(0, 0); if (R() < 0.14) put(0.05, 0.024);
        }
        s += w + 0.018 + R() * R() * 0.09;
      }
    }
    if (items.length) shelve(g, items);
    for (const s of lamps) { const a = P(s - 0.1, 0), b = P(s + 0.1, 0); twinLamp(...P(s, 0.085), H[3], b[0] - a[0], b[1] - a[1]); }
    for (let i = 0; i < 12; i++) { const a = L * i / 12, b = L * (i + 1) / 12, m = Math.max(off(0, a), off(0, b), off(0, (a + b) / 2)), q = [P(a, 0), P(b, m)]; blockRect(Math.min(q[0][0], q[1][0]), Math.min(q[0][1], q[1][1]), Math.max(q[0][0], q[1][0]), Math.max(q[0][1], q[1][1])); }
  };

  // ══════════ 천장 (홀 3.0 m) — 매끈한 흰 천장 + 매립 직사각 조명판 1,200 × 600 (간격 2.4 × 2.0 m) ══════════
  // 1F 코드에는 아직 천장 조명판 정의가 없어(1F 천장 = SKP 평천장) 이 판 크기 · 간격을 B1 기준으로 둔다
  if (BARE) buildArchB1(g, glows); // 비운 층: 설계도면 천장 (archb1.js)
  else {
    const x0 = 7.9, x1 = 23.8, y0 = 27.3, y1 = 36.05, PW = 1.2, PD = 0.6, px = 2.4, py = 2.0, RD = 0.035;
    const nx = Math.floor((x1 - x0) / px), ny = Math.floor((y1 - y0) / py);
    const ox = x0 + (x1 - x0 - (nx - 1) * px) / 2, oy = y0 + (y1 - y0 - (ny - 1) * py) / 2;
    const cells = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cells.push([ox + i * px, oy + j * py]);
    const V = (a, b) => new THREE.Vector2(a, b);
    const cs = new THREE.Shape([V(x0, y0), V(x1, y0), V(x1, y1), V(x0, y1)]);
    for (const [cx, cy] of cells) cs.holes.push(new THREE.Path([V(cx - PW / 2, cy - PD / 2), V(cx - PW / 2, cy + PD / 2), V(cx + PW / 2, cy + PD / 2), V(cx + PW / 2, cy - PD / 2)]));
    const cg = new THREE.ShapeGeometry(cs); cg.rotateX(-Math.PI / 2);
    add(g, cg, std(0xf4f2ec, { roughness: 0.95, side: DS }), 0, Y(CH), 0, false);
    const panelMat = glow(0xfff4e2, 1, 0xdcd7cb); glows.push({ mat: panelMat, base: 1, kind: 'panel' });
    const qg = new THREE.PlaneGeometry(PW, PD); qg.rotateX(Math.PI / 2);
    const im = new THREE.InstancedMesh(qg, panelMat, cells.length), m4 = new THREE.Matrix4();
    cells.forEach(([x, y], i) => { m4.makeTranslation(x, Y(CH) + RD, -y); im.setMatrixAt(i, m4); });
    g.add(im);
    const trim = std(0xe9e6df, { roughness: 0.8 });
    for (const [cx, cy] of cells) {
      mbox(trim, cx - PW / 2, cy - PD / 2 - 0.006, cx + PW / 2, cy - PD / 2, CH, CH + RD, false); mbox(trim, cx - PW / 2, cy + PD / 2, cx + PW / 2, cy + PD / 2 + 0.006, CH, CH + RD, false);
      mbox(trim, cx - PW / 2 - 0.006, cy - PD / 2, cx - PW / 2, cy + PD / 2, CH, CH + RD, false); mbox(trim, cx + PW / 2, cy - PD / 2, cx + PW / 2 + 0.006, cy + PD / 2, CH, CH + RD, false);
    }
  }

  // ══════════ 1 · 2 · 3 긴 나무 굴 하나 (검토 9차) — 둥근 천장 · 한 줄로 이어진 둥근 구멍 · 걸어 들어가는 출입구, 창 셋은 캐릭터 포토 프레임 ══════════
  const YB = BOX.back;
  {
    const T = BOX.t, TAU = Math.PI * 2, V2 = (a, b) => new THREE.Vector2(a, b);
    const edgeM = wood(FIN.plyEdge);
    const rectS = (a0, h0, a1, h1) => new THREE.Shape([V2(a0, h0), V2(a1, h0), V2(a1, h1), V2(a0, h1)]);
    const circ = (sh, x, h, r) => { const p = new THREE.Path(); p.absarc(x, h, r, 0, TAU, true); sh.holes.push(p); };
    const winZ = (w) => {
      const q = (info && info.glass || []).find((gl) => gl.level === 'B1' && gl.bbox[2] < 27.6 && gl.bbox[3] > 26.9 && gl.bbox[0] < w[1] - 0.1 && gl.bbox[1] > w[0] + 0.1 && gl.bbox[1] - gl.bbox[0] < 4);
      return q ? [q.bbox[4] - FL, q.bbox[5] - FL] : [0.75, 2.2];
    };
    const { x0: X0, x1: X1, front: F, wall: HW, rise, door: DR } = BOX, yc = (YB + F) / 2, ri = (F - YB) / 2 - T;
    const ringCol = { red: RING['#e0341f'] ?? '#e0341f', cobalt: RING['#1f47d6'] ?? '#1f47d6' };
    // 볼트 단면: 벽 HW 까지 곧게, 그 위 얕은 타원 (반폭 a · 솟음 b)
    const vaultPts = (a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return V2(yc + a * Math.cos(t), HW + b * Math.sin(t)); });
    const inner = vaultPts(ri, rise), outer = vaultPts(ri + T, rise + T);
    // 앞판 (라운지 쪽) — 둥근 구멍 한 줄 + 네모 출입구
    const fs = new THREE.Shape([V2(X0, 0), V2(DR.x0, 0), V2(DR.x0, DR.h), V2(DR.x1, DR.h), V2(DR.x1, 0), V2(X1, 0), V2(X1, HW), V2(X0, HW)]);
    for (const q of BOX.holes) circ(fs, q.x, q.hc, q.d / 2);
    placed(slabGeo(fs, T), plyMat, xhM(F, -1));
    // 뒤판 (창 쪽) — 실제 창 자리만 네모로 뚫음
    const bs = rectS(X0, 0, X1, HW);
    for (const wi of [1, 2]) { const w = BOX.windows[wi], [z0, z1] = winZ(w); bs.holes.push(new THREE.Path([V2(w[0], z0), V2(w[0], z1), V2(w[1], z1), V2(w[1], z0)])); }
    placed(slabGeo(bs, T), plyMat, xhM(YB, 1));
    // 둥근 천장 · 동쪽 끝판 · 서쪽 아치 입구 테
    placed(slabGeo(new THREE.Shape([...outer, ...[...inner].reverse()]), X1 - X0), plyMat, yhM(X1, 1));
    placed(slabGeo(new THREE.Shape([...vaultPts(ri - 0.001, rise - 0.001), ...vaultPts(ri - 0.006, rise - 0.006).reverse()]), X1 - X0 - 0.01), backM, yhM(X1 - 0.005, 1), false); // 속 천장 크림
    const ends = new THREE.Shape([V2(YB, 0), ...outer, V2(F, 0)]); circ(ends, BOX.endLens.y, BOX.endLens.hc, BOX.endLens.d / 2);
    placed(slabGeo(ends, T), plyMat, yhM(X1 + T, 1));
    const uBand = (a, b, o) => { const A = vaultPts(a + o, b + o), B = vaultPts(a, b); return new THREE.Shape([V2(yc - a - o, 0), ...A, V2(yc + a + o, 0), V2(yc + a, 0), ...[...B].reverse(), V2(yc - a, 0)]); };
    placed(slabGeo(uBand(ri, rise, T + 0.004), 0.012), edgeM, yhM(X0, 1), false);
    // 볼트를 따라 도는 가는 판 이음선 (휘어 감은 나무 띠)
    const seamM = wood(shade(FIN.ply, 0.82));
    for (let x = X0 + 0.29; x < X1 - 0.1; x += 0.29) {
      placed(slabGeo(new THREE.Shape([...vaultPts(ri + 0.001, rise + 0.001), ...vaultPts(ri - 0.003, rise - 0.003).reverse()]), 0.004), seamM, yhM(x, 1), false);
      if (!BOX.windows.some((w) => x > w[0] - 0.02 && x < w[1] + 0.02)) mbox(seamM, x - 0.004, YB + T, x, YB + T + 0.002, 0, HW, false);
    }
    mbox(M.oak, X0, YB + T, X1, F - T, 0, 0.005, false);                                   // 나무 바닥 (턱 없음)
    for (const y of [YB + T + 0.012, F - T - 0.012]) mbox(lamp(0xffe2bc, 1.5), X0 + 0.05, y - 0.008, X1 - 0.02, y + 0.008, HW - 0.012, HW, false); // 볼트 시작선 빛 줄
    // 구멍 테: 나무 또는 색 (앞으로 25 · 안으로 20 나온 둥근 테) · 렌즈
    const ringAt = (x, h, r, mat, lensCol, place) => {
      const sh = new THREE.Shape(); sh.absarc(0, 0, r + 0.045, 0, TAU, false); const p = new THREE.Path(); p.absarc(0, 0, r - 0.004, 0, TAU, true); sh.holes.push(p);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: T + 0.045, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3, curveSegments: 56 });
      place(geo, mat);
      if (lensCol) { const c = parseInt(lensCol.slice(1), 16), lm = new THREE.MeshStandardMaterial({ color: c, roughness: 0.2, transparent: true, opacity: 0.6, emissive: c, emissiveIntensity: 0.35, side: DS }); glows.push({ mat: lm, base: 0.35, kind: 'lamp' }); const lg = new THREE.CircleGeometry(r, 48); lg.translate(0, 0, T / 2 + 0.02); place(lg, lm, false); }
    };
    for (const q of BOX.holes) {
      const mat = q.ring === 'wood' ? edgeM : surf(q.ring === 'red' ? ringCol.red : ringCol.cobalt, 'lacquer', { roughness: 0.6, side: DS });
      ringAt(q.x, q.hc, q.d / 2, mat, q.lens, (geo, m, cast = true) => { const o = add(g, geo, m, q.x, Y(q.hc), -(F + 0.025), cast); return o; });
    }
    { const q = BOX.endLens; ringAt(0, 0, q.d / 2, edgeM, q.lens, (geo, m, cast = true) => { geo.rotateY(-Math.PI / 2); add(g, geo, m, X1 + T + 0.025, Y(q.hc), -q.y, cast); }); }
    // 출입구 테
    for (const [a, b, h0, h1] of [[DR.x0 - 0.05, DR.x0, 0, DR.h + 0.05], [DR.x1, DR.x1 + 0.05, 0, DR.h + 0.05], [DR.x0, DR.x1, DR.h, DR.h + 0.05]]) mbox(edgeM, a, F - T - 0.02, b, F + 0.025, h0, h1);
    // 창 안턱: 나무 · 캐릭터 판은 유리 안쪽, 창마다 한쪽은 비운다 (복도 쪽에는 아무것도 덧대지 않음)
    const y0 = YB + T + 0.03;
    const cut = (name, u, v, H, rot, px, py, [cx0, cx1, cz0]) => { // 판: (u, v) = 그림 왼쪽 아래, H = 높이, (px, py) 축 둘레 rot. [cx0, cx1, cz0] 밖은 잘라 낸다
      const t = PEEK[name], W = H * t.image.width / t.image.height, cs = Math.cos(rot), sn = Math.sin(rot), top = v + H + 0.25;
      const geo = new THREE.PlaneGeometry(cx1 - cx0, top - cz0), pa = geo.attributes.position, uv = geo.attributes.uv;
      for (let n = 0; n < 4; n++) { const X = (cx0 + cx1) / 2 + pa.getX(n), Z = (cz0 + top) / 2 + pa.getY(n), dx = X - u - px, dz = Z - v - py; uv.setXY(n, (dx * cs + dz * sn + px) / W, (-dx * sn + dz * cs + py) / H); }
      const back = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, color: 0x3a2c24, roughness: 0.8, side: DS }), front = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.7, side: DS });
      for (let n = 0; n < 6; n++) { const q = add(g, geo, n === 5 || n === 0 ? front : back, (cx0 + cx1) / 2, Y((cz0 + top) / 2), -(y0 + 0.018 - n * 0.0036), n === 5); q.receiveShadow = true; }
    };
    BOX.windows.forEach((w, wi) => {
      const [z0, z1] = winZ(w), q0 = 27.283, q1 = YB + T + 0.012, LT = 0.02, [A, B] = w;
      for (const [u0, v0, u1, v1] of [[A, z0, B, z0 + LT], [A, z1 - LT, B, z1], [A, z0, A + LT, z1], [B - LT, z0, B, z1]]) mbox(plyMat, u0, q0, u1, q1, v0, v1, false);
      if (wi === 2) cut('hechi', A - 1.22, 0.18, 1.8, -0.2, 1.11, 0.58, [A - 0.03, B, z0 - 0.02]);
      else if (wi === 1) cut('moo', A + 0.07, -0.12, 1.6, 0.05, 0.42, 0.24, [A - 0.03, B + 0.03, z0 - 0.02]);
      else { // 10차 백호 — 양면: 복도에서는 창 오른쪽에서 끼어들고, 방 안에서는 창틀을 넘어 뛰어나온 온몸
        const K = 1.4 / 610, u = B - 470 * K, v = z0 - 245 * K; cut('hou2', u, v, 1.4, 0, 0, 0, [A + 0.3, B + 0.02, z0 - 0.02]);
        const xc = u + 312 * K, W = 540 * K, cx = xc + (312 - 270) * K, by = YB + 0.135;
        const face = new THREE.MeshStandardMaterial({ map: PEEK.hou2, alphaTest: 0.5, roughness: 0.7 }), side = new THREE.MeshStandardMaterial({ map: PEEK.hou2, alphaTest: 0.5, color: 0x5d4230, roughness: 0.8, side: DS });
        for (let n = 0; n < 7; n++) { const q = add(g, new THREE.PlaneGeometry(W, 1.4), n === 6 ? face : side, cx, Y(v + 0.7), -(by + n * 0.0035), n === 6); q.rotation.y = Math.PI; q.receiveShadow = true; }
      }
    });
    blockRect(X0, YB, X1, YB + T); blockRect(X1, YB, X1 + T, F); blockRect(X0, F - T, DR.x0, F); blockRect(DR.x1, F - T, X1, F);

    // ── 서쪽 창 (백호) 10차: 책꽂이를 없애고 창을 그대로 드러낸다 — 벽 안쪽 월넛 액자 + 세 단 곡면 창가 자리
    {
      const [A, B] = BOX.windows[0], [z0, z1] = winZ(BOX.windows[0]), y1 = YB + 0.12, fw = 0.07, SS = BOX.seat;
      for (const [a, b, h0, h1] of [[A - fw, A, z0 - fw, z1 + fw], [B, B + fw, z0 - fw, z1 + fw], [A, B, z0 - fw, z0], [A, B, z1, z1 + fw]]) mrbox(wood(FIN.ply), a, YB, b, y1, h0, h1, 0.008);
      mbox(lamp(0xffe2bc, 1.6), A + 0.02, y1 - 0.03, B - 0.02, y1 - 0.015, z1 - 0.006, z1 - 0.001, false); // 윗변 속 선 조명
      const step = (r, h0, h1) => { const s = new THREE.Shape(); s.moveTo(SS.x0, YB); s.lineTo(SS.cx + r, YB); s.absarc(SS.cx, YB, r, 0, Math.PI / 2, false); s.lineTo(SS.x0, YB + r); s.closePath(); slab(s, h0, h1 - 0.02, plyMat); slab(s, h1 - 0.02, h1, M.oak); };
      SS.steps.forEach(([r, h], i) => { step(r, i + 1 < SS.steps.length ? SS.steps[i + 1][1] : 0, h); });
      for (const [x, c] of [[8.42, 0xf3ead6], [8.83, COL.cobalt], [9.24, 0xf3ead6]]) rbox(g, 0.38, 0.05, 0.36, 0.022, fabric(c, 0.96), x, Y(0.625), -(YB + 0.22), true, 3);
      const rm = SS.steps[2][0]; blockRect(SS.x0, YB, SS.cx + rm, YB + SS.steps[0][0]); blockRect(SS.x0, YB, SS.cx + 0.5, YB + rm);
    }
    lights.push({ p: [9.6, Y(2.2), -(F + 0.4)], c: 0xffe1b8, i: 1.6, d: 4.5, kind: 'lamp' });
    lights.push({ p: [13.4, Y(2.3), -yc], c: 0xffe1b8, i: 1.5, d: 4.5, kind: 'lamp' });
    // 남쪽 복도 (외부 전경 컷용 — 바닥 · 천장 · 맞은편 벽 · 천장 빛판)
    {
      const cx0 = -0.9, cx1 = 48, cy0 = 12, cy1 = 27.2; // 검토 9차: 벽 · 기둥은 SKP 모델 그대로, 바닥 · 천장 마감만 얹는다
      mbox(surf(0xc9c3b8, 'plaster', { roughness: 0.85, emissive: 0xc9c3b8, emissiveIntensity: 0.35 }), cx0, cy0, cx1, cy1, -0.02, 0.004, false);
      mbox(std(0xf1efea, { roughness: 0.95, emissive: 0xf1efea, emissiveIntensity: 0.45 }), cx0, cy0, cx1, cy1, 3.0, 3.02, false);
      const cpm = glow(0xfff4e2, 1, 0xdcd7cb); glows.push({ mat: cpm, base: 1, kind: 'panel' });
      for (let x = 1.4; x < cx1; x += 2.4) for (const y of [22.2, 25.85]) mbox(cpm, x - 0.6, y - 0.3, x + 0.6, y + 0.3, 2.99, 3.0, false);
    }
  }

  // ══════════ 4 신발 벗는 둥근 바닥 · 5 물결 서가 고리 네 토막 · 6 바닥 띠 ══════════
  const LZ = PLAN.zones.find((z) => z.shape.circle).shape.circle; // [x, y, r]
  {
    const cg = new THREE.CircleGeometry(LZ[2], 128); cg.rotateX(-Math.PI / 2);
    add(g, cg, surf(0xe9dcc2, 'carpet', { roughness: 1 }), LZ[0], FL + 0.008, -LZ[1], false);
  }
  const segTop = []; // 토막별 윗선 함수 (버섯 스탠드 받침 높이)
  {
    const bodyM = plyMat, plD = std(0x2e2721, { roughness: 0.9, side: DS });
    const strip = lamp(0xffd9a0, 1.6); strip.side = DS;
    const items = [];
    // 부채꼴 덩어리: 반지름 r0..r1, 각 a0..a1, 높이 h0(a)..h1(a)
    const ring = (cx, cy, r0, r1, a0, a1, h0, h1, mat, n = 48) => {
      const f = (v) => (typeof v === 'function' ? v : () => v), H0 = f(h0), H1 = f(h1);
      const pt = (a, r, h) => W3(cx + r * Math.cos(a), cy + r * Math.sin(a), h);
      const A = (u) => a0 + (a1 - a0) * u;
      for (const geo of [
        paramGeo(n, 1, (u, v) => pt(A(u), r0 + (r1 - r0) * v, H1(A(u)))),
        paramGeo(n, 1, (u, v) => pt(A(u), r0 + (r1 - r0) * v, H0(A(u)))),
        paramGeo(n, 1, (u, v) => pt(A(u), r1, H0(A(u)) + (H1(A(u)) - H0(A(u))) * v)),
        paramGeo(n, 1, (u, v) => pt(A(u), r0, H0(A(u)) + (H1(A(u)) - H0(A(u))) * v)),
        paramGeo(1, 1, (u, v) => pt(a0, r0 + (r1 - r0) * u, H0(a0) + (H1(a0) - H0(a0)) * v)),
        paramGeo(1, 1, (u, v) => pt(a1, r0 + (r1 - r0) * u, H0(a1) + (H1(a1) - H0(a1)) * v)),
      ]) add(g, geo, mat);
    };
    S(5).forEach((sh, si) => {
      const [cx, cy, r0, r1, d0, d1] = sh.sector, a0 = rad(d0), a1 = rad(d1), rm = (r0 + r1) / 2;
      const top = (a) => { const t = Math.min(1, Math.max(0, (a - a0) / (a1 - a0))); return 0.4 + 0.55 * Math.sin(Math.PI * t) ** 2; }; // 양 끝 400 · 가운데 950
      segTop.push({ a0, a1, top });
      const tb = (a) => top(a) - 0.04;
      ring(cx, cy, r0 + 0.05, r1 - 0.04, a0 + 0.01, a1 - 0.01, 0, 0.06, plD);           // 걸레받이 (밑 그림자 틈)
      ring(cx, cy, r0, r1, a0, a1, 0.06, 0.09, bodyM);                                    // 밑판
      ring(cx, cy, rm - 0.012, rm + 0.012, a0, a1, 0.09, tb, bodyM);                       // 가운데 등판
      ring(cx, cy, r0 - 0.02, r1 + 0.01, a0, a1, tb, top, bodyM);                          // 비스듬한 윗판
      ring(cx, cy, r0 + 0.004, r0 + 0.006, a0 + 0.02, a1 - 0.02, (a) => tb(a) - 0.016, tb, strip, 48); // 윗판 밑 빛 띠 (안쪽)
      ring(cx, cy, r1 - 0.006, r1 - 0.004, a0 + 0.02, a1 - 0.02, (a) => tb(a) - 0.016, tb, strip, 48); // (바깥쪽)
      // 가운데 선반 (윗선이 0.66 넘는 구간만)
      const steps = 60; let ma = null, mb = null;
      for (let k = 0; k <= steps; k++) { const a = a0 + (a1 - a0) * k / steps; if (top(a) > 0.68) { if (ma == null) ma = a; mb = a; } }
      if (ma != null && mb - ma > 0.05) ring(cx, cy, r0 + 0.01, r1 - 0.01, ma, mb, 0.44, 0.465, bodyM, 24);
      // 칸막이 · 책 (안 · 밖 모두 표지가 보이게)
      const n = Math.max(1, Math.round((a1 - a0) * r0 / 0.55));
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, hh = tb(a) - 0.09;
        const dv = box(g, r1 - r0 - 0.01, hh, 0.022, M.ply, cx + rm * Math.cos(a), Y(0.09 + hh / 2), -(cy + rm * Math.sin(a)));
        dv.rotation.y = a;
        if (i === n) break;
        const a2 = a0 + (a1 - a0) * (i + 1) / n;
        for (const [rb, lean] of [[r0 + 0.07, 0.16], [r1 - 0.07, -0.16]]) {
          for (const base of [0.09, 0.465]) {
            if (base > 0.1 && !(ma != null && a > ma - 0.01 && a2 < mb + 0.01)) continue;
            if (base < 0.1 && rb > rm && (i === 0 || i === n - 1)) { // 서가 끝 바깥쪽 아랫단 = 신발 넣는 칸
              for (let k = 0; k < 2; k++) { const ak = a + (a2 - a) * (0.3 + 0.4 * k), sm = std([0xf4efe4, 0x1f47d6, 0xf26a1b, 0x9cc4e8][(si * 2 + k + (i ? 1 : 0)) % 4], { roughness: 0.8 });
                for (const d of [-1, 1]) { const q = rbox(g, 0.17, 0.06, 0.065, 0.028, sm, cx + (rb - 0.02) * Math.cos(ak + d * 0.018), Y(0.12), -(cy + (rb - 0.02) * Math.sin(ak + d * 0.018)), false, 3); q.rotation.y = ak; } }
              continue;
            }
            const cnt = 2 + Math.floor(R() * 2);
            for (let k = 0; k < cnt; k++) {
              const ak = a + (a2 - a) * (0.18 + 0.64 * (k + R() * 0.3) / cnt), lim = (base > 0.1 ? tb(ak) : Math.min(0.44, tb(ak))) - base - 0.04, bh = Math.min(lim, 0.2 + R() * 0.07);
              if (bh < 0.12) continue;
              const art = nextArt();
              items.push({ x: cx + rb * Math.cos(ak), y: Y(base + bh / 2), z: -(cy + rb * Math.sin(ak)), w: 0.15 + R() * 0.05, h: bh, d: 0.018, ry: ak + Math.PI / 2, rx: lean, color: artBg(art), art, both: true });
            }
          }
        }
      }
      blockers.push({ arc: { cx, cz: -cy, r0, r1, a0, a1 } });
    });
    shelve(g, items);
  }
  // ══════════ 8 버섯 갓 스탠드 (서가 윗판 위) · 9 큰 바닥 방석 5 + 낮은 코발트 원탁 · 10 달 흔들의자 ══════════
  {
    S(9).forEach((sh) => {
      if (sh.poly) { // 큰 네모 방석 900 × 900 × 120
        const q = rrOf(sh.poly), m = rbox(g, q.w, 0.12, q.h, 0.05, fabric(hexOf(sh.style), 0.95), q.x, Y(0.008 + 0.06), -q.y, true, 3);
        m.rotation.y = q.a;
      } else if (sh.circle) { const [x, y, r] = sh.circle; cyl(g, r, 0.05, fabric(0xf2c14a, 0.95), x, Y(0.033), -y, 48); } // 낮은 주황 원판

    });
    lights.push({ p: [LZ[0], Y(2.3), -LZ[1]], c: 0xffe1b8, i: 2.2, d: 6, kind: 'lamp' });
  }

  // ══════════ 13 돌리는 책 칸 서가벽 (7 × 5) · 열쇠 칸 · 엿보기 창 · 방 안으로 여는 문 b1BookDoor ══════════
  const wx0 = GRID.x0, wy0 = GRID.y0, wx1 = GRID.x1, wy1 = GRID.y1;
  const DOOR = { y0: GRID.door.y0, y1: GRID.door.y1, h: GRID.door.h };
  const ROOM = PLAN.zones[0].shape.poly;                // 히든 방 평면
  const ryC = STAIR.under.C - 0.02, ryB = STAIR.under.B - 0.02, xBC = STAIR.B[2]; // 계단참 밑면
  {
    const V2 = (a, b) => new THREE.Vector2(a, b), G0 = 0.007, DX = wx1 - 0.12, DP = 0.3, BD = 0.026, ZS = GRID.shelves, items = [], PP = GRID.peep;
    const opalS = lamp(COL.opal, 1.5);
    // 몸판 (두께 50 · 엿보기 구멍) + 방 쪽 투톤
    const segs = [[wy0, DOOR.y0 - G0, 0, ryC], [DOOR.y1 + G0, wy1, 0, ryC], [DOOR.y0 - G0, DOOR.y1 + G0, DOOR.h + G0, ryC]];
    const plate = (y0, y1, h0, h1) => { const s = new THREE.Shape([V2(y0, h0), V2(y1, h0), V2(y1, h1), V2(y0, h1)]); if (PP.y - PP.r > y0 && PP.y + PP.r < y1 && PP.h - PP.r > h0 && PP.h + PP.r < h1) { const p = new THREE.Path(); p.absarc(PP.y, PP.h, PP.r, 0, Math.PI * 2, true); s.holes.push(p); } return s; };
    for (const [a, b, h0, h1] of segs) {
      placed(slabGeo(plate(a, b, h0, h1), 0.05), backM, yhM(wx0 + 0.05, 1));
      if (h0 < 1.2) for (const [u0, u1, m] of [[h0, 1.2, M.red], [1.2, h1, M.maple]]) placed(slabGeo(plate(a, b, u0, u1), 0.012), m, yhM(wx0, 1), false);
      else placed(slabGeo(plate(a, b, h0, h1), 0.012), M.maple, yhM(wx0, 1), false);
    }
    { const rg = new THREE.TorusGeometry(PP.r + 0.006, 0.014, 12, 48); rg.rotateY(Math.PI / 2); for (const x of [wx0 + 0.052, wx0 - 0.012]) add(g, rg, edgeW, x, Y(PP.h), -PP.y); const gd = new THREE.CircleGeometry(PP.r, 48); gd.rotateY(Math.PI / 2); add(g, gd, std(0xcfe6ee, { roughness: 0.05, transparent: true, opacity: 0.2, side: DS }), wx0 + 0.02, Y(PP.h), -PP.y, false); }
    // 앞 틀: 걸레받이 · 윗막이 · 선반 · 어긋난 칸막이 (월넛 세로결 서가)
    const X0 = wx1 - DP, sm = lamp(0xffdcae, 1.1);
    mbox(plyMat, wx0 + 0.05, wy0, wx1, wy1, ZS[6], ryC); // 윗막이
    const section = (y0, y1, cols, r0) => {
      mbox(plyMat, wx0 + 0.05, y0, wx1, y1, 0, ZS[0]); if (r0) mbox(plyMat, X0, y0, wx1 - 0.004, y1, ZS[0], ZS[r0]);
      for (const y of [y0, y1 - BD]) mbox(edgeW, X0, y, wx1, y + BD, 0, ZS[6]);
      for (let r = 0; r < 7; r++) mbox(edgeW, X0, y0, wx1 + 0.004, y1, ZS[r] - BD / 2, ZS[r] + BD / 2);
      for (let r = r0; r < 6; r++) {
        const h0 = ZS[r] + BD / 2, h1 = ZS[r + 1] - BD / 2, W = y1 - y0 - BD, list = r === 5 ? [1] : cols[r % 2], sum = list.reduce((a, b) => a + b, 0); let y = y0 + BD / 2;
        mbox(sm, wx1 - 0.05, y0 + BD, wx1 - 0.04, y1 - BD, h1 - 0.005, h1 - 0.001, false);
        list.forEach((w0, c) => {
          const w = W * w0 / sum, a = y + BD / 2, b = y + w - BD / 2; if (c) mbox(edgeW, X0, y - BD / 2, wx1 - 0.006, y + BD / 2, h0, h1); y += w;
          const id = [cols === GRID.north ? 'n' : 's', r, c].join(''), len = b - a, mh = h1 - h0;
          if (PP.y > a && PP.y < b && PP.h > h0 && PP.h < h1) return;
          const sp = GRID.special[id];
          if (sp && sp[0] === '#') mbox(std(parseInt(sp.slice(1), 16), { roughness: 0.7 }), X0 + 0.004, a, X0 + 0.01, b, h0, h1, false);
          if (sp === 'lamp') { add(g, new THREE.SphereGeometry(0.085, 32, 20), opalS, wx1 - 0.15, Y(h0 + 0.1), -(a + b) / 2, false); cyl(g, 0.035, 0.018, blackM, wx1 - 0.15, Y(h0 + 0.009), -(a + b) / 2, 20); return; }
          if (r === 5) { for (let q = 0, s = a + 0.08; s < b - 0.3; q++, s += 0.34 + R() * 0.12) { if (q % 3 === 1) { const ar = nextArt(); items.push({ x: wx1 - 0.13, y: Y(h0 + 0.15), z: -(s + 0.12), w: 0.23, h: 0.29, d: 0.02, ry: Math.PI / 2, rx: -0.16, color: artBg(ar), art: ar }); } else { let hh = h0; for (let k = 0; k < 3 + q % 3; k++) { const tt = 0.022 + R() * 0.02; items.push({ x: wx1 - 0.15, y: Y(hh + tt / 2), z: -(s + 0.12), w: 0.25 - k * 0.012, h: tt, d: 0.2, ry: Math.PI / 2 + (R() - 0.5) * 0.12, color: pick(PICTURE) }); hh += tt; } } } return; }
          if (sp === 'face' || (sp && sp[0] === '#' && len > 0.5)) faceRun(items, wx1 - 0.02, -(a + 0.005), Math.PI / 2, len - 0.01, Y(h0), mh - 0.02, 0.11);
          else fillRun(items, wx1 - 0.025, -(a + 0.004), Math.PI / 2, len - 0.008, Y(h0), mh, 0.22, PICTURE);
        });
      }
    };
    const [eS, eN] = GRID.ends; section(DOOR.y1 + G0, eN, GRID.north, 0); section(eS, DOOR.y0 - G0, GRID.south, 1); // 양 끝은 건물 기둥을 감싼 판
    mbox(plyMat, wx0 + 0.05, wy0, wx1, eS, 0, ZS[6]); mbox(plyMat, wx0 + 0.05, eN, wx1, wy1, 0, ZS[6]);
    { // 문 위 한 칸
      mbox(edgeW, X0, DOOR.y0 - G0, wx1 + 0.004, DOOR.y1 + G0, ZS[5] + 0.006, ZS[5] + BD + 0.004); let s = DOOR.y0 + 0.06;
      for (let q = 0; s < DOOR.y1 - 0.25; q++, s += 0.36) { if (q === 1) { add(g, new THREE.SphereGeometry(0.1, 32, 20), opalS, wx1 - 0.15, Y(ZS[5] + BD + 0.12), -(s + 0.12), false); continue; } let hh = ZS[5] + BD + 0.004; for (let k = 0; k < 5; k++) { const tt = 0.024 + R() * 0.02; items.push({ x: wx1 - 0.15, y: Y(hh + tt / 2), z: -(s + 0.12), w: 0.25 - k * 0.01, h: tt, d: 0.2, ry: Math.PI / 2 + (R() - 0.5) * 0.14, color: pick(PICTURE) }); hh += tt; } }
    }
    shelve(g, items);
    // ── 문짝: 가운데 네 권이 다이얼처럼 돈다 — 네 권의 그림이 이어지면 동그라미가 되고 문이 열린다
    const leaf = new THREE.Group(); leaf.name = 'b1BookDoor'; leaf.position.set(DX, FL, -DOOR.y1); leaf.userData.openAngle = rad(-90); leaf.userData.closedAngle = 0; g.add(leaf);
    const LW = DOOR.w = DOOR.y1 - DOOR.y0, lb = (m, x0, x1, a, b, h0, h1, cast = true) => box(leaf, x1 - x0, h1 - h0, b - a, m, (x0 + x1) / 2, (h0 + h1) / 2, LW - (a + b) / 2, cast); // a, b = 남쪽 끝에서
    const PZ = GRID.puzzle, pA = PZ.h - 0.39, pB = PZ.h + 0.39;
    lb(plyMat, 0, 0.03, 0, LW, 0.006, DOOR.h); lb(plyMat, 0.03, 0.12, 0, LW, pA, pB); lb(plyMat, 0.03, 0.12, 0, LW, 0.006, 0.1);
    for (const [a, b] of [[0, 0.028], [LW - 0.028, LW]]) lb(edgeW, 0.03, 0.12, a, b, 0.006, DOOR.h);
    lb(edgeW, 0.03, 0.12, 0, LW, DOOR.h - 0.028, DOOR.h); lb(edgeW, 0.03, 0.124, 0, LW, pB - 0.01, pB + 0.014); lb(edgeW, 0.03, 0.124, 0, LW, 1.79, 1.815);
    const li = []; for (const [h0, mh] of [[0.1, 0.43], [pB + 0.014, 0.42], [1.815, 0.4]]) { faceRun(li, 0.115, LW - 0.035, Math.PI / 2, LW - 0.07, h0, mh, 0.045); lb(M.brass, 0.112, 0.118, 0.028, LW - 0.028, h0 + 0.05, h0 + 0.056, false); }
    shelve(leaf, li);
    lb(M.red, -0.014, 0, 0, LW, 0.006, 1.2); lb(M.maple, -0.014, 0, 0, LW, 1.2, DOOR.h);
    for (const z of [-0.0015, LW + 0.0015]) box(leaf, 0.118, DOOR.h - 0.01, 0.003, M.vermil, 0.06, DOOR.h / 2, z, false);
    for (const h of [0.3, 1.12, 1.95]) cyl(leaf, 0.014, 0.14, M.brass, -0.008, h, 0, 16);
    rbox(leaf, 0.03, 0.05, 0.62, 0.012, M.vermil, -0.05, 1.0, LW / 2, true, 2);                                   // 방 쪽 밀대
    for (const y of [DOOR.y0 - G0 / 2, DOOR.y1 + G0 / 2]) mbox(M.seam, wx0 + 0.052, y - G0 / 2, wx1 - 0.01, y + G0 / 2, 0, DOOR.h, false); // 그림자 줄눈
    const PR = 0.335, RI = [0.2, 0.248], pic = (c, S) => { const disc = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); }; disc(PR, '#f2a0b5'); disc(RI[1], '#9fd3c0'); disc(RI[0], '#f2a0b5'); for (let i = 0; i < 12; i++) { const a = (i + 0.5) * Math.PI / 6; c.fillStyle = '#e4462c'; c.beginPath(); c.arc(Math.cos(a) * 0.29 * S, Math.sin(a) * 0.29 * S, 0.014 * S, 0, 7); c.fill(); } };
    const fx = canvasTex(768, 768, (c) => { c.clearRect(0, 0, 768, 768); c.translate(384, 384); pic(c, 768 / 0.78); });
    const fp = new THREE.PlaneGeometry(0.78, 0.78); fp.rotateY(Math.PI / 2); add(leaf, fp, new THREE.MeshStandardMaterial({ map: fx, alphaTest: 0.5, roughness: 0.6 }), 0.1208, PZ.h, LW / 2, false);
    const nose = add(leaf, new THREE.SphereGeometry(0.052, 32, 20), lamp(0xe0341f, 0.25), 0.122, PZ.h, LW / 2); const noseG = glows[glows.length - 1];
    const tiles = [], TS = PZ.size;
    [[-1, 1, '#1f47d6'], [1, 1, '#f2c14a'], [-1, -1, '#2f7a58'], [1, -1, '#e4462c']].forEach(([sx, sy, spine]) => { // sx: 라운지에서 볼 때 왼(−) = 남쪽 / 오른(+) = 북쪽
      const tg = new THREE.Group(); tg.position.set(0.12, PZ.h + sy * PZ.pitch / 2, LW / 2 - sx * PZ.pitch / 2); leaf.add(tg);
      const tx = canvasTex(512, 512, (c) => { c.fillStyle = '#f6eedc'; c.fillRect(0, 0, 512, 512); const S = 512 / TS; c.save(); c.translate(256 - sx * PZ.pitch / 2 * S, 256 + sy * PZ.pitch / 2 * S); pic(c, S); c.restore(); c.fillStyle = spine; c.fillRect(sx < 0 ? 0 : 512 - 46, 0, 46, 512); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(sx < 0 ? 46 : 512 - 50, 0, 4, 512); });
      cyl(tg, TS * 0.52, 0.008, M.brass, 0.004, 0, 0, 48).rotation.z = Math.PI / 2;
      const rot = new THREE.Group(); tg.add(rot);
      const rs = rrectShape(-TS / 2, -TS / 2, TS / 2, TS / 2, 0.02), ext = (s, d) => { const q = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); q.rotateY(Math.PI / 2); return q; };
      add(rot, ext(rrectShape(-TS / 2 + 0.006, -TS / 2 + 0.006, TS / 2 - 0.006, TS / 2 - 0.006, 0.014), 0.03), std(0xfaf6ea, { roughness: 0.9 }), 0.012, 0, 0);           // 속지
      for (const x of [0.01, 0.04]) add(rot, ext(rs, 0.005), std(parseInt(spine.slice(1), 16), { roughness: 0.6 }), x, 0, 0);                                                   // 앞 · 뒤 표지판
      const cg = new THREE.ShapeGeometry(rs, 8), pa = cg.attributes.position, uv = cg.attributes.uv; for (let i = 0; i < pa.count; i++) uv.setXY(i, pa.getX(i) / TS + 0.5, pa.getY(i) / TS + 0.5); cg.rotateY(Math.PI / 2);
      add(rot, cg, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), 0.0455, 0, 0, false);
      const rim = add(rot, ext(rrectShape(-TS / 2 - 0.014, -TS / 2 - 0.014, TS / 2 + 0.014, TS / 2 + 0.014, 0.03), 0.006), lamp(0xffb04a, 3), 0.004, 0, 0, false);
      tiles.push({ rot, rim });
    });
    const ST = { start: [[90, 180, -90, 90], [0, 0, 0, 0], 0.15], turn: [[0, 45, -90, 90], [1, 0, 0, 0], 0.15], ok: [[0, 0, 0, 0], [1, 1, 1, 1], 2.6] };
    leaf.userData.setState = (k) => { const [a, on, n] = ST[k] || ST.turn; tiles.forEach((q, i) => { q.rot.rotation.x = rad(a[i]); q.rim.visible = !!on[i]; }); noseG.base = n; nose.visible = true; };
    leaf.userData.setState('turn');
    blockRect(wx0, wy0, wx1, DOOR.y0); blockRect(wx0, DOOR.y1, wx1, wy1);
  }

  // ══════════ 02 히든 방 — 투톤 벽 (위 메이플 합판 · 아래 1,200 토마토 레드 허리) · 흰 천장 · 메이플 카펫 ══════════
  {
    slab(polyShape(ROOM), 0, 0.008, surf(FIN.carpet, 'carpet', { roughness: 1 }), false);
    const xs = Math.min(...ROOM.map((p) => p[0])), ys = Math.min(...ROOM.map((p) => p[1]));
    const yN = S(14)[0].poly[0][1]; // 칸막이 서쪽 남면 (30.92)
    const two = (x0, y0, x1, y1, top) => { mbox(M.red, x0, y0, x1, y1, 0, 1.2, false); mbox(M.maple, x0, y0, x1, y1, 1.2, top, false); };
    // 남벽 투톤
    two(xs, ys - 0.025, xBC, ys, ryB); two(xBC, ys - 0.025, wx0, ys, ryC);
    { // 검토 9차: 민벽 → 초크 낙서벽 (x 서쪽 끝 ~ 계단참 경계, 높이 0.1 ~ 1.9) — 분필 턱 550 은 아이 · 휠체어 손 높이
      const cx0 = xs + 0.02, cx1 = xBC - 0.02, W = cx1 - cx0, h0 = 0.1, h1 = 1.9, S0 = 420;
      const tex = canvasTex(Math.round(W * S0), Math.round((h1 - h0) * S0), (c, w, h) => {
        c.fillStyle = '#2f3d39'; c.fillRect(0, 0, w, h);
        const r = rng(91); c.lineCap = 'round'; c.lineJoin = 'round';
        for (let i = 0; i < 46; i++) { c.globalAlpha = 0.02 + r() * 0.03; c.strokeStyle = '#ffffff'; c.lineWidth = 30 + r() * 70; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 120, y - 60 + r() * 120, x + 160 + r() * 260, y + (r() - 0.5) * 90); c.stroke(); } // 지운 자국
        // 분필 선: 조금씩 어긋나게 세 번 긋는다 — p = [[x m, 높이 m], …]
        const X = (x) => x * S0, Z = (z) => h - (z - h0) * S0;
        const line = (p, col, lw = 9) => { for (let k = 0; k < 3; k++) { c.globalAlpha = 0.5; c.strokeStyle = col; c.lineWidth = lw * (0.6 + r() * 0.5); c.beginPath(); p.forEach(([x, z], i) => { const a = X(x) + (r() - 0.5) * 5, b = Z(z) + (r() - 0.5) * 5; i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); } };
        const arc = (x, z, q, a0, a1, col, lw, sy = 1) => line(Array.from({ length: 33 }, (_, i) => { const a = a0 + (a1 - a0) * i / 32; return [x + q * Math.cos(a), z + q * sy * Math.sin(a)]; }), col, lw);
        const T2 = Math.PI * 2, wh = '#f6f3ea', ye = '#f7d75a', pk = '#f39ab2', sk = '#9ccdf0', gr = '#9fdc9a', or = '#f5a25a';
        arc(0.62, 1.42, 0.13, 0, T2, ye); for (let i = 0; i < 10; i++) { const a = i * T2 / 10; line([[0.62 + 0.18 * Math.cos(a), 1.42 + 0.18 * Math.sin(a)], [0.62 + 0.26 * Math.cos(a), 1.42 + 0.26 * Math.sin(a)]], ye); } // 해
        line([[1.0, 0.72], [1.0, 1.06], [1.42, 1.06], [1.42, 0.72], [1.0, 0.72]], wh); line([[0.95, 1.06], [1.21, 1.32], [1.47, 1.06]], or, 11); line([[1.15, 0.72], [1.15, 0.93], [1.27, 0.93], [1.27, 0.72]], sk); // 집
        [[0.42, pk], [0.35, or], [0.28, ye], [0.21, gr], [0.14, sk]].forEach(([q, col]) => arc(2.15, 0.82, q, 0, Math.PI, col, 13)); // 무지개
        arc(2.95, 1.12, 0.17, 0, T2, pk); arc(2.95, 1.12, 0.17, 0, T2, pk); for (const s of [-1, 1]) { arc(2.95 + s * 0.11, 1.31, 0.05, -0.3, Math.PI + 0.3, gr); arc(2.95 + s * 0.06, 1.15, 0.018, 0, T2, wh, 7); } arc(2.95, 1.09, 0.07, Math.PI * 1.1, Math.PI * 1.9, wh); // 뿔 난 친구 얼굴
        arc(3.55, 0.82, 0.13, 0, T2, sk, 9, 0.6); line([[3.68, 0.82], [3.8, 0.9], [3.8, 0.74], [3.68, 0.82]], sk); // 물고기
        for (const [x, z, col] of [[0.35, 0.78, pk], [0.62, 0.72, ye]]) { for (let i = 0; i < 5; i++) { const a = i * T2 / 5; arc(x + 0.045 * Math.cos(a), z + 0.14 + 0.045 * Math.sin(a), 0.032, 0, T2, col, 7); } line([[x, z + 0.06], [x - 0.01, z - 0.1]], gr); }
        line(Array.from({ length: 60 }, (_, i) => { const a = i / 59 * T2 * 3, q = 0.015 + i * 0.0021; return [1.75 + q * Math.cos(a), 1.46 + q * Math.sin(a)]; }), wh); // 소용돌이
        line([[2.42, 1.4], [2.47, 1.53], [2.52, 1.4], [2.4, 1.49], [2.54, 1.49], [2.42, 1.4]], ye); line([[3.35, 1.36], [3.4, 1.49], [3.45, 1.36], [3.33, 1.45], [3.47, 1.45], [3.35, 1.36]], ye); // 별
        c.globalAlpha = 1;
      });
      const pg = new THREE.PlaneGeometry(W, h1 - h0); pg.rotateY(Math.PI);
      tex.wrapS = THREE.RepeatWrapping; // 북쪽에서 보면 x 가 오른쪽 → 왼쪽
      add(g, pg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 }), (cx0 + cx1) / 2, Y((h0 + h1) / 2), -(ys + 0.008), false);
      mbox(M.maple, cx0, ys, cx1, ys + 0.02, h1, h1 + 0.03, false); mbox(M.oak, cx0, ys, cx1, ys + 0.07, 0.53, 0.55); mbox(M.oak, cx0, ys + 0.06, cx1, ys + 0.07, 0.55, 0.565, false); // 윗 몰딩 · 분필 턱
      const ch = [0xf6f3ea, 0xf7d75a, 0xf39ab2, 0x9ccdf0, 0x9fdc9a, 0xf5a25a];
      for (let i = 0; i < 22; i++) { const q = new THREE.CylinderGeometry(0.007, 0.007, 0.07, 10); q.rotateZ(Math.PI / 2); add(g, q, std(ch[i % 6], { roughness: 0.95 }), cx0 + 1.0 + i * 0.16, Y(0.557), -(ys + 0.035), false); }
      for (const x of [1.5, 3.1]) rbox(g, 0.13, 0.045, 0.05, 0.01, M.oak, x, Y(0.573), -(ys + 0.034), false, 2);
    }
    // 천장: 계단참 B 밑 (서) · C 밑 (동) + 사이 내림벽 — 따뜻한 흰색
    mbox(M.ceilW, xs, ys - 0.03, xBC, yN, ryB - 0.012, ryB, false);
    mbox(M.ceilW, xBC, ys - 0.03, wx0, wy1, ryC - 0.012, ryC, false);
    mbox(M.maple, xBC, ys - 0.03, xBC + 0.018, wy1, ryB - 0.012, ryC, false);
    // 건물 기둥 (네모 흰 기둥) 은 감싸지 않고 그대로 둔다
  }

  // ══════════ 14 북쪽 칸막이 · 꼬마 비밀 문 (x 2.75 ~ 3.45, 반쯤 열림 → 계단 밑 이야기 굴) · 19 냉장고 문 ══════════
  {
    const P = S(14)[0].poly; // [-0.6,30.92] [4.07,30.92] [4.07,31.25] [8.15,31.25] [8.15,31.37] [3.95,31.37] [3.95,31.04] [-0.6,31.04]
    const [kx0, , kx1] = S(14)[1].rect, KD = { x0: kx0, x1: kx1, h: 1.35 };
    const wA = { x0: P[0][0], x1: P[1][0], y0: P[0][1], y1: P[6][1] }, wB = { x0: P[1][0], x1: P[3][0], y0: P[2][1], y1: P[4][1] }, jx0 = P[5][0];
    const [fx0, , fx1, fy1] = S(19)[0].rect;
    // 서쪽 칸막이 (계단참 B 밑까지): 메이플 합판 몸 — 꼬마 문 아치 자리를 실제로 뚫음 + 방 쪽 레드 허리 1,200
    const kn = [[KD.x0, KD.x1, KD.h]];
    placed(slabGeo(notchShape(wA.x0, wA.x1, ryB, kn), wA.y1 - wA.y0), M.maple, xhM(wA.y0, 1));
    { // 레드 허리 1,200 — 아치(꼭대기 1,350)가 윗선을 넘으므로 왼쪽 · 오른쪽 두 판으로 나눈다
      const c = (KD.x0 + KD.x1) / 2, r = (KD.x1 - KD.x0) / 2, hc = KD.h - r, a = Math.asin((1.2 - hc) / r);
      for (const s of [-1, 1]) {
        const w = new THREE.Shape(), xe = s < 0 ? wA.x0 : wA.x1; w.moveTo(xe, 0); w.lineTo(xe, 1.2); w.lineTo(c + s * r * Math.cos(a), 1.2);
        for (let k = 1; k <= 10; k++) { const t = a * (1 - k / 10); w.lineTo(c + s * r * Math.cos(t), hc + r * Math.sin(t)); }
        w.lineTo(c + s * r, 0); w.closePath(); placed(slabGeo(w, 0.012), M.red, xhM(wA.y0, -1), false);
      }
    }
    mbox(M.oak, jx0, wA.y1 - 0.01, wA.x1, wB.y1, 0, ryB).geometry.userData.grainV = true; // 꺾임
    mbox(M.red, wA.x1, wA.y0, wA.x1 + 0.015, wB.y0, 0, 1.2, false); mbox(M.maple, wA.x1, wA.y0, wA.x1 + 0.015, wB.y0, 1.2, ryC, false);
    // 동쪽 칸막이 (계단참 C 밑까지): 바깥 오크 판 · 방 쪽 투톤
    mbox(M.oak, wB.x0, wB.y0 + 0.015, wB.x1, wB.y1, 0, ryC).geometry.userData.grainV = true; // 세로 결
    mbox(M.red, wB.x0, wB.y0, wx0, wB.y0 + 0.015, 0, 1.2, false); mbox(M.maple, wB.x0, wB.y0, wx0, wB.y0 + 0.015, 1.2, ryC, false);
    // 판 줄눈 (동쪽 칸막이 바깥 면)
    const vs = (x, y, h0, h1, mat = M.seam) => mbox(mat, x - 0.0018, y - 0.001, x + 0.0018, y + 0.003, h0, h1, false);
    const hs = (x0, x1, y, h, mat = M.seam) => mbox(mat, x0, y - 0.001, x1, y + 0.003, h - 0.0018, h + 0.0018, false);
    for (let x = wB.x0 + 0.62; x < wB.x1 - 0.1; x += 0.6) if (x < fx0 - 0.05 || x > fx1 + 0.05) vs(x, wB.y1, 0, ryC);
    for (const h of [1.2, 2.4, 3.6]) hs(wB.x0, wB.x1, wB.y1, h);
    // 아치 입구 900 × 1,350 — 문짝 없음 · 안턱 200 토마토 레드 · 양옆 세로 빛 슬릿 1.0 m
    {
      const kc = (KD.x0 + KD.x1) / 2, kr = (KD.x1 - KD.x0) / 2, ft = 0.05;
      const fr = new THREE.Shape(); fr.moveTo(kc - kr - ft, 0); fr.lineTo(kc - kr - ft, KD.h - kr); fr.absarc(kc, KD.h - kr, kr + ft, Math.PI, 0, true); fr.lineTo(kc + kr + ft, 0);
      fr.lineTo(kc + kr, 0); fr.lineTo(kc + kr, KD.h - kr); fr.absarc(kc, KD.h - kr, kr, 0, Math.PI, false); fr.lineTo(kc - kr, 0); fr.closePath();
      placed(slabGeo(fr, 0.02), M.red, xhM(wA.y0 - 0.04, -1));
      const ln = new THREE.Shape(); ln.moveTo(kc - kr, 0); ln.lineTo(kc - kr, KD.h - kr); ln.absarc(kc, KD.h - kr, kr, Math.PI, 0, true); ln.lineTo(kc + kr, 0);
      ln.lineTo(kc + kr - 0.018, 0); ln.lineTo(kc + kr - 0.018, KD.h - kr); ln.absarc(kc, KD.h - kr, kr - 0.018, 0, Math.PI, false); ln.lineTo(kc - kr + 0.018, 0); ln.closePath();
      placed(slabGeo(ln, 0.2), surf(FIN.tomato, 'lacquer', { roughness: 0.6, side: DS }), xhM(wA.y0 - 0.04, 1));
      const slit = lamp(0xffe7a8, 2.0); // 세로 빛 — 레드 허리(앞면 −12 mm)보다 앞으로 나온 얕은 상자 위에
      for (const x of [kc - kr - 0.2, kc + kr + 0.2]) { mbox(M.seamRed, x - 0.022, wA.y0 - 0.018, x + 0.022, wA.y0 - 0.005, 0.18, 1.18, false); mbox(slit, x - 0.013, wA.y0 - 0.026, x + 0.013, wA.y0 - 0.017, 0.2, 1.16, false); }
      const gl = lamp(0xffc93a, 0.9); gl.side = DS;
      const ap = new THREE.Shape(); ap.moveTo(kc - kr, 0); ap.lineTo(kc - kr, KD.h - kr); ap.absarc(kc, KD.h - kr, kr, Math.PI, 0, true); ap.lineTo(kc + kr, 0);
      ap.lineTo(kc + kr - 0.015, 0); ap.lineTo(kc + kr - 0.015, KD.h - kr); ap.absarc(kc, KD.h - kr, kr - 0.015, 0, Math.PI, false); ap.lineTo(kc - kr + 0.015, 0); ap.closePath();
      placed(slabGeo(ap, 0.01), gl, xhM(wA.y1 + 0.17, -1), false);
      // 레드 허리 위 메이플 턱 선반 2 단 (1.35 · 1.75) — 앞보기 책 · 눕힌 책 더미 (아치 · 냉장고 문 자리는 비움)
      const sitems = [];
      const shelf = (x0, x1, yF, h) => {
        mbox(M.maple, x0, yF - 0.17, x1, yF, h - 0.022, h, true);
        mbox(M.maple, x0, yF - 0.175, x1, yF - 0.16, h, h + 0.03, false);
        faceRun(sitems, x0, -yF, 0, x1 - x0 - 0.42, Y(h), 0.36, -0.03);
        let y = h; for (let k = 0; k < 3 + (h > 1.5 ? 1 : 0); k++) { const t = 0.025 + R() * 0.02; sitems.push({ x: x1 - 0.2, y: Y(y + t / 2), z: -(yF - 0.09), w: 0.24 - k * 0.012, h: t, d: 0.16, ry: (R() - 0.5) * 0.2, color: pick(PICTURE) }); y += t; }
      };
      for (const h of [1.35, 1.75]) {
        shelf(wA.x0 + 0.15, kc - kr - 0.3, wA.y0, h);
        shelf(wB.x0 + 0.1, fx0 - 0.12, wB.y0, h);
      }
      shelve(g, sitems);
    }
    // 19 냉장고 문 — 크림 에나멜 레트로 문짝 620 × 1,900 (모서리 R 90 · 볼록 모따기) · 크롬 손잡이 · 진짜로 뚫린 둥근 창 속 따뜻한 빛과 책
    const enamel = std(FIN.fridge, { roughness: 0.22 }), DT = 0.1, bv = 0.022; // 문 두께 · 모따기
    const [wcx, , wr] = S(19)[1].circle, wh = 1.45, wR = Math.max(0.12, wr * 1.6), yD = wB.y1 + 0.004, yF = yD + DT;
    const ds = rrectShape(fx0 + bv, 0.03 + bv, fx1 - bv, 1.93 - bv, 0.075);
    { const p = new THREE.Path(); p.absarc(wcx, wh, wR + bv, 0, Math.PI * 2, true); ds.holes.push(p); }
    const dg = new THREE.ExtrudeGeometry(ds, { depth: DT - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 6, curveSegments: 24 });
    placed(dg, enamel, xhM(yD + bv, 1));
    mbox(M.plinth, fx0 + 0.02, wB.y1, fx1 - 0.02, yF - 0.03, 0, 0.03, false);
    add(g, new THREE.TorusGeometry(wR + 0.012, 0.02, 14, 56), M.chrome, wcx, Y(wh), -yF);
    const wd = new THREE.CircleGeometry(wR + 0.004, 48); wd.rotateY(Math.PI);
    add(g, wd, lamp(0xffc27a, 1.1), wcx, Y(wh), -(yD + 0.002), false);
    books(g, [[-0.085, 0.15, 0xc8402c], [-0.055, 0.17, 0xe9dcc0], [-0.026, 0.16, 0xd9a35b], [0.004, 0.175, 0xb4574a], [0.035, 0.155, 0xf0e4cc], [0.072, 0.165, 0xd96f4f]]
      .map(([dx, h, color], k) => ({ x: wcx - dx, y: Y(wh - wR + 0.012 + h / 2), z: -(yD + 0.035), w: 0.026, h, d: 0.05, rz: k === 5 ? -0.16 : 0, color })));
    add(g, new THREE.CapsuleGeometry(0.016, 0.28, 6, 14), M.chrome, fx1 - 0.085, Y(1.08), -(yF + 0.045)); // 손잡이 (경첩 반대쪽)
    for (const h of [0.95, 1.21]) box(g, 0.026, 0.034, 0.05, M.chrome, fx1 - 0.085, Y(h), -(yF + 0.022));
    for (const x of [fx0, fx1]) mbox(M.seamRed, x - 0.0018, wB.y0 - 0.003, x + 0.0018, wB.y0 + 0.001, 0.004, 1.9, false);
    mbox(M.seamRed, fx0, wB.y0 - 0.003, fx1, wB.y0 + 0.001, 1.898, 1.902, false);
    const [gx, gy, gr] = S(19)[2].circle;
    cyl(g, 0.13, 0.02, M.brass, gx, Y(0.01), -gy, 28); cyl(g, 0.014, 1.0, M.brass, gx, Y(0.5), -gy, 10);
    add(g, new THREE.SphereGeometry(gr, 32, 20), lamp(COL.opal, 1.4), gx, Y(1.0 + gr), -gy, false);
    // 걷기 막이 (문 자리는 비움)
    blockRect(wA.x0, wA.y0, KD.x0, wA.y1); blockRect(KD.x1, wA.y0, wA.x1, wA.y1); blockRect(jx0, wA.y0, wA.x1, wB.y1);
    blockRect(wB.x0, wB.y0, fx0, wB.y1); blockRect(fx1, wB.y0, wB.x1, wB.y1);
    lights.push({ p: [6.3, Y(2.6), -33.0], c: 0xfff0dc, i: 2.0, d: 7, kind: 'lamp' });
  }

  // ══════════ 15 분홍 해치 + 오크 둥근 단 (단 밑 빛 띠) · 20 해 원판 ══════════
  {
    const [px0, py0, px1, py1] = S(15)[0].rect, pr = S(15)[0].r;
    slab(rrectShape(px0 + 0.06, py0 + 0.06, px1 - 0.06, py1 - 0.06, pr - 0.06), 0, 0.045, M.plinth);
    slab(rrectShape(px0 + 0.045, py0 + 0.045, px1 - 0.045, py1 - 0.045, pr - 0.045), 0.022, 0.034, lamp(0xffdcae, 1.4), false);
    slab(rrectShape(px0, py0, px1, py1, pr), 0.045, 0.12, M.oak);
    const [hcx, hcy] = S(15)[1].circle;
    const hg = makeHaechi(g, { x: hcx, y: Y(0.12), z: -hcy }, HAECHI_RY, HAECHI_S); hg.name = 'b1_haechi';
    blockRect(hcx - 0.75, hcy - 0.85, hcx + 0.75, hcy + 0.75);
    // 20 해 원판 Ø1.4 — 계단참 C 밑면에 평붙임
    const [sx, sy] = S(20)[0].circle, sr = 0.7;
    cyl(g, sr + 0.03, 0.035, M.cream, sx, Y(ryC - 0.018), -sy, 72, false);
    const sd = new THREE.CircleGeometry(sr - 0.02, 72); sd.rotateX(Math.PI / 2);
    add(g, sd, lamp(0xfff4e4, 1.5), sx, Y(ryC - 0.037), -sy, false);
    lights.push({ p: [sx, Y(ryC - 0.5), -sy], c: 0xfff1e0, i: 5.5, d: 9, kind: 'fill' });
  }

  // ══════════ 16 계단식 독서 단 (400 · 800) + 쿠션 · 단 끝 밑 빛 띠 ══════════
  {
    const low = S(16)[0].poly, up = S(16)[1].rect, stripM = lamp(0xffdcae, 1.4);
    const step = (pts, h0, h1) => {
      slab(polyShape(insetPoly(pts, 0.05)), h0, h0 + 0.05, M.plinth);
      slab(polyShape(insetPoly(pts, 0.04)), h0 + 0.02, h0 + 0.032, stripM, false);
      slab(polyShape(pts), h0 + 0.05, h1, M.oak);
    };
    step(low, 0, 0.4);
    step([[up[0], up[1]], [up[2], up[1]], [up[2], up[3]], [up[0], up[3]]], 0.4, 0.8);
    // 중간 디딤 둘(200 씩) · 윗단 남쪽 옆 난간판 350
    { const ly0 = Math.min(...low.map((p) => p[1])); mrbox(M.oak, 1.5, ly0 - 0.3, 2.15, ly0, 0, 0.2, 0.015); mrbox(M.oak, up[2], up[1] + 0.03, up[2] + 0.28, up[1] + 0.55, 0.4, 0.6, 0.015); mrbox(M.oak, up[0], up[1], up[2], up[1] + 0.04, 0.8, 1.15, 0.015); }
    S(16).slice(2).forEach((sh) => {
      const q = rrOf(sh.poly), onUp = q.x < up[2], h = onUp ? 0.8 : 0.4;
      const m = rbox(g, q.w, 0.1, q.h, 0.045, fabric(hexOf(sh.style), 0.92), q.x, Y(h + 0.05), -q.y, true, 3);
      m.rotation.y = q.a + (R() - 0.5) * 0.12;
    });
    const bb = low.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [99, 99, -99, -99]);
    blockRect(bb[0], bb[1], bb[2], bb[3]);
    lights.push({ p: [1.8, Y(2.1), -29.6], c: 0xffe6c4, i: 1.8, d: 5.5, kind: 'lamp' });
  }

  // ══════════ 17 둥근 굴 책장 (레드 래커 · 오크 구멍 Ø1.0 · 선반 빛 띠 · 그림책 앞보기) ══════════
  {
    const [bx0, by0, bx1, by1] = S(17)[0].rect, [hcx] = S(17)[1].sector, H = 2.4, hr = 0.5, hc = 0.4 + hr, t = 0.025;
    mbox(M.red, bx0, by0, bx1, by0 + 0.02, 0, H);                                  // 뒤판
    for (const x of [bx0, bx1 - t]) mbox(M.red, x, by0, x + t, by1, 0, H);          // 옆판
    mbox(M.red, bx0, by0, bx1, by1, H - t, H);                                      // 위판
    mbox(M.plinth, bx0 + 0.02, by0, bx1 - 0.02, by1 - 0.03, 0, 0.07);              // 걸레받이
    const shelves = [0.07, 0.5, 0.92, 1.34, 1.76, 2.18];
    const dividers = [bx0 + 0.75, bx1 - 0.75];
    for (const x of dividers) mbox(M.red, x - t / 2, by0, x + t / 2, by1, 0.07, H - t);
    const strip = lamp(0xfff0d8, 1.2), items = [];
    shelves.forEach((h, k) => {
      const dy = Math.abs(h - hc), cut = dy < hr + 0.04 ? Math.sqrt((hr + 0.04) ** 2 - dy * dy) : 0;
      const runs = cut ? [[bx0 + t, hcx - cut], [hcx + cut, bx1 - t]] : [[bx0 + t, bx1 - t]];
      for (const [a, b] of runs) {
        mbox(M.red, a, by0 + 0.02, b, by1, h, h + t);
        if (k) mbox(strip, a + 0.01, by1 - 0.035, b - 0.01, by1 - 0.02, h - 0.008, h, false); // 선반 밑 빛 띠
      }
      if (k === shelves.length) return;
      const top = shelves[k + 1] ?? H - t, maxH = top - h - t;
      const cells = [[bx0 + t, dividers[0] - t / 2], [dividers[0] + t / 2, dividers[1] - t / 2], [dividers[1] + t / 2, bx1 - t]];
      for (const [a, b] of cells) {
        let rs = [[a, b]];
        if (a < hcx && b > hcx && h + t < hc + hr + 0.04 && top > hc - hr - 0.04) rs = [[a, hcx - hr - 0.06], [hcx + hr + 0.06, b]];
        for (const [ra, rb] of rs) if (rb - ra > 0.2) { if (k % 2) faceRun(items, rb, -by1, Math.PI, rb - ra, Y(h + t), maxH, 0.09); else fillRun(items, rb, -by1, Math.PI, rb - ra, Y(h + t), maxH, 0.34, PICTURE); }
      }
    });
    shelve(g, items);
    // 구멍: 오크 덧댐 (앉는 높이 0.4) + 쿠션
    const tube = new THREE.CylinderGeometry(hr, hr, by1 - by0 - 0.02, 64, 1, true); tube.rotateX(Math.PI / 2);
    add(g, tube, wood(FIN.oak, { side: THREE.BackSide }), hcx, Y(hc), -(by0 + by1) / 2 - 0.01, false);
    const rim = new THREE.RingGeometry(hr, hr + 0.045, 64); rim.rotateY(Math.PI);
    add(g, rim, wood(FIN.oak, { side: DS }), hcx, Y(hc), -by1 - 0.002, false);
    add(g, new THREE.CircleGeometry(hr, 64), M.oak, hcx, Y(hc), -(by0 + 0.021), false);
    rbox(g, 0.62, 0.08, 0.36, 0.035, fabric(FIN.tomatoDk, 0.8), hcx, Y(0.44), -(by0 + by1) / 2, true, 3);
    blockRect(bx0, by0, bx1, by1);
  }

  // ══════════ 03 계단 밑 이야기 굴 (머리 위 1.34) — 21 이야기 발견 벽 · 32 캐릭터와 함께 읽는 굴 안 ══════════
  // 확정 그림(img/b1_cave_nano-banana-3_r3)을 따른다: 노란 가는 아치 둘 → 큰 아치 → 흰 기둥 → 계단 밑 작은 아치 셋 + 둥근 구멍 셋, 위에 노란 완충 띠
  {
    const [ax0, ay0, ax1, ay1] = STAIR.A, uh = STAIR.under.A - 0.015;
    const xw = Math.min(...ROOM.map((p) => p[0]));
    const terra = surf(FIN.terra, 'plaster', { roughness: 0.92 }), terraT = surf(shade(FIN.terra, 1.18), 'plaster', { roughness: 0.9 });
    const warm = surf(FIN.caveCream, 'plaster', { roughness: 0.95 });
    // 은은히 스스로 밝은 속면 (전구색이 벽을 타고 번진 느낌) — 납작한 발광판이 아니라 깊이가 보이게 약하게
    const soft = (c, k) => { const m = glow(c, k, c); m.side = DS; glows.push({ mat: m, base: k, kind: 'lamp' }); return m; };
    const yelIn = soft(FIN.caveYellow, 0.3), yelBk = soft(FIN.caveYellow, 0.55), mintIn = soft(FIN.caveMint, 0.22), mintBk = soft(FIN.caveMint, 0.42);
    mbox(surf(FIN.caveYellow, 'lacquer', { roughness: 0.9, emissive: FIN.caveYellow, emissiveIntensity: 0.45 }), xw, ay0, ax1, ay1, uh - 0.012, uh, false); // 노란 굴 천장

    // 21 이야기 발견 벽 — 계단참 A 앞 가장자리 밑, 두께 240 테라코타. 기둥(y 33.03 ~ 33.27)은 흰 기둥 그대로 두고 양옆에만 벽
    const W = S(21), UH = 1.32, tx1 = ax1 - 0.02, tx0 = tx1 - 0.24, ty0 = W[0].rect[1], ty1 = 33.88, cy0 = 33.028, cy1 = 33.272;
    const slim = [[31.46, 31.68, 0.86], [31.78, 32.0, 0.72]], big = [32.1, 32.97, 1.1];
    placed(slabGeo(notchShape(ty0, cy0, UH, [...slim, big]), tx1 - tx0), terra, yhM(tx1, 1));
    mbox(terra, tx0, cy1, tx1, ty1, 0, UH);
    for (const [a, b, h] of [...slim, big]) { // 아치마다 얇은 테 · 가는 아치 둘은 속(깊이 240)이 노랗게 빛나고 안이 들여다보인다
      const c = (a + b) / 2, r = (b - a) / 2;
      placed(slabGeo(archBand(c, r + 0.022, h + 0.022, r), 0.008), terraT, yhM(tx1 + 0.008, 1), false);
      if (r < 0.2) placed(slabGeo(archBand(c, r + 0.001, h + 0.001, r - 0.012), tx1 - tx0 - 0.004), yelIn, yhM(tx1 - 0.002, 1), false);
    }

    // 계단 밑 삼각 벽 (앞면 y 33.745) — 윗선이 계단 밑면 기울기를 따른다 · 작은 아치 셋(깊이 450 감실) + 둥근 구멍 셋(오크 테)
    const fy = 33.865, fy0 = fy - 0.12, fx0 = tx1, fx1 = 6.0, under = (x) => Math.min(UH, UH - 0.6 * (x - 4.2)) - 0.02;
    const triArches = [[4.22, 4.56, 0.8], [4.8, 5.06, 0.58], [5.28, 5.48, 0.42]];
    const tri = new THREE.Shape(); tri.moveTo(fx0, 0);
    for (const [a, b, h] of triArches) { const r = (b - a) / 2; tri.lineTo(a, 0); tri.lineTo(a, h - r); tri.absarc((a + b) / 2, h - r, r, Math.PI, 0, true); tri.lineTo(b, 0); }
    tri.lineTo(fx1, 0); tri.lineTo(fx1, under(fx1)); tri.lineTo(4.2, under(4.2)); tri.lineTo(fx0, under(4.2)); tri.closePath();
    const triHoles = [[4.68, 0.85, 0.07], [5.17, 0.55, 0.06], [5.72, 0.24, 0.055]];
    for (const [c, h, r] of triHoles) { const p = new THREE.Path(); p.absarc(c, h, r + 0.004, 0, Math.PI * 2, true); tri.holes.push(p); }
    placed(slabGeo(tri, 0.12), terra, xhM(fy0, 1));
    triArches.forEach(([a, b, h], i) => {
      const c = (a + b) / 2, r = (b - a) / 2, ND = 0.45, inM = i < 2 ? mintIn : yelIn, bkM = i < 2 ? mintBk : yelBk;
      placed(slabGeo(archBand(c, r + 0.022, h + 0.022, r), 0.008), terraT, xhM(fy0 - 0.008, 1), false);
      placed(slabGeo(archBand(c, r + 0.001, h + 0.001, r - 0.012), ND), inM, xhM(fy0 + 0.002, 1), false);
      const s = new THREE.Shape(); s.moveTo(a, 0); s.lineTo(b, 0); s.lineTo(b, h - r); s.absarc(c, h - r, r, 0, Math.PI, false); s.closePath();
      placed(new THREE.ShapeGeometry(s, 24), bkM, xhM(fy0 + ND, 1), false);
      mbox(M.oak, a + 0.012, fy0 + 0.01, b - 0.012, fy0 + ND, 0, i ? 0.012 : PH, false);                  // 감실 바닥 (첫 아치는 굴 단 높이)
    });
    triHoles.forEach(([c, h, r], i) => {
      const tg = new THREE.CylinderGeometry(r, r, 0.12, 32, 1, true); tg.rotateX(Math.PI / 2); add(g, tg, wood(FIN.oak, { side: DS }), c, Y(h), -(fy0 + 0.06), false);
      add(g, new THREE.TorusGeometry(r + 0.006, 0.011, 10, 36), M.oak, c, Y(h), -fy0);
      const d = new THREE.CircleGeometry(r, 28); add(g, d, i ? yelBk : mintBk, c, Y(h), -(fy - 0.004), false);
    });
    // 아치 앞 흰 발자국 (바닥 표시) — 아치마다 한 켤레, 벽을 보고 선 방향
    const foot = std(0xf7f6f2, { roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const footPair = (x, y, a) => { // a = 앞 방향(모델 각)
      const f = [Math.cos(a), Math.sin(a)], s = [-f[1], f[0]];
      for (const k of [-1, 1]) {
        const dot = (u, v, ru, rv) => { const cg = new THREE.CircleGeometry(1, 20); cg.rotateX(-Math.PI / 2); const m = add(g, cg, foot, x + f[0] * u + s[0] * (k * 0.06 + v), FL + 0.004, -(y + f[1] * u + s[1] * (k * 0.06 + v)), false); m.scale.set(ru, 1, rv); m.rotation.y = a; };
        dot(0.035, 0, 0.055, 0.037); dot(-0.04, 0, 0.042, 0.028);
        for (let t = 0; t < 5; t++) dot(0.104 - 0.004 * t * t * 0.6, -k * (0.028 - t * 0.0145), 0.011 - t * 0.0012, 0.009 - t * 0.0008);
      }
    };
    for (const [a, b] of [...slim, big]) footPair(4.5, (a + b) / 2, Math.PI);
    for (const [a, b] of triArches) footPair((a + b) / 2, 33.4, Math.PI / 2);
    blockRect(tx0, ty0, tx1 + 0.02, ty1); blockRect(fx0, fy0, fx1, fy);

    // 굴 안 벽: 서 · 북 · 동북을 따뜻한 크림으로 (천장 1.32 까지), 실제 유리가 있는 서 · 북에는 낮은 창 하나씩
    const LX = -0.06, LN = 35.58, win = (a, b) => [a, b, 0.55, 1.02];
    const liner = (s0, s1, o) => { const sh = new THREE.Shape([[s0, 0], [s1, 0], [s1, UH], [s0, UH]].map(([a, b]) => new THREE.Vector2(a, b))); if (o) sh.holes.push(new THREE.Path([[o[0], o[2]], [o[0], o[3]], [o[1], o[3]], [o[1], o[2]]].map(([a, b]) => new THREE.Vector2(a, b)))); return slabGeo(sh, 0.04); };
    const wW = win(31.7, 32.75), wN = win(2.35, 3.55);
    placed(liner(ay0, 34.93, wW), warm, yhM(LX, 1));                                                    // 서
    placed(liner(0.62, 3.84, wN), warm, xhM(LN, 1));                                                    // 북
    mbox(warm, LX - 0.04, 34.93, 0.62, LN + 0.04, 0, UH);                                               // 북서 큰 기둥 감싸기
    mbox(warm, 4.0, ty1, 4.04, 35.44, 0, UH);                                                           // 계단 밑 트인 쪽 막기
    for (const h of [wW[2] - 0.025, wW[3]]) { mbox(M.oak, LX - 0.06, wW[0] - 0.025, LX + 0.012, wW[1] + 0.025, h, h + 0.025, false); mbox(M.oak, wN[0] - 0.025, LN - 0.012, wN[1] + 0.025, LN + 0.06, h, h + 0.025, false); }
    for (const y of [wW[0] - 0.025, wW[1]]) mbox(M.oak, LX - 0.06, y, LX + 0.012, y + 0.025, wW[2], wW[3], false);
    for (const x of [wN[0] - 0.025, wN[1]]) mbox(M.oak, x, LN - 0.012, x + 0.025, LN + 0.06, wN[2], wN[3], false);
    // 빨간 작은 아치 문 (장식 · 큰 아치 너머 오른쪽에 살짝 보임)
    { const c = 0.34, r = 0.22, h = 0.92, s = new THREE.Shape(); s.moveTo(c - r, PH); s.lineTo(c + r, PH); s.lineTo(c + r, h - r); s.absarc(c, h - r, r, 0, Math.PI, false); s.closePath();
      placed(slabGeo(s, 0.018), M.red, xhM(34.93, -1), false); add(g, new THREE.SphereGeometry(0.016, 16, 12), M.brass, c - 0.15, Y(0.5), -(34.93 - 0.032)); }
    // 낮은 책 턱 (바닥 단 위 60) — 앞보기 그림책
    const citems = [], ledge = 0.17;
    mbox(M.oak, LX, 31.36, LX + 0.13, 34.9, ledge - 0.02, ledge); mbox(M.oak, LX + 0.118, 31.36, LX + 0.13, 34.9, ledge, ledge + 0.035, false);
    faceRun(citems, LX + 0.1, -31.38, Math.PI / 2, 3.5, Y(ledge), 0.32, 0.055);
    for (const [a, b] of [[0.66, 1.86], [2.15, 3.8]]) { mbox(M.oak, a, LN - 0.13, b, LN, ledge - 0.02, ledge); mbox(M.oak, a, LN - 0.13, b, LN - 0.118, ledge, ledge + 0.035, false); faceRun(citems, a, -(LN - 0.1), 0, b - a, Y(ledge), 0.32, 0.055); }
    shelve(g, citems);

    // 32 굴 안 — 오크 단 100 · 큰 아치에서 보이는 부채꼴 안에 캐릭터 셋(해치 · 초록 친구 · 흰 호랑이)과 방석 · 종이 등
    const C = S(32), [px0, py0, px1, py1] = C[1].rect;
    slab(rrectShape(px0 + 0.04, py0 + 0.04, px1 - 0.04, py1 - 0.04, C[1].r - 0.04), 0, 0.03, M.plinth);
    slab(rrectShape(px0, py0, px1, py1, C[1].r), 0.03, PH, M.oak);
    const openBook = (x, y, h, ry, col) => { // 펼친 책 (두 쪽 V 꼴)
      const bg = new THREE.Group(); bg.position.set(x, Y(h), -y); bg.rotation.y = ry; g.add(bg);
      for (const s of [-1, 1]) {
        const p = box(bg, 0.16, 0.012, 0.22, std(col, { roughness: 0.6 }), s * 0.08, 0.012, 0); p.rotation.z = s * 0.16; box(bg, 0.15, 0.01, 0.2, M.cream, s * 0.078, 0.022, 0).rotation.z = s * 0.16;
        const pic = cellUV(new THREE.PlaneGeometry(0.11, 0.137), ...artUV(s > 0 ? 14 : 21)); pic.rotateX(-Math.PI / 2); add(bg, pic, coverMat(), s * 0.0765, 0.0285, 0, false).rotation.z = s * 0.16;
      }
    };
    // 자리: 큰 아치(4.05, 32.10 ~ 32.97)로 들여다보는 눈(6.4, 31.5)에서 왼→오 해치 · 친구 · 호랑이 순으로 안 겹치게
    const look = (x, y, tx, ty) => Math.atan2(-(ty - y), -(tx - x)); // 로컬 −x 가 (tx, ty) 쪽
    const eyeAt = [4.6, 32.3], TRIO = [[makeHaechi, 0.8, 33.26, 1 / 3], [makeFriend, 0.72, 33.92, 1.25], [makeTiger, 1.35, 34.04, 1.2]];
    for (const [mk, x, y, s] of TRIO) mk(g, { x, y: Y(PH), z: -y }, look(x, y, ...eyeAt), s);
    // 방석 6 (주황 · 하늘 · 크림)
    for (const [x, y, c] of [[1.95, 32.72, COL.orange], [2.85, 32.82, COL.sky], [2.75, 33.3, FIN.cream], [1.95, 34.12, COL.sky], [2.45, 32.2, FIN.cream], [3.35, 34.45, COL.orange]]) {
      const m = add(g, new THREE.SphereGeometry(0.22, 32, 16), fabric(c, 0.95), x, Y(PH + 0.045), -y); m.scale.y = 0.24;
    }
    openBook(2.05, 33.4, PH, look(2.05, 33.4, ...eyeAt) - Math.PI / 2, 0xd9583a);                       // 바닥에 펼친 그림책
    // 낮은 둥근 책상 Ø700 × 300 — 아치 시야를 막지 않게 북동쪽 창 앞
    const [tbx, tby, tbr] = [2.8, 34.75, C[2].circle[2]];
    cyl(g, tbr, 0.035, M.oak, tbx, Y(0.3 - 0.0175), -tby, 64);
    cyl(g, tbr * 0.42, 0.3 - PH - 0.035, M.oak, tbx, Y(PH + (0.3 - PH - 0.035) / 2), -tby, 48);
    openBook(tbx - 0.05, tby - 0.04, 0.3, 0.3, 0x6a8fb5);
    // 종이 등 Ø260 (살 다섯 줄) — 큰 아치 윗부분에 걸려 보인다
    const [lx, ly, lh, lr] = [1.62, 33.42, 0.98, 0.13];
    add(g, new THREE.SphereGeometry(lr, 36, 24), lamp(0xffe2ae, 1.5), lx, Y(lh), -ly, false).scale.y = 0.94;
    for (let i = -3; i <= 3; i++) { const a = i * 0.38, t = new THREE.TorusGeometry(lr * Math.cos(a) + 0.001, 0.0016, 6, 40); t.rotateX(Math.PI / 2); add(g, t, std(0xc9a878, { roughness: 0.8 }), lx, Y(lh + lr * 0.94 * Math.sin(a)), -ly, false); }
    cyl(g, 0.003, uh - 0.012 - lh - lr * 0.9, M.dark, lx, Y((uh - 0.012 + lh + lr * 0.9) / 2), -ly, 8, false);
    blockRect(ax0, ay0, ax1, ay1);
    lights.push({ p: [lx + 0.5, Y(0.95), -(ly - 0.3)], c: 0xffe2b0, i: 1.5, d: 5, kind: 'lamp' });
  }
  // 1F 로 오르는 계단 (걷기 막이)
  if (info && info.stair) { const b = info.stair.b1Flight; blockers.push({ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ }); }

  // ══════════ 04 디지털 — 22 오락기 · Z 걸상 · 23 라이트박스 띠 · 24 전화 · 25 TV 탑 · 26 소독기 · 31 앞보기 서가 ══════════
  {
    const emiss = (tex, k) => { const m = new THREE.MeshStandardMaterial({ color: 0x0c0e10, roughness: 0.25, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k }); glows.push({ mat: m, base: k, kind: 'lamp' }); return m; };
    const hills = (c, x, y, w, h, sky, a, b, sun) => { // 그림 칸: 하늘 · 언덕 둘 · 해
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = sky; c.fillRect(x, y, w, h);
      c.fillStyle = sun; c.beginPath(); c.arc(x + w * 0.74, y + h * 0.28, h * 0.14, 0, 6.2832); c.fill();
      c.fillStyle = a; c.beginPath(); c.ellipse(x + w * 0.2, y + h * 1.05, w * 0.6, h * 0.5, 0, 0, 6.2832); c.fill();
      c.fillStyle = b; c.beginPath(); c.ellipse(x + w * 0.85, y + h * 1.1, w * 0.55, h * 0.42, 0, 0, 6.2832); c.fill(); c.restore();
    };
    const buddy = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.fillRect(x - r * 0.8, y + r * 0.7, r * 1.6, r * 1.7); c.fillStyle = '#1c1c20'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.35, y - r * 0.05, r * 0.11, 0, 6.2832); c.fill(); } };
    // 오락기 화면 = 만화 한 쪽 (2 줄 × 3 칸), 브라운관 = 컬러 만화영화 한 장면 넷 (2 × 2)
    const comic = emiss(canvasTex(480, 336, (c, w, h) => {
      c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h);
      const pal = [['#8fc7e8', '#4f9a52', '#86b84e', '#f6d24a'], ['#f3c24a', '#d9583a', '#b8402c', '#fff3cf'], ['#f0a6a0', '#4f7fb0', '#34507a', '#fff3cf'], ['#bfe3d4', '#e0813c', '#b4574a', '#f6d24a'], ['#34507a', '#4f9a52', '#2f6b62', '#f4efe4'], ['#f6e3a8', '#8fc7e8', '#4f7fb0', '#e0341f']];
      pal.forEach((p, i) => {
        const x = 14 + (i % 3) * 153, y = 14 + Math.floor(i / 3) * 156, W = 146, H = 149;
        hills(c, x, y, W, H, ...p); buddy(c, x + 46 + (i % 2) * 48, y + 78, 18, ['#e0341f', '#f4efe4', '#f2c400', '#1f47d6', '#f2a0b5', '#3a8f5c'][i]);
        c.fillStyle = '#ffffff'; c.strokeStyle = '#1c1c20'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + 46, y + 26, 34, 15, 0, 0, 6.2832); c.fill(); c.stroke(); for (let k = 0; k < 3; k++) { c.fillStyle = '#1c1c20'; c.fillRect(x + 28 + k * 13, y + 24, 9, 3); }
        c.lineWidth = 4; c.strokeRect(x, y, W, H);
      });
    }), 0.8);
    const tvStill = emiss(canvasTex(256, 208, (c, w, h) => {
      [['#8fc7e8', '#4f9a52', '#86b84e', '#f6d24a', '#e0341f'], ['#f0a6a0', '#4f7fb0', '#34507a', '#fff3cf', '#f2c400'], ['#34507a', '#2f6b62', '#4f9a52', '#f4efe4', '#f2a0b5'], ['#f6e3a8', '#d9583a', '#b8402c', '#ffffff', '#1f47d6']].forEach((p, i) => { const x = (i % 2) * w / 2, y = Math.floor(i / 2) * h / 2; hills(c, x, y, w / 2, h / 2, p[0], p[1], p[2], p[3]); buddy(c, x + 50, y + 54, 15, p[4]); });
      c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    }), 0.8);
    // 22 세로 홈 오크 오락기 3 (벽걸이 · 윗면 720 · 무릎 공간 680)
    const arc = S(22).slice(0, 3).map((sh) => sh.rect);
    const wallY = arc[0][3];
    for (const [x0, y0, x1, y1] of arc) {
      const yb = y1 - 0.035, xc = (x0 + x1) / 2;
      mrbox(M.oak, x0, y0, x1, yb, 0.685, 0.72, 0.008);                         // 상판
      mrbox(M.fluted, x0, y0 + 0.01, x1, yb, 0.6, 0.685, 0.006);                // 앞 띠
      mrbox(M.fluted, x0, yb - 0.3, x1, yb, 0.72, 1.78, 0.01);                  // 화면 몸통
      add(g, new THREE.PlaneGeometry(0.59, 0.413), comic, xc, Y(1.28), -(yb - 0.308), false);
      mbox(M.dark, x0 + 0.06, yb - 0.304, x1 - 0.06, yb - 0.3, 1.03, 1.53, false);
      const cp = rbox(g, x1 - x0 - 0.12, 0.05, 0.16, 0.012, M.oak, xc, Y(0.745), -(y0 + 0.13), true, 2); cp.rotation.x = -0.12;
      cyl(g, 0.009, 0.08, M.dark, xc - 0.18, Y(0.8), -(y0 + 0.13), 10); add(g, new THREE.SphereGeometry(0.026, 16, 12), M.vermil, xc - 0.18, Y(0.845), -(y0 + 0.13));
      [M.vermil, M.yellow, M.cobalt].forEach((m, i) => cyl(g, 0.018, 0.016, m, xc + 0.02 + i * 0.07, Y(0.775), -(y0 + 0.13 - (i % 2) * 0.02), 20));
      blockRect(x0, y0, x1, y1);
    }
    // 세로 홈 벽판 (오락기 뒤 · 라이트박스 아래)
    mbox(M.fluted, PLAN.zones[2].shape.rect[0] + 0.03, wallY - 0.035, 23.7, wallY, 0, 2.1);
    // 동쪽 벽 — 하나로 이어진 벽: 크림 민벽 바탕 + 북쪽 모서리 ~ y 30.85 세로 홈 오크 판 (세로 마구리로 끝남)
    { const cw = surf(FIN.wall, 'plaster', { roughness: 0.95 });
      mbox(cw, 23.742, 27.93, 23.765, 31.295, 0, CH, false); mbox(cw, 23.742, 31.295, 23.8, 35.25, 0, CH, false);
      mbox(M.fluted, 23.7, 30.85, 23.742, wallY - 0.035, 0, 2.1);
      mbox(M.oak, 23.698, 30.846, 23.744, 30.858, 0, 2.102); mbox(M.oak, 23.698, 30.846, 23.744, wallY - 0.035, 2.1, 2.112, false); }
    // Z 걸상 2 (코발트)
    S(22).slice(3, 5).forEach((sh) => {
      const q = rrOf(sh.poly), zg = new THREE.Group(); zg.position.set(q.x, FL, -q.y); zg.rotation.y = q.a + Math.PI / 2; g.add(zg);
      const L = q.w, W = q.h, t = 0.024;
      rbox(zg, L, t, W, 0.008, M.cobalt, 0, t / 2, 0, true, 2);
      rbox(zg, L, t, W, 0.008, M.cobalt, 0, 0.45 - t / 2, 0, true, 2);
      const dl = Math.hypot(L - 0.04, 0.45 - t), dgn = rbox(zg, dl, t, W, 0.008, M.cobalt, 0, 0.225, 0, true, 2); dgn.rotation.z = Math.atan2(0.45 - t, L - 0.04);
    });
    // 23 라이트박스 띠 — 벽 2.1 ~ 2.5 m, 오크 테 + 크림 빛판, 검은 굵은 글자: 모서리 왼쪽 「PLAY」 · 오른쪽 「DIAL-A-STORY」
    const lb = S(23)[0].line, lw = S(23)[0].wm;
    const SIGN = [['PLAY', 20.87], ['DIAL-A-STORY', 33.07]]; // 글자 가운데 자리 (북벽 = x, 동벽 = y)
    for (let i = 0; i < lb.length - 1; i++) {
      const [a, b] = [lb[i], lb[i + 1]], hz = a[1] === b[1];
      const x0 = Math.min(a[0], b[0]) - (hz ? 0 : lw / 2), x1 = Math.max(a[0], b[0]) + (hz ? 0 : lw / 2), y0 = Math.min(a[1], b[1]) - (hz ? lw / 2 : 0), y1 = Math.max(a[1], b[1]) + (hz ? lw / 2 : 0);
      mbox(M.oak, x0, y0, x1, y1, 2.1, 2.5);
      const len = (hz ? x1 - x0 : y1 - y0) - 0.06, mid = hz ? (x0 + x1) / 2 : (y0 + y1) / 2, [txt, at] = SIGN[i], W = 2048, k = W / len, H = Math.round(0.33 * k);
      const tex = canvasTex(W, H, (c) => { c.fillStyle = css(FIN.lightbox); c.fillRect(0, 0, W, H); c.fillStyle = '#17171a'; c.font = '700 ' + Math.round(0.25 * k) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2 + (hz ? at - mid : mid - at) * k, H * 0.53); });
      const pg = new THREE.PlaneGeometry(len, 0.33); if (!hz) pg.rotateY(-Math.PI / 2);
      add(g, pg, emiss(tex, 0.95), hz ? mid : x0 - 0.004, Y(2.3), hz ? -(y0 - 0.004) : -mid, false);
    }
    // 24 공중전화 스탠드 3 — 스테인리스 기둥 Ø60 · 오크 원판 Ø450 · 앞이 열린 오크 상자 후드(안쪽 빨강) + 빨간 전화기 (조명 없음, 한 대는 낮게)
    const red = std(COL.red, { roughness: 0.32 }), redIn = std(FIN.tomatoDk, { roughness: 0.7 }), cream = std(0xf3ead6, { roughness: 0.5 });
    S(24).filter((_, i) => i % 2 === 0).forEach((sh, i) => {
      const [x, y, r] = sh.circle, hc = i === 2 ? 1.0 : 1.35, t = 0.02;
      const bx0 = x - 0.2, bx1 = x + 0.1, by0 = y - 0.21, by1 = y + 0.21, h0 = hc - 0.25, h1 = hc + 0.25;
      cyl(g, r, 0.03, M.oak, x, Y(0.015), -y, 40);
      cyl(g, 0.03, h0 - 0.03, M.steel, x + 0.02, Y(0.03 + (h0 - 0.03) / 2), -y, 16);
      mbox(M.oak, bx1 - t, by0, bx1, by1, h0, h1);                                        // 뒤판
      mbox(M.oak, bx0, by0, bx1, by1, h1 - t, h1); mbox(M.oak, bx0, by0, bx1, by1, h0, h0 + t); // 위 · 아래
      for (const [a, b] of [[by0, by0 + t], [by1 - t, by1]]) mbox(M.oak, bx0, a, bx1, b, h0, h1); // 옆
      mbox(redIn, bx1 - t - 0.004, by0 + t, bx1 - t, by1 - t, h0 + t, h1 - t, false);              // 안쪽 빨강
      mbox(redIn, bx0 + 0.004, by0 + t, bx1 - t, by1 - t, h1 - t - 0.004, h1 - t, false);
      mbox(redIn, bx0 + 0.004, by0 + t, bx1 - t, by1 - t, h0 + t, h0 + t + 0.004, false);
      for (const [a, b] of [[by0 + t, by0 + t + 0.004], [by1 - t - 0.004, by1 - t]]) mbox(redIn, bx0 + 0.004, a, bx1 - t, b, h0 + t, h1 - t, false);
      // 벽걸이 다이얼 전화기: 몸 + 다이얼(구멍 열) + 위에 걸친 송수화기(손잡이 + 아래로 향한 귀 · 입 컵) + 늘어진 줄
      const px = bx1 - t - 0.035;
      rbox(g, 0.07, 0.19, 0.17, 0.018, red, px, Y(hc - 0.05), -y, true, 3);
      box(g, 0.05, 0.03, 0.07, red, px - 0.01, Y(hc + 0.055), -y);                                                   // 걸이
      const dial = cyl(g, 0.055, 0.01, cream, px - 0.038, Y(hc - 0.05), -y, 32); dial.rotation.z = Math.PI / 2;
      const hub = cyl(g, 0.02, 0.006, red, px - 0.045, Y(hc - 0.05), -y, 20); hub.rotation.z = Math.PI / 2;
      for (let k = 0; k < 10; k++) { const a = 0.7 + k * 0.52, dd = cyl(g, 0.0075, 0.004, M.dark, px - 0.044, Y(hc - 0.05 + 0.039 * Math.cos(a)), -y + 0.039 * Math.sin(a), 10, false); dd.rotation.z = Math.PI / 2; }
      const hs = add(g, new THREE.CapsuleGeometry(0.019, 0.15, 6, 14), red, px - 0.02, Y(hc + 0.105), -y); hs.rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) { const cup = add(g, new THREE.CylinderGeometry(0.023, 0.036, 0.05, 20), red, px - 0.02, Y(hc + 0.08), -y + s * 0.095); cup.rotation.x = s * 0.18; }
      const cord = new THREE.CatmullRomCurve3([[px - 0.03, hc + 0.06, -0.1], [px - 0.045, hc - 0.07, -0.145], [px - 0.045, hc - 0.175, -0.1], [px - 0.02, hc - 0.14, -0.04]].map(([a, h, d]) => new THREE.Vector3(a, Y(h), -y + d)));
      add(g, new THREE.TubeGeometry(cord, 28, 0.0045, 8), M.cream);
      blockRect(x - r, y - r, x + r, y + r);
    });
    // 25 브라운관 TV 탑 (철망 선반 · 바퀴)
    {
      const [x0, y0, x1, y1] = S(25)[0].rect, xc = (x0 + x1) / 2, yc = (y0 + y1) / 2;
      for (const a of [x0 + 0.015, x1 - 0.015]) for (const b of [y0 + 0.015, y1 - 0.015]) { cyl(g, 0.012, 1.75, M.chrome, a, Y(0.95), -b, 10); cyl(g, 0.03, 0.05, M.dark, a, Y(0.03), -b, 14); }
      const shelfs = [0.1, 0.56, 1.02, 1.48];
      const shells = [0xd8cfbf, 0x3a3634, 0xcfc6b4, 0x6b5a48];
      shelfs.forEach((h, i) => {
        mbox(M.steel, x0, y0, x1, y1, h - 0.012, h, true);
        const bw = 0.5 - (i % 2) * 0.06, bh = 0.38 - (i % 2) * 0.04;
        rbox(g, 0.42, bh, bw, 0.03, std(shells[i], { roughness: 0.55 }), xc + 0.03, Y(h + bh / 2), -yc, true, 3);
        const sg = cellUV(new THREE.PlaneGeometry(bw - 0.12, bh - 0.1), (i % 2) / 2, i < 2 ? 0.5 : 0, (i % 2) / 2 + 0.5, i < 2 ? 1 : 0.5); sg.rotateY(-Math.PI / 2);
        add(g, sg, tvStill, xc - 0.1835, Y(h + bh / 2), -yc, false);
      });
      blockRect(x0, y0, x1, y1);
    }
    // 26 책 냉장고 (책 소독기 자리) — 크림 레트로 냉장고 0.67 × 0.70 × 1.9 · 위아래 두 문 · 윗문 크롬 둥근 창 Ø320 속 색 책등 + 따뜻한 빛
    {
      const [x0, y0, x1, y1] = S(26)[0].rect, FH = 1.9, DT = 0.1, yc = (y0 + y1) / 2, WH = 1.52, WRd = 0.16;
      const creamF = std(FIN.fridge, { roughness: 0.22 });
      mbox(M.plinth, x0 + 0.04, y0 + 0.03, x1 - 0.03, y1 - 0.03, 0, 0.06);
      mrbox(creamF, x0 + DT - 0.03, y0, x1, y1, 0.06, FH, 0.04);                                  // 몸통
      placed(slabGeo(notchShape(y0 + 0.005, y1 - 0.005, FH - 0.08, [], [[yc, WH - 0.06, WRd]]), DT), creamF, new THREE.Matrix4().multiplyMatrices(yhM(x0, -1), new THREE.Matrix4().makeTranslation(0, 0.08, 0))); // 문 (창 뚫음)
      mbox(M.seam, x0 - 0.002, y0 + 0.005, x0 + 0.004, y1 - 0.005, 1.2, 1.208, false);           // 위아래 문 줄눈
      for (const [h0, h1] of [[0.85, 1.12], [1.3, 1.62]]) {                                       // 세로 손잡이
        add(g, new THREE.CapsuleGeometry(0.016, h1 - h0, 4, 10), M.chrome, x0 - 0.045, Y((h0 + h1) / 2), -(y1 - 0.07));
        for (const h of [h0, h1]) box(g, 0.045, 0.025, 0.025, M.chrome, x0 - 0.022, Y(h), -(y1 - 0.07));
      }
      const ring = new THREE.TorusGeometry(WRd + 0.012, 0.018, 12, 48); ring.rotateY(Math.PI / 2);
      add(g, ring, M.chrome, x0 - 0.004, Y(WH - 0.06 + 0.08), -yc);
      const back = new THREE.CircleGeometry(WRd, 40); back.rotateY(-Math.PI / 2);
      add(g, back, lamp(0xffc880, 1.3), x0 + DT - 0.004, Y(WH + 0.02), -yc, false);
      const spines = [];
      [-0.1, -0.06, -0.025, 0.012, 0.05, 0.09].forEach((dy, k) => {
        const w = 0.026 + (k % 3) * 0.008, h = 0.17 + ((k * 7) % 5) * 0.015;
        spines.push({ x: x0 + 0.07, y: Y(WH - 0.1 + h / 2), z: -(yc + dy), w: 0.05, h, d: w, rz: k === 4 ? 0.12 : 0, color: [0xe0341f, 0x1f47d6, 0xf2c400, 0x3a8f5c, 0xf08a2c, 0x9cc4e8][k] });
      });
      books(g, spines);
      blockRect(x0, y0, x1, y1);
      // 옆 코발트 대 글로브 스탠드 (높이 1.5)
      const gx = x0 - 0.3, gy = y1 + 0.2, cob = M.cobalt;
      cyl(g, 0.15, 0.03, cob, gx, Y(0.015), -gy, 32); cyl(g, 0.018, 1.2, cob, gx, Y(0.63), -gy, 12);
      add(g, new THREE.SphereGeometry(0.15, 32, 20), lamp(COL.opal, 1.4), gx, Y(1.35), -gy, false);
      blockRect(gx - 0.15, gy - 0.15, gx + 0.15, gy + 0.15);
    }
    // 31 굽은 코발트 낮은 서가 섬 (양면 둥근 네모 책 칸 · 칸 속 크림 · 윗면 오팔 글로브 2) + 둥근 걸상 2 + 오크 원탁 · 하늘색 부채꼴 걸상 3
    {
      const cx = ISL.cx, cy = ISL.cy, Rm = ISL.R, r0 = Rm - ISL.t / 2, r1 = Rm + ISL.t / 2, a0 = rad(ISL.a0), a1 = rad(ISL.a1);
      const cob = surf(FIN.cobalt, 'lacquer', { roughness: 0.42, side: DS }), creamI = surf(FIN.cream, 'lacquer', { roughness: 0.6, side: DS });
      const topH = (a) => 0.95 + 0.15 * (a - a0) / (a1 - a0);
      const arcSolid = (ra, rb, aa, ab, h0, h1, mat, n = 40) => {
        const f = (v) => (typeof v === 'function' ? v : () => v), H0 = f(h0), H1 = f(h1);
        const pt = (a, r, h) => W3(cx + r * Math.cos(a), cy + r * Math.sin(a), h), A = (u) => aa + (ab - aa) * u;
        for (const geo of [
          paramGeo(n, 1, (u, v) => pt(A(u), ra + (rb - ra) * v, H1(A(u)))), paramGeo(n, 1, (u, v) => pt(A(u), ra + (rb - ra) * v, H0(A(u)))),
          paramGeo(n, 1, (u, v) => pt(A(u), rb, H0(A(u)) + (H1(A(u)) - H0(A(u))) * v)), paramGeo(n, 1, (u, v) => pt(A(u), ra, H0(A(u)) + (H1(A(u)) - H0(A(u))) * v)),
          paramGeo(1, 1, (u, v) => pt(aa, ra + (rb - ra) * u, H0(aa) + (H1(aa) - H0(aa)) * v)), paramGeo(1, 1, (u, v) => pt(ab, ra + (rb - ra) * u, H0(ab) + (H1(ab) - H0(ab)) * v)),
        ]) add(g, geo, mat);
      };
      arcSolid(r0 + 0.04, r1 - 0.04, a0 + 0.01, a1 - 0.01, 0, 0.06, M.plinth);
      arcSolid(r0 - 0.012, r1 + 0.012, a0 - 0.006, a1 + 0.006, (a) => topH(a) - 0.04, topH, cob);       // 윗판
      // 등판 · 칸 바닥은 끝 마구리와 앞 판보다 안쪽에서 멈춘다 (같은 면에 겹치면 흰 점선이 깜박인다)
      arcSolid(Rm - 0.01, Rm + 0.01, a0 + 0.01, a1 - 0.01, 0.07, (a) => topH(a) - 0.045, creamI);          // 가운데 등판
      for (const [h0, h1] of [[0.065, 0.09], [0.5, 0.52]]) arcSolid(r0 + 0.03, r1 - 0.035, a0 + 0.01, a1 - 0.01, h0, h1, creamI); // 칸 바닥
      for (const [aa, ab] of [[a0, a0 + 0.012], [a1 - 0.012, a1]]) arcSolid(r0, r1, aa, ab, 0.06, (a) => topH(a) - 0.04, cob); // 끝 마구리
      const N = 6, da = (a1 - a0) / N, items = [];
      for (let k = 0; k < N; k++) {
        const am = a0 + da * (k + 0.5), hT = topH(am) - 0.04;
        if (k) { const a = a0 + da * k, dv = box(g, r1 - r0 - 0.06, hT - 0.09, 0.016, creamI, cx + Rm * Math.cos(a), Y(0.09 + (hT - 0.09) / 2), -(cy + Rm * Math.sin(a))); dv.rotation.y = a; }
        for (const out of [1, -1]) {
          const r = out > 0 ? r1 : r0, w = 2 * r * Math.sin(da / 2) + 0.004, rc = r * Math.cos(da / 2) - (out > 0 ? 0.02 : -0.02) * 0;
          const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0.06), new THREE.Vector2(w / 2, 0.06), new THREE.Vector2(w / 2, hT), new THREE.Vector2(-w / 2, hT)]);
          for (const [h0, h1] of [[0.12, 0.47], [0.56, hT - 0.08]]) { const p = rrectShape(-w / 2 + 0.055, h0, w / 2 - 0.055, h1, 0.06); sh.holes.push(new THREE.Path(p.getPoints(8))); }
          const th = Math.atan2(Math.cos(am), -Math.sin(am)) + (out > 0 ? 0 : Math.PI);
          const pm = add(g, slabGeo(sh, 0.02), cob, cx + (out > 0 ? rc - 0.02 : rc + 0.02) * Math.cos(am), FL, -(cy + (out > 0 ? rc - 0.02 : rc + 0.02) * Math.sin(am)));
          pm.rotation.y = th;
          // 칸마다 앞보기 그림책 한 권 (+ 눕힌 책)
          for (const [hb, hh] of [[0.09, 0.3], [0.52, 0.32]]) {
            const rb = Rm + out * 0.07;
            const art = nextArt();
            items.push({ x: cx + rb * Math.cos(am), y: Y(hb + hh / 2), z: -(cy + rb * Math.sin(am)), w: 0.22, h: hh, d: 0.012, ry: th, rx: -0.12, color: artBg(art), art });
            if ((k + (out > 0 ? 0 : 1)) % 2) { const rs = Rm + out * 0.11, as = am + 0.04 * out; for (let j = 0; j < 2; j++) items.push({ x: cx + rs * Math.cos(as), y: Y(hb + 0.015 + j * 0.03), z: -(cy + rs * Math.sin(as)), w: 0.09, h: 0.028, d: 0.1, ry: th + 0.15 * j, color: pick(PICTURE) }); }
          }
        }
      }
      shelve(g, items);
      blockers.push({ arc: { cx, cz: -cy, r0, r1, a0, a1 } });
      const opalG = lamp(COL.opal, 1.4);
      for (const ad of [75, 105]) {
        const a = rad(ad), gx = cx + Rm * Math.cos(a), gy = cy + Rm * Math.sin(a), b = topH(a);
        cyl(g, 0.07, 0.025, M.brass, gx, Y(b + 0.0125), -gy, 20); cyl(g, 0.012, 0.1, M.brass, gx, Y(b + 0.07), -gy, 8);
        add(g, new THREE.SphereGeometry(0.15, 32, 20), opalG, gx, Y(b + 0.26), -gy, false);
      }
      const skyF = fabric(COL.sky || 0x9cc4e8, 0.95);
      for (const ad of [ISL.a0 - 6.2, ISL.a1 + 6.2]) {
        const a = rad(ad), x = cx + Rm * Math.cos(a), y = cy + Rm * Math.sin(a);
        cyl(g, 0.25, 0.38, M.cobalt, x, Y(0.19), -y, 40); cyl(g, 0.235, 0.07, skyF, x, Y(0.415), -y, 40);
        blockRect(x - 0.25, y - 0.25, x + 0.25, y + 0.25);
      }
      const [tx, ty, tr] = ISL.table;
      cyl(g, tr, 0.035, M.oak, tx, Y(0.7025), -ty, 64); cyl(g, 0.06, 0.66, M.oak, tx, Y(0.35), -ty, 24); cyl(g, 0.24, 0.025, M.oak, tx, Y(0.0125), -ty, 40);
      [[-90, 0.22], [30, 0], [150, 0]].forEach(([d, pull]) => {
        const a = rad(d), ox = tx + pull * Math.cos(a), oy = ty + pull * Math.sin(a);
        slab(sectorShape(ox, oy, 0.1, 0.4, a - rad(50), a + rad(50)), 0, 0.42, skyF);
      });
      blockRect(tx - tr, ty - tr - 0.2, tx + tr, ty + tr);
    }
    lights.push({ p: [21.4, Y(2.3), -33.6], c: 0xffe8cc, i: 2.2, d: 7.5, kind: 'lamp' });
  }

  // ══════════ 05 서가 · 숍 — 27 전면형 서가 · 28 카운터 · 29 원형 진열 테이블 · 30 창 아래 낮은 선반 ══════════
  {
    const items = [];
    for (const t of BOX.tiers) tierShelf({ L: t.L, ctrl: t.d, lamps: t.lamps || [], ...(t.o ? { o: t.o, RE: 0.03, fill: 0 } : {}), P: t.east ? (s, o) => [t.wall - o, t.s0 + s] : (s, o) => [t.s0 + s, t.wall - o] });
    // 28 숍 카운터: 크림 플라스터 몸통 + 코발트 상판
    {
      const sh = S(28)[0], [x0, y0, x1, y1] = sh.rect, r = sh.r || 0.1;
      const ym = y0 + 0.85;   // 북쪽 900 · 남쪽 750 (무릎 공간 680 × 450 — 휠체어 · 아이)
      slab(rrectShape(x0 + 0.02, ym, x1 - 0.02, y1 - 0.02, r - 0.02), 0, 0.86, M.plaster);
      slab(rrectShape(x0, ym - 0.02, x1, y1, r), 0.86, 0.9, M.cobalt);
      mbox(M.plaster, x0 + 0.47, y0 + 0.02, x1 - 0.02, ym + 0.05, 0, 0.71);
      slab(rrectShape(x0, y0, x1, ym + 0.06, r), 0.71, 0.75, M.cobalt);
      blockRect(x0, y0, x1, y1);
    }
    // 29 원형 진열 테이블 (노랑 상판 · 애쉬 블록 다리) + 책
    {
      const [x, y, r] = S(29)[0].circle;
      blockTable(g, x, FL, -y, r, 0.75, M.yellow, M.ash, 4, 0.5);
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, rr2 = 0.32; let hh = 0.75; for (let k = 0; k < 1 + (i % 3); k++) { const t = 0.02 + R() * 0.02; items.push({ x: x + rr2 * Math.cos(a), y: Y(hh + t / 2), z: -(y + rr2 * Math.sin(a)), w: 0.17, h: t, d: 0.23, ry: a + R() * 0.3, color: pick(PICTURE) }); hh += t; } }
      blockRect(x - r, y - r, x + r, y + r);
    }
    // 30 창 아래 낮은 선반
    {
      const [x0, y0, x1, y1] = S(30)[0].rect, H = 0.8;
      mbox(M.cream, x0, y0, x1, y0 + 0.02, 0, H);
      for (const x of [x0, x1 - 0.025]) mbox(M.cream, x, y0, x + 0.025, y1, 0, H);
      mrbox(M.oak, x0 - 0.01, y0, x1 + 0.01, y1 + 0.01, H - 0.03, H, 0.008);
      for (const h of [0.06, 0.42]) {
        mbox(M.cream, x0 + 0.025, y0 + 0.02, x1 - 0.025, y1, h, h + 0.02);
        fillRun(items, x1 - 0.025, -y1, Math.PI, x1 - x0 - 0.05, Y(h + 0.02), 0.34, 0.24, FADED);
      }
      blockRect(x0, y0, x1, y1);
    }
    shelve(g, items);
  }

  // ══════════ 36 계단 앞 읽기 자리 · 37 마당 위 오팔 펜던트 · 38 입구 옆 옷걸이 벽 (10차 밀도) ══════════
  {
    const [rx, ry, rr0] = S(36)[0].circle, cg = new THREE.CircleGeometry(rr0, 96); cg.rotateX(-Math.PI / 2); add(g, cg, surf(0xe5bf5a, 'carpet', { roughness: 1 }), rx, FL + 0.008, -ry, false);
    const [tx, ty, tr] = S(36)[1].circle; blockTable(g, tx, FL, -ty, tr, 0.4, M.oak, M.oak, 3, 0.4); blockRect(tx - tr, ty - tr, tx + tr, ty + tr);
    for (const [x, y, a, c] of BOX.rockers) { moonRocker(g, x, FL, -y, a, plyMat, fabric(c, 0.95), 0.5); blockRect(x - 0.36, y - 0.36, x + 0.36, y + 0.36); }
    const bi = []; let hh = 0.4; for (let k = 0; k < 4; k++) { bi.push({ x: tx + 0.08, y: Y(hh + 0.014), z: -(ty - 0.05), w: 0.2, h: 0.028, d: 0.26, ry: 0.3 + k * 0.13, color: pick(PICTURE) }); hh += 0.028; } shelve(g, bi);
    for (const [x, y, r, h] of BOX.pendants) { add(g, new THREE.SphereGeometry(r, 40, 28), opalM, x, Y(h + r), -y, false); cyl(g, 0.02, 0.05, blackM, x, Y(h + 2 * r + 0.02), -y, 16); cyl(g, 0.004, CH - h - 2 * r, blackM, x, Y((CH + h + 2 * r) / 2), -y, 8); cyl(g, 0.05, 0.02, blackM, x, Y(CH - 0.01), -y, 24); }
    const [hx0, hy0, hx1, hy1] = S(38)[0].rect; mbox(plyMat, hx0, hy0, hx1, hy0 + 0.02, 0, 1.5); mrbox(M.oak, hx0, hy0 + 0.02, hx1, hy1, 0.34, 0.38, 0.01); for (const x of [hx0 + 0.03, hx1 - 0.06]) mbox(plyMat, x, hy0 + 0.02, x + 0.03, hy1 - 0.02, 0, 0.34);
    const pegC = [0xe0341f, 0x1f47d6, 0xf2c400, 0x9fd3c0, 0xf3ead6, 0xf26a1b]; for (let i = 0; i < 12; i++) { const q = cyl(g, 0.03, 0.045, std(pegC[(i * 5) % 6], { roughness: 0.5 }), hx0 + 0.13 + (i % 6) * 0.158, Y(i < 6 ? 0.95 : 1.35), -(hy0 + 0.042), 24); q.rotation.x = Math.PI / 2; }
    blockRect(hx0, hy0, hx1, hy1);
  }

  // 히든 방 — 계단석 끝 · 해치 단 옆 낮은 오크 책 상자
  {
    const items = [];
    for (const [x0, y0, x1, y1] of []) {
      mbox(M.oak, x0, y0, x1, y0 + 0.02, 0, 0.3); mbox(M.oak, x0, y1 - 0.02, x1, y1, 0, 0.3);
      mbox(M.oak, x0, y0, x0 + 0.02, y1, 0, 0.3); mbox(M.oak, x1 - 0.02, y0, x1, y1, 0, 0.3); mbox(M.oak, x0, y0, x1, y1, 0, 0.03);
      fillRun(items, x0 + 0.03, -(y0 + 0.03), 0, x1 - x0 - 0.06, Y(0.03), 0.36, 0.3, PICTURE);
      blockRect(x0, y0, x1, y1);
    }
    books(g, items);
  }

  // ── 바탕 빛 (낮춘 천장 판 몫) ──
  lights.push({ p: [14.6, Y(2.2), -31.8], c: 0xfff0dc, i: 2.4, d: 13, kind: 'fill' });
  lights.push({ p: [20.6, Y(2.2), -30.2], c: 0xfff0dc, i: 2.0, d: 12, kind: 'fill' });

  meterUV(g);
  return { group: g, blockers, glows, lights, bounds: { x0: -0.35, x1: 23.55, z0: -35.9, z1: -27.5 } };
}
