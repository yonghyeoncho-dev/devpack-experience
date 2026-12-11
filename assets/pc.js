
(() => {
  const DP = window.DP;
  const P = new URLSearchParams(location.search);
  const root = document.documentElement;
  const MODE = root.dataset.m = P.get('m') === 'sdi' ? 'sdi' : 'mdi';
  const SH = window.DPShell;
  SH.sprite();
  const app = document.getElementById('app'), layer = document.getElementById('layer');
  
  const PCRES = [['fit', '창 맞춤'], ['1280x800', '1280×800'], ['1440x900', '1440×900'], ['1920x1080', '1920×1080']];
  const TPL = [['home', '대시보드'], ['emp', '직원관리'], ['code', '공통코드'], ['msg', '메시지 팝업'], ['quote', '조건 + 리스트'], ['prod', '조건 + 리스트 + 탭'], ['guide', '디자인 가이드']];
  
  const MT = [['A', '상단 + 세로 드롭다운'], ['B', '상단 2줄 (하위 메뉴 가로 줄)'], ['C', '상단 + 왼쪽 트리'], ['D', '상단 + 계단식 팝업 (왼쪽 메뉴 없음)'], ['E', '왼쪽 아이콘 막대 + 팝업 트리 (상단 메뉴 없음)'], ['F', '상단 + 전체 폭 메가 메뉴']];
  const mtOk = (v) => (MT.some((m) => m[0] === v) ? v : '');
  const mtLoad = () => { let v = P.get('mt'); if (v === null) { try { v = localStorage.getItem('dp-exp-mt'); } catch (e) { v = ''; } } return mtOk(String(v || '').toUpperCase()); };
  const mtSave = (v) => { try { localStorage.setItem('dp-exp-mt', v); } catch (e) {  } };
  const mtName = (v) => (v ? `유형 ${v} · ${MT.find((m) => m[0] === v)[1]}` : '쇼케이스 기본 · 상단 + 아이콘 줄 + 트리');
  const mtBar = (cur) => (MODE !== 'mdi' ? '' : `<div class="sc-mt" role="group" aria-label="메뉴 유형 (기존 DevPack 메뉴 옵션)"><span class="sc-mt-l">메뉴</span>${[['', '기본'], ...MT.map(([k]) => [k, k])].map(([k, l]) => `<button type="button" data-mt="${k}" aria-pressed="${k === cur}" title="${mtName(k)}" aria-label="메뉴 ${mtName(k)}">${l}</button>`).join('')}<b class="sc-mt-now" aria-live="polite">${cur ? MT.find((m) => m[0] === cur)[1] : '쇼케이스 기본'}</b></div>`);
  const NARROW = window.innerWidth < (MODE === 'mdi' ? 1200 : 900) && !P.has('emb');
  const requestedRes = PCRES.some(([key]) => key === P.get('res')) ? P.get('res') : null;
  let resNow = requestedRes || (NARROW ? '1280x800' : 'fit');
  const inlineMDI = MODE === 'mdi' && !P.has('emb') && (!requestedRes || requestedRes === 'fit');
  function setResolution(value) {
    resNow = value;
    const url = new URL(location.href);
    url.searchParams.set('res', value);
    history.replaceState(history.state, '', url);
  }
  const resHref = (v, keep) => { const q = new URLSearchParams(location.search); ['res', 'emb', 'sc', 'd', 't'].forEach((k) => q.delete(k)); Object.entries(keep || {}).forEach(([k, x]) => q.set(k, x)); if (v !== 'fit' || NARROW) q.set('res', v); return SH.href(`pc.html?${q}`) + location.hash; };
  const BADGE = '대표 업무 6종 + 대시보드 · 그 밖의 메뉴는 구조만';
  const NOTE = '가상 데이터 · 디자인 검토용 HTML 재구성 (실제 납품 · Nexacro 화면 아님)';
  const scrollPositions = new WeakMap();
  function keepWorkspaceScroll(workspace, resize) {
    const positions = Array.from(workspace?.querySelectorAll('.wa, .gd-wrap, .tree-l, .tabs') || [], (element) => {
      const { scrollTop, scrollLeft } = element;
      const prior = scrollPositions.get(element);
      return {
        element,
        top: prior?.appliedTop === scrollTop ? prior.top : scrollTop,
        left: prior?.appliedLeft === scrollLeft ? prior.left : scrollLeft,
      };
    });
    resize();
    for (const position of positions) {
      const { element, top, left } = position;
      element.scrollTop = top;
      element.scrollLeft = left;
      scrollPositions.set(element, { ...position, appliedTop: element.scrollTop, appliedLeft: element.scrollLeft });
    }
  }
  if (resNow !== 'fit' && !P.has('emb') && !inlineMDI) {
    const [w, h] = resNow.split('x').map(Number), q = new URLSearchParams(location.search); q.delete('res'); q.set('sc', '0'); q.set('emb', '1'); q.set('d', SH.st.d); q.set('t', SH.st.t);
    root.classList.add('pc-framed');
    app.innerHTML = `<div class="pc-stage"><iframe id="dp-frame" title="PC 화면 ${w}×${h}" src="pc.html?${q}${location.hash}" style="width:${w}px;height:${h}px"></iframe><span class="pc-size">${w}×${h} · 창에 맞춰 축소</span></div>`;
    const fr = document.getElementById('dp-frame'), stg = app.firstElementChild;
    const sizeLabel = stg.querySelector('.pc-size');
    const fit = () => {
      const fixed = resNow !== 'fit';
      const width = fixed ? Number(resNow.split('x')[0]) : Math.max(1200, stg.clientWidth);
      const height = fixed ? Number(resNow.split('x')[1]) : Math.max(1, stg.clientHeight - 56);
      const scale = Math.max(0.01, Math.min((stg.clientWidth - 48) / width, (stg.clientHeight - 56) / height, 1));
      keepWorkspaceScroll(MODE === 'mdi' ? fr.contentDocument?.getElementById('app') : null, () => {
        fr.style.width = `${width}px`;
        fr.style.height = `${height}px`;
      });
      fr.style.transform = `translate(-50%, -50%) scale(${scale})`;
      fr.title = `PC ?? ${width}?${height}`;
      sizeLabel.textContent = fixed ? fr.title + ' ? ?? ?? ??' : '? ??';
    };
    new ResizeObserver(fit).observe(stg); fit();
    let tplCur = P.get('s') || (location.hash.slice(2) || 'home'), mtCur = mtLoad();
    const paint = () => SH.strip({ prod: MODE, res: PCRES, resCur: resNow, tpl: TPL, tplCur, badge: BADGE, note: NOTE, extra: mtBar(mtCur),
      on: (k, v) => { if (k === 'res') { if (MODE === 'mdi') { setResolution(v); fit(); } else location.href = resHref(v); } if (k === 'tpl') { tplCur = v; fr.contentWindow.postMessage({ dp: 'tpl', v }, '*'); } } });
    paint();
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('#sc [data-mt]'); if (!b) return; mtCur = mtOk(b.dataset.mt); mtSave(mtCur); fr.contentWindow.postMessage({ dp: 'mt', v: mtCur }, '*'); paint(); const f = document.querySelector(`#sc [data-mt="${mtCur}"]`); if (f) f.focus(); });
    return;
  }
  if (inlineMDI) {
    app.classList.add('pc-inline-mdi');
    new ResizeObserver(fitMDI).observe(app);
  }
  function fitMDI() {
    const availableWidth = app.clientWidth;
    const toolbarHeight = document.getElementById('sc').getBoundingClientRect().height;
    const availableHeight = Math.max(1, window.innerHeight - toolbarHeight);
    const fixed = resNow !== 'fit';
    const width = fixed ? Number(resNow.split('x')[0]) : Math.max(1200, availableWidth);
    const scale = Math.max(0.01, Math.min(availableWidth / width, fixed ? availableHeight / Number(resNow.split('x')[1]) : 1, 1));
    const height = fixed ? Number(resNow.split('x')[1]) : availableHeight / scale;
    keepWorkspaceScroll(app, () => {
      app.style.setProperty('--mdi-width', `${width}px`);
      app.style.setProperty('--mdi-height', `${height}px`);
      app.style.setProperty('--mdi-scale', scale);
    });
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const I = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const won = (n) => Number(n).toLocaleString('ko-KR');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  
  const TREE = [
    ['시스템', 'system', [
      ['사용자 관리', ['사용자 관리', '접속 이력 조회']],
      ['시스템 관리', ['공통코드 관리', '메시지 관리', '용어 관리', '용어 빠른 등록', '공지사항 관리', '도움말 관리', '배치 작업 관리', '로고 관리', '로그 조회', '부서 관리', '화면 사용 이력', '라이선스 현황', '사용자 가이드 관리']],
      ['메뉴 관리', ['프로그램 관리', '메뉴 그룹 관리', '메뉴 일괄 등록', '시스템별 메뉴 관리']],
      ['권한 관리', ['권한 관리', '사용자별 권한', '권한별 사용자']],
      ['대시보드 관리', ['대시보드 화면 관리', '위젯 관리', '위젯 배치 관리']],
      ['커뮤니티', ['게시판', '댓글 게시판', '의견 게시판']]]],
    ['유틸리티', 'util', [
      ['공통 기능', ['팝업 화면 호출', '공통 버튼 제어', '피벗 분석', '파일 첨부', '날짜 · 숫자 함수', '그리드 속성 제어', '그리드 선택 제어', '그리드 필터', '그리드 합계 · 정렬', '공통 함수', '엑셀 내려받기', '엑셀 올리기']],
      ['화면 구성 예제', ['편집기', '일정 차트', '이미지 첨부', '다국어 메시지', '목록 페이지 나눔', '팝업 호출', '저장 처리 흐름', '넓은 화면 배치', '화면 작성 규칙']],
      ['컴포넌트 예제', ['달력', '콤보박스', '다중 선택 콤보박스', '차트', '화면 분할']],
      ['기타 연동', ['암호화', '휴일 정보', '메일 발송', '동영상 재생', '주소 검색']]]],
    ['템플릿', 'template', [
      ['데이터 처리', ['메시지 목록', '메시지 상세', '메시지 팝업']],
      ['화면 유형', ['조건 + 리스트', '조건 + 리스트 + 상세 리스트', '조건 + 상세 + 리스트', '조건 + 리스트 + 왼쪽 상세', '조건 + 리스트 + 상세', '조건 + 리스트 + 탭']],
      ['업무 예제', ['공통코드', '직원관리', '상품관리', '협력사 조회', '협력사 관리', '협력사 담당자 관리']],
      ['빠른 입력', ['공통코드 빠른 입력', '메시지 빠른 입력']]]],
    ['가이드', 'help', [
      ['컴포넌트 가이드', ['텍스트', '버튼', '입력 · 마스크 입력', '체크박스 · 라디오', '파일 · 그룹 박스', '그리드', '탭', '그리드 단축키']],
      ['화면 가이드', ['조회 영역', '상세 영역']],
      ['기타 가이드', ['아이콘', '가이드 모음']]]],
  ];
  const IMPL = { '메시지 팝업': 'msg', '조건 + 리스트': 'quote', '조건 + 리스트 + 탭': 'prod', '공통코드': 'code', '직원관리': 'emp', '버튼': 'guide' };
  const ITEMS = TREE.flatMap(([top, , groups]) => groups.flatMap(([g, items]) => items.map((n) => ({ top, g, n, key: IMPL[n] || `m:${n}` }))));
  const pathOf = (key) => ITEMS.find((it) => it.key === key);
  const keyOfName = (n) => IMPL[n] || `m:${n}`;

  
  const DEF_TOP = '템플릿';
  const S = { t: root.dataset.t, top: DEF_TOP, tree: P.get('tree') !== '0', rail: 'menu', closed: new Set(), um: P.has('um'), q: '', qOpen: false, tl: false,
    tabs: [], act: 'home', home: null, mega: P.get('mega') || '', dlg: null, pop: null, sdiKey: 'home', sdiSt: null,
    mt: mtLoad(), drop: P.get('drop') || '', grp: '', lw: false, ep: P.get('ep') || '' };   // 메뉴 유형 · 열린 드롭다운(A · D · F) · 고른 중메뉴(A · B) · 홈에서 왼쪽 메뉴 표시(C 등) · E 팝업 트리
  const favs = new Set(['emp']);

  
  const chipTone = (v) => ({ 승인: 'ok', 완료: 'ok', 재직: 'ok', 사용: 'ok', 보관: 'ok', 진행: 'br', 제출: 'br', 대기: 'warn', 보류: 'warn', 휴직: 'warn', '작성 중': '', 반려: 'bad', 오류: 'bad', 퇴직: '', 미사용: '', 미보관: '', 알림: 'br', 확인: '' }[v] ?? '');
  const chip = (v) => `<span class="chip ${chipTone(v)}">${esc(v)}</span>`;
  const btn = (l, cls, act, v = '', icon = '') => `<button type="button" class="btn ${cls}" data-a="${act}" data-v="${esc(v)}">${icon ? I(icon) : ''}${l}</button>`;
  const opt = (arr, cur, all) => (all ? `<option value="">${all}</option>` : '') + arr.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  const sel = (key, arr, cur, all, attr = 'f') => `<select class="sel" data-${attr}="${key}" aria-label="${key}">${opt(arr, cur, all)}</select>`;
  const inp = (key, v, ph = '', attr = 'f', extra = '') => `<input class="in" data-${attr}="${key}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph || key)}" ${extra}>`;
  const cf = (l, ctl, cls = '') => `<div class="cf ${cls}"><label>${l}</label>${ctl}</div>`;
  const sortTh = (st, k, l, cls = '') => { const on = st.sort && st.sort.k === k; return `<th class="sortable ${cls}" data-a="sort" data-v="${k}" aria-sort="${on ? (st.sort.dir > 0 ? 'ascending' : 'descending') : 'none'}">${l}<span class="so${on ? ' on' : ''}">${I(on && st.sort.dir < 0 ? 'arrow_down' : 'arrow_up')}</span></th>`; };
  const sortRows = (st, rows) => { if (!st.sort) return rows; const { k, dir } = st.sort; return [...rows].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * dir); };
  const phead = (key, st) => {
    const it = pathOf(key), sc = SCR[key.startsWith('m:') ? 'stub' : key], title = it ? it.n : sc.t;
    const crumbs = it ? [it.top, it.g, it.n] : ['홈'];
    const acts = sc.acts ? sc.acts(st) : '';
    if (MODE === 'sdi') return '';
    return `<div class="ph"><button type="button" class="ib fav${favs.has(key) ? ' on' : ''}" data-a="fav" data-v="${esc(key)}" aria-label="즐겨찾기" aria-pressed="${favs.has(key)}">${I(favs.has(key) ? 'star-fill' : 'star')}</button>
      <h2>${esc(title)}</h2><div class="bc">${crumbs.map((c, i) => `${i ? I('right') : ''}<span>${esc(c)}</span>`).join('')}</div><div class="btns">${acts}</div></div>`;
  };
  const stdActs = (o = {}) => [o.nw !== false ? btn('신규', '', 'new', '', 'add') : '', o.del !== false ? btn('삭제', '', 'del', '', 'delete') : '', o.save !== false ? btn('저장', '', 'save', '', 'save') : '', btn('조회', 'btn-p', 'search', '', 'search')].join('');

  
  function chartSvg() {
    const c = DP.chart, W = 640, H = 240, L = 36, B = 28, T = 8, max = 60, n = c.months.length, gw = (W - L) / n, bw = 18;
    const y = (v) => T + (H - T - B) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="최근 6개월 매출액 · 매입액 막대 차트 (단위 억 원)">`;
    for (let v = 0; v <= max; v += 20) s += `<line class="gl" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    c.months.forEach((m, i) => {
      const cx = L + gw * i + gw / 2;
      s += `<rect class="hit" data-i="${i}" x="${L + gw * i + 4}" y="${T}" width="${gw - 8}" height="${H - T - B}" rx="6"/>`;
      s += `<path class="s1" d="${bar(cx - bw - 2, y(c.sales[i]), bw, y(0) - y(c.sales[i]))}"/><path class="s2" d="${bar(cx + 2, y(c.purchase[i]), bw, y(0) - y(c.purchase[i]))}"/>`;
      s += `<text class="ax" x="${cx}" y="${H - 8}" text-anchor="middle">${m}${i === n - 1 && c.partialLast ? '*' : ''}</text>`;
    });
    return `${s}</svg>`;
    function bar(x, yy, w, h) { const r = Math.min(4, h); return `M${x},${yy + h}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + w - r}Q${x + w},${yy} ${x + w},${yy + r}V${yy + h}Z`; }
  }
  function home() {
    const k = DP.kpi, hero = k.find((x) => x.id === 'sales'), small = k.filter((x) => x.id !== 'sales');
    const kp = `<div class="kpis"><div class="pn kpi k-hero"><div class="k-l">${I('sales')}${hero.label}</div><div class="k-v">${hero.value}<small>${hero.unit}</small></div><div class="k-n">${hero.note} · 12월 8일 기준</div><div class="bar"><i style="width:${hero.value}%"></i></div></div>
      ${small.map((x) => `<button type="button" class="pn kpi" data-a="kgo" data-v="${x.id}" style="text-align:left">${x.alert ? '<span class="k-dot" aria-hidden="true"></span>' : ''}<div class="k-l">${I(x.icon)}${x.label}</div><div class="k-v">${x.value}<small>${x.unit}</small></div><div class="k-n">${x.note}</div></button>`).join('')}</div>`;
    const chart = `<section class="pn"><div class="pn-h"><h3>판매 상황</h3><span class="cnt">최근 6개월 · 억 원</span><div class="tools ch lg" style="padding:0"><span><i style="background:var(--chart-series-1, var(--ch1))"></i>매출액</span><span><i style="background:var(--chart-series-2, var(--ch2))"></i>매입액</span></div></div>
      <div class="ch">${chartSvg()}<div class="tip" id="tip"></div><div class="muted" style="font-size:12px">* 12월은 8일까지 집계</div></div></section>`;
    const appr = `<section class="pn"><div class="pn-h"><h3>결재 현황</h3><span class="cnt"><b>${DP.approvals.length}</b>건</span><div class="tools"><button class="btn btn-q" data-a="go" data-v="emp">전체 ${I('right')}</button></div></div>
      <ul class="lst">${DP.approvals.map((a) => `<li><div class="t"><b>${esc(a.title)}</b><span>${a.type} · ${a.who} · ${a.date}</span></div>${chip(a.status)}</li>`).join('')}</ul></section>`;
    const today = DP.events.filter((e) => e.d === 8);
    const sched = `<section class="pn"><div class="pn-h"><h3>오늘 일정</h3><span class="cnt">12월 8일</span></div><ul class="lst">${today.map((e) => `<li><span class="tm">${e.t}</span><div class="t"><b>${esc(e.title)}</b><span>${e.cat}</span></div></li>`).join('')}</ul></section>`;
    const notice = `<section class="pn"><div class="pn-h"><h3>공지사항</h3></div><ul class="lst">${DP.notices.map((n) => `<li><div class="t"><b>${esc(n.title)}</b><span>${n.cat} · ${n.date}</span></div>${n.isNew ? '<span class="chip br plain">새 글</span>' : ''}</li>`).join('')}</ul></section>`;
    const team = `<section class="pn"><div class="pn-h"><h3>바로가기</h3></div><div class="pn-b" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">${[['emp', 'team', '직원관리'], ['code', 'code', '공통코드'], ['msg', 'message', '메시지 팝업'], ['quote', 'list', '조건 + 리스트']].map(([k2, ic, l]) => `<button class="btn" style="justify-content:flex-start;height:40px" data-a="go" data-v="${k2}">${I(ic)}${l}</button>`).join('')}</div></section>`;
    return `<div class="dash">${kp}<div class="d2">${chart}${appr}</div><div class="d3">${sched}${notice}${team}</div></div>`;
  }

  
  const EMPTY_EMP = { no: '', nm: '', dept: 'D220', deptNm: '', pos: '사원', job: '', auth: '일반 사용자', work: '재직', st: '대기' };
  const joinDt = (no) => (no ? `20${no.slice(3, 5)}-03-02` : '');
  function emp(st) {
    const ap = st.ap, rows = sortRows(st, st.data.filter((r) => (!ap.no || r.no.includes(ap.no.toUpperCase())) && (!ap.nm || r.nm.includes(ap.nm)) && (!ap.dept || r.dept === ap.dept) && (!ap.pos || r.pos === ap.pos)));
    const f = st.form, e = st.err || {};
    const dSel = (k, arr, v) => `<select class="sel" data-d="${k}" aria-label="${k}">${opt(arr, v)}</select>`;
    return `<section class="pn"><div class="cnd">${cf('사원번호', inp('no', st.f.no, '예: E2019'))}${cf('사원명', inp('nm', st.f.nm, '이름'))}${cf('부서', sel('dept', DP.depts.map((d) => [d.cd, d.nm]), st.f.dept, '전체'))}${cf('직급', sel('pos', ['부장', '차장', '과장', '대리', '사원'], st.f.pos, '전체'))}</div></section>
    <section class="pn grow"><div class="pn-h"><h3>직원 목록</h3><span class="cnt">총 <b>${rows.length}</b>명</span><div class="tools">${btn('엑셀 다운로드', 'btn-q', 'excel', '', 'download')}</div></div>
      <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순번</th>${sortTh(st, 'no', '사원번호')}${sortTh(st, 'nm', '사원명')}${sortTh(st, 'deptNm', '부서')}<th>직급</th><th>업무</th><th>권한</th><th class="ctr">재직</th><th class="ctr">입사일</th></tr></thead>
      <tbody>${rows.length ? rows.map((r, i) => `<tr class="${r.no === st.selNo && !st.isNew ? 'on' : ''}" data-a="row" data-v="${r.no}"><td class="rn">${i + 1}</td><td class="code">${r.no}</td><td class="strong">${esc(r.nm)}</td><td>${r.deptNm}</td><td>${r.pos}</td><td>${r.job}</td><td>${r.auth}</td><td class="ctr">${chip(r.work)}</td><td class="ctr tnum">${joinDt(r.no)}</td></tr>`).join('') : '<tr class="empty"><td colspan="9">조회된 직원이 없습니다. 조건을 바꿔 다시 조회해 보세요.</td></tr>'}</tbody></table></div></section>
    <section class="pn"><div class="pn-h"><h3>직원 상세정보</h3>${st.isNew ? '<span class="chip ok plain">신규 입력</span>' : st.dirty ? '<span class="chip warn plain">수정 중</span>' : ''}</div>
      <div class="pn-b fm">
        <label>사원번호</label><input class="in" value="${esc(st.isNew ? '저장 시 자동 부여' : f.no)}" readonly aria-label="사원번호">
        <label>사원명<span class="req">*</span></label><input class="in${e.nm ? ' err' : ''}" data-d="nm" value="${esc(f.nm)}" placeholder="이름" aria-label="사원명">
        <label>부서</label>${dSel('dept', DP.depts.map((d) => [d.cd, d.nm]), f.dept)}
        <label>직급</label>${dSel('pos', ['부장', '차장', '과장', '대리', '사원'], f.pos)}
        <label>업무</label><input class="in" data-d="job" value="${esc(f.job)}" placeholder="예: 영업" aria-label="업무">
        <label>권한</label>${dSel('auth', ['일반 사용자', '부서 관리자', '시스템 관리자'], f.auth)}
        <label>재직 구분</label><div class="rad">${['재직', '휴직', '퇴직'].map((w) => `<label><input type="radio" name="work-${st.id}" data-d="work" value="${w}"${f.work === w ? ' checked' : ''}>${w}</label>`).join('')}</div>
        <label>입사일</label><input class="in" type="date" data-d="jd" value="${esc(f.jd || joinDt(f.no))}" aria-label="입사일">
        <label>이메일</label><input class="in" data-d="mail" value="${esc(f.mail || (f.no ? `${f.no.toLowerCase()}@demo.example` : ''))}" placeholder="name@demo.example" aria-label="이메일">
        ${e.nm ? '<span></span><span class="err-t" style="grid-column:2/3">사원명을 입력해 주세요.</span>' : ''}
      </div></section>`;
  }

  
  function code(st) {
    const ap = st.ap, groups = st.data.filter((g) => (!ap.use || g.use === ap.use) && (!ap.nm || g.nm.includes(ap.nm) || g.id.includes(ap.nm.toUpperCase())));
    const g = st.data.find((x) => x.id === st.gid) || groups[0]; if (g) st.gid = g.id;
    const mark = (c) => (c._st === 'new' ? '<span class="chip ok plain">신규</span>' : c._st === 'del' ? '<span class="chip bad plain">삭제</span>' : c._st === 'mod' ? '<span class="chip warn plain">수정</span>' : '');
    return `<section class="pn"><div class="cnd">${cf('사용여부', sel('use', ['사용', '미사용'], st.f.use, '전체'))}${cf('그룹', inp('nm', st.f.nm, '그룹 코드 또는 이름'))}</div></section>
    <div class="split">
      <section class="pn"><div class="pn-h"><h3>코드 그룹</h3><span class="cnt"><b>${groups.length}</b>개</span></div>
        <div class="gd-wrap"><table class="gd"><thead><tr><th>그룹 코드</th><th>그룹 이름</th><th class="ctr">사용</th></tr></thead>
        <tbody>${groups.map((x) => `<tr class="${g && x.id === g.id ? 'on' : ''}" data-a="grp" data-v="${x.id}"><td class="code">${x.id}</td><td><b class="strong">${esc(x.nm)}</b><div class="muted" style="font-size:12px;margin-top:-2px">${esc(x.desc)}</div></td><td class="ctr">${chip(x.use)}</td></tr>`).join('') || '<tr class="empty"><td colspan="3">조회된 그룹이 없습니다.</td></tr>'}</tbody></table></div></section>
      <section class="pn"><div class="pn-h"><h3>${g ? esc(g.nm) : '코드'} 코드</h3><span class="cnt"><b>${g ? g.codes.filter((c) => c._st !== 'del').length : 0}</b>개</span>
        <div class="tools">${btn('행 추가', 'btn-q', 'addRow', '', 'add')}${btn('행 삭제', 'btn-q', 'delRow', '', 'minus')}</div></div>
        <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순서</th><th>코드</th><th>코드 이름</th><th class="ctr">사용</th><th class="ctr">상태</th></tr></thead>
        <tbody>${g ? g.codes.map((c, i) => `<tr class="${i === st.ci ? 'on' : ''} ${c._st ? `st-${c._st}` : ''}" data-a="crow" data-v="${i}"><td class="rn"><input class="in cell-in num" data-c="${i}|seq" value="${c.seq}" aria-label="순서" style="text-align:center"></td>
          <td><input class="in cell-in code" data-c="${i}|id" value="${esc(c.id)}" aria-label="코드"${c._st === 'new' ? '' : ' readonly style="background:transparent;color:var(--br);font-weight:600"'}></td>
          <td><input class="in cell-in" data-c="${i}|nm" value="${esc(c.nm)}" aria-label="코드 이름" placeholder="코드 이름"></td>
          <td class="ctr keep"><select class="sel cell-in" data-c="${i}|use" aria-label="사용">${opt(['사용', '미사용'], c.use)}</select></td><td class="ctr keep">${mark(c)}</td></tr>`).join('') : ''}</tbody></table></div></section>
    </div>`;
  }

  
  function msg(st) {
    const ap = st.ap, rows = st.data.filter((r) => (!ap.cd || r.cd.includes(ap.cd.toUpperCase())) && (!ap.gb || r.gb === ap.gb) && (!ap.tx || r.ko.includes(ap.tx) || r.en.toLowerCase().includes(ap.tx.toLowerCase())));
    return `<section class="pn"><div class="cnd">${cf('메시지 코드', inp('cd', st.f.cd, 'MSG0001'))}${cf('메시지 유형', sel('gb', ['알림', '확인', '오류'], st.f.gb, '전체'))}${cf('메시지', inp('tx', st.f.tx, '한글 또는 영문 내용'), 'wide')}</div></section>
    <section class="pn grow"><div class="pn-h"><h3>메시지 목록</h3><span class="cnt">총 <b>${rows.length}</b>건</span><div class="tools"><span class="muted" style="font-size:12px">행을 누르면 입력 팝업이 열립니다</span></div></div>
      <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순번</th><th>메시지 코드</th><th class="ctr">유형</th><th>메시지(한글)</th><th>메시지(영문)</th><th class="ctr">사용</th><th class="ctr">등록일</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr class="${r.cd === st.selCd ? 'on' : ''}" data-a="mrow" data-v="${r.cd}"><td class="rn">${i + 1}</td><td class="code">${r.cd}</td><td class="ctr">${chip(r.gb)}</td><td class="strong">${esc(r.ko)}</td><td class="muted">${esc(r.en)}</td><td class="ctr">${chip(r.use)}</td><td class="ctr tnum">${r.at}</td></tr>`).join('') || '<tr class="empty"><td colspan="7">조회된 메시지가 없습니다.</td></tr>'}</tbody></table></div></section>`;
  }
  function msgPop(st) {
    const p = S.pop, r = p.form, e = p.err || {};
    return `<div class="dim" data-a="mclose"></div><div class="md" role="dialog" aria-modal="true" aria-labelledby="md-t"><div class="md-h"><h3 id="md-t">${p.isNew ? '메시지 등록' : '메시지 수정'}</h3><small>입력 팝업</small><button class="ib" data-a="mclose" aria-label="닫기">${I('close')}</button></div>
      <div class="md-b"><div class="fm">
        <label>메시지 코드</label><input class="in" value="${esc(r.cd)}" readonly aria-label="메시지 코드">
        <label>유형<span class="req">*</span></label><div class="seg" role="radiogroup">${['알림', '확인', '오류'].map((g) => `<button type="button" role="radio" aria-checked="${r.gb === g}" class="${r.gb === g ? 'on' : ''}" data-a="mgb" data-v="${g}">${g}</button>`).join('')}</div>
        <label>메시지(한글)<span class="req">*</span></label><input class="in${e.ko ? ' err' : ''}" data-p="ko" value="${esc(r.ko)}" placeholder="화면에 보일 한글 메시지" aria-label="메시지(한글)">
        ${e.ko ? '<span></span><span class="err-t">메시지(한글)를 입력해 주세요.</span>' : ''}
        <label>메시지(영문)</label><input class="in" data-p="en" value="${esc(r.en)}" placeholder="English message" aria-label="메시지(영문)">
        <label>툴팁</label><textarea class="ta" data-p="tip" placeholder="마우스를 올렸을 때 보일 설명" aria-label="툴팁">${esc(r.tip)}</textarea>
        <label>사용</label><div style="display:flex;align-items:center;gap:10px"><button type="button" class="sw" role="switch" aria-checked="${r.use === '사용'}" aria-label="사용" data-a="muse"></button><span class="muted">끄면 화면에 표시하지 않습니다</span></div>
      </div></div>
      <div class="md-f">${btn('취소', '', 'mclose')}${btn('저장', 'btn-p', 'msave')}</div></div>`;
  }

  
  const PAGE = 6;
  function quote(st) {
    const ap = st.ap, rows = sortRows(st, st.data.filter((r) => (!ap.user || r.user.includes(ap.user)) && (!ap.no || r.no.includes(ap.no)) && (!ap.st || r.st === ap.st) && (!ap.fr || r.dt >= ap.fr) && (!ap.to || r.dt <= ap.to)));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE)); st.pg = Math.min(st.pg, pages); const view = rows.slice((st.pg - 1) * PAGE, st.pg * PAGE);
    const sum = rows.reduce((s, r) => s + r.amt, 0);
    return `<section class="pn"><div class="cnd">${cf('사용자', inp('user', st.f.user, '사용자 이름'))}${cf('견적번호', inp('no', st.f.no, 'Q-2026-'))}
      ${cf('견적일', `<div class="rng"><input class="in" type="date" data-f="fr" value="${st.f.fr}" aria-label="시작일"><span class="tl">~</span><input class="in" type="date" data-f="to" value="${st.f.to}" aria-label="종료일"></div>`, 'wide')}${cf('견적상태', sel('st', ['작성 중', '제출', '승인', '반려'], st.f.st, '전체'))}</div></section>
    <section class="pn grow"><div class="pn-h"><h3>견적 목록</h3><span class="cnt">총 <b>${rows.length}</b>건 · 금액 합계 ${won(sum)}원</span><div class="tools">${btn('엑셀 다운로드', 'btn-q', 'excel', '', 'download')}</div></div>
      <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순번</th>${sortTh(st, 'no', '견적번호')}${sortTh(st, 'dt', '견적일', 'ctr')}${sortTh(st, 'client', '거래처')}<th>사용자</th>${sortTh(st, 'amt', '견적 금액', 'num')}<th class="ctr">견적상태</th><th class="ctr">진행</th><th class="ctr">보관</th></tr></thead>
      <tbody>${view.map((r, i) => `<tr class="${r.no === st.selNo ? 'on' : ''}" data-a="qrow" data-v="${r.no}"><td class="rn">${(st.pg - 1) * PAGE + i + 1}</td><td class="code">${r.no}</td><td class="ctr tnum">${r.dt}</td><td class="strong">${esc(r.client)}</td><td>${r.user}</td><td class="num">${won(r.amt)}</td><td class="ctr">${chip(r.st)}</td><td class="ctr">${chip(r.prog)}</td><td class="ctr muted">${r.keep}</td></tr>`).join('') || '<tr class="empty"><td colspan="9">조회된 견적이 없습니다.</td></tr>'}</tbody>
      ${view.length ? `<tfoot><tr><td colspan="5">이 페이지 합계</td><td class="num">${won(view.reduce((s, r) => s + r.amt, 0))}</td><td colspan="3"></td></tr></tfoot>` : ''}</table></div>
      <div class="pg"><button data-a="pg" data-v="${st.pg - 1}" aria-label="이전 페이지"${st.pg === 1 ? ' disabled' : ''}>${I('chevron_left')}</button>${Array.from({ length: pages }, (_, i) => `<button data-a="pg" data-v="${i + 1}" class="${st.pg === i + 1 ? 'on' : ''}" aria-current="${st.pg === i + 1 ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button data-a="pg" data-v="${st.pg + 1}" aria-label="다음 페이지"${st.pg === pages ? ' disabled' : ''}>${I('right')}</button></div></section>`;
  }

  
  function prod(st) {
    const ap = st.ap, rows = st.data.filter((r) => (!ap.div || r.div === ap.div) && (!ap.nm || r.nm.includes(ap.nm) || r.cd.includes(ap.nm.toUpperCase())));
    const r = rows.find((x) => x.cd === st.selCd) || rows[0]; if (r) st.selCd = r.cd;
    const sd0 = r ? r.cd.charCodeAt(5) : 1, months = ['7월', '8월', '9월', '10월', '11월', '12월'];
    const flow = months.map((m, i) => { const inQ = Math.round((r ? r.stock : 0) * (0.18 + ((sd0 + i * 7) % 9) / 40)), out = Math.round(inQ * (0.7 + ((sd0 + i) % 5) / 20)); return { m, inQ, out }; });
    let tabBody = '';
    if (!r) tabBody = '<div class="pn-b muted">선택된 상품이 없습니다.</div>';
    else if (st.tab === 'info') tabBody = `<div class="pn-b fm"><label>상품 코드</label><input class="in" value="${r.cd}" readonly aria-label="상품 코드"><label>상품 구분</label><input class="in" value="${r.div}" readonly aria-label="상품 구분"><label>상품명</label><input class="in" value="${esc(r.nm)}" readonly aria-label="상품명">
      <label>규격</label><input class="in" value="${esc(r.stnd)}" readonly aria-label="규격"><label>단위</label><input class="in" value="${r.unit}" readonly aria-label="단위"><label>단가</label><input class="in num" value="${won(r.price)}원" readonly aria-label="단가">
      <label>제조사</label><input class="in" value="${esc(r.maker)}" readonly aria-label="제조사"><label>최근 입고</label><input class="in" value="${r.inDt}" readonly aria-label="최근 입고"><label>재고</label><input class="in num" value="${won(r.stock)} ${r.unit}" readonly aria-label="재고"></div>`;
    else if (st.tab === 'stock') tabBody = `<div class="gd-wrap"><table class="gd"><thead><tr><th>월</th><th class="num">입고</th><th class="num">출고</th><th class="num">증감</th></tr></thead><tbody>${flow.map((x) => `<tr style="cursor:default"><td>${x.m}</td><td class="num">${won(x.inQ)}</td><td class="num">${won(x.out)}</td><td class="num" style="color:${x.inQ - x.out >= 0 ? 'var(--ok)' : 'var(--bad)'}">${x.inQ - x.out >= 0 ? '+' : ''}${won(x.inQ - x.out)}</td></tr>`).join('')}</tbody></table></div>`;
    else tabBody = `<ul class="lst">${flow.slice(-4).reverse().map((x, i) => `<li><span class="tm" style="width:64px">2026-${String(12 - i).padStart(2, '0')}-0${2 + i}</span><div class="t"><b>${esc(r.maker)} 입고 ${won(x.inQ)} ${r.unit}</b><span>입고 담당 · 구매팀 · 검수 완료</span></div>${chip('완료')}</li>`).join('')}</ul>`;
    return `<section class="pn"><div class="cnd">${cf('상품 구분', sel('div', ['원자재', '부품', '완제품'], st.f.div, '전체'))}${cf('상품', inp('nm', st.f.nm, '상품 코드 또는 이름'), 'wide')}</div></section>
    <section class="pn grow"><div class="pn-h"><h3>상품 목록</h3><span class="cnt">총 <b>${rows.length}</b>개</span></div>
      <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순번</th><th>상품 코드</th><th class="ctr">구분</th><th>상품명</th><th>규격</th><th class="ctr">단위</th><th class="num">단가</th><th class="num">재고</th><th>제조사</th></tr></thead>
      <tbody>${rows.map((x, i) => `<tr class="${r && x.cd === r.cd ? 'on' : ''}" data-a="prow" data-v="${x.cd}"><td class="rn">${i + 1}</td><td class="code">${x.cd}</td><td class="ctr">${chip(x.div)}</td><td class="strong">${esc(x.nm)}</td><td class="muted">${esc(x.stnd)}</td><td class="ctr">${x.unit}</td><td class="num">${won(x.price)}</td><td class="num">${won(x.stock)}</td><td>${esc(x.maker)}</td></tr>`).join('') || '<tr class="empty"><td colspan="9">조회된 상품이 없습니다.</td></tr>'}</tbody></table></div></section>
    <section class="pn"><div class="tbs" role="tablist">${[['info', '기본 정보'], ['stock', '월별 입출고'], ['hist', '입고 이력']].map(([k, l]) => `<button role="tab" aria-selected="${st.tab === k}" class="${st.tab === k ? 'on' : ''}" data-a="ptab" data-v="${k}">${l}</button>`).join('')}</div>${tabBody}</section>`;
  }

  
  function guide() {
    const sw = (v, n) => `<div class="swatch"><i style="background:var(${v})"></i><span><b>${n}</b>${v}</span></div>`;
    return `<div class="gs">
    <section class="pn"><div class="pn-h"><h3>색 토큰</h3><span class="cnt">White · Black 같은 이름, 값만 바뀜</span></div><div class="pn-b"><div class="sw-row">${sw('--brb', '브랜드 · 주요 동작')}${sw('--br-s', '선택 배경')}${sw('--tx', '본문 글자')}${sw('--tx2', '보조 글자')}${sw('--tx3', '설명 글자')}${sw('--sf', '면')}${sw('--sf2', '머리글 면')}${sw('--bg', '바탕')}${sw('--ok', '완료 · 성공')}${sw('--warn', '대기 · 주의')}${sw('--bad', '오류 · 위험')}</div>
      <p class="g-note">브랜드 색은 주요 동작 · 선택에만, 빨강은 오류 · 위험 · 미처리 알림에만, 초록은 실제 완료 · 성공에만 쓴다. 정보 · 아이콘은 중립색.</p></div></section>
    <section class="pn"><div class="pn-h"><h3>글자</h3></div><div class="pn-b ty"><span class="muted">화면 제목 18 / 700</span><span style="font-size:18px;font-weight:700">직원관리</span><span class="muted">패널 제목 14 / 700</span><span style="font-size:14px;font-weight:700">직원 목록</span><span class="muted">본문 13 / 400</span><span>조회 조건을 입력하고 조회를 누르세요.</span><span class="muted">숫자</span><span class="tnum">tabular-nums · 1,234,567</span></div></section>
    <section class="pn"><div class="pn-h"><h3>버튼</h3><span class="cnt">높이 32 · 모서리 6</span></div><div class="pn-b"><div class="g-row">${btn('조회', 'btn-p', 'toast', '주요 버튼', 'search')}${btn('저장', '', 'toast', '기본 버튼', 'save')}${btn('신규', '', 'toast', '기본 버튼', 'add')}${btn('엑셀 다운로드', 'btn-q', 'toast', '조용한 버튼', 'download')}${btn('삭제', 'btn-d', 'toast', '위험 버튼', 'delete')}<button class="btn" disabled>비활성</button><button class="ib" data-a="toast" data-v="아이콘 버튼" aria-label="새로고침">${I('refresh')}</button></div>
      <p class="g-note">화면 공통 버튼 순서: 신규 · 삭제 · 저장 · 조회(주요). 실제 DevPack PC 공통 버튼 구성을 따른다.</p></div></section>
    <section class="pn"><div class="pn-h"><h3>입력</h3></div><div class="pn-b fm"><label>기본</label><input class="in" placeholder="입력하세요" aria-label="기본"><label>읽기 전용</label><input class="in" value="E2019004" readonly aria-label="읽기 전용"><label>오류</label><input class="in err" value="" placeholder="필수 항목" aria-label="오류">
      <label>선택</label><select class="sel" aria-label="선택">${opt(['전체', '영업1팀', '영업2팀'])}</select><label>날짜</label><input class="in" type="date" value="2026-12-08" aria-label="날짜"><label>기간</label><div class="rng"><input class="in" type="date" value="2026-12-01" aria-label="시작"><span class="tl">~</span><input class="in" type="date" value="2026-12-08" aria-label="끝"></div>
      <label>라디오</label><div class="rad"><label><input type="radio" name="g-r" checked>재직</label><label><input type="radio" name="g-r">휴직</label></div><label>스위치</label><button class="sw" role="switch" aria-checked="true" aria-label="스위치" data-a="gsw"></button><label>분할 선택</label><div class="seg"><button class="on">알림</button><button>확인</button><button>오류</button></div></div></section>
    <section class="pn"><div class="pn-h"><h3>상태 칩</h3></div><div class="pn-b g-row">${['승인', '진행', '대기', '반려', '미사용'].map(chip).join('')}<span class="chip ok plain">신규</span><span class="chip warn plain">수정</span><span class="chip bad plain">삭제</span></div></section>
    <section class="pn"><div class="pn-h"><h3>MDI와 SDI의 차이</h3><span class="cnt">이 쇼케이스에서 보여 주는 구조</span></div><div class="pn-b" style="padding-top:8px"><table class="cmp"><thead><tr><th style="width:140px">구분</th><th>PC / MDI</th><th>PC / SDI</th></tr></thead><tbody>
      <tr><td>화면 열기</td><td>메뉴를 누를 때마다 업무 탭이 늘어난다. 탭끼리 오가도 조회 조건 · 선택 · 입력이 남는다</td><td>한 번에 한 화면. 다른 메뉴로 가면 화면이 바뀌고, 주소(#)가 바뀌어 뒤로 · 앞으로가 된다</td></tr>
      <tr><td>메뉴</td><td>상단 대메뉴 + 왼쪽 메뉴 트리(접기 가능) · 메뉴 검색</td><td>상단 메뉴 + 메가메뉴(전체 메뉴) · 왼쪽 지역 메뉴 · 메뉴 검색</td></tr>
      <tr><td>스크롤</td><td>앱 화면은 고정, 업무 영역 · 그리드 안만 스크롤</td><td>웹 페이지처럼 페이지 전체 스크롤, 상단 메뉴 고정</td></tr>
      <tr><td>그 밖</td><td>탭 목록 · 모두 닫기 · 탭 최대 10개(쇼케이스 기준)</td><td>푸터 · 주소 복사 · 맨 위로 버튼</td></tr></tbody></table></div></section>
    </div>`;
  }

  
  function stub(st, key) {
    const it = pathOf(key);
    return `<section class="pn"><div class="stub"><div class="ic-big">${I('screen')}</div><h3>${esc(it.n)}</h3>
      <p>실제 DevPack PC의 <b>${esc(it.top)} › ${esc(it.g)}</b> 메뉴에 있는 화면입니다. 이 쇼케이스는 메뉴 구성과 MDI · SDI 구조를 보여 주고, 업무 화면은 대표 템플릿 6개만 가상 데이터로 다시 만들었습니다.</p>
      <p class="muted">이 화면의 실제 기능은 재현하지 않았습니다.</p>
      <div class="btns">${btn('직원관리', '', 'go', 'emp', 'team')}${btn('공통코드', '', 'go', 'code', 'code')}${btn('메시지 팝업', '', 'go', 'msg', 'message')}${btn('조건 + 리스트 + 탭', '', 'go', 'prod', 'list')}</div></div></section>`;
  }

  
  let tid = 0;
  const SCR = {
    home: { t: '홈', r: home, init: () => ({}) },
    emp: { t: '직원관리', d: '조회 조건 + 목록 + 상세 입력 — 신규 · 저장 · 삭제 흐름을 가상 데이터로 시연합니다', fill: true, r: emp, acts: () => stdActs(), init: () => { const data = clone(DP.employees); return { f: { no: '', nm: '', dept: '', pos: '' }, ap: {}, data, selNo: data[0].no, form: { ...data[0] }, sort: null }; } },
    code: { t: '공통코드', d: '코드 그룹(마스터)과 코드(디테일) — 표 안에서 바로 고치고 행 추가 · 삭제 표시 후 저장합니다', fill: true, r: code, acts: () => stdActs({ nw: false, del: false }), init: () => ({ f: { use: '', nm: '' }, ap: {}, data: clone(DP.codeGroups), gid: 'CM002', ci: 0 }) },
    msg: { t: '메시지 팝업', d: '목록에서 행을 누르면 입력 팝업이 열립니다 — 필수 항목 확인 · 저장', fill: true, r: msg, acts: () => stdActs({ del: false, save: false }), init: () => ({ f: { cd: '', gb: '', tx: '' }, ap: {}, data: clone(DP.messages), selCd: '' }) },
    quote: { t: '조건 + 리스트', d: '기간 조회 · 열 정렬 · 페이지 · 합계가 있는 기본 조회 템플릿', fill: true, r: quote, acts: () => [btn('초기화', '', 'reset', '', 'reset'), btn('조회', 'btn-p', 'search', '', 'search')].join(''), init: () => ({ f: { user: '', no: '', fr: '2026-10-01', to: '2026-12-08', st: '' }, ap: { fr: '2026-10-01', to: '2026-12-08' }, data: clone(DP.quotes), sort: { k: 'dt', dir: -1 }, pg: 1, selNo: '' }) },
    prod: { t: '조건 + 리스트 + 탭', d: '목록에서 고른 상품의 기본 정보 · 월별 입출고 · 입고 이력을 탭으로 봅니다', fill: true, r: prod, acts: () => stdActs({ nw: false, del: false, save: false }), init: () => ({ f: { div: '', nm: '' }, ap: {}, data: clone(DP.products), selCd: 'P-0002', tab: 'info' }) },
    guide: { t: '버튼', d: '이 쇼케이스 PC 디자인의 색 · 글자 · 버튼 · 입력 · 상태 규칙과 MDI · SDI 차이', r: guide, init: () => ({}) },
    stub: { t: '', r: stub, init: () => ({}) },
  };
  const scrOf = (key) => SCR[key.startsWith('m:') ? 'stub' : key];
  const newSt = (key) => ({ id: ++tid, key, ...scrOf(key).init() });
  const cur = () => (MODE === 'sdi' ? S.sdiSt : S.act === 'home' ? S.home : S.tabs.find((t) => t.key === S.act));

  
  function strip() {
    const k = MODE === 'sdi' ? S.sdiKey : S.act, tpl = TPL.some((x) => x[0] === k) ? TPL : [['', '— 그 밖의 메뉴 —'], ...TPL];
    SH.strip({ prod: MODE, res: PCRES, resCur: resNow, tpl, tplCur: TPL.some((x) => x[0] === k) ? k : '', badge: BADGE, note: NOTE, extra: mtBar(S.mt),
      on: (kind, v) => {
        if (kind === 'style') { S.t = root.dataset.t; render(); }
        if (kind === 'tpl' && v) openTab(v);
        if (kind === 'res') {
          if (inlineMDI) { setResolution(v); fitMDI(); }
          else location.href = resHref(v);
        }
      } });
  }
  const modeHref = (m, k) => SH.href(m === 'sdi' ? `pc.html?m=sdi` : `pc.html?m=mdi${k && k !== 'home' ? `&open=${encodeURIComponent(k)}&s=${encodeURIComponent(k)}` : ''}`) + (m === 'sdi' ? `#/${encodeURIComponent(k)}` : '');
  const userMenu = () => `<div class="pop um" role="menu"><div class="um-hd"><span class="av">${DP.user.initial}</span><div><b>${DP.user.name} ${DP.user.title}</b><span>${DP.user.dept} · 최근 접속 ${DP.user.lastLogin}</span></div></div><hr>
    <div class="um-row"><span>테마</span><div class="seg">${['white', 'black'].map((t) => `<button type="button" class="${S.t === t ? 'on' : ''}" data-a="theme" data-v="${t}" aria-pressed="${S.t === t}">${t === 'white' ? 'White' : 'Black'}</button>`).join('')}</div></div>
    <div class="um-row"><span>화면 구조</span><div class="seg">${['mdi', 'sdi'].map((m) => `<button type="button" class="${MODE === m ? 'on' : ''}" data-a="mode" data-v="${m}">${m.toUpperCase()}</button>`).join('')}</div></div>
    <div class="um-row"><span>언어</span><select class="sel" aria-label="언어" data-a2="lang">${opt(['한국어', 'English'])}</select></div><hr>
    <button class="um-a" data-a="toast" data-v="시연 화면이라 비밀번호는 바꾸지 않습니다">${I('lock')}비밀번호 변경</button><button class="um-a" data-a="toast" data-v="시연 화면이라 로그아웃하지 않습니다">${I('logout')}로그아웃</button></div>`;
  const searchRes = () => {
    if (!S.qOpen || !S.q.trim()) return '';
    const hits = ITEMS.filter((it) => it.n.toLowerCase().includes(S.q.trim().toLowerCase())).slice(0, 12);
    return `<div class="pop srch-res" role="listbox">${hits.length ? hits.map((it) => `<button type="button" role="option" data-a="go" data-v="${esc(it.key)}">${I(IMPL[it.n] ? 'screen' : 'doc')}<span><b>${esc(it.n)}</b><small>${esc(it.top)} › ${esc(it.g)}${IMPL[it.n] ? ' · 다시 만든 화면' : ''}</small></span></button>`).join('') : '<div class="none">찾는 메뉴가 없습니다.</div>'}</div>`;
  };

  
  function renderMDI() {
    const topIcon = Object.fromEntries(TREE.map(([n, ic]) => [n, ic]));
    const tg = TREE.find(([n]) => n === S.top);
    const actItemName = (pathOf(S.act) || {}).n;
    const treeHtml = S.rail === 'fav'
      ? `<div class="tree-h"><h2>즐겨찾기 <small>${favs.size}개</small></h2></div><div class="tree-l">${[...favs].map((k) => `<button class="ti" data-a="go" data-v="${esc(k)}" style="padding-left:12px">${I('star-fill')}<span>${esc((pathOf(k) || {}).n || scrOf(k).t)}</span></button>`).join('') || '<div class="tree-empty">즐겨찾기한 화면이 없습니다.</div>'}</div>`
      : S.rail === 'recent'
        ? `<div class="tree-h"><h2>열린 화면 <small>${S.tabs.length}개</small></h2></div><div class="tree-l">${S.tabs.map((t) => `<button class="ti${t.key === S.act ? ' on' : ''}" data-a="tab" data-v="${esc(t.key)}" style="padding-left:12px">${I('screen')}<span>${esc(titleOf(t.key))}</span></button>`).join('') || '<div class="tree-empty">열린 화면이 없습니다.</div>'}</div>`
        : `<div class="tree-h"><h2>${S.top}</h2></div><div class="tree-l">${tg[2].map(([g, items]) => { const cl = S.closed.has(g); return `<button class="tg${cl ? ' cl' : ''}" data-a="tg" data-v="${esc(g)}" aria-expanded="${!cl}">${I('down')}${esc(g)}</button>${cl ? '' : items.map((n) => `<button class="ti${n === actItemName ? ' on' : ''}" data-a="go" data-v="${esc(keyOfName(n))}"><span>${esc(n)}</span>${IMPL[n] ? '<i class="re" title="다시 만든 화면"></i>' : ''}</button>`).join('')}`; }).join('')}</div>
          <div class="tree-f"><i class="re"></i>다시 만든 화면 · 나머지는 구성만 표시</div>
          <div class="tree-x"><b>혁신 업무 템플릿 <small>신규 제안</small></b>${[['portlet', 'IN01 포틀릿 워크스페이스'], ['inbox', 'IN02 통합 업무 인박스'], ['exception', 'IN03 예외 중심 업무'], ['process', 'IN04 프로세스 내비게이터'], ['context', 'IN06 컨텍스트 워크스페이스']].map(([k, n]) => `<a href="template-lab.html?dv=pc#${k}">${n}${I('right')}</a>`).join('')}<span>DevPack 메뉴가 아닌 연구 시제품 · Template Lab</span></div>`;
    const st = cur(), key = S.act, sc = scrOf(key), mt = S.mt;
    
    const it0 = pathOf(key), grp = S.grp || (it0 && it0.top === S.top ? it0.g : '');
    const leftOn = key !== 'home' || S.lw;
    const re = (n) => (IMPL[n] ? '<i class="re" title="다시 만든 화면"></i>' : '');
    const itemBtn = (n, cls = 'ti') => `<button type="button" class="${cls}${n === actItemName ? ' on' : ''}" data-a="go" data-v="${esc(keyOfName(n))}"><span>${esc(n)}</span>${re(n)}</button>`;
    const groupTree = (groups, pfx = '') => groups.map(([g, items]) => { const cl = S.closed.has(pfx + g); return `<button type="button" class="tg${cl ? ' cl' : ''}" data-a="tg" data-v="${esc(pfx + g)}" aria-expanded="${!cl}">${I('down')}${esc(g)}</button>${cl ? '' : items.map((n) => itemBtn(n)).join('')}`; }).join('');
    const treeFoot = '<div class="tree-f"><i class="re"></i>다시 만든 화면 · 나머지는 구성만 표시</div>';
    const subOf = (top) => TREE.find(([n]) => n === top)[2];
    let nav, row2 = '', left, mega = '';
    if (!mt) {
      nav = TREE.map(([n]) => `<button type="button" class="${S.top === n ? 'on' : ''}" data-a="top" data-v="${n}">${n}</button>`).join('');
      left = `<nav class="rail" aria-label="메뉴 종류">${[['menu', 'menu', '메뉴'], ['fav', 'star', '즐겨찾기'], ['recent', 'recent', '열린 화면']].map(([k, ic, l]) => `<button type="button" class="${S.rail === k && S.tree ? 'on' : ''}" data-a="rail" data-v="${k}" aria-label="${l}" title="${l}">${I(ic)}</button>`).join('')}<span class="sp"></span>
          <button type="button" data-a="treeTog" aria-label="${S.tree ? '메뉴 접기' : '메뉴 펼치기'}" title="${S.tree ? '메뉴 접기' : '메뉴 펼치기'}">${I(S.tree ? 'sidebar' : 'sidebar_open')}</button></nav>
        <aside class="tree${S.tree ? '' : ' off'}" aria-label="메뉴 트리">${treeHtml}</aside>`;
    } else if (mt === 'E') {
      nav = '';
      const pop = S.ep === 'fav'
        ? `<div class="tree-h"><h2>즐겨찾기 <small>${favs.size}개</small></h2></div><div class="tree-l">${[...favs].map((k) => `<button type="button" class="ti" data-a="go" data-v="${esc(k)}" style="padding-left:12px">${I('star-fill')}<span>${esc((pathOf(k) || {}).n || scrOf(k).t)}</span></button>`).join('') || '<div class="tree-empty">즐겨찾기한 화면이 없습니다.</div>'}</div>`
        : `<div class="tree-h"><h2>전체 메뉴</h2></div><div class="tree-l mt-full">${TREE.map(([n, , groups]) => { const cl = S.closed.has(`T:${n}`); return `<button type="button" class="tg mt-t0${cl ? ' cl' : ''}" data-a="tg" data-v="T:${esc(n)}" aria-expanded="${!cl}">${I('down')}${esc(n)}</button>${cl ? '' : `<div class="mt-t1">${groupTree(groups, `${n}/`)}</div>`}`; }).join('')}</div>${treeFoot}`;
      left = `<nav class="rail mt-erail" aria-label="왼쪽 메뉴 막대">${[['menu', 'menu', '전체 메뉴'], ['fav', 'star', '즐겨찾기']].map(([k, ic, l]) => `<button type="button" class="${S.ep === k ? 'on' : ''}" data-a="erail" data-v="${k}" aria-label="${l}" title="${l}" aria-expanded="${S.ep === k}">${I(ic)}</button>`).join('')}</nav>
        ${S.ep ? `<aside class="mt-ep mt-pop" aria-label="${S.ep === 'fav' ? '즐겨찾기' : '전체 메뉴'}">${pop}</aside>` : ''}`;
    } else {
      const act = mt === 'A' || mt === 'D' || mt === 'F' ? 'drop' : 'top';
      nav = TREE.map(([n, , groups]) => {
        let dd = '';
        if (S.drop === n && mt === 'A') dd = `<div class="pop mt-dd mt-pop" role="menu" aria-label="${esc(n)} 하위 메뉴">${groups.map(([g]) => `<button type="button" role="menuitem" class="${g === grp && S.top === n ? 'on' : ''}" data-a="mtGrp" data-v="${esc(`${n}|${g}`)}">${esc(g)}</button>`).join('')}</div>`;
        if (S.drop === n && mt === 'D') dd = `<div class="pop mt-pp mt-pop" role="menu" aria-label="${esc(n)} 하위 메뉴"><ul>${groups.map(([g, items]) => `<li><button type="button" class="mt-pg" role="menuitem" aria-haspopup="true">${esc(g)}${I('right')}</button><ul class="pop mt-pp2" role="menu" aria-label="${esc(g)}">${items.map((x) => `<li>${itemBtn(x, 'mt-pi')}</li>`).join('')}</ul></li>`).join('')}</ul></div>`;
        return `<div class="tpi"><button type="button" class="${S.top === n ? 'on' : ''}${S.drop === n ? ' open' : ''}" data-a="${act}" data-v="${n}"${act === 'drop' ? ` aria-haspopup="true" aria-expanded="${S.drop === n}"` : ''}>${n}</button>${dd}</div>`;
      }).join('');
      if (mt === 'B') row2 = `<nav class="tp2" aria-label="${esc(S.top)} 하위 메뉴">${subOf(S.top).map(([g]) => `<button type="button" class="${g === grp ? 'on' : ''}" data-a="mtGrp" data-v="${esc(`${S.top}|${g}`)}">${esc(g)}</button>`).join('')}</nav>`;
      if (mt === 'F' && S.drop) { const groups = subOf(S.drop); mega = `<div class="mt-mega mt-pop" role="menu" aria-label="${esc(S.drop)} 전체 메뉴"><div class="mega-t"><h3>${esc(S.drop)}</h3><p>${groups.reduce((s, g) => s + g[1].length, 0)}개 메뉴 · 점 표시는 다시 만든 화면</p></div><div class="mega-c">${groups.map(([g, items]) => `<div><h4>${esc(g)}</h4>${items.map((n) => `<button type="button" data-a="go" data-v="${esc(keyOfName(n))}">${esc(n)}${re(n)}</button>`).join('')}</div>`).join('')}</div></div>`; }
      const ab = mt === 'A' || mt === 'B';
      const body = ab && grp ? `<div class="tree-h"><h2>${esc(grp)} <small>${esc(S.top)}</small></h2></div><div class="tree-l mt-flat">${subOf(S.top).find(([g]) => g === grp)[1].map((n) => itemBtn(n)).join('')}</div>`
        : `<div class="tree-h"><h2>${esc(S.top)}</h2></div><div class="tree-l">${groupTree(subOf(S.top))}</div>`;
      left = mt === 'D' ? '' : `<aside class="tree${leftOn ? '' : ' off'}" aria-label="왼쪽 메뉴" aria-hidden="${!leftOn}"${leftOn ? '' : ' inert'}>${body}${treeFoot}</aside>`;
    }
    app.innerHTML = `<div class="mdi mt-${mt || '0'}"><header class="tp"><div class="logo"><span class="mk">D</span>DevPack <small>PC</small></div>
      <nav class="tp-nav" aria-label="대메뉴">${nav}</nav>
      <div class="tp-r"><div class="tp-srch">${I('search')}<input class="in" id="q" value="${esc(S.q)}" placeholder="메뉴 검색" aria-label="메뉴 검색" autocomplete="off">${searchRes()}</div>
        <button class="ib" data-a="theme" data-v="${S.t === 'white' ? 'black' : 'white'}" aria-label="${S.t === 'white' ? '블랙 테마로' : '화이트 테마로'}">${I(S.t === 'white' ? 'moon' : 'sun')}</button>
        <button class="ib" data-a="toast" data-v="새 알림 2건 (시연)" aria-label="알림">${I('bell')}<span class="dot"></span></button>
        <button class="um-btn" data-a="um" aria-haspopup="menu" aria-expanded="${S.um}"><span class="av">${DP.user.initial}</span><b>${DP.user.name}</b><small>${DP.user.title}</small>${I('down')}</button></div>
      ${S.um ? userMenu() : ''}</header>${row2}${mega}
      <div class="bd">${left}
        <section class="wk"><div class="tbar"><button class="tb-home${key === 'home' ? ' on' : ''}" data-a="tab" data-v="home" aria-label="홈" title="홈">${I(key === 'home' ? 'home-fill' : 'home')}</button>
          <div class="tabs" role="tablist" id="tabs">${S.tabs.map((t) => `<div class="tab${t.key === key ? ' on' : ''}" role="tab" aria-selected="${t.key === key}" data-a="tab" data-v="${esc(t.key)}" title="${esc(titleOf(t.key))}">${t.dirty || t.isNew ? '<i class="dirty" title="저장하지 않은 변경"></i>' : ''}<span>${esc(titleOf(t.key))}</span><button class="x" data-a="tabx" data-v="${esc(t.key)}" aria-label="${esc(titleOf(t.key))} 닫기">${I('close')}</button></div>`).join('')}</div>
          <div class="tb-tools"><button class="ib" data-a="tscroll" data-v="-1" aria-label="이전 탭">${I('chevron_left')}</button><button class="ib" data-a="tscroll" data-v="1" aria-label="다음 탭">${I('right')}</button>
            <button class="ib" data-a="tl" aria-label="열린 탭 목록" aria-expanded="${S.tl}">${I('list')}</button><button class="ib" data-a="tabsAll" aria-label="모든 탭 닫기" title="모든 탭 닫기">${I('close')}</button>
            ${S.tl ? `<div class="pop tl-pop">${S.tabs.length ? S.tabs.map((t) => `<button class="${t.key === key ? 'on' : ''}" data-a="tab" data-v="${esc(t.key)}">${I('screen')}${esc(titleOf(t.key))}</button>`).join('') : '<div class="tree-empty">열린 탭이 없습니다.</div>'}</div>` : ''}</div></div>
          <main class="wa${sc.fill ? ' fill' : ''}" id="wa">${key === 'home' ? `<div class="ph"><h2>홈</h2><div class="bc"><span>${DP.user.dept} · ${DP.user.name} ${DP.user.title}님, 오늘 처리할 업무가 10건 있습니다</span></div></div>` : phead(key, st)}${sc.r(st, key)}</main></section></div></div>`;
    const wa = document.getElementById('wa'); if (st && st.scroll) wa.scrollTop = st.scroll;
    const tabEl = app.querySelector('.tab.on'); if (tabEl) tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const titleOf = (key) => (pathOf(key) || {}).n || scrOf(key).t;
  function openTab(key) {
    if (MODE === 'sdi') { location.hash = `#/${encodeURIComponent(key)}`; return; }
    S.qOpen = false; S.um = false; S.tl = false; S.drop = ''; S.ep = '';
    if (key === 'home') { saveScroll(); S.act = 'home'; S.lw = false; render(); return; }
    let t = S.tabs.find((x) => x.key === key);
    if (!t) { if (S.tabs.length >= 10) { toast('이 시연에서는 탭을 10개까지 엽니다. 안 쓰는 탭을 닫아 주세요'); return; } t = newSt(key); S.tabs.push(t); }
    saveScroll(); S.act = key; const it = pathOf(key); if (it) S.top = it.top; S.grp = ''; render();
  }
  const saveScroll = () => { const wa = document.getElementById('wa'), st = cur(); if (wa && st) st.scroll = wa.scrollTop; };
  function closeTab(key) {
    const i = S.tabs.findIndex((t) => t.key === key); if (i < 0) return;
    const t = S.tabs[i];
    if ((t.dirty || t.isNew) && !t.force) { S.dlg = { title: '저장하지 않은 변경이 있습니다', msg: `「${titleOf(key)}」을(를) 닫으면 입력한 내용이 사라집니다.`, ok: '닫기', act: () => { t.force = true; closeTab(key); } }; renderLayer(); return; }
    S.tabs.splice(i, 1); if (S.act === key) S.act = (S.tabs[i] || S.tabs[i - 1] || { key: 'home' }).key; render();
  }

  
  function renderSDI() {
    const key = S.sdiKey, st = S.sdiSt, sc = scrOf(key), it = pathOf(key), topName = it ? it.top : '';
    const mg = S.mega && TREE.find(([n]) => n === S.mega);
    const head = `<header class="sh"><div class="wrap"><a class="logo" href="#/home" aria-label="홈"><span class="mk">D</span>DevPack <small>PC</small></a>
      <nav class="gnb" aria-label="주 메뉴">${TREE.map(([n]) => `<button type="button" class="${S.mega === n ? 'open' : ''}${topName === n && !S.mega ? ' on' : ''}" data-a="mega" data-v="${n}" aria-expanded="${S.mega === n}">${n}</button>`).join('')}</nav>
      <div class="sh-r"><div class="sh-srch">${I('search')}<input class="in" id="q" value="${esc(S.q)}" placeholder="메뉴 검색" aria-label="메뉴 검색" autocomplete="off">${searchRes()}</div>
        <button class="ib" data-a="theme" data-v="${S.t === 'white' ? 'black' : 'white'}" aria-label="${S.t === 'white' ? '블랙 테마로' : '화이트 테마로'}">${I(S.t === 'white' ? 'moon' : 'sun')}</button>
        <span class="lang">${I('language')}KO</span><button class="um-btn" style="color:var(--tx)" data-a="um" aria-haspopup="menu" aria-expanded="${S.um}"><span class="av">${DP.user.initial}</span><b>${DP.user.name}</b></button></div></div>
      ${mg ? `<div class="mega"><div class="wrap"><div class="mega-t"><h3>${mg[0]}</h3><p>${mg[2].reduce((s, g) => s + g[1].length, 0)}개 메뉴 · 점 표시는 다시 만든 화면</p></div><div class="mega-c">${mg[2].map(([g, items]) => `<div><h4>${esc(g)}</h4>${items.map((n) => `<button type="button" data-a="go" data-v="${esc(keyOfName(n))}">${esc(n)}${IMPL[n] ? '<i class="re" title="다시 만든 화면"></i>' : ''}</button>`).join('')}</div>`).join('')}</div></div></div>` : ''}
      ${S.um ? userMenu().replace('class="pop um"', 'class="pop um" style="top:64px;right:max(12px, calc((100vw - 1360px) / 2 + 20px))"') : ''}</header>${mg ? '<div class="mega-dim" data-a="megaClose"></div>' : ''}`;
    let body;
    if (key === 'home') {
      body = `<section class="sd-hero"><div class="wrap"><div><small>${DP.user.dept} · 최근 접속 ${DP.user.lastLogin}</small><h1>${DP.user.name} ${DP.user.title}님, 오늘 처리할 업무가 <em>10건</em> 있습니다</h1><p>12월 8일 화요일 · 결재 대기 5건 · 진행 중 계약 7건</p></div>
        <div class="quick">${[['emp', 'team', '직원관리'], ['code', 'code', '공통코드'], ['msg', 'message', '메시지'], ['quote', 'list', '견적 조회']].map(([k2, ic, l]) => `<button data-a="go" data-v="${k2}">${I(ic)}${l}</button>`).join('')}</div></div></section>
        <div class="wrap" style="padding-top:20px">${home()}</div>`;
    } else {
      const tg = TREE.find(([n]) => n === topName), actName = it.n;
      body = `<div class="wrap"><div class="band"><div class="bc"><button data-a="go" data-v="home">홈</button>${[it.top, it.g, it.n].map((c) => `${I('right')}<span>${esc(c)}</span>`).join('')}</div>
        <div class="band-row"><div><h1>${esc(it.n)}</h1><p>${esc(sc.d || '실제 메뉴 구성만 표시 — 이 화면의 기능은 재현하지 않았습니다')}</p></div><div class="btns">${sc.acts ? sc.acts(st) : ''}</div></div></div>
        <div class="sl"><nav class="lnb" aria-label="${esc(topName)} 메뉴"><h2>${esc(topName)}</h2>${tg[2].map(([g, items]) => `<h3>${esc(g)}</h3>${items.map((n) => `<button type="button" class="${n === actName ? 'on' : ''}" data-a="go" data-v="${esc(keyOfName(n))}"${n === actName ? ' aria-current="page"' : ''}><span>${esc(n)}</span>${IMPL[n] ? '<i class="re"></i>' : ''}</button>`).join('')}`).join('')}</nav>
        <div class="sw-area">${sc.r(st, key)}</div></div></div>`;
    }
    app.innerHTML = `<div class="sdi">${head}<main class="sv">${body}</main>
      <footer class="sf"><div class="wrap"><div><div class="logo"><span class="mk">D</span>DevPack <small>Experience</small></div><p>가상 데이터로 만든 디자인 검토용 HTML 시연 화면입니다. 실제 업무 데이터 · 서버와 연결되지 않습니다.</p></div>
        <nav><a href="${SH.href('index.html')}">제품 선택</a><a href="${modeHref('mdi', key)}">MDI로 보기</a>${['mobile', 'pda', 'tablet', 'kiosk'].map((k) => { const p = SH.GROUPS.flatMap((g) => g[1]).find((x) => x[0] === k); return `<a href="${SH.href(p[2])}">${p[1]}</a>`; }).join('')}</nav></div></footer>
      <div class="fl"><button data-a="copyUrl" aria-label="이 화면 주소 복사" title="이 화면 주소 복사">${I('link')}</button><button data-a="toTop" aria-label="맨 위로" title="맨 위로">${I('arrow_up')}</button></div></div>`;
  }
  let first = true;
  function sdiRoute() {
    const k = decodeURIComponent((location.hash.match(/^#\/(.+)$/) || [])[1] || 'home');
    const key = k === 'home' || SCR[k] || (k.startsWith('m:') && pathOf(k)) ? k : 'home';
    if (key !== S.sdiKey || !S.sdiSt) { S.sdiKey = key; S.sdiSt = newSt(key); }   // SDI: 화면을 바꾸면 새로 연다 (상태 유지 없음)
    S.mega = first ? S.mega : ''; S.um = first && S.um; S.qOpen = false; first = false; render(); window.scrollTo(0, 0);
  }

  
  function render() { strip(); if (MODE === 'sdi') renderSDI(); else renderMDI(); renderLayer(); bindChart(); }
  function renderLayer() {
    let h = '';
    if (S.pop) h += msgPop(cur());
    if (S.dlg) h += `<div class="dim" style="z-index:84" data-a="dlgNo"></div><div class="md sm" style="z-index:85" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"><div class="md-b">${I('warning')}<div><b id="dlg-t">${esc(S.dlg.title)}</b><p>${esc(S.dlg.msg)}</p></div></div><div class="md-f">${btn('취소', '', 'dlgNo')}${btn(S.dlg.ok, S.dlg.danger ? 'btn-p' : 'btn-p', 'dlgOk')}</div></div>`;
    layer.innerHTML = h;
    const f = layer.querySelector('.md .in:not([readonly]), .md-f .btn-p'); if (f && (S.pop || S.dlg) && !layer.contains(document.activeElement)) f.focus({ preventScroll: true });
  }
  let toastT;
  function toast(m) { const el = document.getElementById('toast'); el.innerHTML = `${I('check_circle-fill')}<span>${esc(m)}</span>`; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
  function bindChart() {
    const ch = app.querySelector('.ch svg'), tip = app.querySelector('#tip'); if (!ch || !tip) return;
    ch.addEventListener('mousemove', (e) => { const h = e.target.closest('.hit'); if (!h) { tip.classList.remove('on'); return; } const i = +h.dataset.i, c = DP.chart, b = ch.parentElement.getBoundingClientRect();
      tip.innerHTML = `<b>2026년 ${c.months[i]}${i === c.months.length - 1 ? ' (8일까지)' : ''}</b><div><span><i style="background:var(--chart-series-1, var(--ch1))"></i>매출액</span><span>${c.sales[i].toFixed(1)}억</span></div><div><span><i style="background:var(--chart-series-2, var(--ch2))"></i>매입액</span><span>${c.purchase[i].toFixed(1)}억</span></div>`;
      tip.style.left = `${Math.min(e.clientX - b.left + 14, b.width - 170)}px`; tip.style.top = `${e.clientY - b.top - 20}px`; tip.classList.add('on'); });
    ch.addEventListener('mouseleave', () => tip.classList.remove('on'));
  }

  
  const markDirty = (st) => { if (!st.dirty) { st.dirty = true; if (MODE === 'mdi') { const t = app.querySelector('.tab.on'); if (t && !t.querySelector('.dirty')) t.insertAdjacentHTML('afterbegin', '<i class="dirty" title="저장하지 않은 변경"></i>'); } } };
  const H = {
    go: (v) => openTab(v), tab: (v) => openTab(v), tabx: (v) => closeTab(v),
    tabsAll: () => { const d = S.tabs.filter((t) => t.dirty || t.isNew).length; const run = () => { S.tabs = []; S.act = 'home'; render(); toast('모든 탭을 닫았습니다'); };
      if (!S.tabs.length) return; if (d) { S.dlg = { title: '모든 탭을 닫을까요?', msg: `저장하지 않은 탭 ${d}개의 입력 내용이 사라집니다.`, ok: '모두 닫기', act: run }; renderLayer(); } else run(); },
    tscroll: (v) => { const t = document.getElementById('tabs'); t.scrollBy({ left: +v * 240, behavior: 'smooth' }); },
    tl: () => { S.tl = !S.tl; S.um = false; render(); },
    top: (v) => { S.top = v; S.rail = 'menu'; S.tree = true; S.grp = ''; if (S.mt === 'C') S.lw = true; render(); },
    drop: (v) => { S.drop = S.drop === v ? '' : v; S.um = false; S.tl = false; render(); const b = app.querySelector(`.tpi [data-v="${v}"]`); if (b) b.focus(); },
    mtGrp: (v) => { const [t, g] = v.split('|'); S.top = t; S.grp = g; S.lw = true; S.drop = ''; render(); },
    erail: (v) => { S.ep = S.ep === v ? '' : v; S.um = false; S.tl = false; render(); },
    rail: (v) => { if (S.rail === v && S.tree) S.tree = false; else { S.rail = v; S.tree = true; } render(); },
    treeTog: () => { S.tree = !S.tree; render(); },
    tg: (v) => { if (S.closed.has(v)) S.closed.delete(v); else S.closed.add(v); render(); },
    um: () => { S.um = !S.um; S.tl = false; render(); },
    theme: (v) => { S.t = v; SH.set('t', v); strip(); if (S.um) render(); else { const b = app.querySelector('[data-a="theme"]'); if (b) { b.dataset.v = v === 'white' ? 'black' : 'white'; b.setAttribute('aria-label', v === 'white' ? '블랙 테마로' : '화이트 테마로'); b.innerHTML = I(v === 'white' ? 'moon' : 'sun'); } } toast(v === 'black' ? '블랙 테마로 바꿨습니다' : '화이트 테마로 바꿨습니다'); },
    mode: (v) => { if (v !== MODE) location.href = modeHref(v, MODE === 'sdi' ? S.sdiKey : S.act); },
    mega: (v) => { S.mega = S.mega === v ? '' : v; S.um = false; render(); }, megaClose: () => { S.mega = ''; render(); },
    fav: (v) => { if (favs.has(v)) favs.delete(v); else favs.add(v); render(); toast(favs.has(v) ? '즐겨찾기에 추가했습니다' : '즐겨찾기에서 뺐습니다'); },
    toast: (v) => toast(v), excel: () => toast('엑셀 파일 만들기 — 시연 화면이라 파일은 내려받지 않습니다'),
    copyUrl: () => { const u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('이 화면 주소를 복사했습니다'), () => toast(`주소: ${u}`)); },
    toTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    kgo: (v) => openTab({ appr: 'emp', ctr: 'quote', voc: 'm:VOC 게시판' }[v] || 'home'),
    search: () => { const st = cur(); st.ap = { ...st.f }; if ('pg' in st) st.pg = 1; render(); toast('조회했습니다'); },
    reset: () => { const st = cur(), f = scrOf(st.key).init(); st.f = f.f; st.ap = f.ap; st.pg = 1; render(); toast('조회 조건을 처음 상태로 되돌렸습니다'); },
    sort: (v) => { const st = cur(); st.sort = st.sort && st.sort.k === v ? { k: v, dir: -st.sort.dir } : { k: v, dir: 1 }; render(); },
    pg: (v) => { const st = cur(); st.pg = +v; render(); },
    row: (v) => { const st = cur(); const go = () => { const r = st.data.find((x) => x.no === v); st.selNo = v; st.form = { ...r }; st.isNew = false; st.dirty = false; st.err = null; render(); };
      if ((st.dirty || st.isNew) && st.selNo !== v) { S.dlg = { title: '수정 중인 내용이 있습니다', msg: '다른 직원을 고르면 입력한 내용이 사라집니다.', ok: '이동', act: go }; renderLayer(); } else go(); },
    new: () => { const st = cur();
      if (st.key === 'msg') { openMsg(st, 'new'); return; }
      if (st.key === 'emp') { st.isNew = true; st.dirty = false; st.err = null; st.form = { ...EMPTY_EMP }; render(); const n = app.querySelector('[data-d="nm"]'); if (n) n.focus(); } },
    save: () => { const st = cur();
      if (st.key === 'emp') { if (!String(st.form.nm || '').trim()) { st.err = { nm: 1 }; render(); toast('사원명을 입력해 주세요'); const n = app.querySelector('[data-d="nm"]'); if (n) n.focus(); return; }
        if (!st.dirty && !st.isNew) { toast('바뀐 내용이 없습니다'); return; }
        S.dlg = { title: '저장할까요?', msg: st.isNew ? `${st.form.nm} 직원을 새로 등록합니다.` : `${st.form.nm} 직원 정보를 저장합니다.`, ok: '저장', act: () => {
          const d = DP.depts.find((x) => x.cd === st.form.dept); st.form.deptNm = d ? d.nm : '';
          if (st.isNew) { const no = `E2026${String(100 + st.data.length).slice(-3)}`; st.form.no = no; st.data.unshift({ ...st.form }); st.selNo = no; } else Object.assign(st.data.find((x) => x.no === st.selNo), st.form);
          st.isNew = false; st.dirty = false; st.err = null; render(); toast('저장했습니다 (시연 — 서버에는 저장하지 않음)'); } }; renderLayer(); return; }
      if (st.key === 'code') { const g = st.data.find((x) => x.id === st.gid), n = g.codes.filter((c) => c._st).length; if (!n) { toast('바뀐 내용이 없습니다'); return; }
        if (g.codes.some((c) => c._st === 'new' && !c.id.trim())) { toast('새 행의 코드를 입력해 주세요'); return; }
        S.dlg = { title: '저장할까요?', msg: `${g.nm} 그룹의 변경 ${n}건을 저장합니다.`, ok: '저장', act: () => { g.codes = g.codes.filter((c) => c._st !== 'del').map((c) => ({ ...c, _st: undefined })); st.dirty = false; st.ci = 0; render(); toast(`${n}건을 저장했습니다 (시연)`); } }; renderLayer(); } },
    del: () => { const st = cur(); if (st.key !== 'emp') return; if (st.isNew) { st.isNew = false; st.form = { ...st.data[0] }; render(); return; }
      S.dlg = { title: '삭제할까요?', msg: `${st.form.nm} 직원을 목록에서 삭제합니다. 시연 화면이라 실제 데이터는 지우지 않습니다.`, ok: '삭제', danger: 1, act: () => { st.data = st.data.filter((x) => x.no !== st.selNo); const r = st.data[0]; st.selNo = r ? r.no : ''; st.form = r ? { ...r } : { ...EMPTY_EMP }; st.dirty = false; render(); toast('삭제했습니다 (시연)'); } }; renderLayer(); },
    dlgOk: () => { const a = S.dlg && S.dlg.act; S.dlg = null; renderLayer(); if (a) a(); }, dlgNo: () => { S.dlg = null; renderLayer(); },
    grp: (v) => { const st = cur(); const g = st.data.find((x) => x.id === st.gid);
      const go = () => { if (g) g.codes = g.codes.filter((c) => c._st !== 'new').map((c) => ({ ...c, _st: c._st === 'del' || c._st === 'mod' ? undefined : c._st })); st.gid = v; st.ci = 0; st.dirty = false; render(); };
      if (g && g.codes.some((c) => c._st) && v !== st.gid) { S.dlg = { title: '저장하지 않은 변경이 있습니다', msg: '다른 그룹을 고르면 이 그룹의 변경이 취소됩니다.', ok: '이동', act: go }; renderLayer(); } else go(); },
    crow: (v) => { const st = cur(); if (st.ci === +v) return; st.ci = +v; app.querySelectorAll('.split .pn:last-child tbody tr').forEach((tr, i) => tr.classList.toggle('on', i === +v)); },
    addRow: () => { const st = cur(), g = st.data.find((x) => x.id === st.gid); if (!g) return; g.codes.push({ id: '', nm: '', seq: g.codes.length + 1, use: '사용', _st: 'new' }); st.ci = g.codes.length - 1; markDirty(st); render(); const c = app.querySelector(`[data-c="${st.ci}|id"]`); if (c) c.focus(); },
    delRow: () => { const st = cur(), g = st.data.find((x) => x.id === st.gid), c = g && g.codes[st.ci]; if (!c) { toast('삭제할 행을 먼저 고르세요'); return; }
      if (c._st === 'new') g.codes.splice(st.ci, 1); else c._st = c._st === 'del' ? undefined : 'del'; markDirty(st); render(); },
    mrow: (v) => { const st = cur(); st.selCd = v; openMsg(st, v); },
    mgb: (v) => { S.pop.form.gb = v; S.pop.dirty = true; renderLayer(); },
    muse: () => { S.pop.form.use = S.pop.form.use === '사용' ? '미사용' : '사용'; renderLayer(); },
    mclose: () => { S.pop = null; renderLayer(); render(); },
    msave: () => { const st = cur(), p = S.pop; if (!p.form.ko.trim()) { p.err = { ko: 1 }; renderLayer(); const k = layer.querySelector('[data-p="ko"]'); if (k) k.focus(); return; }
      if (p.isNew) st.data.push({ ...p.form, at: '2026-12-08' }); else Object.assign(st.data.find((x) => x.cd === p.form.cd), p.form);
      st.selCd = p.form.cd; S.pop = null; render(); toast(p.isNew ? '메시지를 등록했습니다 (시연)' : '메시지를 저장했습니다 (시연)'); },
    qrow: (v) => { const st = cur(); st.selNo = v; app.querySelectorAll('.gd tbody tr').forEach((tr) => tr.classList.toggle('on', tr.dataset.v === v)); },
    prow: (v) => { const st = cur(); st.selCd = v; render(); }, ptab: (v) => { const st = cur(); st.tab = v; render(); },
    gsw: (v, el) => el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true'),
  };
  function openMsg(st, v) {
    const nw = v === 'new', r = nw ? { cd: `MSG${String(st.data.length + 1).padStart(4, '0')}`, gb: '알림', ko: '', en: '', tip: '', use: '사용' } : st.data.find((x) => x.cd === v);
    S.pop = { isNew: nw, form: { ...r } }; render();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el) { if (S.um || S.tl || S.qOpen || S.drop || S.ep) { const keep = e.target.closest('.pop, #q, .mt-pop, #sc'); if (!keep) { S.um = false; S.tl = false; S.qOpen = false; S.drop = ''; S.ep = ''; render(); } } return; }
    if ((S.drop || S.ep) && !el.closest('.mt-pop') && !['drop', 'erail'].includes(el.dataset.a)) { S.drop = ''; S.ep = ''; }
    if (el.tagName === 'A') return;
    const a = el.dataset.a; if (!H[a]) return;
    if (a === 'tab' && e.target.closest('.x')) return;
    e.stopPropagation(); H[a](el.dataset.v, el);
  });
  document.addEventListener('input', (e) => {
    const el = e.target, st = cur();
    if (el.id === 'q') { S.q = el.value; S.qOpen = true; const box = el.parentElement, old = box.querySelector('.srch-res'); if (old) old.remove(); el.insertAdjacentHTML('afterend', searchRes()); return; }
    if (!st) return;
    if (el.dataset.f) st.f[el.dataset.f] = el.value;
    else if (el.dataset.d) { st.form[el.dataset.d] = el.value; if (st.err && st.err[el.dataset.d] && el.value.trim()) { st.err = null; el.classList.remove('err'); const t = app.querySelector('.fm .err-t'); if (t) { t.previousElementSibling.remove(); t.remove(); } } markDirty(st); }
    else if (el.dataset.p && S.pop) { S.pop.form[el.dataset.p] = el.value; if (S.pop.err && el.value.trim()) { S.pop.err = null; el.classList.remove('err'); const t = layer.querySelector('.err-t'); if (t) { t.previousElementSibling.remove(); t.remove(); } } }
    else if (el.dataset.c) { const [i, k] = el.dataset.c.split('|'), g = st.data.find((x) => x.id === st.gid), c = g.codes[+i]; c[k] = k === 'seq' ? +el.value || 0 : el.value; if (!c._st) { c._st = 'mod'; const tr = el.closest('tr'); tr.classList.add('st-mod'); tr.lastElementChild.innerHTML = '<span class="chip warn plain">수정</span>'; } markDirty(st); }
  });
  document.addEventListener('change', (e) => { if (e.target.matches('select[data-d], input[type="radio"][data-d], input[type="date"][data-d]')) { const st = cur(); st.form[e.target.dataset.d] = e.target.value; markDirty(st); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (S.dlg) H.dlgNo(); else if (S.pop) H.mclose(); else if (S.mega || S.um || S.tl || S.qOpen || S.drop || S.ep) { const f = S.drop; S.mega = ''; S.um = false; S.tl = false; S.qOpen = false; S.drop = ''; S.ep = ''; render(); const b = f && app.querySelector(`.tpi [data-v="${f}"]`); if (b) b.focus(); } return; }
    if (e.key === 'Enter' && e.target.matches('.cnd .in')) { e.preventDefault(); H.search(); }
    if (e.key === 'Enter' && e.target.id === 'q') { const b = app.querySelector('.srch-res button'); if (b) b.click(); }
  });
  const sbT = new WeakMap();
  document.addEventListener('scroll', (e) => { const el = e.target === document ? root : e.target; if (!el.classList) return; el.classList.add('sb-on'); clearTimeout(sbT.get(el)); sbT.set(el, setTimeout(() => el.classList.remove('sb-on'), 900)); }, true);
  function setMt(v) {
    v = mtOk(v); mtSave(v); if (v === S.mt || MODE !== 'mdi') return;
    saveScroll(); S.mt = v; S.drop = ''; S.ep = ''; S.grp = ''; S.lw = false; render();
    toast(`메뉴 ${mtName(v)}`);
  }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('#sc [data-mt]'); if (!b) return; setMt(b.dataset.mt); const f = document.querySelector(`#sc [data-mt="${S.mt}"]`); if (f) f.focus(); });
  window.addEventListener('message', (e) => { const m = e.data; if (m && m.dp === 'mt') setMt(m.v); });

  
  S.home = { id: 0, key: 'home' };
  if (MODE === 'mdi') {
    (P.get('open') || '').split(',').filter(Boolean).forEach((k) => { if ((SCR[k] || pathOf(k)) && !S.tabs.some((t) => t.key === k)) S.tabs.push(newSt(k)); });
    const s = P.get('s'); S.act = s && S.tabs.some((t) => t.key === s) ? s : S.tabs.length && !s ? S.tabs[S.tabs.length - 1].key : 'home';
    const it = pathOf(S.act); if (it) S.top = it.top;
    render();
    if (P.has('pop') && cur() && cur().key === 'msg') openMsg(cur(), P.get('pop') === 'new' ? 'new' : (cur().data[+P.get('pop')] || cur().data[0]).cd);
  } else {
    window.addEventListener('hashchange', sdiRoute); sdiRoute();
    if (P.has('pop') && S.sdiKey === 'msg') openMsg(cur(), P.get('pop') === 'new' ? 'new' : cur().data[0].cd);
  }
})();
