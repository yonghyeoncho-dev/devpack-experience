
(() => {
  const M = [['exp', 'Experience', 'index.html'], ['ds', 'Design System', 'design-system.html'], ['lab', 'Template Lab', 'template-lab.html'], ['about', 'About', 'about.html']];
  const CH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let cur = 'exp', menu = null, btn = null;
  const q = () => {
    const r = document.documentElement, T = window.DPTheme;
    return `d=${r.dataset.d === 'b' ? 'b' : 'a'}${['white', 'black'].includes(r.dataset.t) ? `&t=${r.dataset.t}` : ''}${T && T.q ? T.q() : ''}`;
  };
  const href = (k, u) => (k === 'exp' || k === 'lab' ? `${u}?${q()}` : u);
  function button(c, lg) {
    cur = c || cur; const n = M.find((m) => m[0] === cur);
    return `<button type="button" class="gnb-btn${lg ? ' lg' : ''}" data-gnb aria-haspopup="true" aria-expanded="false" aria-controls="dpGnb" title="DevPack Experience 메뉴"><i class="gnb-mk" aria-hidden="true">D</i><span class="gnb-cur">${n[1]}</span>${CH}<span class="gnb-sr">메뉴 열기</span></button>`;
  }
  function close(focus) {
    if (!menu || menu.hidden) return;
    menu.hidden = true; if (btn) { btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); }
  }
  function open(b) {
    btn = b;
    if (!menu) { menu = document.createElement('nav'); menu.id = 'dpGnb'; menu.className = 'gnb-m'; menu.setAttribute('aria-label', 'DevPack Experience 메뉴'); menu.hidden = true; document.body.appendChild(menu); }
    menu.innerHTML = `<small>DevPack Experience</small>${M.map(([k, n, u]) => `<a href="${href(k, u)}"${k === cur ? ' aria-current="page"' : ''}><span>${n}</span>${k === cur ? '<em>현재</em>' : ''}</a>`).join('')}`;
    const r = b.getBoundingClientRect();
    menu.style.top = `${Math.round(r.bottom + 4)}px`; menu.style.left = `${Math.max(8, Math.round(r.left))}px`;
    menu.hidden = false; b.setAttribute('aria-expanded', 'true');
    const a = menu.querySelector('a[aria-current]') || menu.querySelector('a'); if (a) a.focus();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-gnb]');
    if (b) { e.preventDefault(); if (menu && !menu.hidden && btn === b) close(); else open(b); return; }
    if (menu && !menu.hidden && !menu.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (!menu || menu.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const as = [...menu.querySelectorAll('a')], i = as.indexOf(document.activeElement);
      e.preventDefault(); as[(i + (e.key === 'ArrowDown' ? 1 : as.length - 1)) % as.length].focus();
    }
  }, true);
  window.addEventListener('resize', () => close());
  window.addEventListener('scroll', () => close(), true);
  function fill() { document.querySelectorAll('[data-gnb-slot]').forEach((s) => { s.outerHTML = button(s.dataset.gnbSlot, s.hasAttribute('data-lg')); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  window.DPGnb = { button, close, M };
})();
