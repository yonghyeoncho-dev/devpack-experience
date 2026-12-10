
(() => {
  if (window.DPPicker) return;
  const CSS = `
.dpk, .dpk * { box-sizing: border-box; }
.dpk { position: fixed; z-index: 9000; width: 272px; padding: 12px; background: #fff; color: #1e2124; border: 1px solid #cdd1d5; border-radius: 6px; box-shadow: 0 12px 32px rgba(0,0,0,.2); font-family: inherit; font-size: 13px; line-height: 1.4; text-align: left; }
.dpk[hidden] { display: none; }
html[data-d="b"] .dpk { border-radius: 16px; }
html[data-t="black"] .dpk { background: #1b1c1e; color: #e9eaec; border-color: #3e4145; }
.dpk-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: -2px 0 10px; }
.dpk-h b { font-size: 14px; font-weight: 700; }
.dpk-x { width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 4px; background: none; color: inherit; cursor: pointer; }
.dpk-x:hover { background: rgba(127,127,127,.15); }
.dpk-x svg { width: 18px; height: 18px; }
.dpk-sv { position: relative; height: 150px; border-radius: 4px; cursor: crosshair; touch-action: none; user-select: none; -webkit-user-select: none;
  background: linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, hsl(var(--h, 0) 100% 50%)); }
.dpk-hue { position: relative; height: 14px; margin: 12px 7px; border-radius: 7px; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none;
  background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.dpk-hue::before { content: ""; position: absolute; inset: 0 -7px; border-radius: 7px; background: inherit; }
html[data-d="b"] .dpk-sv { border-radius: 10px; }
.dpk-k { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgba(0,0,0,.5), 0 1px 3px rgba(0,0,0,.4); background: var(--c); pointer-events: none; }
.dpk-hue .dpk-k { top: 50%; background: hsl(var(--h, 0) 100% 50%); }
.dpk-sv:focus-visible, .dpk-hue:focus-visible, .dpk button:focus-visible, .dpk input:focus-visible { outline: 2px solid #256ef4; outline-offset: 2px; }
.dpk-in { display: grid; grid-template-columns: 34px 1.7fr repeat(3, 1fr); gap: 6px; align-items: end; }
.dpk-pv { width: 34px; height: 30px; border-radius: 4px; background: var(--c); border: 1px solid rgba(127,127,127,.4); }
.dpk-in label { display: grid; gap: 2px; min-width: 0; font-size: 11px; font-weight: 700; color: #6d7882; }
html[data-t="black"] .dpk-in label { color: #a2a9b0; }
.dpk-in input { width: 100%; min-width: 0; height: 30px; padding: 0 6px; border: 1px solid #cdd1d5; border-radius: 4px; background: #fff; color: inherit; font: inherit; font-size: 13px; font-variant-numeric: tabular-nums; -moz-appearance: textfield; }
.dpk-in input::-webkit-outer-spin-button, .dpk-in input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.dpk-in input[data-k="hex"] { text-transform: uppercase; letter-spacing: .03em; }
.dpk-in input[aria-invalid="true"] { border-color: #de3412; }
html[data-t="black"] .dpk-in input { background: #131416; border-color: #3e4145; }
.dpk-f { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }
.dpk-f small { color: #6d7882; font-size: 11px; }
html[data-t="black"] .dpk-f small { color: #a2a9b0; }
.dpk-f button { flex: none; height: 30px; padding: 0 10px; border: 1px solid #cdd1d5; border-radius: 4px; background: transparent; color: inherit; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
html[data-t="black"] .dpk-f button { border-color: #3e4145; }
html[data-d="b"] .dpk-in input, html[data-d="b"] .dpk-f button, html[data-d="b"] .dpk-pv { border-radius: 8px; }
.dpk-sw { display: inline-block; flex: none; width: 30px; height: 30px; padding: 3px; border: 1px solid #cdd1d5; border-radius: 4px; background: #fff; cursor: pointer; vertical-align: middle; }
.dpk-sw::before { content: ""; display: block; width: 100%; height: 100%; border-radius: 2px; background: var(--c, #256ef4); }
:where(html[data-t="black"]) .dpk-sw { background: #1b1c1e; border-color: #3e4145; }
:where(html[data-d="b"]) .dpk-sw { border-radius: 8px; } :where(html[data-d="b"]) .dpk-sw::before { border-radius: 5px; }`;
  const css = document.createElement('style'); css.id = 'dpk-css'; css.textContent = CSS; (document.head || document.documentElement).appendChild(css);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const okHex = (v) => { v = String(v || '').trim().replace(/^#/, ''); return /^[0-9a-f]{6}$/i.test(v) ? `#${v.toLowerCase()}` : ''; };
  const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => `#${c.map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('')}`;
  function toHsv([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx];
  }
  function fromHsv([h, s, v]) {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return [f(5), f(3), f(1)].map((x) => x * 255);
  }

  let pop = null, o = null, hsv = [0, 0, 0], hex = '#000000', drag = null, raf = 0;
  const $ = (s) => pop.querySelector(s);
  const anchorEl = () => (o && o.anchor ? o.anchor() : null);

  function build() {
    pop = document.createElement('div'); pop.className = 'dpk'; pop.hidden = true;
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', '컬러 피커');
    pop.innerHTML = `<div class="dpk-h"><b data-k="title">컬러 피커</b><button type="button" class="dpk-x" data-k="close" aria-label="컬러 피커 닫기" title="닫기 (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
      <div class="dpk-sv" data-k="sv" tabindex="0" role="slider" aria-label="채도 · 밝기 (좌우 채도 · 위아래 밝기)" aria-valuemin="0" aria-valuemax="100"><i class="dpk-k"></i></div>
      <div class="dpk-hue" data-k="hue" tabindex="0" role="slider" aria-label="색상" aria-valuemin="0" aria-valuemax="360"><i class="dpk-k"></i></div>
      <div class="dpk-in"><i class="dpk-pv" aria-hidden="true"></i>
        <label>HEX<input type="text" data-k="hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="HEX 색상 값"></label>
        <label>R<input type="number" data-k="r" min="0" max="255" inputmode="numeric" aria-label="빨강 0~255"></label>
        <label>G<input type="number" data-k="g" min="0" max="255" inputmode="numeric" aria-label="초록 0~255"></label>
        <label>B<input type="number" data-k="b" min="0" max="255" inputmode="numeric" aria-label="파랑 0~255"></label></div>
      <div class="dpk-f"><small>바깥을 누르거나 Esc 로 닫힘</small><button type="button" data-k="reset">기본 색 복원</button></div>`;
    document.body.appendChild(pop);
    ['sv', 'hue'].forEach((k) => {
      const el = $(`[data-k="${k}"]`);
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); el.focus({ preventScroll: true });
        try { el.setPointerCapture(e.pointerId); } catch (err) {  }
        drag = { k, id: e.pointerId }; from(k, e); live();
      });
      el.addEventListener('pointermove', (e) => { if (drag && drag.id === e.pointerId) { from(k, e); live(); } });
      const end = (e) => { if (!drag || drag.id !== e.pointerId) return; drag = null; flush(); commit(); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
      el.addEventListener('keydown', (e) => {
        const st = e.shiftKey ? 10 : 1, dx = { ArrowLeft: -st, ArrowRight: st }[e.key] || 0, dy = { ArrowDown: -st, ArrowUp: st }[e.key] || 0;
        if (!dx && !dy) return;
        e.preventDefault();
        if (k === 'sv') { hsv[1] = clamp(hsv[1] + dx / 100, 0, 1); hsv[2] = clamp(hsv[2] + dy / 100, 0, 1); } else hsv[0] = clamp(hsv[0] + dx + dy, 0, 359.9);
        hex = toHex(fromHsv(hsv)); show(); live(); flush();
      });
      el.addEventListener('keyup', (e) => { if (/^Arrow/.test(e.key)) commit(); });
    });
    pop.addEventListener('input', (e) => {
      const k = e.target.dataset.k; if (!['hex', 'r', 'g', 'b'].includes(k)) return;
      const c = k === 'hex' ? okHex(e.target.value) : rgbIn();
      e.target.setAttribute('aria-invalid', String(!c));
      if (!c) return;
      setHex(c); show(e.target); live(); flush();
    });
    pop.addEventListener('change', (e) => { const k = e.target.dataset.k; if (['hex', 'r', 'g', 'b'].includes(k)) { e.target.removeAttribute('aria-invalid'); show(); commit(); } });
    pop.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); e.target.focus(); } });
    pop.addEventListener('click', (e) => {
      const k = e.target.closest('button') && e.target.closest('button').dataset.k;
      if (k === 'close') close(true);
      if (k === 'reset' && o) { const c = okHex(o.onReset ? o.onReset() : o.value); if (c) { setHex(c); show(); } }
    });
    document.addEventListener('pointerdown', (e) => {
      if (pop.hidden || drag || pop.contains(e.target)) return;
      const a = anchorEl(); if (a && a.contains(e.target)) return;   // 여는 단추는 자기 클릭에서 열고 닫는다
      close();
    }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { e.preventDefault(); e.stopPropagation(); close(true); } }, true);
    window.addEventListener('blur', () => setTimeout(() => { if (!pop.hidden && !drag && document.activeElement && document.activeElement.tagName === 'IFRAME') close(); }, 0));
    window.addEventListener('resize', place);
    window.addEventListener('scroll', (e) => { if (!pop.hidden && !pop.contains(e.target)) place(); }, true);
  }

  function from(k, e) {
    const r = $(`[data-k="${k}"]`).getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
    if (k === 'sv') { hsv[1] = x; hsv[2] = 1 - y; } else hsv[0] = Math.min(x * 360, 359.9);
    hex = toHex(fromHsv(hsv)); show();
  }
  function setHex(c) {
    const n = toHsv(toRgb(c));
    if (n[2] === 0) n[1] = hsv[1];   // 검정 · 회색이면 색상 · 채도 위치를 그대로 둔다
    if (n[1] === 0 || n[2] === 0) n[0] = hsv[0];
    hsv = n; hex = c;
  }
  function rgbIn() {
    const v = ['r', 'g', 'b'].map((k) => $(`[data-k="${k}"]`).value.trim());
    if (v.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return '';
    return toHex(v.map(Number));
  }
  function show(typing) {
    const [h, s, v] = hsv, rgb = toRgb(hex);
    pop.style.setProperty('--h', h.toFixed(1)); pop.style.setProperty('--c', hex);
    const sv = $('[data-k="sv"]'), hu = $('[data-k="hue"]');
    sv.firstElementChild.style.left = `${s * 100}%`; sv.firstElementChild.style.top = `${(1 - v) * 100}%`;
    hu.firstElementChild.style.left = `${(h / 360) * 100}%`;
    sv.setAttribute('aria-valuenow', String(Math.round(s * 100))); sv.setAttribute('aria-valuetext', `채도 ${Math.round(s * 100)}% · 밝기 ${Math.round(v * 100)}% · ${hex.toUpperCase()}`);
    hu.setAttribute('aria-valuenow', String(Math.round(h))); hu.setAttribute('aria-valuetext', `색상 ${Math.round(h)}도`);
    const fill = (k, val) => { const el = $(`[data-k="${k}"]`); if (el !== typing) { el.value = val; el.removeAttribute('aria-invalid'); } };
    fill('hex', hex.slice(1).toUpperCase()); fill('r', rgb[0]); fill('g', rgb[1]); fill('b', rgb[2]);
  }
  function live() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (o && o.onInput) o.onInput(hex); }); }
  function flush() { if (raf) { cancelAnimationFrame(raf); raf = 0; if (o && o.onInput) o.onInput(hex); } }
  function commit() { if (o && o.onChange && o.last !== hex) { o.last = hex; o.onChange(hex); } }

  function place() {
    if (!pop || pop.hidden) return;
    const a = anchorEl(); if (!a || !a.isConnected) return;
    const r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 8 && r.top - h - 8 >= 8) top = r.top - h - 8;
    pop.style.top = `${clamp(top, 8, Math.max(8, innerHeight - h - 8))}px`;
    const left = r.left + w > innerWidth - 8 ? r.right - w : r.left;   // 오른쪽 끝 단추는 오른쪽 끝을 맞춘다
    pop.style.left = `${clamp(left, 8, Math.max(8, innerWidth - w - 8))}px`;
  }
  const expand = (v) => { const a = anchorEl(); if (a) a.setAttribute('aria-expanded', String(v)); };

  function open(opt) {
    if (!pop) build();
    if (o && o.key !== opt.key) close();
    o = { ...opt, last: okHex(opt.value) };
    $('[data-k="title"]').textContent = o.title || '컬러 피커';
    pop.setAttribute('aria-label', o.title || '컬러 피커');
    const rs = $('[data-k="reset"]'); rs.textContent = o.resetLabel || '기본 색 복원'; rs.hidden = !o.onReset;
    setHex(okHex(o.value) || '#256ef4'); show();
    pop.hidden = false; place(); expand(true);
    $('[data-k="sv"]').focus({ preventScroll: true });
  }
  function close(refocus) {
    if (!pop || pop.hidden) return;
    drag = null; flush(); commit();
    const cb = o && o.onClose, a = anchorEl();
    pop.hidden = true; expand(false); o = null;
    if (refocus && a) a.focus({ preventScroll: true });
    if (cb) cb();
  }
  function sync(key, c) {
    c = okHex(c); if (!c || !pop || pop.hidden || !o || o.key !== key || drag || c === hex) return;
    setHex(c); o.last = c; show(document.activeElement && pop.contains(document.activeElement) ? document.activeElement : null);
  }
  window.DPPicker = { open, close, sync, isOpen: (key) => !!(pop && !pop.hidden && o && (!key || o.key === key)), dragging: () => !!drag, okHex };
})();
