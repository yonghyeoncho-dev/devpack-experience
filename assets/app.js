
(() => {
  const P = new URLSearchParams(location.search);
  function savedTheme() { try { return localStorage.getItem('dp-theme') || ''; } catch (e) { return ''; } }
  const S = {
    d: P.get('d') === 'b' ? 'b' : 'a', t: (P.get('t') || savedTheme()) === 'black' ? 'black' : 'white', s: P.get('s') || 'home',
    sel: P.get('sel') || '', m: P.get('m') || '', q: P.get('q') || '', tab: P.get('tab') || 'info',
    sheet: P.get('sheet') || '', dlg: P.get('dlg') || '', tip: P.has('tip'), err: P.has('err'), empty: P.has('empty'),
    load: P.has('load'), cond: P.get('cond') !== '0', view: P.get('view') || '', st: P.get('st') || '전체', kw: P.get('kw') || '',
    chartTable: P.has('ctable'), recent: [...DP.recent], under: P.get('under') || 'home',
    f: {}, ap: {}, open: {}, rsel: {}, chk: {}, sort: {}, md: false, step: +(P.get('step') || 1), day: 8, pop: null,
    side: P.has('side') ? P.get('side') === '1' : null, sideTop: new Set(['tpl', 'biz']), mc: ['영업1팀', '영업2팀'], up: null,
  };
  if (S.empty && !S.kw) S.kw = '없는거래처';
  const A = S.d === 'a';
  const root = document.documentElement;
  const body = document.body;
  const stack = [];
  const scr = () => (S.s === 'menu' ? S.under : S.s);   // 메뉴가 열려 있을 때 뒤에 있는 화면
  const isTab = () => window.innerWidth >= 720 && window.innerHeight >= 560;   // 태블릿 구조 (휴대폰 가로처럼 낮은 화면은 모바일 구조 유지 — CSS 미디어 조건과 같음)
  const isWide = () => window.innerWidth >= 1024;        // 가로 태블릿: 메뉴를 펼쳐 둠
  const sideOpen = () => (S.side === null ? isWide() : S.side);
  let toastTimer = 0;

  
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FILLED = new Set(['home', 'star', 'bell', 'user', 'doc', 'chart', 'folder', 'settings', 'check_circle', 'error', 'info', 'approval', 'team', 'pin']);
  const I = (name, cls = '', filled = false) => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}${filled && FILLED.has(name) ? '-fill' : ''}"/></svg>`;
  const ibtn = (icon, label, act, arg = '', o = {}) =>
    `<button type="button" class="ibtn ${o.cls || ''}" aria-label="${label}" data-act="${act}" data-arg="${arg}">${I(icon, '', o.filled)}${o.dot ? '<span class="dot" aria-hidden="true"></span>' : ''}</button>`;
  const btn = (label, kind, act, arg = '', icon = '', cls = '') =>
    `<button type="button" class="btn btn-${kind} ${cls}" data-act="${act}" data-arg="${arg}">${icon ? I(icon) : ''}<span>${label}</span></button>`;
  const TONE = { 대기: 'warn', 진행: 'primary', 승인: 'success', 완료: 'success', 반려: 'danger', 보류: 'neutral', 제출: 'primary', '작성 중': 'neutral',
    사용: 'success', 미사용: 'neutral', 재직: 'success', 휴직: 'warn', 퇴직: 'neutral', 알림: 'primary', 확인: 'warn', 오류: 'danger', 추가: 'primary', 삭제: 'danger' };
  const badge = (s) => `<span class="badge tone-${TONE[s] || 'neutral'}">${s}</span>`;
  const won = DP.won;
  const eok = (n) => { const e = Math.floor(n / 1e8), m = Math.round((n % 1e8) / 1e4); return (e ? `${e}억` : '') + (m ? ` ${won(m)}만` : '') + ' 원'; };
  const logo = () => `<span class="logo" aria-label="DevPack Mobile"><span class="logo-mark" aria-hidden="true">D</span><span class="logo-txt">DevPack<small>Mobile</small></span></span>`;
  const itemOf = (s) => DP.byScreen(s);

  
  function syncUrl() {
    const keep = new URLSearchParams();
    keep.set('d', S.d); keep.set('t', S.t); keep.set('s', S.s);
    ['th', 'pr'].forEach((k) => keep.delete(k)); if (window.DPTheme) new URLSearchParams(window.DPTheme.q()).forEach((v, k) => keep.set(k, v));   // 새로고침해도 테마 · 사용자 지정 컬러 유지
    if (S.s === 'list') { if (S.st !== '전체') keep.set('st', S.st); if (S.kw) keep.set('kw', S.kw); if (!S.cond) keep.set('cond', '0'); if (S.view) keep.set('view', S.view); }
    if (S.s === 'form' && S.tab !== 'info') keep.set('tab', S.tab);
    if (S.s === 't07' && S.step > 1) keep.set('step', S.step);
    if (S.s === 'menu') { if (A && S.sel) keep.set('sel', S.sel); if (!A && S.m) keep.set('m', S.m); if (S.under !== 'home') keep.set('under', S.under); }
    for (const k of ['qa', 'still', 'full', 'side']) if (P.has(k)) keep.set(k, P.get(k) || '1');
    history.replaceState(null, '', '?' + keep.toString());
    try { parent !== window && parent.postMessage({ dpState: { d: S.d, t: S.t, s: S.s } }, '*'); } catch (e) {  }
  }
  function go(screen, extra = {}) {
    if (screen === 'menu' && isTab()) { S.side = true; return render(); }   // 태블릿: 전체 메뉴 = 왼쪽 메뉴
    if (screen === S.s && !Object.keys(extra).length) return;
    if (!VIEWS[screen] && screen !== 'menu') return todo(screen);
    stack.push({ s: S.s, sel: S.sel, m: S.m });
    Object.assign(S, { sheet: '', dlg: '', tip: false, q: '', pop: null }, extra, { s: screen });
    if (screen === 't07' && !extra.step) S.step = 1;
    if (screen === 't05') S.md = false;
    if (!isWide() && isTab() && S.side) S.side = false;   // 세로 태블릿: 메뉴를 고르면 접는다
    render(); scrollTop();
  }
  function back() {
    if (S.pop) { S.pop = null; return renderLayer(); }
    if (S.sheet || S.dlg) { S.sheet = ''; S.dlg = ''; return renderLayer(); }
    if (S.s === 't07' && !isTab() && S.step > 1) { S.step -= 1; render(); return scrollTop(); }
    if (S.s === 't05' && !isTab() && S.md) { S.md = false; render(); return scrollTop(); }
    const prev = stack.pop();
    if (prev) Object.assign(S, prev); else S.s = S.s === 'form' ? 'list' : 'home';
    render(); scrollTop();
  }
  const scrollTop = () => { const c = document.querySelector('.content'); if (c) c.scrollTop = 0; };
  function toast(msg) {
    const el = document.getElementById('toast');
    el.innerHTML = `${I('check_circle', '', true)}<span>${msg}</span>`;
    const m = document.querySelector('.main'), ab = document.querySelector('.actionbar');
    const r = m ? m.getBoundingClientRect() : { left: 0, right: window.innerWidth };
    el.style.left = `${Math.round(r.left) + 16}px`; el.style.right = `${Math.round(window.innerWidth - r.right) + 16}px`;
    el.style.bottom = ab && !S.sheet && !S.pop ? `${Math.round(window.innerHeight - ab.getBoundingClientRect().top) + 12}px` : '';
    el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  const todo = (what) => toast(`${what ? what + ' — ' : ''}다음 단계 시안에서 만들 화면입니다`);
  function openItem(key) {
    const it = DP.byKey(key); if (!it) return;
    S.recent = [key, ...S.recent.filter((r) => r !== key)].slice(0, 8);
    if (!it.s) { toast(it.note ? it.note : it.device ? `${it.n} — 설치 앱(기기 기능)에서 동작하는 샘플이라 쇼케이스에서는 메뉴만 보여 줍니다` : `${it.n} — 서버 연동 샘플이라 쇼케이스에서는 메뉴만 보여 줍니다`); if (S.s === 'menu') renderLayer(); else render(); return; }
    if (S.s === 'menu') S.s = S.under;
    go(it.s);
  }

  
  const statusbar = () => `<div class="sb" aria-hidden="true"><span class="sb-time">08:55</span><span class="sb-ic">${I('signal')}${I('wifi')}${I('battery')}</span></div>`;
  const menuIcon = A ? 'menu' : 'grid';
  const themeLabel = () => (S.t === 'white' ? '블랙 테마로 바꾸기' : '화이트 테마로 바꾸기');
  const themeBtn = () => ibtn(S.t === 'white' ? 'moon' : 'sun', themeLabel(), 'theme', '', { cls: 'th-tog' });
  const titleOf = (s) => (s === 'list' ? '계약 현황' : s === 'form' ? '계약 상세' : (itemOf(s) || {}).title || '');
  function header() {
    if (scr() === 'login') return '';
    if (isTab()) {
      const open = sideOpen();
      return `<header class="hd hd-tab">${ibtn(open ? 'sidebar' : 'sidebar_open', open ? '메뉴 접기' : '메뉴 펼치기', 'side', '', { cls: 'side-tog' })}${open ? '' : logo()}
        <div class="hd-act">${themeBtn()}${ibtn('search', '통합 검색', 'todo', '통합 검색')}${ibtn('bell', '알림 3건', 'todo', '알림', { dot: true })}
        <button type="button" class="hd-user" data-act="todo" data-arg="내 정보"><span class="avatar" aria-hidden="true">${DP.user.initial}</span><span class="hd-user-t">${DP.user.name} ${DP.user.title}</span></button></div></header>`;
    }
    if (scr() === 'home') {
      return `<header class="hd hd-home">${logo()}<div class="hd-act">${themeBtn()}${ibtn('search', '통합 검색', 'todo', '통합 검색')}${ibtn('bell', '알림 3건', 'todo', '알림', { dot: true })}${ibtn(menuIcon, '전체 메뉴', 'menu')}</div></header>`;
    }
    const prev = stack.length ? stack[stack.length - 1].s : 'home';
    const backLabel = prev === 'home' || prev === 'menu' ? '홈' : titleOf(prev) || '이전';
    const backBtn = A ? ibtn('back', '뒤로', 'back', '', { cls: 'hd-back' })
      : `<button type="button" class="hd-back b-back" data-act="back" aria-label="뒤로 — ${backLabel}">${I('back')}<span>${backLabel}</span></button>`;
    const fav = DP.favorites.includes((itemOf(scr()) || {}).key);
    return `<header class="hd hd-work">${backBtn}<h1 class="hd-title">${titleOf(scr())}</h1><div class="hd-act">${themeBtn()}${ibtn('star', fav ? '즐겨찾기에서 빼기' : '즐겨찾기에 추가', 'fav', '', { filled: fav, cls: fav ? 'fav-on' : '' })}${ibtn(menuIcon, '전체 메뉴', 'menu')}</div></header>`;
  }
  const crumb = (it) => `<nav class="crumb" aria-label="현재 위치" data-cap>${(it ? DP.pathOf(it) : ['홈']).map((p, i, a) => i === a.length - 1 ? `<b>${p}</b>` : `<span>${p}</span>${I('right', 'crumb-sep')}`).join('')}</nav>`;
  function pageHead(v) {
    const it = itemOf(scr());
    const kind = it ? `<span class="ph-kind" data-cap>${it.src === 'n' || DP.menu.find((t) => t.id === it.top).src === 'n' ? '새 제안 · ' : ''}${it.kind}</span>` : '';
    if (isTab()) return `<div class="ph"><div class="ph-t">${crumb(it)}<div class="ph-row"><h2 class="ph-title">${v.title}</h2>${kind}</div></div>${v.actions && v.actions.length ? `<div class="ph-act">${actBtns(v.actions, true)}</div>` : ''}</div>`;
    return A ? `<div class="ph ph-m">${crumb(it)}</div>` : `<div class="ph ph-m">${crumb(it)}<h2 class="large-title">${v.title}</h2></div>`;
  }
  const actBtns = (acts, tab) => acts.map((a) => {
    if (!tab && !A && a.k !== 'primary') return `<button type="button" class="ab-tool${a.k === 'danger' ? ' ab-danger' : ''}" data-act="${a.act}" data-arg="${a.arg || ''}">${I(a.icon)}<span data-cap>${a.l}</span></button>`;
    return btn(a.l, a.k, a.act, a.arg || '', a.icon && (A || tab) ? a.icon : '', a.k === 'primary' && !tab ? 'btn-grow' : '');
  }).join('');

  
  function home() {
    const u = DP.user;
    const greet = A
      ? `<section class="sec greet"><p class="greet-date" data-cap>${DP.today}</p><h2 class="greet-name">${u.name} ${u.title}님, 오늘 처리할 업무가 <em>10건</em> 있습니다</h2><p class="greet-meta" data-cap>${u.dept} · 최근 접속 ${u.lastLogin}</p></section>`
      : `<section class="sec greet"><p class="greet-date" data-cap>${DP.today}</p><h2 class="large-title">홈</h2>
         <button type="button" class="profile" data-act="todo" data-arg="내 정보"><span class="avatar" aria-hidden="true">${u.initial}</span><span class="profile-txt"><b>${u.name} ${u.title}</b><span>${u.dept} · 오늘 처리할 업무 10건</span></span>${I('right', 'chev')}</button></section>`;
    const goAct = (g) => (VIEWS[g] ? 'go' : 'todo');
    const kpis = DP.kpi.map((k) => `<button type="button" class="kpi tone-${k.tone}${k.unit === '%' ? ' kpi-hero' : ''}" data-act="${goAct(k.go)}" data-arg="${k.go}">
        <span class="kpi-ic" aria-hidden="true">${I(k.icon)}</span><span class="kpi-label">${k.label}</span>
        <span class="kpi-val"><b>${k.value}</b><span class="unit">${k.unit}</span></span><span class="kpi-note" data-cap>${k.note}</span>${k.alert ? '<span class="kpi-dot" aria-hidden="true"></span>' : ''}${k.unit === '%' ? `<span class="kpi-bar" aria-hidden="true"><i style="width:${k.value}%"></i></span>` : ''}</button>`).join('');
    const shortcuts = DP.shortcuts.map((c) => `<button type="button" class="sc" data-act="${goAct(c.go)}" data-arg="${c.go}"><span class="sc-ic" aria-hidden="true">${I(c.icon)}</span><span class="sc-label">${c.label}</span></button>`).join('');
    const appr = DP.approvals.map((a) => `<li><button type="button" class="row" data-act="go" data-arg="t02"><span class="row-main"><b>${a.title}</b><span class="row-sub">${a.type} · ${a.who} · ${a.date}</span></span>${badge(a.status)}${A ? '' : I('right', 'chev')}</button></li>`).join('');
    const notices = DP.notices.map((n) => `<li><button type="button" class="row" data-act="todo" data-arg="공지사항 상세"><span class="row-main"><b class="one-line">${n.title}</b><span class="row-sub">${n.cat} · ${n.date}</span></span>${n.isNew ? '<span class="badge tone-primary">새 글</span>' : ''}${A ? '' : I('right', 'chev')}</button></li>`).join('');
    const team = `<button type="button" class="team" data-act="todo" data-arg="조직도"><span class="av-stack" aria-hidden="true">${DP.team.members.map((m) => `<span class="av">${m}</span>`).join('')}</span><span class="team-txt"><b>${DP.team.name} ${DP.team.count}명</b><span>오늘 휴가 1명 · 외근 2명</span></span>${I('right', 'chev')}</button>`;
    const sec = (title, more, inner, cls = '', moreGo = '') => `<section class="sec ${cls}"><div class="sec-hd"><h3>${title}</h3>${more ? `<button type="button" class="more" data-act="${moreGo ? 'go' : 'todo'}" data-arg="${moreGo || title}">${more}${A ? '' : I('right')}</button>` : ''}</div>${inner}</section>`;
    return { title: '홈', body: `${greet}
      ${sec('업무 현황', '', `<div class="kpi-grid">${kpis}</div>`, 'sec-kpi')}
      ${sec('바로가기', '편집', `<div class="sc-grid">${shortcuts}</div>`, 'sec-sc')}
      ${sec('신청 · 결재 현황', '전체', `<ul class="list">${appr}</ul>`, 'sec-appr', 't02')}
      ${sec('판매 현황', '', chart(), 'sec-chart')}
      ${sec('공지사항', '전체', `<ul class="list">${notices}</ul>`, 'sec-notice')}
      ${sec('우리 팀', '', team, 'sec-team')}
      <p class="foot" data-cap>시연용 가상 데이터 · 홈 구성: 바로가기 4종 · 판매 현황 · 계약 현황 · 게시판</p>` };
  }
  function chart() {
    const c = DP.chart, max = 60, peak = c.sales.indexOf(Math.max(...c.sales));
    if (S.chartTable) {
      return `<div class="chart-top">${legend()}<button type="button" class="link" data-act="ctable">차트로 보기</button></div>
        <table class="tbl tbl-chart"><thead><tr><th>월</th><th class="num">매출</th><th class="num">매입</th></tr></thead><tbody>
        ${c.months.map((m, i) => `<tr><td>${m}${i === 5 ? ' (8일까지)' : ''}</td><td class="num">${c.sales[i]}억</td><td class="num">${c.purchase[i]}억</td></tr>`).join('')}</tbody></table>`;
    }
    const groups = c.months.map((m, i) => `<button type="button" class="bar-g" data-act="bartip" data-arg="${i}" aria-label="${m} 매출 ${c.sales[i]}억 원, 매입 ${c.purchase[i]}억 원">
        <span class="bars"><span class="bar s1${i === 5 ? ' partial' : ''}" style="height:${(c.sales[i] / max) * 100}%">${i === peak ? `<span class="bar-v" data-cap>${c.sales[i]}</span>` : ''}</span><span class="bar s2${i === 5 ? ' partial' : ''}" style="height:${(c.purchase[i] / max) * 100}%"></span></span>
        <span class="bar-x" data-cap>${m}</span></button>`).join('');
    return `<div class="chart-top">${legend()}<button type="button" class="link" data-act="ctable">표로 보기</button></div>
      <div class="chart" role="group" aria-label="최근 6개월 매출액과 매입액 (단위 억 원)">
        <div class="grid-y" aria-hidden="true">${[60, 40, 20, 0].map((v) => `<span data-cap>${v}</span>`).join('')}</div>
        <div class="plot">${groups}<div class="tip" id="bartip" hidden></div></div>
      </div>
      <p class="chart-note" data-cap>단위 억 원 · 10월 매출 51.8억 원이 최근 6개월 최고 · 12월은 8일까지 집계</p>`;
  }
  const legend = () => `<span class="legend" data-cap><span><i class="sw s1"></i>매출</span><span><i class="sw s2"></i>매입</span></span>`;

  
  const curKey = () => (itemOf(S.under) || {}).key;
  const itemLine = (it, cls = 'mi') => {
    const cur = it.key === curKey(), fav = DP.favorites.includes(it.key);
    return `<li><button type="button" class="${cls}${cur ? ' cur' : ''}${it.s ? '' : ' off'}" data-act="open" data-arg="${it.key}" ${cur ? 'aria-current="page"' : ''}>${cls === 'row' ? `<span class="tile" aria-hidden="true">${I(it.icon)}</span>` : ''}<span class="mi-t"><b>${it.n}</b><small data-cap>${it.kind}</small></span>${cur ? '<span class="badge tone-primary">현재</span>' : ''}${fav && !cur ? I('star', 'mi-star', true) : ''}${it.s ? (cls === 'row' && !cur ? I('right', 'chev') : '') : '<span class="badge tone-neutral">앱</span>'}</button></li>`;
  };
  function menuView() {
    const u = DP.user;
    const top = `<div class="mn-top"><span class="avatar" aria-hidden="true">${u.initial}</span><span class="mn-user"><b>${u.name} ${u.title}</b><span data-cap>${u.dept} · 접속 ${u.lastLogin.slice(11)}</span></span>
      ${ibtn('logout', '로그아웃', 'go', 'login')}${ibtn('home', '홈으로', 'go', 'home')}${ibtn('close', '메뉴 닫기', 'back')}</div>`;
    const search = `<label class="search mn-search">${I('search')}<input type="search" placeholder="메뉴 이름 검색" value="${esc(S.q)}" data-in="q" aria-label="메뉴 검색"></label>`;
    const quick = `<div class="mn-quick">${[['user', '내 정보', 'todo'], ['language', '언어 설정', 'todo'], [S.t === 'white' ? 'moon' : 'sun', '테마 설정', 'theme']]
      .map(([ic, l, act]) => `<button type="button" class="mq" data-act="${act}" data-arg="${l}">${I(ic)}<span>${l}</span></button>`).join('')}</div>`;
    const recent = `<div class="mn-recent"><div class="mn-h"><h3>최근 사용 메뉴</h3>${S.recent.length ? '<button type="button" class="more" data-act="clearRecent">전체 삭제</button>' : ''}</div>
      ${S.recent.length ? `<div class="chips">${S.recent.map((k) => DP.byKey(k)).map((it) => `<button type="button" class="chip${it.key === curKey() ? ' cur' : ''}" data-act="open" data-arg="${it.key}">${it.n}</button>`).join('')}</div>` : '<p class="mn-empty" data-cap>최근 사용한 메뉴가 없습니다</p>'}</div>`;
    if (S.q) return `<div class="mn">${top}${search}${searchResults()}</div>`;
    return A ? `<div class="mn">${top}${search}${quick}${recent}${menuA()}</div>` : `<div class="mn">${S.m ? menuBDrill() : top + menuBRoot(search, quick, recent)}</div>`;
  }
  function searchResults() {
    const hits = DP.allItems.filter((it) => (it.n + it.title + it.kind + it.group).includes(S.q));
    if (!hits.length) return emptyState('search', `「${esc(S.q)}」 메뉴가 없습니다`, '메뉴 이름을 짧게 입력해 보세요', '');
    return `<p class="mn-count" data-cap>메뉴 ${hits.length}개</p><ul class="list mn-hits">${hits.map((it) => `<li><button type="button" class="row" data-act="open" data-arg="${it.key}">${I(it.icon, 'row-ic')}<span class="row-main"><b>${it.n.replace(S.q, `<mark>${S.q}</mark>`)}</b><span class="row-sub">${DP.pathOf(it).slice(0, 2).join(' › ')} · ${it.kind}</span></span>${it.s ? I('right', 'chev') : '<span class="badge tone-neutral">앱</span>'}</button></li>`).join('')}</ul>`;
  }
  function menuA() {
    const sel = S.sel || (itemOf(S.under) || {}).top || 'tpl';
    const left = [{ id: 'fav', name: '즐겨찾기', icon: 'star' }, ...DP.menu].map((t) =>
      `<li><button type="button" class="mt${sel === t.id ? ' on' : ''}" data-act="sel" data-arg="${t.id}" aria-current="${sel === t.id}">${I(t.icon, '', sel === t.id)}<span>${t.name}</span></button></li>`).join('');
    let right;
    if (sel === 'fav') right = `<h4 class="mg">즐겨찾기 <span class="badge tone-neutral">새 제안</span></h4><ul class="mi-list">${DP.favorites.map((k) => itemLine(DP.byKey(k))).join('')}</ul>`;
    else {
      const t = DP.menu.find((x) => x.id === sel);
      right = (t.src === 'n' ? '<p class="mn-note" data-cap>기존 제품에 없는 업무 예시 (새 제안)</p>' : '') + t.groups.map((g) => `<h4 class="mg">${g.name}</h4><ul class="mi-list">${g.items.map((it) => itemLine(it)).join('')}</ul>`).join('');
    }
    return `<div class="mn-tree"><ul class="mn-left" aria-label="대분류">${left}</ul><div class="mn-right">${right}</div></div>`;
  }
  function menuBRoot(search, quick, recent) {
    const favs = DP.favorites.map((k) => DP.byKey(k)).map((it) => `<li><button type="button" class="row" data-act="open" data-arg="${it.key}">${I('star', 'row-ic star', true)}<span class="row-main"><b>${it.title}</b><span class="row-sub">${it.n} · ${it.kind}</span></span>${it.key === curKey() ? '<span class="badge tone-primary">현재</span>' : I('right', 'chev')}</button></li>`).join('');
    const tops = DP.menu.map((t) => `<li><button type="button" class="row" data-act="drill" data-arg="${t.id}"><span class="tile tile-${t.id}" aria-hidden="true">${I(t.icon)}</span><span class="row-main"><b>${t.name}</b>${t.src === 'n' ? '<span class="row-sub">새 제안</span>' : ''}</span><span class="row-val" data-cap>${t.groups.reduce((s, g) => s + g.items.length, 0)}</span>${I('right', 'chev')}</button></li>`).join('');
    const settings = `<li><button type="button" class="row" data-act="todo" data-arg="내 정보"><span class="tile" aria-hidden="true">${I('user')}</span><span class="row-main"><b>내 정보</b></span>${I('right', 'chev')}</button></li>
      <li><button type="button" class="row" data-act="todo" data-arg="언어 설정"><span class="tile" aria-hidden="true">${I('language')}</span><span class="row-main"><b>언어 설정</b></span><span class="row-val">한국어</span>${I('right', 'chev')}</button></li>
      <li class="tog"><span class="tile" aria-hidden="true">${I('moon')}</span><span class="row-main"><b>블랙 테마</b></span><button type="button" role="switch" aria-checked="${S.t === 'black'}" aria-label="블랙 테마" class="switch" data-act="theme"><span></span></button></li>`;
    return `<h2 class="large-title">전체 메뉴</h2>${search}${recent}
      <div class="mn-h"><h3>업무 메뉴</h3></div><ul class="list inset">${tops}</ul>
      <div class="mn-h"><h3>즐겨찾기</h3><span class="badge tone-neutral">새 제안</span></div><ul class="list inset">${favs}</ul>
      <div class="mn-h"><h3>설정</h3></div><ul class="list inset">${settings}</ul>`;
  }
  function menuBDrill() {
    const t = DP.menu.find((x) => x.id === S.m);
    return `<div class="mn-nav"><button type="button" class="hd-back b-back" data-act="drill" data-arg="" aria-label="뒤로 — 전체 메뉴">${I('back')}<span>전체 메뉴</span></button>${ibtn('close', '메뉴 닫기', 'back')}</div>
      <h2 class="large-title">${t.name}</h2>${t.src === 'n' ? '<p class="mn-note" data-cap>기존 제품에 없는 업무 예시 (새 제안)</p>' : ''}
      ${t.groups.map((g) => `<div class="mn-h"><h3>${g.name}</h3></div><ul class="list inset">${g.items.map((it) => itemLine(it, 'row')).join('')}</ul>`).join('')}`;
  }

  
  function sidebar() {
    if (!isTab() || S.s === 'login') return '';
    const open = sideOpen(), cur = curKeyScreen();
    if (!open) {
      if (!A) return '';
      return `<aside class="side side-rail" aria-label="업무 메뉴">${ibtn('dashboard', '홈 대시보드', 'go', 'home', { cls: scr() === 'home' ? 'on' : '' })}${DP.menu.map((t) => ibtn(t.icon, t.name, 'sideTop', t.id, { cls: (itemOf(scr()) || {}).top === t.id ? 'on' : '' })).join('')}</aside>`;
    }
    const tops = DP.menu.map((t) => {
      const o = S.sideTop.has(t.id);
      return `<div class="side-sec"><button type="button" class="side-top${o ? ' open' : ''}" data-act="sideTop" data-arg="${t.id}" aria-expanded="${o}">${I(t.icon)}<span>${t.name}</span>${t.src === 'n' ? '<span class="side-new" data-cap>제안</span>' : ''}${I(o ? 'up' : 'down', 'chev')}</button>
        ${o ? t.groups.map((g) => `<p class="side-g" data-cap>${g.name}</p>${g.items.map((it) => `<button type="button" class="side-i${it.key === cur ? ' cur' : ''}${it.s ? '' : ' off'}" data-act="open" data-arg="${it.key}"${it.key === cur ? ' aria-current="page"' : ''}><span>${it.n}</span>${it.s ? '' : '<small data-cap>앱</small>'}</button>`).join('')}`).join('') : ''}</div>`;
    }).join('');
    return `${!isWide() ? '<div class="side-scrim" data-act="side"></div>' : ''}<aside class="side" aria-label="업무 메뉴"><div class="side-hd">${logo()}</div><div class="side-bd">
      <button type="button" class="side-home${scr() === 'home' ? ' on' : ''}" data-act="go" data-arg="home">${I('dashboard')}<span>홈 대시보드</span></button>
      <p class="side-h" data-cap>업무 메뉴</p>${tops}</div></aside>`;   // 로고 머리(side-hd)는 고정, 메뉴 목록(side-bd)만 스크롤 — 스크롤바가 로고 칸까지 올라오지 않는다 (2026-12-10)
  }
  const curKeyScreen = () => (itemOf(scr()) || {}).key;

  
  const F = () => (S.f[scr()] = S.f[scr()] || {});
  const AP = () => S.ap[scr()] || {};
  const RANGE = { '1개월': '2026-11-08 ~ 2026-12-08', '3개월': '2026-09-08 ~ 2026-12-08', '6개월': '2026-06-08 ~ 2026-12-08', 올해: '2026-01-01 ~ 2026-12-08' };
  const rangeText = (k) => (isTab() ? RANGE[k] : RANGE[k].replace(/20(\d\d)-(\d\d)-(\d\d)/g, '$1.$2.$3'));
  function cond(fields) {
    const v = F(), id = (k) => `f-${scr()}-${k}`;
    const ctl = (f) => {
      const val = v[f.k] ?? f.def ?? '';
      if (f.t === 'text') return `<input class="inp" id="${id(f.k)}" data-f="${f.k}" value="${esc(val)}" placeholder="${f.ph || ''}"${f.l ? '' : ` aria-label="${f.ph}"`}>`;
      if (f.t === 'select') return `<button type="button" class="inp inp-sel" id="${id(f.k)}" data-act="pick" data-arg="${f.k}"><span>${val || f.opts[0]}</span>${I('down')}</button>`;
      if (f.t === 'range') return `<button type="button" class="inp inp-sel inp-range" id="${id(f.k)}" data-act="pick" data-arg="${f.k}"><span>${rangeText(val || f.def || '3개월')}</span>${I('calendar')}</button>`;
      if (f.t === 'lookup') return `<div class="inp-grp"><input class="inp" id="${id(f.k)}" data-f="${f.k}" value="${esc(val)}" placeholder="${f.ph || ''}"><button type="button" class="btn btn-secondary btn-sq" data-act="lookup" data-arg="${f.k}|${f.what}" aria-label="${f.l} 찾기">${I('search')}</button></div>`;
      if (f.t === 'radio') return `<div class="segc" role="radiogroup" aria-label="${f.l}">${f.opts.map((o) => `<button type="button" role="radio" aria-checked="${(val || f.opts[0]) === o}" class="segc-i${(val || f.opts[0]) === o ? ' on' : ''}" data-act="fset" data-arg="${f.k}|${o}">${o}</button>`).join('')}</div>`;
      if (f.t === 'check') return `<label class="check"><input type="checkbox" data-fc="${f.k}" ${val ? 'checked' : ''}><span class="cb" aria-hidden="true">${I('check')}</span>${f.l}</label>`;
      return '';
    };
    const open = isTab() || S.open[scr()] !== false;
    if (!open) {
      const sum = fields.map((f) => { const x = v[f.k] ?? f.def; return x && x !== (f.opts || [])[0] ? (f.t === 'range' ? rangeText(x) : f.t === 'check' ? f.l : x) : ''; }).filter(Boolean).join(' · ') || '전체 조건';
      return `<button type="button" class="cond-sum cnd-sum" data-act="cfold" aria-expanded="false"><span class="cnd-sum-t">${I('filter')}<span>${esc(sum)}</span></span><span class="cond-open">조건 변경 ${I('down')}</span></button>`;
    }
    return `<section class="cnd" aria-label="조회 조건">${fields.map((f) => f.t === 'check' ? `<div class="cf cf-check">${ctl(f)}</div>`
      : `<div class="cf${f.wide ? ' cf-wide' : ''}${f.t === 'range' ? ' cf-range' : ''}${f.t === 'radio' ? ' cf-radio' : ''}"><label class="cf-l" for="${id(f.k)}">${f.l}</label><div class="cf-c">${ctl(f)}</div></div>`).join('')}
      ${isTab() ? '' : `<button type="button" class="cnd-fold" data-act="cfold" aria-expanded="true">${I('up')}<span>조건 접기</span></button>`}</section>`;
  }
  function grid(cols, rows, o = {}) {
    const key = o.key || ((r, i) => i), sel = o.sel, chk = o.chk;
    const so = S.sort[scr()];
    if (so) { const c = cols.find((x) => x.k === so.k); rows = [...rows].sort((a, b) => { const x = c.v ? c.v(a) : a[c.k], y = c.v ? c.v(b) : b[c.k]; return (x > y ? 1 : x < y ? -1 : 0) * so.dir; }); }
    if (!rows.length) return emptyState('empty', o.emptyT || '조회된 데이터가 없습니다', '조건을 바꿔 다시 조회해 보세요', btn('조건 초기화', 'secondary', 'creset', '', 'reset'));
    const cell = (c, r) => { const v = c.v ? c.v(r) : r[c.k]; return c.badge ? badge(v) : c.num ? won(v) : esc(v); };
    const isDate = (c) => c.date || /^\d{4}[-.]\d{2}[-.]\d{2}$/.test(String(c.v ? c.v(rows[0]) : rows[0][c.k]));
    const al = (c) => (c.num ? 'num' : c.badge || isDate(c) ? 'ctr' : '');
    if (isTab() && !o.mobileOnly) {
      return `<div class="dg-wrap"><table class="dg"><thead><tr>${chk ? `<th class="dg-ck"><label class="check"><input type="checkbox" data-act="chkAll" ${rows.length && rows.every((r, i) => chk.has(key(r, i))) ? 'checked' : ''} aria-label="전체 선택"><span class="cb" aria-hidden="true">${I('check')}</span></label></th>` : ''}
        ${cols.filter((c) => !c.mOnly).map((c) => `<th class="${al(c)}${c.opt ? ' dg-opt' : ''}"${c.w ? ` style="width:${c.w}"` : ''}>${o.sort === false ? c.l : `<button type="button" class="dg-sort${so && so.k === c.k ? ' on' : ''}" data-act="sort" data-arg="${c.k}">${c.l}${so && so.k === c.k ? I(so.dir > 0 ? 'arrow_up' : 'arrow_down') : ''}</button>`}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r, i) => { const k = key(r, i); return `<tr class="${sel === k ? 'on' : ''}${r._st ? ' st-' + (r._st === '삭제' ? 'del' : 'add') : ''}"${o.act ? ` data-act="${o.act}" data-arg="${k}" tabindex="0"` : ''}${sel === k ? ' aria-selected="true"' : ''}>
          ${chk ? `<td class="dg-ck"><label class="check"><input type="checkbox" data-ck="${k}" ${chk.has(k) ? 'checked' : ''} aria-label="선택"><span class="cb" aria-hidden="true">${I('check')}</span></label></td>` : ''}
          ${cols.filter((c) => !c.mOnly).map((c) => `<td class="${al(c)}${isDate(c) ? ' td-date' : ''}${c.main ? ' td-main' : ''}${c.code ? ' td-code' : ''}${c.opt ? ' dg-opt' : ''}">${cell(c, r)}${c.main && r._st ? ' ' + badge(r._st) : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
    }
    const main = cols.find((c) => c.main), subs = cols.filter((c) => c.sub), end = cols.find((c) => c.end), endB = cols.find((c) => c.endB);
    return `<ul class="dl">${rows.map((r, i) => { const k = key(r, i);
      return `<li class="${sel === k ? 'on' : ''}${r._st ? ' st-' + (r._st === '삭제' ? 'del' : 'add') : ''}">${chk ? `<label class="check dl-ck"><input type="checkbox" data-ck="${k}" ${chk.has(k) ? 'checked' : ''} aria-label="${esc(r[main.k])} 선택"><span class="cb" aria-hidden="true">${I('check')}</span></label>` : ''}
        <button type="button" class="dl-row"${o.act ? ` data-act="${o.act}" data-arg="${k}"` : ' data-act="noop"'}><span class="dl-main"><b>${cell(main, r)}${r._st ? ' ' + badge(r._st) : ''}</b><span class="dl-sub">${subs.map((c) => cell(c, r)).join(' · ')}</span></span>
        <span class="dl-end">${end ? `<b class="num">${cell(end, r)}</b>` : ''}${endB ? badge(endB.v ? endB.v(r) : r[endB.k]) : ''}</span>${o.act && !A ? I('right', 'chev') : ''}</button></li>`; }).join('')}</ul>`;
  }
  const listHead = (title, n, extra = '') => `<div class="lh"><h3 class="lh-t">${title}<span class="lh-n" data-cap>${S.load ? '조회 중' : `${n}건`}</span></h3>${extra}</div>`;
  const qActs = (more = []) => [...more, { l: '초기화', k: 'secondary', act: 'creset', icon: 'reset', round: true }, { l: '조회', k: 'primary', act: 'q', icon: 'search' }];
  const has = (v, q) => !q || String(v).toLowerCase().includes(String(q).toLowerCase());
  const pickOk = (v, x) => !x || x === '전체' || v === x;
  const loading = () => `<div class="loading" role="status"><span class="spin" aria-hidden="true"></span><span>데이터를 불러오는 중입니다</span></div>${[1, 2].map(() => '<div class="skel"><i></i><i></i><i></i></div>').join('')}`;

  
  const t01 = () => {
    const a = AP(), rows = DP.screens.map((r, i) => ({ ...r, i })).filter((r) => pickOk(r.gb, a.gb) && has(r.id, a.id) && has(r.nm, a.nm));
    const cols = [{ k: 'gb', l: '화면구분', w: '96px', sub: true }, { k: 'id', l: '화면ID', code: true, sub: true, w: '130px' }, { k: 'nm', l: '화면명', main: true },
      { k: 'use', l: '사용여부', badge: true, endB: true, w: '96px' }, { k: 'rank', l: 'Rank', num: true, w: '72px', opt: true }];
    return { title: '화면 목록', actions: qActs(),
      body: `${cond([{ k: 'gb', l: '화면구분', t: 'select', opts: ['전체', '화면', '팝업', '포틀릿'] }, { k: 'id', l: '화면ID', t: 'text', ph: '예: SCR-001' }, { k: 'nm', l: '화면명', t: 'text', ph: '화면 이름' }])}
        <section class="dsec">${listHead('업무화면 목록', rows.length, `<span class="lh-hint" data-cap>행을 누르면 상세 팝업</span>`)}${S.load ? loading() : grid(cols, rows, { key: (r) => r.i, act: 'pop', sel: S.rsel.t01 })}</section>` };
  };
  
  const t02 = () => {
    const a = AP(), chk = (S.chk.t02 = S.chk.t02 || new Set());
    const rows = DP.employees.filter((r) => has(r.nm + r.no, a.emp) && has(r.deptNm, a.dept) && pickOk(r.auth, a.auth) && pickOk(r.work, a.work));
    const cols = [{ k: 'no', l: '사원번호', code: true, sub: true, w: '120px' }, { k: 'nm', l: '사원명', main: true, w: '100px' }, { k: 'deptNm', l: '부서', sub: true }, { k: 'pos', l: '직위', sub: true, w: '72px', opt: true },
      { k: 'auth', l: '권한' }, { k: 'work', l: '재직여부', badge: true, w: '96px' }, { k: 'st', l: '승인 상태', badge: true, endB: true, w: '104px' }];
    const n = rows.filter((r) => chk.has(r.no)).length;
    return { title: '사원 권한 승인', actions: [{ l: '반려', k: 'danger', act: 'appr', arg: '반려', icon: 'reject' }, { l: `승인${n ? ' ' + n + '명' : ''}`, k: 'primary', act: 'appr', arg: '승인', icon: 'approve' }],
      body: `${cond([{ k: 'emp', l: '사원', t: 'lookup', what: 'emp', ph: '사원명 · 사원번호' }, { k: 'dept', l: '부서', t: 'lookup', what: 'dept', ph: '부서명' },
        { k: 'auth', l: '권한', t: 'select', opts: ['전체', '일반 사용자', '부서 관리자', '시스템 관리자'] }, { k: 'work', l: '재직여부', t: 'select', opts: ['전체', '재직', '휴직', '퇴직'] }])}
        ${isTab() ? `<div class="cnd-go">${btn('초기화', 'secondary', 'creset', '', 'reset')}${btn('조회', 'secondary', 'q', '', 'search')}</div>` : `<div class="cnd-go">${btn('조회', 'secondary', 'q', '', 'search', 'btn-block')}</div>`}
        <section class="dsec">${listHead('사원 목록', rows.length, `<span class="lh-hint" data-cap>${n ? `${n}명 선택` : '승인 · 반려할 사원을 고르세요'}</span>`)}${S.load ? loading() : grid(cols, rows, { key: (r) => r.no, chk, act: 'ckRow' })}</section>` };
  };
  
  const t03 = () => {
    const a = AP(), rows = DP.messages.map((r, i) => ({ ...r, i, seq: i + 1 })).filter((r) => has(r.cd, a.cd) && pickOk(r.gb, a.gb) && has(r.ko + r.en, a.msg));
    const cols = [{ k: 'seq', l: '순번', num: true, w: '64px' }, { k: 'cd', l: '메시지 코드', code: true, sub: true, w: '128px' }, { k: 'gb', l: '메시지 유형', sub: true, w: '112px' },
      { k: 'ko', l: '메시지', main: true }, { k: 'use', l: '사용여부', badge: true, endB: true, w: '96px' }];
    return { title: '메시지 목록', actions: qActs([{ l: '신규', k: 'secondary', act: 'pop', arg: 'new', icon: 'add' }]),
      body: `${cond([{ k: 'cd', l: '메시지 코드', t: 'text', ph: 'MSG0001' }, { k: 'gb', l: '메시지 유형', t: 'select', opts: ['전체', '알림', '확인', '오류'] }, { k: 'msg', l: '메시지', t: 'text', ph: '메시지 내용' }])}
        <section class="dsec">${listHead('메시지 목록', rows.length, '<span class="lh-hint" data-cap>행을 누르면 입력 팝업</span>')}${S.load ? loading() : grid(cols, rows, { key: (r) => r.i, act: 'pop', sel: S.rsel.t03 })}</section>` };
  };
  
  const t04 = () => {
    const a = AP(), from = { '1개월': '2026-11-08', '3개월': '2026-09-08', '6개월': '2026-06-08', 올해: '2026-01-01' }[a.period || '3개월'];
    const rows = DP.quotes.map((r, i) => ({ ...r, i })).filter((r) => has(r.user, a.user) && has(r.no, a.no) && r.dt >= from && pickOk(r.keep, a.keep));
    if (!S.sort.t04) S.sort.t04 = { k: 'dt', dir: -1 };
    const cols = [{ k: 'user', l: '사용자', sub: true, w: '88px' }, { k: 'no', l: '견적번호', code: true, sub: true, w: '124px' }, { k: 'dt', l: '견적일', sub: true, w: '112px' },
      { k: 'client', l: '거래처', main: true }, { k: 'amt', l: '견적 금액(원)', num: true, end: true, w: '140px' }, { k: 'st', l: '견적상태', badge: true, endB: true, w: '100px' }, { k: 'prog', l: '진행상태', w: '92px', opt: true }, { k: 'keep', l: '보관여부', w: '92px', opt: true }];
    const so = S.sort.t04, sortName = { dt: '견적일', amt: '금액', client: '거래처' }[so.k] || cols.find((c) => c.k === so.k).l;
    return { title: '사용자 견적 현황', actions: qActs(),
      body: `${cond([{ k: 'user', l: '사용자', t: 'lookup', what: 'user', ph: '사용자 이름' }, { k: 'no', l: '견적번호', t: 'text', ph: 'Q-2026-' }, { k: 'period', l: '견적일', t: 'range', def: '3개월', wide: true },
        { k: 'keep', l: '보관여부', t: 'radio', opts: ['전체', '보관', '미보관'] }])}
        <section class="dsec">${listHead('사용자 견적 현황', rows.length, isTab() ? '<span class="lh-hint" data-cap>머리글을 눌러 정렬</span>' : `<button type="button" class="lh-sort" data-act="pick" data-arg="_sort">${I('sort')}<span>${sortName} ${so.dir > 0 ? '오름차순' : '내림차순'}</span></button>`)}
        ${S.load ? loading() : grid(cols, rows, { key: (r) => r.i, act: 'pop', sel: S.rsel.t04 })}
        ${rows.length ? `<p class="dsum" data-cap>합계 <b class="num">${won(rows.reduce((s, r) => s + r.amt, 0))}원</b> · 승인 ${rows.filter((r) => r.st === '승인').length}건</p>` : ''}</section>` };
  };
  
  const t05 = () => {
    const a = AP(), groups = DP.codeGroups.map((g, i) => ({ ...g, i, _st: g._st })).filter((g) => has(g.id, a.id) && has(g.nm, a.nm) && (a.del || g.use !== '미사용'));
    const sel = S.rsel.t05 ?? 0, g = DP.codeGroups[sel];
    const mCols = [{ k: 'id', l: '코드ID', code: true, sub: true, w: '96px' }, { k: 'nm', l: '코드명', main: true }, { k: 'use', l: '사용', badge: true, endB: true, w: '84px' }, { k: 'desc', l: '설명', sub: true, opt: true }];
    const dCols = [{ k: 'id', l: '코드ID', code: true, sub: true, w: '84px' }, { k: 'nm', l: '코드명', main: true }, { k: 'seq', l: '순서', num: true, end: true, w: '64px' }, { k: 'use', l: '사용', badge: true, w: '80px' }];
    const rowBtns = (which) => `<div class="rb">${btn('행추가', 'ghost', 'rowAdd', which, 'add')}${btn('행삭제', 'ghost', 'rowDel', which, 'minus')}</div>`;
    const master = `<section class="dsec md-a">${listHead('코드 그룹', groups.length, rowBtns('m'))}${grid(mCols, groups, { key: (r) => r.i, act: 'mdSel', sel })}</section>`;
    const detail = `<section class="dsec md-b">${listHead(`${g.nm} 코드`, g.codes.length, rowBtns('d'))}${grid(dCols, g.codes.map((c, i) => ({ ...c, i })), { key: (r) => r.i, act: 'dSel', sel: S.rsel.t05d })}</section>`;
    const condHtml = cond([{ k: 'id', l: '코드ID', t: 'text', ph: 'CM001' }, { k: 'nm', l: '코드명', t: 'text', ph: '코드 그룹 이름' }, { k: 'del', l: '삭제(미사용) 포함', t: 'check' }]);
    let body;
    if (isTab()) body = `${condHtml}<div class="split split-md">${master}${detail}</div>`;
    else body = S.md ? `<div class="md-crumb"><button type="button" class="link" data-act="mdBack">${I('chevron_left')}<span>코드 그룹</span></button><span data-cap>${g.id}</span></div>${detail}` : `${condHtml}${master}<p class="dsum" data-cap>그룹을 누르면 하위 코드로 이동합니다</p>`;
    return { title: '공통코드 관리', actions: [{ l: '초기화', k: 'secondary', act: 'creset', icon: 'reset', round: true }, { l: '조회', k: 'secondary', act: 'q', icon: 'search' }, { l: '저장', k: 'primary', act: 'mdSave', icon: 'save' }], body };
  };
  
  const t06 = () => {
    const a = AP(), groups = DP.menuGroups.map((g, i) => ({ ...g, i })).filter((g) => has(g.cd, a.cd) && has(g.nm, a.nm));
    const sel = S.rsel.t06 ?? 0, g = DP.menuGroups[sel];
    const mCols = [{ k: 'seq', l: '순번', num: true, w: '64px' }, { k: 'cd', l: '메뉴그룹 코드', code: true, sub: true }, { k: 'nm', l: '메뉴그룹 명', main: true }, { k: 'use', l: '사용여부', badge: true, endB: true, w: '96px' }];
    const dCols = [{ k: 'no', l: '번호', num: true, w: '64px', sub: true }, { k: 'nm', l: '메뉴 명', main: true }, { k: 'param', l: '파라메터', code: true, sub: true }];
    return { title: '메뉴그룹 · 메뉴', actions: qActs(),
      body: `${cond([{ k: 'cd', l: '메뉴그룹 코드', t: 'text', ph: 'GRP-MOBILE' }, { k: 'nm', l: '메뉴그룹 명', t: 'text', ph: '그룹 이름' }])}
        <div class="split split-md split-ro"><section class="dsec md-a">${listHead('메뉴그룹 목록', groups.length)}${grid(mCols, groups, { key: (r) => r.i, act: 'mdSel', sel })}</section>
        <section class="dsec md-b">${listHead(`메뉴 목록 · ${g.cd}`, g.menus.length)}${grid(dCols, g.menus.map((m, i) => ({ ...m, no: i + 1, param: m.param || '—' })), { sort: false })}</section></div>` };
  };
  
  const t07 = () => {
    const a = AP(), from = { '1개월': '2026-11-08', '3개월': '2026-09-08', '6개월': '2026-06-08', 올해: '2026-01-01' }[a.period || '올해'];
    const rows = DP.products.map((r, i) => ({ ...r, i })).filter((r) => has(r.cd, a.cd) && pickOk(r.div, a.div) && has(r.nm, a.nm) && r.inDt >= from);
    const sel = S.rsel.t07, p = sel === 'new' ? { cd: '자동생성', div: '부품', nm: '', stnd: '', unit: 'EA', price: '', stock: '', maker: '', inDt: '2026-12-08' } : DP.products[sel ?? 0];
    const cols = [{ k: 'cd', l: '상품 코드', code: true, sub: true, w: '96px' }, { k: 'nm', l: '상품 명', main: true }, { k: 'div', l: '구분', sub: true, w: '84px' },
      { k: 'price', l: '가격(원)', num: true, end: true, w: '120px' }, { k: 'stock', l: '재고', num: true, w: '84px', opt: true }];
    const condHtml = cond([{ k: 'cd', l: '상품 코드', t: 'text', ph: 'P-0001' }, { k: 'div', l: '상품 구분', t: 'select', opts: ['전체', '원자재', '부품', '완제품'] }, { k: 'nm', l: '상품 명', t: 'text', ph: '상품 이름' },
      { k: 'period', l: '입고일', t: 'range', def: '올해', wide: true }]);
    const fld = (l, inner, req) => `<div class="fld"><div class="fld-l"><span>${l}</span>${req ? '<span class="req" aria-label="필수">*</span>' : ''}</div>${inner}</div>`;
    const form = `<section class="dsec pd"><div class="lh"><h3 class="lh-t">${sel === 'new' ? '신규 상품' : '상품 상세'}<span class="lh-n" data-cap>${p.cd}</span></h3></div>
      <div class="pd-f">${fld('상품 코드', `<input class="inp" value="${p.cd}" readonly aria-label="상품 코드">`)}${fld('상품 구분', `<div class="segc">${['원자재', '부품', '완제품'].map((d) => `<button type="button" class="segc-i${p.div === d ? ' on' : ''}" data-act="segc">${d}</button>`).join('')}</div>`, 1)}
      ${fld('상품 명', `<input class="inp" id="p-nm" value="${esc(p.nm)}" placeholder="상품 이름" aria-label="상품 명">`, 1)}${fld('규격', `<input class="inp" id="p-stnd" value="${esc(p.stnd)}" aria-label="규격">`)}
      ${fld('단위', `<button type="button" class="inp inp-sel" data-act="todo" data-arg="단위 선택"><span>${p.unit}</span>${I('down')}</button>`)}${fld('가격', `<div class="inp-unit"><input class="inp num" id="p-price" inputmode="numeric" value="${p.price === '' ? '' : won(p.price)}" aria-label="가격"><span class="unit-l">원</span></div>`, 1)}
      ${fld('재고수량', `<div class="inp-unit"><input class="inp num" id="p-stock" inputmode="numeric" value="${p.stock === '' ? '' : won(p.stock)}" aria-label="재고수량"><span class="unit-l">${p.unit}</span></div>`)}${fld('제조회사', `<input class="inp" id="p-maker" value="${esc(p.maker)}" aria-label="제조회사">`)}
      ${fld('입고일', `<button type="button" class="inp inp-date" data-act="sheet" data-arg="date"><span>${p.inDt}</span>${I('calendar')}</button>`)}</div></section>`;
    const list = `<section class="dsec">${listHead('상품 목록', rows.length)}${S.load ? loading() : grid(cols, rows, { key: (r) => r.i, act: 'pSel', sel, mobileOnly: isTab() })}</section>`;
    if (isTab()) return { title: '상품 관리', actions: [{ l: '새로고침', k: 'secondary', act: 'creset', icon: 'refresh' }, { l: '조회', k: 'secondary', act: 'q', icon: 'search' }, { l: '신규', k: 'secondary', act: 'pNew', icon: 'add' }, { l: '삭제', k: 'danger', act: 'pDel', icon: 'delete' }, { l: '저장', k: 'primary', act: 'pSave', icon: 'save' }],
      body: `${condHtml}<div class="split split-pd">${list}${form}</div>` };
    const steps = `<ol class="stepper" aria-label="진행 단계">${['조회 조건', '목록', '상세 입력'].map((l, i) => `<li class="${S.step === i + 1 ? 'on' : S.step > i + 1 ? 'done' : ''}"><button type="button" data-act="step" data-arg="${i + 1}"${S.step === i + 1 ? ' aria-current="step"' : ''}><span class="st-n">${S.step > i + 1 ? I('check') : i + 1}</span><span class="st-l">${l}</span></button></li>`).join('')}</ol>`;
    const v = { title: '상품 관리' };
    if (S.step === 1) Object.assign(v, { body: `${steps}${condHtml.replace('cnd-fold', 'cnd-fold hide')}`, actions: [{ l: '새로고침', k: 'secondary', act: 'creset', icon: 'refresh', round: true }, { l: '조회', k: 'primary', act: 'q', icon: 'search' }] });
    else if (S.step === 2) Object.assign(v, { body: `${steps}${list}`, actions: [{ l: '삭제', k: 'danger', act: 'pDel', icon: 'delete', round: true }, { l: '신규', k: 'primary', act: 'pNew', icon: 'add' }] });
    else Object.assign(v, { body: `${steps}${form}`, actions: [{ l: '목록', k: 'secondary', act: 'step', arg: '2', icon: 'list', round: true }, { l: '저장', k: 'primary', act: 'pSave', icon: 'save' }] });
    return v;
  };
  
  const qc = () => {
    const a = AP(), rows = DP.messages.map((r, i) => ({ ...r, i })).filter((r) => has(r.cd, a.cd) && pickOk(r.gb, a.gb) && has(r.ko, a.ko));
    const cols = [{ k: 'cd', l: '메시지 코드', code: true, sub: true, w: '120px' }, { k: 'gb', l: '메시지 유형', sub: true, w: '104px' }, { k: 'ko', l: '메시지(한글)', main: true }, { k: 'en', l: '메시지(영문)', opt: true }, { k: 'use', l: '사용여부', badge: true, endB: true, w: '96px' }];
    return { title: '메시지 관리', actions: qActs(),
      body: `${cond([{ k: 'cd', l: '메시지 코드', t: 'text', ph: 'MSG0001' }, { k: 'gb', l: '메시지 유형', t: 'select', opts: ['전체', '알림', '확인', '오류'] }, { k: 'ko', l: '메시지(한글)', t: 'text', ph: '메시지 내용' }])}
        <section class="dsec">${listHead('메시지 목록', rows.length, `<span class="lh-total" data-cap>Total <b>${rows.length}</b></span>`)}${S.load ? loading() : grid(cols, rows, { key: (r) => r.i, act: 'pop', sel: S.rsel.qc })}</section>
        <p class="dsum" data-cap>빠른 조회: 테이블 정의로 조회 화면을 자동으로 만드는 방식의 예시 (화면 구성만 재현)</p>` };
  };
  
  const cal = () => {
    const ev = (d) => DP.events.filter((e) => e.d === d);
    const cells = ['', ''].concat(Array.from({ length: 31 }, (_, i) => i + 1)).map((d) => d ? `<button type="button" class="cd${d === S.day ? ' on' : ''}${d === 8 ? ' today' : ''}${[6, 13, 20, 27].includes(d) ? ' sun' : ''}" data-act="day" data-arg="${d}" aria-label="12월 ${d}일${ev(d).length ? ` 일정 ${ev(d).length}개` : ''}"${d === S.day ? ' aria-pressed="true"' : ''}>
      <span class="cd-n">${d}</span>${isTab() ? ev(d).slice(0, 2).map((e) => `<span class="cd-e cat-${e.cat}" data-cap>${e.title}</span>`).join('') + (ev(d).length > 2 ? `<span class="cd-more" data-cap>+${ev(d).length - 2}</span>` : '') : ev(d).length ? `<span class="cd-dots" aria-hidden="true">${ev(d).map(() => '<i></i>').join('')}</span>` : ''}</button>` : '<span class="cd cd-x"></span>').join('');
    const agenda = ev(S.day);
    return { title: '캘린더', actions: [{ l: '오늘', k: 'secondary', act: 'day', arg: '8', icon: 'event', round: true }, { l: '일정 추가', k: 'primary', act: 'popK', arg: 'calnew', icon: 'add' }],
      body: `<div class="split split-cal"><section class="dsec calm"><div class="calm-hd">${ibtn('chevron_left', '이전 달', 'todo', '이전 달')}<b>2026년 12월</b>${ibtn('right', '다음 달', 'todo', '다음 달')}</div>
        <div class="calm-w" aria-hidden="true">${['일', '월', '화', '수', '목', '금', '토'].map((w) => `<span data-cap>${w}</span>`).join('')}</div><div class="calm-g">${cells}</div></section>
        <section class="dsec agenda">${listHead(`12월 ${S.day}일 일정`, agenda.length)}${agenda.length ? `<ul class="ag">${agenda.map((e) => `<li><span class="ag-t num">${e.t}</span><span class="ag-b cat-${e.cat}"></span><span class="ag-m"><b>${e.title}</b><span data-cap>${e.cat}</span></span></li>`).join('')}</ul>` : emptyState('empty', '일정이 없습니다', '「일정 추가」로 새 일정을 넣어 보세요', '')}</section></div>` };
  };
  
  const file = () => {
    const ic = { pdf: 'doc', xls: 'view_table', img: 'camera' };
    const up = S.up;
    return { title: '파일 업/다운로드', actions: [{ l: '전체 받기', k: 'secondary', act: 'toast', arg: '파일 3개를 내려받았습니다 (시연 — 실제 파일 없음)', icon: 'download', round: true }, { l: '파일 추가', k: 'primary', act: 'upload', icon: 'upload' }],
      body: `<div class="split split-file"><section class="dsec drop"><button type="button" class="dropzone" data-act="upload">${I('upload')}<b>파일을 끌어오거나 눌러서 추가</b><span data-cap>PDF · 엑셀 · 이미지 · 최대 20MB · 시연용 (실제 업로드 안 함)</span></button>
        ${up ? `<div class="upl"><span class="file-n"><b>${up.nm}</b><span data-cap>${up.p < 100 ? `올리는 중 ${up.p}%` : '완료'}</span></span><span class="prog" aria-hidden="true"><i style="width:${up.p}%"></i></span></div>` : ''}</section>
        <section class="dsec">${listHead('첨부 파일', DP.files.length)}<ul class="fl">${DP.files.map((f, i) => `<li><span class="fl-ic ft-${f.type}" aria-hidden="true">${I(ic[f.type])}</span><span class="file-n"><b>${f.nm}</b><span data-cap>${f.size} · ${f.at} · ${f.who}</span></span>
          ${ibtn('download', `${f.nm} 받기`, 'toast', `${f.nm}을 내려받았습니다 (시연)`)}${ibtn('delete', `${f.nm} 삭제`, 'fileDel', i)}</li>`).join('')}</ul></section></div>` };
  };
  
  const mcombo = () => {
    const sel = S.mc, rest = DP.mcomboOpts.filter((o) => !sel.includes(o));
    const field = `<div class="fld"><div class="fld-l"><span>담당 부서</span><span class="req" aria-label="필수">*</span></div><button type="button" class="inp inp-sel mc-field" data-act="popK" data-arg="mcombo"><span class="mc-chips">${sel.length ? sel.map((o) => `<span class="mc-chip">${o}</span>`).join('') : '<span class="mc-ph">부서를 고르세요</span>'}</span>${I('down')}</button><p class="fld-hint">${I('check_circle')}${sel.length}개 선택 · 여러 부서에 같은 공지를 보냅니다</p></div>`;
    const shuttle = `<div class="shuttle"><section class="dsec"><div class="lh"><h3 class="lh-t">선택 가능<span class="lh-n" data-cap>${rest.length}</span></h3></div><ul class="sh-l">${rest.map((o) => `<li><button type="button" data-act="mcAdd" data-arg="${o}"><span>${o}</span>${I('move_right')}</button></li>`).join('')}</ul></section>
      <div class="sh-mid">${ibtn('move_right', '모두 선택', 'mcAll', '1')}${ibtn('move_left', '모두 빼기', 'mcAll', '0')}</div>
      <section class="dsec"><div class="lh"><h3 class="lh-t">선택됨<span class="lh-n" data-cap>${sel.length}</span></h3></div><ul class="sh-l sh-on">${sel.map((o) => `<li><button type="button" data-act="mcDel" data-arg="${o}">${I('move_left')}<span>${o}</span></button></li>`).join('') || '<li class="sh-empty" data-cap>왼쪽에서 부서를 고르세요</li>'}</ul></section></div>`;
    return { title: '멀티콤보', actions: [{ l: '초기화', k: 'secondary', act: 'mcAll', arg: '0', icon: 'reset', round: true }, { l: '적용', k: 'primary', act: 'toast', arg: `${sel.length}개 부서를 적용했습니다 (시연)`, icon: 'check' }],
      body: `<section class="dsec pd"><div class="pd-f">${field}${isTab() ? '' : `<div class="fld"><div class="fld-l"><span>공지 제목</span></div><input class="inp" id="mc-title" value="12월 정기 점검 안내" aria-label="공지 제목"></div>`}</div></section>
        ${isTab() ? `${shuttle}<p class="dsum" data-cap>태블릿: 좌우 이동 목록(Shuttle)으로 고르는 방식은 새 제안 · 모바일은 기존 멀티콤보처럼 선택 시트</p>` : '<p class="dsum" data-cap>기존 DevPack 멀티콤보(cmmMultiCombo)의 여러 항목 선택을 모바일 선택 시트로 바꿈</p>'}` };
  };
  
  const zip = () => {
    const v = S.f.zip || {};
    return { title: '우편번호 검색', actions: [{ l: '지우기', k: 'secondary', act: 'zipClear', icon: 'reset', round: true }, { l: '저장', k: 'primary', act: 'toast', arg: '주소를 저장했습니다 (시연)', icon: 'save' }],
      body: `<section class="dsec pd"><div class="lh"><h3 class="lh-t">거래처 주소</h3></div><div class="pd-f pd-addr">
        <div class="fld"><div class="fld-l"><span>우편번호</span><span class="req" aria-label="필수">*</span></div><div class="inp-grp"><input class="inp num" value="${v.zip || ''}" placeholder="검색해서 입력" readonly aria-label="우편번호">${btn('주소 검색', 'secondary', 'popK', 'zip', 'search')}</div></div>
        <div class="fld cf-wide"><div class="fld-l"><span>기본 주소</span></div><input class="inp" value="${esc(v.road ? v.road + ' ' + v.extra : '')}" placeholder="주소 검색 결과가 들어갑니다" readonly aria-label="기본 주소"></div>
        <div class="fld cf-wide"><div class="fld-l"><span>상세 주소</span></div><input class="inp" id="zip-dtl" data-f="dtl" value="${esc(v.dtl || '')}" placeholder="동 · 호수 등" aria-label="상세 주소"></div></div></section>
        <p class="dsum" data-cap>기존 DevPack은 외부 우편번호 서비스를 웹 화면으로 띄운다. 쇼케이스는 가상 주소로 검색 → 선택 흐름만 재현</p>` };
  };

  
  function filtered() { return DP.contracts.filter((c) => (S.st === '전체' || c.status === S.st) && (!S.kw || c.name.includes(S.kw) || c.client.includes(S.kw))); }
  function list() {
    const rows = filtered(), view = S.view || (isTab() ? 'table' : 'card');
    const chips = ['전체', '진행', '완료', '보류'].map((s) => `<button type="button" role="tab" class="seg-i${S.st === s ? ' on' : ''}" aria-selected="${S.st === s}" data-act="st" data-arg="${s}"><span class="seg-l">${s}</span><span class="n">${DP.statusCount(s)}</span></button>`).join('');
    const vtb = (k, icon, label) => `<button type="button" class="vt-i${view === k ? ' on' : ''}" aria-pressed="${view === k}" aria-label="${label}" data-act="view" data-arg="${k}">${I(icon)}</button>`;
    const viewToggle = `<div class="vt" role="group" aria-label="보기 방식">${vtb('card', 'view_card', '카드로 보기')}${vtb('table', 'view_table', '표로 보기')}</div>`;
    const dt = (v, l) => `<button type="button" class="inp inp-date" data-act="sheet" data-arg="date" aria-label="${l} ${v}"><span>${isTab() ? v : v.slice(2).replace(/-/g, '.')}</span>${I('calendar')}</button>`;
    let cnd;
    if (A || isTab()) {
      cnd = S.cond || isTab()
        ? `<section class="cond" aria-label="조회 조건">
            <div class="f-row f-range"><span class="f-l">계약일</span><div class="f-c range">${dt('2026-09-01', '시작일')}<span class="tilde">~</span>${dt('2026-12-08', '종료일')}</div></div>
            <div class="f-row"><label class="f-l" for="kw">검색어</label><div class="f-c"><input id="kw" class="inp" type="search" placeholder="계약명 · 거래처" value="${esc(S.kw)}" data-in="kw"></div></div>
            <div class="f-row"><span class="f-l">담당자</span><div class="f-c"><button type="button" class="inp inp-sel" data-act="sheet" data-arg="owner"><span>전체</span>${I('down')}</button></div></div>
            ${isTab() ? '' : `<button type="button" class="cond-fold" data-act="fold" aria-expanded="true">${I('up')}<span>조건 접기</span></button>`}</section>`
        : `<button type="button" class="cond-sum" data-act="fold" aria-expanded="false"><span>계약일 2026-09-01 ~ 2026-12-08 · 담당자 전체${S.kw ? ` · 「${esc(S.kw)}」` : ''}</span><span class="cond-open">조건 변경 ${I('down')}</span></button>`;
    } else {
      cnd = `<label class="search">${I('search')}<input type="search" placeholder="계약명, 거래처 검색" value="${esc(S.kw)}" data-in="kw" aria-label="계약 검색"></label>
        <div class="pills"><button type="button" class="pill" data-act="sheet" data-arg="filter">${I('calendar')}<span>9.1 ~ 12.8</span>${I('down')}</button><button type="button" class="pill" data-act="sheet" data-arg="owner">${I('user')}<span>담당자 전체</span>${I('down')}</button><button type="button" class="pill pill-ic" data-act="sheet" data-arg="filter" aria-label="조회 조건 더 보기">${I('filter')}</button></div>`;
    }
    const head = `<div class="res-hd"><p class="res-count"><b>${S.load ? '조회 중' : rows.length + '건'}</b><span data-cap>최근 계약일순</span></p>${viewToggle}</div>`;
    let res;
    if (S.load) res = skeleton();
    else if (!rows.length) res = emptyState('empty', '조건에 맞는 계약이 없습니다', '검색어나 기간을 바꿔 보세요', btn('조건 초기화', 'secondary', 'reset', '', 'reset'));
    else if (view === 'table') res = tableView(rows);
    else res = `<ul class="${A ? 'cards' : 'list inset'}">${rows.map(A ? cardA : rowB).join('')}</ul>`;
    return { title: '계약 현황', actions: [{ l: '초기화', k: 'secondary', act: 'reset', icon: 'reset', round: true }, { l: '신규', k: 'secondary', act: 'todo', arg: '계약 등록', icon: 'add' }, { l: '조회', k: 'primary', act: 'search', icon: 'search' }],
      body: `${cnd}<div class="seg seg-st" role="tablist" aria-label="진행 상태">${chips}</div>${head}<div class="res" aria-busy="${S.load}">${res}</div>
      <p class="foot" data-cap>업무 예시(새 제안) · 조회 → 목록 → 상세 흐름과 조회 후 조건 접기, 카드/표 보기 전환은 기존 DevPack 모바일 템플릿 구조 기준</p>` };
  }
  const cardA = (c) => `<li><button type="button" class="card" data-act="go" data-arg="form"><span class="card-top"><span class="card-no" data-cap>${c.no}</span>${badge(c.status)}</span>
      <b class="card-title">${c.client} ${c.name}</b><span class="amt"><span class="k" data-cap>계약 금액</span><span class="v num">${won(c.amount)}<span class="unit">원</span></span></span><span class="kv3"><span><span class="k" data-cap>계약일</span><span class="v">${c.date.slice(5).replace('-', '.')}</span></span><span><span class="k" data-cap>담당자</span><span class="v">${c.owner}</span></span><span><span class="k" data-cap>유형</span><span class="v">${c.type}</span></span></span></button></li>`;
  const rowB = (c) => `<li><button type="button" class="row row-ctr" data-act="go" data-arg="form"><span class="row-main"><b>${c.client} ${c.name}</b><span class="row-sub">${c.owner} · ${c.date.slice(5).replace('-', '.')} · ${c.type}</span></span><span class="row-end"><b class="num">${eok(c.amount)}</b>${badge(c.status)}</span>${I('right', 'chev')}</button></li>`;
  const tableView = (rows) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${isTab() ? '<th class="td-code">계약번호</th>' : ''}<th>계약명 · 거래처</th>${isTab() ? '<th class="ctr">계약일</th><th>담당자</th><th class="ctr dg-opt">유형</th>' : ''}<th class="num">금액(만 원)</th><th class="ctr">상태</th></tr></thead><tbody>
      ${rows.map((c) => `<tr data-act="go" data-arg="form" tabindex="0">${isTab() ? `<td class="td-code">${c.no}</td>` : ''}<td class="td-main"><b>${c.name}</b><span class="td-sub" data-cap>${c.client}</span></td>${isTab() ? `<td class="ctr td-date">${c.date}</td><td>${c.owner}</td><td class="ctr dg-opt">${c.type}</td>` : ''}<td class="num">${won(c.amount / 1e4)}</td><td class="ctr">${badge(c.status)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td${isTab() ? ' colspan="4"' : ''}>합계 ${rows.length}건</td>${isTab() ? '<td class="dg-opt"></td>' : ''}<td class="num">${won(rows.reduce((s, c) => s + c.amount, 0) / 1e4)}</td><td></td></tr></tfoot></table></div>`;
  const skeleton = () => `<div class="loading" role="status"><span class="spin" aria-hidden="true"></span><span>계약 목록을 불러오는 중입니다</span></div>${[1, 2, 3].map(() => '<div class="skel"><i></i><i></i><i></i></div>').join('')}`;
  const emptyState = (icon, title, sub, action) => `<div class="empty" role="status"><span class="empty-ic" aria-hidden="true">${I(icon === 'search' ? 'search' : 'empty')}</span><b>${title}</b><span>${sub}</span>${action}</div>`;

  
  function form() {
    const d = DP.detail;
    const tabs = [['info', '기본 정보'], ['items', `품목 ${d.items.length}`], ['history', '이력']].map(([k, l]) =>
      `<button type="button" role="tab" class="seg-i${S.tab === k ? ' on' : ''}" aria-selected="${S.tab === k}" data-act="tab" data-arg="${k}">${l}</button>`).join('');
    const summary = A
      ? `<section class="summary"><div class="sum-top"><span class="card-no" data-cap>${d.no}</span>${badge(d.status)}</div><b class="sum-title">${d.fullName}</b><span class="sum-meta" data-cap>최종 수정 ${d.updated}</span></section>`
      : `<section class="summary"><span class="sum-label" data-cap>계약 금액</span><b class="sum-amt num">${won(d.amount)}<span class="unit">원</span></b><span class="sum-sub">${d.no} ${badge(d.status)}</span></section>`;
    let pane;
    if (S.tab === 'items') pane = itemsPane(d);
    else if (S.tab === 'history') pane = historyPane(d);
    else pane = A ? formA(d) : formB(d);
    const errBox = S.err && S.tab === 'info' ? `<div class="alert tone-danger" role="alert">${I('error', '', true)}<span><b>필수 항목 1개를 확인해 주세요</b><span>계약명을 입력해야 저장할 수 있습니다.</span></span></div>` : '';
    return { title: '계약 상세', actions: [{ l: '삭제', k: 'danger', act: 'dlg', arg: 'delete', icon: 'delete', round: true }, { l: '저장', k: 'primary', act: 'save', icon: 'save' }],
      body: `${summary}<div class="seg seg-tabs" role="tablist" aria-label="상세 구분">${tabs}</div>${errBox}${pane}<p class="foot" data-cap>저장 · 삭제는 시연용으로 실제 데이터에 반영되지 않습니다</p>` };
  }
  const req = '<span class="req" aria-label="필수">*</span>';
  function formA(d) {
    const fld = (label, inner, o = {}) => `<div class="fld${o.err ? ' has-err' : ''}${o.wide ? ' cf-wide' : ''}"><div class="fld-l">${o.id ? `<label for="${o.id}">${label}</label>` : `<span>${label}</span>`}${o.req ? req : ''}${o.help || ''}</div>${inner}${o.err ? `<p class="fld-err">${I('error')}${o.err}</p>` : ''}${o.hint ? `<p class="fld-hint">${o.hint}</p>` : ''}</div>`;
    return `<section class="fsec"><h3 class="fsec-h">계약 정보</h3>
      ${fld('계약명', `<input id="f-name" class="inp" value="${S.err ? '' : esc(d.name)}" placeholder="계약명을 입력하세요">`, { id: 'f-name', req: true, err: S.err ? '계약명을 입력해 주세요' : '' })}
      ${fld('거래처', `<div class="inp-grp"><input id="f-client" class="inp" value="${d.client}" readonly><button type="button" class="btn btn-secondary btn-sq" data-act="sheet" data-arg="client" aria-label="거래처 찾기">${I('search')}</button></div>`, { id: 'f-client', req: true })}
      ${fld('계약 유형', `<div class="radios" role="radiogroup" aria-label="계약 유형">${['신규', '갱신', '변경'].map((v) => `<label class="radio"><input type="radio" name="ty" ${v === d.type ? 'checked' : ''}><span class="rd" aria-hidden="true"></span>${v}</label>`).join('')}</div>`)}
      ${fld('계약일', `<button type="button" class="inp inp-date" data-act="sheet" data-arg="date"><span>${d.date}</span>${I('calendar')}</button>`, { req: true })}
      ${fld('계약 기간', `<div class="range"><button type="button" class="inp inp-date" data-act="sheet" data-arg="date" aria-label="시작일 ${d.start}">${d.start}</button><span class="tilde">~</span><button type="button" class="inp inp-date" data-act="sheet" data-arg="date" aria-label="종료일 ${d.end}">${d.end}</button></div>`)}
      ${fld('계약 금액', `<div class="inp-unit"><input id="f-amt" class="inp num" inputmode="numeric" value="${won(d.amount)}"><span class="unit-l">원</span></div>`, { id: 'f-amt', req: true, hint: `${I('check_circle')}품목 합계 ${won(d.itemsTotal)}원과 같습니다` })}
      <label class="check"><input type="checkbox" ${d.vat ? 'checked' : ''}><span class="cb" aria-hidden="true">${I('check')}</span>부가세 포함 금액</label>
      </section>
      <section class="fsec"><h3 class="fsec-h">결제 · 담당</h3>
      ${fld('결제 조건', `<button type="button" class="inp inp-sel" data-act="sheet" data-arg="pay"><span>${d.pay}</span>${I('down')}</button>`, { help: helpTip() })}
      ${fld('담당자', `<div class="inp-grp"><input class="inp" value="${d.owner} (영업2팀)" readonly aria-label="담당자" disabled><button type="button" class="btn btn-secondary" data-act="sheet" data-arg="owner">변경</button></div>`)}
      <div class="switch-row"><span class="sw-txt"><b>변경 알림 받기</b><span>계약이 바뀌면 담당자에게 알림을 보냅니다</span></span><button type="button" role="switch" aria-checked="${d.notify}" aria-label="변경 알림 받기" class="switch" data-act="switch"><span></span></button></div>
      ${fld('비고', `<textarea id="f-memo" class="inp ta" rows="3" maxlength="200">${d.memo}</textarea><span class="counter" data-cap>${d.memo.length} / 200</span>`, { id: 'f-memo', wide: true })}
      ${fld('첨부 파일', `<div class="file">${I('attach')}<span class="file-n"><b>${d.file}</b><span data-cap>${d.fileSize}</span></span>${ibtn('close', '첨부 파일 삭제', 'todo', '첨부 삭제')}</div><button type="button" class="btn btn-ghost btn-add" data-act="go" data-arg="file">${I('upload')}<span>파일 추가</span></button>`)}
      </section>`;
  }
  const helpTip = () => `<button type="button" class="help" data-act="tip" aria-label="결제 조건 도움말" aria-expanded="${S.tip}">${I('help')}</button>${S.tip ? '<span class="tooltip" role="tooltip">거래처 기준정보의 기본 결제 조건이 먼저 채워집니다. 바꾸면 이 계약에만 적용됩니다.</span>' : ''}`;
  function formB(d) {
    const row = (label, value, act, arg, o = {}) => `<li><button type="button" class="row frow" data-act="${act}" data-arg="${arg}"><span class="frow-l">${label}${o.req ? req : ''}</span><span class="frow-v">${value}</span>${I('right', 'chev')}</button></li>`;
    return `<div class="fb-cols"><div class="fb-col"><div class="mn-h"><h3>계약 정보</h3></div>
      <ul class="list inset form-g">
        <li class="fstack${S.err ? ' has-err' : ''}"><label for="f-name" class="fs-l">계약명${req}</label><input id="f-name" class="fs-in" value="${S.err ? '' : esc(d.name)}" placeholder="계약명을 입력하세요">${S.err ? `<p class="fld-err">${I('error')}계약명을 입력해 주세요</p>` : ''}</li>
        ${row('거래처', d.client, 'sheet', 'client', { req: true })}
        <li class="fseg"><span class="frow-l">계약 유형</span><div class="segc" role="radiogroup" aria-label="계약 유형">${['신규', '갱신', '변경'].map((v) => `<button type="button" role="radio" aria-checked="${v === d.type}" class="segc-i${v === d.type ? ' on' : ''}" data-act="segc">${v}</button>`).join('')}</div></li>
        ${row('계약일', d.date.replace(/-/g, '. '), 'sheet', 'date', { req: true })}
        ${row('계약 기간', `${d.start.slice(2).replace(/-/g, '.')} ~ ${d.end.slice(2).replace(/-/g, '.')}`, 'sheet', 'date')}
        <li class="fstack"><label for="f-amt" class="fs-l">계약 금액${req}</label><div class="inp-unit"><input id="f-amt" class="fs-in num" inputmode="numeric" value="${won(d.amount)}"><span class="unit-l">원</span></div><p class="fld-hint">${I('check_circle')}품목 합계와 같습니다</p></li>
        <li class="tog"><span class="frow-l">부가세 포함</span><button type="button" role="switch" aria-checked="${d.vat}" aria-label="부가세 포함" class="switch" data-act="switch"><span></span></button></li>
      </ul></div><div class="fb-col">
      <div class="mn-h"><h3>결제 · 담당</h3></div>
      <ul class="list inset form-g">
        ${row('결제 조건', d.pay, 'sheet', 'pay').replace('<li>', '<li class="frow-help">').replace(/<\/li>$/, helpTip() + '</li>')}
        ${row('담당자', `${d.owner} · 영업2팀`, 'sheet', 'owner')}
        <li class="tog"><span class="frow-l">변경 알림 받기</span><button type="button" role="switch" aria-checked="${d.notify}" aria-label="변경 알림 받기" class="switch" data-act="switch"><span></span></button></li>
      </ul>
      <div class="mn-h"><h3>비고</h3><span class="counter" data-cap>${d.memo.length} / 200</span></div>
      <ul class="list inset form-g"><li class="fstack"><textarea id="f-memo" class="fs-in ta" rows="3" maxlength="200" aria-label="비고">${d.memo}</textarea></li></ul>
      <div class="mn-h"><h3>첨부 파일</h3></div>
      <ul class="list inset form-g"><li class="file">${I('doc', 'row-ic')}<span class="file-n"><b>${d.file}</b><span data-cap>PDF · ${d.fileSize}</span></span>${ibtn('close', '첨부 파일 삭제', 'todo', '첨부 삭제')}</li>
        <li><button type="button" class="row link-row" data-act="go" data-arg="file">${I('add', 'row-ic')}<span class="row-main"><b>파일 추가</b></span></button></li></ul></div></div>`;
  }
  function itemsPane(d) {
    if (A) {
      return `<section class="fsec fsec-1"><h3 class="fsec-h">계약 품목</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>품목 · 규격</th><th class="num">수량</th><th class="num">금액(원)</th></tr></thead><tbody>
        ${d.items.map((i) => `<tr><td><b>${i.name}</b><span class="td-sub" data-cap>${i.spec} · 단가 ${won(i.price)}</span></td><td class="num">${won(i.qty)}</td><td class="num">${won(i.qty * i.price)}</td></tr>`).join('')}
        </tbody><tfoot><tr><td colspan="2">합계</td><td class="num">${won(d.itemsTotal)}</td></tr></tfoot></table></div>
        <div class="row-btns">${btn('행 추가', 'secondary', 'todo', '품목 행 추가', 'add')}${btn('행 삭제', 'secondary', 'todo', '품목 행 삭제', 'minus')}</div></section>`;
    }
    return `<div class="mn-h"><h3>계약 품목</h3><button type="button" class="more" data-act="todo" data-arg="품목 추가">추가</button></div><ul class="list inset">
      ${d.items.map((i) => `<li><button type="button" class="row" data-act="todo" data-arg="품목 상세"><span class="row-main"><b>${i.name}</b><span class="row-sub">${i.spec} · ${won(i.qty)} × ${won(i.price)}</span></span><span class="row-end"><b class="num">${won(i.qty * i.price)}</b></span>${I('right', 'chev')}</button></li>`).join('')}
      <li class="total-row"><span>합계</span><b class="num">${won(d.itemsTotal)}원</b></li></ul>`;
  }
  const historyPane = (d) => `<${A ? 'section class="fsec fsec-1"><h3 class="fsec-h">변경 이력</h3' : 'div class="mn-h"><h3>변경 이력</h3></div'}><ol class="timeline${A ? '' : ' list inset'}">${d.history.map((h) => `<li><span class="tl-at" data-cap>${h.at}</span><b>${h.what}</b><span class="tl-who" data-cap>${h.who}</span></li>`).join('')}</ol>${A ? '</section>' : ''}`;

  
  function login() {
    return { title: '로그인', body: `<div class="login"><div class="login-brand">${logo()}<p class="login-lead">기업 업무를 한 곳에서</p></div>
      <h2 class="login-h">로그인</h2>
      <div class="${A ? 'login-f' : 'list inset login-f'}">
        <label class="lf"><span class="lf-l">아이디</span><input class="inp" placeholder="아이디 입력" autocomplete="off" aria-label="아이디"></label>
        <label class="lf"><span class="lf-l">비밀번호</span><span class="inp-grp pw"><input class="inp" type="password" placeholder="비밀번호 입력" autocomplete="off" aria-label="비밀번호">${ibtn('eye', '비밀번호 보기', 'todo', '비밀번호 표시')}</span></label>
      </div>
      <label class="check"><input type="checkbox" checked><span class="cb" aria-hidden="true">${I('check')}</span>아이디 저장</label>
      ${btn('로그인', 'primary', 'go', 'home', '', 'btn-block')}
      <div class="login-links"><button type="button" class="link" data-act="todo" data-arg="비밀번호 초기화">비밀번호 초기화</button><button type="button" class="link" data-act="theme">${S.t === 'white' ? '블랙 테마' : '화이트 테마'}</button></div>
      <p class="foot" data-cap>시연용 화면 · 실제 계정을 입력하지 마세요</p></div>` };
  }

  const VIEWS = { home, list, form, login, t01, t02, t03, t04, t05, t06, t07, qc, cal, file, mcombo, zip };

  
  const actionbar = (v) => (isTab() || !v.actions || !v.actions.length || scr() === 'home' || scr() === 'login' ? '' : `<div class="actionbar">${actBtns(v.actions, false)}</div>`);

  
  const sheetHead = (t, sub = '') => `<div class="sheet-hd">${A ? '' : '<span class="grab" aria-hidden="true"></span>'}<h3>${t}${sub ? `<small data-cap>${sub}</small>` : ''}</h3>${ibtn('close', '닫기', 'closeLayer')}</div>`;
  function sheetHtml() {
    const head = sheetHead;
    if (S.sheet === 'date') {
      const days = Array.from({ length: 31 }, (_, i) => i + 1);
      const cells = ['', ''].concat(days).map((dd) => dd ? `<button type="button" class="day${dd === 8 ? ' on' : ''}${[6, 13, 20, 27].includes(dd) ? ' sun' : ''}" data-act="pickDate" aria-label="12월 ${dd}일"${dd === 8 ? ' aria-current="date"' : ''}>${dd}</button>` : '<span></span>').join('');
      return `${head('날짜 선택')}<div class="cal"><div class="cal-hd">${ibtn('back', '이전 달', 'todo', '이전 달')}<b>2026년 12월</b>${ibtn('right', '다음 달', 'todo', '다음 달')}</div>
        <div class="cal-w" aria-hidden="true">${['일', '월', '화', '수', '목', '금', '토'].map((w) => `<span data-cap>${w}</span>`).join('')}</div><div class="cal-g">${cells}</div></div>
        <div class="sheet-ft">${btn('오늘', 'secondary', 'pickDate')}${btn('선택', 'primary', 'pickDate', '', '', 'btn-grow')}</div>`;
    }
    if (S.sheet === 'pay' || S.sheet === 'owner') {
      const opts = S.sheet === 'pay' ? DP.payOptions : ['전체', ...DP.owners];
      const cur = S.sheet === 'pay' ? DP.detail.pay : (S.s === 'form' ? DP.detail.owner : '전체');
      return `${head(S.sheet === 'pay' ? '결제 조건' : '담당자')}<ul class="opts" role="radiogroup">${opts.map((o) => `<li><button type="button" role="radio" aria-checked="${o === cur}" class="opt${o === cur ? ' on' : ''}" data-act="closeLayer"><span>${o}</span>${o === cur ? I('check', 'opt-check') : ''}</button></li>`).join('')}</ul>`;
    }
    if (S.sheet === 'client') {
      return `${head('거래처 찾기')}<label class="search">${I('search')}<input type="search" placeholder="거래처명 · 사업자번호" aria-label="거래처 검색"></label>
        <ul class="opts">${DP.contracts.slice(0, 6).map((c) => `<li><button type="button" class="opt${c.client === '가온상사' ? ' on' : ''}" data-act="closeLayer"><span>${c.client}<small data-cap> · 거래 ${3 + c.client.length}년</small></span>${c.client === '가온상사' ? I('check', 'opt-check') : ''}</button></li>`).join('')}</ul>`;
    }
    if (S.sheet === 'filter') {
      return `${head('조회 조건')}<div class="sheet-body">
        <div class="fld"><div class="fld-l"><span>계약일</span></div><div class="range"><button type="button" class="inp inp-date">2026-09-01</button><span class="tilde">~</span><button type="button" class="inp inp-date">2026-12-08</button></div></div>
        <div class="fld"><div class="fld-l"><span>기간 빠른 선택</span></div><div class="segc">${['1개월', '3개월', '6개월', '올해'].map((v) => `<button type="button" class="segc-i${v === '3개월' ? ' on' : ''}" data-act="segc">${v}</button>`).join('')}</div></div>
        <div class="fld"><div class="fld-l"><span>정렬</span></div><div class="segc">${['최신순', '금액순', '거래처순'].map((v) => `<button type="button" class="segc-i${v === '최신순' ? ' on' : ''}" data-act="segc">${v}</button>`).join('')}</div></div></div>
        <div class="sheet-ft">${btn('초기화', 'secondary', 'closeLayer', '', 'reset')}${btn('적용', 'primary', 'search', '', '', 'btn-grow')}</div>`;
    }
    return '';
  }
  function popHtml() {
    const p = S.pop; if (!p) return '';
    const dl = (pairs) => `<dl class="pdl">${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v === '' || v == null ? '—' : v}</dd></div>`).join('')}</dl>`;
    if (p.k === 'pick') {
      if (p.key === '_sort') {
        const so = S.sort.t04, opts = [['dt', -1, '견적일 최신순'], ['dt', 1, '견적일 오래된순'], ['amt', -1, '금액 큰순'], ['client', 1, '거래처 가나다순']];
        return `${sheetHead('정렬')}<ul class="opts" role="radiogroup">${opts.map(([k, d, l]) => { const on = so.k === k && so.dir === d; return `<li><button type="button" role="radio" aria-checked="${on}" class="opt${on ? ' on' : ''}" data-act="sortSet" data-arg="${k}|${d}"><span>${l}</span>${on ? I('check', 'opt-check') : ''}</button></li>`; }).join('')}</ul>`;
      }
      const cur = F()[p.key] ?? p.def ?? p.opts[0];
      return `${sheetHead(p.title)}<ul class="opts" role="radiogroup">${p.opts.map((o) => `<li><button type="button" role="radio" aria-checked="${o === cur}" class="opt${o === cur ? ' on' : ''}" data-act="pickSet" data-arg="${o}"><span>${o}${p.range ? `<small data-cap> · ${RANGE[o]}</small>` : ''}</span>${o === cur ? I('check', 'opt-check') : ''}</button></li>`).join('')}</ul>`;
    }
    if (p.k === 'lookup') {
      const src = p.what === 'dept' ? DP.depts.map((d) => ({ v: d.nm, s: d.cd })) : p.what === 'user' ? DP.owners.map((o) => ({ v: o, s: '영업' })) : DP.employees.map((e) => ({ v: e.nm, s: `${e.no} · ${e.deptNm} · ${e.pos}` }));
      const hits = src.filter((x) => has(x.v + x.s, p.q));
      const t = { emp: '사원 찾기', dept: '부서 찾기', user: '사용자 찾기' }[p.what];
      return `${sheetHead(t, '검색 팝업')}<label class="search">${I('search')}<input type="search" placeholder="이름 · 코드" value="${esc(p.q || '')}" data-in="popq" aria-label="${t} 검색"></label>
        <p class="pop-count" data-cap>${hits.length}건</p><ul class="opts">${hits.map((x) => `<li><button type="button" class="opt" data-act="lookSet" data-arg="${x.v}"><span>${x.v}<small data-cap> · ${x.s}</small></span>${I('right', 'chev')}</button></li>`).join('') || '<li class="pop-empty" data-cap>검색 결과가 없습니다</li>'}</ul>`;
    }
    if (p.k === 't01d') {
      const r = DP.screens[p.i];
      return `${sheetHead('화면 상세', 'Template01 팝업')}<div class="sheet-body">${dl([['화면구분', r.gb], ['사용여부', badge(r.use)], ['화면ID', `<code>${r.id}</code>`], ['화면명', r.nm], ['화면Link', `<code>${r.link}</code>`], ['Rank', r.rank], ['비고', r.rmk]])}</div><div class="sheet-ft">${btn('확인', 'primary', 'closeLayer', '', '', 'btn-grow')}</div>`;
    }
    if (p.k === 'rowd') {
      const r = p.src === 't04' ? DP.quotes[p.i] : DP.messages[p.i];
      const pairs = p.src === 't04' ? [['견적번호', `<code>${r.no}</code>`], ['견적일', r.dt], ['거래처', r.client], ['사용자', r.user], ['견적 금액', `${won(r.amt)}원`], ['견적상태', badge(r.st)], ['진행상태', r.prog], ['보관여부', r.keep]]
        : [['메시지 코드', `<code>${r.cd}</code>`], ['메시지 유형', badge(r.gb)], ['메시지(한글)', r.ko], ['메시지(영문)', r.en], ['사용여부', badge(r.use)], ['등록일', r.at]];
      return `${sheetHead(p.src === 't04' ? '견적 상세' : '메시지 상세')}<div class="sheet-body">${dl(pairs)}</div><div class="sheet-ft">${btn('닫기', 'primary', 'closeLayer', '', '', 'btn-grow')}</div>`;
    }
    if (p.k === 't03d') {
      const nw = p.i === 'new', r = nw ? { cd: 'MSG0015', gb: '알림', ko: '', en: '', tip: '', use: '사용', at: '2026-12-08' } : DP.messages[p.i];
      const fld = (l, inner, rq) => `<div class="fld"><div class="fld-l"><span>${l}</span>${rq ? req : ''}</div>${inner}</div>`;
      return `${sheetHead(nw ? '메시지 등록' : '메시지 수정', 'Template03 입력 팝업')}<div class="sheet-body pop-form">
        ${fld('메시지 코드', `<input class="inp" value="${r.cd}" readonly aria-label="메시지 코드">`)}${fld('메시지 유형', `<div class="segc">${['알림', '확인', '오류'].map((g) => `<button type="button" class="segc-i${r.gb === g ? ' on' : ''}" data-act="segc">${g}</button>`).join('')}</div>`, 1)}
        ${fld('메시지(한글)', `<input class="inp" id="m-ko" value="${esc(r.ko)}" placeholder="화면에 보일 한글 메시지" aria-label="메시지(한글)">`, 1)}${fld('메시지(영문)', `<input class="inp" id="m-en" value="${esc(r.en)}" placeholder="English message" aria-label="메시지(영문)">`)}
        ${fld('툴팁', `<textarea class="inp ta" id="m-tip" rows="2" placeholder="마우스를 올렸을 때 보일 설명" aria-label="툴팁">${esc(r.tip)}</textarea>`)}
        ${fld('등록일', `<button type="button" class="inp inp-date" data-act="todo" data-arg="날짜 선택"><span>${r.at}</span>${I('calendar')}</button>`)}
        <div class="switch-row"><span class="sw-txt"><b>사용</b><span>끄면 화면에 표시하지 않습니다</span></span><button type="button" role="switch" aria-checked="${r.use === '사용'}" aria-label="사용" class="switch" data-act="switch"><span></span></button></div></div>
        <div class="sheet-ft">${btn('취소', 'secondary', 'closeLayer')}${btn('저장', 'primary', 'msgSave', nw ? 'new' : p.i, '', 'btn-grow')}</div>`;
    }
    if (p.k === 'zip') {
      const hits = p.q ? DP.addresses.filter((a) => has(a.road + a.extra + a.zip, p.q)) : DP.addresses;
      return `${sheetHead('우편번호 검색', '검색 팝업')}<label class="search">${I('search')}<input type="search" placeholder="도로명 · 건물명 · 지번 (예: 가온로)" value="${esc(p.q || '')}" data-in="popq" aria-label="주소 검색"></label>
        <p class="pop-count" data-cap>${p.q ? `「${esc(p.q)}」 검색 결과 ${hits.length}건` : '최근 검색 · 예시 주소'}</p>
        <ul class="opts zip-l">${hits.map((a, i) => `<li><button type="button" class="opt" data-act="zipSet" data-arg="${DP.addresses.indexOf(a)}"><span class="zip-t"><b class="num">${a.zip}</b><span>${a.road}</span><small data-cap>${a.extra}</small></span>${I('right', 'chev')}</button></li>`).join('') || '<li class="pop-empty" data-cap>검색 결과가 없습니다 · 도로명을 짧게 입력해 보세요</li>'}</ul>`;
    }
    if (p.k === 'mcombo') {
      const hits = DP.mcomboOpts.filter((o) => has(o, p.q));
      return `${sheetHead('담당 부서', `${S.mc.length}개 선택`)}<label class="search">${I('search')}<input type="search" placeholder="부서 이름" value="${esc(p.q || '')}" data-in="popq" aria-label="부서 검색"></label>
        <div class="mc-bar"><button type="button" class="link" data-act="mcAll" data-arg="1">전체 선택</button><button type="button" class="link" data-act="mcAll" data-arg="0">선택 해제</button></div>
        <ul class="opts">${hits.map((o) => `<li><label class="opt mc-o"><span>${o}</span><span class="check"><input type="checkbox" data-mc="${o}" ${S.mc.includes(o) ? 'checked' : ''}><span class="cb" aria-hidden="true">${I('check')}</span></span></label></li>`).join('')}</ul>
        <div class="sheet-ft">${btn('완료', 'primary', 'closeLayer', '', '', 'btn-grow')}</div>`;
    }
    if (p.k === 'calnew') {
      return `${sheetHead('일정 추가', `12월 ${S.day}일`)}<div class="sheet-body pop-form"><div class="fld"><div class="fld-l"><span>제목</span>${req}</div><input class="inp" id="ev-t" placeholder="예: 거래처 미팅" aria-label="일정 제목"></div>
        <div class="fld"><div class="fld-l"><span>시간</span></div><div class="segc">${['09:00', '13:00', '15:00', '17:00'].map((t, i) => `<button type="button" class="segc-i${i === 1 ? ' on' : ''}" data-act="segc">${t}</button>`).join('')}</div></div>
        <div class="fld"><div class="fld-l"><span>구분</span></div><div class="segc">${['회의', '외근', '업무'].map((t, i) => `<button type="button" class="segc-i${i === 0 ? ' on' : ''}" data-act="segc">${t}</button>`).join('')}</div></div></div>
        <div class="sheet-ft">${btn('취소', 'secondary', 'closeLayer')}${btn('추가', 'primary', 'evAdd', '', '', 'btn-grow')}</div>`;
    }
    return '';
  }
  function dialogHtml() {
    if (typeof S.dlg === 'object') {
      const g = S.dlg;
      return `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t">${A ? '' : `<span class="dlg-ic tone-${g.tone}" aria-hidden="true">${I(g.icon)}</span>`}
        <h3 id="dlg-t">${g.title}</h3><p>${g.msg}</p><div class="dlg-ft">${btn('취소', 'secondary', 'closeLayer')}${btn(g.ok, g.tone === 'danger' ? 'danger-fill' : 'primary', g.act, g.arg || '')}</div></div>`;
    }
    const del = S.dlg === 'delete';
    return `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t">
      ${A ? '' : `<span class="dlg-ic tone-${del ? 'danger' : 'primary'}" aria-hidden="true">${I(del ? 'delete' : 'save')}</span>`}
      <h3 id="dlg-t">${del ? '이 계약을 삭제할까요?' : '변경 내용을 저장할까요?'}</h3>
      <p>${del ? '삭제한 계약은 되돌릴 수 없습니다. 연결된 품목 3건과 첨부 파일도 함께 삭제됩니다.' : '계약 금액이 바뀌었습니다. 저장하면 결재 중인 계약 품의에도 반영됩니다.'}</p>
      <div class="dlg-ft">${btn('취소', 'secondary', 'closeLayer')}${btn(del ? '삭제' : '저장', del ? 'danger-fill' : 'primary', del ? 'doDelete' : 'doSave')}</div></div>`;
  }
  function renderLayer() {
    const layer = document.getElementById('layer');
    let html = '';
    if (S.s === 'menu' && !isTab()) html = `<div class="menu-panel">${menuView()}</div>`;
    const big = S.pop && ['t03d', 'zip'].includes(S.pop.k);
    if (S.sheet) html += `<div class="scrim" data-act="closeLayer"></div><div class="sheet" role="dialog" aria-modal="true">${sheetHtml()}</div>`;
    else if (S.pop) html += `<div class="scrim" data-act="closeLayer"></div><div class="sheet${big ? ' sheet-full' : ''}" role="dialog" aria-modal="true">${popHtml()}</div>`;
    if (S.dlg) html += `<div class="scrim" data-act="closeLayer"></div>${dialogHtml()}`;
    layer.innerHTML = html;
    layer.querySelectorAll('.sheet').forEach((sh) => {
      const sc = document.createElement('div'); sc.className = 'sheet-sc';
      [...sh.children].filter((c) => !c.classList.contains('sheet-hd') && !c.classList.contains('sheet-ft')).forEach((c) => sc.appendChild(c));
      sh.insertBefore(sc, sh.querySelector('.sheet-ft'));
    });
    layer.className = 'layer' + (html ? ' open' : '') + (S.s === 'menu' ? ' k-menu' : '') + (S.sheet || S.pop ? ' k-sheet' : '') + (S.dlg ? ' k-dlg' : '');
    syncUrl();
  }

  
  let lastMode = '';
  function render() {
    if (S.s === 'menu' && isTab()) S.s = S.under;
    root.dataset.d = S.d; root.dataset.t = S.t; root.dataset.s = S.s;
    lastMode = (isTab() ? 't' : 'm') + (isWide() ? 'w' : '');
    const screen = scr();
    const v = VIEWS[screen]();
    const app = document.getElementById('app');
    const tab = isTab(), open = tab && sideOpen();
    app.className = `app scr-${screen}${S.s === 'login' ? ' no-side' : ''}${tab ? ' is-tab' : ''}${open ? ' side-open' : tab ? ' side-closed' : ''}${tab && !isWide() ? ' narrow' : ''}`;
    const ph = screen === 'home' || screen === 'login' ? '' : pageHead(v);
    app.innerHTML = `${S.s === 'login' ? '' : sidebar()}<div class="main">${statusbar()}${header()}<main class="content" id="content">${ph}${v.body}</main>${actionbar(v)}</div>`;
    renderLayer();
  }
  function onResize() {
    const mode = (isTab() ? 't' : 'm') + (isWide() ? 'w' : '');
    if (mode === lastMode) return;
    const vals = [...document.querySelectorAll('#app input[id], #app textarea[id]')].map((el) => [el.id, el.type === 'checkbox' ? el.checked : el.value]);
    const top = (document.querySelector('.content') || {}).scrollTop || 0;
    render();
    for (const [id, v] of vals) { const el = document.getElementById(id); if (el) { if (typeof v === 'boolean') el.checked = v; else el.value = v; } }
    const c = document.querySelector('.content'); if (c) c.scrollTop = top;
  }
  window.addEventListener('resize', onResize);
  const sbT = new WeakMap();
  document.addEventListener('scroll', (e) => { const el = e.target; if (!el || !el.classList) return; el.classList.add('sb-on'); clearTimeout(sbT.get(el)); sbT.set(el, setTimeout(() => el.classList.remove('sb-on'), 900)); }, true);
  const DT = window.DPTheme;
  if (DT && DT.st.th) S.t = DT.SPEC[DT.st.th].t;
  if (DT) DT.on(() => { if (DT.st.th) S.t = DT.SPEC[DT.st.th].t; render(); });
  function setTheme(t) {
    S.t = t; root.dataset.t = t;
    try { localStorage.setItem('dp-theme', t); } catch (e) {  }
    document.querySelectorAll('[data-act="theme"]').forEach((b) => {
      if (b.getAttribute('role') === 'switch') b.setAttribute('aria-checked', t === 'black');
      const u = b.querySelector('use'); if (u) u.setAttribute('href', `#i-${t === 'white' ? 'moon' : 'sun'}`);
      if (b.classList.contains('th-tog')) b.setAttribute('aria-label', themeLabel());
      if (b.classList.contains('link')) b.textContent = t === 'white' ? '블랙 테마' : '화이트 테마';
    });
    syncUrl();
    if (DT) { DT.onShell('t'); if (parent !== window) parent.postMessage({ dp: 'thUp', th: DT.st.th }, '*'); }
  }
  const runQuery = (after) => { S.ap[scr()] = { ...F() }; S.load = true; if (!isTab()) S.open[scr()] = false; render(); setTimeout(() => { S.load = false; if (after) after(); render(); }, P.has('still') ? 0 : 600); };
  const ask = (dlg) => { S.dlg = dlg; renderLayer(); };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, arg = el.dataset.arg || '';
    if (el.tagName === 'INPUT') { if (act === 'chkAll') H.chkAll(el); return; }
    if (H[act]) { e.preventDefault(); H[act](arg, el); }
  });
  const H = {
    noop: () => {},
    go: (a) => go(a), back, menu: () => go('menu', { m: '', sel: '', under: scr() }), todo: (a) => todo(a), toast: (a) => toast(a),
    open: (a) => openItem(a),
    sel: (a) => { S.sel = a; renderLayer(); }, drill: (a) => { S.m = a; renderLayer(); const mp = document.querySelector('.menu-panel'); if (mp) mp.scrollTop = 0; },
    clearRecent: () => { S.recent = []; renderLayer(); },
    theme: () => { setTheme(S.t === 'white' ? 'black' : 'white'); toast(S.t === 'black' ? '블랙 테마로 바꿨습니다' : '화이트 테마로 바꿨습니다'); },
    side: () => { S.side = !sideOpen(); render(); },
    sideTop: (a) => { if (!sideOpen()) { S.side = true; S.sideTop.add(a); } else if (S.sideTop.has(a)) S.sideTop.delete(a); else S.sideTop.add(a); render(); },
    fav: (a, el) => { el.classList.toggle('fav-on'); el.querySelector('use').setAttribute('href', el.classList.contains('fav-on') ? '#i-star-fill' : '#i-star'); toast(el.classList.contains('fav-on') ? '즐겨찾기에 추가했습니다' : '즐겨찾기에서 뺐습니다'); },
    st: (a) => { S.st = a; render(); }, view: (a) => { S.view = a; render(); },
    fold: () => { S.cond = !S.cond; render(); },
    reset: () => { Object.assign(S, { st: '전체', kw: '', cond: true }); render(); toast('조회 조건을 처음 상태로 되돌렸습니다'); },
    search: () => { S.sheet = ''; S.load = true; S.cond = !A && !isTab() ? S.cond : false; render(); setTimeout(() => { S.load = false; render(); }, P.has('still') ? 0 : 700); },
    tab: (a) => { S.tab = a; render(); }, tip: () => { S.tip = !S.tip; render(); },
    sheet: (a) => { S.sheet = a; renderLayer(); }, dlg: (a) => ask(a),
    closeLayer: () => { S.sheet = ''; S.dlg = ''; S.pop = null; renderLayer(); }, pickDate: () => { S.sheet = ''; renderLayer(); toast('날짜를 선택했습니다'); },
    save: () => { const n = document.getElementById('f-name'); if (n && !n.value.trim()) { S.err = true; S.tab = 'info'; render(); return; } S.err = false; ask('save'); },
    doSave: () => { S.dlg = ''; renderLayer(); toast('저장했습니다 (시연 화면 — 실제 저장 안 함)'); },
    doDelete: () => { S.dlg = ''; renderLayer(); toast('삭제 흐름 확인 완료 (시연 화면 — 실제 삭제 안 함)'); },
    switch: (a, el) => el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true'),
    segc: (a, el) => { el.parentElement.querySelectorAll('.segc-i').forEach((b) => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); },
    ctable: () => { S.chartTable = !S.chartTable; render(); },
    bartip: (a, el) => { const t = document.getElementById('bartip'); const i = +a, c = DP.chart; t.hidden = false;
      t.innerHTML = `<b>${c.months[i]}${i === 5 ? ' (8일까지)' : ''}</b><span><i class="sw s1"></i>매출 ${c.sales[i]}억</span><span><i class="sw s2"></i>매입 ${c.purchase[i]}억</span>`;
      const g = el.getBoundingClientRect(), p = el.parentElement.getBoundingClientRect(); t.style.left = Math.min(Math.max(g.left - p.left + g.width / 2, 70), p.width - 70) + 'px'; },
    q: () => (scr() === 't07' && !isTab() ? runQuery(() => { S.step = 2; S.open.t07 = true; }) : runQuery()), cfold: () => { S.open[scr()] = S.open[scr()] === false; render(); },
    creset: () => { S.f[scr()] = {}; S.ap[scr()] = {}; S.open[scr()] = true; S.sort[scr()] = scr() === 't04' ? { k: 'dt', dir: -1 } : null; if (scr() === 't07') S.step = 1; render(); toast('조회 조건을 처음 상태로 되돌렸습니다'); },
    pick: (a, el) => { if (a === '_sort') { S.pop = { k: 'pick', key: '_sort' }; return renderLayer(); }
      const cf = el.closest('.cf'), range = el.classList.contains('inp-range');
      S.pop = { k: 'pick', key: a, title: cf ? cf.querySelector('.cf-l').textContent : '선택', opts: range ? Object.keys(RANGE) : OPTS[scr()][a], range, def: range ? (scr() === 't07' ? '올해' : '3개월') : '' };
      renderLayer(); },
    pickSet: (a) => { F()[S.pop.key] = a; S.pop = null; render(); },
    sortSet: (a) => { const [k, d] = a.split('|'); S.sort.t04 = { k, dir: +d }; S.pop = null; render(); },
    sort: (a) => { const so = S.sort[scr()]; S.sort[scr()] = so && so.k === a ? { k: a, dir: -so.dir } : { k: a, dir: 1 }; render(); },
    fset: (a) => { const [k, v] = a.split('|'); F()[k] = v; render(); },
    lookup: (a) => { const [k, what] = a.split('|'); S.pop = { k: 'lookup', key: k, what, q: F()[k] || '' }; renderLayer(); },
    lookSet: (a) => { F()[S.pop.key] = a; S.pop = null; render(); },
    pop: (a) => { const s = scr();
      if (s === 't01') { S.rsel.t01 = +a; S.pop = { k: 't01d', i: +a }; }
      else if (s === 't03') { if (a !== 'new') S.rsel.t03 = +a; S.pop = { k: 't03d', i: a === 'new' ? 'new' : +a }; }
      else { S.rsel[s] = +a; S.pop = { k: 'rowd', i: +a, src: s }; }
      render(); },
    popK: (a) => { S.pop = { k: a, q: '' }; renderLayer(); },
    msgSave: (a) => { const ko = document.getElementById('m-ko'); if (!ko.value.trim()) { ko.focus(); ko.closest('.fld').classList.add('has-err'); toast('메시지(한글)를 입력해 주세요'); return; }
      if (a === 'new') DP.messages.unshift({ cd: 'MSG0015', gb: '알림', ko: ko.value, en: document.getElementById('m-en').value, tip: '', use: '사용', at: '2026-12-08' });
      else Object.assign(DP.messages[+a], { ko: ko.value, en: document.getElementById('m-en').value });
      S.pop = null; render(); toast(a === 'new' ? '메시지를 등록했습니다 (시연)' : '메시지를 저장했습니다 (시연)'); },
    ckRow: (a) => { const c = S.chk.t02; if (c.has(a)) c.delete(a); else c.add(a); render(); },
    chkAll: (el) => { const s = scr(); const rows = DP.employees; if (el.checked) rows.forEach((r) => S.chk[s].add(r.no)); else S.chk[s].clear(); render(); },
    appr: (a) => { const n = S.chk.t02 ? S.chk.t02.size : 0; if (!n) { toast(`${a}할 사원을 먼저 고르세요`); return; }
      ask({ title: `${n}명을 ${a}할까요?`, msg: a === '승인' ? '선택한 사원의 권한이 바로 적용됩니다.' : '반려 사유는 사원에게 알림으로 전달됩니다.', ok: a, tone: a === '승인' ? 'primary' : 'danger', icon: a === '승인' ? 'approve' : 'reject', act: 'apprDo', arg: a }); },
    apprDo: (a) => { DP.employees.forEach((r) => { if (S.chk.t02.has(r.no)) r.st = a; }); const n = S.chk.t02.size; S.chk.t02.clear(); S.dlg = ''; render(); toast(`${n}명을 ${a}했습니다 (시연)`); },
    mdSel: (a) => { S.rsel[scr()] = +a; if (scr() === 't05') { S.rsel.t05d = null; if (!isTab()) { S.md = true; render(); return scrollTop(); } } render(); },
    mdBack: () => { S.md = false; render(); }, dSel: (a) => { S.rsel.t05d = +a; render(); },
    rowAdd: (a) => { const g = DP.codeGroups[S.rsel.t05 ?? 0];
      if (a === 'm') { DP.codeGroups.push({ id: `CM0${10 + DP.codeGroups.length}`, nm: '새 코드 그룹', use: '사용', desc: '', codes: [], _st: '추가' }); S.rsel.t05 = DP.codeGroups.length - 1; }
      else { g.codes.push({ id: `NEW${g.codes.length + 1}`, nm: '새 코드', seq: g.codes.length + 1, use: '사용', _st: '추가' }); S.rsel.t05d = g.codes.length - 1; }
      render(); toast('행을 추가했습니다 · 저장해야 반영됩니다'); },
    rowDel: (a) => { const g = DP.codeGroups[S.rsel.t05 ?? 0];
      const r = a === 'm' ? g : g.codes[S.rsel.t05d]; if (!r) { toast('삭제할 행을 먼저 고르세요'); return; }
      r._st = r._st === '삭제' ? undefined : '삭제'; render(); toast(r._st ? '삭제 표시했습니다 · 저장해야 반영됩니다' : '삭제 표시를 취소했습니다'); },
    mdSave: () => { const n = DP.codeGroups.reduce((s, g) => s + (g._st ? 1 : 0) + g.codes.filter((c) => c._st).length, 0);
      if (!n) { toast('바뀐 내용이 없습니다'); return; }
      DP.codeGroups.forEach((g) => { g.codes = g.codes.filter((c) => c._st !== '삭제'); g.codes.forEach((c) => delete c._st); });
      for (let i = DP.codeGroups.length - 1; i >= 0; i--) if (DP.codeGroups[i]._st === '삭제') DP.codeGroups.splice(i, 1); else delete DP.codeGroups[i]._st;
      S.rsel.t05 = Math.min(S.rsel.t05 ?? 0, DP.codeGroups.length - 1); render(); toast(`${n}건을 저장했습니다 (시연)`); },
    step: (a) => { S.step = +a; render(); scrollTop(); },
    pSel: (a) => { S.rsel.t07 = +a; if (!isTab()) S.step = 3; render(); scrollTop(); },
    pNew: () => { S.rsel.t07 = 'new'; if (!isTab()) S.step = 3; render(); },
    pDel: () => { const i = S.rsel.t07; if (i === undefined || i === 'new') { toast('삭제할 상품을 먼저 고르세요'); return; }
      ask({ title: '이 상품을 삭제할까요?', msg: `${DP.products[i].nm} (${DP.products[i].cd})`, ok: '삭제', tone: 'danger', icon: 'delete', act: 'pDelDo', arg: i }); },
    pDelDo: (a) => { DP.products.splice(+a, 1); S.rsel.t07 = undefined; S.dlg = ''; render(); toast('상품을 삭제했습니다 (시연)'); },
    pSave: () => { const nm = document.getElementById('p-nm'); if (nm && !nm.value.trim()) { nm.focus(); nm.closest('.fld').classList.add('has-err'); toast('상품 명을 입력해 주세요'); return; }
      if (S.rsel.t07 === 'new') { DP.products.unshift({ cd: `P-00${String(DP.products.length + 1).padStart(2, '0')}`, div: '부품', nm: nm.value, stnd: '', unit: 'EA', price: 0, stock: 0, maker: '', inDt: '2026-12-08' }); S.rsel.t07 = 0; }
      else if (nm) DP.products[S.rsel.t07 ?? 0].nm = nm.value;
      if (!isTab()) S.step = 2; render(); toast('상품을 저장했습니다 (시연)'); },
    day: (a) => { S.day = +a; render(); },
    evAdd: () => { const t = document.getElementById('ev-t'); if (!t.value.trim()) { t.focus(); toast('일정 제목을 입력해 주세요'); return; } DP.events.push({ d: S.day, t: '13:00', title: t.value, cat: '회의' }); S.pop = null; render(); toast('일정을 추가했습니다 (시연)'); },
    upload: () => { if (S.up && S.up.p < 100) return; S.up = { nm: `현장_설치사진_0${DP.files.length}.jpg`, p: 0 };
      const tick = () => { S.up.p = Math.min(100, S.up.p + 25); if (S.up.p === 100) { DP.files.unshift({ nm: S.up.nm, size: '2.1MB', type: 'img', at: '2026-12-08 08:55', who: '김하늘' }); } render(); if (S.up.p < 100) setTimeout(tick, P.has('still') ? 0 : 300); };
      tick(); },
    fileDel: (a) => ask({ title: '이 파일을 삭제할까요?', msg: DP.files[+a].nm, ok: '삭제', tone: 'danger', icon: 'delete', act: 'fileDelDo', arg: a }),
    fileDelDo: (a) => { DP.files.splice(+a, 1); S.dlg = ''; render(); toast('파일을 삭제했습니다 (시연)'); },
    mcAdd: (a) => { S.mc.push(a); render(); }, mcDel: (a) => { S.mc = S.mc.filter((x) => x !== a); render(); },
    mcAll: (a) => { S.mc = a === '1' ? [...DP.mcomboOpts] : []; if (S.pop) renderLayer(); render(); },
    zipSet: (a) => { const ad = DP.addresses[+a]; S.f.zip = { ...(S.f.zip || {}), ...ad }; S.pop = null; render(); toast('주소를 넣었습니다 · 상세 주소를 입력하세요'); const d = document.getElementById('zip-dtl'); if (d) d.focus(); },
    zipClear: () => { S.f.zip = {}; render(); },
  };
  const OPTS = {
    t01: { gb: ['전체', '화면', '팝업', '포틀릿'] }, t02: { auth: ['전체', '일반 사용자', '부서 관리자', '시스템 관리자'], work: ['전체', '재직', '휴직', '퇴직'] },
    t03: { gb: ['전체', '알림', '확인', '오류'] }, qc: { gb: ['전체', '알림', '확인', '오류'] }, t07: { div: ['전체', '원자재', '부품', '완제품'] },
  };
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.ck !== undefined) { const c = S.chk[scr()]; if (t.checked) c.add(t.dataset.ck); else c.delete(t.dataset.ck); render(); }
    if (t.dataset.fc !== undefined) { F()[t.dataset.fc] = t.checked; }
    if (t.dataset.mc !== undefined) { if (t.checked) S.mc.push(t.dataset.mc); else S.mc = S.mc.filter((x) => x !== t.dataset.mc); render(); renderLayer(); }
    if (t.dataset.act === 'chkAll') H.chkAll(t);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.f) { F()[t.dataset.f] = t.value; return; }   // 조회 조건 · 입력 값은 다시 그리지 않고 상태에만 담는다
    const k = t.dataset.in; if (!k) return;
    const pos = t.selectionStart;
    if (k === 'popq') { S.pop.q = t.value; renderLayer(); }
    else { S[k] = t.value; if (k === 'q') renderLayer(); else render(); }
    const again = document.querySelector(`[data-in="${k}"]`); if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') back();
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.f) H.q();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'TR' && e.target.dataset.act) { e.preventDefault(); e.target.click(); }
  });
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.dpSet) { Object.assign(S, d.dpSet); render(); }
    if (d.dpGo) { if (d.dpGo === 'menu') { if (isTab()) { S.side = true; render(); } else if (S.s !== 'menu') go('menu', { m: '', sel: '', under: scr() }); } else go(d.dpGo, { tab: 'info', err: false }); }   // 체험 페이지의 화면 바로가기
    if (d.dpTheme && d.dpTheme !== S.t) setTheme(d.dpTheme);
    if (d.dpResize) onResize();   // 체험 페이지가 기기 크기를 바꿨을 때 (resize 이벤트를 기다리지 않음)
  });

  
  function runQA() {
    const go2 = () => {
      const W = document.documentElement.clientWidth;
      const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden],[aria-hidden="true"]'); };
      const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.className.baseVal || el.className || el.tagName).toString().trim().replace(/\s+/g, ' ').slice(0, 30);
      const inScroller = (el) => { for (let p = el.parentElement; p && p !== body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
      const scope = [...document.querySelectorAll('#app *, #layer *')].filter(vis);
      const overflow = scope.filter((el) => el.getBoundingClientRect().right > W + 0.5 && !inScroller(el)).map(name);
      const clipped = scope.filter((el) => { const cs = getComputedStyle(el); return el.children.length === 0 && el.scrollWidth > el.clientWidth + 1 && cs.overflowX === 'hidden' && cs.clip === 'auto' && cs.textOverflow !== 'ellipsis' && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA'; }).map(name);
      const ellipsis = scope.filter((el) => { const cs = getComputedStyle(el); return cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1; }).map(name);
      const layerOpen = document.getElementById('layer').classList.contains('open');
      const tapRoot = layerOpen ? '#layer' : '#app';
      const taps = [...document.querySelectorAll(`${tapRoot} a, ${tapRoot} button, ${tapRoot} input:not([type=radio]):not([type=checkbox]), ${tapRoot} textarea, ${tapRoot} label.radio, ${tapRoot} label.check, ${tapRoot} [role=tab], ${tapRoot} tr[data-act]`)].filter(vis);
      const smallTap = taps.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map((el) => { const r = el.getBoundingClientRect(); return name(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height); });
      const sizes = {}; let minBody = 99; const smallText = [];
      for (const rootEl of [document.getElementById('app'), document.getElementById('layer')]) {
        const tw = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
        while (tw.nextNode()) {
          const n = tw.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; if (!vis(el)) continue;
          const fs = parseFloat(getComputedStyle(el).fontSize); sizes[fs] = (sizes[fs] || 0) + 1;
          const cap = el.closest('[data-cap],th,.badge,.unit,.sb,.avatar,.av,.logo small,.dot,.req,.n');
          const fw = parseFloat(getComputedStyle(el).fontWeight), min = cap ? 12 : (A ? 12 : 13), t = n.textContent.trim().slice(0, 20);
          if (!cap) minBody = Math.min(minBody, fs);
          if (fs < min) smallText.push(fs + 'px ' + t);
          else if (fs < 14 && fw < 400) smallText.push(fs + 'px/' + fw + ' ' + t);
        }
      }
      const capMin = Math.min(...Object.keys(sizes).map(Number));
      const rect = (s) => { const el = document.querySelector(s); return el && vis(el) ? el.getBoundingClientRect() : null; };
      const ab = rect('.actionbar'), ct = rect('.content');
      const r = {
        page: location.search.replace(/[?&]qa=1/, ''), width: W, height: document.documentElement.clientHeight,
        docScrollWidth: document.documentElement.scrollWidth, horizontalOverflow: overflow.length, overflowItems: overflow.slice(0, 8),
        clippedText: clipped.length, clippedItems: clipped.slice(0, 8), ellipsis: ellipsis.length, ellipsisItems: ellipsis.slice(0, 6),
        tapTargets: taps.length, tapUnder44: smallTap.length, tapUnder44Items: smallTap.slice(0, 10),
        minBodyFont: minBody, minCaptionFont: capMin, textUnderRoleMin: smallText.length, textUnderRoleMinItems: smallText.slice(0, 8), fontSizes: sizes,
        actionbarOverContent: !!(ab && ct && ab.top < ct.bottom - 0.5), contentBottom: ct && Math.round(ct.bottom), actionbarTop: ab && Math.round(ab.top),
        dataCheck: DP.check, docHeight: Math.max(document.documentElement.scrollHeight, document.querySelector('.content') ? document.querySelector('.content').scrollHeight + (ct ? ct.top : 0) : 0),
      };
      const pre = document.createElement('pre'); pre.id = 'qa-result'; pre.textContent = JSON.stringify(r); pre.style.display = 'none'; body.appendChild(pre);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(go2, 80));
  }

  
  body.insertAdjacentHTML('afterbegin', A ? window.ICON_SPRITE_A : window.ICON_SPRITE_B);
  if (P.has('still')) root.classList.add('still');
  if (P.has('full')) root.classList.add('full');
  if (window === window.top && !P.has('still') && !P.has('qa')) root.classList.add('bare');
  if (!VIEWS[S.s] && S.s !== 'menu') S.s = 'home';
  if (P.has('pop')) { const [k, i] = P.get('pop').split(':'); S.pop = { k, i: i === 'new' ? 'new' : +i, q: '', src: S.s, key: i, what: i, opts: (OPTS[S.s] || {})[i] || [], title: '선택' }; }
  render();
  if (P.has('qa')) runQA();
})();
