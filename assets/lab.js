
(() => {
  const root = document.documentElement, S = window.DPShell, T = window.DPTheme, L = window.DPLabLocal || null;
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n0 = (v) => Number(v || 0).toLocaleString('ko-KR');
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let tt; const toast = (m, warn) => { const t = $('#toast'); t.innerHTML = `${I(warn ? 'warning' : 'check')}<span>${esc(m)}</span>`; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); };
  const keySel = (a) => a.tagName.toLowerCase() + Object.entries(a.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${v}"]`).join('');
  const later = (el, draw) => setTimeout(() => { const a = document.activeElement, sel = a && el.contains(a) && Object.keys(a.dataset).length ? keySel(a) : null; draw(); if (sel) { const n = $(sel, el); if (n) { n.focus(); if (n.select && n.tagName === 'INPUT') n.select(); } } }, 0);
  const keep = (el, sel) => { const i = $(sel, el); if (i) { i.focus(); const n = i.value.length; if (i.setSelectionRange) i.setSelectionRange(n, n); } };
  const VD = { in: '혁신 제안', new: '신규', part: '부분 신규', ext: '기존 확장' };

  
  function modal(title, body, onOk, okLabel = '등록') {
    const L = $('#layer'), prev = document.activeElement;
    L.innerHTML = `<div class="dim" data-md="x"></div><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdT" style="width:min(480px,calc(100vw - 48px))"><div class="md-h"><h3 id="mdT">${esc(title)}</h3><button type="button" class="ib" data-md="x" aria-label="닫기">${I('close')}</button></div>
      <div class="md-b">${body}</div><div class="md-f"><button type="button" class="btn" data-md="x">취소</button><button type="button" class="btn btn-p" data-md="ok">${esc(okLabel)}</button></div></div>`;
    const close = () => { L.innerHTML = ''; L.onclick = null; document.removeEventListener('keydown', key); if (prev && prev.isConnected) prev.focus(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    L.onclick = (e) => { const b = e.target.closest('[data-md]'); if (!b) return; if (b.dataset.md === 'x') close(); else if (onOk(L) !== false) close(); };
    document.addEventListener('keydown', key);
    const f = $('.md-b input, .md-b select', L); if (f) f.focus();
  }

  
  const C = [
    { k: 'diff', n: '변경 비교 · 복원', v: 'new', ex: '구매 단가표 변경 비교', df: '저장 전 변경 표시(신규 · 수정)가 아니라 두 시점 사이의 차이를 본다.',
      ov: '두 시점의 데이터를 한 그리드에서 비교하고, 작업본에서 잘못 바뀐 행을 이전 값으로 되돌린다.',
      sc: ['조회: 이전 · 이후 버전, 품목 검색', '비교 그리드: 구분 · 이전 → 이후 값', '버전 이력 · 복원 기록'],
      fn: ['추가 · 삭제 · 변경 행 구분, 바뀐 칸 표시', '변경만 보기', '작업본 행 단위 복원 (확정본은 읽기 전용)'],
      use: ['구매 · 판매 단가표', '거래처 · 품목 기준정보 변경 이력', '감사 대응 자료 확인'],
      base: ['Grid — 셀 expr 로 변경 칸 강조', 'Dataset — getOrgColumn · getRowType', 'Combo — 버전 선택'],
      dev: ['두 버전 Dataset 의 키 비교 로직', '행 복원 처리', '버전 이력 저장 (서버)'] },
    { k: 'kanban', n: '업무 보드 (Kanban)', v: 'new', ex: '요청 처리 보드', df: '상태를 그리드의 열 값이 아니라 화면 구조로 보여 준다.',
      ov: '요청 건을 상태별 열에 카드로 두고, 카드를 옮겨 상태를 바꾼다. 단계별 진행 한도로 적체를 관리한다.',
      sc: ['조회: 담당자 · 검색어', '상태 열 4개 (접수 · 검토 · 처리 중 · 완료)', '이동 기록'],
      fn: ['카드를 끌어 상태 변경 (◀ ▶ 버튼으로도 가능)', '열별 진행 한도 초과 표시', '요청 등록 (필수 입력 확인)', '이동 기록 자동 기록'],
      use: ['서비스 데스크 · 장애 처리', 'VOC 처리', '개발 · 변경 요청'],
      base: ['Div — 상태 열 · 카드 동적 생성', 'Dataset — 상태 컬럼 · filter', 'Combo · Edit — 조회 조건', 'PopupDiv — 요청 등록'],
      dev: ['카드 끌기 처리 (ondrag · ondrop)', '진행 한도 검사', '상태 이동 이력 저장'] },
    { k: 'approval', n: '결재선 · 단계 결재', v: 'new', ex: '전자결재', df: '화면 사이를 오가는 단계 버튼이 아니라, 문서 하나가 상신 · 승인 · 반려로 이어지는 상태 흐름이다.',
      ov: '문서마다 결재 · 합의 · 참조 라인을 정하고, 상신 → 승인 · 반려 흐름을 처리한다.',
      sc: ['결재 문서 그리드', '문서 정보 · 진행 단계', '결재선 그리드 (편집)', '의견 · 이력'],
      fn: ['결재선 추가 · 순서 변경 · 유형 지정', '상신 후 결재선 잠금', '차례인 결재자의 승인 · 반려 (반려 의견 필수)', '문서 상태 자동 계산'],
      use: ['구매 · 경비 품의', '계약 검토', '내부 승인 업무'],
      base: ['Grid — 문서 목록 · 결재선 편집 (Combo 셀)', 'Dataset', 'Static · Div — 단계 표시', 'TextArea — 의견'],
      dev: ['진행 단계 표시', '상신 · 승인 · 반려 상태 흐름 (서버 연계)', '결재선 순서 이동'] },
    { k: 'drill', n: '대시보드 드릴다운', v: 'new', ex: '12월 매출 분석', df: '고정된 지표 표시가 아니라 단계 이동과 거래 목록이 이어진다.',
      ov: '요약에서 지역 → 지점 → 거래 목록 순서로 내려가며 원인을 확인한다.',
      sc: ['경로 · 보기 전환 (막대 · 표)', '요약 지표 행', '단계별 막대 또는 표', '마지막 단계: 거래 그리드'],
      fn: ['막대 · 행을 눌러 하위 단계로 이동', '경로를 눌러 상위로 복귀', '단계마다 요약 지표 갱신', '현재 단계 엑셀 다운로드'],
      use: ['매출 · 실적 분석', '지점 · 영업 성과', '생산 실적'],
      base: ['Grid — 표 보기 · 거래 목록', 'Div · Static — 요약 지표', 'Dataset — 단계별 집계'],
      dev: ['막대 표시 (Graphics 또는 차트 모듈)', '단계 이동 · 경로 관리'] },
    { k: 'recon', n: '대사 (양측 맞추기)', v: 'new', ex: '입금 대사', df: '셔틀은 한쪽에서 다른 쪽으로 옮기는 구조이고, 대사는 양쪽을 그대로 두고 짝을 짓는다.',
      ov: '내부 장부와 외부 내역을 나란히 두고 짝을 지어 일치시키고, 남은 차액을 확인한다.',
      sc: ['대사 현황 (미일치 건수 · 차액)', '수동 짝 지정 도구줄', '내부 장부 그리드 | 입금 내역 그리드'],
      fn: ['자동 맞춤 (금액 · 일자 ±2일 · 거래처)', '여러 건 선택 → 합계가 같으면 짝 지정 (예: 서진물산 장부 2건 ↔ 입금 1건)', '미일치만 보기 · 짝 풀기', '확정'],
      use: ['입금 대사', '카드 · 정산 대사', '거래처 잔액 대사'],
      base: ['Grid 2개 — 체크 컬럼', 'Dataset — filter · findRowExpr', 'Grid 셀 expr — 상태 표시'],
      dev: ['자동 맞춤 규칙', '다건 짝 지정 · 짝 번호 관리', '두 그리드 스크롤 동기'] },
    { k: 'query', n: '고급 조건 빌더', v: 'new', ex: '직원 대상 추출', df: '조회 항목이 고정된 AND 조건이 아니라 사용자가 조건을 조합한다.',
      ov: '사용자가 AND/OR 그룹으로 조건을 직접 조합하고 결과를 바로 확인한다.',
      sc: ['조건 편집 (그룹 · 조건 행)', '조건식 미리보기', '저장한 조건', '결과 그리드'],
      fn: ['조건 · 그룹 추가와 삭제', '그룹별 AND/OR 전환', '결과 건수 즉시 표시', '조건 저장 · 불러오기'],
      use: ['마케팅 대상 추출', '감사 · 점검 조회', '운영 통계 조회'],
      base: ['Combo · Edit · MultiCombo — 조건 입력', 'Dataset.filter — 조건식', 'Grid — 결과'],
      dev: ['조건 그룹 동적 생성 (Div)', '조건식 생성 · 검증', '조건 저장 (서버)'] },
    { k: 'tree', n: 'Tree / Grid 연동', v: 'part', ex: '품목 분류 관리', df: '왼쪽이 평면 목록이 아니라 계층이고, 행을 다른 분류로 옮길 수 있다.',
      ov: '분류 트리로 목록의 범위를 정하고, 품목을 다른 분류로 옮긴다.',
      sc: ['조회: 품목 검색', '분류 트리 (노드별 건수)', '품목 그리드 · 분류 이동 도구줄'],
      fn: ['노드 선택 → 하위 포함 목록', '펼침 / 접힘', '행을 노드로 끌어 분류 변경 (선택 후 옮기기로도 가능)', '되돌리기 · 저장'],
      use: ['품목 분류', '조직 · 부서', '계정과목'],
      base: ['Grid 트리 표시 (treeitemcontrol)', 'Dataset — filter', 'Grid — 목록 · 체크 컬럼', 'Combo — 이동할 분류'],
      dev: ['하위 포함 범위 계산', '그리드 행을 트리 노드에 놓기 (좌표 → 행 계산)'] },
    { k: 'matrix', n: 'Matrix 편집 그리드', v: 'part', ex: '상반기 판매 계획', df: '조회용 피벗이 아니라 편집 · 소계 · 채우기를 묶은 입력 화면이다.',
      ov: '행 = 품목, 열 = 기간인 계획 값을 셀 단위로 입력하고 행 · 그룹 · 전체 합계를 바로 확인한다.',
      sc: ['조회: 계획 연도 · 단위', '품목 × 월 편집 그리드 (그룹 소계 · 전체 합계)', '선택 셀 도구줄'],
      fn: ['셀 직접 입력, ↑ ↓ · Enter 로 이동', '합계 즉시 재계산', '선택 셀부터 오른쪽 채우기', '변경 셀 표시 · 변경 취소'],
      use: ['판매 · 생산 계획', '예산 편성', '인원 · 물량 배분'],
      base: ['Grid — 편집 셀 · summ 밴드 합계', 'Dataset', 'Combo — 조회 조건'],
      dev: ['기간 열 동적 생성', '그룹 소계 행', '채우기 · 변경 셀 표시'] },
    { k: 'bulk', n: '대량 입력 · 검증', v: 'part', ex: '신규 입사자 일괄 등록', df: '파일을 읽어 넣는 데서 끝나지 않고 검증 · 수정 · 부분 반영을 한 화면에서 한다.',
      ov: 'Excel 에서 정리한 여러 건을 붙여넣고, 오류가 난 칸만 고쳐 정상 건을 반영한다.',
      sc: ['붙여넣기 영역', '검증 현황 · 일괄 변경 도구줄', '검증 그리드 (오류 칸 표시)'],
      fn: ['붙여넣기 → 행 생성', '셀 단위 검증 (형식 · 필수 · 중복 · 코드)', '오류만 보기 · 선택 행 일괄 변경', '정상 건만 반영'],
      use: ['신규 입사자 · 거래처 일괄 등록', '초기 데이터 이관', '월말 일괄 입력'],
      base: ['Grid — selecttype area · 편집', 'Dataset', 'ExcelImportObject'],
      dev: ['붙여넣기 처리 (웹 브라우저는 우회 필요)', '셀 단위 검증 · 오류 표시', '정상 건 부분 반영'] },
    { k: 'sched', n: '자원 배정 스케줄러', v: 'part', ex: '설비 작업 배정', df: '일정 하나의 진행이 아니라 자원 축 배정과 충돌 관리다.',
      ov: '자원 × 날짜 판에 작업을 배정하고, 겹침과 가동률을 바로 확인한다.',
      sc: ['미배정 작업 목록', '자원 × 날짜 배정 판 (가동률)', '겹침 현황'],
      fn: ['작업을 끌어 자원 · 날짜에 배정 (선택 후 칸 클릭으로도 가능, Esc 취소)', '배정 막대 이동 · 해제', '겹침 자동 표시 · 저장 차단', '자원별 가동률'],
      use: ['설비 작업 배정', '차량 · 기사 배차', '정비 · 인력 일정'],
      base: ['Grid — 자원 목록', 'Div — 배정 판', 'Calendar — 기간'],
      dev: ['날짜 축 막대 그리기 (Graphics 등)', '끌어 배정 · 겹침 검사', '가동률 계산'] },
    { k: 'md3', n: '3단 Master/Detail', v: 'ext', ex: '주문 · 출고 관리', df: '2단 Master/Detail 구조를 3단으로 늘린 것이다. 새 유형이 아니라 기존 구조의 옵션으로 검토한다.',
      ov: '주문 → 주문 품목 → 분할 출고 3단 관계를 한 화면에서 처리한다.',
      sc: ['주문 그리드', '주문 품목 그리드 | 분할 출고 그리드'],
      fn: ['단계별 선택 → 하위 범위', '출고 행 추가 · 수량 수정 · 삭제', '품목 · 주문 상태 자동 계산', '변경 표시 상위 전파, 초과 시 저장 차단'],
      use: ['주문 · 출고', '발주 · 입고 · 검수', '계약 · 회차 · 정산'],
      base: ['Grid 3개', 'Dataset filter — 마스터-디테일 바인딩'],
      dev: ['하위 합계로 상위 상태 계산', '변경 표시 상위 전파'] },
  ];
  C.forEach((c, i) => { c.no = String(i + 1).padStart(2, '0'); });
  const DVTY = { diff: [['PC'], ['업무 처리']], kanban: [['PC', 'Tablet'], ['프로세스']], approval: [['PC', 'Tablet'], ['프로세스']], drill: [['PC', 'Tablet'], ['데이터 분석']], recon: [['PC'], ['업무 처리']],
    query: [['PC'], ['데이터 분석']], tree: [['PC'], ['업무 처리']], matrix: [['PC'], ['업무 처리']], bulk: [['PC'], ['업무 처리']], sched: [['PC', 'Tablet'], ['프로세스']], md3: [['PC'], ['업무 처리']] };
  C.forEach((c) => { [c.dv, c.ty] = DVTY[c.k]; });
  const X = window.DPLabIN || { C: [], RUN: {} };
  C.unshift(...X.C);
  const BY = Object.fromEntries(C.map((c) => [c.k, c]));
  let CUR = null;
  const hd = () => `<div class="ttl">${CUR.no ? `<span class="no">${CUR.no}</span>` : ''}<h2>${esc(CUR.n)}</h2><span class="sub">${esc(CUR.ex)}</span></div>`;

  
  const lab = $('#lab'); lab.classList.add('lab');
  const wide = () => matchMedia('(min-width: 1440px)').matches;
  function bar() {
    const st = S.st, on = root.classList.contains('dpc-on');
    const seg = (k, l, list, cur) => `<div class="sc-seg" role="group" aria-label="${l}">${list.map(([v, n]) => `<a href="#" data-sc="${k}" data-v="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${n}</a>`).join('')}</div>`;
    $('#sc').classList.add('sc-roomy');
    $('#sc').innerHTML = `${window.DPGnb ? window.DPGnb.button('lab') : `<a class="sc-back" href="index.html" title="DevPack Experience 메인">${I('back')}<span>DevPack Experience</span></a>`}
      <a class="sc-info" href="about.html#p-lab" title="Template Lab 설명 · 범위" aria-label="Template Lab 설명 · 범위">${I('info')}</a>
      <span class="sc-badge">${L ? 'UX 연구 프로토타입 · 비교 자료 포함' : 'UX 연구 프로토타입'}</span>
      ${seg('d', '디자인 스타일', [['a', 'A · KRDS'], ['b', 'B · Rounded']], st.d)}
      ${T ? T.bar() : seg('t', '테마', [['white', 'White'], ['black', 'Black']], st.t)}
      <span class="sc-note">가상 데이터 · HTML 프로토타입 (Nexacro N 미구현)</span>`;
    if (T) T.fold();
    const d = $('.lab-hd [data-desc]'); if (d) d.setAttribute('aria-pressed', String(!root.classList.contains('lab-desc-off') && !on));
  }
  const FLASK = window.DPGnb ? window.DPGnb.flask : '';
  lab.innerHTML = `<header class="tp lab-hd"><div class="lab-ttl"><span class="lab-fl">${FLASK}</span><span><b>Template Lab</b><small>차세대 업무 템플릿 R&amp;D</small></span></div><span class="lab-hd-sub">업무 템플릿 UX 연구 · 인터랙티브 프로토타입</span>
      <select class="sel lab-pick" id="labPick" aria-label="템플릿 선택"><option value="home">개요</option>${C.map((c) => `<option value="${c.k}">${c.no} ${esc(c.n)}</option>`).join('')}</select>
      <div class="tp-r"><button type="button" class="lab-hd-btn" data-desc aria-controls="labDesc">${I('sidebar')}<span>설명</span></button></div></header>
    <div class="lab-bd"><nav class="lab-nav" id="labNav" aria-label="템플릿 목록"></nav><main class="lab-main" id="labMain" tabindex="-1"></main>
      <aside class="lab-desc" id="labDesc" aria-label="템플릿 설명"><div class="ld-rail"><button type="button" data-desc title="설명 열기" aria-label="설명 열기">${I('info')}<span>설명</span></button></div><div class="ld-in" id="labDescIn"></div></aside></div>`;
  const grp = [['in', '혁신 업무 템플릿 · 신규 제안'], ['new', '신규'], ['part', '부분 신규'], ['ext', '기존 확장']].filter(([v]) => C.some((c) => c.v === v));
  $('#labNav').innerHTML = `<a href="#home" data-k="home" class="ln-home"><span class="no">${I('list')}</span><span class="nm">${L ? '개요 · 기존 유형' : '개요'}</span></a>
    ${grp.map(([v, h]) => `<h4>${h}<span>${C.filter((c) => c.v === v).length}</span></h4>${C.filter((c) => c.v === v).map((c) => `<a href="#${c.k}" data-k="${c.k}"><span class="no">${c.no}</span><span class="nm">${esc(c.n)}</span></a>`).join('')}`).join('')}`;

  if (S) S.sprite();
  let stored = null; try { stored = localStorage.getItem('dp-lab-desc'); } catch (e) {  }
  root.classList.toggle('lab-desc-off', wide() ? stored === '0' : true);
  function desc(open) {
    if (T && root.classList.contains('dpc-on')) { T.toggle(false); open = true; }
    open = typeof open === 'boolean' ? open : root.classList.contains('lab-desc-off');
    root.classList.toggle('lab-desc-off', !open);
    if (wide()) try { localStorage.setItem('dp-lab-desc', open ? '1' : '0'); } catch (e) {  }
    bar(); if (open && !wide()) { const b = $('#labDescIn [data-desc]'); if (b) b.focus(); }
  }
  if (T) {
    T.mount(null, { d: () => S.st.d, prod: 'lab', setD: (v) => S.choose('d', v), onClose: bar, onPick: () => { T.toggle(); bar(); }, dpcKey: 'lab-dpc', dpcDefault: false });
    T.on(bar);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-desc]')) { desc(); return; }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !wide() && !root.classList.contains('lab-desc-off') && !$('#layer').innerHTML) desc(false); });
  bar();

  function descHtml(c) {
    const ul = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `<div class="ld-h"><b>템플릿 설명</b><button type="button" class="ib" data-desc aria-label="설명 접기" title="설명 접기">${I('right')}</button></div>
      <div class="ld-b">
        ${c.ps ? `<section><h5>기존 업무 방식의 문제</h5><p>${esc(c.ps)}</p></section>` : ''}
        <section><h5>${c.ps ? '새 업무 방식' : '템플릿 개요'}</h5><p>${esc(c.ov)}</p>
          <dl><dt>구분</dt><dd>${VD[c.v]}</dd><dt>대상 기기</dt><dd>${c.dv.join(' · ')}</dd><dt>연구 유형</dt><dd>${c.ty.join(' · ')}</dd>${L && L.cl[c.k] ? `<dt>가까운 기존 유형</dt><dd>${esc(L.cl[c.k])}</dd>` : ''}</dl><p class="ld-sub">${esc(c.df)}</p></section>
        <section><h5>주요 화면 구성</h5>${ul(c.sc)}</section>
        <section><h5>주요 업무 기능</h5>${ul(c.fn)}</section>
        <section><h5>적용 업무 예시</h5>${ul(c.use)}</section>
        <section><h5>${c.nx ? 'Nexacro 구현 구성' : 'Nexacro N 구현 구성'} <small>설계안</small></h5><h6>기본 컴포넌트</h6>${ul(c.base)}<h6>별도 개발</h6>${ul(c.dev)}</section>
        ${c.nx && c.nx.length ? `<section><h5>Nexacro 구현 가능성 <small>A 기본 · B 공통 스크립트 · C 조건부 · D 근거 부족</small></h5><table class="ld-nx"><thead><tr><th>기능</th><th>등급</th><th>17</th><th>N</th></tr></thead><tbody>${c.nx.map(([f, g, a, b, m]) => `<tr><td>${esc(f)}${m ? `<small>${esc(m)}</small>` : ''}</td><td><b class="nx-${g}">${g}</b></td><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table><p class="ld-sub">근거와 버전별 세부는 연구 문서(기술 구현 가능성 매트릭스)에 있습니다. 실제 Nexacro 실행 검증 여부는 각 항목에 따로 적습니다.</p></section>` : ''}
        <p class="ld-note">신규 UX 연구 프로토타입(HTML) · 가상 데이터입니다. 실제 Nexacro 구현이나 납품 실적이 아닙니다.<br>주소 template-lab.html#${c.k}</p>
      </div>`;
  }

  
  function sDiff(el) {
    const V = [
      { id: 'v1', n: '2026-10-01 적용본', by: '구매팀 담당자 A', at: '2026-09-28 17:20', rows: [['P-100', '알루미늄 판재', 3800, 0], ['P-110', '스테인리스 봉', 1250, 5], ['P-120', '동 파이프', 2100, 0], ['P-130', 'ABS 펠릿', 1900, 3], ['P-140', '골판지 박스', 420, 0]] },
      { id: 'v2', n: '2026-11-01 적용본', by: '구매팀 담당자 B', at: '2026-10-30 10:05', rows: [['P-100', '알루미늄 판재', 3950, 0], ['P-110', '스테인리스 봉', 1250, 5], ['P-120', '동 파이프 15A', 2250, 0], ['P-130', 'ABS 펠릿', 1900, 5], ['P-150', 'PP 펠릿', 1700, 0]] },
      { id: 'v3', n: '작업본 (저장 전)', by: '구매팀 담당자 A', at: '편집 중', work: true, rows: [['P-100', '알루미늄 판재', 4100, 0], ['P-110', '스테인리스 봉', 1180, 8], ['P-120', '동 파이프 15A', 2250, 0], ['P-150', 'PP 펠릿', 1700, 0], ['P-160', 'EPDM 패킹', 650, 0]] }];
    const F = [['n', '품목명'], ['p', '단가(원)'], ['dc', '할인율(%)']];
    const obj = (v) => Object.fromEntries(v.rows.map(([c, n, p, dc]) => [c, { c, n, p, dc }]));
    const s = { a: 'v2', b: 'v3', only: true, q: '', log: [], dirty: false };
    function diff() {
      const A = obj(V.find((v) => v.id === s.a)), B = obj(V.find((v) => v.id === s.b));
      return [...new Set([...Object.keys(A), ...Object.keys(B)])].sort().map((c) => {
        const a = A[c], b = B[c]; if (!a) return { c, t: 'add', b }; if (!b) return { c, t: 'del', a };
        const ch = F.map(([k]) => k).filter((k) => a[k] !== b[k]); return { c, t: ch.length ? 'chg' : 'same', a, b, ch };
      });
    }
    function draw(kp) {
      const d = diff(), cnt = (t) => d.filter((x) => x.t === t).length, B = V.find((v) => v.id === s.b);
      const view = d.filter((x) => (!s.only || x.t !== 'same') && (!s.q || x.c.includes(s.q.toUpperCase()) || (x.a || x.b).n.includes(s.q)));
      const fmt = (x, k) => (k === 'n' ? esc(x[k]) : n0(x[k]));
      const cell = (x, k) => { if (x.t === 'add') return fmt(x.b, k); if (x.t === 'del') return fmt(x.a, k); if (x.ch.includes(k)) return `<span class="old">${fmt(x.a, k)}</span><span class="new">${fmt(x.b, k)}</span>`; return fmt(x.b, k); };
      const opt = (cur) => V.map((v) => `<option value="${v.id}"${v.id === cur ? ' selected' : ''}>${esc(v.n)}</option>`).join('');
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="save"${B.work && s.dirty ? '' : ' disabled'}>${I('save')}작업본 저장</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label for="dfA">이전</label><select id="dfA" class="sel">${opt(s.a)}</select></div><div class="cf"><label for="dfB">이후</label><select id="dfB" class="sel">${opt(s.b)}</select></div>
          <div class="cf"><label for="dfQ">품목</label><input id="dfQ" class="in" placeholder="품목코드 · 품목명" value="${esc(s.q)}"></div></div></div>
        <div class="cols-r fill"><div class="pn"><div class="pn-h"><h3>비교 결과</h3><span class="cnt">Total <b>${view.length}</b></span><span class="tag ok">추가 ${cnt('add')}</span><span class="tag bad">삭제 ${cnt('del')}</span><span class="tag warn">변경 ${cnt('chg')}</span><span class="tag">동일 ${cnt('same')}</span>
          <div class="tools"><label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.only}" data-a="only" aria-label="변경만 보기"></button>변경만 보기</label></div></div>
          <div class="gd-wrap"><table class="gd"><thead><tr><th style="width:72px">구분</th><th>품목코드</th>${F.map(([k, n]) => `<th${k !== 'n' ? ' class="num"' : ''}>${n}</th>`).join('')}<th class="ctr" style="width:96px">복원</th></tr></thead>
          <tbody>${view.length ? view.map((x) => `<tr class="${x.t === 'add' ? 'd-add' : x.t === 'del' ? 'd-del' : ''}"><td>${{ add: '<span class="tag ok">추가</span>', del: '<span class="tag bad">삭제</span>', chg: '<span class="tag warn">변경</span>', same: '<span class="tag">동일</span>' }[x.t]}</td><td class="code">${x.c}</td>
            ${F.map(([k]) => `<td class="${k !== 'n' ? 'num' : ''}${x.t === 'chg' && x.ch.includes(k) ? ' chg' : ''}">${cell(x, k)}</td>`).join('')}
            <td class="ctr keep">${B.work && x.t !== 'same' ? `<button type="button" class="btn btn-q btn-s" data-rs="${x.c}" title="${x.c} 을(를) 이전 값으로">${I('reset')}복원</button>` : ''}</td></tr>`).join('') : '<tr class="empty"><td colspan="6">차이가 없습니다</td></tr>'}</tbody></table></div></div>
          <div class="pn"><div class="pn-h"><h3>버전 이력</h3></div><ul class="ver box">${V.map((v) => `<li class="${v.id === s.a || v.id === s.b ? 'on' : ''}"><b>${esc(v.n)}</b><span>${esc(v.by)} · ${esc(v.at)}</span></li>`).join('')}</ul>
            <div class="pn-h"><h3>복원 기록</h3><span class="cnt">${s.log.length}건</span></div><ul class="log box">${s.log.length ? s.log.map((l) => `<li>${esc(l)}</li>`).join('') : '<li class="none">복원한 행이 없습니다</li>'}</ul></div></div>`;
      if (kp) keep(el, kp);
    }
    el.addEventListener('change', (e) => { if (e.target.id === 'dfA') s.a = e.target.value; if (e.target.id === 'dfB') s.b = e.target.value; if (e.target.tagName === 'SELECT') draw(); });
    el.addEventListener('input', (e) => { if (e.target.id === 'dfQ') { s.q = e.target.value.trim(); draw('#dfQ'); } });
    el.addEventListener('click', (e) => {
      const r = e.target.closest('[data-rs]');
      if (r) {
        const c = r.dataset.rs, A = V.find((v) => v.id === s.a), B = V.find((v) => v.id === s.b), a = A.rows.find((x) => x[0] === c), i = B.rows.findIndex((x) => x[0] === c);
        if (a && i >= 0) B.rows[i] = a.slice(); else if (a) B.rows.push(a.slice()); else B.rows.splice(i, 1);
        s.dirty = true; s.log.unshift(`${c} → ${A.n} 값으로 복원`); draw(); toast(`${c} 을(를) 이전 값으로 되돌렸습니다 · 저장 전`); return;
      }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'only') { s.only = !s.only; draw(); }
      if (a.dataset.a === 'save') { s.dirty = false; draw(); toast('작업본을 저장했습니다 (가상)'); }
    });
    draw();
  }

  
  function sKanban(el) {
    const COLS = [['in', '접수', 0], ['rv', '검토', 3], ['wk', '처리 중', 3], ['dn', '완료', 0]];
    const P1 = { 1: ['bad', '긴급'], 2: ['warn', '높음'], 3: ['', '보통'] }, WHO = ['담당 A', '담당 B', '담당 C'];
    let seq = 1049;
    const K = [['REQ-1041', '거래처 등록 화면 오류 문의', '담당 A', 'in', 2, '12/11'], ['REQ-1042', '월 마감 보고서 열 추가', '담당 B', 'rv', 3, '12/15'], ['REQ-1043', '권한 그룹 신설', '담당 A', 'rv', 2, '12/12'],
      ['REQ-1044', '출고 지시서 출력 양식 변경', '담당 C', 'wk', 3, '12/18'], ['REQ-1045', '로그인 지연 점검', '담당 B', 'wk', 1, '12/10'], ['REQ-1046', '코드 일괄 변경', '담당 C', 'wk', 3, '12/19'],
      ['REQ-1047', '협력사 포털 공지 게시', '담당 A', 'dn', 3, '12/08'], ['REQ-1048', '재고 조회 속도 개선', '담당 B', 'in', 2, '12/16'], ['REQ-1049', '모바일 결재 알림 누락', '담당 C', 'in', 1, '12/10']]
      .map(([id, t, who, c, p, due]) => ({ id, t, who, c, p, due }));
    const s = { who: '', q: '', sel: null, log: [] };
    const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    function draw(kp) {
      const hit = (k) => (!s.who || k.who === s.who) && (!s.q || k.t.includes(s.q) || k.id.includes(s.q.toUpperCase()));
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="new">${I('add')}요청 등록</button><button type="button" class="btn" data-a="save">${I('save')}저장</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label for="kbW">담당자</label><select id="kbW" class="sel"><option value="">전체</option>${WHO.map((w) => `<option${w === s.who ? ' selected' : ''}>${w}</option>`).join('')}</select></div>
          <div class="cf"><label for="kbQ">검색어</label><input id="kbQ" class="in" placeholder="요청 번호 · 제목" value="${esc(s.q)}"></div></div></div>
        <div class="kb fill">${COLS.map(([c, n, lim]) => { const all = K.filter((k) => k.c === c), cs = all.filter(hit), ov = lim && all.length > lim;
          return `<section class="kb-c${ov ? ' over' : ''}" data-col="${c}" aria-label="${n}"><div class="kb-h"><b>${n}</b><span class="n">${all.length}${lim ? ` / 한도 ${lim}` : ''}</span>${ov ? '<span class="tag warn">한도 초과</span>' : ''}</div>
            <div class="kb-l">${cs.map((k) => `<article class="kb-card${s.sel === k.id ? ' on' : ''}" draggable="true" data-id="${k.id}" tabindex="0"><div class="r1"><span class="id">${k.id}</span>${P1[k.p][0] ? `<span class="tag ${P1[k.p][0]}">${P1[k.p][1]}</span>` : ''}</div><span class="t">${esc(k.t)}</span>
              <div class="f">${esc(k.who)} · 기한 ${k.due}<span class="mv"><button type="button" class="ib" data-mv="-1" aria-label="이전 상태로"${c === 'in' ? ' disabled' : ''}>${I('back')}</button><button type="button" class="ib" data-mv="1" aria-label="다음 상태로"${c === 'dn' ? ' disabled' : ''}>${I('right')}</button></span></div></article>`).join('') || '<p class="kb-none">해당 요청 없음</p>'}</div></section>`; }).join('')}</div>
        <div class="pn"><div class="pn-h"><h3>이동 기록</h3><span class="cnt">${s.log.length}건</span></div><ul class="log box" style="max-height:112px">${s.log.length ? s.log.map((l) => `<li>${esc(l)}</li>`).join('') : '<li class="none">카드를 끌거나 ◀ ▶ 버튼으로 상태를 바꾸면 기록됩니다</li>'}</ul></div>`;
      if (kp) keep(el, kp);
    }
    function mv(id, to) {
      const k = K.find((x) => x.id === id); if (!k || k.c === to) return;
      const [, fn] = COLS.find((c) => c[0] === k.c), [, tn, lim] = COLS.find((c) => c[0] === to);
      k.c = to; s.log.unshift(`${now()} ${k.id} ${fn} → ${tn}`); draw();
      const n = K.filter((x) => x.c === to).length; toast(lim && n > lim ? `${tn} 진행 한도(${lim})를 넘었습니다` : `${k.id}: ${fn} → ${tn}`, lim && n > lim);
    }
    function add() {
      modal('요청 등록', `<div class="fm"><label for="nT">제목<span class="req">*</span></label><input id="nT" class="in" placeholder="요청 제목">
        <label for="nW">담당자</label><select id="nW" class="sel">${WHO.map((w) => `<option>${w}</option>`).join('')}</select>
        <label for="nP">우선순위</label><select id="nP" class="sel"><option value="3">보통</option><option value="2">높음</option><option value="1">긴급</option></select>
        <label for="nD">기한</label><input id="nD" class="in" value="12/20"></div>`, (L) => {
        const t = $('#nT', L); if (!t.value.trim()) { t.classList.add('err'); t.focus(); return false; }
        const id = `REQ-${++seq}`; K.push({ id, t: t.value.trim(), who: $('#nW', L).value, c: 'in', p: +$('#nP', L).value, due: $('#nD', L).value });
        s.log.unshift(`${now()} ${id} 접수 등록`); s.sel = id; draw(); toast(`${id} 를 접수했습니다`); return true;
      });
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mv]'); if (b) { const id = b.closest('[data-id]').dataset.id, i = COLS.findIndex((c) => c[0] === K.find((x) => x.id === id).c); mv(id, COLS[i + +b.dataset.mv][0]); return; }
      const c = e.target.closest('.kb-card'); if (c) { s.sel = c.dataset.id; $$('.kb-card.on', el).forEach((x) => x.classList.toggle('on', false)); c.classList.add('on'); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'new') add();
      if (a.dataset.a === 'save') toast('보드 상태를 저장했습니다 (가상)');
    });
    el.addEventListener('change', (e) => { if (e.target.id === 'kbW') { s.who = e.target.value; draw(); } });
    el.addEventListener('input', (e) => { if (e.target.id === 'kbQ') { s.q = e.target.value.trim(); draw('#kbQ'); } });
    el.addEventListener('dragstart', (e) => { const c = e.target.closest('.kb-card'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; } });
    el.addEventListener('dragover', (e) => { const c = e.target.closest('.kb-c'); $$('.kb-c.dz', el).forEach((x) => x !== c && x.classList.remove('dz')); if (c) { e.preventDefault(); c.classList.add('dz'); } });
    el.addEventListener('drop', (e) => { const c = e.target.closest('.kb-c'); if (!c) return; e.preventDefault(); mv(e.dataTransfer.getData('text/plain'), c.dataset.col); });
    draw();
  }

  
  function sApproval(el) {
    const TY = { ap: '결재', ag: '합의', cc: '참조' };
    const PEOPLE = ['팀장 김○○', '재무팀 이○○', '본부장 박○○', '법무팀 최○○', '대표 정○○', '총무팀 한○○'];
    const mk = (id, t, kind, amt, st, line, at) => ({ id, t, kind, amt, st, line: line.map(([ty, who, s0]) => ({ ty, who, s: s0 || 'wait' })), hist: at || [] });
    const DOCS = [
      mk('AP-2612-018', '생산 설비 소모품 구매 요청', '구매 품의', 4850000, 'draft', [['ap', '팀장 김○○'], ['ag', '재무팀 이○○'], ['ap', '본부장 박○○'], ['cc', '총무팀 한○○']]),
      mk('AP-2612-011', '12월 출장비 정산', '경비 정산', 712000, 'run', [['ap', '팀장 김○○', 'ok'], ['ag', '재무팀 이○○'], ['cc', '총무팀 한○○']], [['12/08 09:12', '기안자', '상신'], ['12/08 13:40', '팀장 김○○', '승인 · 확인했습니다']]),
      mk('AP-2611-097', '협력사 계약 조건 변경', '계약 품의', 0, 'rej', [['ap', '팀장 김○○', 'ok'], ['ag', '법무팀 최○○', 'rej'], ['ap', '본부장 박○○']], [['11/27 10:02', '기안자', '상신'], ['11/27 15:30', '팀장 김○○', '승인'], ['11/28 11:05', '법무팀 최○○', '반려 · 위약 조항 재검토 필요']])];
    let cur = DOCS[0];
    const STL = { draft: ['', '작성 중'], run: ['br', '진행 중'], done: ['ok', '완료'], rej: ['bad', '반려'] };
    const now = () => { const d = new Date(); return `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const next = (d) => d.line.find((x) => x.ty !== 'cc' && x.s === 'wait');
    function draw() {
      const d = cur, edit = d.st === 'draft', nx0 = d.st === 'run' && next(d);
      const steps = [{ n: '기안', who: '기안자', s: d.st === 'draft' ? 'cur' : 'done' }].concat(d.line.filter((x) => x.ty !== 'cc').map((x) => ({ n: TY[x.ty], who: x.who, s: x.s === 'ok' ? 'done' : x.s === 'rej' ? 'rej' : nx0 === x ? 'cur' : '' })));
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns">${edit ? `<button type="button" class="btn" data-a="submit">${I('approval')}상신</button>` : ''}${nx0 ? `<button type="button" class="btn" data-a="ok">${I('approve')}승인</button><button type="button" class="btn" data-a="rej">${I('reject')}반려</button>` : ''}</div></div>
        <div class="cols-ap fill"><div class="pn"><div class="pn-h"><h3>결재 문서</h3><span class="cnt">Total <b>${DOCS.length}</b></span></div>
            <div class="gd-wrap"><table class="gd"><thead><tr><th>제목</th><th>구분</th><th>상태</th></tr></thead><tbody>${DOCS.map((x) => `<tr data-doc="${x.id}" class="${x === cur ? 'on' : ''}"><td class="strong">${esc(x.t)}</td><td>${x.kind}</td><td><span class="tag ${STL[x.st][0]}">${STL[x.st][1]}</span></td></tr>`).join('')}</tbody></table></div></div>
          <div class="ap-r">
            <div class="pn"><div class="pn-h"><h3>${esc(d.t)}</h3><span class="tag ${STL[d.st][0]}" id="apSt">${STL[d.st][1]}</span></div>
              <dl class="kv box"><dt>문서번호</dt><dd>${d.id}</dd><dt>구분</dt><dd>${d.kind}</dd><dt>금액</dt><dd>${d.amt ? `${n0(d.amt)}원` : '-'}</dd><dt>참조</dt><dd>${d.line.filter((x) => x.ty === 'cc').map((x) => esc(x.who)).join(', ') || '없음'}</dd></dl>
              <div class="stp box" aria-label="진행 단계">${steps.map((x, i) => `<div class="${x.s}"><i>${x.s === 'done' ? '✓' : x.s === 'rej' ? '!' : i + 1}</i><b>${esc(x.n)}</b><small>${esc(x.who)}</small></div>`).join('')}</div></div>
            <div class="pn"><div class="pn-h"><h3>결재선</h3><span class="cnt">${edit ? '상신 전에만 고칠 수 있습니다' : '상신 후 잠김'}</span>
              ${edit ? `<div class="tools"><select id="apWho" class="sel" style="width:140px" aria-label="추가할 사람">${PEOPLE.map((p) => `<option>${p}</option>`).join('')}</select><select id="apTy" class="sel" style="width:84px" aria-label="유형">${Object.entries(TY).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><button type="button" class="btn" data-a="add">${I('add')}추가</button></div>` : ''}</div>
              <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">순서</th><th>유형</th><th>결재자</th><th>상태</th>${edit ? '<th class="ctr">이동 · 삭제</th>' : ''}</tr></thead><tbody>
              ${d.line.map((x, i) => `<tr><td class="rn">${i + 1}</td><td>${edit ? `<select class="sel cell-in" data-ty="${i}" aria-label="유형">${Object.entries(TY).map(([k, v]) => `<option value="${k}"${k === x.ty ? ' selected' : ''}>${v}</option>`).join('')}</select>` : TY[x.ty]}</td><td class="strong">${esc(x.who)}</td>
                <td>${x.ty === 'cc' ? '<span class="tag">참조</span>' : x.s === 'ok' ? '<span class="tag ok">승인</span>' : x.s === 'rej' ? '<span class="tag bad">반려</span>' : nx0 === x ? '<span class="tag br">차례</span>' : '<span class="tag">대기</span>'}</td>
                ${edit ? `<td class="ctr keep"><button type="button" class="ib mini" data-up="${i}" aria-label="위로"${i ? '' : ' disabled'}>${I('up')}</button><button type="button" class="ib mini" data-dn="${i}" aria-label="아래로"${i < d.line.length - 1 ? '' : ' disabled'}>${I('down')}</button><button type="button" class="ib mini" data-rm="${i}" aria-label="삭제">${I('close')}</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>
            <div class="pn"><div class="pn-h"><h3>의견 · 이력</h3></div>${nx0 ? `<div class="lab-row tb"><input id="apCm" class="in" placeholder="의견 (반려할 때 필수)" aria-label="의견"></div>` : ''}
              <ul class="tl box">${d.hist.length ? d.hist.slice().reverse().map(([t, who, m]) => `<li><time>${t}</time><p><b>${esc(who)}</b> · ${esc(m)}</p></li>`).join('') : '<li class="none"><time>-</time><p>상신 전입니다</p></li>'}</ul></div>
          </div></div>`;
    }
    el.addEventListener('click', (e) => {
      const dc = e.target.closest('tr[data-doc]'); if (dc) { cur = DOCS.find((x) => x.id === dc.dataset.doc); draw(); return; }
      const L = cur.line, ix = (k) => +e.target.closest(`[data-${k}]`).dataset[k];
      if (e.target.closest('[data-up]')) { const i = ix('up'); [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); return; }
      if (e.target.closest('[data-dn]')) { const i = ix('dn'); [L[i + 1], L[i]] = [L[i], L[i + 1]]; draw(); return; }
      if (e.target.closest('[data-rm]')) { L.splice(ix('rm'), 1); draw(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'add') { const who = $('#apWho', el).value; if (L.some((x) => x.who === who)) { toast('이미 결재선에 있습니다', true); return; } L.push({ ty: $('#apTy', el).value, who, s: 'wait' }); draw(); }
      if (k === 'submit') { if (!L.some((x) => x.ty === 'ap')) { toast('결재자가 한 명 이상 필요합니다', true); return; } cur.st = 'run'; cur.hist.push([now(), '기안자', '상신']); draw(); toast('상신했습니다 · 차례인 결재자로 승인 · 반려를 시험할 수 있습니다'); }
      if (k === 'ok' || k === 'rej') {
        const x = next(cur), cm = ($('#apCm', el).value || '').trim();
        if (k === 'rej' && !cm) { $('#apCm', el).classList.add('err'); $('#apCm', el).focus(); toast('반려 의견을 입력하세요', true); return; }
        x.s = k; cur.hist.push([now(), x.who, `${k === 'ok' ? '승인' : '반려'}${cm ? ` · ${cm}` : ''}`]);
        if (k === 'rej') cur.st = 'rej'; else if (!next(cur)) cur.st = 'done';
        draw(); toast(k === 'rej' ? '반려했습니다' : cur.st === 'done' ? '최종 승인 · 결재 완료' : `${x.who} 승인 · 다음: ${next(cur).who}`);
      }
    });
    el.addEventListener('change', (e) => { const t = e.target.closest('[data-ty]'); if (t) { cur.line[+t.dataset.ty].ty = t.value; draw(); } });
    draw();
  }

  
  function sDrill(el) {
    const REG = { 수도권: { 강남점: [412, 388], 판교점: [356, 301], 일산점: [198, 214], 인천점: [240, 226] }, 충청권: { 대전점: [176, 160], 청주점: [121, 133] }, 영남권: { 부산점: [288, 270], 대구점: [205, 219], 울산점: [98, 104] }, 호남권: { 광주점: [154, 140], 전주점: [87, 92] } };
    const s = { path: [], table: false };
    const tx = (br) => { let x = br.length * 7; return Array.from({ length: 12 }, () => { x = (x * 9301 + 49297) % 233280; return { no: `S-${12000 + (x % 900)}`, d: `12/${String(1 + (x % 8)).padStart(2, '0')}`, c: ['가전', '생활', '소모품'][x % 3], cu: ['(주)한빛상사', '대명유통', '가람테크', '서진물산'][x % 4], amt: 80 + (x % 420) * 10 }; }).sort((a, b) => (a.d < b.d ? -1 : 1)); };
    function data() {
      if (!s.path.length) return Object.entries(REG).map(([r, bs]) => [r, Object.values(bs).reduce((a, b) => a + b[0], 0), Object.values(bs).reduce((a, b) => a + b[1], 0)]);
      if (s.path.length === 1) return Object.entries(REG[s.path[0]]).map(([b, [v, p]]) => [b, v, p]);
      return null;
    }
    function draw() {
      const rows = data(), lv = ['지역', '지점', '거래'][s.path.length];
      const tot = rows ? rows.reduce((a, r) => a + r[1], 0) : REG[s.path[0]][s.path[1]][0], prev = rows ? rows.reduce((a, r) => a + r[2], 0) : REG[s.path[0]][s.path[1]][1];
      const ch = ((tot - prev) / prev * 100).toFixed(1), mx = rows ? Math.max(...rows.map((r) => r[1])) : 0;
      const crumb = [['전체', 0], ...s.path.map((p, i) => [p, i + 1])];
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="xls">${I('download')}엑셀다운로드</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label>기준 월</label><select class="sel"><option>2026-12</option></select></div><div class="cf"><label>단위</label><select class="sel"><option>백만원</option></select></div></div></div>
        <div class="pn fill"><div class="pn-h"><nav class="crumb" aria-label="경로">${crumb.map(([n, d], i) => (i === crumb.length - 1 ? `<b>${esc(n)}</b>` : `<button type="button" data-up="${d}">${esc(n)}</button>${I('right')}`)).join('')}</nav>
            <div class="tools">${rows ? `<div class="seg" role="group" aria-label="보기"><button type="button" class="${s.table ? '' : 'on'}" data-a="chart">막대</button><button type="button" class="${s.table ? 'on' : ''}" data-a="table">표</button></div>` : ''}</div></div>
          <div class="sumbar"><div><span>매출</span><b>${n0(tot)}</b><small>${crumb.map((c) => c[0]).join(' › ')}</small></div><div><span>전월 대비</span><b class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch}%</b><small>전월 ${n0(prev)}</small></div><div><span>${rows ? `${lv} 수` : '거래 건수'}</span><b>${rows ? rows.length : 12}</b><small>${rows ? `막대를 누르면 ${lv} 상세로 내려갑니다` : '마지막 단계'}</small></div></div>
          ${rows ? (s.table ? `<div class="gd-wrap"><table class="gd"><thead><tr><th>${lv}</th><th class="num">매출</th><th class="num">전월</th><th class="num">증감</th></tr></thead><tbody>${rows.map(([n, v, p]) => `<tr data-dn="${esc(n)}"><td class="strong">${esc(n)}</td><td class="num">${n0(v)}</td><td class="num">${n0(p)}</td><td class="num">${((v - p) / p * 100).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>`
            : `<ul class="hb box" aria-label="${lv}별 매출">${rows.sort((a, b) => b[1] - a[1]).map(([n, v, p]) => `<li><button type="button" data-dn="${esc(n)}" title="${esc(n)} · ${n0(v)} · 전월 ${n0(p)}"><span class="nm">${esc(n)}</span><span class="tr"><i style="width:${v / mx * 100}%"></i></span><span class="v">${n0(v)}</span><span class="dl ${v >= p ? 'up' : 'dn'}">${v >= p ? '+' : ''}${((v - p) / p * 100).toFixed(1)}%</span></button></li>`).join('')}</ul>`)
            : `<div class="gd-wrap"><table class="gd"><thead><tr><th>전표번호</th><th>일자</th><th>거래처</th><th>품목군</th><th class="num">금액(만원)</th></tr></thead><tbody>${tx(s.path[1]).map((t) => `<tr><td class="code">${t.no}</td><td>${t.d}</td><td>${t.cu}</td><td>${t.c}</td><td class="num">${n0(t.amt)}</td></tr>`).join('')}</tbody></table></div>`}
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const dn = e.target.closest('[data-dn]'); if (dn && s.path.length < 2) { s.path.push(dn.dataset.dn); draw(); return; }
      const up = e.target.closest('[data-up]'); if (up) { s.path = s.path.slice(0, +up.dataset.up); draw(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'table') { s.table = true; draw(); } if (a.dataset.a === 'chart') { s.table = false; draw(); }
      if (a.dataset.a === 'xls') toast('현재 단계 목록을 내려받습니다 (가상)');
    });
    draw();
  }

  
  function sRecon(el) {
    const L = [['JV-8801', '12/01', '(주)한빛상사', 1320000], ['JV-8802', '12/01', '대명유통', 480000], ['JV-8803', '12/02', '(주)온누리', 2750000], ['JV-8804', '12/03', '서진물산', 910000], ['JV-8805', '12/03', '서진물산', 390000], ['JV-8806', '12/04', '가람테크', 1500000], ['JV-8807', '12/05', '대명유통', 625000]]
      .map(([id, d, c, a]) => ({ id, d, c, a, m: null }));
    const R = [['B-01', '12/01', '한빛상사', 1320000], ['B-02', '12/02', '대명유통(주)', 480000], ['B-03', '12/02', '온누리', 2750000], ['B-04', '12/03', '서진물산', 1300000], ['B-05', '12/05', '가람테크', 1500000], ['B-06', '12/06', '미확인 입금', 120000], ['B-07', '12/05', '대명유통', 625000]]
      .map(([id, d, c, a]) => ({ id, d, c, a, m: null }));
    const s = { sl: new Set(), sr: new Set(), only: false, seq: 0 };
    const sum = (a) => a.reduce((x, y) => x + y.a, 0), day = (d) => +d.split('/')[1];
    const nm = (x) => x.replace(/\(주\)|㈜|\s/g, '');
    function auto() {
      let n = 0; L.filter((l) => !l.m).forEach((l) => { const r = R.find((x) => !x.m && x.a === l.a && Math.abs(day(x.d) - day(l.d)) <= 2 && (nm(x.c).includes(nm(l.c)) || nm(l.c).includes(nm(x.c)))); if (r) { const k = `M${++s.seq}`; l.m = k; r.m = k; n++; } });
      draw(); toast(`자동 맞춤 ${n}쌍`);
    }
    function draw() {
      const sl = L.filter((x) => s.sl.has(x.id)), sr = R.filter((x) => s.sr.has(x.id)), dif = sum(sl) - sum(sr);
      const uL = L.filter((x) => !x.m), uR = R.filter((x) => !x.m), pairs = new Set(L.filter((x) => x.m).map((x) => x.m)).size;
      const tb = (rows, side, set) => `<div class="gd-wrap"><table class="gd"><thead><tr><th class="ctr" style="width:40px"></th><th>${side === 'l' ? '전표' : '거래'}</th><th>일자</th><th>${side === 'l' ? '거래처' : '적요'}</th><th class="num">금액</th><th>상태</th></tr></thead><tbody>
        ${rows.filter((x) => !s.only || !x.m).map((x) => `<tr data-${side}="${x.id}" class="${set.has(x.id) ? 'on' : ''}${x.m ? ' mt' : ''}"><td class="ctr"><input type="checkbox" class="chk" data-${side}="${x.id}"${set.has(x.id) ? ' checked' : ''}${x.m ? ' disabled' : ''} aria-label="${x.id} 선택"></td><td class="code">${x.id}</td><td>${x.d}</td><td>${esc(x.c)}</td><td class="num">${n0(x.a)}</td>
          <td class="keep">${x.m ? `<span class="tag ok">일치 ${x.m}</span> <button type="button" class="btn btn-q btn-s" data-un="${x.m}">풀기</button>` : '<span class="tag warn">미일치</span>'}</td></tr>`).join('')}</tbody></table></div>`;
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="auto">${I('sync')}자동 맞춤</button><button type="button" class="btn" data-a="save">${I('save')}확정</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label>대사 기간</label><div class="rng"><input class="in" value="2026-12-01" aria-label="시작일"><span class="tl">~</span><input class="in" value="2026-12-07" aria-label="종료일"></div></div><div class="cf"><label>계좌</label><select class="sel"><option>운영 계좌 (가상)</option></select></div></div></div>
        <div class="sumbar"><div><span>장부 미일치</span><b>${uL.length}건</b><small>${n0(sum(uL))}원</small></div><div><span>입금 미일치</span><b>${uR.length}건</b><small>${n0(sum(uR))}원</small></div>
          <div><span>미일치 차액</span><b class="${sum(uL) - sum(uR) ? 'dn' : ''}">${n0(sum(uL) - sum(uR))}</b><small>장부 − 입금</small></div><div><span>일치</span><b id="rcPairs">${pairs}쌍</b><small>${s.seq ? '자동 · 수동 포함' : '자동 맞춤 전'}</small></div></div>
        <div class="lab-row tb"><b>수동 짝 지정</b><span class="lab-hint">장부 ${sl.length}건 ${n0(sum(sl))} · 입금 ${sr.length}건 ${n0(sum(sr))} · 차액 <b class="${dif ? 'dn' : ''}">${n0(dif)}</b></span><span class="sp"></span>
          <label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.only}" data-a="only" aria-label="미일치만 보기"></button>미일치만</label>
          <button type="button" class="btn btn-p" data-a="pair"${sl.length && sr.length && !dif ? '' : ' disabled'}>짝 지정</button></div>
        <div class="cols2 fill"><div class="pn"><div class="pn-h"><h3>내부 장부</h3><span class="cnt">Total <b>${L.length}</b></span></div>${tb(L, 'l', s.sl)}</div>
          <div class="pn"><div class="pn-h"><h3>은행 입금 내역</h3><span class="cnt">Total <b>${R.length}</b></span></div>${tb(R, 'r', s.sr)}</div></div>`;
    }
    const tog = (set, id) => { set.has(id) ? set.delete(id) : set.add(id); };
    el.addEventListener('click', (e) => {
      const un = e.target.closest('[data-un]'); if (un) { const k = un.dataset.un; [...L, ...R].forEach((x) => { if (x.m === k) x.m = null; }); draw(); toast(`${k} 짝을 풀었습니다`); return; }
      const a = e.target.closest('[data-a]');
      if (a) { const k = a.dataset.a;
        if (k === 'auto') auto(); if (k === 'only') { s.only = !s.only; draw(); }
        if (k === 'pair') { const m = `M${++s.seq}`; L.forEach((x) => { if (s.sl.has(x.id)) x.m = m; }); R.forEach((x) => { if (s.sr.has(x.id)) x.m = m; }); s.sl.clear(); s.sr.clear(); draw(); toast(`${m} 짝을 지정했습니다`); }
        if (k === 'save') toast(L.some((x) => !x.m) ? '미일치가 남아 있어 부분 확정합니다 (가상)' : '대사를 확정했습니다 (가상)', L.some((x) => !x.m));
        return; }
      if (e.target.closest('input')) return;
      const l = e.target.closest('tr[data-l]'), r = e.target.closest('tr[data-r]');
      if (l && !L.find((x) => x.id === l.dataset.l).m) { tog(s.sl, l.dataset.l); draw(); } if (r && !R.find((x) => x.id === r.dataset.r).m) { tog(s.sr, r.dataset.r); draw(); }
    });
    el.addEventListener('change', (e) => { const t = e.target; if (t.dataset.l) tog(s.sl, t.dataset.l); if (t.dataset.r) tog(s.sr, t.dataset.r); if (t.dataset.l || t.dataset.r) draw(); });
    draw();
  }

  
  function sQuery(el) {
    const FD = { dp: ['부서', 'e', ['영업', '생산', '연구', '품질', '경영지원']], rg: ['지역', 'e', ['서울', '경기', '대전', '부산']], gr: ['직급', 'e', ['사원', '대리', '과장', '차장', '부장']], sal: ['연봉(만원)', 'n'], yr: ['입사 연도', 'n'], nm: ['성명', 't'] };
    const OPS = { e: [['eq', '='], ['ne', '≠']], n: [['ge', '≥'], ['le', '≤'], ['bt', '사이']], t: [['has', '포함'], ['eq', '=']] };
    const NM = ['가온', '나래', '다솜', '라온', '마루', '바다', '사랑', '아름', '자람', '하늘', '한결', '보람', '새봄', '이슬'], SN = ['김', '이', '박', '최', '정', '한', '오', '유', '서'];
    let x = 7; const rnd = (n) => { x = (x * 9301 + 49297) % 233280; return x % n; };
    const DATA = Array.from({ length: 48 }, (_, i) => ({ nm: SN[rnd(9)] + NM[rnd(14)], dp: FD.dp[2][rnd(5)], rg: FD.rg[2][rnd(4)], gr: FD.gr[2][rnd(5)], sal: 3200 + rnd(40) * 100, yr: 2012 + rnd(14), id: `E${String(2101 + i)}` }));
    let id = 0; const cond = (f = 'dp', op, v) => ({ id: ++id, f, op: op || OPS[FD[f][1]][0][0], v: v ?? (FD[f][2] ? FD[f][2][0] : ''), v2: '' });
    const grp0 = (j, items) => ({ id: ++id, g: true, j, items });
    let q = grp0('and', [cond('dp', 'eq', '영업'), grp0('or', [cond('rg', 'eq', '서울'), cond('sal', 'ge', '5000')])]);
    const saved = [];
    const test = (c, r) => { const v = r[c.f], t = FD[c.f][1]; if (t === 'n') { const a = +c.v, b = +c.v2; if (c.op === 'ge') return v >= a; if (c.op === 'le') return v <= a; return v >= a && v <= (b || a); } if (c.op === 'has') return String(v).includes(c.v); if (c.op === 'ne') return v !== c.v; return String(v) === String(c.v); };
    const run = (g, r) => (g.items.length ? (g.j === 'and' ? g.items.every((i) => (i.g ? run(i, r) : test(i, r))) : g.items.some((i) => (i.g ? run(i, r) : test(i, r)))) : true);
    const ex = (g, top) => { const s = g.items.map((i) => (i.g ? ex(i) : `${FD[i.f][0]} ${OPS[FD[i.f][1]].find((o) => o[0] === i.op)[1]} ${i.op === 'bt' ? `${esc(i.v)}~${esc(i.v2)}` : FD[i.f][1] === 'n' ? esc(i.v) : `'${esc(i.v)}'`}`)).join(` <span class="op">${g.j.toUpperCase()}</span> `); return top ? s || '(조건 없음)' : `(${s})`; };
    const find = (g, k) => { if (g.id === k) return [g, null]; for (const i of g.items) { if (i.id === k) return [i, g]; if (i.g) { const f = find(i, k); if (f) return f; } } return null; };
    function gHtml(g, lv) {
      return `<div class="qb" data-g="${g.id}"><div class="qb-h"><div class="seg" role="group" aria-label="결합 방식"><button type="button" class="${g.j === 'and' ? 'on' : ''}" data-j="and">AND</button><button type="button" class="${g.j === 'or' ? 'on' : ''}" data-j="or">OR</button></div>
        <span class="lab-hint">${g.j === 'and' ? '모두 만족' : '하나라도 만족'}</span><span style="flex:1"></span><button type="button" class="btn btn-q btn-s" data-add="c">${I('add')}조건</button>${lv === 0 ? `<button type="button" class="btn btn-q btn-s" data-add="g">${I('add')}그룹</button>` : `<button type="button" class="ib mini" data-del="${g.id}" aria-label="그룹 삭제">${I('close')}</button>`}</div>
        ${g.items.map((i) => (i.g ? gHtml(i, lv + 1) : `<div class="qr" data-c="${i.id}"><select class="sel" data-k="f" aria-label="항목">${Object.entries(FD).map(([k, [n]]) => `<option value="${k}"${k === i.f ? ' selected' : ''}>${n}</option>`).join('')}</select>
          <select class="sel" data-k="op" aria-label="연산자">${OPS[FD[i.f][1]].map(([k, n]) => `<option value="${k}"${k === i.op ? ' selected' : ''}>${n}</option>`).join('')}</select>
          ${FD[i.f][2] ? `<select class="sel" data-k="v" aria-label="값">${FD[i.f][2].map((o) => `<option${o === i.v ? ' selected' : ''}>${o}</option>`).join('')}</select>` : i.op === 'bt' ? `<span class="two"><input class="in" data-k="v" value="${esc(i.v)}" aria-label="시작 값"><span class="lab-hint">~</span><input class="in" data-k="v2" value="${esc(i.v2)}" aria-label="끝 값"></span>` : `<input class="in" data-k="v" value="${esc(i.v)}" aria-label="값">`}
          <button type="button" class="ib mini" data-del="${i.id}" aria-label="조건 삭제">${I('close')}</button></div>`)).join('')}</div>`;
    }
    function draw(kp) {
      const res = DATA.filter((r) => run(q, r));
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="reset">${I('reset')}초기화</button><button type="button" class="btn" data-a="save">${I('star')}조건 저장</button></div></div>
        <div class="cols-q"><div class="pn"><div class="pn-h"><h3>조건</h3><span class="cnt">결과 <b id="qN">${res.length}</b> / ${DATA.length}명</span></div><div class="qwrap">${gHtml(q, 0)}<div class="expr" aria-label="조건식">${ex(q, true)}</div></div></div>
          <div class="pn"><div class="pn-h"><h3>저장한 조건</h3><span class="cnt">${saved.length}건</span></div><ul class="ver box">${saved.length ? saved.map((x, i) => `<li><button type="button" data-ld="${i}">${I('star')}<b>${esc(x.n)}</b></button></li>`).join('') : '<li class="none">"조건 저장"으로 지금 조건을 남깁니다 (이 화면 안에서만 유지)</li>'}</ul></div></div>
        <div class="pn fill"><div class="pn-h"><h3>결과</h3><span class="cnt">Total <b>${res.length}</b></span></div><div class="gd-wrap"><table class="gd"><thead><tr><th>사번</th><th>성명</th><th>부서</th><th>지역</th><th>직급</th><th class="num">연봉(만원)</th><th class="num">입사</th></tr></thead>
          <tbody>${res.length ? res.map((r) => `<tr><td class="code">${r.id}</td><td class="strong">${r.nm}</td><td>${r.dp}</td><td>${r.rg}</td><td>${r.gr}</td><td class="num">${n0(r.sal)}</td><td class="num">${r.yr}</td></tr>`).join('') : '<tr class="empty"><td colspan="7">조건에 맞는 직원이 없습니다</td></tr>'}</tbody></table></div></div>`;
      if (kp) keep(el, kp);
    }
    el.addEventListener('click', (e) => {
      const j = e.target.closest('[data-j]'); if (j) { find(q, +j.closest('[data-g]').dataset.g)[0].j = j.dataset.j; draw(); return; }
      const ad = e.target.closest('[data-add]'); if (ad) { const g = find(q, +ad.closest('[data-g]').dataset.g)[0]; g.items.push(ad.dataset.add === 'g' ? grp0('or', [cond('rg', 'eq', '경기')]) : cond('gr', 'eq', '과장')); draw(); return; }
      const dl = e.target.closest('[data-del]'); if (dl) { const [it, par] = find(q, +dl.dataset.del); if (par) par.items.splice(par.items.indexOf(it), 1); draw(); return; }
      const ld = e.target.closest('[data-ld]'); if (ld) { q = JSON.parse(saved[+ld.dataset.ld].q); draw(); toast(`'${saved[+ld.dataset.ld].n}' 조건을 불러왔습니다`); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'reset') { q = grp0('and', []); draw(); }
      if (a.dataset.a === 'save') { const n = `조건 ${saved.length + 1} · ${DATA.filter((r) => run(q, r)).length}명`; saved.push({ n, q: JSON.stringify(q) }); draw(); toast(`'${n}' 을(를) 저장했습니다`); }
    });
    const upd = (e, live) => {
      const t = e.target, c = t.closest('[data-c]'); if (!c || !t.dataset.k) return; const it = find(q, +c.dataset.c)[0], k = t.dataset.k;
      if (k === 'f') { Object.assign(it, cond(t.value), { id: it.id }); } else if (k === 'op') { it.op = t.value; } else it[k] = t.value;
      draw(live ? `[data-c="${it.id}"] [data-k="${k}"]` : null);
    };
    el.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') upd(e); });
    el.addEventListener('input', (e) => { if (e.target.tagName === 'INPUT') upd(e, true); });
    draw();
  }

  
  const TREE = { id: 'all', n: '전체 품목', c: [
    { id: 'raw', n: '원자재', c: [{ id: 'metal', n: '금속' }, { id: 'resin', n: '수지 · 고무' }] },
    { id: 'sub', n: '부자재', c: [{ id: 'pack', n: '포장재' }, { id: 'cons', n: '소모품' }] },
    { id: 'fin', n: '완제품', c: [{ id: 'home', n: '가전' }, { id: 'life', n: '생활용품' }] }] };
  const NODE = {}; (function walk(n, p) { NODE[n.id] = Object.assign(n, { p }); (n.c || []).forEach((x) => walk(x, n)); })(TREE, null);
  const ITEMS = [['metal', '알루미늄 판재 1.2T', 'kg', 4200], ['metal', '스테인리스 봉 12mm', 'EA', 860], ['metal', '동 파이프 15A', 'M', 1320], ['metal', '아연도 강판 0.8T', 'kg', 9150],
    ['resin', 'ABS 수지 펠릿', 'kg', 2400], ['resin', 'PP 수지 펠릿', 'kg', 3100], ['resin', 'EPDM 패킹 60A', 'EA', 15000],
    ['pack', '골판지 박스 450', 'EA', 7200], ['pack', '에어캡 롤 1M', 'ROL', 85], ['pack', 'PE 비닐 400×600', 'EA', 21000], ['pack', '완충 스티로폼 세트', 'SET', 1900],
    ['cons', '절삭유 20L', 'CAN', 44], ['cons', '면장갑 10켤레', 'PK', 380], ['cons', '드릴 비트 6mm', 'EA', 260],
    ['home', '소형 제습기 DH-10', 'EA', 340], ['home', '전기 주전자 KT-17', 'EA', 1220], ['home', '미니 선풍기 FN-05', 'EA', 2600],
    ['life', '수납 박스 L', 'EA', 1480], ['life', '접이식 의자', 'EA', 610], ['life', '스테인리스 텀블러', 'EA', 3300]]
    .map(([c, n, u, q], i) => ({ id: `IT-${String(1001 + i)}`, c, c0: c, n, u, q }));
  function under(id) { const out = []; (function w(n) { out.push(n.id); (n.c || []).forEach(w); })(NODE[id]); return out; }
  const pathOf = (id) => { const p = []; for (let n = NODE[id]; n; n = n.p) p.unshift(n.n); return p; };
  function sTree(el) {
    const s = { cur: 'all', open: new Set(['all', 'raw', 'sub', 'fin']), q: '', chk: new Set() };
    const cnt = (id) => { const u = under(id); return ITEMS.filter((x) => u.includes(x.c)).length; };
    function tree(n, lv) {
      const kids = n.c || [], op = s.open.has(n.id);
      return `<button type="button" class="tr-n${s.cur === n.id ? ' on' : ''}" data-node="${n.id}" style="padding-left:${6 + lv * 16}px"${kids.length ? ` aria-expanded="${op}"` : ''}>
        <span class="tw${op ? '' : ' cl'}"${kids.length ? ` data-tw="${n.id}"` : ''}>${kids.length ? I('down') : ''}</span><span class="nm">${esc(n.n)}</span><span class="n">${cnt(n.id)}</span></button>${kids.length && op ? kids.map((k) => tree(k, lv + 1)).join('') : ''}`;
    }
    const leaves = Object.values(NODE).filter((n) => !n.c);
    function draw(kp) {
      const u = under(s.cur), rows = ITEMS.filter((x) => u.includes(x.c) && (!s.q || x.n.includes(s.q) || x.id.includes(s.q.toUpperCase())));
      const moved = ITEMS.filter((x) => x.c !== x.c0).length;
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="undo"${moved ? '' : ' disabled'}>${I('reset')}되돌리기</button><button type="button" class="btn" data-a="save"${moved ? '' : ' disabled'}>${I('save')}저장${moved ? ` (${moved})` : ''}</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label for="trq">품목</label><input id="trq" class="in" placeholder="품목명 · 코드 (선택한 분류 안)" value="${esc(s.q)}"></div></div></div>
        <div class="cols-l fill">
          <div class="pn"><div class="pn-h"><h3>분류</h3></div><div class="tr-l box" id="trL">${tree(TREE, 0)}</div></div>
          <div class="pn"><div class="pn-h"><h3>품목</h3><span class="cnt">Total <b id="trN">${rows.length}</b></span>
            <div class="tools"><span class="path">${pathOf(s.cur).map((p, i, a) => (i === a.length - 1 ? `<b>${esc(p)}</b>` : `${esc(p)} ${I('right')}`)).join('')}</span></div></div>
            <div class="lab-row tb"><span class="lab-hint">선택 <b>${s.chk.size}</b>건 · 행을 왼쪽 분류로 끌어 옮길 수 있습니다</span><span class="sp"></span>
              <select id="trTo" class="sel" style="width:170px" aria-label="옮길 분류"><option value="">옮길 분류 선택</option>${leaves.map((n) => `<option value="${n.id}">${esc(pathOf(n.id).slice(1).join(' / '))}</option>`).join('')}</select>
              <button type="button" class="btn" data-a="move"${s.chk.size ? '' : ' disabled'}>옮기기</button></div>
            <div class="gd-wrap"><table class="gd"><thead><tr><th class="ctr" style="width:44px"><input type="checkbox" class="chk" data-a="all" aria-label="전체 선택"${rows.length && rows.every((r) => s.chk.has(r.id)) ? ' checked' : ''}></th><th>품목코드</th><th>품목명</th><th>분류</th><th>단위</th><th class="num">재고</th></tr></thead>
            <tbody>${rows.length ? rows.map((r) => `<tr draggable="true" data-id="${r.id}" class="${s.chk.has(r.id) ? 'on' : ''}"><td class="ctr"><input type="checkbox" class="chk" data-id="${r.id}" aria-label="${esc(r.n)} 선택"${s.chk.has(r.id) ? ' checked' : ''}></td><td class="code">${r.id}</td><td class="strong">${esc(r.n)}</td>
              <td>${esc(pathOf(r.c).slice(1).join(' / '))}${r.c !== r.c0 ? ' <span class="tag warn">변경</span>' : ''}</td><td>${r.u}</td><td class="num">${n0(r.q)}</td></tr>`).join('') : '<tr class="empty"><td colspan="6">조건에 맞는 품목이 없습니다</td></tr>'}</tbody></table></div></div></div>`;
      if (kp) keep(el, kp);
    }
    function move(ids, to) {
      if (!to || !NODE[to] || NODE[to].c) { toast('하위 분류를 고르세요', true); return; }
      let n = 0; ids.forEach((id) => { const it = ITEMS.find((x) => x.id === id); if (it && it.c !== to) { it.c = to; n++; } });
      s.chk.clear(); draw(); toast(`${n}건을 '${NODE[to].n}'(으)로 옮겼습니다 · 저장 전`);
    }
    el.addEventListener('click', (e) => {
      const tw = e.target.closest('[data-tw]'); if (tw) { const id = tw.dataset.tw; s.open.has(id) ? s.open.delete(id) : s.open.add(id); draw(); return; }
      const nd = e.target.closest('[data-node]'); if (nd) { s.cur = nd.dataset.node; s.chk.clear(); draw(); return; }
      const a = e.target.closest('[data-a]'); const act = a && a.dataset.a;
      if (act === 'move') move([...s.chk], $('#trTo', el).value);
      if (act === 'undo') { ITEMS.forEach((x) => { x.c = x.c0; }); draw(); toast('분류 변경을 모두 되돌렸습니다'); }
      if (act === 'save') { ITEMS.forEach((x) => { x.c0 = x.c; }); draw(); toast('분류 변경을 저장했습니다 (가상)'); }
      const tr = e.target.closest('tbody tr[data-id]'); if (tr && !e.target.closest('input')) { const id = tr.dataset.id; s.chk.has(id) ? s.chk.delete(id) : s.chk.add(id); draw(); }
    });
    el.addEventListener('change', (e) => {
      const c = e.target; if (!c.classList.contains('chk')) return;
      if (c.dataset.a === 'all') { const u = under(s.cur); ITEMS.filter((x) => u.includes(x.c)).forEach((x) => (c.checked ? s.chk.add(x.id) : s.chk.delete(x.id))); } else c.checked ? s.chk.add(c.dataset.id) : s.chk.delete(c.dataset.id);
      draw();
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'trq') { s.q = e.target.value.trim(); draw('#trq'); } });
    el.addEventListener('dragstart', (e) => { const tr = e.target.closest('tr[data-id]'); if (!tr) return; const ids = s.chk.has(tr.dataset.id) ? [...s.chk] : [tr.dataset.id]; e.dataTransfer.setData('text/plain', ids.join(',')); e.dataTransfer.effectAllowed = 'move'; });
    el.addEventListener('dragover', (e) => { const n = e.target.closest('[data-node]'); $$('.tr-n.dz', el).forEach((x) => x !== n && x.classList.remove('dz')); if (n && !NODE[n.dataset.node].c) { e.preventDefault(); n.classList.add('dz'); } });
    el.addEventListener('drop', (e) => { const n = e.target.closest('[data-node]'); if (!n) return; e.preventDefault(); move(e.dataTransfer.getData('text/plain').split(',').filter(Boolean), n.dataset.node); });
    draw();
  }

  
  function sMatrix(el) {
    const M = ['1월', '2월', '3월', '4월', '5월', '6월'];
    const G = [['가전', [['냉장고 RF-500', [120, 135, 150, 160, 175, 190]], ['세탁기 WM-21', [90, 95, 110, 105, 120, 130]], ['에어컨 AC-18', [40, 60, 140, 260, 380, 420]]]],
      ['생활', [['무선 청소기 VC-9', [210, 190, 200, 220, 230, 240]], ['공기청정기 AP-3', [300, 320, 280, 240, 200, 180]], ['가습기 HM-2', [260, 220, 150, 80, 40, 30]]]]];
    const rows = G.flatMap(([g, its]) => its.map(([n, v]) => ({ g, n, v: v.slice(), o: v.slice() })));
    let cur = null;
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    function draw() {
      const chg = rows.reduce((t, r) => t + r.v.filter((x, i) => x !== r.o[i]).length, 0);
      const colTot = M.map((_, i) => sum(rows.map((r) => r.v[i])));
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="undo"${chg ? '' : ' disabled'}>${I('reset')}변경 취소</button><button type="button" class="btn" data-a="save"${chg ? '' : ' disabled'}>${I('save')}저장</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label>계획 연도</label><select class="sel"><option>2027</option></select></div><div class="cf"><label>단위</label><select class="sel"><option>수량 (대)</option></select></div><div class="cf"><label>품목군</label><select class="sel"><option>전체</option></select></div></div></div>
        <div class="pn fill"><div class="pn-h"><h3>품목 × 월</h3><span class="cnt">변경 셀 <b id="mxChg">${chg}</b></span>
          <div class="tools"><span class="lab-hint" id="mxHint">${cur ? `선택: ${esc(rows[cur[0]].n)} · ${M[cur[1]]}` : '셀을 고르면 오른쪽 채우기를 쓸 수 있습니다'}</span><button type="button" class="btn" data-a="fill"${cur && cur[1] < M.length - 1 ? '' : ' disabled'}>${I('right')}오른쪽 채우기</button></div></div>
        <div class="gd-wrap"><table class="gd mx"><thead><tr><th style="width:84px">품목군</th><th>품목</th>${M.map((m) => `<th class="num" style="width:96px">${m}</th>`).join('')}<th class="num" style="width:104px">합계</th></tr></thead><tbody>
        ${G.map(([g]) => { const rs = rows.map((r, i) => [r, i]).filter(([r]) => r.g === g);
          return rs.map(([r, i]) => `<tr><td>${esc(g)}</td><td class="strong">${esc(r.n)}</td>${r.v.map((x, j) => `<td class="num${x !== r.o[j] ? ' chg' : ''}${cur && cur[0] === i && cur[1] === j ? ' cur' : ''}"><input class="in cell-in" inputmode="numeric" data-r="${i}" data-c="${j}" value="${x}" aria-label="${esc(r.n)} ${M[j]}"${x !== r.o[j] ? ` title="원래 ${r.o[j]}"` : ''}></td>`).join('')}<td class="tot">${n0(sum(r.v))}</td></tr>`).join('')
            + `<tr class="grp"><td colspan="2">${esc(g)} 소계</td>${M.map((_, j) => `<td class="tot">${n0(sum(rs.map(([r]) => r.v[j])))}</td>`).join('')}<td class="tot">${n0(sum(rs.map(([r]) => sum(r.v))))}</td></tr>`; }).join('')}
        </tbody><tfoot><tr><td colspan="2">전체 합계</td>${colTot.map((x) => `<td class="num">${n0(x)}</td>`).join('')}<td class="num">${n0(sum(colTot))}</td></tr></tfoot></table></div></div>`;
    }
    const focus = (r, c) => { const i = $(`input[data-r="${r}"][data-c="${c}"]`, el); if (i) { i.focus(); i.select(); } };
    el.addEventListener('focusin', (e) => {
      const i = e.target.closest('input[data-r]'); if (!i) return; cur = [+i.dataset.r, +i.dataset.c];
      $$('td.cur', el).forEach((x) => x.classList.toggle('cur', false)); i.parentElement.classList.add('cur');
      $('#mxHint', el).textContent = `선택: ${rows[cur[0]].n} · ${M[cur[1]]}`; $('[data-a="fill"]', el).disabled = cur[1] >= M.length - 1;
    });
    el.addEventListener('change', (e) => { const i = e.target.closest('input[data-r]'); if (!i) return; const v = parseInt(String(i.value).replace(/[^\d]/g, ''), 10); rows[+i.dataset.r].v[+i.dataset.c] = Number.isFinite(v) ? v : 0; later(el, draw); });
    el.addEventListener('keydown', (e) => {
      const i = e.target.closest('input[data-r]'); if (!i) return; const r = +i.dataset.r, c = +i.dataset.c;
      if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) { e.preventDefault(); i.dispatchEvent(new Event('change', { bubbles: true })); focus(Math.max(0, Math.min(rows.length - 1, r + (e.key === 'ArrowUp' ? -1 : 1))), c); }
    });
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'fill' && cur) { const r = rows[cur[0]]; for (let j = cur[1] + 1; j < M.length; j++) r.v[j] = r.v[cur[1]]; draw(); toast(`${r.n}: ${M[cur[1]]} 값을 ${M.length - 1 - cur[1]}칸에 채웠습니다`); }
      if (a.dataset.a === 'undo') { rows.forEach((r) => { r.v = r.o.slice(); }); cur = null; draw(); toast('변경을 취소했습니다'); }
      if (a.dataset.a === 'save') { rows.forEach((r) => { r.o = r.v.slice(); }); draw(); toast('계획을 저장했습니다 (가상)'); }
    });
    draw();
  }

  
  function sBulk(el) {
    const DEPT = { D100: '경영지원', D200: '영업', D300: '생산', D400: '연구', D500: '품질' };
    const COL = [['id', '사번'], ['nm', '성명'], ['dp', '부서코드'], ['dt', '입사일'], ['sal', '연봉(만원)']];
    const SAMPLE = ['사번\t성명\t부서코드\t입사일\t연봉(만원)', '260101\t김가온\tD200\t2026-01-02\t4200', '260102\t이나래\tD300\t2026-01-02\t3900', '260103\t박다솜\tD900\t2026-01-05\t4100',
      '26014\t최라온\tD400\t2026-01-05\t4800', '260105\t\tD100\t2026-01-07\t3600', '260106\t정바다\tD500\t2026-13-01\t4000', '260107\t한사랑\tD200\t2026-02-01\t사천',
      '260102\t오세움\tD300\t2026-02-01\t3800', '260109\t유아름\tD400\t2026-02-03\t5100', '260110\t서하늘\tD500\t2026-02-03\t4300'].join('\n');
    const s = { rows: [], only: false, chk: new Set(), done: 0 };
    function check(r, all) {
      const e = {};
      if (!/^\d{6}$/.test(r.id)) e.id = '6자리 숫자'; else if (all.filter((x) => x.id === r.id).length > 1) e.id = '중복 사번';
      if (!r.nm.trim()) e.nm = '필수';
      if (!DEPT[r.dp]) e.dp = '없는 부서';
      const d = new Date(r.dt); if (!/^\d{4}-\d{2}-\d{2}$/.test(r.dt) || isNaN(d) || d.toISOString().slice(0, 10) !== r.dt) e.dt = '날짜 형식';
      if (!/^\d+$/.test(r.sal)) e.sal = '숫자만';
      return e;
    }
    function parse(txt) {
      const ls = txt.replace(/\r/g, '').split('\n').filter((l) => l.trim());
      if (ls.length && /사번/.test(ls[0])) ls.shift();
      const add = ls.map((l, i) => { const c = l.split('\t'); return { k: Date.now() + i, id: (c[0] || '').trim(), nm: (c[1] || '').trim(), dp: (c[2] || '').trim().toUpperCase(), dt: (c[3] || '').trim(), sal: (c[4] || '').trim() }; });
      s.rows = s.rows.concat(add); draw(); toast(`${add.length}행을 가져왔습니다 · 검증 결과를 확인하세요`);
    }
    function draw() {
      s.rows.forEach((r) => { r.e = check(r, s.rows); });
      const bad = s.rows.filter((r) => Object.keys(r.e).length), ok = s.rows.length - bad.length, view = s.only ? bad : s.rows;
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="clear"${s.rows.length ? '' : ' disabled'}>${I('delete')}비우기</button><button type="button" class="btn" data-a="commit"${ok ? '' : ' disabled'}>${I('save')}정상 ${ok}건 반영</button></div></div>
        <div class="pn"><div class="pn-h"><h3>붙여넣기</h3><span class="cnt">Excel 에서 사번 · 성명 · 부서코드 · 입사일 · 연봉 5개 열을 복사</span><div class="tools"><button type="button" class="btn" data-a="sample">예시 내용 넣기</button><button type="button" class="btn btn-p" data-a="parse">${I('upload')}가져오기</button></div></div>
          <textarea id="bkIn" class="ta paste" placeholder="여기에 붙여넣기 (Ctrl+V). 아래 검증 그리드를 선택한 상태에서 붙여넣어도 행이 추가됩니다."></textarea></div>
        <div class="pn fill" id="bkGrid" tabindex="0"><div class="pn-h"><h3>검증</h3><span class="cnt">Total <b>${s.rows.length}</b></span>
          <span class="tag ok cnt-chip" id="bkOk">정상 ${ok}</span><span class="tag bad cnt-chip" id="bkBad">오류 ${bad.length}</span>${s.done ? `<span class="tag" id="bkDone">반영 완료 ${s.done}</span>` : ''}
          <div class="tools"><label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.only}" data-a="only" aria-label="오류만 보기"></button>오류만 보기</label></div></div>
          <div class="lab-row tb"><span class="lab-hint">선택 <b>${s.chk.size}</b>행</span><span class="sp"></span>
            <select id="bkCol" class="sel" style="width:110px" aria-label="바꿀 열">${COL.slice(2).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><input id="bkVal" class="in" style="width:130px" placeholder="바꿀 값" aria-label="바꿀 값">
            <button type="button" class="btn" data-a="setcol"${s.chk.size ? '' : ' disabled'}>선택 행 일괄 변경</button><button type="button" class="btn" data-a="del"${s.chk.size ? '' : ' disabled'}>${I('delete')}행 삭제</button></div>
          <div class="gd-wrap"><table class="gd"><thead><tr><th class="ctr" style="width:44px"><input type="checkbox" class="chk" data-a="all" aria-label="전체 선택"></th><th class="rn">No</th>${COL.map(([, n]) => `<th>${n}</th>`).join('')}<th style="width:80px">상태</th></tr></thead>
          <tbody>${view.length ? view.map((r) => `<tr data-k="${r.k}" class="${s.chk.has(r.k) ? 'on' : ''}"><td class="ctr"><input type="checkbox" class="chk" data-k="${r.k}"${s.chk.has(r.k) ? ' checked' : ''} aria-label="행 선택"></td><td class="rn">${s.rows.indexOf(r) + 1}</td>
            ${COL.map(([k, n]) => `<td class="${r.e[k] ? 'e' : ''}"${r.e[k] ? ` data-m="${esc(r.e[k])}"` : ''}><input class="in cell-in" data-k="${r.k}" data-f="${k}" value="${esc(r[k])}" aria-label="${n}"${r.e[k] ? ` aria-invalid="true" title="${esc(r.e[k])}"` : ''}></td>`).join('')}
            <td>${Object.keys(r.e).length ? `<span class="tag bad">오류 ${Object.keys(r.e).length}</span>` : '<span class="tag ok">정상</span>'}</td></tr>`).join('')
            : `<tr class="empty"><td colspan="8">${s.rows.length ? '오류가 없습니다' : '붙여넣은 내용이 없습니다 · "예시 내용 넣기"로 시험해 보세요'}</td></tr>`}</tbody></table></div>
          <p class="lab-foot">부서코드 ${Object.entries(DEPT).map(([k, v]) => `${k} ${v}`).join(' · ')}</p></div>`;
    }
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'sample') $('#bkIn', el).value = SAMPLE;
      if (k === 'parse') { const v = $('#bkIn', el).value; if (v.trim()) parse(v); else toast('붙여넣은 내용이 없습니다', true); }
      if (k === 'only') { s.only = !s.only; draw(); }
      if (k === 'clear') { s.rows = []; s.chk.clear(); draw(); }
      if (k === 'del') { s.rows = s.rows.filter((r) => !s.chk.has(r.k)); s.chk.clear(); draw(); }
      if (k === 'setcol') { const f = $('#bkCol', el).value, v = $('#bkVal', el).value.trim(); s.rows.forEach((r) => { if (s.chk.has(r.k)) r[f] = f === 'dp' ? v.toUpperCase() : v; }); const n = s.chk.size; s.chk.clear(); draw(); toast(`${n}행의 값을 바꿨습니다`); }
      if (k === 'commit') { const ok = s.rows.filter((r) => !Object.keys(check(r, s.rows)).length); s.done += ok.length; s.rows = s.rows.filter((r) => !ok.includes(r)); s.chk.clear(); draw(); toast(`정상 ${ok.length}건을 반영했습니다 (가상) · 오류 ${s.rows.length}건은 남김`); }
    });
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.classList.contains('chk')) { if (t.dataset.a === 'all') { (s.only ? s.rows.filter((r) => Object.keys(r.e).length) : s.rows).forEach((r) => (t.checked ? s.chk.add(r.k) : s.chk.delete(r.k))); } else { const k = +t.dataset.k; t.checked ? s.chk.add(k) : s.chk.delete(k); } draw(); return; }
      if (t.dataset.f) { const r = s.rows.find((x) => x.k === +t.dataset.k); r[t.dataset.f] = t.dataset.f === 'dp' ? t.value.trim().toUpperCase() : t.value.trim(); later(el, draw); }
    });
    el.addEventListener('paste', (e) => { if (e.target.closest('#bkGrid') && !e.target.closest('input')) { e.preventDefault(); parse(e.clipboardData.getData('text')); } });
    draw();
  }

  
  function sSched(el) {
    const D = ['12/14 월', '12/15 화', '12/16 수', '12/17 목', '12/18 금', '12/19 토', '12/20 일'], WE = [5, 6];
    const R = [['p1', '프레스 1호', '성형'], ['p2', '프레스 2호', '성형'], ['ct', '도장 라인', '도장'], ['a1', '조립 A', '조립'], ['a2', '조립 B', '조립']];
    const J = [['J-301', '브래킷 성형', 'p1', 0, 2], ['J-302', '커버 성형', 'p1', 2, 2], ['J-303', '하우징 성형', 'p2', 0, 3], ['J-304', '분체 도장', 'ct', 1, 2], ['J-305', '본체 조립', 'a1', 2, 3],
      ['J-306', '패널 성형', null, 0, 2], ['J-307', '부품 도장', null, 0, 1], ['J-308', '최종 조립', null, 0, 2], ['J-309', '시제품 조립', 'a2', 0, 2]]
      .map(([id, n, r, d, l]) => ({ id, n, r, d, l }));
    let sel = null;
    const over = (a, b) => a.r && a.r === b.r && a.id !== b.id && a.d < b.d + b.l && b.d < a.d + a.l;
    function draw() {
      const bad = new Set(J.filter((a) => J.some((b) => over(a, b))).map((a) => a.id)), wait = J.filter((j) => !j.r);
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="unassign"${sel && J.find((j) => j.id === sel).r ? '' : ' disabled'}>${I('reset')}배정 해제</button><button type="button" class="btn" data-a="save">${I('save')}저장</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label>기간</label><div class="rng"><input class="in" value="2026-12-14" aria-label="시작일"><span class="tl">~</span><input class="in" value="2026-12-20" aria-label="종료일"></div></div><div class="cf"><label>공정</label><select class="sel"><option>전체</option></select></div></div></div>
        <div class="cols-l fill">
          <div class="pn"><div class="pn-h"><h3>미배정 작업</h3><span class="cnt">Total <b>${wait.length}</b></span></div>
            <div class="q-l box">${wait.length ? wait.map((j) => `<button type="button" class="q-i${sel === j.id ? ' on' : ''}" draggable="true" data-j="${j.id}"><span class="code">${j.id}</span><b>${esc(j.n)}</b><small>${j.l}일</small></button>`).join('') : '<p class="none">모두 배정했습니다</p>'}</div>
            <p class="lab-foot">${sel ? `<b>${sel}</b> 선택됨 → 놓을 칸을 누르세요 (Esc 취소)` : '작업을 끌어 칸에 놓거나, 작업을 누른 다음 칸을 누릅니다.'}</p></div>
          <div class="pn"><div class="pn-h"><h3>자원 × 날짜</h3>${bad.size ? `<span class="tag bad">겹침 ${bad.size}건</span>` : '<span class="tag ok">겹침 없음</span>'}</div>
            <div class="sch-wrap box"><div class="sch${sel ? ' picking' : ''}" role="grid" aria-label="배정 판"><div class="hd">자원</div>${D.map((d, i) => `<div class="hd${WE.includes(i) ? ' we' : ''}">${d}</div>`).join('')}
            ${R.map(([rid, rn, ty]) => { const js = J.filter((j) => j.r === rid).sort((a, b) => a.d - b.d), lanes = [];
              js.forEach((j) => { let Lx = lanes.findIndex((end) => end <= j.d); if (Lx < 0) { Lx = lanes.length; lanes.push(0); } lanes[Lx] = j.d + j.l; j.lane = Lx; });
              const used = new Set(js.flatMap((j) => Array.from({ length: j.l }, (_, k) => j.d + k).filter((x) => x < 5))).size, ut = Math.round(used / 5 * 100);
              return `<div class="rs"><b>${esc(rn)}</b><small>${ty} · 가동 ${ut}%</small><div class="ut"><i style="width:${ut}%"></i></div></div>
                <div class="lane" data-r="${rid}" style="min-height:${Math.max(1, lanes.length) * 32 + 14}px">${D.map((_, i) => `<div class="cell${WE.includes(i) ? ' we' : ''}${sel ? ' pick' : ''}" data-r="${rid}" data-d="${i}" role="gridcell" aria-label="${esc(rn)} ${D[i]}"></div>`).join('')}
                ${js.map((j) => `<button type="button" class="bar${bad.has(j.id) ? ' bad' : ''}${sel === j.id ? ' on' : ''}" draggable="true" data-j="${j.id}" style="left:calc(${j.d / 7 * 100}% + 3px);width:calc(${Math.min(j.l, 7 - j.d) / 7 * 100}% - 6px);top:${7 + j.lane * 32}px" title="${j.id} ${esc(j.n)} · ${D[j.d]}부터 ${j.l}일${bad.has(j.id) ? ' · 겹침' : ''}">${bad.has(j.id) ? I('warning') : ''}${esc(j.n)}</button>`).join('')}</div>`; }).join('')}
            </div></div></div></div>`;
    }
    function place(id, r, d) { const j = J.find((x) => x.id === id); if (!j) return; j.r = r; j.d = Math.min(+d, 6); sel = null; draw(); const c = J.filter((b) => over(j, b)); toast(c.length ? `${j.id} 배정 · ${c.map((x) => x.id).join(', ')} 와(과) 겹칩니다` : `${j.id} 를 ${R.find((x) => x[0] === r)[1]} ${D[j.d]}에 배정했습니다`, c.length > 0); }
    el.addEventListener('click', (e) => {
      const j = e.target.closest('[data-j]'); if (j) { sel = sel === j.dataset.j ? null : j.dataset.j; draw(); return; }
      const c = e.target.closest('.cell'); if (c && sel) { place(sel, c.dataset.r, c.dataset.d); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'unassign' && sel) { const x = J.find((q) => q.id === sel); x.r = null; sel = null; draw(); toast(`${x.id} 를 미배정으로 돌렸습니다`); }
      if (a.dataset.a === 'save') { const b = J.some((a1) => J.some((b1) => over(a1, b1))); toast(b ? '겹침이 있어 저장할 수 없습니다' : '배정을 저장했습니다 (가상)', b); }
    });
    el.addEventListener('dragstart', (e) => { const j = e.target.closest('[data-j]'); if (j) { e.dataTransfer.setData('text/plain', j.dataset.j); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => $('.sch', el).classList.add('picking'), 0); } });
    el.addEventListener('dragend', () => { const g = $('.sch', el); if (g && !sel) g.classList.toggle('picking', false); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sel) { sel = null; draw(); } });
    el.addEventListener('dragover', (e) => { const c = e.target.closest('.cell'); $$('.cell.dz', el).forEach((x) => x !== c && x.classList.remove('dz')); if (c) { e.preventDefault(); c.classList.add('dz'); } });
    el.addEventListener('drop', (e) => { const c = e.target.closest('.cell'); if (!c) return; e.preventDefault(); place(e.dataTransfer.getData('text/plain'), c.dataset.r, c.dataset.d); });
    draw();
  }

  
  function sMd3(el) {
    const O = [['SO-2612-031', '(주)한빛상사', '12/02', '12/12'], ['SO-2612-034', '대명유통', '12/04', '12/15'], ['SO-2612-040', '가람테크', '12/07', '12/18']].map(([id, c, d, due]) => ({ id, c, d, due }));
    const IT = [['SO-2612-031', '소형 제습기 DH-10', 40], ['SO-2612-031', '전기 주전자 KT-17', 120], ['SO-2612-034', '수납 박스 L', 300], ['SO-2612-034', '접이식 의자', 80], ['SO-2612-034', '스테인리스 텀블러', 500], ['SO-2612-040', '미니 선풍기 FN-05', 60]]
      .map(([o, n, q], i) => ({ id: `${o}-${i + 1}`, o, n, q }));
    let sid = 0; const SH = [['SO-2612-031-1', '12/05', 20], ['SO-2612-031-1', '12/09', 20], ['SO-2612-031-2', '12/05', 60], ['SO-2612-034-3', '12/08', 300], ['SO-2612-034-5', '12/08', 200]]
      .map(([i, d, q]) => ({ k: ++sid, i, d, q, dirty: false }));
    const s = { o: O[0].id, i: IT[0].id };
    const shipped = (iid) => SH.filter((x) => x.i === iid).reduce((a, b) => a + b.q, 0);
    const ist = (it) => { const n = shipped(it.id); return n === 0 ? ['', '미출고'] : n < it.q ? ['warn', '부분'] : n === it.q ? ['ok', '완료'] : ['bad', '초과']; };
    const dirtyI = (iid) => SH.some((x) => x.i === iid && x.dirty);
    const dirtyO = (oid) => IT.some((i) => i.o === oid && dirtyI(i.id));
    const ost = (o) => { const st = IT.filter((i) => i.o === o.id).map((i) => ist(i)[1]); return st.includes('초과') ? ['bad', '초과'] : st.every((x) => x === '완료') ? ['ok', '완료'] : st.every((x) => x === '미출고') ? ['', '미출고'] : ['warn', '진행']; };
    const dot = '<span class="ddot" title="저장 안 한 변경" aria-label="저장 안 한 변경"></span>';
    function draw() {
      const its = IT.filter((i) => i.o === s.o), sh = SH.filter((x) => x.i === s.i), it = IT.find((i) => i.id === s.i), any = SH.some((x) => x.dirty);
      el.innerHTML = `<div class="ph lab-ph">${hd()}<div class="btns"><button type="button" class="btn" data-a="save"${any ? '' : ' disabled'}>${I('save')}저장</button></div></div>
        <div class="pn"><div class="cnd"><div class="cf"><label>주문일</label><div class="rng"><input class="in" value="2026-12-01" aria-label="시작일"><span class="tl">~</span><input class="in" value="2026-12-09" aria-label="종료일"></div></div><div class="cf"><label>거래처</label><input class="in" placeholder="거래처명"></div></div></div>
        <div class="pn"><div class="pn-h"><h3>주문</h3><span class="cnt">Total <b>${O.length}</b></span></div><div class="gd-wrap md3-top"><table class="gd"><thead><tr><th>주문번호</th><th>거래처</th><th>주문일</th><th>납기</th><th class="num">품목 수</th><th>출고 상태</th></tr></thead>
          <tbody>${O.map((o) => `<tr data-o="${o.id}" class="${o.id === s.o ? 'on' : ''}"><td class="code">${o.id}${dirtyO(o.id) ? dot : ''}</td><td>${esc(o.c)}</td><td>${o.d}</td><td>${o.due}</td><td class="num">${IT.filter((i) => i.o === o.id).length}</td><td><span class="tag ${ost(o)[0]}">${ost(o)[1]}</span></td></tr>`).join('')}</tbody></table></div></div>
        <div class="cols2 fill"><div class="pn"><div class="pn-h"><h3>주문 품목</h3><span class="cnt">${s.o}</span></div><div class="gd-wrap"><table class="gd"><thead><tr><th>품목</th><th class="num">주문</th><th class="num">출고</th><th class="num">잔량</th><th>상태</th></tr></thead>
            <tbody>${its.map((i) => `<tr data-i="${i.id}" class="${i.id === s.i ? 'on' : ''}"><td class="strong">${esc(i.n)}${dirtyI(i.id) ? dot : ''}</td><td class="num">${n0(i.q)}</td><td class="num">${n0(shipped(i.id))}</td><td class="num">${n0(i.q - shipped(i.id))}</td><td><span class="tag ${ist(i)[0]}">${ist(i)[1]}</span></td></tr>`).join('')}</tbody></table></div></div>
          <div class="pn"><div class="pn-h"><h3>분할 출고</h3><span class="cnt">${it ? esc(it.n) : ''}</span><div class="tools"><button type="button" class="btn" data-a="add"${it ? '' : ' disabled'}>${I('add')}행추가</button></div></div>
            <div class="gd-wrap"><table class="gd"><thead><tr><th class="rn">No</th><th>출고일</th><th class="num">수량</th><th class="ctr" style="width:64px">삭제</th></tr></thead>
            <tbody>${sh.length ? sh.map((x, n) => `<tr class="${x.dirty ? 'st-new' : ''}"><td class="rn">${n + 1}</td><td><input class="in cell-in" data-sk="${x.k}" data-f="d" value="${x.d}" aria-label="출고일"></td><td class="num${x.dirty ? ' chg' : ''}"><input class="in cell-in" style="text-align:right" inputmode="numeric" data-sk="${x.k}" data-f="q" value="${x.q}" aria-label="수량"></td>
              <td class="ctr keep"><button type="button" class="ib mini" data-rm="${x.k}" aria-label="출고 삭제">${I('close')}</button></td></tr>`).join('') : '<tr class="empty"><td colspan="4">출고 내역이 없습니다</td></tr>'}</tbody>
            ${it ? `<tfoot><tr><td colspan="2">출고 합계 / 주문</td><td class="num">${n0(shipped(it.id))} / ${n0(it.q)}</td><td></td></tr></tfoot>` : ''}</table></div></div></div>`;
    }
    el.addEventListener('click', (e) => {
      const o = e.target.closest('tr[data-o]'); if (o) { s.o = o.dataset.o; s.i = (IT.find((i) => i.o === s.o) || {}).id; draw(); return; }
      const i = e.target.closest('tr[data-i]'); if (i) { s.i = i.dataset.i; draw(); return; }
      const rm = e.target.closest('[data-rm]'); if (rm) { const k = +rm.dataset.rm; SH.splice(SH.findIndex((x) => x.k === k), 1); SH.forEach((x) => { if (x.i === s.i) x.dirty = true; }); draw(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'add') { const it = IT.find((x) => x.id === s.i), left = Math.max(0, it.q - shipped(it.id)); SH.push({ k: ++sid, i: s.i, d: '12/12', q: left, dirty: true }); draw(); }
      if (a.dataset.a === 'save') { if (IT.some((x) => ist(x)[1] === '초과')) { toast('주문 수량을 넘는 품목이 있어 저장할 수 없습니다', true); return; } SH.forEach((x) => { x.dirty = false; }); draw(); toast('출고 계획을 저장했습니다 (가상)'); }
    });
    el.addEventListener('change', (e) => { const t = e.target.closest('[data-sk]'); if (!t) return; const x = SH.find((y) => y.k === +t.dataset.sk); x[t.dataset.f] = t.dataset.f === 'q' ? Math.max(0, parseInt(t.value, 10) || 0) : t.value; x.dirty = true; later(el, draw); });
    draw();
  }

  
  const cnt = () => `템플릿 ${C.length}종 · 혁신 제안 ${C.filter((c) => c.v === 'in').length} · 신규 ${C.filter((c) => c.v === 'new').length} · 부분 신규 ${C.filter((c) => c.v === 'part').length} · 기존 확장 ${C.filter((c) => c.v === 'ext').length}`;
  const HF = { dv: '', ty: '' }, HDV = ['PC', 'Tablet', 'Mobile', 'PDA', 'Kiosk'], HTY = ['업무 처리', '데이터 분석', '워크스페이스', '프로세스', '현장 업무'];
  const NOTE_DV = { PDA: 'PDA 단말 전체 업무 흐름(입고 · 발주 · 재고 조사 · 가격 확인)은 PDA 체험 화면에 있습니다. 템플릿으로는 IN05 스마트 현장 업무가 PDA 터치 · 키패드 단말 보기를 함께 제공합니다.', Kiosk: 'Kiosk는 고객이 직접 쓰는 매장 화면이라 업무 템플릿 대상이 아닙니다. Kiosk 체험 화면을 보세요.' };
  function home(el) {
    CUR = { no: '', n: L ? '개요 · 기존 유형' : '개요', ex: cnt() };
    const V = C.filter((c) => (!HF.dv || c.dv.includes(HF.dv)) && (!HF.ty || c.ty.includes(HF.ty)));
    const fseg = (k, lab, list) => `<div class="cf"><span class="lb">${lab}</span><div class="seg" role="group" aria-label="${lab}">${['', ...list].map((v) => `<button type="button" data-hf="${k}" data-v="${v}" class="${HF[k] === v ? 'on' : ''}" aria-pressed="${HF[k] === v}">${v || '전체'}</button>`).join('')}</div></div>`;
    el.innerHTML = `<div class="ph lab-ph">${hd()}</div>
      <p class="lab-note">DevPack 기반 차세대 업무 템플릿 R&amp;D 입니다. 실제 Nexacro 구현이나 납품 실적이 아닌 <b>신규 UX 연구 프로토타입</b>이며, 모든 데이터는 가상입니다. <b>혁신 업무 템플릿</b>은 같은 가상 업무 데이터를 함께 써서 서로 이어집니다.</p>
      <div class="pn"><div class="cnd lab-hf">${fseg('dv', '기기', HDV)}${fseg('ty', '연구 유형', HTY)}</div></div>
      <div class="pn"><div class="pn-h"><h3>템플릿 목록</h3><span class="cnt">Total <b>${V.length}</b>${V.length !== C.length ? ` / ${C.length}` : ''} · 행을 누르면 열립니다</span></div>
        ${HF.dv && NOTE_DV[HF.dv] ? `<p class="lab-hint lab-dvnote">${I('info')}${NOTE_DV[HF.dv]} <a href="${HF.dv === 'PDA' ? 'pda.html' : 'kiosk.html'}">${HF.dv} 체험 열기</a></p>` : ''}
        <div class="gd-wrap"><table class="gd wr"><thead><tr><th class="rn">No</th><th style="width:170px">템플릿</th><th style="width:84px">구분</th><th style="width:132px">기기</th><th style="width:104px">연구 유형</th><th>구조 특징</th><th class="num" style="width:76px">별도 개발</th></tr></thead>
        <tbody>${V.map((c) => `<tr data-go="${c.k}"${c.v === 'in' ? ' class="in"' : ''}><td class="rn">${c.no}</td><td class="strong">${esc(c.n)}</td><td>${c.v === 'in' ? `<span class="tag br">${VD[c.v]}</span>` : VD[c.v]}</td><td>${c.dv.join(' · ')}</td><td>${c.ty.join(' · ')}</td><td>${esc(c.df)}</td><td class="num">${c.dev.length}항목</td></tr>`).join('') || `<tr class="empty"><td colspan="7">이 조건의 템플릿이 없습니다</td></tr>`}</tbody></table></div></div>
      ${L ? `<div class="pn"><div class="pn-h"><h3>확인한 기존 유형</h3><span class="cnt">중복 제외 기준</span></div><div class="gd-wrap"><table class="gd wr"><thead><tr><th style="width:200px">출처</th><th>유형</th><th style="width:220px">비고</th></tr></thead>
        <tbody>${L.EX.map(([a, b, c]) => `<tr><td class="strong">${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="pn"><div class="pn-h"><h3>중복 판정</h3></div><div class="gd-wrap"><table class="gd wr"><thead><tr><th style="width:190px">템플릿</th><th style="width:88px">구분</th><th style="width:200px">가까운 기존 유형</th><th>구조 차이</th></tr></thead>
        <tbody>${C.map((c) => `<tr data-go="${c.k}"><td class="strong">${c.no} ${esc(c.n)}</td><td>${VD[c.v]}</td><td>${esc(L.cl[c.k])}</td><td>${esc(c.df)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
  }
  const homeDesc = () => `<div class="ld-h"><b>Template Lab 안내</b><button type="button" class="ib" data-desc aria-label="설명 접기" title="설명 접기">${I('right')}</button></div>
    <div class="ld-b">
      <section><h5>구분</h5><p>DevPack 기반 차세대 업무 템플릿 R&amp;D · 신규 UX 연구 프로토타입입니다. 실제 Nexacro N 구현이나 납품 실적, DevPack 정식 기능이 아닙니다.</p></section>
      <section><h5>목적</h5><p>조회 · 목록 · 상세 중심 템플릿으로 다루기 어려운 업무 화면 구조를 찾아, 직접 조작하며 채택 여부를 검토합니다.</p></section>
      <section><h5>구분 기준</h5><ul><li>신규: 기존 템플릿 · 샘플에 없는 구조</li><li>부분 신규: 비슷한 샘플 기능은 있으나 업무 템플릿으로 정리되지 않은 구조</li><li>기존 확장: 기존 구조를 늘린 것 (참고)</li><li>색 · 간격 · 모서리만 다른 변형은 제외</li></ul></section>
      <section><h5>기술 기준</h5><p>Nexacro 컴포넌트 기준으로 구현 구성을 적은 설계안입니다. 화면은 HTML 프로토타입이며 Nexacro 로 구현하지 않았습니다. 혁신 업무 템플릿은 기능마다 Nexacro 17 · N 구현 가능성(A–D)을 따로 적었습니다.</p></section>
      <section><h5>데이터</h5><ul><li>회사 · 사람 · 금액은 모두 가상 값</li><li>서버 · DB 와 연동하지 않음 · 저장은 화면 안에서만 흉내</li></ul></section>
      ${L ? `<section><h5>비교 자료</h5><ul>${L.note.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
    </div>`;

  
  const RUN = { diff: sDiff, kanban: sKanban, approval: sApproval, drill: sDrill, recon: sRecon, query: sQuery, tree: sTree, matrix: sMatrix, bulk: sBulk, sched: sSched, md3: sMd3, ...X.RUN };
  const API = { toast, modal, hd: () => hd(), esc };   // 혁신 템플릿(lab-in.js)이 쓰는 공통 도구
  function route() {
    const k = location.hash.slice(1), c = BY[k], m = $('#labMain');
    $$('#labNav a').forEach((a) => { const on = a.dataset.k === (c ? k : 'home'); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#layer').innerHTML = ''; $('#labPick').value = c ? k : 'home';
    m.innerHTML = '<div id="scr"></div>'; const el = $('#scr', m);
    if (!c) { home(el); $('#labDescIn').innerHTML = homeDesc(); document.title = 'Template Lab — DevPack Experience'; }
    else { CUR = c; RUN[k](el, API); $('#labDescIn').innerHTML = descHtml(c); document.title = `${c.no} ${c.n} — Template Lab`; }
    m.scrollTop = 0; $('#labDescIn').scrollTop = 0;
    const a = $('#labNav a.on'); if (a) a.scrollIntoView({ block: 'nearest' });
  }
  $('#labMain').addEventListener('click', (e) => {
    const f = e.target.closest('[data-hf]'); if (f) { HF[f.dataset.hf] = f.dataset.v; home($('#scr')); const b = $(`[data-hf="${f.dataset.hf}"][data-v="${f.dataset.v}"]`); if (b) b.focus(); return; }
    const g = e.target.closest('tr[data-go]'); if (g) location.hash = g.dataset.go; });
  $('#labPick').addEventListener('change', (e) => { location.hash = e.target.value; });
  window.addEventListener('hashchange', route);
  route();
  window.DPLab = { C, route, desc };
})();
