// 층 버튼: 지금 층을 누르면 시점 목록이 펴지고 접힌다. 다른 층을 누르면 바깥 껍데기(index_B1_1F.html)에 postMessage 로 알린다
;(() => {
  const me = document.currentScript.dataset.floor, v = document.getElementById('v'), bar = document.createElement('div'), btn = {}
  const st = document.createElement('style')
  st.textContent = `#v[hidden]{display:none}#v{margin-bottom:8px}#fl{display:flex;gap:6px}#fl button{pointer-events:auto;border:0;border-radius:6px;padding:9px 18px;font:inherit;font-size:14px;font-weight:700;background:#ffffffe0;color:#222;cursor:pointer}#fl button.on{background:#222;color:#fff}#fl button:focus-visible,#v button:focus-visible{outline:2px solid #1a73e8;outline-offset:2px}`
  document.head.append(st); bar.id = 'fl'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '층 선택'); v.setAttribute('role', 'group'); v.setAttribute('aria-label', '시점 목록')
  const open = (x) => {
    if (v.hidden === !x) return; v.hidden = !x; btn[me].setAttribute('aria-expanded', String(x))
    const P = window.__pl; if (P && P.ready && !P.isWalking()) dispatchEvent(new Event('resize')) // 평면 · 조감은 버튼이 가리는 만큼 다시 맞춘다
  }
  for (const [id, name] of [['b1', '지하1층'], ['1f', '1층']]) {
    const b = (btn[id] = document.createElement('button')); b.type = 'button'; b.textContent = name; b.dataset.floor = id; b.classList.toggle('on', id === me); b.setAttribute('aria-pressed', String(id === me))
    if (id === me) { b.setAttribute('aria-controls', 'v'); b.setAttribute('aria-expanded', 'false') }
    b.onclick = (e) => { if (id === me) open(v.hidden); else parent.postMessage({ pl: 'go', floor: id }, '*'); if (e.detail) b.blur() }; bar.append(b)
  }
  v.hidden = true; v.after(bar)
  let edit = false; addEventListener('pl-views', () => { const x = document.body.classList.contains('vedit'); if (x && !edit) open(true); edit = x }) // 시점 편집을 켜면 목록도 편다
  addEventListener('message', (e) => { if (e.source !== parent || !e.data) return; if (e.data.pl === 'key') { const { type, code, key, shiftKey } = e.data; dispatchEvent(new KeyboardEvent(type, { code, key, shiftKey, bubbles: true })); return } if (e.data.pl !== 'show') return; window.__hold = !e.data.on; if (e.data.on) { if (e.data.open) open(true); window.focus() } })
  if (parent !== window) parent.postMessage({ pl: 'hello', floor: me }, '*')
})()
