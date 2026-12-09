
(() => {
  const P = new URLSearchParams(location.search), root = document.documentElement;
  if (P.get('biz') !== 'public') return;   // 매장형(Cafe · Restaurant · Retail)은 shop.js 가 맡는다
  const SH = window.DPShell; SH.sprite();
  const I = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RES = { p: [1080, 1920, '세로형 1080×1920'], l: [1920, 1080, '가로형 1920×1080'], s: [768, 1024, '소형 768×1024'] };
  const IDLE = 60, WARN = 20, DONE_BACK = 20;

  
  const FLOWS = {
    visit: { n: '방문자 접수', ic: 'person_search', d: '상담 · 서류 제출 방문 접수', steps: ['방문 목적', '정보 입력', '확인', '완료'], go: '접수하기' },
    reserve: { n: '예약 확인', ic: 'event', d: '예약한 방문 체크인', steps: ['예약 조회', '예약 확인', '완료'], go: '체크인' },
    cert: { n: '증명서 발급', ic: 'doc', d: '재직 · 경력 · 수료 증명서', steps: ['증명서 선택', '본인 확인', '발급 옵션', '확인', '완료'], go: '발급하기' },
    status: { n: '신청 내역 확인', ic: 'list', d: '접수 · 발급 처리 상태', steps: ['본인 확인', '신청 내역'], go: '' },
  };
  const PURPOSE = [['상담', 'voc', '계약 · 서비스 상담'], ['서류 제출', 'upload', '계약서 · 증빙 제출'], ['물품 수령', 'inventory', '보관 물품 찾기'], ['기타 문의', 'help', '안내 데스크 연결']];
  const DEPTS = ['고객지원팀', '영업2팀', '총무팀'];
  const RESV = { code: '240815', tail: '5678', name: '김하늘', date: '12월 8일 (화) 14:30', kind: '계약 상담', who: '영업2팀 박서준 대리', place: '3층 상담실 2' };
  const CERTS = [['재직증명서', '무료', 'doc'], ['경력증명서', '무료', 'recent'], ['교육 수료증', '무료', 'check_circle'], ['납부 확인서', '500원', 'money']];
  const USES = ['회사 제출용', '금융기관 제출용', '본인 확인용'];
  const APPS = [{ t: '재직증명서 발급', d: '12월 1일 · 무인 발급 · 1부', st: '완료' }, { t: '방문 예약 · 계약 상담', d: '12월 8일 14:30 · 3층 상담실 2', st: '예약됨' }, { t: '서류 제출 · 거래처 등록', d: '12월 5일 접수 · 담당 총무팀', st: '처리 중' }];
  const AUTH = '482915';

  
  const blank = () => ({ name: [], phone: '010', birth: '', resv: '', auth: '', authSent: false, purpose: '', dept: '', cert: '', copies: 1, use: '', agree: false, found: null, err: '' });
  const S = { r: RES[P.get('r')] ? P.get('r') : 'p', big: P.has('big'), low: P.has('low'), hc: P.has('hc'), flow: null, step: 0, d: blank(), fld: null, shift: false, modal: null, idle: 0, doneCd: 0, print: 0, toast: '', ticket: '' };
  const kd = document.getElementById('kd'), stage = document.getElementById('stage');

  
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const VC = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
  const FC = { ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
  const isV = (j) => JUNG.includes(j);
  function compose(arr) {
    let out = '', c = '', v = '', f = [];
    const flush = () => { if (c && v) out += String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f.length === 2 ? FC[f.join('')] : f[0] || '')); else out += c + v; c = ''; v = ''; f = []; };
    for (const j of arr) {
      if (!isV(j)) {
        if (c && v && !f.length && JONG.includes(j)) f = [j];
        else if (c && v && f.length === 1 && FC[f[0] + j]) f = [f[0], j];
        else { flush(); c = j; }
      } else if (c && !v) v = j;
      else if (v && !f.length && VC[v + j]) v = VC[v + j];
      else if (c && v && f.length) { const nc = f.pop(); flush(); c = nc; v = j; }
      else { flush(); v = j; }
    }
    flush(); return out;
  }
  const nameOf = () => compose(S.d.name);
  const fmtPhone = (p) => (p.length > 7 ? `${p.slice(0, 3)}-${p.slice(3, 7)}-${p.slice(7)}` : p.length > 3 ? `${p.slice(0, 3)}-${p.slice(3)}` : p);
  const maskPhone = (p) => (p.length === 11 ? `${p.slice(0, 3)}-****-${p.slice(7)}` : fmtPhone(p));
  const maskName = (n) => (n.length >= 3 ? n[0] + '*'.repeat(n.length - 2) + n[n.length - 1] : n.length === 2 ? `${n[0]}*` : n);
  const phoneOk = () => /^010\d{8}$/.test(S.d.phone);

  
  const KB = [['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'], ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'], ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']];
  const SHIFT = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' };
  const hangulKb = () => `<div class="kb" role="group" aria-label="한글 자판">${KB.map((row, i) => `<div class="row">${i === 2 ? `<button class="fn" data-a="shift" aria-pressed="${S.shift}">쌍자음</button>` : ''}${row.map((j) => { const k = S.shift && SHIFT[j] ? SHIFT[j] : j; return `<button data-a="jamo" data-v="${k}">${k}</button>`; }).join('')}${i === 2 ? `<button class="fn" data-a="bs" aria-label="한 글자 지우기">${I('back')}</button>` : ''}</div>`).join('')}
    <div class="row"><button class="fn" data-a="clr">모두 지우기</button><button class="ok" data-a="fldNext">입력 완료</button></div></div>`;
  const numKp = () => `<div class="kp" role="group" aria-label="숫자 키패드">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-a="num" data-v="${n}">${n}</button>`).join('')}<button class="fn" data-a="clr">모두 지우기</button><button data-a="num" data-v="0">0</button><button class="fn" data-a="bs" aria-label="한 글자 지우기">${I('back')}</button></div>`;
  const fld = (key, label, val, ph, msg = '') => `<button type="button" class="fld${S.fld === key ? ' on' : ''}${msg ? ' err' : ''}" data-a="fld" data-v="${key}" aria-label="${label}"><span>${label}</span><span class="box">${val ? esc(val) : `<span class="ph">${ph}</span>`}${S.fld === key ? '<i class="caret"></i>' : ''}</span>${msg ? `<span class="msg">${msg}</span>` : ''}</button>`;
  const tile = (act, v, ic, b, sp, on, big) => `<button type="button" class="tile${on ? ' on' : ''}${big ? ' big' : ''}" data-a="${act}" data-v="${esc(v)}" aria-pressed="${!!on}">${I(ic)}<b>${b}</b>${sp ? `<span>${sp}</span>` : ''}</button>`;
  const privacy = `<div class="note-k">${I('lock')}<span>입력한 개인정보는 처리가 끝나거나 처음 화면으로 돌아가면 바로 지웁니다. 화면에는 가려서 표시합니다.</span></div>`;
  const keypadFor = (k) => (k === 'name' ? hangulKb() : numKp());
  const twoCol = (left, right) => (S.r === 'l' ? `<div class="km two"><div class="col">${left}</div><div class="col"><span class="spacer"></span>${right}</div></div>` : `<div class="km">${left}<span class="spacer"></span>${right}</div>`);

  
  function homeHtml() {
    const tiles = `<div class="tiles${S.low && S.r !== 'l' ? '' : ' grow'}">${Object.entries(FLOWS).map(([k, f]) => tile('start', k, f.ic, f.n, f.d, false, true)).join('')}</div>`;
    const hero = `<div class="hero-k"><small>DevPack 고객센터 · 무인 안내</small><b>원하시는 업무를 선택해 주세요</b><span>화면을 눌러 시작합니다 · 도움이 필요하면 직원 호출을 누르세요</span></div>`;
    const help = `<button type="button" class="note-k" data-a="toast" data-v="직원을 호출했습니다 (시연)" style="width:100%;text-align:left">${I('bell')}<span><b>직원 호출</b> · 접수 창구 직원이 도와드립니다</span></button>`;
    return S.r === 'l' ? `<div class="km two"><div class="col"><h1>안녕하세요,<br><em>DevPack 고객센터</em>입니다</h1><p class="lead">방문 접수부터 증명서 발급까지 이곳에서 바로 처리하세요.</p>${hero}<span class="spacer"></span>${help}</div><div class="col">${tiles}</div></div>`
      : `<div class="km">${S.low ? '' : `<h1>안녕하세요,<br><em>DevPack 고객센터</em>입니다</h1>`}${hero}${tiles}<span class="spacer"></span>${help}</div>`;
  }
  function flowHtml() {
    const f = S.flow, s = S.step, d = S.d;
    if (f === 'visit') {
      if (s === 0) return `<div class="km"><div class="k-q"><h1>방문 목적을 선택해 주세요</h1></div><div class="tiles">${PURPOSE.map(([n, ic, sp]) => tile('pick', `purpose|${n}`, ic, n, sp, d.purpose === n)).join('')}</div>
        <div class="k-q"><p class="lead">방문할 부서</p></div><div class="tiles c3">${DEPTS.map((n) => tile('pick', `dept|${n}`, 'team', n, '', d.dept === n)).join('')}</div></div>`;
      if (s === 1) return twoCol(`<div class="k-q"><h1>정보를 입력해 주세요</h1><p class="lead">이름과 휴대폰 번호로 대기 순서를 알려 드립니다.</p></div><div class="flds">${fld('name', '이름', nameOf(), '이름을 입력하세요')}${fld('phone', '휴대폰 번호', fmtPhone(d.phone), '010-0000-0000', d.phone.length === 11 && !phoneOk() ? '휴대폰 번호를 확인해 주세요' : '')}</div>${privacy}`, keypadFor(S.fld || 'name'));
      if (s === 2) return `<div class="km"><div class="k-q"><h1>접수 내용을 확인해 주세요</h1></div><div class="sum">${[['방문 목적', d.purpose], ['방문 부서', d.dept], ['이름', maskName(nameOf())], ['휴대폰', maskPhone(d.phone)]].map(([a, b]) => `<div class="r"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
        <button type="button" class="agree" role="checkbox" aria-checked="${d.agree}" data-a="agree"><i>${d.agree ? I('check') : ''}</i>개인정보 수집 · 이용에 동의합니다 (필수) — 접수 안내 문자 발송 후 지움</button>${privacy}</div>`;
    }
    if (f === 'reserve') {
      if (s === 0) return twoCol(`<div class="k-q"><h1>예약을 찾아 드릴게요</h1><p class="lead">예약번호 6자리 또는 휴대폰 뒷자리 4자리를 입력하세요.</p></div><div class="flds">${fld('resv', '예약번호 또는 휴대폰 뒷자리', d.resv, '숫자 입력', d.err)}</div>
        <div class="note-k">${I('info')}<span>시연용 — 예약번호 <b>${RESV.code}</b> 또는 휴대폰 뒷자리 <b>${RESV.tail}</b></span></div>`, numKp());
      if (s === 1) { const r = RESV; return `<div class="km"><div class="k-q"><h1>${maskName(r.name)} 님의 예약입니다</h1><p class="lead">내용이 맞으면 체크인을 누르세요.</p></div><div class="sum">${[['일시', r.date], ['상담', r.kind], ['담당', r.who], ['장소', r.place]].map(([a, b]) => `<div class="r"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>${privacy}</div>`; }
    }
    if (f === 'cert') {
      if (s === 0) return `<div class="km"><div class="k-q"><h1>발급할 증명서를 선택해 주세요</h1><p class="lead">발급 수수료는 시연에서 결제하지 않습니다.</p></div><div class="tiles">${CERTS.map(([n, fee, ic]) => tile('pick', `cert|${n}`, ic, n, `수수료 ${fee}`, d.cert === n)).join('')}</div></div>`;
      if (s === 1) return twoCol(`<div class="k-q"><h1>본인 확인</h1><p class="lead">생년월일과 휴대폰 번호를 입력하고 인증번호를 받으세요.</p></div><div class="flds">${fld('birth', '생년월일 6자리', d.birth, '예: 900315')}${fld('phone', '휴대폰 번호', fmtPhone(d.phone), '010-0000-0000')}
        ${d.authSent ? fld('auth', '인증번호 6자리', d.auth, '문자로 받은 번호', d.auth.length === 6 && d.auth !== AUTH ? '인증번호가 맞지 않습니다' : '') : `<button type="button" class="tile" data-a="sendAuth" style="min-height:2.6em;align-items:center;flex-direction:row;justify-content:center"${d.birth.length === 6 && phoneOk() ? '' : ' disabled style="opacity:.45;min-height:2.6em"'}>${I('sms')}<b>인증번호 받기</b></button>`}</div>${privacy}`, numKp());
      if (s === 2) return `<div class="km"><div class="k-q"><h1>발급 옵션</h1></div><div class="sum"><div class="r" style="align-items:center"><span>발급 부수</span><div class="stepper"><button data-a="copies" data-v="-1" aria-label="한 부 줄이기">−</button><b>${d.copies}</b><button data-a="copies" data-v="1" aria-label="한 부 늘리기">+</button></div></div></div>
        <div class="k-q"><p class="lead">용도</p></div><div class="tiles c1">${USES.map((u) => tile('pick', `use|${u}`, 'check_circle', u, '', d.use === u)).join('')}</div></div>`;
      if (s === 3) return `<div class="km"><div class="k-q"><h1>발급 내용을 확인해 주세요</h1></div><div class="sum">${[['증명서', d.cert], ['부수', `${d.copies}부`], ['용도', d.use], ['발급 대상', `${maskPhone(d.phone)} · 생년월일 ${d.birth.slice(0, 2)}****`], ['수수료', `${CERTS.find((c) => c[0] === d.cert)[1]} (시연 — 결제 안 함)`]].map(([a, b]) => `<div class="r"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>${privacy}</div>`;
    }
    if (f === 'status') {
      if (s === 0) return twoCol(`<div class="k-q"><h1>본인 확인</h1><p class="lead">휴대폰 번호와 생년월일로 신청 내역을 찾습니다.</p></div><div class="flds">${fld('phone', '휴대폰 번호', fmtPhone(d.phone), '010-0000-0000')}${fld('birth', '생년월일 6자리', d.birth, '예: 900315')}</div>${privacy}`, numKp());
      if (s === 1) return `<div class="km"><div class="k-q"><h1>신청 내역 ${APPS.length}건</h1><p class="lead">${maskPhone(d.phone)} 님 · 최근 30일</p></div>${APPS.map((a) => `<div class="res"><div class="t"><b>${a.t}</b><span class="chip ${a.st === '완료' ? 'ok' : a.st === '처리 중' ? 'warn' : 'br'}">${a.st}</span></div><div class="d">${a.d}</div></div>`).join('')}<span class="spacer"></span>${privacy}</div>`;
    }
    return '';
  }
  function doneHtml() {
    const f = S.flow;
    const msg = { visit: ['접수되었습니다', '대기번호', S.ticket, '예상 대기 8분 · 3번 창구에서 불러 드립니다'], reserve: ['체크인되었습니다', '상담실', '3층 · 2', '14:30에 담당자가 안내해 드립니다'],
      cert: S.print < 100 ? ['증명서를 출력하고 있습니다', '발급번호', S.ticket, '잠시만 기다려 주세요'] : ['발급이 끝났습니다', '발급번호', S.ticket, '아래 출력구에서 증명서를 꺼내 가세요'] }[f];
    return `<div class="km"><div class="done-k"><div class="ok">${I(f === 'cert' && S.print < 100 ? 'time' : 'check')}</div><h1>${msg[0]}</h1><div class="ticket"><small>${msg[1]}</small><b>${msg[2]}</b><span>${msg[3]}</span></div>
      ${f === 'cert' ? `<div class="prog" role="progressbar" aria-valuenow="${S.print}" aria-valuemin="0" aria-valuemax="100"><i style="width:${S.print}%"></i></div>` : ''}
      <p class="back-cd">${S.doneCd}초 뒤 처음 화면으로 돌아갑니다 · 입력한 개인정보는 지웠습니다</p></div></div>`;
  }

  
  const isDone = () => S.flow && S.flow !== 'status' && S.step === FLOWS[S.flow].steps.length - 1;
  function canNext() {
    const f = S.flow, s = S.step, d = S.d;
    if (f === 'visit') return [!!(d.purpose && d.dept), compose(d.name).length >= 2 && phoneOk(), d.agree][s];
    if (f === 'reserve') return s === 0 ? d.resv.length === 4 || d.resv.length === 6 : true;
    if (f === 'cert') return [!!d.cert, d.authSent && d.auth === AUTH && d.birth.length === 6 && phoneOk(), !!d.use && d.copies >= 1, true][s];
    if (f === 'status') return s === 0 ? phoneOk() && d.birth.length === 6 : false;
    return false;
  }
  function render() {
    const [w, h] = RES[S.r];
    kd.className = `r-${S.r}${S.big ? ' big' : ''}${S.low && S.r !== 'l' ? ' low' : ''}${S.hc ? ' hc' : ''}`;
    kd.style.width = `${w}px`; kd.style.height = `${h}px`;
    const now = new Date(), hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const fl = S.flow && FLOWS[S.flow], done = isDone();
    const head = `<header class="kh"><div class="logo"><span class="mk">D</span>DevPack <small>고객센터</small></div>
      <div class="a11y" role="group" aria-label="접근성"><button data-a="big" aria-pressed="${S.big}">${I('view_card')}큰 글씨</button><button data-a="hc" aria-pressed="${S.hc}">${I('theme')}고대비</button>${S.r !== 'l' ? `<button data-a="low" aria-pressed="${S.low}">${I('arrow_down')}낮은 화면</button>` : ''}</div>
      <div class="clock"><b>${hm}</b>12월 8일 화요일</div></header>`;
    const steps = fl ? `<nav class="steps" aria-label="진행 단계">${fl.steps.map((n, i) => `${i ? `<span class="bar${i <= S.step ? ' done' : ''}"></span>` : ''}<span class="st${i < S.step ? ' done' : ''}${i === S.step ? ' cur' : ''}"${i === S.step ? ' aria-current="step"' : ''}><i>${i < S.step ? '✓' : i + 1}</i>${S.r === 's' && i !== S.step ? '' : n}</span>`).join('')}<span class="cnt">${fl.n} · ${S.step + 1}/${fl.steps.length}</span></nav>` : '';
    const main = !S.flow ? homeHtml() : done ? doneHtml() : flowHtml();
    const last = S.flow && S.step === fl.steps.length - 2;
    const foot = !S.flow ? '' : done ? `<footer class="kf" style="grid-template-columns:1fr"><button class="next" data-a="home">${I('home')}처음 화면으로</button></footer>`
      : `<footer class="kf"><button data-a="home">${I('home')}홈</button><button data-a="prev">${I('back')}이전</button><button class="cancel" data-a="cancel">${I('close')}취소</button>${S.flow === 'status' && S.step === 1 ? `<button class="next" data-a="home">${I('check')}확인 완료</button>` : `<button class="next" data-a="next"${canNext() ? '' : ' disabled'}>${last && fl.go ? fl.go : '다음'}${I('right')}</button>`}</footer>`;
    let modal = '';
    if (S.modal === 'cancel') modal = `<div class="kmd-dim"></div><div class="kmd" role="alertdialog" aria-modal="true"><div class="ic-w">${I('warning')}</div><b>진행을 취소할까요?</b><p>지금까지 입력한 정보는 모두 지웁니다.</p><div class="bt"><button data-a="mclose">계속 진행</button><button class="p" data-a="home">취소하기</button></div></div>`;
    if (S.modal === 'idle') modal = `<div class="kmd-dim"></div><div class="kmd" role="alertdialog" aria-modal="true"><div class="ic-w">${I('time')}</div><b>계속 이용하시나요?</b><div class="cd">${Math.max(0, IDLE - S.idle)}</div><p>시간이 지나면 입력한 개인정보를 지우고 처음 화면으로 돌아갑니다.</p><div class="bt"><button data-a="home">처음으로</button><button class="p" data-a="mclose">계속 이용</button></div></div>`;
    kd.innerHTML = head + steps + main + foot + modal + (S.toast ? `<div class="ktoast" role="status">${I('check_circle-fill')}<span>${esc(S.toast)}</span></div>` : '');
    strip(); fit();
  }
  function fit() {
    const [w, h] = RES[S.r], sw = stage.clientWidth - 64, sh = stage.clientHeight - 64;
    kd.style.transform = `translate(-50%, -50%) scale(${Math.min(sw / w, sh / h, 1)})`;
  }
  function strip() {
    SH.strip({ prod: 'kiosk', res: Object.entries(RES).map(([k, [, , l]]) => [k, l]), resCur: S.r,
      tpl: [['home', '홈 · 서비스 선택'], ...Object.entries(FLOWS).map(([k, f]) => [k, f.n])], tplCur: S.flow || 'home',
      extra: `<label class="sc-sel"><span>업종</span><select data-sc="biz" aria-label="업종">${[['cafe', 'Cafe · 카페'], ['food', 'Restaurant · 버거'], ['retail', 'Retail · 편의점'], ['public', 'Public Service · 공공']].map(([k, l]) => `<option value="${k}"${k === 'public' ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` + '<button class="sc-btn" data-a="idleTest" title="업무 화면에서 눌러 보세요">미사용 복귀 시험</button>', badge: '신규 설계 · 납품 실적 아님', note: '가상 데이터 · 실제 기기 · 프린터 · 결제 연동 없음',
      on: (k, v) => { if (k === 'style') render(); if (k === 'res') { S.r = v; render(); } if (k === 'tpl') { if (v === 'home') goHome(''); else H.start(v); } if (k === 'biz' && v !== 'public') location.href = SH.href(`kiosk.html?biz=${v}&r=${S.r}`); } });
  }

  
  let toastT;
  const toast = (m) => { S.toast = m; render(); clearTimeout(toastT); toastT = setTimeout(() => { S.toast = ''; render(); }, 2600); };
  function goHome(reason) { S.flow = null; S.step = 0; S.d = blank(); S.fld = null; S.modal = null; S.idle = 0; S.shift = false; S.print = 0; render(); if (reason) toast(reason); }
  const firstFld = () => ({ 'visit|1': 'name', 'reserve|0': 'resv', 'cert|1': 'birth', 'status|0': 'phone' }[`${S.flow}|${S.step}`] || null);
  function enterStep() {
    S.fld = firstFld(); S.d.err = '';
    if (isDone()) {
      S.ticket = S.flow === 'visit' ? `A-0${27 + Math.floor(Math.random() * 9)}` : `C-${String(Date.now()).slice(-6)}`;
      S.d = blank(); S.doneCd = DONE_BACK;                    // 완료 화면에 들어오면 개인정보부터 지운다
      if (S.flow === 'cert') { S.print = 0; const t = setInterval(() => { S.print = Math.min(100, S.print + 10); if (S.print >= 100) clearInterval(t); if (isDone()) render(); }, 300); }
    }
    render();
  }
  const H = {
    start: (v) => { S.flow = v; S.step = 0; S.d = blank(); enterStep(); },
    home: () => goHome(S.flow ? '입력한 정보를 지우고 처음 화면으로 돌아왔습니다' : ''),
    prev: () => { if (S.step === 0) goHome(); else { S.step--; enterStep(); } },
    cancel: () => { S.modal = 'cancel'; render(); }, mclose: () => { S.modal = null; S.idle = 0; render(); },
    next: () => {
      if (!canNext()) return;
      if (S.flow === 'reserve' && S.step === 0) { if (S.d.resv !== RESV.code && S.d.resv !== RESV.tail) { S.d.err = '예약을 찾지 못했습니다. 번호를 확인해 주세요'; render(); return; } }
      S.step++; enterStep();
    },
    pick: (v) => { const [k, val] = v.split('|'); S.d[k] = val; render(); },
    agree: () => { S.d.agree = !S.d.agree; render(); },
    copies: (v) => { S.d.copies = Math.max(1, Math.min(5, S.d.copies + +v)); render(); },
    fld: (v) => { S.fld = v; render(); },
    fldNext: () => { const order = { visit: ['name', 'phone'], cert: ['birth', 'phone', 'auth'], status: ['phone', 'birth'] }[S.flow] || []; const i = order.indexOf(S.fld); S.fld = order[i + 1] || S.fld; render(); },
    num: (v) => { const k = S.fld; if (!k) return; const max = { phone: 11, birth: 6, auth: 6, resv: 6 }[k]; if (S.d[k].length < max) S.d[k] += v; S.d.err = '';
      if (S.d[k].length === max && k === 'birth' && S.flow !== 'reserve') H.fldNext(); else if (k === 'phone' && S.d.phone.length === 11 && S.flow === 'status') H.fldNext(); else render(); },
    jamo: (v) => { if (compose([...S.d.name, v]).length <= 5) S.d.name.push(v); S.shift = false; render(); },
    shift: () => { S.shift = !S.shift; render(); },
    bs: () => { const k = S.fld; if (k === 'name') S.d.name.pop(); else if (k) S.d[k] = k === 'phone' && S.d.phone.length <= 3 ? S.d.phone.slice(0, -1) : S.d[k].slice(0, -1); render(); },
    clr: () => { const k = S.fld; if (k === 'name') S.d.name = []; else if (k) S.d[k] = k === 'phone' ? '010' : ''; render(); },
    sendAuth: () => { S.d.authSent = true; S.fld = 'auth'; toast(`[시연 문자] DevPack 인증번호 ${AUTH}`); },
    big: () => { S.big = !S.big; render(); }, hc: () => { S.hc = !S.hc; render(); }, low: () => { S.low = !S.low; render(); },
    toast: (v) => toast(v),
    idleTest: () => { if (!S.flow || isDone()) { toast('업무를 하나 시작한 뒤 눌러 보세요'); return; } S.idle = IDLE - 6; S.modal = 'idle'; render(); },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a;
    if (H[a]) { if (a !== 'idleTest') S.idle = 0; H[a](el.dataset.v, el); }
  });
  ['pointerdown', 'keydown'].forEach((t) => document.addEventListener(t, (e) => { if (e.target.closest && e.target.closest('#sc')) return; S.idle = 0; if (S.modal === 'idle') { S.modal = null; render(); } }, true));
  document.addEventListener('keydown', (e) => {
    if (!S.flow || S.modal) return;
    if (/^\d$/.test(e.key) && S.fld && S.fld !== 'name') H.num(e.key);
    else if (e.key === 'Backspace' && S.fld) H.bs();
    else if (e.key === 'Escape') H.cancel();
  });
  setInterval(() => {
    if (!S.flow) { const c = kd.querySelector('.clock b'); if (c) { const n = new Date(); c.textContent = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`; } return; }
    if (isDone()) { S.doneCd--; if (S.doneCd <= 0) goHome(); else { const b = kd.querySelector('.back-cd'); if (b) b.textContent = `${S.doneCd}초 뒤 처음 화면으로 돌아갑니다 · 입력한 개인정보는 지웠습니다`; } return; }
    S.idle++;
    if (S.idle >= IDLE) goHome('오래 사용하지 않아 입력한 정보를 지우고 처음 화면으로 돌아왔습니다');
    else if (S.idle >= IDLE - WARN) { if (S.modal !== 'idle') { S.modal = 'idle'; render(); } else { const c = kd.querySelector('.kmd .cd'); if (c) c.textContent = IDLE - S.idle; } }
  }, 1000);
  window.addEventListener('resize', fit);

  
  const fl0 = P.get('flow');
  if (FLOWS[fl0]) {
    S.flow = fl0; S.step = Math.min(+(P.get('step') || 0), FLOWS[fl0].steps.length - 1);
    if (P.has('demo')) Object.assign(S.d, { name: [...'ㄱㅣㅁㅎㅏㄴㅡㄹ'], phone: '01012345678', birth: '900315', resv: RESV.code, purpose: '상담', dept: '영업2팀', cert: '재직증명서', use: '회사 제출용', authSent: true, auth: AUTH, agree: true });
    const keep = S.d; enterStep(); if (!isDone()) S.d = keep; render();
  } else render();
})();
