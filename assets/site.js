
(() => {
  const P = new URLSearchParams(location.search);
  const ls = (k) => { try { return localStorage.getItem(`dp-exp-${k}`) || ''; } catch (e) { return ''; } };
  const st = { d: ls('d') === 'b' ? 'b' : 'a', t: ls('t') === 'black' ? 'black' : 'white', th: '' };
  if (['a', 'b'].includes(P.get('d'))) st.d = P.get('d');
  if (window.ICON_SPRITE_A) document.body.insertAdjacentHTML('afterbegin', window.ICON_SPRITE_A.replace(/id="i-/g, 'id="a-') + window.ICON_SPRITE_B.replace(/id="i-/g, 'id="b-'));
  const ic = (d, n) => `<svg class="ic" aria-hidden="true"><use href="#${d}-${n}"/></svg>`;
  const T = () => window.DPTheme;
  const sync = () => { const t = T(); if (t) { st.th = t.st.th; st.t = t.THEMES[st.th].t; } else st.th = ls('th') || (st.t === 'black' ? 'dark' : 'white'); };
  const q = (u) => { const t = T(), pr = t ? t.st.pr : ls('pr'); return `${u}${u.includes('?') ? '&' : '?'}d=${st.d}&t=${st.t}&th=${st.th}${pr ? `&pr=${pr.replace('#', '')}` : ''}`; };
  const subs = [];

  function apply(reload) {
    sync();
    document.querySelectorAll('[data-k][data-v]').forEach((b) => b.setAttribute('aria-pressed', st[b.dataset.k] === b.dataset.v));
    document.querySelectorAll('a[data-href]').forEach((a) => { a.href = q(a.dataset.href); });
    document.querySelectorAll('[data-cur]').forEach((el) => { const k = el.dataset.cur; if (k !== 't') el.dataset.d = st.d; if (k !== 'd') el.dataset.t = st.t; });
    if (reload) document.querySelectorAll('iframe[data-src]').forEach((f) => { f.src = q(f.dataset.src); });
    subs.forEach((fn) => fn(st));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k][data-v]'); if (!b || st[b.dataset.k] === b.dataset.v) return;
    const k = b.dataset.k, v = b.dataset.v;
    if (k === 'd') { st.d = v; try { localStorage.setItem('dp-exp-d', v); } catch (er) {  } apply(true); return; }
  });
  window.DPSite = { st, ic, apply, on: (fn) => { subs.push(fn); fn(st); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply(true)); else apply(true);
})();
