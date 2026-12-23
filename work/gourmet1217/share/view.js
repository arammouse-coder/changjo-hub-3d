// 보기 · 걷기 · 앵글 저장. index.html?view 로 열 때만 켜진다(캡처용 shot.mjs 에는 영향 없음)
const { THREE: T, cam, scene, G } = window.__pl, r = window.__r, W = window, $ = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
const st = { u: 2.88, v: 12.19, h: 1.7, a: 0.94, t: -0.01, fov: 62 }, key = {}; let cur = null, drag = null, last = performance.now();
document.getElementById('wait')?.remove(); document.body.append(Object.assign(document.createElement('style'), { textContent: `
.p{position:fixed;left:12px;top:12px;width:236px;max-height:calc(100vh - 24px);overflow:auto;background:#fffffff2;border-radius:8px;padding:12px;font:13px/1.5 "Malgun Gothic",sans-serif;color:#222}
.p b{display:block;margin:8px 0 4px}.p button{display:block;width:100%;text-align:left;margin:3px 0;padding:6px 8px;border:1px solid #cfcac2;border-radius:5px;background:#fff;font:inherit;cursor:pointer}.p button.on{background:#da4a1c;color:#fff;border-color:#da4a1c}.p input{width:100%}.p small{color:#666;display:block}canvas{cursor:grab}` }));
const ui = $(`<div class="p"><b>1F 콘텐츠 라이브러리 & 숍 · 컬처고멧</b><small>끌기: 둘러보기 / WASD · 방향키: 걷기<br>Q · E: 높이 / Shift: 빠르게 / 휠: 화각</small><b>앵글</b><div id="cuts"></div><b>보기</b><label>화각 <span id="fv"></span><input id="fov" type="range" min="25" max="95"></label><button id="ceil">천장 숨기기</button><small id="pos"></small><small id="msg"></small></div>`); document.body.append(ui);
const q = (s) => ui.querySelector(s), say = (t) => { q('#msg').textContent = t; };
const apply = () => { cam.clearViewOffset(); cam.near = 0.05; cam.fov = st.fov; cam.position.set(st.u, st.h, -st.v); cam.rotation.set(Math.atan(st.t), st.a - Math.PI / 2, 0, 'YXZ'); cam.updateProjectionMatrix(); };
// 앵글 버튼: 확정 컷은 같은 구도로(렌즈 시프트 포함) 한 번 그리고, 움직이면 자유 시점으로 넘어간다
const go = (c, b) => { Object.assign(st, { u: c.u, v: c.v, h: c.h, a: c.a, t: c.tilt, fov: c.fov }); cur = c; W.__shot(c); q('#fov').value = c.fov; ui.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); b && b.classList.add('on'); };
const load = async () => { const L = await (await fetch('angles.json')).json(); q('#cuts').replaceChildren(...L.map((c) => { const b = $(`<button></button>`); b.textContent = c.title; b.onclick = () => go(c, b); return b; })); return L; };
const free = () => { if (cur) { cur = null; ui.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); } };
r.domElement.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; r.domElement.setPointerCapture(e.pointerId); });
r.domElement.addEventListener('pointermove', (e) => { if (!drag) return; free(); const k = st.fov / innerHeight * Math.PI / 180; st.a += (e.clientX - drag[0]) * k; st.t = Math.max(-1.6, Math.min(1.6, st.t + (e.clientY - drag[1]) * k)); drag = [e.clientX, e.clientY]; });
W.addEventListener('pointerup', () => { drag = null; }); r.domElement.addEventListener('wheel', (e) => { free(); st.fov = Math.max(25, Math.min(95, st.fov + Math.sign(e.deltaY) * 2)); q('#fov').value = st.fov; }, { passive: true });
W.addEventListener('keydown', (e) => { key[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); W.addEventListener('keyup', (e) => { key[e.code] = 0; }); W.addEventListener('blur', () => { for (const k in key) key[k] = 0; });
W.addEventListener('resize', () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (cur) W.__shot(cur); });
q('#fov').oninput = (e) => { free(); st.fov = +e.target.value; }; q('#ceil').onclick = (e) => { G.ceiling.visible = !G.ceiling.visible; e.target.textContent = G.ceiling.visible ? '천장 숨기기' : '천장 보이기'; if (cur) W.__shot(cur); };
const tick = (now) => { const d = Math.min(0.1, (now - last) / 1000), on = (...k) => k.some((x) => key[x]) ? 1 : 0; last = now; const f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), s = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), y = on('KeyE') - on('KeyQ');
  if (f || s || y) { free(); const k = d * (on('ShiftLeft', 'ShiftRight') ? 4.5 : 1.8) / Math.hypot(f, s, y); st.u += (Math.cos(st.a) * f + Math.sin(st.a) * s) * k; st.v += (Math.sin(st.a) * f - Math.cos(st.a) * s) * k; st.h = Math.max(0.2, st.h + y * k); }
  if (!cur) { apply(); r.render(scene, cam); } q('#fv').textContent = Math.round(st.fov) + '°'; q('#pos').textContent = `남쪽 ${st.u.toFixed(2)} · 동쪽 ${st.v.toFixed(2)} · 높이 ${st.h.toFixed(2)}m`; requestAnimationFrame(tick); };
const L = await load(); go(L[0], q('#cuts button')); requestAnimationFrame(tick); W.__view = { st, go, L };
