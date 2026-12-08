
(() => {
  const P = new URLSearchParams(location.search), root = document.documentElement, KEY = 'dp-pda-state';
  const SH = window.DPShell; SH.sprite();
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RES = { a: [360, 640, 1, '360×640'], b: [480, 800, 1.5, '480×800'], c: [720, 1280, 2, '720×1280'] };

  
  const ean = (b) => { let s = 0; for (let i = 0; i < 12; i++) s += +b[i] * (i % 2 ? 3 : 1); return b + ((10 - (s % 10)) % 10); };
  const NAMES = [['생수 500ml', 'A-01-01', 148], ['탄산수 레몬 350ml', 'A-01-02', 62], ['컵라면 매운맛', 'A-02-01', 96], ['즉석밥 210g', 'A-02-02', 120], ['우유 1L', 'B-01-01', 40], ['두유 190ml', 'B-01-02', 72],
    ['감자칩 오리지널', 'A-03-01', 55], ['초코 쿠키', 'A-03-02', 38], ['캔커피 라떼', 'A-01-03', 84], ['물티슈 70매', 'C-01-01', 30], ['건전지 AA 4입', 'C-01-02', 22], ['종이컵 50입', 'C-02-01', 45]];
  const ITEMS = NAMES.map(([n, loc, stock], i) => ({ i, n, loc, stock, bc: ean(`20${String(3100 + i * 73).padStart(4, '0')}000${String(100 + i).padStart(3, '0')}`) }));
  const byBc = (c) => ITEMS.find((x) => x.bc === c);
  const fmtBc = (c) => `${c[0]} ${c.slice(1, 7)} ${c.slice(7)}`;
  const IN = { 'IN-1208-01': { from: '거래처 A 식품', eta: '09:30', lines: [[0, 24], [2, 12], [3, 12], [6, 10]] }, 'IN-1208-02': { from: '거래처 B 생활', eta: '11:00', lines: [[9, 6], [10, 8], [11, 5]] }, 'IN-1208-03': { from: '거래처 C 유제품', eta: '14:00', lines: [[4, 12], [5, 24]] } };
  const OUT = { 'OUT-1208-07': { to: '3번 매장', due: '13:00', lines: [[0, 6], [8, 4], [1, 3], [6, 2], [9, 2]] }, 'OUT-1208-08': { to: '5번 매장', due: '15:30', lines: [[2, 4], [3, 6], [11, 2]] } };
  const ZONE = { 'A-01': ['A-01-01', 'A-01-02', 'A-01-03'], 'A-02': ['A-02-01', 'A-02-02'] };
  const itemsAt = (loc) => ITEMS.filter((x) => x.loc === loc);
  const sortLoc = (lines) => [...lines].sort((a, b) => ITEMS[a[0]].loc.localeCompare(ITEMS[b[0]].loc));
  Object.values(OUT).forEach((d) => { d.lines = sortLoc(d.lines); });

  
  const initState = () => ({ s: 'home', doc: null, loc: null, cur: null, inGot: {}, outGot: {}, cnt: {}, st: { 'IN-1208-03': '완료' }, look: [], last: null, qm: 'cont', snd: true,
    hist: [['08:52', '입고', 'IN-1208-03 · 우유 1L 외 1품목 36개', 'ok'], ['08:47', '입고', '등록되지 않은 바코드 2 990412 …', 'bad'], ['08:31', '조회', '두유 190ml · B-01-02', 'ok']] });
  let S;
  try { S = !P.has('fresh') && JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  S = Object.assign(initState(), S || {});
  const T = { res: RES[P.get('res')] ? P.get('res') : 'a', sim: ['ok', 'unk', 'dup'].includes(P.get('sim')) ? P.get('sim') : 'ok', sheet: null, toast: '', fx: null, mi: '' };
  const save = () => { if (P.has('fresh')) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {  } };   // fresh = 미리보기 · 캡처: 저장 상태를 읽지도 쓰지도 않는다
  if (P.get('s')) { S.s = P.get('s'); S.doc = P.get('doc') || S.doc; S.loc = P.get('loc') || S.loc; }
  const pd = () => document.getElementById('pd'), dev = document.getElementById('dev'), stage = document.getElementById('stage');
  const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const log = (type, txt, r) => { S.hist.unshift([now(), type, txt, r]); S.hist = S.hist.slice(0, 60); };
  const got = (map, doc, n) => (map[doc] ||= Array(n).fill(0));

  
  let ac;
  const beep = (k) => {
    if (!S.snd) return;
    try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const seq = k === 'ok' ? [[1760, 0, .07]] : k === 'warn' ? [[880, 0, .12], [880, .16, .12]] : [[220, 0, .14], [180, .18, .2]];
    seq.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'ok' ? 'sine' : 'square'; o.frequency.value = f; g.gain.value = .06; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d); });
  };
  function fb(k, t, sub, type) {
    S.last = { k, t, s: sub || '' }; if (type) log(type, `${t}${sub ? ` · ${sub}` : ''}`, k === 'ok' ? 'ok' : k);
    T.fx = k; beep(k); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(k === 'ok' ? 30 : [70, 50, 70]); } catch (e) {  }
    save(); render(); setTimeout(() => { T.fx = null; }, 50);
  }
  const toast = (m) => { T.toast = m; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { T.toast = ''; render(); }, 2200); };

  
  const unk = () => ean(`29${String(Math.floor(Math.random() * 1e10)).padStart(10, '0')}`);
  function simCode() {
    const sim = T.sim, s = S.s;
    if (sim === 'unk') return unk();
    if (s === 'in' && S.doc) { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length); const k = sim === 'dup' ? (L.findIndex((l, i) => g[i] >= l[1]) + 1 || (S.cur ?? 0) + 1) - 1 : L.findIndex((l, i) => g[i] < l[1]); return ITEMS[L[Math.max(0, k)][0]].bc; }
    if (s === 'out' && S.doc) { const L = OUT[S.doc].lines, g = got(S.outGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]); const done = L.findIndex((l, i) => g[i] >= l[1]); return ITEMS[L[sim === 'dup' ? (done >= 0 ? done : Math.min(L.length - 1, k + 1)) : Math.max(0, k)][0]].bc; }
    if (s === 'count') {
      if (!S.loc) { const all = Object.values(ZONE).flat(); return `LOC:${all.find((l) => !itemsAt(l).every((x) => S.cnt[x.bc] != null)) || all[0]}`; }
      const its = itemsAt(S.loc), c = sim === 'dup' ? its.find((x) => S.cnt[x.bc] != null) || its[0] : its.find((x) => S.cnt[x.bc] == null) || its[0]; return c.bc;
    }
    if (sim === 'dup' && S.look[0]) return S.look[0];
    const n = (S.look.length + 3) % ITEMS.length; return ITEMS[n].bc;
  }
  function onScan(code) {
    pressKeys();
    const it = byBc(code), s = S.s;
    if (s === 'in' && S.doc) return scanIn(code, it);
    if (s === 'out' && S.doc) return scanOut(code, it);
    if (s === 'count') return scanCount(code, it);
    if (s === 'inList' || s === 'outList') { const L = s === 'inList' ? IN : OUT, d = Object.keys(L).find((k) => !S.st[k]); if (!it && d && T.sim === 'ok') { S.doc = d; S.s = s === 'inList' ? 'in' : 'out'; return fb('ok', `${d} 전표를 열었습니다`, '전표 바코드 (시연)'); } }
    S.s = 'look';
    if (!it) return fb('bad', '등록되지 않은 바코드', fmtBc(code), '조회');
    if (S.look[0] === code) return fb('warn', '방금 조회한 상품입니다', `${it.n} · ${fmtBc(code)}`);
    S.look = [code, ...S.look.filter((c) => c !== code)].slice(0, 6); fb('ok', it.n, `${fmtBc(code)} · ${it.loc}`, '조회');
  }
  function scanIn(code, it) {
    const D = IN[S.doc], L = D.lines, g = got(S.inGot, S.doc, L.length);
    if (S.st[S.doc]) return fb('warn', '이미 처리를 끝낸 전표입니다', S.doc);
    if (!it) return fb('bad', '등록되지 않은 바코드', fmtBc(code), '입고');
    const k = L.findIndex((l) => l[0] === it.i);
    if (k < 0) return fb('bad', '이 전표에 없는 상품입니다', `${it.n} · 반품 · 오배송 확인`, '입고');
    S.cur = k;
    if (g[k] >= L[k][1]) return fb('bad', '예정 수량을 넘습니다', `${it.n} · ${g[k]}/${L[k][1]} 검수 완료`, '입고');
    if (S.qm === 'input') { openQty('in', k); return fb('ok', it.n, '수량을 입력하세요'); }
    g[k]++; fb('ok', `${it.n} +1`, `${g[k]}/${L[k][1]}${g[k] === L[k][1] ? ' · 품목 완료' : ''}`, '입고');
  }
  function scanOut(code, it) {
    const D = OUT[S.doc], L = D.lines, g = got(S.outGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]);
    if (k < 0) return fb('warn', '모든 품목을 피킹했습니다', '출고 완료를 누르세요');
    if (!it) return fb('bad', '등록되지 않은 바코드', fmtBc(code), '출고');
    const want = ITEMS[L[k][0]];
    if (it.i !== want.i) { const j = L.findIndex((l) => l[0] === it.i); return fb('bad', j >= 0 && g[j] >= L[j][1] ? '이미 피킹을 끝낸 상품입니다' : '다른 상품입니다', `${want.loc} ${want.n} 을(를) 스캔하세요`, '출고'); }
    if (S.qm === 'input') { openQty('out', k); return fb('ok', it.n, '수량을 입력하세요'); }
    g[k]++; const nx = L.findIndex((l, i) => g[i] < l[1]);
    fb('ok', `${it.n} +1`, g[k] === L[k][1] ? (nx >= 0 ? `피킹 완료 → 다음 ${ITEMS[L[nx][0]].loc}` : '모든 품목 완료') : `${g[k]}/${L[k][1]}`, '출고');
  }
  function scanCount(code, it) {
    if (code.startsWith('LOC:')) { S.loc = code.slice(4); return fb('ok', `위치 ${S.loc}`, `${itemsAt(S.loc).length}품목 · 상품을 스캔하세요`); }
    if (!S.loc) return fb('warn', '위치를 먼저 스캔하세요', '선반의 위치 라벨');
    if (!it) return fb('bad', '등록되지 않은 바코드', fmtBc(code), '조사');
    if (it.loc !== S.loc) return fb('bad', '다른 위치의 상품입니다', `${it.n} · 등록 위치 ${it.loc}`, '조사');
    if (S.cnt[it.bc] != null) { openQty('cnt', it.bc); return fb('warn', '이미 조사한 상품입니다', `${it.n} · 수량을 다시 입력합니다`); }
    openQty('cnt', it.bc); fb('ok', it.n, '실제 수량을 입력하세요');
  }

  
  function openQty(kind, ref) {
    let v, max, title, sub;
    if (kind === 'in') { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length); v = g[ref] || L[ref][1]; max = L[ref][1]; title = ITEMS[L[ref][0]].n; sub = `예정 ${L[ref][1]} · 현재 ${g[ref]}`; }
    if (kind === 'out') { const L = OUT[S.doc].lines, g = got(S.outGot, S.doc, L.length); v = L[ref][1]; max = L[ref][1]; title = ITEMS[L[ref][0]].n; sub = `${ITEMS[L[ref][0]].loc} · 지시 ${L[ref][1]}`; }
    if (kind === 'cnt') { const it = byBc(ref); v = S.cnt[ref] ?? 0; max = 9999; title = it.n; sub = `${it.loc} · 실사 수량 (전산 재고는 입력 후 표시)`; }
    T.sheet = { kind, ref, v: String(v), max, title, sub, fresh: true }; render();
  }
  function qtyHtml() {
    const q = T.sheet, n = +q.v || 0, over = n > q.max;
    return `<div class="dim" data-a="sheetX"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="수량 입력"><div class="hd"><div style="flex:1"><b>${esc(q.title)}</b><small>${esc(q.sub)}</small></div><button class="ib" data-a="sheetX" aria-label="닫기" style="width:40px;height:40px;display:grid;place-items:center">${I('close')}</button></div>
      <div class="qty"><button data-a="qd" data-v="-1" aria-label="하나 줄이기">−</button><div class="v${over ? ' bad' : ''}" aria-live="polite">${n}<small>${q.kind === 'cnt' ? '실사 수량' : '수량'}</small></div><button data-a="qd" data-v="1" aria-label="하나 늘리기">+</button></div>
      ${over ? `<div class="msg">${I('error')}지시 · 예정 수량 ${q.max}을(를) 넘을 수 없습니다</div>` : ''}
      <div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-a="qn" data-v="${d}">${d}</button>`).join('')}<button class="fn" data-a="qc">지우기</button><button data-a="qn" data-v="0">0</button><button class="fn" data-a="qb" aria-label="한 자리 지우기">${I('back')}</button></div>
      <div class="bt"><button data-a="sheetX">취소</button><button class="p" data-a="qok"${over ? ' disabled style="opacity:.45"' : ''}>확인</button></div></div>`;
  }
  function qtyOk() {
    const q = T.sheet, n = +q.v || 0; if (n > q.max) return;
    T.sheet = null;
    if (q.kind === 'in') { const L = IN[S.doc].lines; got(S.inGot, S.doc, L.length)[q.ref] = n; fb('ok', `${ITEMS[L[q.ref][0]].n} ${n}개`, `${n}/${L[q.ref][1]} 수량 입력`, '입고'); }
    if (q.kind === 'out') { const L = OUT[S.doc].lines; got(S.outGot, S.doc, L.length)[q.ref] = n; fb('ok', `${ITEMS[L[q.ref][0]].n} ${n}개`, `${n}/${L[q.ref][1]} 수량 입력`, '출고'); }
    if (q.kind === 'cnt') { const it = byBc(q.ref); S.cnt[q.ref] = n; const d = n - it.stock; fb(d === 0 ? 'ok' : 'warn', `${it.n} 실사 ${n}`, d === 0 ? '전산 재고와 같습니다' : `전산 ${it.stock} · 차이 ${d > 0 ? '+' : ''}${d}`, '조사'); }
  }

  
  const back = { look: 'home', inList: 'home', outList: 'home', in: 'inList', out: 'outList', count: 'home', hist: 'home', set: 'home', fin: 'home' };
  const TITLE = { home: '작업 현황', look: '상품 조회', inList: '입고 전표', outList: '출고 지시', count: '재고 조사', hist: '작업 이력', set: '스캔 설정', fin: '처리 완료' };
  const prog = (L, g) => { const t = L.reduce((a, l) => a + l[1], 0), d = L.reduce((a, l, i) => a + Math.min(g[i], l[1]), 0); return [d, t]; };
  const docRow = (id, d, map, kind) => { const g = got(map, id, d.lines.length), [a, t] = prog(d.lines, g), st = S.st[id]; return `<button class="row${st ? ' done' : ''}" data-a="open" data-v="${kind}|${id}"><div class="m"><b>${id}</b><small>${kind === 'in' ? `${d.from} · 도착 ${d.eta}` : `${d.to} · 마감 ${d.due}`} · ${d.lines.length}품목</small><div class="bar${st ? ' ok' : ''}" style="margin-top:6px"><i style="width:${(a / t) * 100}%"></i></div></div><div class="q">${a}<small>/${t}</small></div>${st ? `<span class="chip ${st === '완료' ? 'ok' : 'warn'}">${st}</span>` : ''}</button>`; };
  function screen() {
    const s = S.s;
    if (s === 'home') {
      const inDone = Object.keys(IN).filter((k) => S.st[k]).length, outL = Object.entries(OUT).reduce((a, [k, d]) => a + d.lines.filter((l, i) => got(S.outGot, k, d.lines.length)[i] >= l[1]).length, 0), outT = Object.values(OUT).reduce((a, d) => a + d.lines.length, 0);
      const locs = Object.values(ZONE).flat(), locDone = locs.filter((l) => itemsAt(l).every((x) => S.cnt[x.bc] != null)).length;
      const open = S.doc && (S.s === 'home') && !S.st[S.doc] ? S.doc : null;
      return `${open ? `<button class="resume" data-a="open" data-v="${open.startsWith('IN') ? 'in' : 'out'}|${open}">${I('refresh')}<div class="m"><b>이어서 작업</b><small>${open} · 마지막 상태 그대로</small></div>${I('right')}</button>` : ''}
        <div class="kpi3"><div class="k"><span>입고 전표</span><b>${inDone}<small>/${Object.keys(IN).length}</small></b></div><div class="k"><span>피킹 품목</span><b>${outL}<small>/${outT}</small></b></div><div class="k"><span>조사 위치</span><b>${locDone}<small>/${locs.length}</small></b></div></div>
        <div class="menu">${[['look', 'search', '상품 조회', '바코드로 재고 · 위치'], ['inList', 'download', '입고', '전표 검수'], ['outList', 'upload', '출고', '위치 순 피킹'], ['count', 'inventory', '재고 조사', '위치별 실사'], ['hist', 'recent', '작업 이력', '스캔 · 처리 기록'], ['set', 'settings', '스캔 설정', '연속 스캔 · 소리']].map(([k, ic, b, sp]) => `<button data-a="go" data-v="${k}">${I(ic)}<b>${b}</b><span>${sp}</span></button>`).join('')}</div>
        <p class="hint">${I('info')}<span>단말의 노란 SCAN 버튼 · 키보드 F8 또는 스페이스로 스캔합니다. 어느 화면에서든 스캔하면 상품을 조회합니다.</span></p>`;
    }
    if (s === 'look') {
      const it = S.look[0] && byBc(S.look[0]), bad = S.last && S.last.k === 'bad';
      return `<div class="mi"><button type="button" class="box${T.mi ? ' on' : ''}" data-a="miOpen" style="text-align:left">${T.mi ? esc(T.mi) : '<span class="ph">바코드 직접 입력 (손상 라벨)</span>'}</button><button data-a="miOpen" aria-label="직접 입력">${I('edit')}</button></div>
        ${it && !bad ? `<div class="card prod"><span class="loc" style="justify-self:start">${it.loc}</span><div class="t">${esc(it.n)}</div><div class="hint" style="font-size:12.5px">${fmtBc(it.bc)}</div>
          <div class="kv" style="margin-top:6px"><span>전산 재고</span><b class="big-n">${it.stock}<small style="font-size:13px;color:var(--tx3)"> 개</small></b><span>입고 예정</span><b>${Object.values(IN).reduce((a, d) => a + d.lines.filter((l) => l[0] === it.i).reduce((x, l) => x + l[1], 0), 0)}개</b><span>출고 지시</span><b>${Object.values(OUT).reduce((a, d) => a + d.lines.filter((l) => l[0] === it.i).reduce((x, l) => x + l[1], 0), 0)}개</b><span>실사</span><b>${S.cnt[it.bc] ?? '—'}</b></div></div>`
          : `<div class="card" style="justify-items:center;text-align:center;padding:22px 12px;color:var(--tx2)">${I('qr')}<b style="color:var(--tx)">${bad ? '다시 스캔하세요' : '상품 바코드를 스캔하세요'}</b><span style="font-size:12.5px">${bad ? '라벨이 손상되었으면 직접 입력을 누르세요' : '조회 결과가 여기에 크게 표시됩니다'}</span></div>`}
        ${S.look.length > 1 ? `<div class="sec">최근 조회</div><div class="rows">${S.look.slice(1).map((c) => { const x = byBc(c); return `<button class="row" data-a="relook" data-v="${c}"><div class="m"><b>${esc(x.n)}</b><small>${fmtBc(c)}</small></div><span class="loc">${x.loc}</span></button>`; }).join('')}</div>` : ''}`;
    }
    if (s === 'inList') return `<div class="sec">오늘 입고 ${Object.keys(IN).length}건</div><div class="rows">${Object.entries(IN).map(([k, d]) => docRow(k, d, S.inGot, 'in')).join('')}</div>`;
    if (s === 'outList') return `<div class="sec">오늘 출고 ${Object.keys(OUT).length}건 · 위치 순 피킹</div><div class="rows">${Object.entries(OUT).map(([k, d]) => docRow(k, d, S.outGot, 'out')).join('')}</div>`;
    if (s === 'in') {
      const D = IN[S.doc], g = got(S.inGot, S.doc, D.lines.length), [a, t] = prog(D.lines, g);
      return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b>${S.doc}</b>${S.st[S.doc] ? `<span class="chip ok">${S.st[S.doc]}</span>` : `<span class="chip br">${S.qm === 'cont' ? '연속 스캔 +1' : '스캔 후 수량 입력'}</span>`}</div><small style="color:var(--tx2)">${D.from} · 도착 ${D.eta}</small><div class="bar${a === t ? ' ok' : ''}"><i style="width:${(a / t) * 100}%"></i></div><small class="tnum" style="color:var(--tx2)">검수 ${a} / ${t}개</small></div>
        <div class="rows">${D.lines.map(([i, e], k) => `<button class="row${g[k] >= e ? ' done' : ''}${S.cur === k ? ' cur' : ''}" data-a="lineQty" data-v="${k}"><div class="m"><b>${esc(ITEMS[i].n)}</b><small>${fmtBc(ITEMS[i].bc)}</small></div><div class="q">${g[k]}<small>/${e}</small></div></button>`).join('')}</div>`;
    }
    if (s === 'out') {
      const D = OUT[S.doc], L = D.lines, g = got(S.outGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]);
      if (k < 0) return `<div class="fin"><div class="ok">${I('check')}</div><b>모든 품목을 피킹했습니다</b><p>${S.doc} · ${D.to}<br>출고 완료를 눌러 전표를 마감하세요.</p></div>`;
      const it = ITEMS[L[k][0]];
      return `<div class="pick" aria-live="polite"><div style="display:flex;justify-content:space-between;align-items:center"><span class="loc">${it.loc}</span><span class="chip">${k + 1} / ${L.length} 위치</span></div><b class="nm">${esc(it.n)}</b><span class="bc">${fmtBc(it.bc)}</span><div class="qq"><b>${g[k]}</b><span>/ ${L[k][1]}개 피킹</span></div><div class="bar"><i style="width:${(g[k] / L[k][1]) * 100}%"></i></div></div>
        <div class="sec">${S.doc} · ${D.to}</div><div class="rows">${L.map(([i, q], j) => `<div class="row${g[j] >= q ? ' done' : ''}${j === k ? ' cur' : ''}"><span class="loc">${ITEMS[i].loc}</span><div class="m"><b>${esc(ITEMS[i].n)}</b></div><div class="q">${g[j]}<small>/${q}</small></div></div>`).join('')}</div>`;
    }
    if (s === 'count') {
      if (!S.loc) return `<div class="card" style="justify-items:center;text-align:center;padding:16px 12px;color:var(--tx2)">${I('location')}<b style="color:var(--tx)">위치 라벨을 스캔하세요</b><span style="font-size:12.5px">또는 아래에서 위치를 고르세요</span></div>
        ${Object.entries(ZONE).map(([z, locs]) => `<div class="sec">${z} 구역</div><div class="rows">${locs.map((l) => { const its = itemsAt(l), c = its.filter((x) => S.cnt[x.bc] != null).length; return `<button class="row${c === its.length ? ' done' : ''}" data-a="loc" data-v="${l}"><span class="loc">${l}</span><div class="m"><b>${its.length}품목</b><small>${c === its.length ? '조사 완료' : c ? `${c}품목 조사` : '미조사'}</small></div>${c === its.length ? `<span class="chip ok">완료</span>` : I('right')}</button>`; }).join('')}</div>`).join('')}`;
      return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="loc" style="height:30px;font-size:17px">${S.loc}</span><span class="chip br">블라인드 실사</span></div><small style="color:var(--tx2)">전산 재고는 수량을 입력한 뒤에 보여 줍니다.</small></div>
        <div class="rows">${itemsAt(S.loc).map((x) => { const c = S.cnt[x.bc], d = c == null ? null : c - x.stock; return `<button class="row${c != null && d === 0 ? ' done' : ''}" data-a="cntRow" data-v="${x.bc}"><div class="m"><b>${esc(x.n)}</b><small>${c == null ? fmtBc(x.bc) : `전산 ${x.stock} · 실사 ${c}`}</small></div>${c == null ? '<span class="chip">미조사</span>' : d === 0 ? '<span class="chip ok">일치</span>' : `<span class="chip bad">${d > 0 ? '+' : ''}${d}</span>`}</button>`; }).join('')}</div>`;
    }
    if (s === 'hist') {
      const f = T.hf || '전체', list = S.hist.filter((h) => f === '전체' || (f === '오류' ? h[3] === 'bad' : h[1] === f));
      return `<div class="fseg" role="group" aria-label="이력 거르기">${['전체', '입고', '출고', '조사', '조회', '오류'].map((x) => `<button data-a="hf" data-v="${x}" aria-pressed="${f === x}">${x}</button>`).join('')}</div>
        <div class="rows">${list.length ? list.map((h) => `<div class="row"><div class="m"><b style="white-space:normal;font-size:14px">${esc(h[2])}</b><small>${h[0]} · ${h[1]}</small></div><span class="chip ${h[3] === 'ok' ? 'ok' : h[3] === 'bad' ? 'bad' : 'warn'}">${h[3] === 'ok' ? '성공' : h[3] === 'bad' ? '오류' : '확인'}</span></div>`).join('') : '<div class="row"><div class="m"><small>기록이 없습니다</small></div></div>'}</div>`;
    }
    if (s === 'set') return `<div class="sec">스캔 후 처리</div><div class="rows">${[['cont', '연속 스캔', '스캔할 때마다 수량 +1 (같은 상품을 여러 번)'], ['input', '스캔 후 수량 입력', '박스 단위 · 많은 수량을 한 번에']].map(([k, b, sm]) => `<button class="row" data-a="qm" data-v="${k}" role="radio" aria-checked="${S.qm === k}"><div class="m"><b>${b}</b><small style="white-space:normal">${sm}</small></div>${S.qm === k ? `<span class="chip br">${I('check')}사용</span>` : ''}</button>`).join('')}</div>
      <div class="sec">알림</div><div class="rows"><button class="row" data-a="snd" role="switch" aria-checked="${S.snd}"><div class="m"><b>스캔 소리</b><small>성공 한 번 · 오류 낮은 음 두 번</small></div><span class="chip ${S.snd ? 'ok' : ''}">${S.snd ? '켜짐' : '꺼짐'}</span></button></div>
      <div class="sec">작업 데이터</div><div class="rows"><button class="row" data-a="reset"><div class="m"><b style="color:var(--bad)">시연 작업 초기화</b><small>이 브라우저에 저장한 진행 상태를 지웁니다</small></div></button></div>`;
    if (s === 'fin') { const f = T.fin || {}; return `<div class="fin"><div class="ok">${I('check')}</div><b>${esc(f.t || '처리했습니다')}</b><p>${esc(f.s || '')}</p></div><div class="rows">${(f.rows || []).map((r) => `<div class="row"><div class="m"><b>${esc(r[0])}</b></div><div class="q">${esc(r[1])}</div></div>`).join('')}</div>`; }
    return '';
  }
  function actions() {
    const s = S.s, scan = `<button class="scan" data-a="scan">${I('qr')}스캔</button>`;
    if (s === 'in') return `<button data-a="lineQty" data-v="${S.cur ?? 0}">${I('edit')}수량</button>${scan}<button class="p" data-a="finIn"${S.st[S.doc] ? ' disabled' : ''}>${I('check')}입고 완료</button>`;
    if (s === 'out') { const L = OUT[S.doc].lines, g = got(S.outGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]); return k < 0 ? `<button class="p w2" data-a="finOut"${S.st[S.doc] ? ' disabled' : ''}>${I('check')}출고 완료</button>` : `<button data-a="skip">${I('swap')}건너뛰기</button>${scan}<button data-a="lineQty" data-v="${k}">${I('edit')}수량</button>`; }
    if (s === 'count') return S.loc ? `<button data-a="locX">${I('location')}위치 변경</button>${scan}<button class="p" data-a="finCnt">${I('check')}조사 완료</button>` : `${scan}`;
    if (s === 'fin') return `<button data-a="go" data-v="home">${I('home')}작업 현황</button><button class="p" data-a="go" data-v="${T.fin?.next || 'home'}">${I('right')}다음 작업</button>`;
    if (s === 'hist' || s === 'set') return '';
    return scan;
  }
  function render() {
    const [w, h, dens] = RES[T.res], dw = Math.round(w / dens), dh = Math.round(h / dens);
    const L = S.last, scl = L ? `<div class="scl ${L.k}" role="status" aria-live="assertive">${I(L.k === 'ok' ? 'check_circle-fill' : L.k === 'bad' ? 'error-fill' : 'warning')}<div class="m">${esc(L.t)}<small>${esc(L.s)}</small></div></div>` : '<div class="scl idle">' + I('qr') + '<div class="m">스캔 대기 중</div></div>';
    const act = actions();
    dev.innerHTML = `<div class="dev-top"><span class="win"></span><span class="led ${T.fx === 'ok' ? 'ok' : T.fx === 'bad' ? 'bad' : ''}"></span></div><button class="side l" data-a="scan" aria-label="왼쪽 스캔 버튼"></button><button class="side r" data-a="scan" aria-label="오른쪽 스캔 버튼"></button>
      <div id="pd" class="${dw < 350 ? 'narrow' : ''}${T.fx === 'bad' ? ' shake' : ''}" style="width:${dw}px;height:${dh}px">
        <div class="stb"><span>${now()}</span><span class="sp"></span>${I('wifi')}${I('battery')}<span>87%</span></div>
        <div class="apb">${S.s === 'home' ? '' : `<button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button>`}<h1>${S.s === 'in' || S.s === 'out' ? S.doc : TITLE[S.s]}</h1>${S.s === 'home' ? '<div class="who">현장 A조<br>작업자 01</div>' : `<button class="ib" data-a="go" data-v="home" aria-label="작업 현황">${I('home')}</button>`}</div>
        ${scl}<div class="pm">${screen()}</div>${act ? `<div class="pab">${act}</div>` : ''}
        ${T.fx ? `<div class="flash" style="--fc:var(--${T.fx === 'ok' ? 'ok' : T.fx === 'bad' ? 'bad' : 'warn'})"></div>` : ''}
        ${T.sheet ? (T.sheet.kind === 'mi' ? miHtml() : T.sheet.kind === 'confirm' ? cfHtml() : qtyHtml()) : ''}${T.toast ? `<div class="ptoast" role="status">${I('check_circle-fill')}<span>${esc(T.toast)}</span></div>` : ''}
      </div>
      <div class="dev-keys"><button data-a="back" aria-label="뒤로 키">${I('back')}</button><button class="trig" data-a="scan">SCAN</button><button data-a="go" data-v="home" aria-label="홈 키">${I('home')}</button></div>`;
    strip(dw, dh, dens); fit();
  }
  const miHtml = () => `<div class="dim" data-a="sheetX"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="바코드 직접 입력"><div class="hd"><div style="flex:1"><b>바코드 직접 입력</b><small>13자리 · 마지막은 검사 숫자</small></div></div>
    <div class="mi"><div class="box on">${T.mi ? esc(T.mi) : '<span class="ph">숫자를 누르세요</span>'}</div></div>
    <div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-a="mn" data-v="${d}">${d}</button>`).join('')}<button class="fn" data-a="mc">지우기</button><button data-a="mn" data-v="0">0</button><button class="fn" data-a="mb" aria-label="한 자리 지우기">${I('back')}</button></div>
    <p class="hint">${I('info')}<span>시연 — ${fmtBc(ITEMS[4].bc)} (우유 1L)</span></p><div class="bt"><button data-a="sheetX">취소</button><button class="p" data-a="mok"${T.mi.length === 13 ? '' : ' disabled style="opacity:.45"'}>조회</button></div></div>`;
  const cfHtml = () => { const c = T.sheet; return `<div class="dim" data-a="sheetX"></div><div class="sheet" role="alertdialog" aria-modal="true"><div class="hd">${I('warning')}<b>${esc(c.t)}</b></div><p style="font-size:13.5px;color:var(--tx2)">${esc(c.s)}</p><div class="bt"><button data-a="sheetX">계속 작업</button><button class="p" data-a="cfOk">${esc(c.ok)}</button></div></div>`; };
  function fit() { const sw = stage.clientWidth - 48, sh = stage.clientHeight - 48, r = dev.getBoundingClientRect(), W = dev.offsetWidth, H = dev.offsetHeight; dev.style.transform = `translate(-50%, -50%) scale(${Math.min(sw / W, sh / H, 1.3)})`; return r; }
  const PTPL = [['home', '작업 현황'], ['look', '상품 조회 · 스캔'], ['inList', '상품 입고'], ['outList', '상품 출고 · 피킹'], ['count', '재고 조사'], ['hist', '작업 이력']];
  function strip(dw, dh, dens) {
    const cur = { in: 'inList', out: 'outList' }[S.s] || S.s, has = PTPL.some((x) => x[0] === cur);
    SH.strip({ prod: 'pda', res: Object.entries(RES).map(([k, r]) => [k, `${r[3]} · ${r[2]}x`]), resCur: T.res, tpl: has ? PTPL : [['', '— 현재 화면 —'], ...PTPL], tplCur: has ? cur : '',
      extra: `<div class="sc-seg" role="group" aria-label="다음 스캔 결과"><span style="padding:0 8px;color:#8a919c;align-self:center">다음 스캔</span>${[['ok', '정상'], ['unk', '미등록'], ['dup', '중복']].map(([k, l]) => `<a href="#" data-sim="${k}" class="${T.sim === k ? 'on' : ''}" aria-pressed="${T.sim === k}">${l}</a>`).join('')}</div><button class="sc-btn" data-a="reset">초기화</button>`,
      badge: '신규 설계 · 납품 실적 아님', note: `${dw}×${dh}dp (밀도 ${dens}) · 가상 데이터 · 실제 스캐너 연동 없음`,
      on: (k, v) => { if (k === 'style') render(); if (k === 'res') { T.res = v; render(); } if (k === 'tpl' && v) { T.sheet = null; H.go(v); } } });
  }
  function pressKeys() { document.querySelectorAll('.dev .trig, .dev .side').forEach((b) => { b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 140); }); }
  const finish = (t, s, rows, next) => { T.fin = { t, s, rows, next }; S.s = 'fin'; save(); render(); };

  
  const H = {
    go: (v) => { S.s = v; if (v === 'count') S.loc = S.loc || null; save(); render(); },
    back: () => { if (T.sheet) { T.sheet = null; render(); return; } if (S.s === 'count' && S.loc) { S.loc = null; } else S.s = back[S.s] || 'home'; save(); render(); },
    open: (v) => { const [k, id] = v.split('|'); S.s = k; S.doc = id; S.cur = null; save(); render(); },
    scan: () => onScan(simCode()),
    lineQty: (v) => { if (S.s === 'in' && S.st[S.doc]) return; openQty(S.s, +v); },
    cntRow: (v) => openQty('cnt', v),
    loc: (v) => { S.loc = v; save(); render(); }, locX: () => { S.loc = null; save(); render(); },
    qd: (v) => { const q = T.sheet; q.v = String(Math.max(0, (+q.v || 0) + +v)); q.fresh = false; render(); },
    qn: (v) => { const q = T.sheet; q.v = q.fresh ? v : String(+(q.v + v)).slice(0, 4); q.fresh = false; render(); },
    qc: () => { T.sheet.v = '0'; T.sheet.fresh = false; render(); }, qb: () => { T.sheet.v = T.sheet.v.slice(0, -1) || '0'; T.sheet.fresh = false; render(); },
    qok: qtyOk, sheetX: () => { T.sheet = null; render(); },
    miOpen: () => { T.mi = ''; T.sheet = { kind: 'mi' }; render(); },
    mn: (v) => { if (T.mi.length < 13) T.mi += v; render(); }, mc: () => { T.mi = ''; render(); }, mb: () => { T.mi = T.mi.slice(0, -1); render(); },
    mok: () => { const c = T.mi; T.sheet = null; T.mi = ''; if (c !== ean(c.slice(0, 12))) { S.s = 'look'; fb('bad', '검사 숫자가 맞지 않습니다', `${fmtBc(c)} · 번호를 다시 확인하세요`, '조회'); } else onScan(c); },
    relook: (v) => { S.look = [v, ...S.look.filter((c) => c !== v)]; const x = byBc(v); S.last = { k: 'ok', t: x.n, s: `${fmtBc(v)} · ${x.loc}` }; save(); render(); },
    skip: () => { const L = OUT[S.doc].lines, g = got(S.outGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]); if (k < 0 || k === L.length - 1) { toast('마지막 위치입니다'); return; } const [ln] = L.splice(k, 1); L.push(ln); const [gv] = g.splice(k, 1); g.push(gv); fb('warn', `${ITEMS[ln[0]].loc} 건너뜀`, '목록 끝으로 옮겼습니다 · 결품 확인', '출고'); },
    finIn: () => { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length), rest = L.filter((l, i) => g[i] < l[1]).length;
      if (rest) { T.sheet = { kind: 'confirm', t: `미검수 ${rest}품목이 있습니다`, s: '부분 입고로 저장하면 남은 수량은 미입고로 남습니다.', ok: '부분 입고', act: 'in' }; render(); } else doFinIn(); },
    cfOk: () => { const a = T.sheet.act; T.sheet = null; if (a === 'in') doFinIn(); if (a === 'cnt') doFinCnt(); },
    finOut: () => { const D = OUT[S.doc], g = got(S.outGot, S.doc, D.lines.length); S.st[S.doc] = '완료'; log('출고', `${S.doc} 출고 완료 · ${D.lines.length}품목`, 'ok');
      finish('출고 처리를 끝냈습니다', `${S.doc} · ${D.to}`, D.lines.map(([i, q], k) => [ITEMS[i].n, `${g[k]}/${q}`]), 'outList'); },
    finCnt: () => { const rest = itemsAt(S.loc).filter((x) => S.cnt[x.bc] == null).length; if (rest) { T.sheet = { kind: 'confirm', t: `미조사 ${rest}품목이 있습니다`, s: '조사하지 않은 품목은 다음 조사 때 다시 표시됩니다.', ok: '그대로 완료', act: 'cnt' }; render(); } else doFinCnt(); },
    hf: (v) => { T.hf = v; render(); }, qm: (v) => { S.qm = v; save(); toast(v === 'cont' ? '연속 스캔: 스캔할 때마다 +1' : '스캔 후 수량을 입력합니다'); }, snd: () => { S.snd = !S.snd; save(); render(); },
    reset: () => { localStorage.removeItem(KEY); S = initState(); T.sheet = null; T.hf = null; render(); toast('시연 작업을 초기화했습니다'); },
  };
  function doFinIn() { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length), full = L.every((l, i) => g[i] >= l[1]); S.st[S.doc] = full ? '완료' : '부분'; log('입고', `${S.doc} ${full ? '입고 완료' : '부분 입고'} · ${prog(L, g).join('/')}개`, full ? 'ok' : 'warn');
    finish(full ? '입고 처리를 끝냈습니다' : '부분 입고로 저장했습니다', `${S.doc} · ${IN[S.doc].from}`, L.map(([i, e], k) => [ITEMS[i].n, `${g[k]}/${e}`]), 'inList'); }
  function doFinCnt() { const its = itemsAt(S.loc), diff = its.filter((x) => S.cnt[x.bc] != null && S.cnt[x.bc] !== x.stock).length; log('조사', `${S.loc} 조사 완료 · 차이 ${diff}품목`, diff ? 'warn' : 'ok');
    const l = S.loc; S.loc = null; finish('재고 조사를 저장했습니다', `${l} · 차이 ${diff}품목`, its.map((x) => [x.n, S.cnt[x.bc] == null ? '미조사' : `${S.cnt[x.bc]} (전산 ${x.stock})`]), 'count'); }

  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-sim]');
    if (r) { e.preventDefault(); T.sim = r.dataset.sim; render(); return; }
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; if (H[el.dataset.a]) H[el.dataset.a](el.dataset.v, el);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F8' || (e.key === ' ' && !T.sheet && e.target === document.body)) { e.preventDefault(); H.scan(); return; }
    if (T.sheet && T.sheet.kind !== 'confirm') { if (/^\d$/.test(e.key)) (T.sheet.kind === 'mi' ? H.mn : H.qn)(e.key); else if (e.key === 'Backspace') (T.sheet.kind === 'mi' ? H.mb : H.qb)(); else if (e.key === 'Enter') (T.sheet.kind === 'mi' ? H.mok : H.qok)(); }
    if (e.key === 'Escape') H.back();
  });
  window.addEventListener('resize', fit);
  setInterval(() => { const t = document.querySelector('.stb span'); if (t) t.textContent = now(); }, 15000);

  render();
  const n = +(P.get('scan') || 0); for (let i = 0; i < n; i++) H.scan();
  if (P.get('sheet') === 'qty' && (S.s === 'in' || S.s === 'out')) openQty(S.s, S.cur ?? 0);
  if (P.get('sheet') === 'qty' && S.s === 'count' && S.loc) openQty('cnt', itemsAt(S.loc)[0].bc);
})();
