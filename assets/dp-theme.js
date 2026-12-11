
(() => {
  const root = document.documentElement, P = new URLSearchParams(location.search);
  const MAP = (document.currentScript && document.currentScript.dataset.map) || 'pc';

  
  const rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const alpha = (h, a) => `rgba(${rgb(h).join(', ')}, ${a})`;
  const onOf = (c) => (cr(c, '#ffffff') >= 4.5 ? '#ffffff' : cr(c, '#111111') >= 4.5 ? '#111111' : '#000000');
  const safe = (c, bg) => { const to = lum(bg) > 0.4 ? '#000000' : '#ffffff'; let x = c, n = 0; while (cr(x, bg) < 4.5 && n++ < 50) x = mix(c, to, n * 0.02); return cr(x, bg) < 4.5 ? to : x; };
  const okHex = (v) => { v = String(v || '').trim().replace(/^#/, ''); return /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : ''; };

  
  const LIGHT = { sf: '#ffffff', toast: '#1f2328', topLine: 'transparent', lnb: '#ffffff', btn: '#ffffff', crudLn: '', crudTx: '#ffffff', btnHovBg: '',
    ok: '#1b7a3a', okS: '#e8f5ec', warn: '#8a5a00', warnS: '#fff4d9', bad: '#c0281a', badS: '#fdecea' };
  const THEMES = {
    white: { n: 'White', g: 'base', t: 'white', sw: ['#ffffff', '#256ef4'] },
    dark: { n: 'Dark', g: 'base', t: 'black', sw: ['#1b1c1e', '#4a82ea'] },
    blue: { n: 'Blue', g: 'dv', t: 'white', sw: ['#0d63b8', '#ffe58f'], c: { ...LIGHT,
      top: '#0d63b8', topTx: '#ffffff', topSel: '#ffe58f', rail: '#0a3d73', railOn: '#1f7ad6', treeOn: '#e4f0fc', treeOnTx: '#0a4f94',
      frame: '#dde5ee', tabTx: '#475569', tabBar: '#0d63b8', bg: '#edf2f7', sf2: '#f6f9fc', sf3: '#e7edf4', ln: '#dde4ec', ln2: '#c9d3de', lnin: '#bcc7d3',
      tx: '#1a2533', tx2: '#4d5b6b', tx3: '#667485', srch: '#f3f8fd', srchLn: '#c6d8ea', pri: '#0d63b8', priH: '#0a4f94', crud: '#3a6b9c',
      btnLn: '#b8c4d1', btnTx: '#1a2533', btnHov: '#0d63b8', btnHovBg: '#f2f7fd', gh: '#eaf2fa', ghTx: '#1a2533', ghLn: '#c9d6e3', gtop: '#0d63b8', side: '#e3e9f0',
      sel: '#dcebfa', hov: '#f2f6fb', focus: '#0d63b8', pop: '#0d63b8', popH: '#0d63b8', popHTx: '#ffffff' } },
    deepblue: { n: 'Deep Blue', g: 'dv', t: 'white', sw: ['#16325a', '#f6d580'], c: { ...LIGHT,
      top: '#16325a', topTx: '#ffffff', topSel: '#f6d580', rail: '#0e2242', railOn: '#2c5d96', treeOn: '#e6edf7', treeOnTx: '#16325a',
      frame: '#dde2ea', tabTx: '#4a5566', tabBar: '#16325a', bg: '#eceff4', sf2: '#f6f8fb', sf3: '#e6eaf0', ln: '#dce1e8', ln2: '#c8cfd9', lnin: '#bac3ce',
      tx: '#1b2432', tx2: '#4c5767', tx3: '#6b7584', srch: '#f2f5f9', srchLn: '#c9d2de', pri: '#1d4f8a', priH: '#16325a', crud: '#2c5d96',
      btnLn: '#b9c2ce', btnTx: '#1b2432', btnHov: '#1d4f8a', btnHovBg: '#f1f4f9', gh: '#edf1f6', ghTx: '#1b2432', ghLn: '#c8d0da', gtop: '#16325a', side: '#e1e6ed',
      sel: '#e1e9f5', hov: '#f3f5f9', focus: '#1d4f8a', pop: '#16325a', popH: '#16325a', popHTx: '#ffffff' } },
    orange: { n: 'Orange', g: 'dv', t: 'white', sw: ['#ffffff', '#e2561b'], c: { ...LIGHT,
      top: '#ffffff', topTx: '#2b2420', topSel: '#c2410c', topLine: '#e2561b', rail: '#2b2420', railOn: '#c2410c', treeOn: '#fdece3', treeOnTx: '#9a3412',
      frame: '#ece7e3', tabTx: '#5c534d', tabBar: '#e2561b', bg: '#f6f3f0', sf2: '#fbf9f7', sf3: '#efe9e4', ln: '#ebe4de', ln2: '#ddd3cb', lnin: '#cbc0b6',
      tx: '#2b2420', tx2: '#5c534d', tx3: '#7d736c', srch: '#fbf8f5', srchLn: '#e8ddd4', pri: '#c2410c', priH: '#9a3412', crud: '#4a403a',
      btnLn: '#d2c8bf', btnTx: '#2b2420', btnHov: '#c2410c', btnHovBg: '#fdf5f0', gh: '#f7f1ec', ghTx: '#2b2420', ghLn: '#e0d5cc', gtop: '#e2561b', side: '#efe8e2',
      sel: '#fdeee4', hov: '#faf6f2', focus: '#c2410c', pop: '#e2561b', popH: '#2b2420', popHTx: '#ffffff' } },
    quartzlight: { n: 'Quartz Light', g: 'sap', t: 'white', sw: ['#354a5f', '#0a6ed1'], c: { ...LIGHT,
      top: '#354a5f', topTx: '#ffffff', topSel: '#d1e8ff', rail: '#283848', railOn: '#0a6ed1', treeOn: '#e5f0fa', treeOnTx: '#0854a0',
      frame: '#edeff0', tabTx: '#6a6d70', tabBar: '#0854a0', bg: '#f7f7f7', sf2: '#fafafa', sf3: '#f2f2f2', ln: '#e5e5e5', ln2: '#d9d9d9', lnin: '#89919a',
      tx: '#232629', tx2: '#6a6d70', tx3: '#6a6d70', srch: '#ffffff', srchLn: '#d9d9d9', pri: '#0a6ed1', priH: '#085caf', priTx: '#0854a0',
      crud: '#ffffff', crudLn: '#0854a0', crudTx: '#0854a0', btnLn: '#0854a0', btnTx: '#0854a0', btnHov: '#0854a0', btnHovBg: '#ebf5fe',
      gh: '#f2f2f2', ghTx: '#232629', ghLn: '#e5e5e5', gtop: '#e5e5e5', side: '#e5e5e5', sel: '#e5f0fa', hov: '#f5f5f5', focus: '#0854a0',
      pop: '#d9d9d9', popH: '#ffffff', popHTx: '#232629', ok: '#107e3e', okS: '#f1fdf6', warn: '#b3590a', warnS: '#fef7f1', bad: '#bb0000', badS: '#ffebeb', toast: '#32363a' } },
    quartzdark: { n: 'Quartz Dark', g: 'sap', t: 'black', sw: ['#29313a', '#91c8f6'], c: {
      top: '#354a5f', topTx: '#fafafa', topSel: '#d1e8ff', topLine: 'transparent', rail: '#23303e', railOn: '#1178ce', lnb: '#29313a', treeOn: '#344b5f', treeOnTx: '#fafafa',
      frame: '#232a31', tabTx: '#d3d7d9', tabBar: '#91c8f6', bg: '#1c2228', sf: '#29313a', sf2: '#232931', sf3: '#1c2228', ln: '#3a4552', ln2: '#495767', lnin: '#8696a9',
      tx: '#fafafa', tx2: '#d3d7d9', tx3: '#b8bec1', srch: '#29313a', srchLn: '#3a4552', pri: '#1178ce', priH: '#1383e1', priTx: '#91c8f6',
      crud: '#29313a', crudLn: '#91c8f6', crudTx: '#91c8f6', btn: '#29313a', btnLn: '#91c8f6', btnTx: '#91c8f6', btnHov: '#91c8f6', btnHovBg: '#062e4f',
      gh: '#232931', ghTx: '#fafafa', ghLn: '#3a4552', gtop: '#3a4552', side: '#3a4552', sel: '#344b5f', hov: '#222a31', focus: '#91c8f6',
      pop: '#495767', popH: '#29313a', popHTx: '#fafafa', ok: '#abe2ab', okS: '#153c15', warn: '#fabd64', warnS: '#2b1a01', bad: '#ff8888', badS: '#3b0000', toast: '#fafafa' } },
  };
  const ORDER = Object.keys(THEMES), NAME = Object.fromEntries(ORDER.map((k) => [k, THEMES[k].n]));
  const GROUPS = [['base', '기본', '쇼케이스 기본 테마'], ['dv', 'DevPack 계열', 'DevPack 색 계열을 참고한 독립 설계'], ['sap', 'SAP Fiori 참고', 'SAP Fiori 디자인을 참고한 독립 UX 연구 테마 · SAP 공식 테마 아님']];
  const LEGACY = { black: 'dark', lightblack: 'white' };   // 이전 주소 · 저장 값
  const norm = (v) => { v = LEGACY[v] || v; return ORDER.includes(v) ? v : ''; };
  const PRESETS = [['#256ef4', 'A 기본'], ['#0071e3', 'B 기본'], ['#0d63b8', 'Blue'], ['#1d4f8a', 'Deep Blue'], ['#c2410c', 'Orange'], ['#0a6ed1', 'Quartz'],
    ['#0f766e', 'Teal'], ['#6d28d9', 'Violet'], ['#be123c', 'Rose']];

  
  const load = (k) => { try { return localStorage.getItem(`dp-exp-${k}`); } catch (e) { return null; } };
  const save = (k, v) => { try { if (v) localStorage.setItem(`dp-exp-${k}`, v); else localStorage.removeItem(`dp-exp-${k}`); } catch (e) {  } };
  
  const RULE = '적용 순서: 주소의 테마(th) → 주소의 White/Black(t) → 저장한 테마 → 기본 White. 사용자 지정 컬러는 주소 → 저장 값.';
  const preview = (P.get('sc') === '0' && !P.has('emb')) || P.has('still'), emb = P.has('emb');
  const tTo = (t) => (t === 'black' ? 'dark' : t === 'white' ? 'white' : '');
  const thIn = norm(P.get('th')) || (P.has('t') ? tTo(P.get('t')) : '') || (preview ? tTo(root.dataset.t) : norm(load('th')) || tTo(load('t'))) || 'white';
  const headerMode = v => ['white','black','brand'].includes(v) ? v : '';
  let brandHeader = P.has('bs') ? headerMode(P.get('bh')) : '';
  const st = { th: thIn, pr: okHex(P.has('pr') ? P.get('pr') : preview ? '' : load('pr')), se: okHex(P.has('se') ? P.get('se') : preview ? '' : load('se')) };   // se: 보조 색 (차트 두 번째 계열 · Kiosk 강조) — 비우면 테마 기본
  if (!preview && !emb) {
    if (P.has('th') || P.has('t')) { save('th', st.th); save('t', THEMES[st.th].t); }
    if (P.has('pr')) save('pr', st.pr);
    if (P.has('se')) save('se', st.se);
  }
  const shell = () => window.DPShell;
  const cur = () => THEMES[st.th].c || null;

  
  let setKeys = [];
  function vars() {
    const v = {}, s = cur(), dark = THEMES[st.th].t === 'black';
    if (MAP === 'pc') {
      if (s) {
        const lightTop = lum(s.top) > 0.4;
        Object.assign(v, {
          '--top': s.top, '--top2': s.top, '--top-tx': s.topTx, '--top-tx2': alpha(s.topTx, 0.72), '--top-ln': alpha(s.topTx, 0.16), '--top-fill': alpha(s.topTx, lightTop ? 0.05 : 0.1), '--top-fill2': alpha(s.topTx, lightTop ? 0.09 : 0.16),
          '--top-on': s.topTx, '--top-on-tx': s.top, '--top-dot': s.topSel, '--top-sel': s.topSel, '--top-line': s.topLine,
          '--rail': s.rail, '--rail-on': s.railOn, '--lnb': s.lnb, '--frame': s.frame, '--tree-on': s.treeOn, '--tree-on-tx': s.treeOnTx, '--tab-tx': s.tabTx, '--tab-bar': s.tabBar,
          '--srch': s.srch, '--srch-ln': s.srchLn, '--crud': s.crud, '--crud-ln': s.crudLn || s.crud, '--crud-tx': s.crudTx,
          '--gh': s.gh, '--gh-tx': s.ghTx, '--gh-ln': s.ghLn, '--gtop': s.gtop, '--gd-side': s.side, '--sel': s.sel, '--hov': s.hov,
          '--lnin': s.lnin, '--focus': s.focus, '--btn-bg': s.btn, '--btn-ln': s.btnLn, '--btn-tx': s.btnTx, '--btn-hov': s.btnHov, '--btn-hov-bg': s.btnHovBg || s.btn,
          '--pop-ln': s.pop, '--pop-h': s.popH, '--pop-h-tx': s.popHTx,
          '--bg': s.bg, '--sf': s.sf, '--sf2': s.sf2, '--sf3': s.sf3, '--ln': s.ln, '--ln2': s.ln2, '--tx': s.tx, '--tx2': s.tx2, '--tx3': s.tx3, '--neu-s': s.sf3,
          '--ok': s.ok, '--ok-s': s.okS, '--warn': s.warn, '--warn-s': s.warnS, '--bad': s.bad, '--bad-s': s.badS, '--toast-bg': s.toast, '--toast-fg': onOf(s.toast),
          '--brb': s.pri, '--brb-h': s.priH, '--on-br': onOf(s.pri), '--br': s.priTx || safe(s.pri, s.sf), '--br-s': s.treeOn, '--br-s2': alpha(s.pri, 0.2), '--ch1': s.pri,
        });
      }
      const sf = v['--sf'] || getComputedStyle(root).getPropertyValue('--sf').trim() || (dark ? '#1b1c1e' : '#ffffff');
      if (st.pr) {
        const p = st.pr, on = mix(p, sf, dark ? 0.8 : 0.88);
        Object.assign(v, { '--brb': p, '--brb-h': mix(p, '#000000', 0.16), '--on-br': onOf(p), '--br': safe(p, sf), '--br-s': on, '--br-s2': alpha(p, 0.2),
          '--sel': on, '--tree-on': on, '--tree-on-tx': safe(p, on), '--focus': safe(p, sf), '--ch1': p, '--tab-bar': p, '--top-dot': p });
        if (s) v['--top-sel'] = safe(p, s.top);
        if (s && s.gtop === s.pri) v['--gtop'] = p;
      }
      if (st.se) v['--ch2'] = st.se;   // 보조 색: 차트 두 번째 계열
      const top = s ? s.top : getComputedStyle(root).getPropertyValue('--top').trim();
      if ((st.pr || s) && okHex(top)) v['--top-acc'] = safe(st.pr || s.pri, top);
      if (st.se) Object.assign(v, seVars(st.se, sf, dark));
    } else if (MAP === 'app') {
      if (s) {
        Object.assign(v, { '--shell': s.top, '--shell-fg': s.topTx, '--shell-sub': alpha(s.topTx, 0.72), '--shell-accent': s.topSel, '--shell-press': mix(s.top, s.topTx, 0.12),
          '--primary': s.pri, '--primary-press': s.priH, '--primary-fill': s.pri, '--primary-fill-press': s.priH, '--on-primary': onOf(s.pri), '--primary-50': s.treeOn, '--primary-text': s.priTx || safe(s.pri, s.sf), '--c1': s.pri,
          '--cond-bg': s.srch, '--line-input': s.lnin, '--focus': s.focus, '--bg': s.bg, '--surface': s.sf, '--surface-2': s.sf2, '--surface-3': s.sf3,
          '--line': s.ln, '--line-2': s.sf3, '--text': s.tx, '--text-2': s.tx2, '--text-3': s.tx3, '--placeholder': s.tx3, '--link-quiet': s.tx2,
          '--success-text': s.ok, '--success-50': s.okS, '--warn-text': s.warn, '--warn-50': s.warnS, '--danger-text': s.bad, '--danger-50': s.badS, '--neutral-50': s.sf3,
          '--sb-bg': s.sf, '--dot-ring': s.sf, '--rail': s.sf2, '--grid': s.sf3, '--skel': s.sf3, '--tip-bg': s.toast, '--tip-text': onOf(s.toast),
          '--hero-bg': dark ? s.sf2 : s.pri, '--hero-fg': dark ? s.tx : onOf(s.pri) });
      }
      const sf = v['--surface'] || getComputedStyle(root).getPropertyValue('--surface').trim() || (dark ? '#1b1c1e' : '#ffffff');
      if (st.pr) {
        const p = st.pr;
        Object.assign(v, { '--primary': p, '--primary-press': mix(p, '#000000', 0.16), '--primary-fill': p, '--primary-fill-press': mix(p, '#000000', 0.16), '--on-primary': onOf(p), '--primary-text': safe(p, sf), '--primary-50': mix(p, sf, dark ? 0.8 : 0.9),
          '--focus': safe(p, sf), '--c1': p });
        if (!dark) { v['--hero-bg'] = p; v['--hero-fg'] = onOf(p); }
      }
      if (st.se) v['--c2'] = st.se;   // 보조 색: 차트 두 번째 계열
      const shellBg = s ? s.top : getComputedStyle(root).getPropertyValue('--shell').trim();
      if (st.pr && okHex(shellBg)) v['--shell-accent'] = safe(st.pr, shellBg);
      if (st.pr || s) { const p = st.pr || s.pri; v['--tone-pri'] = p; v['--tone-pri-tx'] = safe(p, sf); }
      if (st.se) Object.assign(v, seVars(st.se, sf, dark));
    }
    if (brandHeader && MAP !== 'host') {
      const p=brandHeader==='white' ? '#ffffff' : brandHeader==='black' ? '#1b1c1e' : st.pr || (s && s.pri) || getComputedStyle(root).getPropertyValue(MAP==='app'?'--primary':'--brb').trim() || '#256ef4';
      const fg=onOf(p);
      if (MAP==='pc') Object.assign(v,{'--top':p,'--top2':p,'--top-tx':fg,'--top-tx2':fg,'--top-on':fg,'--top-on-tx':p,'--top-dot':fg,'--top-sel':fg,'--top-acc':fg,'--top-ln':alpha(fg,.22),'--top-fill':alpha(fg,.12),'--top-fill2':alpha(fg,.2)});
      if (MAP==='app') Object.assign(v,{'--shell':p,'--shell-fg':fg,'--shell-sub':fg,'--shell-accent':fg,'--shell-press':mix(p,fg,.12)});
    }
    return v;
  }
  const seVars = (c, sf, dark) => {
    const bg = okHex(sf) || (dark ? '#1b1c1e' : '#ffffff'), tint = mix(c, bg, dark ? 0.8 : 0.9);
    return { '--se': c, '--se-tx': safe(c, bg), '--se-s': tint, '--se-on-s': safe(c, tint) };
  };
  const HOST_KEYS = ['--dp-acc', '--dp-acc-t', '--dp-acc-on', '--dp-acc-s'];
  function paintHost() {
    HOST_KEYS.forEach((k) => root.style.removeProperty(k));
    const T = THEMES[st.th], p = st.pr || (T.c && T.c.pri); if (!p) return;
    const dark = root.dataset.t === 'black', bg = dark ? '#0d0e10' : '#eceef1';
    const v = { '--dp-acc': p, '--dp-acc-t': safe(p, bg), '--dp-acc-on': onOf(p), '--dp-acc-s': mix(p, dark ? '#1d1f22' : '#ffffff', dark ? 0.8 : 0.9) };
    HOST_KEYS.forEach((k) => root.style.setProperty(k, v[k]));
  }
  if (MAP === 'host') new MutationObserver(paintHost).observe(root, { attributes: true, attributeFilter: ['data-t'] });   // 체험 틀 배경 밝기를 바꾸면 글자 대비 다시
  function paint() {
    if (MAP === 'host') { paintHost(); return; }
    if (brandHeader) root.dataset.dpProposalHeader = brandHeader;
    else delete root.dataset.dpProposalHeader;
    const T = THEMES[st.th];
    root.dataset.t = T.t; if (shell()) shell().st.t = T.t;
    if (T.c) root.dataset.th = st.th; else delete root.dataset.th;
    if (st.se) root.dataset.se = '1'; else delete root.dataset.se;   // 사용자 보조 색 → 보조 버튼 (pc.css · theme-a/b.css)
    root.dataset.thk = st.th;   // 모든 테마 (White · Dark 포함) — 제품 CSS 가 테마별로 손볼 때
    setKeys.forEach((k) => root.style.removeProperty(k));
    const v = vars(), base = getComputedStyle(root);
    const foregrounds = MAP === 'app'
      ? { '--on-primary-press': '--primary-press', '--on-primary-fill-press': '--primary-fill-press' }
      : { '--on-br-h': '--brb-h', '--on-ok': '--ok' };
    Object.entries(foregrounds).forEach(([fg, bg]) => {
      const color = okHex(v[bg] || base.getPropertyValue(bg));
      if (color) v[fg] = onOf(color);
    });
    setKeys = Object.keys(v);
    setKeys.forEach((k) => root.style.setProperty(k, v[k]));
  }

  
  const subs = [];
  function set(patch, o = {}) {
    if ('th' in patch) st.th = norm(patch.th) || st.th;
    if ('pr' in patch) st.pr = okHex(patch.pr);
    if ('se' in patch) st.se = okHex(patch.se);
    paint(); if (shell()) shell().st.t = THEMES[st.th].t;   // 체험 막대가 다른 제품으로 넘길 밝기 값
    if (o.save !== false) { save('th', st.th); save('t', THEMES[st.th].t); save('pr', st.pr); save('se', st.se); }
    if (o.post !== false) document.querySelectorAll('iframe').forEach((f) => { try { f.contentWindow.postMessage({ dp: 'th', th: st.th, pr: st.pr, se: st.se }, '*'); } catch (e) {  } });
    subs.forEach((fn) => fn(st));
    repaint();
    if (window.DPPicker && DPPicker.sync) { DPPicker.sync('dpc', priCur()); if (st.se) DPPicker.sync('dpc2', st.se); }   // 패널 HEX ↔ 열린 컬러 피커
  }
  function onShell(k) {
    if (k === 't') { const t = (shell() ? shell().st.t : root.dataset.t) === 'black' ? 'dark' : 'white'; if (THEMES[st.th].t !== THEMES[t].t || THEMES[st.th].g !== 'base') { st.th = t; save('th', st.th); } }
    paint(); subs.forEach((fn) => fn(st)); repaint();
  }
  window.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.dp) return;
    if (m.dp === 'th' && e.origin===location.origin && e.source===window.parent && P.has('bs') && 'bh' in m) brandHeader=headerMode(m.bh);
    if (m.dp === 'th') set({ th: m.th, pr: m.pr, ...('se' in m ? { se: m.se } : {}) }, { save: false });   // se 를 보내지 않는 쪽(Brand Studio)은 보조 색을 건드리지 않는다
    if (m.dp === 'thUp' && MAP === 'host') { st.th = norm(m.th) || st.th; save('th', st.th); save('t', THEMES[st.th].t); subs.forEach((fn) => fn(st)); repaint(); }   // 앱 안에서 밝게/어둡게를 직접 바꿈
  });
  const themeQuery = () => `&th=${st.th}${st.pr ? `&pr=${st.pr.slice(1)}` : ''}${st.se ? `&se=${st.se.slice(1)}` : ''}`;
  const q = () => themeQuery() + (brandHeader ? '&bh='+brandHeader : '');
  let ctx = { d: () => (shell() ? shell().st.d : root.dataset.d), setD: (v) => shell() && shell().choose('d', v), prod: '' };
  const mounts = [];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BASE_PV = {
    white: { top: '#1e2124', topTx: '#ffffff', topSel: '#ffffff', rail: '#26292d', railOn: '#3a3e43', lnb: '#ffffff', treeOn: '#f1f5fe', frame: '#f4f5f6', bg: '#f4f5f6', sf: '#ffffff',
      srch: '#ffffff', srchLn: '#e6e8ea', gh: '#f7f8f9', gtop: '#e6e8ea', sel: '#f1f5fe', pri: '#256ef4', crud: '#ffffff', crudLn: '#cdd1d5', ln: '#e6e8ea', popH: '#ffffff' },
    dark: { top: '#0b0c0d', topTx: '#e9eaec', topSel: '#e9eaec', rail: '#131416', railOn: '#2a2c2f', lnb: '#1b1c1e', treeOn: '#1e232c', frame: '#111213', bg: '#111213', sf: '#1b1c1e',
      srch: '#1b1c1e', srchLn: '#2b2d30', gh: '#202224', gtop: '#2b2d30', sel: '#1e232c', pri: '#2f6fe4', crud: '#1b1c1e', crudLn: '#3e4145', ln: '#2b2d30', popH: '#1b1c1e' },
  };
  const pv = (k) => { const s = THEMES[k].c || BASE_PV[k];
    return `<span class="dpc-pv" aria-hidden="true" style="--p-top:${s.top};--p-menu:${s.topTx};--p-on:${s.topSel};--p-line:${s.topLine && s.topLine !== 'transparent' ? s.topLine : s.top};--p-rail:${s.rail};--p-railon:${s.railOn};--p-lnb:${s.lnb};--p-tree:${s.treeOn};--p-frame:${s.bg};--p-body:${s.sf};--p-srch:${s.srch};--p-srchln:${s.srchLn};--p-gh:${s.gh};--p-gtop:${s.gtop};--p-sel:${s.sel};--p-pri:${s.pri};--p-crud:${s.crud};--p-crudln:${s.crudLn || s.crud};--p-ln:${s.ln}">
      <i class="t"><i></i><i></i><i class="on"></i></i><i class="r"><i></i></i><i class="n"><i></i></i><i class="b"><i class="s"></i><i class="bt"><i></i><i></i><i class="p"></i></i><i class="g"></i><i class="sl"></i></i></span>`; };
  const SCOPE = [['mdi', 'PC MDI · SDI'], ['lab', 'Template Lab'], ['mobile', 'Mobile · Tablet'], ['pda', 'PDA (LCD 업무 화면)'], ['kiosk', 'Kiosk (상품 이미지 · 결제 수단 · 상태 색은 유지)']];
  const REC = [['#1d4f8a', 'Navy'], ['#0f766e', 'Teal']];
  const SE_DEF = '#f08c00';
  const sw = (k) => `<i class="dpc-dot" aria-hidden="true" style="--a:${THEMES[k].sw[0]};--b:${THEMES[k].sw[1]}"></i>`;
  function derive(p) {
    const dark = THEMES[st.th].t === 'black', sf = (cur() && cur().sf) || (getComputedStyle(root).getPropertyValue(MAP === 'app' ? '--surface' : '--sf').trim()) || (dark ? '#1b1c1e' : '#ffffff');
    const ok = /^#[0-9a-f]{6}$/i.test(sf) ? sf : (dark ? '#1b1c1e' : '#ffffff');
    return [['Primary', p, '주요 버튼 · 선택 표시'], ['Hover · Active', mix(p, '#000000', 0.16), '마우스 올림 · 누름'], ['Selected', mix(p, ok, dark ? 0.8 : 0.88), '선택한 행 · 메뉴 바탕'],
      ['Subtle', mix(p, ok, 0.8), '옅은 강조 바탕'], ['Focus · Border', safe(p, ok), '초점 테두리 · 강조 글자'], ['On Primary', onOf(p), '주요 색 위 글자']];
  }
  const seBase = () => {
    if (ctx.seBase) { const v = okHex(ctx.seBase()); if (v) return v; }
    let d = document; if (MAP === 'host') { try { const f = document.querySelector('iframe'); d = (f && f.contentDocument) || d; } catch (e) {  } }
    const k = MAP === 'pc' ? '--ch2' : '--c2', v = getComputedStyle(d.documentElement).getPropertyValue(k).trim();
    return okHex(v) || SE_DEF;
  };
  const priBase = () => { const s = cur(); return s ? s.pri : (st.th === 'dark' ? (ctx.d() === 'b' ? '#0a84ff' : '#2f6fe4') : (ctx.d() === 'b' ? '#0071e3' : '#256ef4')); };
  function html() {
    const d = ctx.d(), priNow = st.pr || priBase(), on = onOf(priNow), c1 = cr(priNow, on);
    const p0 = typeof ctx.prod === 'function' ? ctx.prod() : ctx.prod, prod = p0 === 'sdi' ? 'mdi' : p0 === 'tablet' ? 'mobile' : p0;
    const field = (k, c, label) => `<div class="dpc-pick"><button type="button" class="dpk-sw" data-dpc-a="${k === 'se' ? 'pickSe' : 'pick'}" style="--c:${c}" aria-haspopup="dialog" aria-expanded="${!!(window.DPPicker && DPPicker.isOpen(k === 'se' ? 'dpc2' : 'dpc'))}" aria-label="${label} 컬러 피커 열기" title="컬러 피커"></button><label><span>HEX</span><input type="text" value="${c.replace('#', '').toUpperCase()}" maxlength="7" spellcheck="false" data-dpc-in="${k === 'se' ? 'sehex' : 'hex'}" aria-label="${label} HEX 직접 입력"></label></div>`;
    const tok = derive(priNow).map(([n, c, u]) => `<li><i style="background:${c}"></i><b>${n}</b><code>${c.toUpperCase()}</code><span>${u}</span></li>`).join('');
    const bs = ctx.bsLink === false ? '' : `<a class="dpc-bs" href="brand-studio.html?d=${d}&t=${THEMES[st.th].t}">로고 · 기업명까지 입혀 보기 <b>Brand Studio</b> <span aria-hidden="true">→</span></a>`;
    return `<div class="dpc-h"><b>브랜드 컬러</b></div>
    <div class="dpc-b">
      <div class="dpc-cur"><small>현재 테마</small><b>${sw(st.th)}${d === 'b' ? 'B · Rounded' : 'A · KRDS'} · ${NAME[st.th]}</b><span>스타일 · 테마는 위쪽 툴바에서 바꿉니다</span></div>
      <section><h4>Primary <span>주 색상</span><small>${st.pr ? '사용자 지정' : '테마 기본'}</small></h4>
        ${field('pr', priNow, 'Primary 주 색상')}
        <p class="dpc-note dpc-ok">주요 버튼 · 선택 표시 · 메뉴 강조 · 버튼 글자 ${on === '#ffffff' ? '흰색' : '검정'} 자동 (대비 ${c1.toFixed(1)}:1)</p>
      </section>
      <section><h4>Secondary <span>보조 색상</span><small>${st.se ? '사용자 지정' : '테마 기본'}</small></h4>
        ${field('se', st.se || seBase(), 'Secondary 보조 색상')}
        <p class="dpc-note">${prod === 'kiosk' ? 'Kiosk 배지 · 강조' : '보조 버튼 · 차트 두 번째 계열'}에만 씁니다</p>
      </section>
      <details class="dpc-more"><summary>자동으로 만드는 색</summary><ul class="dpc-tok">${tok}</ul><p class="dpc-note">Hover · Selected · Focus 같은 상태 색은 주요 색에서 자동으로 만들고, 밝은 색 · 어두운 색이어도 글자 대비를 맞춥니다. 성공 · 경고 · 오류 색은 바뀌지 않습니다.</p></details>
      <button type="button" class="dpc-btn wide" data-dpc-a="prReset"${st.pr || st.se ? '' : ' disabled'}>기본 색으로 되돌리기 <small>테마는 그대로</small></button>
      <details class="dpc-more"><summary>적용 범위</summary><ul class="dpc-scope">${SCOPE.map(([k, n]) => `<li class="${k === prod ? 'cur' : ''}"><b>${n}</b></li>`).join('')}</ul><p class="dpc-note">한 번 고른 색은 모든 기기에 함께 적용되고 이 브라우저에 저장됩니다. ${RULE}</p></details>
      ${bs}
    </div>`;
  }
  function repaint() {
    mounts.forEach((el) => {
      const a = document.activeElement, keep = a && el.contains(a) ? (a.dataset.dpcIn ? `[data-dpc-in="${a.dataset.dpcIn}"]` : a.dataset.dpcA ? `[data-dpc-a="${a.dataset.dpcA}"][data-v="${a.dataset.v || ''}"]` : '') : '';
      const sc = (el.querySelector('.dpc-b') || {}).scrollTop || 0;
      el.innerHTML = html();
      const b = el.querySelector('.dpc-b'); if (b) b.scrollTop = sc;
      if (keep) { const n = el.querySelector(keep); if (n) n.focus(); }
    });
    paintBars();
  }

  
  const PICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-4.1-4-7-9-7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.4" cy="11.2" r="1.35" fill="currentColor"/><circle cx="9.8" cy="7.3" r="1.35" fill="currentColor"/><circle cx="14.4" cy="7.3" r="1.35" fill="currentColor"/></svg>';
  const CHEV = '<svg class="thb-cv" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pickOn = () => (ctx.pickOn ? ctx.pickOn() : root.classList.contains('dpc-on'));
  function bar(o = {}) {
    const d = ctx.d(), inG = (g) => ORDER.filter((k) => THEMES[k].g === g);
    const ab = o.ab ? `<span class="thb-ab" role="group" aria-label="디자인 스타일">${[['a', 'A', 'A · KRDS Angular'], ['b', 'B', 'B · Apple Rounded']].map(([k, n, t]) => `<button type="button" data-thb-d="${k}" aria-pressed="${d === k}" title="${t}" aria-label="디자인 스타일 ${t}">${n}</button>`).join('')}</span>` : '';
    const dots = GROUPS.map(([g, gn]) => `<span class="thb-g" role="group" aria-label="${gn}">${inG(g).map((k) => `<button type="button" class="thb-b" data-thb-th="${k}" aria-pressed="${st.th === k}" aria-label="${NAME[k]} 테마 · ${gn}" style="--a:${THEMES[k].sw[0]};--b:${THEMES[k].sw[1]}"><i aria-hidden="true"></i></button>`).join('')}</span>`).join('<span class="thb-d" aria-hidden="true"></span>');
    const pop = GROUPS.map(([g, gn]) => `<p>${gn}</p>${inG(g).map((k) => `<button type="button" data-thb-th="${k}" aria-pressed="${st.th === k}">${sw(k)}<span>${NAME[k]}</span></button>`).join('')}`).join('');
    return `<div class="thb" data-ab="${o.ab ? 1 : 0}" role="group" aria-label="스타일 · 테마 7종 · 사용자 지정 컬러">${ab}<div class="thb-row">${dots}</div>
      <div class="thb-fold"><button type="button" class="thb-cur" data-thb-fold aria-expanded="false" aria-haspopup="true" aria-label="테마 고르기 · 현재 ${NAME[st.th]}">${sw(st.th)}<span>${NAME[st.th]}</span>${CHEV}</button><div class="thb-pop" role="group" aria-label="테마 7종" hidden>${pop}</div></div>
      <button type="button" class="thb-pick" data-thb-pick aria-pressed="${pickOn()}" title="브랜드 컬러 — 컬러 피커 · HEX" aria-label="브랜드 컬러 — 컬러 피커 · HEX · 기본 색 복원">${PICK}${st.pr ? `<i class="thb-pr" style="--c:${st.pr}" aria-hidden="true"></i>` : ''}</button></div>`;
  }
  
  const HD_W = 20, HD_H = 56;
  const ARR = (open) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${open ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let tab = null;
  function paintTab() {
    if (!mounts.length || root.classList.contains('no-sc')) { if (tab) tab.hidden = true; return; }
    if (!tab) {
      tab = document.createElement('button'); tab.type = 'button'; tab.className = 'dpc-hd'; tab.setAttribute('aria-controls', document.getElementById('dpc') ? 'dpc' : (mounts[0].id || ''));
      tab.addEventListener('click', () => { if (ctx.onPick) ctx.onPick(); else toggle(); paintBars(); });
      document.body.appendChild(tab);
    }
    const open = pickOn(), fx = document.getElementById('dpc');
    tab.hidden = false; tab.classList.toggle('open', open); tab.setAttribute('aria-expanded', String(open));
    const t = open ? '브랜드 컬러 패널 접기' : '브랜드 컬러 패널 펼치기';
    if (tab.title !== t) { tab.title = t; tab.setAttribute('aria-label', t); tab.innerHTML = ARR(open); }
    const top = ctx.hdTop ? ctx.hdTop() : fx ? parseFloat(getComputedStyle(fx).top) || 0 : 0;
    const edge = open ? (ctx.hdEdge ? ctx.hdEdge() : fx ? innerWidth - fx.offsetWidth : innerWidth) : innerWidth;
    const right = open ? Math.max(0, Math.min(innerWidth - edge - HD_W / 2, innerWidth - HD_W)) : 0;
    tab.style.right = `${right}px`; tab.style.top = `${Math.round(top + (innerHeight - top - HD_H) / 2)}px`;
  }
  window.addEventListener('resize', () => paintTab());
  function paintBars() {
    paintTab();
    document.querySelectorAll('.thb').forEach((el) => {
      const a = document.activeElement, keep = a && el.contains(a) ? ['thbTh', 'thbD', 'thbPick', 'thbFold'].find((k) => k in a.dataset) : null, kv = keep ? a.dataset[keep] : '';
      const t = document.createElement('div'); t.innerHTML = bar({ ab: el.dataset.ab === '1' }); const n = t.firstElementChild;
      n.className = el.className; el.replaceWith(n);
      if (keep) { const f = n.querySelector(`[data-${keep.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}${kv ? `="${kv}"` : ''}]`); if (f) f.focus(); }
    });
    fold();
  }
  function fold() {
    document.querySelectorAll('.thb').forEach((el) => {
      const host = el.closest('#sc, .tools') || el.parentElement; el.classList.remove('fold');
      const r = host.getBoundingClientRect(), a = host.firstElementChild.getBoundingClientRect(), z = host.lastElementChild.getBoundingClientRect();   // 가운데 정렬 툴바는 왼쪽으로도 넘친다
      if (host.scrollWidth > host.clientWidth + 1 || a.left < r.left - 1 || z.right > r.right + 1) el.classList.add('fold');
    });
  }
  const closePops = (keep) => document.querySelectorAll('.thb-pop').forEach((p) => { if (p === keep) return; p.hidden = true; const b = p.parentElement.querySelector('[data-thb-fold]'); if (b) b.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.thb [data-thb-th], .thb [data-thb-d], .thb [data-thb-pick], .thb [data-thb-fold]');
    if (!b) { if (!(e.target.closest && e.target.closest('.thb-pop'))) closePops(); return; }
    const ds = b.dataset;
    if ('thbFold' in ds) { const p = b.parentElement.querySelector('.thb-pop'), open = p.hidden; closePops(p); p.hidden = !open; b.setAttribute('aria-expanded', String(open));
      if (open) { const r = b.getBoundingClientRect(); p.style.top = `${r.bottom + 6}px`; p.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 220))}px`; const f = p.querySelector('[aria-pressed="true"]'); if (f) f.focus(); } return; }
    if ('thbTh' in ds) { closePops(); if (st.th !== ds.thbTh) set({ th: ds.thbTh }); return; }
    if ('thbD' in ds) { if (ctx.d() !== ds.thbD) ctx.setD(ds.thbD); repaint(); return; }
    if ('thbPick' in ds) { if (ctx.onPick) ctx.onPick(); else toggle(); paintBars(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.thb-pop:not([hidden])')) { closePops(); e.stopPropagation(); } }, true);
  window.addEventListener('resize', () => { closePops(); fold(); });
  window.addEventListener('load', fold); if (document.fonts) document.fonts.ready.then(fold);   // 글꼴을 다 읽은 뒤 폭이 바뀌면 다시 잰다
  let tip = null;
  const tipShow = (b) => {
    if (!tip) { tip = document.createElement('div'); tip.className = 'thb-tip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip); }
    const k = b.dataset.thbTh, g = GROUPS.find((x) => x[0] === THEMES[k].g)[1], r = b.getBoundingClientRect();
    tip.innerHTML = `${NAME[k]}<small>${g}</small>`; tip.style.left = `${r.left + r.width / 2}px`; tip.style.top = `${r.bottom + 8}px`; tip.classList.add('on');
  };
  const tipHide = () => { if (tip) tip.classList.remove('on'); };
  document.addEventListener('mouseover', (e) => { const b = e.target.closest && e.target.closest('.thb-b'); if (b) tipShow(b); else tipHide(); });
  document.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('.thb-b'); if (b && b.matches(':focus-visible')) tipShow(b); else tipHide(); });
  document.addEventListener('focusout', tipHide); window.addEventListener('scroll', tipHide, true);
  function bind(el) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dpc-a]'); if (!b) return;
      const a = b.dataset.dpcA, v = b.dataset.v;
      if (a === 'close') { toggle(false); if (ctx.onClose) ctx.onClose(); return; }
      if (a === 'pick') { pick(); return; }
      if (a === 'pickSe') { pick('se'); return; }
      if (a === 'd') { if (ctx.d() !== v) ctx.setD(v); repaint(); }
      if (a === 'th') set({ th: v });
      if (a === 'pr') set({ pr: v });
      if (a === 'prReset') set({ pr: '', se: '' });   // 사용자 지정 색만 초기화 · 테마 유지
      if (a === 'reset') { if (ctx.d() !== 'a') ctx.setD('a'); set({ th: 'white', pr: '' }); }
    });
    el.addEventListener('input', (e) => {
      const i = e.target.dataset && e.target.dataset.dpcIn; if (!i) return;
      const c = okHex(e.target.value); if (!c) return;
      if (e.target.value.replace('#', '').length === 6) set(i === 'sehex' ? { se: c } : { pr: c });
    });
    el.addEventListener('keydown', (e) => { const i = e.key === 'Enter' && e.target.dataset && e.target.dataset.dpcIn; if (i === 'hex' || i === 'sehex') { const c = okHex(e.target.value); if (c) set(i === 'sehex' ? { se: c } : { pr: c }); } });
  }
  const priCur = () => { const s = cur(); return st.pr || (s ? s.pri : (getComputedStyle(root).getPropertyValue(MAP === 'app' ? '--primary' : '--brb').trim() || '#256ef4')); };
  function pick(which) {
    const PK = window.DPPicker; if (!PK) return;
    if (which === 'se') {
      if (PK.isOpen('dpc2')) { PK.close(true); return; }
      PK.open({ key: 'dpc2', anchor: () => document.querySelector('.dpc [data-dpc-a="pickSe"]'), title: 'Secondary 보조 색상 · 컬러 피커', value: st.se || seBase(), resetLabel: '테마 기본 색',
        onInput: (c) => set({ se: c }, { save: false }), onChange: (c) => set({ se: c }), onReset: () => { set({ se: '' }); return seBase(); } });
      return;
    }
    if (PK.isOpen('dpc')) { PK.close(true); return; }
    PK.open({ key: 'dpc', anchor: () => document.querySelector('.dpc [data-dpc-a="pick"]'), title: 'Primary 주 색상 · 컬러 피커', value: priCur(), resetLabel: `${NAME[st.th]} 기본 색`,
      onInput: (c) => set({ pr: c }, { save: false }), onChange: (c) => set({ pr: c }), onReset: () => { set({ pr: '' }); return priCur(); } });
  }
  function mount(el, o = {}) {
    Object.assign(ctx, o);
    if (!el) {
      if (root.classList.contains('no-sc')) return null;   // 미리보기 · 해상도 틀 안쪽에는 패널을 두지 않는다
      el = document.createElement('aside'); el.className = 'dpc dpc-fixed'; el.id = 'dpc'; el.setAttribute('aria-label', '브랜드 컬러');
      document.body.appendChild(el);
      let open = load(ctx.dpcKey || 'dpc'); open = open === null ? (ctx.dpcDefault ?? false) : open === '1';   // 처음엔 닫힘 (컬러 피커로 필요할 때만 연다) · 페이지마다 따로 기억할 때 dpcKey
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
    setTimeout(() => window.dispatchEvent(new Event('resize')), 240);   // 밀어내는 화면(넓은 창)은 슬라이드가 끝난 뒤 크기를 다시 잰다
  }

  paint();
  const setCtx = (o) => { Object.assign(ctx, o); repaint(); };   // 제품이 패널에 값을 알려 줄 때 (Kiosk 보조 색 기본값 등)
  window.DPTheme = { ctx: setCtx, st, SPEC: THEMES, THEMES, ORDER, NAME, GROUPS, PRESETS, REC, RULE, derive, pri: () => st.pr || priBase(), set, onShell, q, mount, toggle, repaint, sw, bar, fold, paintBars, on: (fn) => subs.push(fn), cr, safe, onOf, mix };
})();
