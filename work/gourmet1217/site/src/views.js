// 시점 편집 — 하단 시점 버튼의 이름·위치·화각을 고치고, 새 시점을 더한다. window.__pl 을 쓴다.
// 저장 값은 edit_2F.js 의 views 항목과 같은 형식: eye·look = [u, v, 바닥에서 높이], fov
(function () {
  if (new URLSearchParams(location.search).has('still')) return
  const wait = setInterval(() => { const P = window.__pl; if (P && P.error) clearInterval(wait); if (P && P.ready && P.views) { clearInterval(wait); start(P) } }, 100)

  function start(P) {
    const FL = (P.data && P.data.floor) || '2F', KEY = 'playlab-views-' + FL, bar = document.getElementById('v'), r2 = (x) => Math.round(x * 100) / 100
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), pick = (v) => ({ name: v.name, eye: v.eye && v.eye.slice(), look: v.look && v.look.slice(), fov: v.fov }), walks = (v) => !v.plan && !v.bird && !v.rcp
    const base = new Map(P.views.map((v) => [v.id, pick(v)])), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e }
    let S = { edits: {}, added: [], removed: [] }, on = false

    // ── 저장된 변경 읽기. 이미 edit 파일에 반영된 것은 버린다 ──
    const nums = (a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)
    const pose = (e) => nums(e.eye) && nums(e.look) && Number.isFinite(e.fov)
    try {
      const q = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
      for (const [id, e] of Object.entries(q.edits || {})) { const b = base.get(id), v = P.views.find((x) => x.id === id); if (!b || !e) continue; const o = {}; if (typeof e.name === 'string' && e.name && e.name !== b.name) o.name = e.name; if (walks(v) && pose(e) && !same([e.eye, e.look, e.fov], [b.eye, b.look, b.fov || 62])) Object.assign(o, { eye: e.eye, look: e.look, fov: e.fov }); if (Object.keys(o).length) S.edits[id] = o }
      S.added = (q.added || []).filter((a) => a && typeof a.id === 'string' && a.name && pose(a) && !base.has(a.id) && ![...base.values()].some((b) => b.name === a.name && same(b.eye, a.eye))).map((a) => ({ id: a.id, name: String(a.name), eye: a.eye, look: a.look, fov: a.fov }))
      S.removed = (q.removed || []).filter((id) => base.has(id))
    } catch (e) {}
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true } catch (e) { return false } }

    // ── 버튼에 적용 ──
    const btnOf = (id) => [...bar.children].find((b) => b.dataset.id === id), isNew = (id) => S.added.some((a) => a.id === id), state = (id) => (isNew(id) ? '추가' : S.removed.includes(id) ? '삭제 요청' : S.edits[id] ? '수정됨' : '')
    const addButton = (v) => { P.views.push(v); const b = el('button', null, v.name); b.dataset.id = v.id; b.onclick = () => { P.go(v); b.blur() }; bar.append(b) }
    function apply() {
      for (const v of P.views) {
        const b = base.get(v.id); if (b) { const n = { ...b, ...S.edits[v.id] }; v.name = n.name; if (walks(v)) { v.eye = n.eye; v.look = n.look; v.fov = n.fov } }
        const t = btnOf(v.id), s = state(v.id); if (t) { t.textContent = v.name; if (s) t.dataset.mark = s; else delete t.dataset.mark; t.title = s }
      }
      dispatchEvent(new Event('pl-views'))
    }

    const css = el('style'); css.textContent = `
#vebtn{pointer-events:auto;margin-left:10px;border:0;border-radius:6px;padding:5px 10px;font:inherit;font-size:12px;font-weight:600;background:#ffffffe0;color:#222;cursor:pointer;text-shadow:none}#vebtn.on{background:#1a73e8;color:#fff}
#v button[data-mark]::after{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#1a73e8;margin-left:6px;vertical-align:middle}#v button[data-mark='삭제 요청']{display:none}
body.vedit #v button[data-mark]::after{content:attr(data-mark);width:auto;height:auto;border-radius:4px;padding:1px 4px;font-size:10px;color:#fff;vertical-align:1px}body.vedit #v button[data-mark='삭제 요청']{display:inline-block;text-decoration:line-through;opacity:.7}
#ve{position:fixed;left:20px;width:290px;box-sizing:border-box;background:#fffffff5;border-radius:8px;box-shadow:0 2px 14px #0003;padding:12px;font-size:13px;color:#222;z-index:22;display:none;overflow:auto}body.vedit #ve{display:block}
#ve *{box-sizing:border-box}#ve label{display:block;font-size:12px;color:#555;margin-bottom:4px}#ve input[type=text]{width:100%;border:1px solid #bbb;border-radius:6px;padding:7px 8px;font:inherit}#ve input[type=range]{width:100%;margin:2px 0 8px;accent-color:#1a73e8}
#ve .n{font-size:12px;color:#555;margin:8px 0;line-height:1.45}#ve .r{display:flex;gap:6px;margin-top:6px}#ve button{flex:1;border:0;border-radius:6px;padding:8px;font:inherit;background:#eee;color:#222;cursor:pointer}#ve button:disabled{opacity:.4;cursor:default}#ve .p{background:#1a73e8;color:#fff}`
    document.head.append(css)
    const tog = el('button', null, '시점 편집'); tog.id = 'vebtn'; tog.type = 'button'; document.getElementById('t').append(tog)
    const box = el('div'); box.id = 've'
    const lName = el('label', null, '버튼 이름'), name = el('input'); name.type = 'text'; name.maxLength = 30
    const info = el('div', 'n'), lFov = el('label'), fov = el('input'); fov.type = 'range'; fov.min = 30; fov.max = 100; fov.step = 1
    const save = el('button', 'p', '지금 보는 화면으로 저장'), undo = el('button', null, '원래대로'), del = el('button'), add = el('button', null, '+ 지금 화면을 새 시점으로 추가')
    const row = (...b) => { const r = el('div', 'r'); r.append(...b); return r }; const nt = el('div', 'n'); nt.style.marginBottom = 0
    box.append(lName, name, info, lFov, fov, row(save), row(undo, del), row(add), nt); document.body.append(box)
    for (const b of [save, undo, del, add]) b.type = 'button'
    let nTimer; const TIP = '버튼을 고르고 걸어서 화면을 맞춘 뒤 저장하세요.'; const note = (s) => { nt.textContent = s; clearTimeout(nTimer); nTimer = setTimeout(() => (nt.textContent = TIP), 4000) }; nt.textContent = TIP

    // ── 지금 화면 → eye·look·fov ──
    const now = () => { const c = P.cam, [y, p] = P.look(), e = [c.position.x, -c.position.z, c.position.y - P.F0], D = 8; return { eye: e.map(r2), look: [e[0] - Math.sin(y) * Math.cos(p) * D, e[1] + Math.cos(y) * Math.cos(p) * D, e[2] + Math.sin(p) * D].map(r2), fov: Math.round(c.fov) } }
    const moved = (v) => { const a = now(), E = [v.eye[0], v.eye[1], v.eye[2] ?? 1.55], L = [v.look[0], v.look[1], v.look[2] ?? 1.4], dir = (e, l) => { const d = l.map((x, i) => x - e[i]), n = Math.hypot(...d); return d.map((x) => x / n) }, d1 = dir(E, L), d2 = dir(a.eye, a.look); return Math.hypot(...E.map((x, i) => x - a.eye[i])) > 0.03 || Math.hypot(...d1.map((x, i) => x - d2[i])) > 0.01 || Math.abs((v.fov || 62) - a.fov) > 0.5 }
    function panel() {
      if (!on) return; const v = P.current(), w = walks(v), s = state(v.id), gone = s === '삭제 요청'
      if (document.activeElement !== name) name.value = v.name; name.disabled = gone
      const d = w && moved(v); info.textContent = !w ? '위에서 보는 도면 시점이라 위치와 화각은 고정입니다. 이름만 바꿀 수 있습니다.' : gone ? '삭제를 요청한 시점입니다. 원래대로를 누르면 되살아납니다.' : (s ? s + ' · ' : '') + (d ? '지금 화면이 저장된 시점과 다릅니다.' : '저장된 시점 그대로입니다.')
      fov.disabled = !w || gone; if (w) { fov.value = Math.round(P.cam.fov); lFov.textContent = `화각 ${Math.round(P.cam.fov)}° (클수록 넓게 보임)` } lFov.style.display = fov.style.display = w ? '' : 'none'
      save.disabled = !w || gone || !d; add.disabled = !w; undo.disabled = isNew(v.id) || !s; del.disabled = gone
      if (armed && armedId !== v.id) disarm(); if (!armed) del.textContent = isNew(v.id) ? '이 시점 삭제' : '삭제 요청'
    }
    const place = () => { const t = document.getElementById('ui').getBoundingClientRect().top; box.style.bottom = innerHeight - t + 8 + 'px'; box.style.maxHeight = t - 18 + 'px' }
    new ResizeObserver(place).observe(document.getElementById('ui')); addEventListener('resize', place)
    const mode = (x) => { if (!x) name.blur(); on = x; document.body.classList.toggle('vedit', on); tog.classList.toggle('on', on); tog.textContent = on ? '시점 편집 끝내기' : '시점 편집'; place(); panel(); dispatchEvent(new Event('pl-views')) }
    tog.onclick = () => { mode(!on); tog.blur() }
    const done = (s) => { const ok = store(); apply(); panel(); note(ok ? s : s + ' 이 브라우저에는 저장되지 않으니, 새로고침하기 전에 복사해 두세요.') }
    const put = (id, o) => { const a = S.added.find((x) => x.id === id); if (a) { Object.assign(a, o); Object.assign(P.views.find((x) => x.id === id), o); return } const b = base.get(id), e = { ...S.edits[id], ...o }; if (e.name === b.name) delete e.name; if (Object.keys(e).length) S.edits[id] = e; else delete S.edits[id] }
    // 이름: 고르던 시점이 바뀌어도 처음 고치던 버튼에 저장한다
    let naming = null; name.onfocus = () => (naming = P.current().id)
    const rename = () => { const id = naming; naming = null; const n = name.value.trim(), v = P.views.find((x) => x.id === id); if (!v || !n || n === v.name) return panel(); put(id, { name: n }); done(`버튼 이름을 '${n}'(으)로 바꿨습니다.`) }
    name.onblur = rename
    box.addEventListener('keydown', (e) => { if (e.target.tagName !== 'INPUT') return; e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return; if (e.target === name && e.key === 'Enter') name.blur(); if (e.target === name && e.key === 'Escape') { name.value = P.current().name; name.blur() } })
    fov.oninput = () => { P.cam.fov = +fov.value; P.cam.updateProjectionMatrix(); panel() }; fov.onchange = () => fov.blur()
    save.onclick = () => { const v = P.current(); put(v.id, now()); done(`'${v.name}' 버튼에 지금 화면을 저장했습니다.`); save.blur() }
    undo.onclick = () => { const v = P.current(); delete S.edits[v.id]; S.removed = S.removed.filter((x) => x !== v.id); done('처음 시점으로 되돌렸습니다.'); P.go(v); panel(); undo.blur() }
    let armed = null, armedId = null; const disarm = () => { clearTimeout(armed); armed = null }
    del.onclick = () => {
      const v = P.current(); del.blur(); if (!armed) { armedId = v.id; armed = setTimeout(() => { armed = null; panel() }, 3000); del.textContent = '한 번 더 누르면 삭제'; return } disarm()
      if (isNew(v.id)) { S.added = S.added.filter((a) => a.id !== v.id); P.views.splice(P.views.indexOf(v), 1); btnOf(v.id).remove(); P.go(P.views[0]); done('추가한 시점을 지웠습니다.') } else { delete S.edits[v.id]; S.removed.push(v.id); done('삭제 요청에 넣었습니다. 편집을 끝내면 버튼이 숨습니다.') }
    }
    add.onclick = () => { add.blur(); let n = 1; while (P.views.some((v) => v.name === '새 시점 ' + n)) n++; const a = { id: 'user' + Date.now(), name: '새 시점 ' + n, ...now() }; S.added.push(a); const v = { ...a }; addButton(v); P.go(v); done('새 시점을 추가했습니다. 이름을 적어 주세요.'); name.focus(); name.select() }

    // ── 복사 글 ──
    const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", arr = (a) => `[${a.join(', ')}]`, item = (o) => '{ ' + Object.entries(o).map(([k, v]) => `${k}: ${Array.isArray(v) ? arr(v) : typeof v === 'number' ? v : q(v)}`).join(', ') + ' }'
    const list = () => {
      const a = []
      for (const [id, e] of Object.entries(S.edits)) { if (S.removed.includes(id)) continue; a.push(`[수정] ${base.get(id).name}${e.name ? ` → 새 이름: ${e.name}` : ''}${e.eye ? '' : ' (이름만)'}\n   ${item({ id, ...(e.name ? { name: e.name } : {}), ...(e.eye ? { eye: e.eye, look: e.look, fov: e.fov } : {}) })}`) }
      for (const v of S.added) a.push(`[새로 추가] ${v.name}\n   ${item(v)}`)
      for (const id of S.removed) a.push(`[삭제] ${base.get(id).name}\n   { id: ${q(id)} }`)
      return a
    }
    const text = () => { const a = list(); return a.length ? `시점 변경 요청 ${a.length}건 (edit_${FL}.js의 views 형식, eye·look = [u, v, 바닥에서 높이 m])\n\n` + a.map((s, i) => `${i + 1}. ${s}`).join('\n\n') : '' }
    window.__views = { count: () => list().length, text, state: () => S, mode }

    for (const a of S.added) addButton({ ...a })
    const cur = P.current(), want = new URLSearchParams(location.search).get('view'), mine = P.views.find((v) => v.id === want); apply()
    if (mine && mine !== cur) P.go(mine); else if (S.edits[cur.id] && S.edits[cur.id].eye) P.go(cur)
    setInterval(panel, 250)
  }
})()
