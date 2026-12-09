
(() => {
  const P = new URLSearchParams(location.search), root = document.documentElement;
  const GROUPS = [
    ['Desktop Experience', [['mdi', 'PC / MDI', 'pc.html?m=mdi'], ['sdi', 'PC / SDI', 'pc.html?m=sdi']]],
    ['Handheld Experience', [['mobile', 'Mobile', 'experience.html?device=mobile'], ['pda', 'PDA', 'pda.html']]],
    ['Touch Experience', [['tablet', 'Tablet', 'experience.html?device=tablet'], ['kiosk', 'Kiosk', 'kiosk.html']]],
  ];
  const load = (k) => { try { return localStorage.getItem(`dp-exp-${k}`); } catch (e) { return null; } };
  const pick = (k, ok, def) => { const v = P.get(k) || load(k); return ok.includes(v) ? v : def; };
  const st = { d: pick('d', ['a', 'b'], 'a'), t: pick('t', ['white', 'black'], 'white') };
  root.dataset.d = st.d; root.dataset.t = st.t;
  if (P.get('sc') === '0') root.classList.add('no-sc');

  let opts = null;
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function sprite() {
    let h = document.getElementById('dp-sprite');
    if (!h) { h = document.createElement('div'); h.id = 'dp-sprite'; document.body.prepend(h); }
    h.innerHTML = st.d === 'b' ? window.ICON_SPRITE_B : window.ICON_SPRITE_A;
  }
  function set(k, v) {
    st[k] = v; root.dataset[k] = v;
    try { localStorage.setItem(`dp-exp-${k}`, v); } catch (e) {  }
    if (k === 'd') sprite();
    if (window.DPTheme) window.DPTheme.onShell(k);
    const f = document.getElementById('dp-frame'); if (f) f.contentWindow.postMessage({ dp: 'set', k, v }, '*');
  }
  const href = (u) => `${u}${u.includes('?') ? '&' : '?'}d=${st.d}&t=${st.t}${window.DPTheme ? window.DPTheme.q() : ''}`;
  const sel = (key, label, list, cur) => `<label class="sc-sel"><span>${label}</span><select data-sc="${key}" aria-label="${label}">${list.map(([k, l]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const seg = (key, label, list, cur) => `<div class="sc-seg" role="group" aria-label="${label}">${list.map(([k, l]) => `<a href="#" data-sc="${key}" data-v="${k}" class="${k === cur ? 'on' : ''}" aria-pressed="${k === cur}">${l}</a>`).join('')}</div>`;

  
  let themed = false;
  function strip(o) {
    opts = o;
    const sc = document.getElementById('sc'); if (!sc) return;
    const TH = window.DPTheme;
    if (TH && !themed) { themed = true; TH.on(() => opts && strip(opts)); TH.mount(null, { prod: o.prod }); }
    sc.innerHTML = `${window.DPGnb ? window.DPGnb.button('exp') : `<a class="sc-back" href="${href('index.html')}" title="DevPack Experience 메인">${I('back')}<span>DevPack Experience</span></a>`}
      <label class="sc-sel"><span>제품</span><select data-sc="prod" aria-label="제품">${GROUPS.map(([g, ps]) => `<optgroup label="${g}">${ps.map(([k, n]) => `<option value="${k}"${k === o.prod ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <a class="sc-info" href="about.html#p-${o.prod}" title="제품 설명 · 구현 범위" aria-label="제품 설명 · 구현 범위">${I('info')}</a>
      ${seg('d', '디자인 스타일', [['a', 'A · KRDS'], ['b', 'B · Rounded']], st.d)}${TH ? TH.bar() : seg('t', '테마', [['white', 'White'], ['black', 'Black']], st.t)}
      ${o.res ? sel('res', '해상도', o.res, o.resCur) : ''}${o.tpl ? sel('tpl', '업무', o.tpl, o.tplCur) : ''}${o.extra || ''}
      ${o.badge ? `<span class="sc-badge">${esc(o.badge)}</span>` : ''}<span class="sc-note">${esc(o.note || '')}</span>`;
    if (TH) TH.fold();
  }
  const themeBtn = (TH) => `<button type="button" class="sc-btn sc-dpc" data-dpc aria-pressed="${root.classList.contains('dpc-on')}" title="디자인 설정 — 스타일 · 테마 · 사용자 지정 컬러">${TH.sw(TH.st.th)}<span class="sc-dpc-n">${TH.NAME[TH.st.th]}${TH.st.pr ? ' · 사용자 색' : ''}</span><span class="sc-dpc-l">디자인 설정</span></button>`;
  const prodUrl = (k) => GROUPS.flatMap((g) => g[1]).find((p) => p[0] === k)[2];
  document.addEventListener('change', (e) => {
    const s = e.target.closest && e.target.closest('#sc select[data-sc]'); if (!s) return;
    if (s.dataset.sc === 'prod') { location.href = href(prodUrl(s.value)); return; }
    if (opts && opts.on) opts.on(s.dataset.sc, s.value);
  });
  function choose(k, v, force) {
    if (st[k] === v && !force) return;
    set(k, v); if (opts && opts.on) opts.on('style', k); if (opts) strip(opts);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#sc [data-dpc]')) { window.DPTheme.toggle(); return; }
    const a = e.target.closest && e.target.closest('#sc [data-sc][data-v]'); if (!a) return;
    e.preventDefault(); const k = a.dataset.sc, v = a.dataset.v;
    choose(k, v);
  });
  window.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.dp) return;
    if (m.dp === 'set' && ['d', 't'].includes(m.k)) { set(m.k, m.v); if (opts && opts.on) opts.on('style', m.k); }
    if (m.dp === 'tpl' && opts && opts.on) opts.on('tpl', m.v);
  });
  window.DPShell = { st, set, choose, sprite, strip, href, GROUPS, I, themeBtn };
})();
