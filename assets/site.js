
(() => {
  const P = new URLSearchParams(location.search);
  const st = { d: 'a', t: 'white' };
  try { st.d = localStorage.getItem('dp-exp-d') === 'b' ? 'b' : 'a'; st.t = localStorage.getItem('dp-exp-t') === 'black' ? 'black' : 'white'; } catch (e) {  }
  if (['a', 'b'].includes(P.get('d'))) st.d = P.get('d');
  if (['white', 'black'].includes(P.get('t'))) st.t = P.get('t');
  if (window.ICON_SPRITE_A) document.body.insertAdjacentHTML('afterbegin', window.ICON_SPRITE_A.replace(/id="i-/g, 'id="a-') + window.ICON_SPRITE_B.replace(/id="i-/g, 'id="b-'));
  const ic = (d, n) => `<svg class="ic" aria-hidden="true"><use href="#${d}-${n}"/></svg>`;
  const ls = (k) => { try { return localStorage.getItem(`dp-exp-${k}`) || ''; } catch (e) { return ''; } };
  const q = (u) => { const th = ls('th'), pr = ls('pr').replace('#', ''), cx = ls('cx'); return `${u}${u.includes('?') ? '&' : '?'}d=${st.d}&t=${st.t}${th ? `&th=${th}` : ''}${pr ? `&pr=${pr}` : ''}${cx ? '&cx=1' : ''}`; };
  const subs = [];
  function apply(reload) {
    document.querySelectorAll('[data-k][data-v]').forEach((b) => b.setAttribute('aria-pressed', st[b.dataset.k] === b.dataset.v));
    document.querySelectorAll('a[data-href]').forEach((a) => { a.href = q(a.dataset.href); });
    document.querySelectorAll('[data-cur]').forEach((el) => { const k = el.dataset.cur; if (k !== 't') el.dataset.d = st.d; if (k !== 'd') el.dataset.t = st.t; });
    if (reload) document.querySelectorAll('iframe[data-src]').forEach((f) => { f.src = q(f.dataset.src); });
    subs.forEach((fn) => fn(st));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k][data-v]'); if (!b || st[b.dataset.k] === b.dataset.v) return;
    st[b.dataset.k] = b.dataset.v;
    try { localStorage.setItem(`dp-exp-${b.dataset.k}`, b.dataset.v); if (b.dataset.k === 't') localStorage.removeItem('dp-exp-th'); } catch (er) {  }   // White/Black 을 고르면 DevPack 테마(dp-theme.js)는 풀린다
    apply(true);
  });
  window.DPSite = { st, ic, on: (fn) => { subs.push(fn); fn(st); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply(true)); else apply(true);
})();
