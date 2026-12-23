// 콘텐츠바 v2 — 설계서 work/rev1212/bar-v2/DESIGN.md 그대로 (비운 층 모드)
// 버건디 와플 천장 · 가는 검은 틀에 매단 작은 흰 낱말 박스 한 줄(컬쳐고멧.jpg) · 카운터에 바로 붙은 빛나는 흰 책 섬 (12-15 수정)
// 좌표 = 모델 m (x 동, y 북, h). three: [x, h, −y]
import * as THREE from 'three';
import { add, box, cyl, glow } from './kit.js';
import { M, stadium, stadiumShape, slab, sweep, rnd } from './f1-parts.js';
import { ARCH_F1 } from './arch1f.js';

const BURG_A = 0x6b1d25, BURG_B = 0x84212b;

export function buildBar2(g, { glows, block, cover, pile, bookItems, signMat, BOLD, face, columns }) {
  const R = rnd(2024);
  const burgA = new THREE.MeshStandardMaterial({ color: BURG_A, roughness: 0.85 });
  const burgA2 = new THREE.MeshStandardMaterial({ color: 0x5e1820, roughness: 0.95 }); // 칸 천장면 (흡음 뿜칠)
  const burgB = new THREE.MeshPhysicalMaterial({ color: BURG_B, roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
  const kick = new THREE.MeshStandardMaterial({ color: 0x2a1416, roughness: 0.6 });
  const lit = (color, e, kind = 'lamp') => { const m = glow(color, e, 0xf6eee0); glows.push({ mat: m, base: e, kind }); return m; };
  const rbx = (x0, y0, x1, y1, h0, h1, mat, cast = false) => box(g, x1 - x0, h1 - h0, y1 - y0, mat, (x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2, cast);

  // ── §3 우물 천장: 버건디 정사각 와플 13 × 3 (구멍 뚫은 판 하나를 3.50 ~ 3.80 으로 압출) ──
  {
    const W = ARCH_F1.waffle, [a, b, c, d] = ARCH_F1.wells[W.well], CH = ARCH_F1.CH, WC = ARCH_F1.WELL_CH;
    const s = new THREE.Shape([[a, b], [c, b], [c, d], [a, d]].map(([x, y]) => new THREE.Vector2(x, y)));
    for (let i = 0; i < W.nx; i++) for (let j = 0; j < W.ny; j++) {
      const x0 = W.x0 + W.pitch * i, y0 = W.y0 + W.pitch * j, x1 = x0 + W.open, y1 = y0 + W.open;
      s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))));
    }
    add(g, slab(s, CH, WC - 0.002, 4), burgA, 0, 0, 0, false);
    rbx(a, b, c, d, WC - 0.002, WC + 0.01, burgA2); // 칸 천장면
  }

  // ── §4 매단 라이트박스 v2-c (12-15 수정: 레퍼런스 비율 · 글자 없음 · 천장에 붙여 천장이 낮아 보이지 않게 · 우물 비율로 폭 계산) ──
  // 우물 13.01 × 3.36, 와플 965. 박스 1,500 × 600 × 400 (오팔 크림, 글자 없음), 밑 2.83 · 위 3.43 — 우물 밑면 3.50 바로 밑. 줄 = 리브 y 16.2625
  //  한 덩이(기본): 6 개 · 피치 1.93 (= 와플 2 칸) · 간격 430 · 길이 11.15 (x 3.16 ~ 14.31), 중심 = 우물 중심 8.735
  //  두 덩이(?lb=2): 3 개씩 · 간격 200 · 덩이 4.70, 덩이 중심 = 리브 x 5.3575 · 12.1125, 사이 2.05 비움 · 전체 11.45 (x 3.01 ~ 14.46)
  {
    const H0 = 2.83, H1 = 3.43, BW = 1.5, D = 0.4, YC = 16.2625, T = 0.01;
    const ink = new THREE.MeshStandardMaterial({ color: 0x1e1a1a, roughness: 0.5, metalness: 0.4 });
    const side = lit(0xfff1d8, 0.3), bottom = lit(0xfff1d8, 0.5), front = lit(0xfff3df, 0.42);
    const fy0 = YC - D / 2 - 0.02, fy1 = YC + D / 2 + 0.02;
    const mass = (grp, cx, n, gap) => {
      const L = n * BW + (n - 1) * gap, X0 = cx - L / 2, fx0 = X0 - 0.08, fx1 = X0 + L + 0.08;
      const r = (x0, y0, x1, y1, h0, h1, m) => box(grp, x1 - x0, h1 - h0, y1 - y0, m, (x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2, false);
      for (const h of [H0 - 0.02, H1]) for (const y of [fy0, fy1]) r(fx0, y - T, fx1, y + T, h, h + 0.02, ink); // 긴 틀 4
      for (const x of [fx0, fx1]) { for (const y of [fy0, fy1]) r(x - T, y - T, x + T, y + T, H0 - 0.02, H1 + 0.02, ink); for (const h of [H0 - 0.02, H1]) r(x - T, fy0, x + T, fy1, h, h + 0.02, ink); }
      for (let i = 0; i < n; i++) {
        const x0 = X0 + i * (BW + gap), m = new THREE.Mesh(new THREE.BoxGeometry(BW, H1 - H0, D), [side, side, side, bottom, front, front]);
        m.position.set(x0 + BW / 2, (H0 + H1) / 2, -YC); grp.add(m);
        for (const x of [x0, x0 + BW]) for (const y of [fy0, fy1]) r(x - T, y - T, x + T, y + T, H0 - 0.02, H1 + 0.02, ink);
      }
      for (const x of [fx0 + 0.25, fx1 - 0.25]) cyl(grp, 0.006, 3.5 - H1 - 0.02, ink, x, (3.5 + H1 + 0.02) / 2, -YC, 8, false); // 짧은 행거봉
    };
    const one = new THREE.Group(), two = new THREE.Group(); one.name = 'LB_one'; two.name = 'LB_two';
    mass(one, 8.735, 6, 0.43);
    mass(two, 5.3575, 3, 0.2); mass(two, 12.1125, 3, 0.2);
    const pick2 = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lb') === '2';
    one.visible = !pick2; two.visible = pick2; g.add(one, two);
  }
  // ── §6 카운터: 스타디움 [3.63, 15.05, 13.84, 17.50] 한 바퀴, 북쪽 x 7.82 ~ 9.67 은 낮은 받는 곳 ──
  {
    const st = stadium([3.63, 15.05, 13.84, 17.5]), sA = st.north(7.82), sB = st.north(9.67);
    const runs = [[sA, sB + st.L, 'high'], [sB, sA, 'low']];
    const ul = lit(0xffd9b0, 1.3), kl = lit(0xffc98a, 0.8);
    for (const [s0, s1, k] of runs) {
      if (k === 'high') {
        add(g, sweep(st, s0, s1, [[0, 1.01], [0, 1.05], [0.55, 1.05], [0.55, 1.01]]), M.steelTop(), 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.01, 0.85], [0.01, 1.01], [0.55, 1.01], [0.55, 0.85]]), burgB, 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.19, 0.13], [0.19, 0.85], [0.53, 0.85], [0.53, 0.13]]), M.steelV(), 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.06, 0.84], [0.06, 0.848], [0.075, 0.848], [0.075, 0.84]]), ul, 0, 0, 0, false);
        add(g, sweep(st, s0, s1, [[0.27, 0], [0.27, 0.13], [0.5, 0.13], [0.5, 0]]), kick, 0, 0, 0, false);
        add(g, sweep(st, s0, s1, [[0.262, 0.05], [0.262, 0.11], [0.27, 0.11], [0.27, 0.05]]), kl, 0, 0, 0, false);
        add(g, sweep(st, s0, s1, [[0.188, 0.328], [0.188, 0.334], [0.19, 0.334], [0.19, 0.328]]), kick, 0, 0, 0, false); // 킥 플레이트 줄눈
      } else { // 받는 곳: 상판 0.76, 무릎 650 × 450
        add(g, sweep(st, s0, s1, [[0, 0.72], [0, 0.76], [0.55, 0.76], [0.55, 0.72]]), M.steelTop(), 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.01, 0.65], [0.01, 0.72], [0.045, 0.72], [0.045, 0.65]]), burgB, 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.46, 0.13], [0.46, 0.72], [0.53, 0.72], [0.53, 0.13]]), M.steelV(), 0, 0, 0);
        add(g, sweep(st, s0, s1, [[0.47, 0], [0.47, 0.13], [0.53, 0.13], [0.53, 0]]), kick, 0, 0, 0, false);
        // 높은 카운터 끊긴 자리 옆막이 (안쪽 0.55 ~ 2.45 는 직원 통로 쪽)
      }
    }
    // 동쪽 반원 상판 위 「오늘의 책」 표지 5 (스틸 받침)
    const cx = 13.84 - 1.225, cy = 16.275, r = 1.225 - 0.27;
    for (const a of [-40, -20, 0, 20, 40]) {
      const t = a * Math.PI / 180, x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
      rbx(x - 0.06, y - 0.06, x + 0.06, y + 0.06, 1.05, 1.06, M.steel());
      cover(x, 1.06, y, 0.2, 0.27, face(Math.cos(t), Math.sin(t)), -0.2);
    }
    block(3.63, 15.05, 13.84, 17.5);
  }

  // ── 스툴 18: 남 10 · 북 8, 방석 버건디 B ──
  {
    const pts = [];
    for (let i = 0; i < 10; i++) pts.push([4.82 + 0.872 * i, 14.74]);
    for (let i = 0; i < 4; i++) pts.push([4.67 + 0.84 * i, 17.82], [10.22 + 0.84 * i, 17.82]);
    const ring = new THREE.TorusGeometry(0.15, 0.011, 8, 32); ring.rotateX(Math.PI / 2);
    for (const [x, y] of pts) {
      cyl(g, 0.2, 0.015, kick, x, 0.0075, -y, 32, false);
      cyl(g, 0.024, 0.72, M.chrome(), x, 0.36, -y, 16);
      add(g, ring, M.chrome(), x, 0.3, -y);
      cyl(g, 0.19, 0.06, burgB, x, 0.75, -y, 32);
    }
  }

  // ── 기둥: (7.9, 15.8) 은 책장이 삼킴 · 그 위와 (15.8, 15.8) 은 원래 흰 기둥(SKP) 그대로 (12-15 수정) ──
  {
    const col = (x, y) => columns.find((c) => Math.abs(c.x - x) < 0.3 && Math.abs(c.y - y) < 0.3);
    const c1 = col(7.9, 15.8), c2 = col(15.8, 15.8);
    void c1; void c2;

  }

  // ── §5 책 백바 (12-15 수정: 책과 바 사이 직원 통로 없앰) — 카운터 안쪽 전체를 채우는 흰 스타디움 섬 [4.17, 15.59, 13.30, 16.96] × 2.44
  //   남 · 북 두 면 서가(깊이 330)가 카운터 상판 안쪽 끝에 바로 붙는다. 가운데 몸통은 막힘, 둥근 두 끝은 눕힌 더미
  {
    const BB = [4.17, 15.59, 13.3, 16.96], LV = [0.76, 1.09, 1.42, 1.75, 2.08, 2.38], TOPS = [...LV, 2.7], XA = 4.855, XB = 12.615, YS = 15.92, YN = 16.63;
    add(g, slab(stadiumShape(BB, 0.03), 0, 0.1), kick, 0, 0, 0);            // 굽 (30 들임)
    add(g, slab(stadiumShape(BB), 0.1, 0.72), white, 0, 0, 0);              // 아래 장
    const band = lit(0xfff4e0, 1.0), under = lit(0xfff4e0, 1.2);
    for (const t of TOPS) { // 선반판 40: 위 25 흰 판 + 앞 모서리 아래 15 오팔 띠 (둥근 끝 포함)
      add(g, slab(stadiumShape(BB), t - 0.025, t), white, 0, 0, 0, false);
      add(g, slab(stadiumShape(BB), t - 0.04, t - 0.025), band, 0, 0, 0, false);
      if (t > 0.8) for (const y of [15.63, 16.92]) rbx(XA, y - 0.005, XB, y + 0.005, t - 0.052, t - 0.04, under); // 판 밑 아래 보는 선
    }
    const back = lit(0xffffff, 0.25);
    rbx(XA, YS, XB, YS + 0.02, 0.76, 2.66, back); rbx(XA, YN - 0.02, XB, YN, 0.76, 2.66, back); // 두 면 등판 (번진 빛)
    rbx(XA, YS + 0.02, XB, YN - 0.02, 0.72, 2.66, white); // 가운데 몸통
    const DIV = Array.from({ length: 10 }, (_, i) => XA + (XB - XA) * i / 9);
    for (const x of DIV) { rbx(x - 0.009, 15.6, x + 0.009, YS, 0.76, 2.66, white); rbx(x - 0.009, YN, x + 0.009, 16.95, 0.76, 2.66, white); }
    rbx(7.68, 15.595, 8.12, 16.04, 0, 2.7, white, true); // 기둥 싸개
    for (const t of TOPS) rbx(7.675, 15.59, 8.125, 15.62, t - 0.04, t - 0.025, band); // 빛 띠가 기둥 앞을 지나간다

    // 책 색: 흰 · 크림 50 / 레드 · 버건디 25 / 검정 · 차콜 15 / 코발트 · 황토 · 숲 10
    const PAL = [[0.5, [0xf4f0e6, 0xe9dfc8, 0xf7f3ea, 0xdcd2bd, 0xefe6d2]], [0.25, [0xb8322a, 0x84212b, 0x6b1d25, 0xc9473a]], [0.15, [0x1c1a1a, 0x2e2c2c, 0x3d3a37]], [0.1, [0x2b4c9a, 0xb88a3a, 0x2f5a3c]]];
    const col = () => { let r = R(); for (const [p, cs] of PAL) { if (r < p) return cs[Math.floor(R() * cs.length)]; r -= p; } return 0xf4f0e6; };
    // 책등 한 줄: yf = 선반 앞 선, s = 안쪽 부호(+1 북쪽으로 들어감)
    const spines = (x0, x1, yf, s, h, hMax) => {
      let x = x0 + 0.008;
      while (x < x1 - 0.02) {
        const t = 0.016 + R() * 0.03, bh = Math.min(hMax, 0.18 + R() * 0.1), d = 0.15 + R() * 0.06;
        if (x + t > x1 - 0.005) break;
        bookItems.push({ x: x + t / 2, y: h + bh / 2, z: -(yf + s * (d / 2 + 0.01)), w: t, h: bh, d, ry: 0, color: col() });
        x += t + 0.0012 + (R() < 0.04 ? 0.02 + R() * 0.02 : 0);
      }
    };
    const covers = (x0, x1, yf, ry, h, hMax, n = 99) => {
      let x = x0 + 0.015, k = 0;
      while (k < n) { const w = 0.17 + R() * 0.05, hh = Math.min(hMax - 0.02, w * (1.3 + R() * 0.1)); if (x + w > x1 - 0.01) break; cover(x + w / 2, h + 0.002, yf, w, hh, ry, -0.12); x += w + 0.025; k++; }
      return x;
    };
    const comps = []; for (let i = 0; i < DIV.length - 1; i++) { const a = DIV[i] + 0.009, b = DIV[i + 1] - 0.009; if (a < 7.68 && b > 8.12) comps.push([a, 7.675], [8.125, b]); else comps.push([a, b]); }
    const sides = [{ yf: 15.6, s: 1, ry: 0 }, { yf: 16.95, s: -1, ry: Math.PI }];
    LV.forEach((h, li) => {
      const top = li === LV.length - 1, hMax = (top ? 2.66 : LV[li + 1] - 0.04) - h - 0.015;
      for (const { yf, s, ry } of sides) comps.forEach(([a, b], k) => {
        const w = b - a;
        if (top) covers(a, b, yf - s * 0.005, ry, h, Math.min(hMax, 0.28));
        else if (li >= 2 && w > 0.7) {
          if ((k + li) % 2) { spines(a, a + 0.4, yf, s, h, hMax); covers(a + 0.41, b, yf - s * 0.005, ry, h, Math.min(hMax, 0.27), 2); }
          else { const e = covers(a, b - 0.41, yf - s * 0.005, ry, h, Math.min(hMax, 0.27), 2); spines(Math.max(e, b - 0.41), b, yf, s, h, hMax); }
        } else if (w > 0.5 && k % 2 === 0) { pile(a + 0.13, h, yf + s * 0.11, 3 + Math.floor(R() * 2), 0.21, 0.1); spines(a + 0.26, b, yf, s, h, hMax); }
        else spines(a, b, yf, s, h, hMax);
      });
      for (const [ex, ey] of [[4.5, 15.98], [4.5, 16.57], [12.97, 15.98], [12.97, 16.57]]) pile(ex, h, ey, 3 + Math.floor(R() * 2), 0.21, R() * 0.6);
    });
  }
}
