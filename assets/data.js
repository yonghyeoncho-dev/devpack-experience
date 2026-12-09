
window.DP = (() => {
  const user = { name: '김하늘', dept: '영업2팀', title: '과장', initial: '김', lastLogin: '2026-12-08 08:52' };

  const kpi = [
    { id: 'appr', label: '결재 대기', value: '5', unit: '건', note: '오늘 마감 2건', icon: 'approval', tone: 'warn', go: 't02' },
    { id: 'ctr', label: '진행 중 계약', value: '7', unit: '건', note: '이번 주 만료 1건', icon: 'doc', tone: 'primary', go: 'list' },
    { id: 'voc', label: '미처리 VOC', value: '3', unit: '건', note: '평균 1.4일 경과', icon: 'voc', tone: 'danger', alert: true, go: '영업관리 › VOC 관리' },
    { id: 'sales', label: '12월 매출 달성', value: '86', unit: '%', note: '목표 42.0억 원', icon: 'sales', tone: 'success', go: '영업관리 › 실적 현황' },
  ];
  const shortcuts = [
    { label: '실적 현황', icon: 'chart', go: '실적 현황' },
    { label: 'To do List', icon: 'todo', go: 'cal' },
    { label: '계약 현황', icon: 'doc', go: 'list' },
    { label: 'VOC', icon: 'voc', go: 'VOC' },
  ];

  const approvals = [
    { title: '1월 영업 프로모션 비용 집행', type: '지출결의', who: '박서준 대리', date: '12-08', status: '대기' },
    { title: '가온상사 연간 공급 계약 갱신', type: '계약 품의', who: '김하늘 과장', date: '12-07', status: '진행' },
    { title: '영업2팀 노트북 교체 구매', type: '구매 요청', who: '이도윤 사원', date: '12-05', status: '승인' },
  ];
  const chart = { months: ['7월', '8월', '9월', '10월', '11월', '12월'], sales: [42.5, 38.1, 45.3, 51.8, 48.2, 36.4], purchase: [30.2, 27.9, 33.0, 36.5, 34.1, 25.7], partialLast: true };

  const notices = [
    { title: '2027년 상반기 영업 목표 수립 일정 안내', cat: '공지', date: '12-08', isNew: true },
    { title: 'ERP 정기 점검 안내 (12/13 02:00~04:00)', cat: '시스템', date: '12-07' },
    { title: '연말정산 증빙 서류 제출 안내', cat: '인사', date: '12-04' },
  ];

  const team = { name: '영업2팀', count: 6, members: ['김', '박', '이', '최', '정', '한'] };
  const M = (n, s, kind, icon, extra = {}) => ({ n, s, kind, icon, ...extra });
  const menu = [
    { id: 'tpl', name: '템플릿', icon: 'template', src: 'p', groups: [
      { name: '예제 화면', items: [
        M('화면 목록 조회', 't01', '조회 + 상세 팝업', 'screen', { title: '화면 목록' }),
        M('사원 권한 승인', 't02', '검색 팝업 + 승인 · 반려', 'approval', { title: '사원 권한 승인' }),
        M('메시지 목록', 't03', '조회 + 입력 팝업', 'message', { title: '메시지 목록' }),
        M('견적 현황 조회', 't04', '기간 · 선택 조건 조회', 'doc', { title: '사용자 견적 현황' }),
        M('공통코드 관리', 't05', '마스터-디테일 편집', 'code', { title: '공통코드 관리' }),
        M('메뉴 그룹 조회', 't06', '마스터-디테일 조회', 'group', { title: '메뉴그룹 · 메뉴' }),
        M('상품 관리', 't07', '조회 → 목록 → 상세 입력', 'product', { title: '상품 관리' }) ] },
      { name: '빠른 조회', items: [M('메시지 빠른 조회', 'qc', '자동 생성 조회 목록', 'code', { title: '메시지 관리' })] } ] },
    { id: 'util', name: '유틸리티', icon: 'util', src: 'p', groups: [
      { name: '샘플', items: [
        M('캘린더', 'cal', '월 달력 · 일정', 'calendar'),
        M('에디터', '', '서버 연동 편집기', 'editor'),
        M('파일 업/다운로드', 'file', '첨부 파일', 'upload'),
        M('멀티콤보', 'mcombo', '여러 항목 선택', 'checkbox'),
        M('스케치', '', '서명 · 그리기', 'sketch'),
        M('트랜젝션 호출', '', '서버 호출 예제', 'sync'),
        M('다음 우편번호 검색', 'zip', '검색 팝업', 'mailbox', { title: '우편번호 검색' }),
        M('공통 우편번호 팝업', '', '공통 팝업', 'mailbox', { note: '공통 우편번호 팝업입니다. 같은 흐름을 「다음 우편번호 검색」 화면에서 볼 수 있습니다' }) ] } ] },
    { id: 'hybrid', name: '하이브리드앱 샘플', icon: 'hybrid', src: 'p', groups: [
      { name: '디바이스 API', items: [['가속도 정보', 'sensor'], ['오디오 녹음', 'mic'], ['블루투스LE', 'bluetooth'], ['카메라', 'camera'], ['연락처', 'contacts'], ['위치 정보', 'location'],
        ['네트워크 정보', 'network'], ['전화걸기', 'phone'], ['문자', 'sms'], ['진동 설정', 'vibrate']].map(([n, i]) => M(n, '', '기기 기능 (설치 앱)', i, { device: true })) } ] },
    { id: 'web', name: '웹앱 샘플', icon: 'webapp', src: 'p', groups: [
      { name: 'API', items: [['카메라', 'camera'], ['전화걸기', 'phone'], ['SMS', 'sms'], ['QR코드 생성', 'qr'], ['코드 스캔', 'qr'], ['코드 스캔 (이미지)', 'qr']]
        .map(([n, i]) => M(n, '', '기기 기능 (웹앱)', i, { device: true })) } ] },
    { id: 'biz', name: '업무 예시', icon: 'biz', src: 'n', groups: [
      { name: '영업 (새 제안)', items: [M('계약 현황', 'list', '카드 목록 · 조회', 'doc'), M('계약 상세', 'form', '탭 · 상세 입력', 'edit')] } ] },
  ];
  menu.forEach((t) => t.groups.forEach((g) => g.items.forEach((it, i) => { it.key = `${t.id}.${g.name}.${i}`; it.top = t.id; it.group = g.name; it.title = it.title || it.n; })));
  const allItems = menu.flatMap((t) => t.groups.flatMap((g) => g.items));
  const byScreen = (s) => allItems.find((it) => it.s === s);
  const byKey = (k) => allItems.find((it) => it.key === k);
  const current = { top: 'tpl', item: byScreen('t01') };
  const recent = ['t01', 't07', 'list', 'cal', 't05'].map((s) => byScreen(s).key);       // 기존 DevPack: 최근사용메뉴 최대 8개 (src p)
  const favorites = ['list', 't02', 'cal', 't07'].map((s) => byScreen(s).key);            // 모바일 즐겨찾기는 새 제안 (PC에만 있음, src n)
  const pathOf = (it) => { const t = menu.find((x) => x.id === it.top); return t ? [t.name, it.group, it.n] : [it.n]; };
  const C = (no, name, client, amount, date, status, owner, type) => ({ no, name, client, amount, date, status, owner, type });
  const contracts = [
    C('C-2026-1208-014', '연간 공급 계약 갱신', '가온상사', 128000000, '2026-12-08', '진행', '김하늘', '갱신'),
    C('C-2026-1205-013', '설비 유지보수 계약', '나래테크', 36000000, '2026-12-05', '진행', '김하늘', '신규'),
    C('C-2026-1203-012', '물류 위탁 운영 계약', '다온물산', 84500000, '2026-12-03', '보류', '박서준', '신규'),
    C('C-2026-1128-011', '소모품 단가 계약', '라온시스템', 12400000, '2026-11-28', '진행', '이도윤', '변경'),
    C('C-2026-1125-010', '사내 교육 위탁 계약', '마루에듀', 9800000, '2026-11-25', '완료', '김하늘', '신규'),
    C('C-2026-1120-009', '센서 모듈 공급 계약', '바로전자', 215000000, '2026-11-20', '진행', '박서준', '신규'),
    C('C-2026-1114-008', '창고 임대 계약 연장', '사랑물류', 48000000, '2026-11-14', '완료', '최유나', '갱신'),
    C('C-2026-1107-007', '보안 점검 용역 계약', '아라시큐리티', 22000000, '2026-11-07', '진행', '김하늘', '신규'),
    C('C-2026-1030-006', '포장재 공급 계약', '자연포장', 17600000, '2026-10-30', '완료', '이도윤', '갱신'),
    C('C-2026-1022-005', '차량 리스 계약', '차오름모빌리티', 61200000, '2026-10-22', '보류', '최유나', '변경'),
    C('C-2026-1015-004', '전시 부스 제작 계약', '카라디자인', 14300000, '2026-10-15', '완료', '박서준', '신규'),
    C('C-2026-1008-003', '서버 유지보수 계약', '타래정보', 52800000, '2026-10-08', '진행', '김하늘', '갱신'),
    C('C-2026-0926-002', '번역 용역 계약', '파랑언어', 6400000, '2026-09-26', '완료', '최유나', '신규'),
    C('C-2026-0915-001', '원자재 구매 계약', '하늘소재', 173000000, '2026-09-15', '진행', '이도윤', '신규'),
  ];
  const statusCount = (s) => (s === '전체' ? contracts.length : contracts.filter((c) => c.status === s).length);
  const items = [
    { name: '산업용 센서 모듈 A형', spec: 'SM-A200', qty: 1200, price: 45000 },
    { name: '설치 · 시운전', spec: '1식', qty: 1, price: 18000000 },
    { name: '연간 유지보수', spec: '12개월', qty: 1, price: 56000000 },
  ];
  const detail = {
    ...contracts[0], fullName: '가온상사 연간 공급 계약 갱신', start: '2027-01-01', end: '2027-12-31', pay: '월말 마감 후 30일 현금', vat: true,
    notify: true, memo: '2026년 계약 대비 유지보수 범위 확대. 단가는 동결하고 설치 일정은 1월 2주 차로 협의함.',
    file: '가온상사_공급계약서_2027.pdf', fileSize: '1.2MB', updated: '2026-12-08 09:12 김하늘',
    items, itemsTotal: items.reduce((s, i) => s + i.qty * i.price, 0),
    history: [
      { at: '12-08 09:12', who: '김하늘', what: '계약 금액 수정 (124,000,000 → 128,000,000)' },
      { at: '12-07 17:40', who: '김하늘', what: '계약 품의 상신' },
      { at: '12-05 10:03', who: '김하늘', what: '최초 등록' },
    ],
  };
  const payOptions = ['월말 마감 후 30일 현금', '월말 마감 후 60일 현금', '선급 30% · 잔금 70%', '분기별 정산'];
  const owners = ['김하늘', '박서준', '이도윤', '최유나'];


  
  const screens = [
    ['화면', 'SCR-001', '사용자 관리', 'demo/scr-001', '사용', 1], ['화면', 'SCR-002', '메뉴 관리', 'demo/scr-002', '사용', 2],
    ['화면', 'SCR-003', '권한 관리', 'demo/scr-003', '사용', 3], ['팝업', 'POP-004', '사원 찾기', 'demo/pop-004', '사용', 4],
    ['팝업', 'POP-005', '부서 찾기', 'demo/pop-005', '사용', 5], ['포틀릿', 'PTL-006', '판매상황', 'demo/ptl-006', '사용', 6],
    ['포틀릿', 'PTL-007', '계약현황', 'demo/ptl-007', '사용', 7], ['화면', 'SCR-008', '계약 현황', 'demo/scr-008', '사용', 8],
    ['화면', 'SCR-009', '계약 등록', 'demo/scr-009', '미사용', 9], ['팝업', 'POP-010', '우편번호 검색', 'demo/pop-010', '사용', 10],
    ['화면', 'SCR-011', '상품 관리', 'demo/scr-011', '사용', 11], ['포틀릿', 'PTL-012', '게시판', 'demo/ptl-012', '미사용', 12],
  ].map(([gb, id, nm, link, use, rank]) => ({ gb, id, nm, link, use, rank, rmk: use === '미사용' ? '다음 버전에서 정리' : '' }));
  const depts = [['D100', '경영지원팀'], ['D210', '영업1팀'], ['D220', '영업2팀'], ['D310', '구매팀'], ['D410', '생산관리팀'], ['D510', '정보시스템팀']].map(([cd, nm]) => ({ cd, nm }));
  const employees = [
    ['E2019004', '김하늘', 'D220', '과장', '영업', '일반 사용자', '재직', '대기'], ['E2021011', '박서준', 'D220', '대리', '영업', '일반 사용자', '재직', '대기'],
    ['E2022017', '이도윤', 'D220', '사원', '영업', '일반 사용자', '재직', '승인'], ['E2018002', '최유나', 'D210', '차장', '영업', '부서 관리자', '재직', '대기'],
    ['E2020008', '정민재', 'D310', '대리', '구매', '일반 사용자', '재직', '반려'], ['E2017001', '한지우', 'D100', '부장', '인사', '시스템 관리자', '재직', '승인'],
    ['E2023021', '윤서아', 'D510', '사원', '개발', '일반 사용자', '재직', '대기'], ['E2016005', '장태오', 'D410', '과장', '생산', '부서 관리자', '휴직', '대기'],
    ['E2024030', '오하린', 'D210', '사원', '영업', '일반 사용자', '재직', '대기'], ['E2015003', '서지호', 'D510', '차장', '개발', '시스템 관리자', '퇴직', '승인'],
  ].map(([no, nm, dept, pos, job, auth, work, st]) => ({ no, nm, dept, deptNm: depts.find((d) => d.cd === dept).nm, pos, job, auth, work, st }));
  const messages = [
    ['MSG0001', '알림', '저장되었습니다.', 'Saved.'], ['MSG0002', '확인', '저장하시겠습니까?', 'Do you want to save?'], ['MSG0003', '확인', '삭제하시겠습니까?', 'Do you want to delete?'],
    ['MSG0004', '오류', '필수 항목을 입력해 주세요.', 'Please fill in the required fields.'], ['MSG0005', '알림', '조회된 데이터가 없습니다.', 'No data found.'],
    ['MSG0006', '오류', '권한이 없습니다.', 'You do not have permission.'], ['MSG0007', '확인', '변경 내용을 취소하시겠습니까?', 'Discard your changes?'],
    ['MSG0008', '알림', '처리가 완료되었습니다.', 'Completed.'], ['MSG0009', '오류', '이미 등록된 코드입니다.', 'This code already exists.'],
    ['MSG0010', '알림', '파일을 업로드했습니다.', 'File uploaded.'], ['MSG0011', '오류', '날짜 형식이 올바르지 않습니다.', 'Invalid date format.'],
    ['MSG0012', '확인', '승인하시겠습니까?', 'Approve this request?'], ['MSG0013', '확인', '반려하시겠습니까?', 'Reject this request?'], ['MSG0014', '알림', '로그아웃되었습니다.', 'Signed out.'],
  ].map(([cd, gb, ko, en], i) => ({ cd, gb, ko, en, tip: '', use: i === 10 ? '미사용' : '사용', at: `2026-${String(9 + (i % 4)).padStart(2, '0')}-${String(3 + i * 2).padStart(2, '0')}` }));
  const quotes = [
    ['김하늘', 'Q-2026-1207', '2026-12-07', '가온상사', '제출', '진행', '보관'], ['김하늘', 'Q-2026-1203', '2026-12-03', '나래테크', '작성 중', '진행', '미보관'],
    ['박서준', 'Q-2026-1201', '2026-12-01', '다온물산', '승인', '완료', '보관'], ['이도윤', 'Q-2026-1127', '2026-11-27', '라온시스템', '제출', '보류', '미보관'],
    ['김하늘', 'Q-2026-1124', '2026-11-24', '마루에듀', '승인', '완료', '보관'], ['최유나', 'Q-2026-1119', '2026-11-19', '바로전자', '반려', '보류', '미보관'],
    ['박서준', 'Q-2026-1112', '2026-11-12', '사랑물류', '승인', '완료', '보관'], ['김하늘', 'Q-2026-1105', '2026-11-05', '아라시큐리티', '제출', '진행', '보관'],
    ['이도윤', 'Q-2026-1029', '2026-10-29', '자연포장', '승인', '완료', '미보관'], ['최유나', 'Q-2026-1021', '2026-10-21', '차오름모빌리티', '작성 중', '진행', '미보관'],
  ].map(([user, no, dt, client, st, prog, keep], i) => ({ user, no, dt, client, st, prog, keep, amt: [12800, 3600, 8450, 1240, 980, 21500, 4800, 2200, 1760, 6120][i] * 10000 }));
  const codeGroups = [
    { id: 'CM001', nm: '계약 유형', use: '사용', desc: '계약 등록 화면', codes: [['NEW', '신규', 1], ['RNW', '갱신', 2], ['CHG', '변경', 3]] },
    { id: 'CM002', nm: '결제 조건', use: '사용', desc: '계약 · 발주 공통', codes: [['M30', '월말 마감 후 30일', 1], ['M60', '월말 마감 후 60일', 2], ['PRE', '선급 30% · 잔금 70%', 3], ['QTR', '분기별 정산', 4]] },
    { id: 'CM003', nm: '견적 상태', use: '사용', desc: '견적 현황', codes: [['DRF', '작성 중', 1], ['SUB', '제출', 2], ['APR', '승인', 3], ['REJ', '반려', 4]] },
    { id: 'CM004', nm: '재직 구분', use: '사용', desc: '인사 기본', codes: [['WRK', '재직', 1], ['LEV', '휴직', 2], ['RET', '퇴직', 3]] },
    { id: 'CM005', nm: '상품 구분', use: '사용', desc: '상품 관리', codes: [['RAW', '원자재', 1], ['PRT', '부품', 2], ['FIN', '완제품', 3]] },
    { id: 'CM009', nm: '구 결재선 유형', use: '미사용', desc: '2025년 이전 결재', codes: [['OLD', '기존 결재선', 1]] },
  ].map((g) => ({ ...g, codes: g.codes.map(([id, nm, seq]) => ({ id, nm, seq, use: '사용', u1: '', u2: '' })) }));
  const menuGroups = [
    ['GRP-MOBILE', '모바일', menu.flatMap((t) => t.groups.flatMap((g) => g.items.map((it) => [it.n, it.s ? `s=${it.s}` : '']))).slice(0, 12)],
    ['GRP-TEMPLATE', '템플릿', [['조회 템플릿', 'type=grid'], ['상세 템플릿', 'type=detail'], ['마스터-디테일', 'type=md']]],
    ['GRP-SYSTEM', '시스템', [['사용자 관리', ''], ['메뉴 관리', ''], ['권한 관리', ''], ['공통코드 관리', '']]],
    ['GRP-UTIL', '유틸리티', [['엑셀 업로드', ''], ['파일 관리', '']]], ['GRP-GUIDE', '가이드', [['컴포넌트', ''], ['폼 가이드', '']]],
    ['GRP-QUICK', '빠른 조회', [['메시지 빠른 조회', '']]], ['GRP-SDI-GUIDE', 'SDI 가이드', [['SDI 컴포넌트', '']]], ['GRP-SDI-SAMPLE', 'SDI 샘플', [['SDI 업무 예제', '']]],
  ].map(([cd, nm, menus], i) => ({ cd, nm, use: '사용', seq: i + 1, menus: menus.map(([m, p]) => ({ nm: m, param: p })) }));
  const products = [
    ['P-0001', '원자재', '알루미늄 판재 A5052', 't2 × 1000 × 2000', 'EA', 84000, 320, '한빛금속', '2026-12-02'],
    ['P-0002', '부품', '산업용 센서 모듈 A형', 'SM-A200', 'EA', 45000, 1280, '바로전자', '2026-11-28'],
    ['P-0003', '부품', '스테인리스 볼트 세트', 'M8 × 30', 'BOX', 12500, 560, '대한체결', '2026-11-25'],
    ['P-0004', '완제품', '환경 측정 장비 E1', 'E1-STD', 'EA', 1850000, 42, '자체 생산', '2026-11-20'],
    ['P-0005', '원자재', '폴리카보네이트 시트', 't3 × 1220 × 2440', 'EA', 67000, 150, '푸른소재', '2026-11-14'],
    ['P-0006', '부품', '전원 어댑터 24V', 'AD-24V-5A', 'EA', 23000, 900, '바로전자', '2026-11-07'],
    ['P-0007', '완제품', '환경 측정 장비 E2', 'E2-PRO', 'EA', 2640000, 18, '자체 생산', '2026-10-30'],
    ['P-0008', '원자재', '포장용 완충재', '1200 × 50m', 'KG', 5200, 2400, '자연포장', '2026-10-22'],
  ].map(([cd, div, nm, stnd, unit, price, stock, maker, inDt]) => ({ cd, div, nm, stnd, unit, price, stock, maker, inDt }));
  const events = [
    [1, '09:00', '월간 영업 회의', '회의'], [3, '14:00', '다온물산 계약 협의', '외근'], [7, '10:30', '가온상사 계약 품의 상신', '업무'], [8, '09:30', '주간 실적 점검', '회의'],
    [8, '15:00', '나래테크 설비 점검 방문', '외근'], [11, '13:00', '신규 상품 교육', '교육'], [13, '02:00', 'ERP 정기 점검', '시스템'], [16, '11:00', '분기 결산 자료 제출', '업무'],
    [18, '16:00', '팀 워크숍', '회의'], [22, '10:00', '바로전자 납품 검수', '외근'], [24, '18:00', '연말 행사', '행사'], [29, '09:00', '2027 목표 수립 회의', '회의'],
  ].map(([d, t, title, cat]) => ({ d, t, title, cat }));
  const files = [
    { nm: '가온상사_공급계약서_2027.pdf', size: '1.2MB', type: 'pdf', at: '2026-12-08 09:10', who: '김하늘' },
    { nm: '견적서_Q-2026-1207.xlsx', size: '284KB', type: 'xls', at: '2026-12-07 17:32', who: '김하늘' },
    { nm: '현장_설치사진_01.jpg', size: '3.4MB', type: 'img', at: '2026-12-05 11:20', who: '박서준' },
  ];
  const mcomboOpts = depts.map((d) => d.nm).concat(['품질보증팀', '물류팀', '고객지원팀', '재무팀']);
  const addresses = [
    ['04524', '서울특별시 중구 가온로 12', '(가온동, 가온빌딩)'], ['04525', '서울특별시 중구 가온로 14-3', '(가온동)'], ['06236', '서울특별시 강남구 누리대로 245', '(누리동, 누리타워)'],
    ['13487', '경기도 성남시 분당구 한빛로 88', '(한빛동)'], ['48058', '부산광역시 해운대구 바다숲로 31', '(바다동, 숲센터)'], ['34126', '대전광역시 유성구 별빛로 102', '(별빛동)'],
  ].map(([zip, road, extra]) => ({ zip, road, extra }));

  const won = (n) => n.toLocaleString('ko-KR');
  const check = { itemsMatchAmount: detail.itemsTotal === detail.amount, statusSum: ['진행', '완료', '보류'].reduce((s, k) => s + statusCount(k), 0) === contracts.length };

  return { user, kpi, shortcuts, approvals, chart, notices, team, menu, allItems, byScreen, byKey, current, recent, favorites, pathOf, screens, depts, employees, messages, quotes, codeGroups, menuGroups, products, events, files, mcomboOpts, addresses, contracts, statusCount, detail, payOptions, owners, won, check, today: '12월 8일 화요일' };
})();
