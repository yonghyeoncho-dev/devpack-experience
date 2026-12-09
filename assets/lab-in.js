
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const n0 = (v) => Number(v || 0).toLocaleString('ko-KR');
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hm = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } };

  
  const TODAY = 9;
  const ITEMS = [
    { id: 'IT-101', n: '생수 500ml', q: 34, safe: 120, loc: 'A-01-02', sup: '가온유통', last: '12/02', ord: '' },
    { id: 'IT-102', n: '컵라면 매운맛', q: 58, safe: 80, loc: 'B-02-01', sup: '한빛식품', last: '12/05', ord: '' },
    { id: 'IT-103', n: '즉석밥 210g', q: 140, safe: 100, loc: 'B-03-04', sup: '한빛식품', last: '12/07', ord: '' },
    { id: 'IT-104', n: '우유 1L', q: 12, safe: 60, loc: 'C-01-01', sup: '푸른목장', last: '12/08', ord: '' },
    { id: 'IT-105', n: '감자칩 오리지널', q: 95, safe: 70, loc: 'D-02-03', sup: '바삭제과', last: '12/03', ord: '' },
    { id: 'IT-106', n: '종이컵 6.5oz', q: 210, safe: 300, loc: 'E-01-01', sup: '모아상사', last: '11/28', ord: '' }];
  const IT = (id) => ITEMS.find((x) => x.id === id);
  const low = (x) => x.q < x.safe;
  const recQ = (x) => Math.max(10, Math.ceil((x.safe * 1.5 - x.q) / 10) * 10);
  const TASKS = [
    { id: 'T-301', t: '거래처 단가 변경 확인', d: 9, who: '나', it: '', st: '진행', done: false },
    { id: 'T-302', t: '우유 1L 긴급 입고 확인', d: 9, who: '나', it: 'IT-104', st: '대기', done: false },
    { id: 'T-303', t: '주간 매출 보고서 작성', d: 10, who: '나', it: '', st: '진행', done: false },
    { id: 'T-304', t: '생수 500ml 진열 위치 조정', d: 8, who: '나', it: 'IT-101', st: '대기', done: false },
    { id: 'T-305', t: '협력사 미팅 자료 준비', d: 11, who: '팀원 B', it: '', st: '진행', done: false },
    { id: 'T-306', t: '종이컵 재고 실사', d: 7, who: '나', it: 'IT-106', st: '대기', done: false },
    { id: 'T-307', t: '11월 정산 차이 소명', d: 12, who: '팀원 C', it: '', st: '대기', done: false },
    { id: 'T-308', t: '신규 상품 코드 등록', d: 9, who: '나', it: '', st: '완료', done: true }];
  let tseq = 308;
  const TY = { ap: ['결재', 'approval'], rq: ['승인 요청', 'approve'], rv: ['검토', 'doc'], req: ['업무 요청', 'message'], td: ['미처리', 'todo'] };
  const ACT = { ap: ['승인', '반려'], rq: ['승인', '반려'], rv: ['검토 완료', '보완 요청'], req: ['처리 완료', '반려'], td: ['처리 완료', '기한 연장'] };
  const mkI = (id, ty, t, from, rcv, due, pri, amt, kv, link) => ({ id, ty, t, from, rcv, due, pri, amt, kv, link, st: 'wait', star: false, owner: '나', hist: [[rcv, from, '요청']] });
  const INBOX = [
    mkI('AP-2612-021', 'ap', '생산 설비 소모품 구매 품의', '생산팀 김○○', '12/09 08:40', 10, 2, 4850000, [['품의 유형', '구매 품의'], ['예산 과목', '소모품비'], ['납기', '12/20']], 'approval'),
    mkI('AP-2612-019', 'ap', '12월 출장비 정산', '영업2팀 이○○', '12/08 17:05', 11, 3, 712000, [['출장지', '부산'], ['기간', '12/03–12/05'], ['영수증', '7건']], 'approval'),
    mkI('RQ-2612-044', 'rq', '권한 그룹 추가 요청 (재고 조회)', '물류팀 박○○', '12/09 09:12', 9, 1, 0, [['요청 권한', '재고 조회 · 입고 등록'], ['대상', '물류팀 3명'], ['사유', '연말 실사 지원']], ''),
    mkI('RQ-2612-045', 'rq', '판촉물 구매 요청', '마케팅팀 최○○', '12/09 10:30', 12, 3, 380000, [['품목', '쇼핑백 · 스티커'], ['수량', '2,000개'], ['배송', '본사']], ''),
    mkI('RV-2612-008', 'rv', '가온유통 공급 계약서 검토', '법무팀 정○○', '12/08 14:20', 10, 2, 0, [['계약 기간', '2027-01-01 ~ 12-31'], ['변경 조항', '단가 조정 · 지체상금'], ['첨부', '계약서 초안 v3']], ''),
    mkI('RV-2612-009', 'rv', '신규 상품 등록 기준 검토', '상품팀 한○○', '12/07 11:00', 9, 3, 0, [['대상', '상품 등록 기준서'], ['변경', '바코드 중복 검사 추가']], ''),
    mkI('RQ-2612-046', 'req', '12월 판매 데이터 추출 요청', '기획팀 오○○', '12/09 09:55', 10, 3, 0, [['범위', '12/01–12/08 · 점포별'], ['형식', 'Excel']], ''),
    mkI('RQ-2612-047', 'req', '매장 POS 오류 확인 요청', '서진점 점장', '12/09 07:50', 9, 1, 0, [['증상', '할인 쿠폰 적용 안 됨'], ['점포', '서진점 POS 02']], ''),
    mkI('TD-2612-112', 'td', '11월 미수금 소명 자료 제출', '재무팀', '12/01 09:00', 5, 2, 1260000, [['거래처', '바른상사'], ['지연', '4일']], ''),
    mkI('TD-2612-115', 'td', '협력사 평가표 입력', '구매팀', '12/03 09:00', 8, 3, 0, [['대상', '협력사 12곳'], ['진행', '7/12']], ''),
    mkI('AP-2612-022', 'ap', '연말 행사 경품 구매 품의', '총무팀 윤○○', '12/09 11:20', 13, 3, 950000, [['품의 유형', '구매 품의'], ['예산 과목', '복리후생비']], 'approval'),
    mkI('RQ-2612-048', 'rq', '시간외 근무 승인 요청', '물류팀 강○○', '12/09 12:05', 9, 2, 0, [['일자', '12/10 · 18:00–21:00'], ['사유', '연말 실사']], '')];
  let iseq = 48;
  const EX = { stock: ['재고 부족', 'inventory'], cont: ['계약 만료 임박', 'doc'], ar: ['미수금 발생', 'money'], late: ['납품 지연', 'time'], settle: ['정산 불일치', 'account'], insp: ['검수 누락', 'check'], data: ['데이터 오류', 'error'], apl: ['승인 지연', 'approval'] };
  const SEV = { 1: ['bad', '긴급'], 2: ['warn', '높음'], 3: ['', '보통'] };
  const mkE = (id, ty, sev, t, rule, cmp, age, acts, it) => ({ id, ty, sev, t, rule, cmp, age, acts, it, owner: '', st: 'open', res: '', hist: [[`12/${String(TODAY - age).padStart(2, '0')}`, '규칙 감지', rule]] });
  const EXC = [
    mkE('EX-401', 'stock', 1, '우유 1L · C-01-01', '현재고 < 안전재고 (12 < 60)', [['현재고', '60 이상', '12', '−48'], ['일 평균 출고', '—', '18', '3일 내 소진']], 0, [['po', '발주 요청'], ['mv', '타 창고 이동 요청']], 'IT-104'),
    mkE('EX-402', 'stock', 2, '생수 500ml · A-01-02', '현재고 < 안전재고 (34 < 120)', [['현재고', '120 이상', '34', '−86'], ['일 평균 출고', '—', '22', '2일 내 소진']], 1, [['po', '발주 요청'], ['mv', '타 창고 이동 요청']], 'IT-101'),
    mkE('EX-403', 'cont', 2, '가온유통 공급 계약', '계약 종료 30일 이내 (D-22)', [['종료일', '—', '2026-12-31', 'D-22'], ['갱신 검토', '완료', '미착수', '—']], 2, [['renew', '갱신 검토 요청'], ['alert', '담당 부서 알림']]),
    mkE('EX-404', 'ar', 1, '바른상사 · 11월 매출', '입금 기한 경과 (4일)', [['청구 금액', '1,260,000', '0', '−1,260,000'], ['입금 기한', '12/05', '미입금', '+4일']], 4, [['remind', '독촉 안내 발송'], ['recon', '입금 대사 화면 열기']]),
    mkE('EX-405', 'late', 2, '한빛식품 · PO-2612-031', '납기 경과 (2일)', [['납기', '12/07', '미입고', '+2일'], ['발주 수량', '400', '0', '−400']], 2, [['remind', '납기 독촉'], ['resched', '납기 재조정']]),
    mkE('EX-406', 'settle', 2, '11월 카드 정산', '정산 금액 ≠ 매출 합계', [['매출 합계', '18,420,000', '—', '—'], ['정산 입금', '18,420,000', '18,385,500', '−34,500']], 3, [['recon', '정산 대사 화면 열기'], ['diff', '변경 이력 확인']]),
    mkE('EX-407', 'insp', 3, '입고 IN-1208-03', '입고 후 24시간 검수 없음', [['입고 일시', '—', '12/08 10:20', '—'], ['검수', '24시간 이내', '미등록', '+23시간']], 1, [['insp', '재검수 요청']]),
    mkE('EX-408', 'data', 3, '상품 마스터 · 바코드 중복', '바코드 2건 중복 (8801234500012)', [['상품 A', '—', '감자칩 오리지널', '—'], ['상품 B', '—', '감자칩 오리지널 (구)', '사용 중지 대상']], 5, [['fix', '데이터 수정 요청']]),
    mkE('EX-409', 'apl', 2, 'AP-2612-011 출장비 정산', '결재 대기 5일 초과', [['상신일', '—', '12/03', '—'], ['대기', '3일 이내', '6일', '+3일']], 1, [['nudge', '결재 독촉 알림']]),
    mkE('EX-410', 'stock', 3, '컵라면 매운맛 · B-02-01', '현재고 < 안전재고 (58 < 80)', [['현재고', '80 이상', '58', '−22'], ['일 평균 출고', '—', '9', '6일 내 소진']], 0, [['po', '발주 요청']], 'IT-102'),
    mkE('EX-411', 'ar', 3, '모아상사 · 11월 매출', '입금 기한 D-1', [['청구 금액', '420,000', '0', '—'], ['입금 기한', '12/10', '—', 'D-1']], 0, [['remind', '입금 안내 발송']]),
    mkE('EX-412', 'cont', 3, '푸른목장 납품 계약', '계약 종료 60일 이내 (D-53)', [['종료일', '—', '2027-01-31', 'D-53']], 0, [['renew', '갱신 검토 요청']])];
  EXC.find((x) => x.id === 'EX-406').hist.push(['12/07', '재무팀', '카드사 수수료 차이 추정 · 확인 필요']);
  const ACTLOG = []; // 조치 이력 (모든 템플릿 공통)
  const OWN = ['나', '재고 담당 A', '영업 담당 B', '재무 담당 C', '구매 담당 D'];
  function orderReq(it, qty) {
    it.ord = 'req';
    const id = `RQ-2612-${String(++iseq).padStart(3, '0')}`;
    const x = mkI(id, 'rq', `발주 승인 요청 · ${it.n} ${qty}개`, '나 (재고 조치)', `12/09 ${hm()}`, 10, low(it) && it.q < it.safe / 3 ? 1 : 2, qty * 900, [['품목', `${it.n} (${it.id})`], ['수량', `${qty}개`], ['공급처', it.sup]], '');
    x.it = it.id; INBOX.unshift(x);
    TASKS.unshift({ id: `T-${++tseq}`, t: `${it.n} 발주 승인 확인`, d: 10, who: '나', it: it.id, st: '대기', done: false });
    EXC.filter((e) => e.it === it.id && e.st === 'open').forEach((e) => { e.st = 'doing'; e.owner = e.owner || '나'; e.hist.push([`12/09 ${hm()}`, '나', `발주 요청 ${id}`]); });
    ACTLOG.unshift(`${hm()} ${it.n} 발주 요청 (${id})`);
    return id;
  }
  function decide(x, ok, memo) {
    x.st = ok === 'hold' ? 'hold' : ok ? 'ok' : 'rej';
    x.hist.push([`12/09 ${hm()}`, '나', ok === 'hold' ? '보류' : (ok ? ACT[x.ty][0] : ACT[x.ty][1]) + (memo ? ` · ${memo}` : '')]);
    if (x.it && ok === true) { const it = IT(x.it); if (it) it.ord = 'ok'; }
    ACTLOG.unshift(`${hm()} ${x.id} ${ok === 'hold' ? '보류' : ok ? ACT[x.ty][0] : ACT[x.ty][1]}`);
  }
  const waitN = (tys) => INBOX.filter((x) => x.st === 'wait' && (!tys || tys.includes(x.ty))).length;

  
  const DV = { pc: 'PC', tl: 'Tablet 가로', tp: 'Tablet 세로', mo: 'Mobile' };
  const qdv = () => { const v = new URLSearchParams(location.search).get('dv'); return DV[v] ? v : ''; };
  const dvSeg = (cur, list = Object.keys(DV)) => `<div class="seg dv-seg" role="group" aria-label="기기 보기">${list.map((k) => `<button type="button" data-dv="${k}" aria-pressed="${k === cur}">${I(k === 'mo' ? 'phone' : k === 'pc' ? 'screen' : 'tablet')}<span>${DV[k]}</span></button>`).join('')}</div>`;
  const PD = {
    kpi: ['핵심 지표', 'dashboard', 1], appr: ['결재 대기', 'approval', 3, ['inbox', '통합 업무 인박스']], today: ['오늘의 업무', 'todo', 3],
    recent: ['최근 업무', 'recent', 2], fav: ['즐겨찾기', 'star', 2], prog: ['업무 진행 현황', 'chart', 2], sales: ['매출 및 실적', 'sales', 3, ['drill', '대시보드 드릴다운']],
    stock: ['재고 현황', 'inventory', 3], act: ['재고 조치', 'product', 3], todo: ['미처리 업무', 'warning', 2], alert: ['이상 데이터 · 경고', 'error', 3, ['exception', '예외 중심 업무 처리']],
    cal: ['일정', 'calendar', 3], notice: ['공지사항', 'notice', 2], proj: ['프로젝트 진행', 'step', 2], quick: ['빠른 업무 등록', 'add', 2], custom: ['사용자 정의 업무 목록', 'filter', 2] };
  const ROLE = { admin: '관리자', sales: '영업 담당', field: '현장 담당' };
  const PRE = {
    admin: [['kpi', 4, 1], ['appr', 2, 3], ['alert', 2, 3], ['prog', 1, 2], ['proj', 1, 2], ['sales', 2, 2], ['notice', 2, 2]],
    sales: [['kpi', 4, 1], ['sales', 2, 3], ['today', 2, 3], ['appr', 2, 2], ['cal', 1, 3], ['quick', 1, 2], ['fav', 2, 2]],
    field: [['today', 2, 3], ['quick', 2, 1], ['stock', 2, 3], ['act', 2, 3], ['todo', 2, 2], ['cal', 1, 2], ['notice', 1, 2]] };
  const PRE_MO = { admin: ['kpi', 'appr', 'alert', 'prog'], sales: ['kpi', 'today', 'appr', 'sales'], field: ['today', 'stock', 'act', 'todo', 'quick'] };
  const preset = (role, dvc) => dvc === 'mo' ? PRE_MO[role].map((id) => ({ id, w: 1, h: PD[id][2] > 2 ? 3 : 2, c: false }))
    : PRE[role].map(([id, w, h]) => ({ id, w, h, c: false }));
  const PK = 'dp-lab-pt';
  const COLS = { pc: 4, tl: 3, tp: 2, mo: 1 }, dvc = (dv) => (dv === 'mo' ? 'mo' : dv === 'pc' ? 'pc' : 'tab');

  function sPortlet(el, api) {
    const st0 = load(PK, {});
    const s = { role: st0.role || 'admin', dv: qdv() || st0.dv || 'pc', edit: false, mode: 'insert', sel: '', full: '', ts: {}, busy: {}, cal: TODAY, sm: 5, open: '', cat: false, saved: '', demo: false, dit: 'IT-104', cust: st0.cust || { src: 'todo', mine: true, d3: true, hot: false } };
    const key = () => `${s.role}:${dvc(s.dv)}`;
    const L = () => { const all = load(PK, {}); return (all.L && all.L[key()]) || preset(s.role, dvc(s.dv)); };
    let list = L();
    const persist = (msg) => { const all = load(PK, {}); all.L = all.L || {}; all.L[key()] = list; all.role = s.role; all.dv = s.dv; all.cust = s.cust; save(PK, all); s.saved = `${hm()} 저장`; if (msg) api.toast(msg); };
    const has = (id) => list.some((p) => p.id === id);
    const mob = () => s.dv === 'mo';

    
    const rowsN = (full) => (full ? 99 : mob() ? 3 : 6);
    const more = (n, full, id) => (!full && n > rowsN(full) ? `<button type="button" class="pt-more" data-pa="full" data-pid="${id}">${n - rowsN(full)}건 더 보기</button>` : '');
    const B = {
      kpi: () => { const lowN = ITEMS.filter((x) => low(x) && x.ord !== 'ok').length, over = TASKS.filter((t) => !t.done && t.d < TODAY).length;
        const T = [['sales', '12월 매출 달성', '86', '%', '목표 42.0억 · 8일 기준', ''], ['appr', '결재 · 승인 대기', waitN(['ap', 'rq']), '건', `긴급 ${INBOX.filter((x) => x.st === 'wait' && x.pri === 1 && ['ap', 'rq'].includes(x.ty)).length}건`, ''],
          ['stock', '재고 부족', lowN, '품목', '안전재고 미만 · 발주 승인 전', lowN ? 'warn' : ''], ['alert', '미처리 예외', EXC.filter((e) => e.st !== 'done').length, '건', `긴급 ${EXC.filter((e) => e.st !== 'done' && e.sev === 1).length}건`, ''], ['todo', '기한 지난 업무', over, '건', '오늘 기준', over ? 'bad' : '']];
        return `<div class="pk">${T.map(([g, n, v, u, sub, c]) => `<button type="button" class="pk-t ${c}" data-pa="goto" data-v="${g}"><span>${n}</span><b>${v}<small>${u}</small></b><em>${sub}</em></button>`).join('')}</div>`; },
      appr: (full) => { const L0 = INBOX.filter((x) => x.st === 'wait' && ['ap', 'rq'].includes(x.ty)).sort((a, b) => a.pri - b.pri);
        return L0.length ? `<ul class="pl">${L0.slice(0, rowsN(full)).map((x) => `<li><div class="pl-m"><b>${x.pri === 1 ? '<span class="tag bad">긴급</span>' : ''}${esc(x.t)}</b><small>${TY[x.ty][0]} · ${esc(x.from)}${x.amt ? ` · ${n0(x.amt)}원` : ''}</small></div>
          <span class="pl-a"><button type="button" class="btn btn-s btn-p" data-pa="ok" data-v="${x.id}">승인</button><button type="button" class="btn btn-s" data-pa="rej" data-v="${x.id}">반려</button></span></li>`).join('')}</ul>${more(L0.length, full, 'appr')}`
          : '<p class="pt-none">대기 중인 결재가 없습니다</p>'; },
      today: (full) => { const L0 = TASKS.filter((t) => t.d <= TODAY && (!t.done || t.d === TODAY)).sort((a, b) => a.done - b.done || a.d - b.d);
        return `<ul class="pl ck">${L0.slice(0, rowsN(full)).map((t) => `<li class="${t.done ? 'dn' : ''}"><label><input type="checkbox" data-pa="done" data-v="${t.id}"${t.done ? ' checked' : ''}><span class="pl-m"><b>${esc(t.t)}</b><small>${t.d < TODAY ? `<span class="tag bad">기한 ${t.d}일 지남</span>` : '오늘'} · ${esc(t.who)}</small></span></label></li>`).join('') || '<li class="pt-none">오늘 업무가 없습니다</li>'}</ul>${more(L0.length, full, 'today')}`; },
      recent: () => `<ul class="pl lk">${[['recon', '입금 대사', '12/09 10:12'], ['approval', '결재선 · 단계 결재', '12/09 09:40'], ['md3', '주문 · 출고 관리', '12/08 17:22'], ['query', '직원 대상 추출', '12/08 15:03']].slice(0, mob() ? 3 : 4).map(([k, n, t]) => `<li><a href="#${k}"><span class="pl-m"><b>${n}</b><small>${t}</small></span>${I('right')}</a></li>`).join('')}</ul>`,
      fav: () => `<ul class="pl lk">${FAV.map((f, i) => `<li><button type="button" class="ib star${f[2] ? ' on' : ''}" data-pa="star" data-v="${i}" aria-pressed="${f[2]}" aria-label="${f[1]} 즐겨찾기">${I(f[2] ? 'star-fill' : 'star')}</button><a href="#${f[0]}"><span class="pl-m"><b>${f[1]}</b></span>${I('right')}</a></li>`).join('')}</ul>`,
      prog: () => { const all = TASKS.length, by = (k) => TASKS.filter((t) => (k === '완료' ? t.done : !t.done && t.st === k)).length, pct = Math.round((by('완료') / all) * 100);
        return `<div class="pg"><div class="pg-h"><b>${pct}%</b><span>완료 ${by('완료')} / 전체 ${all}건</span></div><div class="pg-bar">${['완료', '진행', '대기'].map((k) => `<i class="${{ 완료: 'c', 진행: 'p', 대기: 'w' }[k]}" style="flex:${by(k) || 0.0001}" title="${k} ${by(k)}건"></i>`).join('')}</div>
          <ul class="pg-l">${['완료', '진행', '대기'].map((k) => `<li><i class="${{ 완료: 'c', 진행: 'p', 대기: 'w' }[k]}"></i>${k}<b>${by(k)}</b></li>`).join('')}</ul></div>`; },
      sales: (full) => { const M = [['7월', 38.2, 40], ['8월', 36.9, 40], ['9월', 41.5, 41], ['10월', 44.8, 42], ['11월', 43.1, 42], ['12월*', 36.1, 42]], mx = 50, m = M[s.sm];
        return `<div class="sl"><div class="sl-c" role="group" aria-label="월별 매출 (억 원)">${M.map(([n, v, g], i) => `<button type="button" class="sl-b${i === s.sm ? ' on' : ''}" data-pa="sm" data-v="${i}" aria-pressed="${i === s.sm}" aria-label="${n} 매출 ${v}억 · 목표 ${g}억"><span class="sl-g" style="height:${(g / mx) * 100}%"></span><span class="sl-v${v < g ? ' lo' : ''}" style="height:${(v / mx) * 100}%"></span><small>${n}</small></button>`).join('')}</div>
          <p class="sl-d"><b>${m[0]}</b> 매출 ${m[1]}억 · 목표 ${m[2]}억 · 달성 ${Math.round((m[1] / m[2]) * 100)}%${m[1] < m[2] ? ' <span class="tag warn">목표 미달</span>' : ''}</p>${full ? `<p class="pt-sub">* 12월은 8일까지 집계 · 가상 데이터</p>` : ''}</div>`; },
      stock: (full) => { const L0 = ITEMS.slice().sort((a, b) => a.q / a.safe - b.q / b.safe);
        return `<div class="st-l" role="listbox" aria-label="재고 품목 (선택하면 재고 조치 · 미처리 업무가 연동)">${L0.slice(0, full ? 99 : mob() ? 3 : 6).map((x) => { const r = Math.min(1, x.q / x.safe), tg = x.ord === 'ok' ? '<span class="tag ok">발주 진행</span>' : x.ord === 'req' ? '<span class="tag br">승인 대기</span>' : low(x) ? `<span class="tag ${r < 0.34 ? 'bad' : 'warn'}">부족</span>` : '<span class="tag">정상</span>';
          return `<button type="button" role="option" class="st-r${s.sel === x.id ? ' on' : ''}" data-pa="sel" data-v="${x.id}" aria-selected="${s.sel === x.id}"><span class="pl-m"><b>${esc(x.n)}</b><small>${x.id} · ${x.loc}</small></span><span class="st-q"><i style="width:${r * 100}%" class="${low(x) ? (r < 0.34 ? 'bad' : 'warn') : ''}"></i></span><span class="num">${x.q}<small>/${x.safe}</small></span>${tg}</button>`; }).join('')}</div>${more(L0.length, full, 'stock')}`; },
      act: () => { const x = IT(s.sel); if (!x) return `<p class="pt-none">${I('inventory')}재고 현황에서 품목을 고르면<br>조치 내용이 여기에 연동됩니다</p>`;
        const q = recQ(x);
        return `<div class="ac"><dl class="kv"><dt>품목</dt><dd><b>${esc(x.n)}</b> ${x.id}</dd><dt>위치</dt><dd>${x.loc}</dd><dt>현재고</dt><dd class="${low(x) ? 'bad' : ''}">${x.q} / 안전 ${x.safe}</dd><dt>권장 발주</dt><dd><b>${q}</b>개</dd><dt>공급처</dt><dd>${esc(x.sup)} · 최근 입고 ${x.last}</dd></dl>
          <div class="ac-b">${x.ord ? `<span class="tag ${x.ord === 'ok' ? 'ok' : 'br'}">${x.ord === 'ok' ? '발주 승인됨 · 입고 대기' : '발주 승인 대기 · 결재 대기에서 확인'}</span>` : low(x) ? `<button type="button" class="btn btn-p btn-s" data-pa="po" data-v="${x.id}">${I('add')}발주 요청 ${q}개</button>` : '<span class="tag">안전재고 이상 · 조치 불필요</span>'}
          <button type="button" class="btn btn-s" data-pa="cnt" data-v="${x.id}">실사 요청</button></div></div>`; },
      todo: (full) => { const L0 = TASKS.filter((t) => !t.done && (!s.sel || t.it === s.sel)).sort((a, b) => a.d - b.d);
        return `${s.sel ? `<p class="pt-link">${I('link')}${esc(IT(s.sel).n)} 관련 업무만</p>` : ''}<ul class="pl ck">${L0.slice(0, rowsN(full)).map((t) => `<li><label><input type="checkbox" data-pa="done" data-v="${t.id}"><span class="pl-m"><b>${esc(t.t)}</b><small>${t.d < TODAY ? `<span class="tag bad">${TODAY - t.d}일 지남</span>` : `기한 12/${t.d}`} · ${esc(t.who)}</small></span></label></li>`).join('') || '<li class="pt-none">미처리 업무가 없습니다</li>'}</ul>${more(L0.length, full, 'todo')}`; },
      alert: (full) => { const L0 = EXC.filter((e) => e.st !== 'done').sort((a, b) => a.sev - b.sev || b.age - a.age);
        return `<ul class="pl lk">${L0.slice(0, rowsN(full)).map((e) => `<li><button type="button" class="pl-btn" data-pa="exc" data-v="${e.id}"><span class="tag ${SEV[e.sev][0]}">${SEV[e.sev][1]}</span><span class="pl-m"><b>${EX[e.ty][0]} · ${esc(e.t)}</b><small>${esc(e.rule)}${e.st === 'doing' ? ' · 조치 중' : ''}</small></span>${I('right')}</button></li>`).join('')}</ul>${more(L0.length, full, 'alert')}`; },
      cal: () => { const EV = { 9: ['10:00 주간 회의', '15:00 가온유통 미팅'], 10: ['연말 실사 준비'], 12: ['협력사 평가 마감'], 15: ['월 중간 점검'], 18: ['재고 실사'], 24: ['조기 퇴근'], 31: ['연말 결산'] };
        const days = []; for (let i = 0; i < 2; i++) days.push(''); for (let d = 1; d <= 31; d++) days.push(d); // 2026-12-01 = 화요일
        return `<div class="cl"><div class="cl-g" role="grid" aria-label="2026년 12월">${['일', '월', '화', '수', '목', '금', '토'].map((w) => `<span class="cl-w">${w}</span>`).join('')}${days.map((d) => (d ? `<button type="button" class="cl-d${d === s.cal ? ' on' : ''}${d === TODAY ? ' td' : ''}${EV[d] ? ' ev' : ''}" data-pa="cal" data-v="${d}" aria-pressed="${d === s.cal}" aria-label="12월 ${d}일${EV[d] ? ` 일정 ${EV[d].length}건` : ''}">${d}</button>` : '<span></span>')).join('')}</div>
          <ul class="cl-l"><li class="cl-h">12월 ${s.cal}일${s.cal === TODAY ? ' (오늘)' : ''}</li>${(EV[s.cal] || ['일정 없음']).map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`; },
      notice: () => `<ul class="pl nt">${[['연말 재고 실사 일정 안내', '12/08', '12/18(금) 전 점포 재고 실사를 진행합니다. 실사 전날 입고를 마감합니다.'], ['결재 시스템 점검 (12/12 02:00–04:00)', '12/07', '점검 시간 동안 결재 상신 · 승인이 중지됩니다.'], ['신규 상품 등록 기준 변경', '12/05', '바코드 중복 검사가 추가됩니다.']].map(([t, d, b], i) => `<li><button type="button" class="pl-btn" data-pa="nt" data-v="${i}" aria-expanded="${s.open === 'n' + i}"><span class="pl-m"><b>${t}</b><small>${d}</small></span>${I(s.open === 'n' + i ? 'up' : 'down')}</button>${s.open === 'n' + i ? `<p>${b}</p>` : ''}</li>`).join('')}</ul>`,
      proj: () => `<ul class="pj">${[['ERP 재고 모듈 개선', '개발', 72, ''], ['물류 PDA 교체', '설계', 35, '지연'], ['협력사 포털 개편', '테스트', 88, ''], ['연말 결산 자동화', '분석', 20, '']].map(([n, ph, p, w]) => `<li><span class="pl-m"><b>${n}</b><small>${ph} 단계${w ? ` · <span class="tag bad">${w}</span>` : ''}</small></span><span class="pj-b"><i style="width:${p}%" class="${w ? 'bad' : ''}"></i></span><b class="num">${p}%</b></li>`).join('')}</ul>`,
      quick: () => `<form class="qk" data-pf="quick" novalidate><label>유형<select class="sel" name="ty"><option>업무</option><option>요청</option><option>일정</option></select></label>
          <label><span>제목<em class="req">*</em></span><input class="in" name="t" placeholder="할 일을 입력" autocomplete="off"></label><label>기한<select class="sel" name="d"><option value="9">오늘</option><option value="10">내일</option><option value="13">이번 주</option></select></label>
          <button type="submit" class="btn btn-p btn-s">${I('add')}등록</button></form>`,
      custom: (full) => { const c = s.cust, src = c.src === 'todo' ? TASKS.filter((t) => !t.done).map((t) => ({ t: t.t, d: t.d, who: t.who, hot: t.d < TODAY })) : INBOX.filter((x) => x.st === 'wait').map((x) => ({ t: x.t, d: x.due, who: x.owner, hot: x.pri === 1 }));
        const L0 = src.filter((x) => (!c.mine || x.who === '나') && (!c.d3 || x.d <= TODAY + 3) && (!c.hot || x.hot));
        return `<div class="cu"><select class="sel" data-pc="src" aria-label="목록 원본"><option value="todo"${c.src === 'todo' ? ' selected' : ''}>미처리 업무</option><option value="inbox"${c.src === 'inbox' ? ' selected' : ''}>인박스 대기</option></select>${[['mine', '내 담당'], ['d3', '기한 3일 이내'], ['hot', '긴급 · 지연']].map(([k, n]) => `<button type="button" class="pchip" data-pc="${k}" aria-pressed="${!!c[k]}">${n}</button>`).join('')}<span class="cnt">${L0.length}건</span></div>
          <ul class="pl">${L0.slice(0, rowsN(full)).map((x) => `<li><span class="pl-m"><b>${esc(x.t)}</b><small>${x.hot ? '<span class="tag bad">긴급 · 지연</span>' : ''}기한 12/${x.d} · ${esc(x.who)}</small></span></li>`).join('') || '<li class="pt-none">조건에 맞는 업무가 없습니다</li>'}</ul>`; } };
    const FAV = [['recon', '입금 대사', true], ['inbox', '통합 업무 인박스', true], ['exception', '예외 중심 업무 처리', true], ['matrix', '판매 계획 입력', false], ['md3', '주문 · 출고 관리', false]];

    
    const G = 12;
    const fitH = (id) => { const n = $(`.pt[data-pid="${id}"]`, el); if (!n) return 0; const b = $('.pt-b', n), go = $('.pt-go', n); return 43 + Math.min(b ? b.scrollHeight : 0, 560) + (go ? go.offsetHeight : 0); };
    function geo(W) {
      const cols = COLS[s.dv], U = mob() ? 92 : 108, cw = (W - G * (cols - 1)) / cols, top = Array(cols).fill(0), out = {};
      list.forEach((p) => {
        const w = Math.min(p.w, cols), hp = p.c ? 44 : mob() ? fitH(p.id) || p.h * U : p.h * U + (p.h - 1) * G;
        let bx = 0, by = Infinity; for (let x = 0; x <= cols - w; x++) { const y = Math.max(...top.slice(x, x + w)); if (y < by) { by = y; bx = x; } }
        out[p.id] = { x: Math.round(bx * (cw + G)), y: by, w: Math.round(w * cw + (w - 1) * G), h: hp };
        for (let x = bx; x < bx + w; x++) top[x] = by + hp + G;
      });
      return { out, H: Math.max(0, ...top) - G, cw, U, cols };
    }
    function place(skip) {
      const ws = $('.pw', el); if (!ws) return;
      const g = geo(ws.clientWidth); ws.style.height = `${Math.max(g.H, 120)}px`;
      list.forEach((p) => { const n = $(`.pt[data-pid="${p.id}"]`, ws), o = g.out[p.id]; if (!n || n === skip) return; Object.assign(n.style, { left: `${o.x}px`, top: `${o.y}px`, width: `${o.w}px`, height: `${o.h}px` }); n.classList.toggle('narrow', o.w < 300); });
      return g;
    }

    
    function head(p) {
      const d = PD[p.id], cols = COLS[s.dv], i = list.indexOf(p);
      const tools = s.edit ? `${mob() ? '' : `<button type="button" class="ib" data-pa="w" data-v="-1" aria-label="폭 줄이기"${p.w <= 1 ? ' disabled' : ''} title="폭 −">${I('minus')}</button><span class="pt-sz">${Math.min(p.w, cols)}×${p.h}</span><button type="button" class="ib" data-pa="w" data-v="1" aria-label="폭 늘리기"${p.w >= cols ? ' disabled' : ''} title="폭 +">${I('add')}</button>
          <button type="button" class="ib" data-pa="h" data-v="1" aria-label="높이 바꾸기" title="높이 ${p.h >= 4 ? '1' : p.h + 1}">${I('sort')}</button>`}
          <button type="button" class="ib" data-pa="mv" data-v="-1" aria-label="${d[0]} 위로"${i === 0 ? ' disabled' : ''}>${I('up')}</button><button type="button" class="ib" data-pa="mv" data-v="1" aria-label="${d[0]} 아래로"${i === list.length - 1 ? ' disabled' : ''}>${I('down')}</button>
          <button type="button" class="ib" data-pa="rm" aria-label="${d[0]} 제거" title="제거">${I('close')}</button>`
        : `<button type="button" class="ib" data-pa="rf" aria-label="${d[0]} 새로고침" title="새로고침">${I('refresh')}</button><button type="button" class="ib" data-pa="col" aria-label="${d[0]} ${p.c ? '펼치기' : '접기'}" aria-expanded="${!p.c}" title="${p.c ? '펼치기' : '접기'}">${I(p.c ? 'down' : 'up')}</button><button type="button" class="ib" data-pa="full" aria-label="${d[0]} 전체 화면" title="전체 화면">${I('screen')}</button>`;
      const cnt = { appr: waitN(['ap', 'rq']), alert: EXC.filter((e) => e.st !== 'done').length, todo: TASKS.filter((t) => !t.done && (!s.sel || t.it === s.sel)).length }[p.id];
      return `<div class="pt-h">${s.edit || !mob() ? `<span class="pt-grip" data-grip title="끌어서 위치 변경" aria-hidden="true">${I('grid')}</span>` : ''}<span class="pt-i">${I(d[1])}</span><h3 id="pth-${p.id}">${d[0]}</h3>${cnt !== undefined ? `<span class="pt-n">${cnt}</span>` : ''}<span class="pt-ts">${s.ts[p.id] ? `${s.ts[p.id]} 갱신` : ''}</span><span class="pt-tools">${tools}</span></div>`;
    }
    const body = (p, full) => (s.busy[p.id] ? '<div class="pt-sk"><i></i><i></i><i></i></div>' : B[p.id](full));
    function demoBar() {
      const x = IT(s.dit), st = [
        [`현장 담당 · 재고 현황에서 부족 품목 고르기 (예: ${esc(IT('IT-104').n)})`, (!!s.sel && low(IT(s.sel))) || !!x.ord],
        ['재고 조치 · 미처리 업무가 그 품목 기준으로 함께 바뀜', (!!s.sel && low(IT(s.sel)) && has('act')) || !!x.ord],   // 다음 단계로 갔으면 앞 단계는 완료
        [`재고 조치에서 발주 요청 → 결재(인박스) 생성 · 재고 부족 예외 「조치 중」`, !!x.ord],
        ['관리자 역할로 바꿔 결재 대기 포틀릿에서 승인', x.ord === 'ok'],
        ['현장 담당으로 돌아와 재고 현황 「발주 진행」 확인', x.ord === 'ok' && s.role === 'field']];
      const nx = st.findIndex(([, d]) => !d);
      return `<div class="pt-demo" role="region" aria-label="대표 시연 순서"><ol>${st.map(([t, d], i) => `<li class="${d ? 'done' : i === nx ? 'now' : ''}"><i>${d ? '✓' : i + 1}</i>${t}</li>`).join('')}</ol>
        <div class="pt-demo-b">${s.role !== 'field' && nx < 3 ? '<button type="button" class="btn btn-s btn-p" data-pa="demof">현장 담당으로 시작</button>' : ''}<span class="lab-hint">메뉴를 옮기지 않고 포틀릿 안에서 처리 · 가상 데이터</span></div></div>`;
    }
    const card = (p) => `<section class="pt${p.c ? ' col' : ''}${s.edit ? ' ed' : ''}${(p.id === 'act' || p.id === 'todo') && s.sel ? ' lk' : ''}" data-pid="${p.id}" aria-labelledby="pth-${p.id}">${head(p)}<div class="pt-b">${p.c ? '' : body(p)}</div>
        ${PD[p.id][3] && !s.edit && !p.c ? `<a class="pt-go" href="#${PD[p.id][3][0]}">${PD[p.id][3][1]}${I('right')}</a>` : ''}${s.edit && !mob() && s.dv === 'pc' ? '<span class="pt-rz" data-rz title="끌어서 크기 변경" aria-hidden="true"></span>' : ''}</section>`;
    function draw() {
      const unused = Object.keys(PD).filter((id) => !has(id));
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns">${dvSeg(s.dv)}</div></div>
        <div class="pt-bar"><label class="pt-role"><span>역할</span><select class="sel" data-pr aria-label="역할별 레이아웃">${Object.entries(ROLE).map(([k, n]) => `<option value="${k}"${k === s.role ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          ${s.edit ? `<button type="button" class="btn btn-p" data-pa="edit">${I('check')}편집 완료</button><button type="button" class="btn" data-pa="cat" aria-expanded="${s.cat}">${I('add')}포틀릿 추가 <span class="cnt-chip">${unused.length}</span></button>
            ${mob() ? '' : `<div class="seg" role="group" aria-label="끌어 놓기 방식"><button type="button" data-pa="mode" data-v="insert" aria-pressed="${s.mode === 'insert'}">끼워 넣기</button><button type="button" data-pa="mode" data-v="swap" aria-pressed="${s.mode === 'swap'}">${I('swap')}위치 교환</button></div>`}
            <button type="button" class="btn" data-pa="reset">${I('reset')}기본 레이아웃 복원</button>`
          : `<button type="button" class="btn" data-pa="edit">${I('edit')}${mob() ? '편집' : '배치 편집'}</button><button type="button" class="btn" data-pa="rfa">${I('refresh')}전체 새로고침</button><button type="button" class="btn" data-pa="demo" aria-pressed="${s.demo}">${I('step')}시연 순서</button>`}
          <span class="pt-save" aria-live="polite">${s.saved ? `${I('check')}${s.saved} · ${ROLE[s.role]} · ${DV[s.dv]}` : `${ROLE[s.role]} · ${DV[s.dv]} 배치`}</span></div>
        ${s.cat && s.edit ? `<div class="pt-cat" role="group" aria-label="추가할 수 있는 포틀릿">${Object.keys(PD).map((id) => `<button type="button" class="pchip" data-pa="add" data-v="${id}"${has(id) ? ' disabled' : ''}>${I(PD[id][1])}${PD[id][0]}${has(id) ? ' · 배치됨' : ''}</button>`).join('')}</div>` : ''}
        ${s.demo && !s.edit ? demoBar() : ''}
        ${s.sel ? `<div class="pt-lkbar" role="status">${I('link')}<span>연동 중: <b>${esc(IT(s.sel).n)}</b> (${s.sel}) — 재고 조치 · 미처리 업무가 이 품목 기준으로 바뀝니다${has('act') ? '' : ' · 재고 조치 포틀릿이 없습니다'}</span>${has('act') ? '' : '<button type="button" class="btn btn-s" data-pa="add" data-v="act">재고 조치 추가</button>'}<button type="button" class="btn btn-s" data-pa="unsel">연동 해제</button></div>` : ''}
        <div class="dvf fill" data-dv="${s.dv}"><div class="dvf-in"><div class="pw${s.edit ? ' editing' : ''}" data-cols="${COLS[s.dv]}">${list.map(card).join('')}${list.length ? '' : '<p class="pt-empty">포틀릿이 없습니다 · 배치 편집 → 포틀릿 추가</p>'}</div>
          ${s.full ? `<div class="pt-fs" role="dialog" aria-modal="true" aria-labelledby="ptfs-h"><div class="pt-h"><span class="pt-i">${I(PD[s.full][1])}</span><h3 id="ptfs-h">${PD[s.full][0]}</h3><span class="pt-tools"><button type="button" class="ib" data-pa="rf" data-pid="${s.full}" aria-label="새로고침">${I('refresh')}</button><button type="button" class="btn btn-s" data-pa="fsx">${I('close')}닫기</button></span></div><div class="pt-b">${body({ id: s.full }, true)}</div>${PD[s.full][3] ? `<a class="pt-go" href="#${PD[s.full][3][0]}">${PD[s.full][3][1]}${I('right')}</a>` : ''}</div>` : ''}</div></div>`;
      place();
      if (s.full) { const b = $('.pt-fs [data-pa="fsx"]', el); if (b) b.focus(); }
    }
    function redraw(ids) { if (s.full) return draw(); ids.forEach((id) => { const n = $(`.pt[data-pid="${id}"]`, el), p = list.find((x) => x.id === id); if (n && p) { n.outerHTML = card(p); } }); place(); }
    const linked = () => ['kpi', 'appr', 'today', 'todo', 'prog', 'stock', 'act', 'alert', 'custom'].filter(has);

    
    function refresh(id, done) { s.busy[id] = true; redraw([id]); setTimeout(() => { delete s.busy[id]; s.ts[id] = hm(); if (el.isConnected) redraw([id]); if (done) done(); }, 450); }
    function reject(x) {
      api.modal(`${ACT[x.ty][1]} — ${x.id}`, `<div class="fm"><p class="lab-hint" style="grid-column:1/-1">${esc(x.t)}</p><label for="rjM">${ACT[x.ty][1]} 사유<span class="req">*</span></label><input id="rjM" class="in" placeholder="사유를 입력하세요 (필수)"></div>`, (Lr) => {
        const m = $('#rjM', Lr); if (!m.value.trim()) { m.classList.add('err'); m.focus(); return false; }
        decide(x, false, m.value.trim()); draw(); api.toast(`${x.id} ${ACT[x.ty][1]} · 사유 기록`); return true; }, ACT[x.ty][1]);
    }
    el.addEventListener('click', (e) => {
      const dvb = e.target.closest('[data-dv]'); if (dvb && dvb.closest('.dv-seg')) { persist(); s.dv = dvb.dataset.dv; s.full = ''; list = L(); persist(); s.saved = ''; draw(); return; }
      const pc = e.target.closest('[data-pc]'); if (pc && pc.tagName === 'BUTTON') { s.cust[pc.dataset.pc] = !s.cust[pc.dataset.pc]; persist(); redraw(['custom']); return; }
      const b = e.target.closest('[data-pa]'); if (!b || b.disabled || b.tagName === 'INPUT') return;
      const a = b.dataset.pa, v = b.dataset.v, pn = b.closest('.pt'), id = b.dataset.pid || (pn && pn.dataset.pid), p = list.find((x) => x.id === id);
      if (a === 'edit') { s.edit = !s.edit; s.cat = false; if (!s.edit) persist('배치를 저장했습니다'); draw(); return; }
      if (a === 'cat') { s.cat = !s.cat; draw(); return; }
      if (a === 'mode') { s.mode = v; draw(); return; }
      if (a === 'reset') { list = preset(s.role, dvc(s.dv)); persist(`${ROLE[s.role]} 기본 레이아웃으로 되돌렸습니다`); draw(); return; }
      if (a === 'add') { if (!has(v)) { list.push({ id: v, w: mob() ? 1 : Math.min(2, COLS[s.dv]), h: mob() ? 2 : PD[v][2], c: false }); persist(`${PD[v][0]} 포틀릿을 추가했습니다`); draw(); const n = $(`.pt[data-pid="${v}"]`, el); if (n) n.scrollIntoView({ block: 'nearest' }); } return; }
      if (a === 'rm') { list = list.filter((x) => x !== p); persist(`${PD[id][0]} 포틀릿을 뺐습니다 · 포틀릿 추가에서 다시 넣을 수 있습니다`); draw(); return; }
      if (a === 'mv') { const i = list.indexOf(p), j = i + +v; if (j < 0 || j >= list.length) return; list.splice(i, 1); list.splice(j, 0, p); persist(); draw(); const nb = $(`.pt[data-pid="${id}"] [data-pa="mv"][data-v="${v}"]`, el); if (nb && !nb.disabled) nb.focus(); else { const o = $(`.pt[data-pid="${id}"] [data-pa="mv"]:not([disabled])`, el); if (o) o.focus(); } return; }
      if (a === 'w') { p.w = Math.max(1, Math.min(COLS[s.dv], Math.min(p.w, COLS[s.dv]) + +v)); persist(); redraw([id]); const f = $(`.pt[data-pid="${id}"] [data-pa="w"][data-v="${v}"]`, el); if (f) f.focus(); return; }
      if (a === 'h') { p.h = p.h >= 4 ? 1 : p.h + 1; persist(); redraw([id]); const f = $(`.pt[data-pid="${id}"] [data-pa="h"]`, el); if (f) f.focus(); return; }
      if (a === 'col') { p.c = !p.c; persist(); redraw([id]); const f = $(`.pt[data-pid="${id}"] [data-pa="col"]`, el); if (f) f.focus(); return; }
      if (a === 'full') { s.full = id; draw(); return; }
      if (a === 'fsx') { const f = s.full; s.full = ''; draw(); const x = $(`.pt[data-pid="${f}"] [data-pa="full"]`, el); if (x) x.focus(); return; }
      if (a === 'rf') { refresh(id); return; }
      if (a === 'rfa') { list.forEach((x, i) => setTimeout(() => refresh(x.id), i * 90)); api.toast('모든 포틀릿을 새로고침합니다'); return; }
      if (a === 'goto') { const t = $(`.pt[data-pid="${v}"]`, el); if (t) { t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1200); } else api.toast(`${PD[v][0]} 포틀릿이 배치에 없습니다 · 배치 편집에서 추가하세요`, true); return; }
      if (a === 'ok') { const x = INBOX.find((y) => y.id === v); decide(x, true); if (s.demo) draw(); else redraw(linked()); api.toast(`${x.id} 승인${x.it ? ' · 재고 현황 · 조치에 반영' : ''}`); return; }
      if (a === 'rej') { reject(INBOX.find((y) => y.id === v)); return; }
      if (a === 'demo') { s.demo = !s.demo; draw(); return; }
      if (a === 'demof') { persist(); s.role = 'field'; s.sel = ''; s.full = ''; list = L(); persist(); s.saved = ''; draw(); api.toast('현장 담당 레이아웃 · 재고 현황에서 부족 품목을 고르세요'); return; }
      if (a === 'sel') { s.sel = s.sel === v ? '' : v; if (s.sel && low(IT(s.sel))) s.dit = s.sel; draw(); const r = $(`.st-r[data-v="${v}"]`, el); if (r) r.focus(); return; }
      if (a === 'unsel') { s.sel = ''; draw(); return; }
      if (a === 'po') { const x = IT(v), rid = orderReq(x, recQ(x)); draw(); api.toast(`${rid} 발주 승인 요청 · 결재 대기 · 미처리 업무 · 예외 상태에 반영`); return; }
      if (a === 'cnt') { const x = IT(v); TASKS.unshift({ id: `T-${++tseq}`, t: `${x.n} 재고 실사`, d: 10, who: '재고 담당 A', it: x.id, st: '대기', done: false }); redraw(linked()); api.toast(`${x.n} 실사 요청을 등록했습니다`); return; }
      if (a === 'exc') { sessionStorage.setItem('dp-lab-exc', v); location.hash = 'exception'; return; }
      if (a === 'sm') { s.sm = +v; redraw(['sales']); const f = $(`.sl-b[data-v="${v}"]`, el); if (f) f.focus(); return; }
      if (a === 'cal') { s.cal = +v; redraw(['cal']); const f = $(`.cl-d[data-v="${v}"]`, el); if (f) f.focus(); return; }
      if (a === 'star') { FAV[+v][2] = !FAV[+v][2]; redraw(['fav']); const f = $(`[data-pa="star"][data-v="${v}"]`, el); if (f) f.focus(); return; }
      if (a === 'nt') { s.open = s.open === 'n' + v ? '' : 'n' + v; redraw(['notice']); const f = $(`[data-pa="nt"][data-v="${v}"]`, el); if (f) f.focus(); return; }
    });
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-pr]')) { persist(); s.role = t.value; s.sel = ''; s.full = ''; list = L(); persist(); s.saved = ''; draw(); api.toast(`${ROLE[s.role]} 레이아웃`); return; }
      if (t.matches('[data-pc="src"]')) { s.cust.src = t.value; persist(); redraw(['custom']); return; }
      if (t.matches('[data-pa="done"]')) { const x = TASKS.find((y) => y.id === t.dataset.v); x.done = t.checked; x.st = t.checked ? '완료' : '대기'; redraw(linked().concat(has('prog') ? [] : [])); api.toast(t.checked ? `${x.t} 완료` : `${x.t} 완료 취소`); }
    });
    el.addEventListener('submit', (e) => {
      const f = e.target.closest('[data-pf="quick"]'); if (!f) return; e.preventDefault();
      const t = f.elements.t; if (!t.value.trim()) { t.classList.add('err'); t.focus(); api.toast('제목을 입력하세요', true); return; }
      const d = +f.elements.d.value; TASKS.unshift({ id: `T-${++tseq}`, t: `[${f.elements.ty.value}] ${t.value.trim()}`, d, who: '나', it: '', st: '대기', done: false });
      api.toast(`등록했습니다 · ${d === TODAY ? '오늘의 업무' : '미처리 업무'}에 반영`); redraw(['quick', ...linked()]); const q = $('[data-pf="quick"] [name="t"]', el); if (q) q.focus();
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.full) { e.stopPropagation(); const f = s.full; s.full = ''; draw(); const x = $(`.pt[data-pid="${f}"] [data-pa="full"]`, el); if (x) x.focus(); } });

    
    let dg = null;
    el.addEventListener('pointerdown', (e) => {
      const gp = e.target.closest('[data-grip]'), rz = e.target.closest('[data-rz]');
      if (!gp && !rz) return; if (gp && (mob() || (s.dv !== 'pc' && !s.edit))) return;
      const n = e.target.closest('.pt'), ws = $('.pw', el), r = n.getBoundingClientRect(), wr = ws.getBoundingClientRect();
      dg = { n, id: n.dataset.pid, rz: !!rz, x0: e.clientX, y0: e.clientY, l0: r.left - wr.left, t0: r.top - wr.top, w0: r.width, h0: r.height, order: list.slice(), tg: null, moved: false };
      n.setPointerCapture(e.pointerId); n.classList.add('drag'); e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (!dg) return; const dx = e.clientX - dg.x0, dy = e.clientY - dg.y0; if (Math.abs(dx) + Math.abs(dy) > 4) dg.moved = true;
      const ws = $('.pw', el), p = list.find((x) => x.id === dg.id);
      if (dg.rz) { const g = geo(ws.clientWidth); const w = Math.max(1, Math.min(g.cols, Math.round((dg.w0 + dx + G) / (g.cw + G)))), h = Math.max(1, Math.min(4, Math.round((dg.h0 + dy + G) / (g.U + G))));
        dg.n.style.width = `${Math.max(120, dg.w0 + dx)}px`; dg.n.style.height = `${Math.max(80, dg.h0 + dy)}px`; if (w !== p.w || h !== p.h) { p.w = w; p.h = h; place(dg.n); $('.pt-sz', dg.n) && ($('.pt-sz', dg.n).textContent = `${w}×${h}`); } return; }
      dg.n.style.left = `${dg.l0 + dx}px`; dg.n.style.top = `${dg.t0 + dy}px`;
      const hit = $$('.pt', ws).find((o) => { if (o === dg.n) return false; const r = o.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      $$('.pt.tg', ws).forEach((o) => o !== hit && o.classList.remove('tg'));
      if (!hit) { dg.tg = null; return; }
      dg.tg = hit.dataset.pid; hit.classList.add('tg');
      if (s.mode === 'insert') { const i = list.indexOf(p), j = list.findIndex((x) => x.id === dg.tg); if (i !== j) { list.splice(i, 1); list.splice(j, 0, p); place(dg.n); } }
    });
    const endDrag = (cancel) => {
      if (!dg) return; const { n, id, rz } = dg; n.classList.remove('drag'); $$('.pt.tg', el).forEach((o) => o.classList.remove('tg'));
      if (cancel) { list = dg.order; }
      else if (!rz && s.mode === 'swap' && dg.tg) { const i = list.findIndex((x) => x.id === id), j = list.findIndex((x) => x.id === dg.tg); [list[i], list[j]] = [list[j], list[i]]; }
      const moved = dg.moved, tg = dg.tg; dg = null;
      if (rz) { persist(); redraw([id]); return; }
      place(); if (!cancel && moved) { persist(s.mode === 'swap' && tg ? `${PD[id][0]} ↔ ${PD[tg][0]} 위치 교환` : `${PD[id][0]} 위치를 옮겼습니다`); }
    };
    el.addEventListener('pointerup', () => endDrag(false));
    el.addEventListener('pointercancel', () => endDrag(true));
    document.addEventListener('keydown', function esc0(e) { if (!el.isConnected) { document.removeEventListener('keydown', esc0); return; } if (e.key === 'Escape' && dg) { endDrag(true); api.toast('끌기를 취소했습니다'); } });
    const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (!dg) place(); });
    draw(); ro.observe($('.lab-main') || el);
  }

  
  function sInbox(el, api) {
    const s = { dv: qdv() || 'pc', ty: '', st: 'wait', sort: 'pri', q: '', cur: '', sel: new Set(), auto: true, swipe: false, mo: false, tp: false, md: false };
    const PRI = { 1: ['bad', '긴급'], 2: ['warn', '높음'], 3: ['', '보통'] };
    const STL = { wait: '대기', hold: '보류', ok: '처리됨', rej: '반려 · 보완' };
    const due = (x) => (x.due < TODAY ? `<span class="tag bad">${TODAY - x.due}일 지남</span>` : x.due === TODAY ? '<span class="tag warn">오늘</span>' : `12/${x.due}`);
    const view = () => INBOX.filter((x) => (!s.ty || x.ty === s.ty) && (s.st === 'all' || (s.st === 'done' ? ['ok', 'rej'].includes(x.st) : x.st === s.st)) && (!s.q || x.t.includes(s.q) || x.id.includes(s.q.toUpperCase()) || x.from.includes(s.q)))
      .sort((a, b) => (s.sort === 'pri' ? a.pri - b.pri || a.due - b.due : s.sort === 'due' ? a.due - b.due || a.pri - b.pri : b.rcv.localeCompare(a.rcv)) || (b.star - a.star));
    const canBulk = (x) => ['ap', 'rq'].includes(x.ty) && x.pri !== 1 && x.amt <= 1000000 && x.st === 'wait';
    function detail(x) {
      if (!x) return `<div class="ib-empty">${I('mailbox')}<p>목록에서 업무를 고르세요</p></div>`;
      const done = ['ok', 'rej'].includes(x.st);
      return `<div class="ib-dh">${s.mo ? `<button type="button" class="btn btn-s" data-ia="back">${I('back')}목록</button>` : s.tp ? `<button type="button" class="btn btn-s" data-ia="back" aria-label="상세 닫기">${I('close')}닫기</button>` : ''}<span class="tag ${PRI[x.pri][0]}">${PRI[x.pri][1]}</span><span class="tag">${TY[x.ty][0]}</span><h3>${esc(x.t)}</h3>
          <button type="button" class="ib star${x.star ? ' on' : ''}" data-ia="star" data-v="${x.id}" aria-pressed="${x.star}" aria-label="중요 표시">${I(x.star ? 'star-fill' : 'star')}</button></div>
        <dl class="kv ib-kv"><dt>문서 번호</dt><dd>${x.id}</dd><dt>요청자</dt><dd>${esc(x.from)}</dd><dt>받은 시각</dt><dd>${x.rcv}</dd><dt>기한</dt><dd>${due(x)}</dd>${x.amt ? `<dt>금액</dt><dd><b>${n0(x.amt)}</b>원</dd>` : ''}<dt>담당자</dt><dd>${esc(x.owner)}</dd>${x.kv.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}<dt>상태</dt><dd><span class="tag ${x.st === 'ok' ? 'ok' : x.st === 'rej' ? 'bad' : x.st === 'hold' ? 'warn' : ''}">${STL[x.st]}</span></dd></dl>
        <div class="pn-h"><h3>처리 이력</h3></div><ul class="tl">${x.hist.slice().reverse().map(([t, w, m]) => `<li><time>${t}</time><p><b>${esc(w)}</b> ${esc(m)}</p></li>`).join('')}</ul>
        ${x.link ? `<a class="lab-hint" href="#${x.link}">${I('link')}원래 업무 화면 열기 (결재선 · 단계 결재)</a>` : ''}
        <div class="ib-act">${done ? `<span class="lab-hint">${STL[x.st]} 건입니다</span>` : `<button type="button" class="btn btn-p" data-ia="ok" data-v="${x.id}">${I('approve')}${ACT[x.ty][0]}</button><button type="button" class="btn" data-ia="rej" data-v="${x.id}">${I('reject')}${ACT[x.ty][1]}</button>${x.st === 'hold' ? `<button type="button" class="btn" data-ia="unhold" data-v="${x.id}">보류 해제</button>` : `<button type="button" class="btn" data-ia="hold" data-v="${x.id}">${I('pin')}보류</button>`}<button type="button" class="btn" data-ia="own" data-v="${x.id}">${I('user')}담당자 변경</button>`}</div>`;
    }
    function row(x) {
      const on = s.cur === x.id, ck = s.sel.has(x.id);
      if (s.mo || s.tp) return `<article class="ib-card${on ? ' on' : ''}${x.st !== 'wait' ? ' dim' : ''}" data-ic="${x.id}">${s.tp ? `<input type="checkbox" class="ib-ck" data-ick="${x.id}"${ck ? ' checked' : ''} aria-label="${x.id} 선택">` : ''}<div class="ib-sw"><button type="button" class="btn btn-p btn-s" data-ia="ok" data-v="${x.id}" tabindex="-1">${ACT[x.ty][0]}</button></div><div class="ib-cm" tabindex="0" role="button" aria-label="${esc(x.t)} 열기">
          <div class="r1"><span class="tag ${PRI[x.pri][0]}">${PRI[x.pri][1]}</span><span class="tag">${TY[x.ty][0]}</span>${x.star ? I('star-fill') : ''}<span class="sp"></span>${due(x)}</div><b>${esc(x.t)}</b><small>${esc(x.from)}${x.amt ? ` · ${n0(x.amt)}원` : ''}${x.st !== 'wait' ? ` · ${STL[x.st]}` : ''}</small></div></article>`;
      return `<tr data-ic="${x.id}" class="${on ? 'on' : ''}${x.st !== 'wait' ? ' dim' : ''}"><td class="ctr"><input type="checkbox" data-ick="${x.id}"${ck ? ' checked' : ''} aria-label="${x.id} 선택"></td><td class="ctr"><button type="button" class="ib star${x.star ? ' on' : ''}" data-ia="star" data-v="${x.id}" aria-label="중요">${I(x.star ? 'star-fill' : 'star')}</button></td>
        <td><span class="tag ${PRI[x.pri][0]}">${PRI[x.pri][1]}</span></td><td>${TY[x.ty][0]}</td><td class="strong" title="${esc(x.t)}">${esc(x.t)}</td><td>${esc(x.from)}</td><td class="num">${x.amt ? n0(x.amt) : '—'}</td><td>${due(x)}</td><td>${x.st === 'wait' ? '' : `<span class="tag ${x.st === 'ok' ? 'ok' : x.st === 'rej' ? 'bad' : 'warn'}">${STL[x.st]}</span>`}</td></tr>`;
    }
    function draw(kp) {
      s.mo = s.dv === 'mo'; s.tp = s.dv === 'tp';
      const V = view(), cur = INBOX.find((x) => x.id === s.cur), cnt = (t) => INBOX.filter((x) => x.st === 'wait' && (!t || x.ty === t)).length;
      const bulkN = [...s.sel].map((i) => INBOX.find((x) => x.id === i)).filter(Boolean), okN = bulkN.filter(canBulk).length;
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns">${dvSeg(s.dv)}</div></div>
        <div class="sumbar ib-sum">${[['', '전체 대기', cnt('')], ...Object.entries(TY).map(([k, [n]]) => [k, n, cnt(k)])].map(([k, n, c]) => `<button type="button" class="ib-f${s.ty === k ? ' on' : ''}" data-ity="${k}" aria-pressed="${s.ty === k}"><span>${n}</span><b>${c}</b></button>`).join('')}</div>
        <div class="pn"><div class="cnd"><div class="cf"><label for="ibS">상태</label><select id="ibS" class="sel">${[['wait', '대기'], ['hold', '보류'], ['done', '처리됨'], ['all', '전체']].map(([k, n]) => `<option value="${k}"${s.st === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
          <div class="cf"><label for="ibO">정렬</label><select id="ibO" class="sel">${[['pri', '우선순위'], ['due', '기한'], ['rcv', '받은 순']].map(([k, n]) => `<option value="${k}"${s.sort === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
          <div class="cf"><label for="ibQ">검색</label><input id="ibQ" class="in" placeholder="제목 · 번호 · 요청자" value="${esc(s.q)}"></div>
          <label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.auto}" data-ia="auto" aria-label="처리 후 다음 업무로 이동"></button>처리 후 다음 업무</label>
          ${s.mo ? `<label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.swipe}" data-ia="swipe" aria-label="스와이프 (실험)"></button>스와이프 (실험)</label>` : ''}</div></div>
        <div class="dvf fill" data-dv="${s.dv}"><div class="dvf-in ibx${s.mo ? ' mo' : ''}${s.tp ? ' tpv' : ''}${(s.mo || s.tp) && cur && s.md ? ' det' : ''}">
          <div class="ib-l pn">${s.mo ? '' : `<div class="pn-h"><h3>업무 목록</h3><span class="cnt">Total <b>${V.length}</b></span><div class="tools">${s.sel.size ? `<span class="lab-hint">${s.sel.size}건 선택 · 일괄 가능 ${okN}건</span><button type="button" class="btn btn-s btn-p" data-ia="bulk"${okN ? '' : ' disabled'}>${I('approve')}선택 일괄 승인</button>` : '<span class="lab-hint">일괄 승인: 100만 원 이하 · 긴급 아님 · 결재/승인 요청만</span>'}</div></div>`}
            ${s.mo || s.tp ? `<div class="ib-cards">${V.map(row).join('') || '<p class="pt-none">해당 업무가 없습니다</p>'}</div>`
              : `<div class="gd-wrap"><table class="gd ib-gd"><thead><tr><th class="ctr" style="width:36px"><input type="checkbox" data-ick="all" aria-label="모두 선택"${V.length && V.every((x) => s.sel.has(x.id)) ? ' checked' : ''}></th><th class="ctr" style="width:36px">중요</th><th style="width:56px">우선</th><th style="width:72px">유형</th><th>제목</th><th style="width:96px">요청자</th><th class="num" style="width:84px">금액</th><th style="width:74px">기한</th><th style="width:62px">결과</th></tr></thead>
              <tbody>${V.map(row).join('') || '<tr class="empty"><td colspan="9">해당 업무가 없습니다</td></tr>'}</tbody></table></div>`}</div>
          <div class="ib-d pn">${detail(cur)}</div></div></div>
        <div class="pn"><div class="pn-h"><h3>처리 기록</h3><span class="cnt">${ACTLOG.length}건</span></div><ul class="log box" style="max-height:84px">${ACTLOG.length ? ACTLOG.map((l) => `<li>${esc(l)}</li>`).join('') : '<li class="none">승인 · 반려 · 보류하면 기록됩니다 (가상)</li>'}</ul></div>`;
      if (kp) { const n = $(kp, el); if (n) { n.focus(); if (n.tagName === 'INPUT' && n.type === 'text') { const l = n.value.length; n.setSelectionRange(l, l); } } }
    }
    const next = (id) => { const V = view(); const i = V.findIndex((x) => x.id === id); const n = V.find((x, j) => j > i && x.st === 'wait') || V.find((x) => x.st === 'wait' && x.id !== id); return n ? n.id : ''; };
    function act(x, ok, memo) {
      const nx = s.auto ? next(x.id) : x.id; decide(x, ok, memo); s.sel.delete(x.id);
      s.cur = s.auto && ok !== 'hold' ? nx : (ok === 'hold' && s.auto ? nx : x.id); draw(s.mo ? null : `.ib-act [data-ia="ok"]`);
      api.toast(`${x.id} ${ok === 'hold' ? '보류' : ok ? ACT[x.ty][0] : ACT[x.ty][1]}${s.auto && s.cur && s.cur !== x.id ? ' · 다음 업무로 이동' : ''}`);
    }
    let swiped = false;   // 밀고 뗀 직후의 click 은 상세 열기로 보지 않는다
    el.addEventListener('click', (e) => {
      if (swiped) { swiped = false; if (!e.target.closest('button')) return; }
      const dvb = e.target.closest('.dv-seg [data-dv]'); if (dvb) { s.dv = dvb.dataset.dv; s.md = false; draw(); return; }
      if (s.tp && s.md && e.target.classList.contains('ibx')) { s.md = false; draw(); return; }   // 겹침 패널 바깥(어두운 면)을 누르면 닫기
      const f = e.target.closest('[data-ity]'); if (f) { s.ty = f.dataset.ity; draw(); return; }
      const b = e.target.closest('[data-ia]');
      if (b) {
        const a = b.dataset.ia, x = INBOX.find((y) => y.id === b.dataset.v);
        if (a === 'auto') { s.auto = !s.auto; draw(); return; }
        if (a === 'swipe') { s.swipe = !s.swipe; draw(); api.toast(s.swipe ? '카드를 오른쪽으로 밀면 승인 버튼이 나타납니다 (바로 승인하지 않음)' : '스와이프 끔'); return; }
        if (a === 'back') { s.md = false; draw(); const c = $(`[data-ic="${s.cur}"] .ib-cm`, el); if (c) c.focus(); return; }
        if (a === 'star') { x.star = !x.star; draw(); return; }
        if (a === 'ok') { act(x, true); return; }
        if (a === 'hold') { act(x, 'hold'); return; }
        if (a === 'unhold') { x.st = 'wait'; x.hist.push([`12/09 ${hm()}`, '나', '보류 해제']); draw(); return; }
        if (a === 'rej') { api.modal(`${ACT[x.ty][1]} — ${x.id}`, `<div class="fm"><p class="lab-hint" style="grid-column:1/-1">${esc(x.t)}</p><label for="ibR">사유<span class="req">*</span></label><input id="ibR" class="in" placeholder="사유를 입력하세요 (필수)"></div>`, (Lr) => { const m = $('#ibR', Lr); if (!m.value.trim()) { m.classList.add('err'); m.focus(); return false; } act(x, false, m.value.trim()); return true; }, ACT[x.ty][1]); return; }
        if (a === 'own') { api.modal(`담당자 변경 — ${x.id}`, `<div class="fm"><label for="ibW">새 담당자</label><select id="ibW" class="sel">${OWN.map((o) => `<option${o === x.owner ? ' selected' : ''}>${o}</option>`).join('')}</select><label for="ibM">전달 메모</label><input id="ibM" class="in" placeholder="선택 입력"></div>`, (Lr) => { const w = $('#ibW', Lr).value; if (w === x.owner) return true; x.hist.push([`12/09 ${hm()}`, '나', `담당자 변경 ${x.owner} → ${w}${$('#ibM', Lr).value ? ' · ' + $('#ibM', Lr).value : ''}`]); x.owner = w; ACTLOG.unshift(`${hm()} ${x.id} 담당자 → ${w}`); draw(); api.toast(`${x.id} 담당자를 ${w}(으)로 바꿨습니다`); return true; }, '변경'); return; }
        if (a === 'bulk') { const L0 = [...s.sel].map((i) => INBOX.find((y) => y.id === i)).filter(Boolean), ok = L0.filter(canBulk), no = L0.length - ok.length;
          api.modal('선택 일괄 승인', `<p class="lab-hint">${ok.length}건을 승인합니다.${no ? ` 조건에 맞지 않는 ${no}건(긴급 · 100만 원 초과 · 검토/요청 유형 · 처리됨)은 제외하고 선택 상태로 남깁니다.` : ''}</p><ul class="log box">${ok.map((x) => `<li>${x.id} ${esc(x.t)} · ${x.amt ? n0(x.amt) + '원' : '금액 없음'}</li>`).join('')}</ul>`, () => {
            ok.forEach((x) => { decide(x, true, '일괄'); s.sel.delete(x.id); }); if (ok.some((x) => x.id === s.cur)) s.cur = next(s.cur); draw(); api.toast(`${ok.length}건 일괄 승인${no ? ` · ${no}건 제외` : ''}`); return true; }, `${ok.length}건 승인`); return; }
      }
      const r = e.target.closest('[data-ic]'); if (r && !e.target.closest('input, button')) { s.cur = r.dataset.ic; s.md = true; draw(); if (s.mo || s.tp) { const d = $('.ib-d .btn, .ib-d button', el); if (d) d.focus(); } return; }
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.tp && s.md) { s.md = false; draw(); const c = $(`[data-ic="${s.cur}"] .ib-cm`, el); if (c) c.focus(); return; }
      const c = e.target.closest('.ib-cm'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); s.cur = c.closest('[data-ic]').dataset.ic; s.md = true; draw(); const d = $('.ib-d button', el); if (d) d.focus(); }
      if (!s.mo && e.target.closest('.ib-gd') && ['ArrowDown', 'ArrowUp'].includes(e.key)) { const V = view(), i = V.findIndex((x) => x.id === s.cur), j = Math.max(0, Math.min(V.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); if (V[j]) { e.preventDefault(); s.cur = V[j].id; draw(`tr[data-ic="${s.cur}"] [data-ick]`); } } });
    el.addEventListener('change', (e) => { const t = e.target;
      if (t.id === 'ibS') { s.st = t.value; draw(); } if (t.id === 'ibO') { s.sort = t.value; draw(); }
      if (t.dataset.ick) { if (t.dataset.ick === 'all') { const V = view(); V.forEach((x) => (t.checked ? s.sel.add(x.id) : s.sel.delete(x.id))); } else if (t.checked) s.sel.add(t.dataset.ick); else s.sel.delete(t.dataset.ick); draw(`[data-ick="${t.dataset.ick}"]`); } });
    el.addEventListener('input', (e) => { if (e.target.id === 'ibQ') { s.q = e.target.value.trim(); draw('#ibQ'); } });
    let sw = null;
    el.addEventListener('pointerdown', (e) => { if (!s.mo || !s.swipe) return; const c = e.target.closest('.ib-card'); if (c && !e.target.closest('button')) sw = { c, x0: e.clientX, y0: e.clientY }; });
    el.addEventListener('pointermove', (e) => { if (!sw) return; const dx = e.clientX - sw.x0; if (Math.abs(e.clientY - sw.y0) > 24) { sw = null; return; } $('.ib-cm', sw.c).style.transform = `translateX(${Math.max(0, Math.min(96, dx))}px)`; });
    el.addEventListener('pointerup', (e) => { if (!sw) return; const dx = e.clientX - sw.x0, cm = $('.ib-cm', sw.c); if (Math.abs(dx) > 8) swiped = true; sw.c.classList.toggle('open', dx > 60); cm.style.transform = ''; if (dx > 60) { const b = $('.ib-sw button', sw.c); b.tabIndex = 0; b.focus(); } sw = null; });
    const first = view().find((x) => x.st === 'wait'); s.cur = first ? first.id : '';
    draw();
  }

  
  function sExc(el, api) {
    const s = { dv: ['tl', 'tp'].includes(qdv()) ? qdv() : 'pc', tab: 'open', ty: '', sev: 0, cur: sessionStorage.getItem('dp-lab-exc') || '', own: '' };
    sessionStorage.removeItem('dp-lab-exc');
    const STE = { open: ['bad', '미처리'], doing: ['warn', '조치 중'], done: ['ok', '완료'] };
    const view = () => EXC.filter((e) => (s.tab === 'done' ? e.st === 'done' : e.st !== 'done') && (!s.ty || e.ty === s.ty) && (!s.sev || e.sev === s.sev) && (!s.own || (s.own === '-' ? !e.owner : e.owner === s.own))).sort((a, b) => a.sev - b.sev || b.age - a.age);
    function detail(x) {
      if (!x) return `<div class="ib-empty">${I('check')}<p>왼쪽에서 예외를 고르세요</p></div>`;
      return `<div class="ib-dh"><span class="tag ${SEV[x.sev][0]}">${SEV[x.sev][1]}</span><span class="tag">${EX[x.ty][0]}</span><h3>${esc(x.t)}</h3><span class="tag ${STE[x.st][0]}">${STE[x.st][1]}</span></div>
        <section class="ex-sec"><h4>원인 <small>규칙 기반 감지 · 가상 규칙</small></h4><p class="ex-rule">${I('info')}${esc(x.rule)}${x.age ? ` · ${x.age}일 경과` : ' · 오늘 감지'}</p></section>
        <section class="ex-sec"><h4>관련 데이터 비교</h4><table class="gd"><thead><tr><th>항목</th><th class="num">기준</th><th class="num">실제</th><th class="num">차이</th></tr></thead><tbody>${x.cmp.map(([a, b, c, d]) => `<tr><td class="strong">${esc(a)}</td><td class="num">${esc(b)}</td><td class="num">${esc(c)}</td><td class="num ${/^[−+]/.test(d) ? 'bad' : ''}">${esc(d)}</td></tr>`).join('')}</tbody></table></section>
        <section class="ex-sec"><h4>조치</h4><div class="ex-act">${x.st === 'done' ? '<span class="lab-hint">완료된 예외입니다 · 이력에서 결과를 확인하세요</span>' : x.acts.map(([k, n]) => `<button type="button" class="btn${k === x.acts[0][0] ? ' btn-p' : ''}" data-xa="${k}" data-v="${x.id}">${n}</button>`).join('')}</div>
          <div class="ex-own"><label for="exO">담당자</label><select id="exO" class="sel" data-v="${x.id}"${x.st === 'done' ? ' disabled' : ''}><option value="">미지정</option>${OWN.map((o) => `<option${o === x.owner ? ' selected' : ''}>${o}</option>`).join('')}</select>
          ${x.st === 'done' ? '' : `<label for="exR">처리 결과</label><input id="exR" class="in" placeholder="완료하려면 결과를 적으세요 (필수)" value="${esc(x.res)}"><button type="button" class="btn" data-xa="close" data-v="${x.id}">${I('check')}완료 처리</button>`}</div></section>
        <section class="ex-sec"><h4>이력</h4><ul class="tl">${x.hist.slice().reverse().map(([t, w, m]) => `<li><time>${t}</time><p><b>${esc(w)}</b> ${esc(m)}</p></li>`).join('')}</ul></section>`;
    }
    function draw(kp) {
      const V = view(), cur = EXC.find((x) => x.id === s.cur) || null, opn = EXC.filter((e) => e.st !== 'done');
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns"><span class="lab-hint">${I('info')}감지 규칙은 가상 예시이며 AI 분석이 아닙니다</span>${dvSeg(s.dv, ['pc', 'tl', 'tp'])}</div></div>
        <div class="ex-sum" role="group" aria-label="예외 유형별 현황">${Object.entries(EX).map(([k, [n, ic]]) => { const L0 = opn.filter((e) => e.ty === k), h = L0.filter((e) => e.sev === 1).length;
          return `<button type="button" class="ex-t${s.ty === k ? ' on' : ''}${h ? ' hot' : ''}" data-xty="${k}" aria-pressed="${s.ty === k}"><span>${I(ic)}${n}</span><b>${L0.length}</b>${h ? `<em>긴급 ${h}</em>` : '<em>&nbsp;</em>'}</button>`; }).join('')}</div>
        <div class="pn"><div class="cnd"><div class="cf"><label>심각도</label><div class="seg" role="group" aria-label="심각도">${[[0, '전체'], [1, '긴급'], [2, '높음'], [3, '보통']].map(([k, n]) => `<button type="button" data-xsev="${k}" aria-pressed="${s.sev === k}">${n}${k ? ` ${opn.filter((e) => e.sev === k).length}` : ''}</button>`).join('')}</div></div>
          <div class="cf"><label for="exF">담당자</label><select id="exF" class="sel"><option value="">전체</option><option value="-"${s.own === '-' ? ' selected' : ''}>미지정</option>${OWN.map((o) => `<option${o === s.own ? ' selected' : ''}>${o}</option>`).join('')}</select></div>
          <div class="seg" role="tablist" aria-label="처리 상태">${[['open', `미처리 · 조치 중 ${opn.length}`], ['done', `완료 이력 ${EXC.length - opn.length}`]].map(([k, n]) => `<button type="button" role="tab" data-xtab="${k}" aria-selected="${s.tab === k}" aria-pressed="${s.tab === k}">${n}</button>`).join('')}</div></div></div>
        <div class="dvf fill" data-dv="${s.dv}"><div class="dvf-in"><div class="ex${s.dv === 'tp' ? ' one' : ''}"><div class="pn ex-l"><div class="pn-h"><h3>${s.tab === 'done' ? '완료 이력' : '확인 · 조치가 필요한 업무'}</h3><span class="cnt">Total <b>${V.length}</b> · 심각도 → 경과일 순</span></div>
            <div class="gd-wrap"><table class="gd"><thead><tr><th style="width:62px">심각도</th><th style="width:110px">유형</th><th>대상</th><th style="width:64px" class="num">경과</th><th style="width:100px">담당</th><th style="width:76px">상태</th></tr></thead>
            <tbody>${V.map((x) => `<tr data-xc="${x.id}" class="${x.id === s.cur ? 'on' : ''}" tabindex="0"><td><span class="tag ${SEV[x.sev][0]}">${SEV[x.sev][1]}</span></td><td>${EX[x.ty][0]}</td><td class="strong">${esc(x.t)}<small class="ex-r">${esc(x.rule)}</small></td><td class="num">${x.age ? x.age + '일' : '오늘'}</td><td>${x.owner ? esc(x.owner) : '<span class="tag warn">미지정</span>'}</td><td><span class="tag ${STE[x.st][0]}">${STE[x.st][1]}</span></td></tr>`).join('') || `<tr class="empty"><td colspan="6">${s.tab === 'done' ? '완료한 예외가 없습니다' : '조건에 맞는 예외가 없습니다'}</td></tr>`}</tbody></table></div></div>
          <div class="pn ex-d">${detail(cur)}</div></div></div></div>`;
      if (kp) { const n = $(kp, el); if (n) n.focus(); }
    }
    const log = (x, m) => { x.hist.push([`12/09 ${hm()}`, '나', m]); ACTLOG.unshift(`${hm()} ${x.id} ${m}`); };
    el.addEventListener('click', (e) => {
      const dvb = e.target.closest('.dv-seg [data-dv]'); if (dvb) { s.dv = dvb.dataset.dv; draw(); return; }
      const t = e.target.closest('[data-xty]'); if (t) { s.ty = s.ty === t.dataset.xty ? '' : t.dataset.xty; draw(); return; }
      const v = e.target.closest('[data-xsev]'); if (v) { s.sev = +v.dataset.xsev; draw(); return; }
      const tb = e.target.closest('[data-xtab]'); if (tb) { s.tab = tb.dataset.xtab; s.cur = ''; draw(); return; }
      const b = e.target.closest('[data-xa]');
      if (b) { const x = EXC.find((y) => y.id === b.dataset.v), a = b.dataset.xa;
        if (a === 'close') { const r = $('#exR', el); if (!r.value.trim()) { r.classList.add('err'); r.focus(); api.toast('처리 결과를 입력해야 완료할 수 있습니다', true); return; } x.res = r.value.trim(); x.st = 'done'; if (!x.owner) x.owner = '나'; log(x, `완료 · ${x.res}`); s.cur = (view()[0] || {}).id || ''; draw(); api.toast(`${x.id} 완료 · 완료 이력으로 옮김`); return; }
        if (a === 'recon' || a === 'diff') { log(x, `${a === 'recon' ? '대사' : '변경 비교'} 화면으로 이동`); location.hash = a; return; }
        if (a === 'po') { const it = IT(x.it); if (it && !it.ord) { const rid = orderReq(it, recQ(it)); draw(); api.toast(`${rid} 발주 승인 요청 · 인박스 · 포틀릿에 반영`); } else api.toast('이미 발주 요청이 있습니다', true); return; }
        const M = { mv: '타 창고 이동 요청', renew: '갱신 검토 요청', alert: '담당 부서 알림', remind: '독촉 안내 발송 (가상)', resched: '납기 재조정 요청', insp: '재검수 요청', fix: '데이터 수정 요청', nudge: '결재 독촉 알림 (가상)' };
        x.st = 'doing'; if (!x.owner) x.owner = '나'; log(x, M[a]); draw(`[data-xa="close"]`); api.toast(`${x.id} ${M[a]} · 조치 중`); return; }
      const r = e.target.closest('[data-xc]'); if (r) { s.cur = r.dataset.xc; draw(); }
    });
    el.addEventListener('keydown', (e) => { const r = e.target.closest('[data-xc]'); if (!r) return;
      if (e.key === 'Enter') { s.cur = r.dataset.xc; draw(`[data-xc="${s.cur}"]`); }
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); const n = e.key === 'ArrowDown' ? r.nextElementSibling : r.previousElementSibling; if (n && n.dataset.xc) { s.cur = n.dataset.xc; draw(`[data-xc="${s.cur}"]`); } } });
    el.addEventListener('change', (e) => { const t = e.target;
      if (t.id === 'exF') { s.own = t.value; draw(); }
      if (t.id === 'exO') { const x = EXC.find((y) => y.id === t.dataset.v); const o = x.owner; x.owner = t.value; log(x, `담당자 ${o || '미지정'} → ${t.value || '미지정'}`); draw('#exO'); api.toast(`${x.id} 담당자 지정`); } });
    el.addEventListener('input', (e) => { if (e.target.id === 'exR') { const x = EXC.find((y) => y.id === s.cur); if (x) x.res = e.target.value; e.target.classList.remove('err'); } });
    if (!s.cur) s.cur = (view()[0] || {}).id || '';
    draw();
  }
  const C = [
    { k: 'portlet', no: 'IN01', n: '스마트 포틀릿 워크스페이스', v: 'in', ex: '역할별 업무 워크스페이스', dv: ['PC', 'Tablet', 'Mobile'], ty: ['워크스페이스'],
      ps: '고정된 대시보드는 모든 사용자에게 같은 지표만 보여 주고, 업무를 하려면 메뉴를 다시 찾아 들어가야 한다.',
      df: '지표를 보는 화면이 아니라 사용자가 배치를 구성하고, 포틀릿 안에서 승인 · 조치까지 끝내며, 포틀릿끼리 데이터가 이어진다.',
      ov: '역할(관리자 · 영업 · 현장)별 포틀릿 16종을 골라 배치하고, 재고 부족 품목을 고르면 조치 · 미처리 업무 포틀릿이 그 품목 기준으로 바뀐다. 같은 데이터를 PC · Tablet · Mobile 배치로 확인한다.',
      sc: ['역할 선택 · 기기 보기 · 배치 편집 도구줄', '포틀릿 워크스페이스 (PC 4열 · Tablet 3/2열 · Mobile 1열)', '연동 표시줄 · 포틀릿 추가 목록 · 전체 화면'],
      fn: ['포틀릿 추가 · 제거, 끌어서 위치 변경(끼워 넣기 · 위치 교환), ↑ ↓ 순서 변경', '폭 · 높이 변경 (PC 모서리 끌기 · 버튼)', '접기 · 펼치기, 개별 · 전체 새로고침, 전체 화면', '역할 · 기기별 배치 자동 저장, 기본 레이아웃 복원', '재고 → 조치 → 결재 대기 → 미처리 업무 연동, 포틀릿에서 승인 · 반려 · 발주 요청 · 업무 등록', 'Mobile: 1열 · 요약 · 편집 모드(↑ ↓ · 숨기기)'],
      use: ['그룹웨어 · ERP 첫 화면', '매장 · 현장 관리자 업무 홈', '영업 담당 일일 업무'],
      base: ['Div — 포틀릿 컨테이너 (url 로 포틀릿 Form 재사용)', 'Dataset — 포틀릿 메타 (id · 열 · 폭 · 높이 · 접힘)', 'Button · Static · Grid — 포틀릿 내용'],
      dev: ['좌표 계산 공통 스크립트 (열 · 폭 · 높이 → left · top · width · height)', '끌기 위치 변경 (ondrag · ondragmove · ondrop)', '사용자별 배치 저장 · 복원', '포틀릿 간 이벤트 전달 (공통 함수)'],
      nx: [['포틀릿 컨테이너 · Form 재사용', 'A', 'O', 'O', 'Div.url · set_url'],
        ['끌어서 위치 교환', 'A', 'O', 'O', '공식 포틀릿 예제 sample_div_06 (ondrag · ondragmove · ondrop + Animation)'],
        ['순서 변경 · 다열 재배치', 'B', 'O', 'O', '좌표 계산 공통 스크립트 → move() · 예제는 교환만'],
        ['폭 · 높이 변경', 'B', 'O', 'O', 'ondragmove 로 크기 계산 → move() · resize()'],
        ['포틀릿 추가 · 제거', 'A', 'O', 'O', 'new Div · init · addChild · show / removeChild · destroy (17 제거는 문서 확인 불가)'],
        ['이동 애니메이션', 'A', 'O (17.0.0.700+)', 'O', 'nexacro.Animation'],
        ['배치 저장 · 복원', 'B', 'O', 'O', 'setPrivateProfile(기기) · 사용자별 서버 저장은 별도 · Safari 일부 설정 불가'],
        ['역할별 프리셋', 'B', 'O', 'O', 'Dataset 포틀릿 메타 + 서버'],
        ['포틀릿 간 데이터 연동', 'B', 'O', 'O', '부모 Form 공통 함수 · lookup · parent'],
        ['Mobile 터치 끌기', 'C', '확인 불가', 'V24 지원표 O', '실기기 미검증 · ↑ ↓ 버튼 대체(A)'],
        ['기기별 배치 전환', 'B', 'MLM (스크립트로 Layout 추가 불가)', 'MLM · Fluid 21.0.0.500+', '좌표 계산 방식이면 열 수만 바꿔 B'],
        ['실행 중 테마 전환', 'D', '확인 불가', 'themeid 실행 중 변경 불가 (V24)', 'cssclass 교체로 대체(B) 또는 재시작']] },
    { k: 'inbox', no: 'IN02', n: '통합 업무 인박스', v: 'in', ex: '결재 · 승인 · 검토 · 요청 통합', dv: ['PC', 'Tablet', 'Mobile'], ty: ['업무 처리'],
      ps: '결재 · 승인 요청 · 검토 · 부서 요청 · 미처리 업무가 메뉴마다 흩어져 있어, 무엇부터 처리할지 판단하고 화면을 오가는 데 시간이 든다.',
      df: '여러 메뉴의 대기 업무를 한 목록에 모아 우선순위대로 연속 처리한다. 처리하면 다음 업무로 넘어간다.',
      ov: '유형 · 상태 · 우선순위로 업무를 모아 보고, 상세를 확인한 뒤 승인 · 반려 · 보류 · 담당자 변경을 한 화면에서 끝낸다. 일괄 승인은 조건에 맞는 건만 허용한다.',
      sc: ['유형별 대기 건수 (필터)', '조회: 상태 · 정렬 · 검색 · 다음 업무 자동 이동', 'PC · Tablet 가로: 업무 그리드 | 상세 · 이력 · 처리 버튼', 'Tablet 세로: 전체 폭 카드(체크로 일괄 처리) + 오른쪽 겹침 상세', 'Mobile: 카드 목록 → 상세 (스와이프는 선택 · 실험)'],
      fn: ['우선순위 · 기한 · 받은 순 정렬, 유형 필터', '승인 · 반려(사유 필수) · 보류 · 보류 해제', '처리 후 다음 업무 자동 이동', '일괄 승인 (100만 원 이하 · 긴급 아님 · 결재/승인 요청만, 나머지는 제외 안내)', '담당자 변경 · 중요 표시 · 처리 이력', '원래 업무 화면 열기 (결재선)'],
      use: ['팀장 · 관리자 결재 처리', '구매 · 권한 승인', '부서 간 요청 처리'],
      base: ['Grid — 업무 목록 · 체크 컬럼', 'Dataset — 유형 · 상태 filter · 정렬', 'Div — 상세 영역', 'PopupDiv — 반려 사유 · 담당자 변경'],
      dev: ['여러 업무 원천을 하나로 모으는 조회 (서버)', '처리 후 다음 행 이동', '일괄 처리 조건 검사', '모바일 카드 목록 (ListView 또는 Div 반복)'],
      nx: [['목록 · 유형 필터 · 정렬', 'A', 'O', 'O', 'Grid · Dataset filter (V24 레퍼런스)'],
        ['승인 · 반려 · 보류', 'A', 'O', 'O', 'Button + transaction (서버)'],
        ['반려 사유 · 담당자 변경 팝업', 'A', 'O', 'O', 'PopupDiv · showModal (Promise 는 24.0.0.900+)'],
        ['처리 후 다음 업무 이동', 'B', 'O', 'O', 'rowposition 이동 공통 함수'],
        ['일괄 처리 조건 검사', 'B', 'O', 'O', '체크 컬럼 + 조건 검사 스크립트'],
        ['여러 업무 원천 통합 조회', 'B', 'O', 'O', '서버 조회 (업무별 테이블 통합)'],
        ['Mobile 카드 목록', 'A', 'O', 'O', 'ListView (17 · N 모두) · 폭에 따라 formatid 전환 공식 샘플'],
        ['Tablet 세로 겹침 상세', 'A', 'O', 'O', '상세 Div 를 목록 위에 두고 visible 전환 · 반투명 Div 로 바깥 누르면 닫기'],
        ['스와이프 처리', 'D', '확인 불가', '제스처 이벤트 없음 (V24)', 'ontouch* 자체 구현은 C · 버튼 처리가 기본'],
        ['롱터치 메뉴', 'C', '확인 불가', 'ListView oncontextmenu (V24)', '선택 기능']] },
    { k: 'exception', no: 'IN03', n: '예외 중심 업무 처리', v: 'in', ex: '확인 · 조치가 필요한 업무 우선', dv: ['PC', 'Tablet'], ty: ['업무 처리', '데이터 분석'],
      ps: '전체 데이터를 조회한 뒤 사용자가 직접 문제 행을 찾아야 하고, 원인 확인과 조치는 다른 메뉴에서 한다.',
      df: '조회 → 검색이 아니라, 규칙으로 걸러진 예외가 먼저 보이고 원인 · 비교 · 조치 · 결과 기록이 한 화면에서 이어진다.',
      ov: '재고 부족 · 계약 만료 임박 · 미수금 · 납품 지연 · 정산 불일치 · 검수 누락 · 데이터 오류 · 승인 지연을 심각도 순으로 보여 주고, 담당자 지정 · 조치 실행 · 결과 기록까지 처리한다. 대사 · 변경 비교 템플릿과 이어진다.',
      sc: ['유형별 예외 현황 (긴급 건수)', '조회: 심각도 · 담당자 · 미처리/완료 이력', '예외 그리드 | 원인 · 비교 · 조치 · 이력'],
      fn: ['심각도 → 경과일 순 정렬, 유형 · 심각도 · 담당자 필터', '감지 규칙 · 기준 대비 실제 비교', '유형별 조치 실행 (발주 요청 · 독촉 · 갱신 검토 · 재검수 등)', '담당자 지정 · 처리 결과 필수 · 완료 이력', '대사 · 변경 비교 화면으로 이어서 처리'],
      use: ['재고 · 구매 관리', '채권 · 정산', '계약 · 기준정보 관리'],
      base: ['Grid — 예외 목록 · 셀 expr 로 심각도 표시', 'Dataset — filter · 정렬', 'Div — 상세 영역', 'Static · Button — 유형별 현황'],
      dev: ['예외 감지 규칙 (서버 배치 또는 조회 조건)', '유형별 조치 연결', '조치 이력 저장'],
      nx: [['예외 목록 · 심각도 정렬', 'A', 'O', 'O', 'Dataset filter · keystring'],
        ['심각도 · 상태 표시', 'A', 'O', 'O', 'Grid 셀 expr 로 cssclass (17 워크북)'],
        ['유형별 현황 · 필터', 'A', 'O', 'O', 'Button · Static + filter'],
        ['기준 대비 실제 비교', 'A', 'O', 'O', 'Grid · Dataset'],
        ['감지 규칙', 'B', 'O', 'O', '서버 배치 또는 조회 조건 — AI 분석 아님'],
        ['유형별 조치 · 결과 필수 · 이력', 'B', 'O', 'O', '조치별 transaction · 필수 검사 스크립트'],
        ['대사 · 변경 비교 화면 연결', 'B', 'O', 'O', '17: go() 로 값 전달 불가 → AppVariables · Environment Variables']] }];
  const S = { esc, I, n0, $, $$, hm, load, save, TODAY, ITEMS, IT, low, TASKS, INBOX, EXC, ACTLOG, OWN, TY, ACT, mkI, decide, orderReq, DV, qdv, dvSeg, nextI: () => `RQ-2612-${String(++iseq).padStart(3, '0')}`, nextT: () => `T-${++tseq}` };
  window.DPLabIN = { C, S, RUN: { portlet: sPortlet, inbox: sInbox, exception: sExc } };
})();
