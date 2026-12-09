
(() => {
  const M = [['exp', 'Experience', 'index.html'], ['ds', 'Design System', 'design-system.html'], ['about', 'About', 'about.html'], ['lab', 'Template Lab', 'template-lab.html']];
  const flask = '<svg class="gnb-fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6.4l-5.3 9A1.7 1.7 0 0 0 6.2 21h11.6a1.7 1.7 0 0 0 1.5-2.6L14 9.4V3M7.3 15.5h9.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrow = '<svg class="gnb-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M10 8h6v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DS = [
    { k: 'overview', n: 'Overview', u: 'design-system.html', d: '토큰 · 스타일 A/B 개요', ready: true },
    { k: 'components', n: 'Components', u: 'design-system.html#comp', d: '여섯 제품 공통 컴포넌트', ready: true },
    { k: 'themes', n: 'Themes', u: 'design-system.html#theme', d: '테마 7종 · 토큰 · 대비', ready: true },
    { k: 'login', n: 'Login Design', u: '', d: '실제 로그인 디자인 갤러리 · 유형별 체험 (공개 권한이 확인된 원본 확보 후)', ready: false },
    { k: 'layout', n: 'Layout & Patterns', u: '', d: '화면 배치 · 업무 패턴', ready: false },
  ];
  const dsReady = () => DS.filter((x) => x.ready && x.u);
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
    const item = ([k, n, u]) => `<a href="${href(k, u)}"${k === cur ? ' aria-current="page"' : ''}${k === 'lab' ? ' class="lab"' : ''}>${k === 'lab' ? flask : ''}<span>${n}</span>${k === cur ? '<em>현재</em>' : k === 'lab' ? arrow : ''}</a>`;
    const sub = dsReady().filter((x) => x.k !== 'overview').map((x) => `<a class="sub" href="${x.u}"><span class="sub">${x.n}</span></a>`).join('');
    menu.innerHTML = `<small>DevPack Experience</small>${M.filter((m) => m[0] !== 'lab').map((m) => item(m) + (m[0] === 'ds' ? sub : '')).join('')}<hr>${item(M[3])}<p>독립 연구 공간 · 업무 템플릿 R&amp;D</p>`;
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
  function fill() { document.querySelectorAll('[data-gnb-slot]').forEach((s) => { s.outerHTML = button(s.dataset.gnbSlot, s.hasAttribute('data-lg')); }); siteDs(); }

  
  let dd = null, ddb = null;
  function siteDs() {
    const a = document.querySelector('.hd .gnav a[href="design-system.html"]'); if (!a) return;
    const here = a.getAttribute('aria-current') === 'page';
    a.outerHTML = `<button type="button" class="gnav-ddb${here ? ' cur' : ''}" aria-haspopup="true" aria-expanded="false" aria-controls="gnavDs">Design System${here ? '<span class="gnb-sr"> (현재 메뉴)</span>' : ''}${CH}</button>`;
    ddb = document.querySelector('.hd .gnav-ddb');
    dd = document.createElement('nav'); dd.id = 'gnavDs'; dd.className = 'gnav-ddm'; dd.setAttribute('aria-label', 'Design System'); dd.hidden = true;
    const curU = here ? `design-system.html${location.hash && dsReady().some((x) => x.u.endsWith(location.hash)) ? location.hash : ''}` : '';
    dd.innerHTML = dsReady().map((x) => `<a href="${x.u}"${x.u === curU ? ' aria-current="page"' : ''}><b>${x.n}</b><small>${x.d}</small></a>`).join('');
    document.body.appendChild(dd);
    ddb.addEventListener('click', () => (dd.hidden ? ddOpen(false) : ddClose(false)));
    ddb.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); ddOpen(true); } });
    dd.addEventListener('click', (e) => { if (e.target.closest('a')) ddClose(false); });
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget) && e.relatedTarget !== ddb) ddClose(false); });
    dd.addEventListener('keydown', (e) => {
      const as = [...dd.querySelectorAll('a')], i = as.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); ddClose(true); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); as[(i + (e.key === 'ArrowDown' ? 1 : as.length - 1)) % as.length].focus(); }
    });
    document.addEventListener('click', (e) => { if (!dd.hidden && !dd.contains(e.target) && !ddb.contains(e.target)) ddClose(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dd.hidden) ddClose(true); });
    window.addEventListener('resize', () => ddClose(false)); window.addEventListener('scroll', () => ddClose(false), { passive: true });
  }
  function ddOpen(focus) {
    const r = ddb.getBoundingClientRect();
    dd.style.top = `${Math.round(r.bottom + 6)}px`; dd.style.left = `${Math.round(Math.max(8, Math.min(r.left, innerWidth - 268)))}px`;
    dd.hidden = false; ddb.setAttribute('aria-expanded', 'true');
    if (focus) (dd.querySelector('a[aria-current]') || dd.querySelector('a')).focus();
  }
  function ddClose(focus) { if (!dd || dd.hidden) return; dd.hidden = true; ddb.setAttribute('aria-expanded', 'false'); if (focus) ddb.focus(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  window.DPGnb = { button, close, M, flask, arrow, DS };
})();
