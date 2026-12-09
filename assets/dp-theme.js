
(() => {
  const root = document.documentElement, P = new URLSearchParams(location.search);
  const MAP = (document.currentScript && document.currentScript.dataset.map) || 'pc';
  const X = window.DP_THEME_SPEC || { SPEC: {}, ORDER: [], NAME: {}, PRESETS: [] };
  const SPEC = X.SPEC, ORDER = X.ORDER, NAME = X.NAME;
  const PRESETS = [['#256ef4', '쇼케이스 A 기본 (KRDS 기반)'], ['#0071e3', '쇼케이스 B 기본']].concat(X.PRESETS.filter(([c]) => !['#256ef4', '#0071e3'].includes(c)));

  
  const rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const alpha = (h, a) => `rgba(${rgb(h).join(', ')}, ${a})`;
  const onOf = (c) => (cr(c, '#ffffff') >= 4.5 ? '#ffffff' : cr(c, '#111111') > cr(c, '#ffffff') ? '#111111' : '#ffffff');
  const safe = (c, bg) => { const to = lum(bg) > 0.4 ? '#000000' : '#ffffff'; let x = c, n = 0; while (cr(x, bg) < 4.5 && n++ < 50) x = mix(c, to, n * 0.02); return cr(x, bg) < 4.5 ? to : x; };
  const okHex = (v) => { v = String(v || '').trim().replace(/^#/, ''); return /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : ''; };

  
  const load = (k) => { try { return localStorage.getItem(`dp-exp-${k}`); } catch (e) { return null; } };
  const save = (k, v) => { try { if (v) localStorage.setItem(`dp-exp-${k}`, v); else localStorage.removeItem(`dp-exp-${k}`); } catch (e) {  } };
  
  const RULE = '적용 순서: 주소의 th → 주소에 t만 있으면 쇼케이스 테마 → 저장 값 → 기본(쇼케이스 White). 주요 색 · 가독성 보정은 주소 → 저장 값.';
  const preview = (P.get('sc') === '0' && !P.has('emb')) || P.has('still'), emb = P.has('emb');
  const mem = (k) => (P.has(k) ? P.get(k) : preview ? '' : load(k));
  const thIn = P.has('th') ? P.get('th') : P.has('t') && !emb ? '' : preview ? '' : load('th');
  const st = { th: ORDER.includes(thIn) ? thIn : '', pr: okHex(mem('pr')), cx: mem('cx') === '1' };
  if (!preview && !emb) {
    if (P.has('th') || P.has('t')) save('th', st.th);
    if (P.has('pr')) save('pr', st.pr);
    if (P.has('cx')) save('cx', st.cx ? '1' : '');
  }
  const shell = () => window.DPShell;

  
  const darken = (bg, fg) => { let x = bg, n = 0; while (cr(fg, x) < 4.5 && n++ < 30) x = mix(x, '#000000', 0.05); return x; };
  function fixes(s) {
    if (!s) return [];
    const f = [];
    if (cr(s.menuOn, s.top) < 4.5) f.push({ k: 'menuOn', n: '선택 메뉴 글자', from: s.menuOn, to: safe(s.menuOn, s.top), c0: cr(s.menuOn, s.top) });
    if (cr('#ffffff', s.pri) < 4.5) f.push({ k: 'pri', n: '조회 버튼', from: s.pri, to: darken(s.pri, '#ffffff'), c0: cr('#ffffff', s.pri) });
    const ct = s.crudTx || '#ffffff';
    if (cr(ct, s.crud) < 4.5) f.push({ k: 'crud', n: '신규 · 삭제 · 저장', from: s.crud, to: darken(s.crud, ct), c0: cr(ct, s.crud) });
    f.forEach((x) => { x.c1 = x.k === 'menuOn' ? cr(x.to, s.top) : x.k === 'pri' ? cr('#ffffff', x.to) : cr(ct, x.to); });
    return f;
  }
  const specNow = () => { const s = SPEC[st.th]; if (!s || !st.cx) return s; const c = { ...s }; fixes(s).forEach((x) => { c[x.k] = x.to; if (x.k === 'pri') c.priH = mix(x.to, '#000000', 0.12); }); return c; };

  
  let setKeys = [];
  function vars() {
    const v = {}, s = specNow(), dark = s ? s.t === 'black' : root.dataset.t === 'black';
    if (MAP === 'pc') {
      if (s) {
        const lightTop = lum(s.top) > 0.4;
        Object.assign(v, {
          '--top': s.top, '--top-tx': s.menu, '--top-tx2': alpha(s.menu, 0.72), '--top-ln': alpha(s.menu, 0.16), '--top-fill': alpha(s.menu, lightTop ? 0.05 : 0.1), '--top-fill2': alpha(s.menu, lightTop ? 0.09 : 0.16),
          '--top-on': s.menu, '--top-on-tx': s.top, '--top-dot': s.menuOn, '--top-sel': s.menuOn, '--top-line': s.line || 'transparent',
          '--rail': s.rail, '--rail-on': s.railOn, '--frame': s.frame, '--tree-on': s.treeOn, '--tree-on-tx': s.treeOnTx, '--tab-tx': s.tabTx, '--tab-bar': s.tabBar || s.pri,
          '--srch': s.srch, '--srch-ln': s.srchLn, '--crud': s.crud, '--crud-ln': s.crudLn || s.crud, '--crud-tx': s.crudTx || '#ffffff',
          '--gh': s.gh, '--gh-tx': s.ghTx, '--gh-ln': s.ghLn, '--gtop': s.gtop, '--gd-side': s.side, '--sel': s.sel,
          '--lnin': s.inLn, '--focus': s.focus, '--btn-bg': s.btn, '--btn-ln': s.btnLn, '--btn-tx': s.btnTx || (dark ? '#ffffff' : '#1d1d1d'), '--btn-hov': s.btnHov, '--pop-ln': s.pop,
          '--brb': s.pri, '--brb-h': s.priH, '--on-br': '#ffffff', '--br-s': s.treeOn, '--br-s2': alpha(s.pri, 0.2), '--ch1': s.pri,
        });
        if (s.dark) Object.assign(v, { '--bg': s.frame, '--sf': s.dark.sf, '--sf2': s.dark.sf2, '--tx': s.dark.tx, '--tx2': s.dark.tx2, '--ln2': s.dark.ln2 });
        else Object.assign(v, { '--bg': s.wf, '--sf': '#ffffff', '--tx': '#1d1d1d', '--tx2': '#555555' });
      }
      const sf = v['--sf'] || getComputedStyle(root).getPropertyValue('--sf').trim() || (dark ? '#1b1c1e' : '#ffffff');
      if (s) v['--br'] = safe(s.pri, sf);
      if (st.pr) {
        const p = st.pr, on = mix(p, sf, dark ? 0.8 : 0.9);
        Object.assign(v, { '--brb': p, '--brb-h': mix(p, '#000000', 0.16), '--on-br': onOf(p), '--br': safe(p, sf), '--br-s': on, '--br-s2': alpha(p, 0.2),
          '--sel': on, '--tree-on': on, '--tree-on-tx': safe(p, on), '--focus': safe(p, sf), '--ch1': p, '--pop-ln': p, '--tab-bar': p, '--top-dot': p });
      }
    } else if (MAP === 'app') {
      if (s) {
        Object.assign(v, { '--shell': s.top, '--shell-fg': s.menu, '--shell-sub': alpha(s.menu, 0.72), '--shell-accent': s.menuOn, '--shell-press': mix(s.top, s.menu, 0.12),
          '--primary': s.pri, '--primary-press': s.priH, '--on-primary': '#ffffff', '--primary-50': s.treeOn, '--c1': s.pri, '--cond-bg': s.srch, '--line-input': s.inLn });
        if (s.dark) Object.assign(v, { '--bg': s.frame, '--surface': s.dark.sf, '--surface-2': s.dark.sf2, '--text': s.dark.tx, '--text-2': s.dark.tx2, '--sb-bg': s.dark.sf, '--dot-ring': s.dark.sf });
        else Object.assign(v, { '--hero-bg': s.pri });
      }
      const sf = v['--surface'] || getComputedStyle(root).getPropertyValue('--surface').trim() || (dark ? '#1b1c1e' : '#ffffff');
      if (s) Object.assign(v, { '--primary-text': safe(s.pri, sf), '--focus': safe(s.focus, sf) });
      if (st.pr) {
        const p = st.pr;
        Object.assign(v, { '--primary': p, '--primary-press': mix(p, '#000000', 0.16), '--on-primary': onOf(p), '--primary-text': safe(p, sf), '--primary-50': mix(p, sf, dark ? 0.8 : 0.9),
          '--focus': safe(p, sf), '--c1': p });
        if (!dark) v['--hero-bg'] = p;
      }
    }
    return v;
  }
  function paint() {
    if (MAP === 'host') return;
    if (st.th) { root.dataset.th = st.th; root.dataset.t = SPEC[st.th].t; if (shell()) shell().st.t = SPEC[st.th].t; } else delete root.dataset.th;
    setKeys.forEach((k) => root.style.removeProperty(k));
    const v = vars(); setKeys = Object.keys(v);
    setKeys.forEach((k) => root.style.setProperty(k, v[k]));
  }

  
  const subs = [];
  function set(patch, o = {}) {
    if ('th' in patch) st.th = ORDER.includes(patch.th) ? patch.th : '';
    if ('pr' in patch) st.pr = okHex(patch.pr);
    if ('cx' in patch) st.cx = !!patch.cx;
    paint();
    if (o.save !== false) { save('th', st.th); save('pr', st.pr); save('cx', st.cx ? '1' : ''); }
    if (o.post !== false) document.querySelectorAll('iframe').forEach((f) => { try { f.contentWindow.postMessage({ dp: 'th', th: st.th, pr: st.pr, cx: st.cx }, '*'); } catch (e) {  } });
    subs.forEach((fn) => fn(st));
    repaint();
  }
  function onShell(k) { if (k === 't' && st.th) { st.th = ''; save('th', ''); } paint(); subs.forEach((fn) => fn(st)); repaint(); }
  window.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.dp) return;
    if (m.dp === 'th') set({ th: m.th, pr: m.pr, cx: m.cx }, { save: false });
    if (m.dp === 'thUp' && MAP === 'host') { st.th = ''; save('th', ''); subs.forEach((fn) => fn(st)); repaint(); }   // 앱 안에서 White/Black 을 직접 바꿈
  });
  const q = () => `${st.th ? `&th=${st.th}` : ''}${st.pr ? `&pr=${st.pr.slice(1)}` : ''}${st.cx ? '&cx=1' : ''}`;
  let ctx = {
    d: () => (shell() ? shell().st.d : root.dataset.d), t: () => (shell() ? shell().st.t : root.dataset.t),
    setD: (v) => shell() && shell().choose('d', v), setT: (v) => shell() && shell().choose('t', v, true), prod: '',
  };
  const mounts = [];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pv = (s) => `<span class="dpc-pv" aria-hidden="true" style="--p-top:${s.top};--p-menu:${s.menu};--p-on:${s.menuOn};--p-line:${s.line || s.top};--p-rail:${s.rail};--p-railon:${s.railOn};--p-frame:${s.frame};--p-body:${s.dark ? s.dark.sf : '#ffffff'};--p-srch:${s.srch};--p-srchln:${s.srchLn};--p-gh:${s.gh};--p-gtop:${s.gtop};--p-sel:${s.sel};--p-pri:${s.pri};--p-crud:${s.crud};--p-crudln:${s.crudLn || s.crud}">
      <i class="t"><i></i><i></i><i class="on"></i></i><i class="r"><i></i></i><i class="b"><i class="s"></i><i class="bt"><i></i><i></i><i class="p"></i></i><i class="g"></i><i class="sl"></i></i></span>`;
  const basePv = (t) => `<span class="dpc-pv base ${t}" aria-hidden="true"><i class="t"><i></i><i></i><i class="on"></i></i><i class="r"><i></i></i><i class="b"><i class="s"></i><i class="bt"><i></i><i></i><i class="p"></i></i><i class="g"></i><i class="sl"></i></i></span>`;
  const SCOPE = [['mdi', 'PC MDI · SDI', '계승'], ['pda', 'PDA', '산업용 확장'], ['mobile', 'Mobile · Tablet', '확장'], ['kiosk', 'Kiosk', '매장 브랜드 색 유지 · 적용 안 함']];
  function html() {
    const d = ctx.d(), t = ctx.t(), s = SPEC[st.th];
    const sN = specNow(), priNow = st.pr || (sN ? sN.pri : (getComputedStyle(root).getPropertyValue(MAP === 'app' ? '--primary' : '--brb').trim() || '#256ef4'));
    const on = onOf(priNow), c1 = cr(priNow, st.pr ? on : '#ffffff');
    const note = st.pr ? `버튼 글자 ${on === '#ffffff' ? '흰색' : '검정'} 자동 · 대비 ${c1.toFixed(1)}:1`
      : s ? `${st.cx && sN.pri !== s.pri ? '가독성 보정 값' : '데모 값 그대로'} · 흰 글자 대비 ${c1.toFixed(1)}:1${c1 < 4.5 ? ' (4.5:1 미달)' : ''}` : '쇼케이스 기본 주요 색';
    const fx = fixes(SPEC[st.th]);
    const p0 = typeof ctx.prod === 'function' ? ctx.prod() : ctx.prod, prod = p0 === 'sdi' ? 'mdi' : p0 === 'tablet' ? 'mobile' : p0;
    return `<div class="dpc-h"><b>디자인 설정</b><button type="button" class="dpc-x" data-dpc-a="close" aria-label="디자인 설정 접기" title="접기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <div class="dpc-b">
      <section><h4>스타일</h4><div class="dpc-st" role="group" aria-label="디자인 스타일">
        ${[['a', 'A · KRDS Angular', '각진 모서리 · 1px 선'], ['b', 'B · Apple Rounded', '둥근 모서리 · 면 + 여백']].map(([k, n, x]) => `<button type="button" data-dpc-a="d" data-v="${k}" aria-pressed="${d === k}"><i class="dpc-sh ${k}" aria-hidden="true"></i><b>${n}</b><small>${x}</small></button>`).join('')}
      </div></section>
      <section><h4>테마</h4>
        <p class="dpc-sub"><span class="dpc-tag sc">쇼케이스</span>기본 테마 · 신규 설계</p>
        <div class="dpc-th two" role="group" aria-label="쇼케이스 기본 테마">${[['white', 'White'], ['black', 'Black']].map(([k, n]) => `<button type="button" data-dpc-a="t" data-v="${k}" aria-pressed="${!st.th && t === k}" aria-label="쇼케이스 ${n}">${basePv(k)}<b>${n}</b><small>쇼케이스 기본</small></button>`).join('')}</div>
        ${ORDER.length ? `<p class="dpc-sub"><span class="dpc-tag dv">DevPack</span>기존 테마 7종 · 데모 계승</p>
        <div class="dpc-th" role="group" aria-label="DevPack 테마">${ORDER.map((k) => `<button type="button" class="dv" data-dpc-a="th" data-v="${k}" aria-pressed="${st.th === k}" aria-label="DevPack ${NAME[k]}">${pv(SPEC[k])}<b>${NAME[k]}${SPEC[k].def ? ' <em>기본</em>' : ''}</b><small>DevPack · ${SPEC[k].code}</small></button>`).join('')}</div>
        ${fx.length ? `<div class="dpc-cx"><button type="button" class="dpc-sw2" role="switch" data-dpc-a="cx" aria-checked="${st.cx}"><i aria-hidden="true"></i><b>가독성 보정</b></button>
          <p class="dpc-note">${st.cx ? `보정 중 · ${fx.map((x) => `${x.n} ${x.c0.toFixed(1)}→${x.c1.toFixed(1)}:1`).join(' · ')}. 데모 원본 값은 그대로 보관합니다.` : `${NAME[st.th]}: 4.5:1 미만 ${fx.length}곳 (${fx.map((x) => `${x.n} ${x.c0.toFixed(1)}:1`).join(' · ')}). 켜면 이 화면에서만 밝기를 보정합니다.`}</p></div>` : st.th ? '<p class="dpc-note">이 테마는 보정할 대비 문제가 없습니다.</p>' : ''}` : ''}
      </section>
      <section><h4>주요 색 <small>Primary</small></h4>
        <div class="dpc-sw" role="group" aria-label="주요 색 견본">${PRESETS.map(([c, n]) => `<button type="button" data-dpc-a="pr" data-v="${c}" style="--c:${c}" aria-pressed="${st.pr === c}" title="${esc(n)} ${c}" aria-label="${esc(n)} ${c}"></button>`).join('')}</div>
        <div class="dpc-pick"><input type="color" value="${priNow.startsWith('#') && priNow.length === 7 ? priNow : '#256ef4'}" data-dpc-in="color" aria-label="주요 색 고르기"><label><span>HEX</span><input type="text" value="${priNow.replace('#', '').toUpperCase()}" maxlength="7" spellcheck="false" data-dpc-in="hex" aria-label="주요 색 HEX"></label></div>
        <p class="dpc-note">${esc(note)}</p>
        <button type="button" class="dpc-btn" data-dpc-a="prReset"${st.pr ? '' : ' disabled'}>${s ? `${NAME[st.th]} 기본색 복원` : '기본색 복원'}</button>
      </section>
      <section><h4>적용 범위</h4><ul class="dpc-scope">${SCOPE.map(([k, n, x]) => `<li class="${k === prod ? 'cur' : ''}${k === 'kiosk' ? ' off' : ''}"><b>${n}</b><span>${x}</span></li>`).join('')}</ul>
        <p class="dpc-note">${ORDER.length ? 'DevPack 테마 색은 데모에서 확인한 값만 씁니다. 확인하지 못한 부분은 쇼케이스 기본값(신규 설계)을 씁니다. ' : ''}모서리는 스타일(A/B)을 따릅니다.</p>
        <p class="dpc-note">${RULE}</p></section>
      <button type="button" class="dpc-btn wide" data-dpc-a="reset">설정 초기화</button>
    </div>`;
  }
  function repaint() {
    mounts.forEach((el) => {
      const a = document.activeElement, keep = a && el.contains(a) ? (a.dataset.dpcIn ? `[data-dpc-in="${a.dataset.dpcIn}"]` : a.dataset.dpcA ? `[data-dpc-a="${a.dataset.dpcA}"][data-v="${a.dataset.v || ''}"]` : '') : '';
      if (a && a.dataset && a.dataset.dpcIn === 'color') return;   // 색 고르는 중에는 다시 그리지 않는다 (선택 창이 닫힘)
      const sc = (el.querySelector('.dpc-b') || {}).scrollTop || 0;
      el.innerHTML = html();
      const b = el.querySelector('.dpc-b'); if (b) b.scrollTop = sc;
      if (keep) { const n = el.querySelector(keep); if (n) n.focus(); }
    });
    const sb = document.querySelector('#sc [data-dpc]'); if (sb) sb.setAttribute('aria-pressed', root.classList.contains('dpc-on'));
  }
  function bind(el) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dpc-a]'); if (!b) return;
      const a = b.dataset.dpcA, v = b.dataset.v;
      if (a === 'close') { toggle(false); if (ctx.onClose) ctx.onClose(); return; }
      if (a === 'd') { if (ctx.d() !== v) ctx.setD(v); repaint(); }
      if (a === 't') { st.th = ''; save('th', ''); ctx.setT(v); set({}); }
      if (a === 'th') set({ th: v });
      if (a === 'pr') set({ pr: v });
      if (a === 'prReset') set({ pr: '' });
      if (a === 'cx') set({ cx: !st.cx });
      if (a === 'reset') { st.th = ''; st.pr = ''; st.cx = false; ctx.setT('white'); if (ctx.d() !== 'a') ctx.setD('a'); set({}); }
    });
    el.addEventListener('input', (e) => {
      const i = e.target.dataset && e.target.dataset.dpcIn; if (!i) return;
      const c = okHex(e.target.value); if (!c) return;
      if (i === 'color') { set({ pr: c }, { save: false }); const h = el.querySelector('[data-dpc-in="hex"]'); if (h) h.value = c.slice(1).toUpperCase(); }
      if (i === 'hex' && e.target.value.replace('#', '').length === 6) set({ pr: c });
    });
    el.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.dpcIn === 'color') { save('pr', st.pr); repaint(); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.dpcIn === 'hex') { const c = okHex(e.target.value); if (c) set({ pr: c }); } });
  }
  function mount(el, o = {}) {
    Object.assign(ctx, o);
    if (!el) {
      if (root.classList.contains('no-sc')) return null;   // 미리보기 · 해상도 틀 안쪽에는 패널을 두지 않는다
      el = document.createElement('aside'); el.className = 'dpc dpc-fixed'; el.id = 'dpc'; el.setAttribute('aria-label', '디자인 설정');
      document.body.appendChild(el);
      let open = load(ctx.dpcKey || 'dpc'); open = open === null ? (ctx.dpcDefault ?? innerWidth >= 1600) : open === '1';   // 페이지마다 따로 기억할 때 dpcKey
      if (P.get('dpc')) open = P.get('dpc') === '1';
      root.classList.toggle('dpc-on', open);
    } else el.classList.add('dpc');
    mounts.push(el); bind(el); repaint();
    return el;
  }
  function toggle(open) {
    if (!document.getElementById('dpc')) return;
    open = typeof open === 'boolean' ? open : !root.classList.contains('dpc-on');
    root.classList.toggle('dpc-on', open); save(ctx.dpcKey || 'dpc', open ? '1' : '0'); repaint();
    window.dispatchEvent(new Event('resize'));
    if (open) { const f = document.querySelector('#dpc button'); if (f) f.focus({ preventScroll: true }); }
  }

  paint();
  window.DPTheme = { st, SPEC, ORDER, NAME, PRESETS, RULE, set, onShell, q, mount, toggle, repaint, fixes, on: (fn) => subs.push(fn), cr, safe, onOf };
})();
