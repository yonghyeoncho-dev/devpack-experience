
(() => {
  const P = new URLSearchParams(location.search);
  if (!P.has('bs')) return;
  const root = document.documentElement;
  root.classList.add('dpb-on');

  
  try {
    const ls = window.localStorage, set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (this === ls && /^dp-/.test(k)) return undefined; return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (this === ls && /^dp-/.test(k)) return undefined; return del.call(this, k); };
  } catch (e) {  }

  const CSS = `
.dpb-name { display: inline-block; max-width: 13em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; }
.dpb-sr { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.dpb-mk { background: #fff !important; padding: 2px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08); display: flex !important; align-items: center; justify-content: center; }
.dpb-mk img { display: block; min-width: 0; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
.dpb-bl { flex: none; width: 0; visibility: hidden; white-space: nowrap; }
.dpb-mk.dk { background: #1e2124 !important; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .14); }
.dpb-wm { display: inline-flex; align-items: center; height: 1.75em; flex: none; }
.dpb-wm img { height: 100%; width: auto; max-width: 168px; object-fit: contain; display: block; }
.dpb-chip { padding: 3px 8px; border-radius: 4px; background: #fff; }
.dpb-chip.dk { background: #1e2124; }
[data-d="b"] .dpb-chip { border-radius: 8px; }
.login-brand .dpb-wm { height: 44px; }
.login-brand .dpb-wm img { max-width: 220px; }
.dpb-bgl { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.dpb-bgl i { position: absolute; inset: -32px; background-size: cover; background-position: center; filter: blur(24px) saturate(1.05); opacity: .85; }
.dpb-bgl img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.dpb-bgl.cover img { object-fit: cover; }
.dpb-banner { position: relative; flex: none; height: clamp(132px, 26vh, 220px); overflow: hidden; background: var(--surface-2, #f2f3f5); }
html[data-dp-proposal-header] :is(.hd, .side-hd),
html[data-dp-proposal-header] .app:not(.scr-login) .sb { background: var(--shell); color: var(--shell-fg); }
html[data-dp-proposal-header] :is(.hd, .side-hd) :is(.logo, .logo-txt, .logo small, .hd-back, .b-back .ic, .hd-user, .ibtn:not(.fav-on)) { color: var(--shell-fg); }
html[data-dp-proposal-header] .hd .ibtn:active { background: var(--shell-press); }
html[data-dp-proposal-header] .hd .ibtn.fav-on { background: #22262c; color: #ffcc4d; border-radius: 50%; }
html[data-dp-proposal-header] :is(.hd,.side-hd,.tp,.sh) :focus-visible { outline-color: var(--shell-fg, var(--top-tx)); }
html[data-dp-proposal-header] :is(.tp-nav, .gnb) button.on::after { background: var(--top-sel); }
[data-d="a"] .dpb-banner { margin: -48px -20px 4px; }
[data-d="b"] .dpb-banner { margin: -40px 16px 4px; border-radius: 16px; }
html[data-dpb-login="compact"] .dpb-banner { height:88px; margin:0 0 6px; }
@media (min-width: 720px) { [data-d="a"] .dpb-banner { margin: 0 0 4px; border-radius: 4px; } [data-d="b"] .dpb-banner { margin: 0 0 4px; } }
`;
  const st = document.createElement('style'); st.id = 'dpb-css'; st.textContent = CSS;
  (document.head || root).appendChild(st);

  let B = null, logoRevision = 0, bgRevision = 0;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lumOf = (c) => { const m = String(c).match(/[\d.]+/g); if (!m || (m.length > 3 && +m[3] === 0)) return null; const [r, g, b] = m.map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const bgLum = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const l = lumOf(getComputedStyle(e).backgroundColor); if (l !== null) return l; } return 1; };

  
  function logo(el) {
    if (!el.dataset.dpbOrig) el.dataset.dpbOrig = el.innerHTML;
    if (!el.dataset.dpbAria && el.hasAttribute('aria-label')) el.dataset.dpbAria = el.getAttribute('aria-label');
    const key = B ? [B.name, logoRevision, B.ar, B.lum, root.dataset.d, root.dataset.t].join('|') : '';
    if ((el.dataset.dpbKey || '') === key) return;
    el.dataset.dpbKey = key;
    if (el.dataset.dpbAria) el.setAttribute('aria-label', B && B.name ? el.dataset.dpbAria.replace('DevPack', B.name) : el.dataset.dpbAria);
    const t = document.createElement('div'); t.innerHTML = el.dataset.dpbOrig;
    if (B) {
      const name = B.name || 'DevPack', wide = !!B.logo && B.ar >= 1.8;
      const mark = t.querySelector('.mk, .logo-mark'), box = t.querySelector('.logo-txt') || t;
      const tn = [...box.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
      if (tn) { const s = document.createElement('span'); s.className = wide ? 'dpb-sr' : 'dpb-name'; s.textContent = name; s.title = name; const sp = /\s$/.test(tn.textContent) ? ' ' : ''; tn.replaceWith(s, ...(sp ? [document.createTextNode(sp)] : [])); }
      if (mark) {
        if (wide) {
          const hl = bgLum(el), chip = B.lum !== undefined && Math.abs(hl - B.lum) < 0.35;
          const w = document.createElement('span'); w.className = `dpb-wm${chip ? ' dpb-chip' + (hl > 0.5 ? ' dk' : '') : ''}`; w.innerHTML = `<img src="${B.logo}" alt="">`;
          mark.replaceWith(w);
        } else if (B.logo) { mark.classList.add('dpb-mk'); if (B.lum > 0.65) mark.classList.add('dk'); mark.innerHTML = `<span class="dpb-bl" aria-hidden="true">${esc([...name.trim()][0] || 'D')}</span><img src="${B.logo}" alt="">`; }   // 2026-12-10: 칸(flex) 안에서 비율대로 줄임 · 보이지 않는 첫 글자로 원래 기준선 유지(로그인 머리 높이 그대로)   // 밝은 로고(흰색 계열)는 어두운 바탕 칸에 else mark.textContent = [...name.trim()][0] || 'D';
      }
    }
    el.innerHTML = t.innerHTML;
  }

  
  function bgLayer(host) {
    const key = B && B.bg ? `${bgRevision}|${B.fit}` : '';
    if ((host.dataset.dpbKey || '') === key) return;
    host.dataset.dpbKey = key;
    const old = host.querySelector(':scope > .dpb-bgl'); if (old) old.remove();
    host.classList.toggle('dpb-has-bg', !!key);
    if (!key) return;
    const l = document.createElement('div'); l.className = `dpb-bgl${B.fit === 'cover' ? ' cover' : ''}`; l.setAttribute('aria-hidden', 'true');
    l.innerHTML = `<i style="background-image:url('${B.bg}')"></i><img src="${B.bg}" alt="">`;
    host.prepend(l);
  }
  function loginBanner(login) {
    let ban = login.querySelector(':scope > .dpb-banner');
    if (!(B && B.bg)) { if (ban) ban.remove(); return; }
    if (!ban) { ban = document.createElement('div'); ban.className = 'dpb-banner'; ban.setAttribute('data-dpb-bg', ''); login.prepend(ban); }
    bgLayer(ban);
  }

  let busy = false, queued = false;
  function apply() {
    queued = false; if (busy) return; busy = true;
    try {
      document.querySelectorAll('.logo').forEach(logo);
      document.querySelectorAll('.login').forEach(loginBanner);
      document.querySelectorAll('[data-dpb-bg]').forEach(bgLayer);
      if (B && B.name) { if (!root.dataset.dpbTitle) root.dataset.dpbTitle = document.title; document.title = root.dataset.dpbTitle.replace(/DevPack/g, () => B.name); } else if (root.dataset.dpbTitle) document.title = root.dataset.dpbTitle;
    } finally { busy = false; }
  }
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  new MutationObserver(later).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-d', 'data-t'] });

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent) return;
    const m = e.data; if (!m || m.dp !== 'brand') return;
    const b = m.b || {};
    if ((B?.logo || '') !== (b.logo || '')) logoRevision++;
    if ((B?.bg || '') !== (b.bg || '')) bgRevision++;
    root.dataset.dpbLogin=b.login==='compact'?'compact':'feature';
    B = b.name || b.logo || b.bg ? { name: String(b.name || '').slice(0, 30), logo: b.logo || '', ar: +b.ar || 1, lum: b.lum === undefined ? undefined : +b.lum, bg: b.bg || '', fit: b.fit === 'cover' ? 'cover' : 'contain' } : null;
    apply();
    try { e.source.postMessage({ dp: 'brandOk', n: m.n }, e.origin); } catch (er) {  }
  });
  const ready = () => { apply(); try { if (window.parent !== window) window.parent.postMessage({ dp: 'brandReady', href: location.pathname + location.search }, location.origin); } catch (e) {  } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  window.DPBrand = { get: () => B };
})();
