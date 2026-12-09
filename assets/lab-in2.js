
(() => {
  const X = window.DPLabIN; if (!X || !X.S) return;
  const S = X.S, { esc, I, n0, $, hm, load, save, TODAY, ITEMS, IT, INBOX, EXC, ACTLOG, OWN, mkI, decide, DV, qdv, dvSeg } = S;
  const lg = (m) => ACTLOG.unshift(`${hm()} ${m}`);
  const num = (v) => { const n = Number(String(v ?? '').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : NaN; };
  const day = (v) => { const m = String(v || '').match(/^12\/(\d{1,2})$/); return m ? +m[1] : NaN; };   // 가상 일정은 12월 일자 (12/dd)
  const STG = [['draft', '계약 작성', '나'], ['rev', '검토', '법무팀 정○○'], ['apr', '승인', '팀장 김○○'], ['po', '발주', '구매 담당 D'], ['dlv', '납품', '공급사'], ['insp', '검수', '재고 담당 A'], ['set', '정산', '재무 담당 C']];
  const REQ = {
    draft: [['t', '계약명', 'text'], ['sup', '거래처', 'text'], ['price', '단가(원)', 'num'], ['qty', '계약 수량', 'num'], ['pay', '결제 조건', 'text']],
    rev: [['c1', '단가 · 수량 확인', 'chk'], ['c2', '계약 조항 확인', 'chk'], ['memo', '검토 의견', 'area']],
    apr: [],
    po: [['qty', '발주 수량', 'num', '계약 수량 이하'], ['due', '납기일', 'day', '12/dd · 오늘 이후']],
    dlv: [['qty', '납품 수량', 'num', '발주 수량 이하'], ['date', '납품일', 'day', '12/dd']],
    insp: [['ok', '합격 수량', 'num'], ['ng', '불량 수량', 'num', '합격 + 불량 = 납품 수량'], ['note', '불량 내용', 'area', '불량이 있으면 필수']],
    set: [['evid', '세금계산서 확인', 'chk'], ['pdate', '지급 예정일', 'day', '12/dd']] };
  const DOCS = { draft: ['계약서 초안'], rev: ['검토 의견서'], apr: ['품의서'], po: ['발주서'], dlv: ['거래명세서'], insp: ['검수 확인서'], set: ['세금계산서', '지급 요청서'] };
  const mkP = (id, t, sup, price, qty, pay, cur, dues, v, h) => ({ id, t, sup, price, qty, pay, cur, dues, v, d: {}, h, own: STG.map((x) => x[2]), apr: '' });
  const PROC = [
    mkP('CT-2612-031', '2027 생수 공급 계약', '가온유통', 450, 2000, '월말 마감 · 익월 10일', 3, [1, 3, 5, 10, 16, 17, 24],
      { draft: { t: '2027 생수 공급 계약', sup: '가온유통', price: 450, qty: 2000, pay: '월말 마감 · 익월 10일' }, rev: { c1: true, c2: true, memo: '지체상금 조항 보완 확인' }, apr: { by: '팀장 김○○' } },
      [['12/01', '나', '계약 작성'], ['12/03', '법무팀 정○○', '검토 완료 · 지체상금 조항 보완'], ['12/05', '팀장 김○○', '승인']]),
    mkP('CT-2612-027', '즉석밥 PB 납품 계약', '한빛식품', 1200, 400, '납품 후 30일', 4, [1, 2, 3, 4, 7, 9, 18],
      { draft: { t: '즉석밥 PB 납품 계약', sup: '한빛식품', price: 1200, qty: 400, pay: '납품 후 30일' }, rev: { c1: true, c2: true, memo: '이상 없음' }, apr: { by: '팀장 김○○' }, po: { qty: 400, due: '12/07' } },
      [['11/28', '나', '계약 작성'], ['12/02', '법무팀 정○○', '검토 완료'], ['12/03', '팀장 김○○', '승인'], ['12/04', '구매 담당 D', '발주 PO-2612-031 · 400개 · 납기 12/07']]),
    mkP('CT-2612-035', '연말 판촉 상품 공급 계약', '바삭제과', 800, 600, '월말 마감 · 익월 말', 1, [8, 10, 12, 14, 20, 21, 28],
      { draft: { t: '연말 판촉 상품 공급 계약', sup: '바삭제과', price: 800, qty: 600, pay: '월말 마감 · 익월 말' } }, [['12/08', '나', '계약 작성']]),
    mkP('CT-2612-022', '종이컵 정기 공급 계약', '모아상사', 35, 3000, '월말 마감 · 익월 10일', 6, [1, 2, 3, 4, 6, 7, 12],
      { draft: { t: '종이컵 정기 공급 계약', sup: '모아상사', price: 35, qty: 3000, pay: '월말 마감 · 익월 10일' }, rev: { c1: true, c2: true, memo: '이상 없음' }, apr: { by: '팀장 김○○' }, po: { qty: 3000, due: '12/06' }, dlv: { qty: 3000, date: '12/06' }, insp: { ok: 2950, ng: 50, note: '외박스 파손 50개 · 교환 요청' } },
      [['11/27', '나', '계약 작성'], ['12/01', '법무팀 정○○', '검토 완료'], ['12/02', '팀장 김○○', '승인'], ['12/03', '구매 담당 D', '발주 3,000개'], ['12/06', '모아상사', '납품 3,000개'], ['12/07', '재고 담당 A', '검수 · 합격 2,950 · 불량 50']])];
  let pseq = 35;
  const pDone = (p) => p.cur >= STG.length;
  const late = (p, i) => i === p.cur && p.dues[i] < TODAY;
  function check(p, k, f) {
    const E = [];
    for (const [id, nm, ty] of REQ[k]) {
      const v = f[id];
      if (ty === 'chk') { if (!v) E.push([id, `${nm}을(를) 확인하세요`]); continue; }
      if (ty === 'area' && k === 'insp' && id === 'note') { if (num(f.ng) > 0 && !String(v || '').trim()) E.push([id, '불량이 있으면 내용을 적어야 합니다']); continue; }
      if (v === undefined || String(v).trim() === '') { E.push([id, `${nm}은(는) 필수입니다`]); continue; }
      if (ty === 'num' && !(num(v) >= 0)) E.push([id, '숫자로 입력하세요']);
      if (ty === 'day' && !(day(v) >= 1 && day(v) <= 31)) E.push([id, '12/dd 형식으로 입력하세요 (예: 12/15)']);
    }
    if (E.length) return E;
    const V = p.v;
    if (k === 'draft' && !(num(f.price) > 0 && num(f.qty) > 0)) E.push(['qty', '단가 · 수량은 0보다 커야 합니다']);
    if (k === 'po') { if (!(num(f.qty) > 0 && num(f.qty) <= p.qty)) E.push(['qty', `1 – ${n0(p.qty)} 사이로 입력하세요 (계약 수량)`]); if (day(f.due) < TODAY) E.push(['due', '납기일은 오늘(12/09) 이후여야 합니다']); }
    if (k === 'dlv' && !(num(f.qty) > 0 && num(f.qty) <= num(V.po.qty))) E.push(['qty', `1 – ${n0(V.po.qty)} 사이로 입력하세요 (발주 수량)`]);
    if (k === 'insp' && num(f.ok) + num(f.ng) !== num(V.dlv.qty)) E.push(['ng', `합격 + 불량이 납품 수량 ${n0(V.dlv.qty)}과 같아야 합니다 (지금 ${n0(num(f.ok) + num(f.ng))})`]);
    if (k === 'apr' && (!p.apr || (INBOX.find((x) => x.id === p.apr) || {}).st !== 'ok')) E.push(['apr', '결재가 승인되어야 다음 단계로 갈 수 있습니다']);
    return E;
  }
  function toApproval(p) {
    const id = S.nextI().replace('RQ', 'AP');
    const x = mkI(id, 'ap', `계약 체결 품의 · ${p.t}`, '나 (프로세스)', `12/09 ${hm()}`, p.dues[2], 2, p.price * p.qty, [['거래처', p.sup], ['계약 금액', `${n0(p.price * p.qty)}원`], ['결제 조건', p.pay]], 'process');
    x.pid = p.id; INBOX.unshift(x); p.apr = id; return id;
  }
  function advance(p, f) {
    const k = STG[p.cur][0];
    p.v[k] = { ...f }; p.d[k] = {};
    const msg = { draft: () => '계약 작성 완료', rev: () => `검토 완료 · ${f.memo}`, apr: () => '결재 승인 확인', po: () => `발주 ${n0(f.qty)}개 · 납기 ${f.due}`, dlv: () => `납품 ${n0(f.qty)}개 (${f.date})`, insp: () => `검수 · 합격 ${n0(f.ok)} · 불량 ${n0(f.ng)}`, set: () => `정산 ${n0(p.price * num(p.v.insp.ok))}원 · 지급 ${f.pdate}` }[k]();
    p.h.push([`12/09 ${hm()}`, k === 'apr' ? p.own[2] : '나', msg]);
    p.cur += 1; lg(`${p.id} ${STG[p.cur - 1][1]} 완료`);
    if (p.cur < STG.length) { p.dues[p.cur] = Math.max(p.dues[p.cur], TODAY + 1); if (STG[p.cur][0] === 'apr') toApproval(p); }
  }
  X.S.PROC = PROC;

  
  function sProc(el, api) {
    const s = { dv: qdv() || 'pc', cur: PROC.find((p) => !pDone(p) && late(p, p.cur))?.id || PROC[0].id, view: -1, f: 'all', err: {} };
    const P = () => PROC.find((p) => p.id === s.cur);
    const stCls = (p, i) => (i < p.cur ? 'done' : i === p.cur ? (late(p, i) ? 'cur late' : 'cur') : '');
    const stTx = (p, i) => (i < p.cur ? '완료' : i === p.cur ? (late(p, i) ? `${TODAY - p.dues[i]}일 지연` : '진행 중') : `12/${p.dues[i]} 예정`);
    const mine = (p) => !pDone(p) && ['나', '구매 담당 D', '재고 담당 A'].includes(p.own[p.cur]);
    const list = () => PROC.filter((p) => s.f === 'all' || (s.f === 'late' ? !pDone(p) && late(p, p.cur) : s.f === 'done' ? pDone(p) : !pDone(p)));
    const field = (p, k, [id, nm, ty, hint], ro) => {
      const v = ro ? (p.v[k] || {})[id] : (p.d[k] || {})[id] ?? '', e = !ro && s.err[id], ida = `pv-${id}`;
      const inp = ro ? `<span class="pv-ro">${ty === 'chk' ? (v ? '확인함' : '—') : ty === 'num' ? n0(v) : esc(v ?? '—')}</span>`
        : ty === 'chk' ? `<label class="check"><input type="checkbox" id="${ida}" data-pf="${id}"${v ? ' checked' : ''}> ${nm}</label>`
          : ty === 'area' ? `<textarea id="${ida}" class="ta${e ? ' err' : ''}" data-pf="${id}" rows="2" placeholder="${esc(hint || '')}">${esc(v)}</textarea>`
            : `<input id="${ida}" class="in${e ? ' err' : ''}" data-pf="${id}" value="${esc(v)}" placeholder="${esc(hint || '')}"${ty === 'num' ? ' inputmode="numeric"' : ''}>`;
      return `<div class="pv-f${ty === 'area' ? ' wide' : ''}">${ty === 'chk' && !ro ? '' : `<label for="${ida}">${nm}${ro ? '' : '<em class="req">*</em>'}</label>`}${inp}${e ? `<p class="err-t" role="alert">${esc(e)}</p>` : ''}</div>`;
    };
    function stageBody(p, i) {
      const [k, nm] = STG[i], ro = i < p.cur;
      if (pDone(p) && i >= STG.length) return '';
      if (i > p.cur) return `<p class="lab-hint">${I('info')}아직 시작 전 단계입니다. 이 단계에서 입력할 항목: ${REQ[k].map((r) => r[1]).join(' · ') || '결재'}</p>`;
      let ex = '';
      if (k === 'apr') {
        const x = INBOX.find((y) => y.id === p.apr);
        ex = ro ? `<p class="pv-ro">${esc((p.v.apr || {}).by || p.own[2])} 승인</p>` : !x ? '<p class="lab-hint">결재 문서가 없습니다</p>'
          : `<div class="pv-apr"><span class="tag ${x.st === 'ok' ? 'ok' : x.st === 'rej' ? 'bad' : 'warn'}">${{ wait: '결재 대기', hold: '보류', ok: '승인됨', rej: '반려됨' }[x.st]}</span><b>${x.id}</b> ${esc(x.t)}
            <div class="pv-aprb"><a class="btn btn-s" href="#inbox">${I('approval')}통합 업무 인박스에서 보기</a>${x.st === 'wait' || x.st === 'hold' ? `<button type="button" class="btn btn-s" data-pa="aprok">${I('approve')}결재권자로 승인 (시연)</button><button type="button" class="btn btn-s" data-pa="aprrej">${I('reject')}반려 (시연)</button>` : ''}${x.st === 'rej' ? `<button type="button" class="btn btn-s btn-p" data-pa="back">${I('back')}검토 단계로 되돌리기</button>` : ''}</div>
            ${s.err.apr ? `<p class="err-t" role="alert">${esc(s.err.apr)}</p>` : ''}</div>`;
      }
      if (k === 'set') { const ok = num((p.v.insp || {}).ok); ex = `<dl class="kv pv-kv"><dt>정산 금액 (자동)</dt><dd><b>${n0(p.price * ok)}</b>원 = 단가 ${n0(p.price)} × 합격 ${n0(ok)}</dd></dl>`; }
      if (k === 'insp' && !ro) ex = `<dl class="kv pv-kv"><dt>납품 수량</dt><dd>${n0(p.v.dlv.qty)}</dd></dl>`;
      if (k === 'dlv' && !ro) ex = `<dl class="kv pv-kv"><dt>발주 수량</dt><dd>${n0(p.v.po.qty)} · 납기 ${p.v.po.due}</dd></dl>`;
      if (k === 'po' && !ro) ex = `<dl class="kv pv-kv"><dt>계약 수량</dt><dd>${n0(p.qty)} · 단가 ${n0(p.price)}원</dd></dl>`;
      return `${ex}<div class="pv-fm">${REQ[k].map((r) => field(p, k, r, ro)).join('')}</div>
        ${ro ? `<p class="lab-hint">${I('lock')}완료된 단계 · 읽기 전용</p>` : `<div class="pv-act"><span class="lab-hint">필수 ${REQ[k].length}개 · 입력은 단계를 오가도 남습니다</span><button type="button" class="btn btn-p" data-pa="next">${I('right')}${i === STG.length - 1 ? '정산 완료' : `다음 단계: ${STG[i + 1][1]}`}</button></div>`}`;
    }
    function side(p, i) {
      const [k] = STG[i];
      return `<section class="ex-sec"><h4>단계 정보</h4><dl class="kv pv-kv"><dt>담당</dt><dd>${esc(p.own[i])}</dd><dt>기한</dt><dd>12/${p.dues[i]}${late(p, i) ? ` <span class="tag bad">${TODAY - p.dues[i]}일 지남</span>` : ''}</dd><dt>상태</dt><dd>${stTx(p, i)}</dd></dl></section>
        <section class="ex-sec"><h4>관련 문서 <small>가상</small></h4><ul class="pv-docs">${DOCS[k].map((d) => `<li>${I('doc')}${d}${i < p.cur ? '' : ' <small>(작성 예정)</small>'}</li>`).join('')}</ul></section>
        <section class="ex-sec"><h4>처리 이력</h4><ul class="tl">${p.h.slice().reverse().map(([t, w, m]) => `<li><time>${t}</time><p><b>${esc(w)}</b> ${esc(m)}</p></li>`).join('')}</ul></section>`;
    }
    function draw(kp) {
      const p = P(), mo = s.dv === 'mo', narrow = s.dv === 'tp' || mo, vi = s.view < 0 ? Math.min(p.cur, STG.length - 1) : s.view;
      const sumN = (f) => PROC.filter((q) => (f === 'late' ? !pDone(q) && late(q, q.cur) : f === 'mine' ? mine(q) : f === 'done' ? pDone(q) : !pDone(q))).length;
      const steps = `<div class="stp pv-stp${mo ? ' v' : ''}" role="list" aria-label="업무 단계">${STG.map(([k, nm], i) => `<div class="${stCls(p, i)}${i === vi ? ' view' : ''}" role="listitem"><button type="button" data-pv="${i}" aria-current="${i === vi ? 'step' : 'false'}" aria-label="${i + 1}단계 ${nm} · ${stTx(p, i)}"><i>${i < p.cur ? '✓' : i + 1}</i><b>${nm}</b><small>${stTx(p, i)}</small></button>${mo && i === vi ? `<div class="pv-mob">${stageBody(p, i)}</div>` : ''}</div>`).join('')}</div>`;
      const plist = `<div class="pv-list">${list().map((q) => `<button type="button" class="pv-it${q.id === s.cur ? ' on' : ''}" data-pp="${q.id}" aria-pressed="${q.id === s.cur}"><span class="r1"><b>${esc(q.t)}</b>${pDone(q) ? '<span class="tag ok">완료</span>' : late(q, q.cur) ? '<span class="tag bad">지연</span>' : ''}</span>
        <small>${q.id} · ${esc(q.sup)} · ${pDone(q) ? '정산 완료' : `${STG[q.cur][1]} 단계`}</small><span class="pv-bar" aria-hidden="true">${STG.map((x, i) => `<i class="${i < q.cur ? 'd' : i === q.cur ? (late(q, i) ? 'l' : 'c') : ''}"></i>`).join('')}</span></button>`).join('') || '<p class="pt-none">해당 계약이 없습니다</p>'}</div>`;
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns">${dvSeg(s.dv)}</div></div>
        <div class="sumbar ib-sum">${[['all', '진행 중'], ['late', '지연'], ['mine', '내 차례'], ['done', '완료']].map(([k, n]) => `<button type="button" class="ib-f${s.f === k ? ' on' : ''}" data-pfl="${k}" aria-pressed="${s.f === k}"><span>${n}</span><b>${sumN(k)}</b></button>`).join('')}</div>
        <div class="dvf fill" data-dv="${s.dv}"><div class="dvf-in pvx${narrow ? ' nar' : ''}${mo ? ' mo' : ''}">
          ${narrow ? `<div class="pv-pick"><label for="pvSel">계약</label><select id="pvSel" class="sel">${list().map((q) => `<option value="${q.id}"${q.id === s.cur ? ' selected' : ''}>${esc(q.t)} · ${pDone(q) ? '완료' : STG[q.cur][1]}${!pDone(q) && late(q, q.cur) ? ' (지연)' : ''}</option>`).join('')}</select></div>` : `<div class="pn pv-l"><div class="pn-h"><h3>계약 진행</h3><span class="cnt">${list().length}건</span></div>${plist}</div>`}
          <div class="pv-m"><div class="pn pv-head"><div class="pv-ttl"><span class="tag">${p.id}</span><h3>${esc(p.t)}</h3><small>${esc(p.sup)} · ${n0(p.price)}원 × ${n0(p.qty)} = <b>${n0(p.price * p.qty)}</b>원 · ${esc(p.pay)}</small></div>${steps}</div>
            ${mo ? `<div class="pn pv-side">${side(p, vi)}</div>` : `<div class="pv-body"><div class="pn pv-w"><div class="pn-h"><h3>${vi + 1}. ${STG[vi][1]}</h3>${vi !== Math.min(p.cur, STG.length - 1) ? `<button type="button" class="btn btn-s" data-pa="now">${I('step')}현재 단계로</button>` : ''}</div><div class="pv-wb">${pDone(p) && vi === STG.length - 1 && s.view < 0 ? `<p class="lab-hint">${I('check')}모든 단계가 끝났습니다 · 단계를 눌러 기록을 보세요</p>` : stageBody(p, vi)}</div></div><div class="pn pv-side">${side(p, vi)}</div></div>`}
          </div></div></div>
        <p class="lab-hint">${I('info')}계약 · 결재 · 납품은 모두 가상 데이터입니다. 승인 단계는 통합 업무 인박스(IN02)의 결재와 이어집니다.</p>`;
      if (kp) { const n = $(kp, el); if (n) n.focus(); }
    }
    el.addEventListener('click', (e) => {
      const d = e.target.closest('.dv-seg [data-dv]'); if (d) { s.dv = d.dataset.dv; draw(); return; }
      const fl = e.target.closest('[data-pfl]'); if (fl) { s.f = fl.dataset.pfl; const L = list(); if (L.length && !L.some((q) => q.id === s.cur)) { s.cur = L[0].id; s.view = -1; s.err = {}; } draw(); return; }
      const pp = e.target.closest('[data-pp]'); if (pp) { s.cur = pp.dataset.pp; s.view = -1; s.err = {}; draw(); return; }
      const pv = e.target.closest('[data-pv]'); if (pv) { const p = P(), i = +pv.dataset.pv; s.view = i === Math.min(p.cur, STG.length - 1) ? -1 : i; s.err = {}; draw(`[data-pv="${i}"]`); return; }
      const b = e.target.closest('[data-pa]'); if (!b) return;
      const p = P(), a = b.dataset.pa;
      if (a === 'now') { s.view = -1; s.err = {}; draw(); return; }
      if (a === 'aprok' || a === 'aprrej') { const x = INBOX.find((y) => y.id === p.apr); decide(x, a === 'aprok', a === 'aprok' ? '' : '시연 반려'); p.h.push([`12/09 ${hm()}`, p.own[2], a === 'aprok' ? `결재 승인 (${x.id})` : `결재 반려 (${x.id})`]); s.err = {}; draw(); api.toast(a === 'aprok' ? '결재 승인 · 다음 단계로 진행할 수 있습니다' : '결재 반려 · 검토 단계로 되돌릴 수 있습니다'); return; }
      if (a === 'back') { p.cur = 1; p.apr = ''; p.h.push([`12/09 ${hm()}`, '나', '반려로 검토 단계로 되돌림']); s.view = -1; draw(); api.toast('검토 단계로 되돌렸습니다 · 이전 검토 의견은 이력에 남습니다'); return; }
      if (a === 'next') {
        const k = STG[p.cur][0], f = { ...(p.d[k] || {}) }, E = check(p, k, f);
        s.err = Object.fromEntries(E);
        if (E.length) { draw(k === 'apr' ? '' : `[data-pf="${E[0][0]}"]`); api.toast(`필수 · 유효성 확인 ${E.length}건`, true); return; }
        const was = STG[p.cur][1]; advance(p, f); s.view = -1; draw('[data-pa="next"]');
        api.toast(pDone(p) ? `${p.id} 정산 완료 · 모든 단계 종료` : `${was} 완료 → ${STG[p.cur][1]}${STG[p.cur][0] === 'apr' ? ` · 결재 ${p.apr} 상신 (인박스)` : ''}`);
      }
    });
    el.addEventListener('input', (e) => { const t = e.target.closest('[data-pf]'); if (!t) return; const p = P(), k = STG[p.cur][0]; (p.d[k] = p.d[k] || {})[t.dataset.pf] = t.type === 'checkbox' ? t.checked : t.value; if (s.err[t.dataset.pf]) { delete s.err[t.dataset.pf]; t.classList.remove('err'); const m = t.parentElement.querySelector('.err-t'); if (m) m.remove(); } });
    el.addEventListener('change', (e) => { if (e.target.id === 'pvSel') { s.cur = e.target.value; s.view = -1; s.err = {}; draw('#pvSel'); } });
    draw();
  }
  const SUP = {
    가온유통: { g: 'A', mgr: '영업 홍○○', since: 2019, cat: '생수 · 음료', pay: '월말 마감 · 익월 10일' },
    한빛식품: { g: 'A', mgr: '영업 서○○', since: 2020, cat: '즉석식품 · 라면', pay: '납품 후 30일' },
    바삭제과: { g: 'B', mgr: '영업 문○○', since: 2022, cat: '과자 · 스낵', pay: '월말 마감 · 익월 말' },
    바른상사: { g: 'C', mgr: '영업 고○○', since: 2023, cat: '생활용품', pay: '선금 30% · 잔금 납품 후' },
    모아상사: { g: 'B', mgr: '영업 유○○', since: 2018, cat: '소모품 · 포장재', pay: '월말 마감 · 익월 10일' },
    푸른목장: { g: 'A', mgr: '영업 진○○', since: 2021, cat: '유제품', pay: '납품 후 15일' } };
  const PAYS = ['월말 마감 · 익월 10일', '월말 마감 · 익월 말', '납품 후 15일', '납품 후 30일', '선금 30% · 잔금 납품 후'];
  const HISTC = [
    ['CT-2512-014', '가온유통', '2026 생수 공급 계약', 430, 1800, '월말 마감 · 익월 10일', '2026-01-01 ~ 2026-12-31', '이행 완료 · 지체 0건'],
    ['CT-2412-009', '가온유통', '2025 생수 공급 계약', 410, 1600, '월말 마감 · 익월 말', '2025-01-01 ~ 2025-12-31', '이행 완료 · 지체 1건'],
    ['CT-2601-021', '한빛식품', '2026 라면 공급 계약', 980, 1200, '납품 후 30일', '2026-02-01 ~ 2027-01-31', '이행 중'],
    ['CT-2603-030', '바삭제과', '봄 판촉 상품 공급 계약', 760, 500, '월말 마감 · 익월 말', '2026-03-01 ~ 2026-05-31', '이행 완료 · 불량 1.2%'],
    ['CT-2606-011', '바른상사', '생활용품 공급 계약', 2300, 300, '선금 30% · 잔금 납품 후', '2026-06-01 ~ 2026-11-30', '이행 완료 · 미수 발생'],
    ['CT-2512-020', '모아상사', '2026 종이컵 정기 계약', 33, 2800, '월말 마감 · 익월 10일', '2026-01-01 ~ 2026-12-31', '이행 완료'],
    ['CT-2509-004', '푸른목장', '우유 정기 납품 계약', 1650, 900, '납품 후 15일', '2025-10-01 ~ 2026-09-30', '이행 완료']];
  const CK = 'dp-lab-ctx';
  const blank = (n) => ({ id: `W${n}`, n: `새 계약 ${n}`, f: { sup: '', t: '', price: '', qty: '', pay: '', from: '2027-01-01', to: '2027-12-31', memo: '' }, ctx: 'sup', deep: '', dirty: false });
  let wseq = 1;
  function sCtx(el, api) {
    const sv = load(CK, null);
    const s = { dv: qdv() || 'pc', W: [blank(1)], w: 0, panel: true, sheet: false, err: {}, lf: '', restore: sv && sv.W && sv.W.length ? sv : null };
    const W = () => s.W[s.w], ar = (sup) => EXC.filter((e) => e.ty === 'ar' && e.st !== 'done' && e.t.startsWith(sup));
    const FL = [['sup', '거래처', 1], ['t', '계약명', 1], ['price', '단가(원)', 1], ['qty', '계약 수량', 1], ['pay', '결제 조건', 1], ['from', '계약 시작'], ['to', '계약 종료'], ['memo', '특약 · 메모']];
    function form(w) {
      const f = w.f, e = s.err, inp = (id, extra = '') => `<input id="cf-${id}" class="in${e[id] ? ' err' : ''}" data-cf="${id}" value="${esc(f[id])}"${extra}>`;
      const row = (id, nm, req, ctl) => `<div class="pv-f${id === 'memo' ? ' wide' : ''}"><label for="cf-${id}">${nm}${req ? '<em class="req">*</em>' : ''}</label>${ctl}${e[id] ? `<p class="err-t" role="alert">${esc(e[id])}</p>` : ''}</div>`;
      return `<div class="pv-fm cx-fm">
        ${row('sup', '거래처', 1, `<div class="cx-sup">${inp('sup', ' readonly placeholder="찾기로 선택"')}<button type="button" class="btn" data-ca="find">${I('search')}찾기</button></div>`)}
        ${row('t', '계약명', 1, inp('t', ' placeholder="예: 2027 생수 공급 계약"'))}
        ${row('price', '단가(원)', 1, inp('price', ' inputmode="numeric"'))}${row('qty', '계약 수량', 1, inp('qty', ' inputmode="numeric"'))}
        ${row('pay', '결제 조건', 1, `<select id="cf-pay" class="sel${e.pay ? ' err' : ''}" data-cf="pay"><option value="">선택</option>${PAYS.map((p) => `<option${p === f.pay ? ' selected' : ''}>${p}</option>`).join('')}</select>`)}
        ${row('from', '계약 시작', 0, inp('from'))}${row('to', '계약 종료', 0, inp('to'))}
        ${row('memo', '특약 · 메모', 0, `<textarea id="cf-memo" class="ta" data-cf="memo" rows="2">${esc(f.memo)}</textarea>`)}
        <div class="pv-f wide cx-amt">계약 금액 <b>${num(f.price) > 0 && num(f.qty) > 0 ? n0(num(f.price) * num(f.qty)) : '—'}</b>원</div></div>`;
    }
    function ctx(w) {
      const sup = w.f.sup, H = HISTC.filter((h) => h[1] === sup), P0 = PROC.filter((p) => p.sup === sup);
      const tabs = [['sup', '거래처'], ['hist', `이전 계약 ${sup ? H.length + P0.length : ''}`], ['price', '단가 이력']];
      let body;
      if (!sup) body = `<div class="ib-empty">${I('person_search')}<p>거래처를 고르면 관련 정보가 여기에 보입니다<br><small>작성 중인 내용은 그대로 남습니다</small></p></div>`;
      else if (w.deep) {
        const h = HISTC.find((x) => x[0] === w.deep);
        body = `<nav class="cx-crumb" aria-label="보조 조회 위치"><button type="button" class="link" data-ca="up">이전 계약</button> › <b>${h[0]}</b></nav>
          <dl class="kv pv-kv"><dt>계약명</dt><dd>${esc(h[2])}</dd><dt>단가</dt><dd>${n0(h[3])}원</dd><dt>수량</dt><dd>${n0(h[4])}</dd><dt>결제 조건</dt><dd>${esc(h[5])}</dd><dt>기간</dt><dd>${h[6]}</dd><dt>결과</dt><dd>${esc(h[7])}</dd></dl>
          <div class="pv-act"><button type="button" class="btn btn-p" data-ca="take" data-v="${h[0]}">${I('download')}조건 가져오기</button><span class="lab-hint">단가 · 결제 조건 · 수량을 지금 작성 중인 계약에 넣습니다 (다른 입력은 그대로)</span></div>`;
      } else if (w.ctx === 'sup') {
        const c = SUP[sup], A = ar(sup);
        body = `<dl class="kv pv-kv"><dt>신용 등급</dt><dd><span class="tag ${c.g === 'C' ? 'bad' : c.g === 'B' ? 'warn' : 'ok'}">${c.g}</span></dd><dt>담당</dt><dd>${esc(c.mgr)}</dd><dt>거래 시작</dt><dd>${c.since}년</dd><dt>주요 품목</dt><dd>${esc(c.cat)}</dd><dt>기본 결제 조건</dt><dd>${esc(c.pay)}</dd></dl>
          ${A.length ? `<p class="cx-warn" role="note">${I('warning')}<span>미수금 예외 ${A.length}건: ${A.map((x) => `${x.id} ${esc(x.rule)}`).join(' · ')} · <a href="#exception">예외 중심 업무에서 보기</a></span></p>` : `<p class="lab-hint">${I('check')}열린 미수금 예외 없음</p>`}
          <button type="button" class="btn btn-s" data-ca="tab" data-v="hist">${I('list')}이 거래처 이전 계약 보기</button>`;
      } else if (w.ctx === 'hist') {
        body = `<ul class="cx-h">${H.map((h) => `<li><button type="button" data-ca="deep" data-v="${h[0]}"><b>${esc(h[2])}</b><small>${h[0]} · ${n0(h[3])}원 × ${n0(h[4])} · ${esc(h[7])}</small>${I('right')}</button></li>`).join('')}
          ${P0.map((p) => `<li><a href="#process"><b>${esc(p.t)}</b><small>${p.id} · ${pDone(p) ? '정산 완료' : `${STG[p.cur][1]} 단계`} · 프로세스에서 보기</small>${I('right')}</a></li>`).join('')}</ul>${H.length + P0.length ? '' : '<p class="pt-none">이전 계약이 없습니다</p>'}`;
      } else {
        const R = [...HISTC.filter((h) => h[1] === sup).map((h) => [h[6].slice(0, 4), h[0], h[3]]), ...PROC.filter((p) => p.sup === sup).map((p) => ['진행', p.id, p.price])].sort((a, b) => String(a[0]).localeCompare(String(b[0])));
        body = `<table class="gd"><thead><tr><th>시기</th><th>계약</th><th class="num">단가</th><th class="num">변동</th></tr></thead><tbody>${R.map((r, i) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="num">${n0(r[2])}</td><td class="num">${i ? `${r[2] >= R[i - 1][2] ? '+' : ''}${n0(r[2] - R[i - 1][2])}` : '—'}</td></tr>`).join('')}
          ${num(w.f.price) > 0 ? `<tr class="cx-now"><td>작성 중</td><td>${esc(w.n)}</td><td class="num">${n0(num(w.f.price))}</td><td class="num">${R.length ? `${num(w.f.price) >= R[R.length - 1][2] ? '+' : ''}${n0(num(w.f.price) - R[R.length - 1][2])}` : '—'}</td></tr>` : ''}</tbody></table>`;
      }
      return `<div class="cx-ph"><div class="seg" role="tablist" aria-label="보조 정보">${tabs.map(([k, n]) => `<button type="button" role="tab" data-ca="tab" data-v="${k}" aria-selected="${w.ctx === k && !w.deep}" aria-pressed="${w.ctx === k && !w.deep}"${sup ? '' : ' disabled'}>${n}</button>`).join('')}</div>
        ${s.dv === 'mo' || s.dv === 'tp' ? `<button type="button" class="btn btn-s" data-ca="close">${I('close')}작성으로 돌아가기</button>` : ''}</div><div class="cx-pb">${body}</div>`;
    }
    function draw(kp) {
      const w = W(), ov = s.dv === 'mo' || s.dv === 'tp', open = ov ? s.sheet : s.panel;
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns">${dvSeg(s.dv)}</div></div>
        ${s.restore ? `<div class="cx-rs" role="status">${I('save')}<span>임시 저장된 작성 ${s.restore.W.length}건이 있습니다 (${esc(s.restore.at)})</span><button type="button" class="btn btn-s btn-p" data-ca="rs">이어서 작성</button><button type="button" class="btn btn-s" data-ca="rsx">버리기</button></div>` : ''}
        <div class="dvf fill" data-dv="${s.dv}"><div class="dvf-in cxx${ov ? ' ov' : ''}${open ? ' open' : ''}${s.dv === 'mo' ? ' mo' : ''}">
          <div class="pn cx-m"><div class="cx-tabs" role="tablist" aria-label="작성 중인 업무">${s.W.map((x, i) => `<button type="button" role="tab" class="cx-tab${i === s.w ? ' on' : ''}" data-ca="w" data-v="${i}" aria-selected="${i === s.w}">${x.dirty ? '<i class="dirty" title="저장하지 않은 변경"></i>' : ''}${esc(x.f.t || x.n)}</button>`).join('')}${s.W.length < 3 ? `<button type="button" class="cx-tab add" data-ca="new" aria-label="새 계약 작성">${I('add')}</button>` : ''}</div>
            <div class="pn-h"><h3>계약 등록</h3><span class="sp"></span>${s.W.length > 1 ? `<button type="button" class="btn btn-s" data-ca="wx">${I('close')}이 작성 닫기</button>` : ''}<button type="button" class="btn btn-s" data-ca="${ov ? 'sheet' : 'panel'}" aria-pressed="${open}">${I('sidebar')}보조 정보${ov ? '' : open ? ' 접기' : ' 펼치기'}</button></div>
            <div class="cx-mb">${form(w)}</div>
            <div class="pv-act cx-act"><button type="button" class="btn" data-ca="tmp">${I('save')}임시 저장</button><span class="lab-hint">${w.dirty ? '저장하지 않은 변경 있음' : '변경 없음'}</span><button type="button" class="btn btn-p" data-ca="reg">${I('step')}등록 → 프로세스 시작</button></div></div>
          ${open ? `<aside class="pn cx-c" aria-label="보조 정보">${ctx(w)}</aside>` : ''}</div></div>
        <p class="lab-hint">${I('info')}거래처 · 이전 계약 · 단가는 가상 데이터입니다. 등록하면 프로세스 내비게이터(IN04)의 검토 단계로 넘어갑니다.</p>`;
      if (kp) { const n = $(kp, el); if (n) n.focus(); }
    }
    const touch = () => { W().dirty = true; };
    function back() { s.sheet = false; draw(s.lf ? `[data-cf="${s.lf}"]` : '[data-ca="sheet"]'); }
    el.addEventListener('click', (e) => {
      const d = e.target.closest('.dv-seg [data-dv]'); if (d) { s.dv = d.dataset.dv; draw(); return; }
      if (e.target.classList.contains('cxx') && s.sheet) { back(); return; }   // 겹침 패널 바깥을 누르면 작성으로
      const b = e.target.closest('[data-ca]'); if (!b) return;
      const a = b.dataset.ca, w = W();
      if (a === 'w') { s.w = +b.dataset.v; s.err = {}; draw(); return; }
      if (a === 'new') { s.W.push(blank(++wseq)); s.w = s.W.length - 1; s.err = {}; draw('#cf-t'); return; }
      if (a === 'wx') { const go = () => { s.W.splice(s.w, 1); s.w = Math.max(0, s.w - 1); s.err = {}; draw(); }; if (w.dirty) api.modal('작성 닫기', '<p class="lab-hint">저장하지 않은 변경이 있습니다. 닫으면 이 작성 내용이 사라집니다.</p>', () => { go(); return true; }, '닫기'); else go(); return; }
      if (a === 'panel') { s.panel = !s.panel; draw('[data-ca="panel"]'); return; }
      if (a === 'sheet') { s.sheet = true; draw('.cx-c [data-ca="close"]'); return; }
      if (a === 'close') { back(); return; }
      if (a === 'tab') { w.ctx = b.dataset.v; w.deep = ''; if (s.dv === 'mo' || s.dv === 'tp') s.sheet = true; else s.panel = true; draw(`.cx-c [data-v="${w.ctx}"]`); return; }
      if (a === 'deep') { w.deep = b.dataset.v; draw('.cx-crumb [data-ca="up"]'); return; }
      if (a === 'up') { w.deep = ''; draw(); return; }
      if (a === 'find') {
        api.modal('거래처 찾기', `<div class="fm cx-find"><input id="cxQ" class="in" placeholder="거래처 이름 · 품목" aria-label="거래처 검색"><ul class="cx-fl">${Object.entries(SUP).map(([n, c]) => `<li><label><input type="radio" name="cxS" value="${n}"${n === w.f.sup ? ' checked' : ''}> <b>${n}</b> <small>${c.g}등급 · ${esc(c.cat)}</small></label></li>`).join('')}</ul></div>`,
          (Lr) => { const r = Lr.querySelector('input[name="cxS"]:checked'); if (!r) { api.toast('거래처를 고르세요', true); return false; } w.f.sup = r.value; if (!w.f.pay) w.f.pay = SUP[r.value].pay; w.ctx = 'sup'; w.deep = ''; delete s.err.sup; touch(); if (s.dv === 'mo' || s.dv === 'tp') s.sheet = true; else s.panel = true; draw('#cf-t'); api.toast(`${r.value} 선택 · 보조 정보에 거래처 정보 표시`); return true; }, '선택');
        const q = document.getElementById('cxQ'); if (q) { q.focus(); q.addEventListener('input', () => document.querySelectorAll('.cx-fl li').forEach((li) => { li.hidden = !li.textContent.includes(q.value.trim()); })); }
        return;
      }
      if (a === 'take') {
        const h = HISTC.find((x) => x[0] === b.dataset.v), nf = { price: String(h[3]), qty: String(h[4]), pay: h[5] };
        const ch = Object.entries(nf).filter(([k, v]) => String(w.f[k]) !== v);
        if (!ch.length) { api.toast('이미 같은 조건입니다'); return; }
        api.modal('조건 가져오기', `<p class="lab-hint">${h[0]}의 조건을 작성 중인 계약에 넣습니다. 계약명 · 기간 · 메모는 바꾸지 않습니다.</p><table class="gd"><thead><tr><th>항목</th><th>지금</th><th>가져올 값</th></tr></thead><tbody>${ch.map(([k, v]) => `<tr><td>${FL.find((x) => x[0] === k)[1]}</td><td>${esc(w.f[k] || '—')}</td><td><b>${esc(k === 'pay' ? v : n0(v))}</b></td></tr>`).join('')}</tbody></table>`,
          () => { Object.assign(w.f, nf); ch.forEach(([k]) => delete s.err[k]); touch(); draw(); api.toast(`${ch.length}개 항목을 가져왔습니다 · 다른 입력은 그대로`); return true; }, `${ch.length}개 가져오기`);
        return;
      }
      if (a === 'tmp') { const at = `12/09 ${hm()}`; save(CK, { at, W: s.W.map((x) => ({ ...x, dirty: false })) }); s.W.forEach((x) => { x.dirty = false; }); draw('[data-ca="tmp"]'); api.toast(`임시 저장 (${at}) · 이 브라우저에만 저장`); return; }
      if (a === 'rs') { s.W = s.restore.W.map((x) => ({ ...x })); wseq = Math.max(wseq, ...s.W.map((x) => +x.id.slice(1))); s.w = 0; s.restore = null; draw(); api.toast('임시 저장한 작성을 불러왔습니다'); return; }
      if (a === 'rsx') { save(CK, null); try { localStorage.removeItem(CK); } catch (er) {  } s.restore = null; draw(); return; }
      if (a === 'reg') {
        const f = w.f, E = [];
        FL.filter((x) => x[2]).forEach(([k, nm]) => { if (!String(f[k] || '').trim()) E.push([k, `${nm}은(는) 필수입니다`]); });
        if (!E.length && !(num(f.price) > 0)) E.push(['price', '0보다 큰 숫자로 입력하세요']);
        if (!E.length && !(num(f.qty) > 0)) E.push(['qty', '0보다 큰 숫자로 입력하세요']);
        s.err = Object.fromEntries(E);
        if (E.length) { draw(`[data-cf="${E[0][0]}"]`); api.toast(`필수 · 유효성 확인 ${E.length}건`, true); return; }
        const id = `CT-2612-${String(++pseq).padStart(3, '0')}`, p = mkP(id, f.t, f.sup, num(f.price), num(f.qty), f.pay, 1, [TODAY, TODAY + 2, TODAY + 4, TODAY + 6, TODAY + 12, TODAY + 13, TODAY + 20], { draft: { t: f.t, sup: f.sup, price: num(f.price), qty: num(f.qty), pay: f.pay } }, [[`12/09 ${hm()}`, '나', `계약 작성 (${esc(w.n)}에서 등록)`]]);
        PROC.unshift(p); lg(`${id} 계약 등록 → 검토 단계`);
        s.W.splice(s.w, 1); if (!s.W.length) s.W.push(blank(++wseq)); s.w = 0; s.err = {};
        const rest = load(CK, null); if (rest && rest.W) save(CK, { ...rest, W: rest.W.filter((x) => x.id !== w.id) });
        draw(); api.toast(`${id} 등록 · 프로세스 내비게이터 검토 단계로 넘어갔습니다`);
      }
    });
    el.addEventListener('focusin', (e) => { const t = e.target.closest('[data-cf]'); if (t) s.lf = t.dataset.cf; });
    el.addEventListener('input', (e) => { const t = e.target.closest('[data-cf]'); if (!t) return; W().f[t.dataset.cf] = t.value; const was = W().dirty; touch(); if (s.err[t.dataset.cf]) { delete s.err[t.dataset.cf]; t.classList.remove('err'); const m = t.parentElement.querySelector('.err-t'); if (m) m.remove(); }
      if (['price', 'qty'].includes(t.dataset.cf)) { const w = W(), b = $('.cx-amt b', el); if (b) b.textContent = num(w.f.price) > 0 && num(w.f.qty) > 0 ? n0(num(w.f.price) * num(w.f.qty)) : '—'; }
      if (!was) { const h = $('.cx-act .lab-hint', el); if (h) h.textContent = '저장하지 않은 변경 있음'; const tb = $('.cx-tab.on', el); if (tb && !$('.dirty', tb)) tb.insertAdjacentHTML('afterbegin', '<i class="dirty" title="저장하지 않은 변경"></i>'); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.sheet) { e.preventDefault(); back(); } });
    draw();
  }
  const FD = { mo: ['Mobile', 'phone'], tl: ['Tablet', 'tablet'], pt: ['PDA 터치', 'phone'], pk: ['PDA Compact', 'qr'], pr: ['PDA Rugged', 'qr'] };
  const KEYPAD = (dv) => dv === 'pk' || dv === 'pr';
  const WHY = { in: ['수량 차이', '파손', '오배송', '기타'], cnt: ['수량 차이', '위치 다름', '라벨 훼손', '기타'], chk: ['기준 벗어남', '고장', '청소 필요', '기타'] };
  const JOBS = [
    { id: 'IN-1208-03', k: 'in', n: '입고 검수', sub: '가온유통 · 12/08 입고', ex: 'EX-407', L: [['IT-101', '8801234500101', 120], ['IT-105', '8801234500105', 60], ['IT-106', '8801234500106', 200]] },
    { id: 'CNT-B02', k: 'cnt', n: '재고 실사', sub: 'B 구역 (B-02 · B-03)', L: [['IT-102', '8801234500102', 58], ['IT-103', '8801234500103', 140]] },
    { id: 'CHK-C01', k: 'chk', n: '시설 점검', sub: '냉장 쇼케이스 C-01', L: [['내부 온도 (℃)', '', [0, 5]], ['문 개폐 · 패킹', '', 0], ['성에 · 결로 없음', '', 0], ['조명', '', 0], ['청결', '', 0]] }]
    .map((j) => ({ ...j, st: 'todo', L: j.L.map(([a, bc, exp]) => ({ a, bc, exp, got: null, res: '', why: '', ph: 0 })) }));
  function sField(el, api) {
    const q = new URLSearchParams(location.search).get('dv');
    const s = { dv: FD[q] ? q : 'pt', job: '', ph: 'scan', li: 0, buf: '', msg: '', bad: false, off: false, queue: [] };
    const J = () => JOBS.find((j) => j.id === s.job), L = () => J().L[s.li];
    const nm = (l) => (J().k === 'chk' ? l.a : `${IT(l.a).n}`), doneN = (j) => j.L.filter((l) => l.res).length;
    const say = (m, bad) => { s.msg = m; s.bad = !!bad; };
    function open(id) { s.job = id; const j = J(); if (j.st === 'todo') j.st = 'doing'; s.li = Math.max(0, j.L.findIndex((l) => !l.res)); s.ph = j.L.every((l) => l.res) ? 'sum' : j.k === 'chk' ? 'qty' : 'scan'; s.buf = ''; say(j.k === 'chk' ? '항목마다 정상 · 이상을 기록하세요' : '상품 바코드를 스캔하세요'); }
    function scan(code) {
      const j = J(), i = j.L.findIndex((l) => l.bc === String(code).trim());
      if (i < 0) { say(`목록에 없는 바코드 ${code || '(빈 값)'}`, true); s.buf = ''; return; }
      s.li = i; s.ph = 'qty'; s.buf = j.L[i].res ? String(j.L[i].got ?? '') : '';
      say(j.L[i].res ? `이미 처리한 상품 · 수량을 다시 입력하면 고칩니다` : `${IT(j.L[i].a).n} · 수량을 입력하세요`);
    }
    function vscan() { const j = J(), l = j.L.find((x) => !x.res) || j.L[0]; scan(l.bc); s.msg = `가상 스캔 ${l.bc} · ${s.msg}`; }
    function nextLine() { const j = J(), i = j.L.findIndex((l) => !l.res); s.buf = ''; if (i < 0) { s.ph = 'sum'; say('모든 항목을 처리했습니다 · 완료를 누르세요'); return; } s.li = i; s.ph = j.k === 'chk' ? 'qty' : 'scan'; if (j.k !== 'chk') say(`다음 상품을 스캔하세요 (${doneN(j)}/${j.L.length})`); else say(`${L().a} · ${doneN(j)}/${j.L.length}`); }
    function enter(v) {   // 수량 · 값 확인
      const j = J(), l = L(), raw = v ?? s.buf;
      if (j.k === 'chk' && !Array.isArray(l.exp)) { l.res = 'ok'; l.got = null; l.why = ''; nextLine(); return; }
      const n = num(raw); if (raw === '' || !Number.isFinite(n) || n < 0) { say('수량(숫자)을 입력하세요', true); return; }
      l.got = n;
      const ok = Array.isArray(l.exp) ? n >= l.exp[0] && n <= l.exp[1] : n === l.exp;
      if (ok) { l.res = 'ok'; l.why = ''; say(`${nm(l)} 정상 · ${n}`); nextLine(); }
      else { s.ph = 'why'; say(Array.isArray(l.exp) ? `기준 ${l.exp[0]}–${l.exp[1]} 벗어남 · 사유를 고르세요` : `예정 ${l.exp} ≠ 입력 ${n} · 사유를 고르세요`, true); }
    }
    function ng() { s.ph = 'why'; say('이상 사유를 고르세요 (1–4)', true); }
    function why(i) { const l = L(); l.res = 'ng'; l.why = WHY[J().k][i]; if (l.got === null && J().k !== 'chk') l.got = 0; say(`${nm(l)} 이상 · ${l.why}${l.ph ? ` · 사진 ${l.ph}장` : ''}`); nextLine(); }
    function apply(j) {
      const okN = j.L.filter((l) => l.res === 'ok').length, ngL = j.L.filter((l) => l.res === 'ng');
      if (j.k === 'in') {
        j.L.forEach((l) => { const it = IT(l.a); if (l.res === 'ok' || l.why === '수량 차이') it.q += l.got || 0; });
        const x = EXC.find((e) => e.id === j.ex); if (x && x.st !== 'done') { x.st = 'done'; x.owner = x.owner || '나'; x.res = `현장 검수 완료 · 정상 ${okN} · 이상 ${ngL.length}`; x.hist.push([`12/09 ${hm()}`, '나 (현장)', x.res]); }
        if (ngL.length) EXC.unshift({ id: `EX-4${13 + EXC.length}`, ty: 'insp', sev: 2, t: `입고 ${j.id} 이상 ${ngL.length}건`, rule: '현장 검수 이상 등록', cmp: ngL.map((l) => [IT(l.a).n, String(l.exp), String(l.got), l.why]), age: 0, acts: [['insp', '재검수 요청']], it: '', owner: '나', st: 'open', res: '', hist: [[`12/09 ${hm()}`, '현장 검수', ngL.map((l) => `${IT(l.a).n} ${l.why}`).join(' · ')]] });
      }
      if (j.k === 'cnt') j.L.forEach((l) => { IT(l.a).q = l.got; });
      j.st = 'done'; lg(`${j.id} ${j.n} 완료 · 정상 ${okN} · 이상 ${ngL.length}`);
    }
    function finish() {
      const j = J(); if (j.L.some((l) => !l.res)) { say(`미처리 ${j.L.filter((l) => !l.res).length}건이 있습니다`, true); return; }
      if (s.off) { j.st = 'wait'; s.queue.push(j.id); say('오프라인 · 전송 대기에 넣었습니다 (시뮬레이션)'); api.toast(`${j.id} 전송 대기 · 연결되면 동기화`); }
      else { apply(j); say('완료 · 서버 반영 (가상)'); api.toast(`${j.n} 완료${j.k === 'in' ? ' · 예외 EX-407 종료 · 재고 반영' : ''}`); }
      s.job = '';
    }
    function sync() { const n = s.queue.length; s.queue.splice(0).forEach((id) => apply(JOBS.find((j) => j.id === id))); api.toast(n ? `동기화 ${n}건 (시뮬레이션)` : '보낼 것이 없습니다'); }
    function key(k) {
      if (!s.job) { const i = +k - 1; if (JOBS[i]) open(JOBS[i].id); return draw(); }
      const j = J();
      if (/^\d$/.test(k)) { if (s.ph === 'why') { if (+k >= 1 && +k <= 4) why(+k - 1); } else if (s.ph !== 'sum') { s.buf = (s.buf + k).slice(0, 13); s.bad = false; } return draw(); }
      if (k === 'BS') { s.buf = s.buf.slice(0, -1); return draw(); }
      if (k === 'CLR') { s.buf = ''; return draw(); }
      if (k === 'F1' || k === 'SCAN') { if (j.k !== 'chk' && s.ph !== 'sum') vscan(); return draw(); }
      if (k === 'F2') { if (s.ph === 'qty') ng(); return draw(); }
      if (k === 'F3') { if (s.ph === 'qty' || s.ph === 'why') { s.ph = 'qty'; s.li = (s.li + 1) % j.L.length; s.buf = ''; say(`${nm(L())} 건너뜀 · 나중에 처리`); } return draw(); }
      if (k === 'F4') { s.ph = 'sum'; say('요약 · ENT 완료 · ESC 돌아가기'); return draw(); }
      if (k === 'UP' || k === 'DN') { if (s.ph === 'qty') { s.li = (s.li + (k === 'UP' ? j.L.length - 1 : 1)) % j.L.length; s.buf = L().got === null ? '' : String(L().got); say(nm(L())); } return draw(); }
      if (k === 'ESC') { if (s.ph === 'why') s.ph = 'qty'; else if (s.ph === 'qty' && j.k !== 'chk') { s.ph = 'scan'; s.buf = ''; } else if (s.ph === 'sum') nextLine(); else s.job = ''; return draw(); }
      if (k === 'ENT') { if (s.ph === 'scan') scan(s.buf); else if (s.ph === 'qty') enter(); else if (s.ph === 'sum') finish(); return draw(); }
    }
    const KMAP = { Enter: 'ENT', Backspace: 'BS', Escape: 'ESC', Delete: 'CLR', F1: 'F1', F2: 'F2', F3: 'F3', F4: 'F4', ArrowUp: 'UP', ArrowDown: 'DN' };
    const prog = (j) => `<span class="fw-pg" role="progressbar" aria-valuemin="0" aria-valuemax="${j.L.length}" aria-valuenow="${doneN(j)}" aria-label="진행"><i style="width:${(doneN(j) / j.L.length) * 100}%"></i></span>`;
    function lcd() {
      if (!s.job) return `<div class="lc-t">작업 선택</div>${JOBS.map((j, i) => `<div class="lc-r">${i + 1} ${j.n} <span>${j.st === 'done' ? '완료' : j.st === 'wait' ? '대기' : `${doneN(j)}/${j.L.length}`}</span></div>`).join('')}<div class="lc-m">숫자 키로 고르기${s.queue.length ? ` · 전송 대기 ${s.queue.length}` : ''}</div>`;
      const j = J(), l = L();
      const head = `<div class="lc-t">${j.n} <span>${doneN(j)}/${j.L.length}${s.off ? ' 오프' : ''}</span></div>`;
      let b;
      if (s.ph === 'scan') b = `<div class="lc-r">바코드 스캔 (F1 가상)</div><div class="lc-in">${s.buf || ' '}<i></i></div>`;
      else if (s.ph === 'qty') b = j.k === 'chk' ? `<div class="lc-r b">${esc(l.a)}</div>${Array.isArray(l.exp) ? `<div class="lc-r">기준 ${l.exp[0]}–${l.exp[1]}</div><div class="lc-in">${s.buf || ' '}<i></i></div>` : '<div class="lc-r">ENT 정상 · F2 이상</div>'}`
        : `<div class="lc-r b">${esc(IT(l.a).n)}</div><div class="lc-r">${IT(l.a).loc} · 예정 ${l.exp}</div><div class="lc-in">수량 ${s.buf || ' '}<i></i></div>`;
      else if (s.ph === 'why') b = WHY[j.k].map((w, i) => `<div class="lc-r">${i + 1} ${w}</div>`).join('');
      else b = `<div class="lc-r">정상 ${j.L.filter((x) => x.res === 'ok').length} · 이상 ${j.L.filter((x) => x.res === 'ng').length}</div><div class="lc-r">미처리 ${j.L.filter((x) => !x.res).length}</div><div class="lc-r b">ENT 완료 · ESC 계속</div>`;
      return `${head}${b}<div class="lc-m${s.bad ? ' bad' : ''}">${esc(s.msg)}</div>`;
    }
    const pad = () => `<div class="kp" role="group" aria-label="하드웨어 키 (시뮬레이션)">${[['F1', 'F1 스캔'], ['F2', 'F2 이상'], ['F3', 'F3 건너뛰기'], ['F4', 'F4 요약'], ['1'], ['2'], ['3'], ['UP', '▲'], ['4'], ['5'], ['6'], ['DN', '▼'], ['7'], ['8'], ['9'], ['ESC', 'ESC'], ['CLR', 'CLR'], ['0'], ['BS', '⌫'], ['ENT', 'ENT']].map(([k, n]) => `<button type="button" class="kp-k${k === 'ENT' ? ' ent' : k === 'ESC' ? ' esc' : /^F/.test(k) ? ' fn' : ''}" data-k="${k}" tabindex="-1">${n || k}</button>`).join('')}<button type="button" class="kp-k scan" data-k="SCAN" tabindex="-1">SCAN</button></div>`;
    function touchUi() {
      if (!s.job) return `<div class="fw-jobs">${JOBS.map((j) => `<button type="button" class="fw-job" data-fj="${j.id}"><span class="r1"><b>${j.n}</b><span class="tag ${j.st === 'done' ? 'ok' : j.st === 'wait' ? 'warn' : j.st === 'doing' ? '' : ''}">${{ todo: '대기', doing: '진행 중', wait: '전송 대기', done: '완료' }[j.st]}</span></span><small>${j.id} · ${esc(j.sub)}</small>${prog(j)}</button>`).join('')}</div>${s.queue.length ? `<p class="cx-warn">${I('sync')}<span>전송 대기 ${s.queue.length}건 (시뮬레이션)</span></p>` : ''}`;
      const j = J(), l = L(), chk = j.k === 'chk';
      const lines = `<ol class="fw-ls">${j.L.map((x, i) => `<li class="${i === s.li && s.ph !== 'sum' ? 'on ' : ''}${x.res}"><button type="button" data-fl="${i}"><b>${esc(chk ? x.a : IT(x.a).n)}</b><small>${chk ? (Array.isArray(x.exp) ? `기준 ${x.exp[0]}–${x.exp[1]}` : '확인') : `예정 ${x.exp}`}${x.got !== null ? ` · 입력 ${x.got}` : ''}${x.why ? ` · ${x.why}` : ''}${x.ph ? ` · 사진 ${x.ph}` : ''}</small><span class="tag ${x.res === 'ok' ? 'ok' : x.res === 'ng' ? 'bad' : ''}">${x.res === 'ok' ? '정상' : x.res === 'ng' ? '이상' : '대기'}</span></button></li>`).join('')}</ol>`;
      let cur;
      if (s.ph === 'sum') cur = `<div class="fw-sum"><h4>작업 완료 요약</h4><dl class="kv pv-kv"><dt>정상</dt><dd>${j.L.filter((x) => x.res === 'ok').length}</dd><dt>이상</dt><dd>${j.L.filter((x) => x.res === 'ng').length}</dd><dt>미처리</dt><dd>${j.L.filter((x) => !x.res).length}</dd></dl><button type="button" class="btn btn-p fw-big" data-fa="fin">${I('check')}${s.off ? '전송 대기에 넣기' : '전체 완료'}</button><button type="button" class="btn" data-fa="cont">${I('back')}항목 다시 보기</button></div>`;
      else if (s.ph === 'scan') cur = `<div class="fw-scan"><label for="fwB">바코드</label><input id="fwB" class="in" inputmode="numeric" placeholder="스캐너 입력 또는 직접 입력 후 Enter" autocomplete="off"><button type="button" class="btn btn-p fw-big" data-fa="vscan">${I('qr')}가상 스캔</button><button type="button" class="btn" data-fa="cam">${I('camera')}카메라 스캔</button></div>`;
      else if (s.ph === 'qty') cur = `<div class="fw-cur"><h4>${esc(nm(l))}</h4><p class="lab-hint">${chk ? (Array.isArray(l.exp) ? `기준 ${l.exp[0]}–${l.exp[1]}` : '상태를 확인하세요') : `${l.a} · ${IT(l.a).loc} · 예정 ${l.exp}`}</p>
          ${chk && !Array.isArray(l.exp) ? '' : `<div class="fw-q"><button type="button" class="btn" data-fa="dec" aria-label="1 줄이기">−</button><input id="fwQ" class="in" inputmode="numeric" value="${esc(s.buf)}" aria-label="${chk ? '측정값' : '수량'}"><button type="button" class="btn" data-fa="inc" aria-label="1 늘리기">+</button>${chk ? '' : `<button type="button" class="btn btn-s" data-fa="same">예정 ${l.exp}</button>`}</div>`}
          <div class="fw-ok"><button type="button" class="btn btn-p fw-big" data-fa="ok">${I('check')}정상 (Enter)</button><button type="button" class="btn fw-big" data-fa="ng">${I('warning')}이상</button></div></div>`;
      else cur = `<div class="fw-cur"><h4>${esc(nm(l))} · 이상 사유</h4><div class="fw-why">${WHY[j.k].map((w, i) => `<button type="button" class="btn" data-fw="${i}">${i + 1}. ${w}</button>`).join('')}</div><button type="button" class="btn btn-s" data-fa="photo">${I('camera')}사진 첨부 (시뮬레이션)${l.ph ? ` · ${l.ph}장` : ''}</button>${l.ph ? `<div class="fw-ph">${Array.from({ length: l.ph }, (_, i) => `<span>사진 ${i + 1}<small>가상</small></span>`).join('')}</div>` : ''}</div>`;
      return `<div class="fw-hd"><button type="button" class="btn btn-s" data-fa="list">${I('back')}작업 목록</button><b>${j.n}</b><small>${j.id}</small>${prog(j)}<span>${doneN(j)}/${j.L.length}</span></div>
        <p class="fw-msg${s.bad ? ' bad' : ''}" role="status">${esc(s.msg)}</p><div class="fw-g">${cur}<div class="fw-lw">${lines}</div></div>`;
    }
    function draw() {
      const kp = KEYPAD(s.dv), fo = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : '';
      el.innerHTML = `<div class="ph lab-ph">${api.hd()}<div class="btns"><div class="seg dv-seg" role="group" aria-label="기기 보기">${Object.entries(FD).map(([k, [n, ic]]) => `<button type="button" data-dv="${k}" aria-pressed="${k === s.dv}">${I(ic)}<span>${n}</span></button>`).join('')}</div></div></div>
        <div class="pn"><div class="cnd fw-cnd"><label class="sw-l"><button type="button" class="sw" role="switch" aria-checked="${s.off}" data-fa="off" aria-label="오프라인 (시뮬레이션)"></button>오프라인 (시뮬레이션)</label>${s.queue.length ? `<button type="button" class="btn btn-s" data-fa="sync"${s.off ? ' disabled' : ''}>${I('sync')}동기화 ${s.queue.length}건</button>` : ''}<span class="lab-hint">${I('info')}바코드 · 카메라 · 사진 · 오프라인은 장치 없이 흉내 낸 시뮬레이션입니다</span></div></div>
        <div class="dvf fill" data-dv="${s.dv === 'tl' ? 'tl' : 'mo'}"><div class="dvf-in fwx" data-fd="${s.dv}">${kp ? `<div class="pda-k" data-fd="${s.dv}"><div class="lcd" tabindex="0" aria-label="단말 화면 · 숫자 · Enter · F1–F4 · 방향키로 조작" aria-live="polite">${lcd()}</div>${pad()}<p class="lab-hint">PC 키보드: 숫자 · Enter · Backspace · Esc · F1–F4 · ↑↓</p></div>` : touchUi()}</div></div>`;
      if (kp) $('.lcd', el).focus(); else { const t = fo && $(`#${fo}`, el) ? `#${fo}` : s.ph === 'scan' ? '#fwB' : s.ph === 'qty' ? '#fwQ' : ''; const n = t && $(t, el); if (n) n.focus(); }
    }
    el.addEventListener('keydown', (e) => {
      if (KEYPAD(s.dv)) { if (!e.target.closest('.lcd')) return; const k = KMAP[e.key] || (/^\d$/.test(e.key) ? e.key : ''); if (k) { e.preventDefault(); key(k); } return; }
      if (e.key !== 'Enter') return;
      if (e.target.id === 'fwB') { e.preventDefault(); scan(e.target.value); draw(); }
      if (e.target.id === 'fwQ') { e.preventDefault(); s.buf = e.target.value; enter(); draw(); }
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'fwQ') s.buf = e.target.value; });
    el.addEventListener('click', (e) => {
      const d = e.target.closest('.dv-seg [data-dv]'); if (d) { s.dv = d.dataset.dv; draw(); return; }
      const k = e.target.closest('[data-k]'); if (k) { key(k.dataset.k); return; }
      const fj = e.target.closest('[data-fj]'); if (fj) { open(fj.dataset.fj); draw(); return; }
      const fl = e.target.closest('[data-fl]'); if (fl && s.job) { s.li = +fl.dataset.fl; s.ph = 'qty'; s.buf = L().got === null ? '' : String(L().got); say(`${nm(L())} · 다시 입력`); draw(); return; }
      const fw = e.target.closest('[data-fw]'); if (fw) { why(+fw.dataset.fw); draw(); return; }
      const b = e.target.closest('[data-fa]'); if (!b) return;
      const a = b.dataset.fa;
      if (a === 'off') { s.off = !s.off; draw(); api.toast(s.off ? '오프라인 (시뮬레이션) · 완료하면 전송 대기' : '온라인'); return; }
      if (a === 'sync') { sync(); draw(); return; }
      if (a === 'list') { s.job = ''; draw(); return; }
      if (a === 'vscan') { vscan(); draw(); return; }
      if (a === 'cam') { api.toast('카메라 스캔은 장치 연동이 필요합니다 · 여기서는 가상 스캔으로 대신합니다', true); return; }
      if (a === 'inc' || a === 'dec') { s.buf = String(Math.max(0, (num(s.buf) || 0) + (a === 'inc' ? 1 : -1))); draw(); return; }
      if (a === 'same') { s.buf = String(L().exp); enter(); draw(); return; }
      if (a === 'ok') { const qi = $('#fwQ', el); if (qi) s.buf = qi.value; enter(); draw(); return; }
      if (a === 'ng') { const qi = $('#fwQ', el); if (qi && qi.value !== '') L().got = num(qi.value); ng(); draw(); return; }
      if (a === 'photo') { L().ph += 1; draw(); api.toast('사진 첨부 (시뮬레이션) · 실제 카메라를 쓰지 않았습니다'); return; }
      if (a === 'fin') { finish(); draw(); return; }
      if (a === 'cont') { s.ph = 'qty'; s.li = 0; s.buf = L().got === null ? '' : String(L().got); draw(); }
    });
    draw();
  }
  X.C.push(
    { k: 'process', no: 'IN04', n: '프로세스 내비게이터', v: 'in', ex: '계약 → 검토 → 승인 → 발주 → 납품 → 검수 → 정산', dv: ['PC', 'Tablet', 'Mobile'], ty: ['프로세스'],
      ps: '계약 · 결재 · 발주 · 검수 · 정산 화면이 메뉴마다 나뉘어 있어, 한 건이 지금 어느 단계인지 · 누가 막고 있는지 · 무엇을 입력해야 넘어가는지 여러 화면을 열어 확인한다.',
      df: '단계 표시만 하는 Stepper 가 아니라, 현재 단계의 필수 입력 · 유효성 검사 · 다음 단계 진행이 같은 화면에서 이어지고 승인 단계는 인박스 결재와 연결된다.',
      ov: '계약 한 건의 7단계를 완료 · 진행 · 지연 · 예정으로 보여 주고, 현재 단계의 입력과 검사, 담당 · 기한 · 관련 문서 · 처리 이력을 함께 둔다. 이전 단계는 읽기 전용으로 다시 볼 수 있다.',
      sc: ['진행 · 지연 · 내 차례 · 완료 건수 (필터)', 'PC · Tablet 가로: 계약 목록 | 단계 · 현재 단계 입력 | 단계 정보 · 문서 · 이력', 'Tablet 세로: 계약 선택 + 단계 + 입력 (한 열)', 'Mobile: 세로 단계 목록 안에 현재 단계 입력을 펼침'],
      fn: ['단계별 필수 입력 · 형식 · 수량 관계 검사 (발주 ≤ 계약, 합격 + 불량 = 납품)', '승인 단계 진입 시 인박스(IN02)에 결재 상신 · 승인돼야 다음 단계', '반려되면 검토 단계로 되돌림 (이력 유지)', '정산 금액 자동 계산 (단가 × 합격 수량)', '이전 단계 읽기 전용 조회 · 입력은 단계를 오가도 유지'],
      use: ['계약 · 구매 관리', '발주 · 입고 · 정산', '결재가 낀 다단계 업무'],
      base: ['Div — 단계 표시 · 단계별 입력 영역', 'Button · Static — 단계 (cssclass 로 상태)', 'Dataset — 단계 · 입력값 · 이력 (BindItem)', 'Grid · ListView — 계약 목록 · 이력'],
      dev: ['단계 정의 · 필수 항목 메타데이터', '단계 전환 서버 처리 · 결재 모듈 연동', '지연 기준 (기한)'],
      nx: [['단계 표시 · 상태', 'A', 'O', 'O', 'Button · Static 배열 + cssclass (완료 · 진행 · 지연)'],
        ['단계별 입력 영역 전환', 'A', 'O', 'O', 'Div.url 교체 또는 Div 여러 개 visible 전환'],
        ['필수 · 유효성 검사', 'B', 'O', 'O', '공통 검사 스크립트 (단계 메타데이터 · Dataset 값 비교)'],
        ['입력 유지 (단계 오가기)', 'A', 'O', 'O', 'Dataset 에 값 · BindItem — 화면을 바꿔도 Dataset 이 남음'],
        ['결재 상신 · 결과 반영', 'B', 'O', 'O', 'transaction · 결재 공통 모듈 (회사별 구현) — 여기서는 가상'],
        ['이전 단계 읽기 전용', 'A', 'O', 'O', 'readonly · enable 속성'],
        ['Mobile 세로 단계 + 펼침', 'B', 'O', 'O', 'Div 높이 계산 스크립트 · V24 fittocontents 는 N 전용 확인 필요']] },
    { k: 'field', no: 'IN05', n: '스마트 현장 업무', v: 'in', ex: '입고 검수 · 재고 실사 · 시설 점검', dv: ['Mobile', 'Tablet', 'PDA'], ty: ['현장 업무'],
      ps: '현장에서 종이 목록에 적고 사무실에서 다시 입력하거나, PC 화면을 줄인 모바일 화면에서 작은 칸을 눌러 수량을 넣는다. 이상이 있으면 따로 보고하고 예외는 늦게 닫힌다.',
      df: '스캔 → 확인 → 수량 → 정상/이상 → 다음 상품이 손을 떼지 않고 이어진다. 키패드 PDA 는 작은 가로 LCD 전용 화면과 물리 키만으로 끝까지 처리한다.',
      ov: '같은 작업을 터치 기기(Mobile · Tablet · PDA 터치)와 키패드 PDA(Compact 가로 LCD · Rugged)에 각각 맞게 보여 준다. 완료하면 재고와 예외(검수 누락)에 반영되고, 오프라인이면 전송 대기에 쌓인다.',
      sc: ['작업 목록 (입고 검수 · 재고 실사 · 시설 점검 · 진행률)', '터치: 스캔 · 현재 상품 · 수량 · 정상/이상 큰 버튼 · 항목 목록', '키패드 PDA: LCD 한 화면 한 동작 · F1 스캔 · F2 이상 · F3 건너뛰기 · F4 요약', '완료 요약 → 재고 · 예외 반영'],
      fn: ['가상 바코드 스캔 · 직접 입력 · 목록에 없는 바코드 경고', '예정 수량과 다르면 사유 선택 (숫자 키 1–4)', '시설 점검 체크리스트 · 측정값 기준 범위', '사진 첨부 · 오프라인 전송 대기 (시뮬레이션)', '입고 검수 완료 → 재고 반영 · 예외 EX-407 종료 · 이상 건 새 예외'],
      use: ['물류 · 입출고', '매장 재고 실사', '설비 · 시설 점검'],
      base: ['Edit — 바코드 · 수량 (키보드 입력 방식 스캐너)', 'Static — LCD 한 줄 표시', 'Dataset — 작업 · 항목 · 결과', 'Form onkeydown — 숫자 · Enter · 방향 · F 키'],
      dev: ['단말별 스캐너 입력 방식 확인 (키보드 입력 · SDK)', 'F 키 코드 실기기 확인', '오프라인 저장 · 동기화 (LiteDB 등)'],
      nx: [['키패드 전용 작은 화면', 'A', 'O', 'O', '별도 Form 또는 레이아웃 (17 은 스크립트로 레이아웃 추가 불가 · Studio 에서 정의)'],
        ['숫자 · Enter · 방향 키 연속 입력', 'A', 'O', 'O', 'onkeydown keycode · setFocus'],
        ['F1 – F4 기능 키', 'D', '확인 불가', '확인 불가', '단말 F 키 코드 공식 문서 없음 · 실기기 확인 필요'],
        ['스캐너 입력 (키보드 입력 방식)', 'C', 'O', 'O', '단말 설정이 키보드 입력이면 Edit 로 받음 · 실기기 미검증'],
        ['카메라 바코드 · 사진 첨부', 'C', '확인 필요', 'O', 'QRBarcode 24.0.0.400+ · Mobile NRE 전용 · 별도 모듈 / Camera · Mobile NRE'],
        ['오프라인 저장 · 동기화', 'C', '확인 필요', 'O', 'LiteDB · Mobile NRE · 동기화 로직은 직접 구현'],
        ['진행률 · 완료 요약', 'A', 'O', 'O', 'Dataset 집계 · ProgressBar 또는 Div']] },
    { k: 'context', no: 'IN06', n: '컨텍스트 워크스페이스', v: 'in', ex: '계약 등록 중 거래처 · 이전 계약 확인', dv: ['PC', 'Tablet', 'Mobile'], ty: ['워크스페이스', '업무 처리'],
      ps: '계약을 입력하다 거래처 정보나 이전 계약을 보려면 다른 메뉴를 열어야 하고, 돌아오면 입력 중이던 값이 사라지거나 다른 탭을 찾아 헤맨다. 이전 조건은 눈으로 보고 다시 친다.',
      df: '작성 화면을 떠나지 않고 옆 패널(Mobile 은 아래 시트)에서 거래처 · 이전 계약 · 단가 이력을 보고, 필요한 조건만 골라 가져온다. 작성은 탭으로 여러 건 열어 두고 임시 저장한다.',
      ov: '계약 등록 폼 옆에 보조 정보 패널을 두고, 거래처를 고르면 신용 등급 · 미수금 예외 · 이전 계약 · 단가 변동이 이어서 보인다. 이전 계약의 조건을 바뀌는 항목을 확인한 뒤 가져오고, 등록하면 프로세스(IN04) 검토 단계로 넘어간다.',
      sc: ['작성 탭 (최대 3건 · 저장 안 된 표시)', 'PC · Tablet 가로: 작성 폼 | 보조 정보 패널 (접기)', 'Tablet 세로: 보조 정보는 오른쪽 겹침 패널', 'Mobile: 보조 정보는 아래 시트 · 작성으로 돌아가기'],
      fn: ['거래처 찾기 팝업 → 보조 정보 자동 표시', '이전 계약 상세 → 바뀌는 항목 확인 후 조건 가져오기', '미수금 예외(IN03)와 진행 중 계약(IN04) 연결', '임시 저장 · 다시 열면 이어서 작성', '등록 → 프로세스 내비게이터 검토 단계로'],
      use: ['계약 · 견적 등록', '주문 · 발주 입력', '참조가 많은 입력 업무'],
      base: ['Div — 작성 영역 · 보조 패널', 'PopupDiv — 거래처 찾기', 'Tab 또는 Div 여러 개 — 작성 탭', 'Dataset — 작성 값 · 참조 데이터 (BindItem)'],
      dev: ['참조 조회 서비스 (거래처 · 이전 계약 · 단가)', '임시 저장 위치 (서버 또는 단말)', '작성 탭 수 제한 · 메모리'],
      nx: [['작성 폼 + 보조 패널', 'A', 'O', 'O', 'Div 두 개 · 패널 접기는 width · visible 변경'],
        ['거래처 찾기 팝업', 'A', 'O', 'O', 'PopupDiv trackPopup · closeUp 으로 값 반환 (Promise 반환은 24.0.0.900+)'],
        ['입력 유지 (조회 · 탭 전환)', 'A', 'O', 'O', 'Dataset 에 값 · BindItem — 패널 · 팝업을 열어도 Dataset 은 그대로'],
        ['조건 가져오기', 'B', 'O', 'O', 'Dataset setColumn · copyRow + 바뀌는 항목 비교 스크립트'],
        ['작성 탭 여러 건', 'B', 'O', 'O', 'Tab 페이지 · Div.url 마다 Dataset 분리 · 탭 수 제한'],
        ['임시 저장 · 이어서 작성', 'B', 'O', 'O', 'setPrivateProfile (WRE 는 localStorage) · 서버 저장이면 transaction'],
        ['Mobile 아래 시트', 'B', 'O', 'O', 'Div 위치 · 높이 변경 + nexacro.Animation (17.0.0.700+) 또는 즉시 표시']] });
  Object.assign(X.RUN, { process: sProc, field: sField, context: sCtx });
})();
