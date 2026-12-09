
(() => {
  const P = new URLSearchParams(location.search), root = document.documentElement, KEY = 'dp-pda-state';
  const SH = window.DPShell; SH.sprite();
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RES = { a: [360, 640, 1, '360×640'], b: [480, 800, 1.5, '480×800'], c: [720, 1280, 2, '720×1280'] };
  const DEV = { touch: { n: 'Full Touch', res: RES, def: 'a' },
    compact: { n: 'Compact Keypad', res: { qvga: [240, 320, 1, '240×320 QVGA'], wvga: [480, 800, 1.5, '480×800 WVGA'] }, def: 'qvga' },
    rugged: { n: 'Rugged Keypad', res: { wvga: [480, 800, 1.5, '480×800 WVGA'], qvga: [240, 320, 1, '240×320 QVGA'] }, def: 'wvga' } };

  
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
  const ty0 = DEV[P.get('type')] ? P.get('type') : 'touch';
  const T = { type: ty0, res: DEV[ty0].res[P.get('res')] ? P.get('res') : DEV[ty0].def, o: P.get('o') === 'l' && ty0 === 'touch' ? 'l' : 'p', z: P.get('z') === '100' ? '100' : 'fit', kc: 0, sim: ['ok', 'unk', 'dup'].includes(P.get('sim')) ? P.get('sim') : 'ok', sheet: null, toast: '', fx: null, mi: '' };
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
    if (T.type !== 'touch') return renderKp();
    const [w0, h0, dens] = RES[T.res], land = T.o === 'l', [w, h] = land ? [h0, w0] : [w0, h0], dw = Math.round(w / dens), dh = Math.round(h / dens);
    if (dev.dataset.cfg) dev.removeAttribute('style');   // 키패드 단말의 실물 비율 값 지우기
    dev.className = `dev${land ? ' land' : ''}`; dev.dataset.cfg = '';
    const L = S.last, scl = L ? `<div class="scl ${L.k}" role="status" aria-live="assertive">${I(L.k === 'ok' ? 'check_circle-fill' : L.k === 'bad' ? 'error-fill' : 'warning')}<div class="m">${esc(L.t)}<small>${esc(L.s)}</small></div></div>` : '<div class="scl idle">' + I('qr') + '<div class="m">스캔 대기 중</div></div>';
    const act = actions();
    dev.innerHTML = `<div class="dev-top"><span class="win"></span><span class="led ${T.fx === 'ok' ? 'ok' : T.fx === 'bad' ? 'bad' : ''}"></span></div><button class="side l" data-a="scan" aria-label="왼쪽 스캔 버튼"></button><button class="side r" data-a="scan" aria-label="오른쪽 스캔 버튼"></button>
      <div id="pd" class="${dw < 350 ? 'narrow' : ''}${land ? ' land' : ''}${T.fx === 'bad' ? ' shake' : ''}" style="width:${dw}px;height:${dh}px">
        <div class="stb"><span>${now()}</span><span class="sp"></span>${I('wifi')}${I('battery')}<span>87%</span></div>
        <div class="apb">${S.s === 'home' ? '' : `<button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button>`}<h1>${S.s === 'in' || S.s === 'out' ? S.doc : TITLE[S.s]}</h1>${S.s === 'home' ? '<div class="who">현장 A조<br>작업자 01</div>' : `<button class="ib" data-a="go" data-v="home" aria-label="작업 현황">${I('home')}</button>`}</div>
        ${scl}<div class="pm">${screen()}</div>${act ? `<div class="pab">${act}</div>` : ''}
        ${T.fx ? `<div class="flash" style="--fc:var(--${T.fx === 'ok' ? 'ok' : T.fx === 'bad' ? 'bad' : 'warn'})"></div>` : ''}
        ${T.sheet ? (T.sheet.kind === 'mi' ? miHtml() : T.sheet.kind === 'confirm' ? cfHtml() : qtyHtml()) : ''}${T.toast ? `<div class="ptoast" role="status">${I('check_circle-fill')}<span>${esc(T.toast)}</span></div>` : ''}
      </div>
      <div class="dev-keys"><button data-a="back" aria-label="뒤로 키">${I('back')}</button><button class="trig" data-a="scan">SCAN</button><button data-a="go" data-v="home" aria-label="홈 키">${I('home')}</button></div>`;
    if (land) landSplit();
    strip(`${w}×${h}px · ${dw}×${dh}dp (밀도 ${dens})`); fit();
  }
  function landSplit() {
    const pm = pd().querySelector('.pm'), ch = [...pm.children], i = ch.findIndex((x) => x.matches('.sec, .rows'));
    if (i <= 0 || !ch.slice(0, i).some((x) => x.matches('.card, .pick, .mi, .fin'))) return;
    const a = document.createElement('div'), b = document.createElement('div'); a.className = b.className = 'pcol';
    ch.slice(0, i).forEach((x) => a.append(x)); ch.slice(i).forEach((x) => b.append(x)); pm.classList.add('two'); pm.append(a, b);
  }
  const miHtml = () => `<div class="dim" data-a="sheetX"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="바코드 직접 입력"><div class="hd"><div style="flex:1"><b>바코드 직접 입력</b><small>13자리 · 마지막은 검사 숫자</small></div></div>
    <div class="mi"><div class="box on">${T.mi ? esc(T.mi) : '<span class="ph">숫자를 누르세요</span>'}</div></div>
    <div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-a="mn" data-v="${d}">${d}</button>`).join('')}<button class="fn" data-a="mc">지우기</button><button data-a="mn" data-v="0">0</button><button class="fn" data-a="mb" aria-label="한 자리 지우기">${I('back')}</button></div>
    <p class="hint">${I('info')}<span>시연 — ${fmtBc(ITEMS[4].bc)} (우유 1L)</span></p><div class="bt"><button data-a="sheetX">취소</button><button class="p" data-a="mok"${T.mi.length === 13 ? '' : ' disabled style="opacity:.45"'}>조회</button></div></div>`;
  const cfHtml = () => { const c = T.sheet; return `<div class="dim" data-a="sheetX"></div><div class="sheet" role="alertdialog" aria-modal="true"><div class="hd">${I('warning')}<b>${esc(c.t)}</b></div><p style="font-size:13.5px;color:var(--tx2)">${esc(c.s)}</p><div class="bt"><button data-a="sheetX">계속 작업</button><button class="p" data-a="cfOk">${esc(c.ok)}</button></div></div>`; };
  function fit() { stage.classList.toggle('z100', T.z === '100'); if (T.z === '100') { dev.style.transform = 'none'; return; } const sw = stage.clientWidth - 48, sh = stage.clientHeight - 48, r = dev.getBoundingClientRect(), W = dev.offsetWidth, H = dev.offsetHeight; dev.style.transform = `translate(-50%, -50%) scale(${Math.min(sw / W, sh / H, 1.3)})`; return r; }
  const PTPL = [['home', '작업 현황'], ['look', '상품 조회 · 스캔'], ['inList', '상품 입고'], ['outList', '상품 출고 · 피킹'], ['count', '재고 조사'], ['hist', '작업 이력']];
  const scSel = (k, label, list, cur) => `<label class="sc-sel"><span>${label}</span><select data-sc="${k}" aria-label="${label}">${list.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const scSeg = (k, label, list, cur) => `<div class="sc-seg" role="group" aria-label="${label}">${list.map(([v, l]) => `<a href="#" data-pda="${k}" data-v="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${l}</a>`).join('')}</div>`;
  function onSet(k, v) {
    if (k === 'style') render();
    if (k === 'type') { T.type = v; T.res = DEV[v].def; T.o = 'p'; if (T.sheet && T.sheet.kind === 'mi' && v !== 'touch') T.sheet = null; view(); }   // 유형을 바꾸면 그 단말의 자연 방향(세로) · 기본 해상도로
    if (k === 'res') { T.res = v; view(); }
    if (k === 'sim') { T.sim = v; render(); }
    if (k === 'tpl' && v) { T.sheet = null; H.go(v); }
    if (document.activeElement && document.activeElement.tagName === 'SELECT') document.activeElement.blur();   // 바로 키패드 · 키보드로 조작할 수 있게
  }
  function strip(size) {
    const cur = { in: 'inList', out: 'outList' }[S.s] || S.s, has = PTPL.some((x) => x[0] === cur), D = DEV[T.type];
    const L = { type: Object.entries(DEV).map(([k, d]) => [k, d.n]), res: Object.entries(D.res).map(([k, r]) => [k, T.type === 'touch' ? `${r[3]} · ${r[2]}x` : r[3]]),
      tpl: has ? PTPL : [['', '— 현재 화면 —'], ...PTPL], sim: [['ok', '정상'], ['unk', '미등록'], ['dup', '중복']] };
    const oSeg = T.type === 'touch' ? scSeg('o', '방향', [['p', '세로'], ['l', '가로']], T.o) : '<div class="sc-seg" role="group" aria-label="방향"><a href="#" class="on" aria-pressed="true" data-pda="o" data-v="p">세로</a><span class="sc-off" title="키패드 단말은 세로 사용형이라 가로를 제공하지 않습니다" aria-disabled="true">가로</span></div>';
    const zSeg = scSeg('z', '배율', [['fit', 'Fit'], ['100', '100%']], T.z);
    SH.strip({ prod: 'pda',
      extra: scSel('type', '단말', L.type, T.type) + scSel('res', '해상도', L.res, T.res) + oSeg + zSeg + scSel('tpl', '업무', L.tpl, has ? cur : '') + scSel('sim', '다음 스캔', L.sim, T.sim) + `<button class="sc-btn" data-a="reset">초기화</button>`,
      badge: '신규 설계 · 납품 실적 아님', note: `${size} · 가상 데이터 · 실제 스캐너 연동 없음`, on: onSet });
    let pop = document.getElementById('pdPop');
    if (!pop) { document.body.insertAdjacentHTML('beforeend', '<button id="pdMore" class="pd-more" aria-expanded="false" aria-controls="pdPop" title="정보 · 설정" aria-label="정보 · 설정"><span aria-hidden="true">⋯</span></button><div id="pdPop" class="pd-pop" role="dialog" aria-label="PDA 정보 · 설정" hidden></div>'); pop = document.getElementById('pdPop'); }
    const pm = (k, label, list, v) => `<label class="pp-r"><span>${label}</span><select data-pm="${k}">${list.map(([x, l]) => `<option value="${x}"${x === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
    pop.innerHTML = `<div class="pp-note"><b>신규 설계 프로토타입 · 납품 실적 아님</b><span>가상 데이터 · 실제 스캐너 · 단말 연동 없음</span><span>${size}</span><a href="about.html#p-pda">제품 설명 · 구현 범위 →</a></div>
      ${pm('type', '단말', L.type, T.type)}${pm('res', '해상도', L.res, T.res)}<div class="pp-r"><span>방향</span>${oSeg}</div><div class="pp-r"><span>배율</span>${zSeg}</div>
      ${pm('tpl', '업무', L.tpl, has ? cur : '')}${pm('sim', '다음 스캔', L.sim, T.sim)}<button class="pp-reset" data-a="reset">시연 작업 초기화</button>`;
  }
  const popOpen = (on) => { const p = document.getElementById('pdPop'), b = document.getElementById('pdMore'); if (!p) return; p.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
  function view() {
    const u = new URL(location.href), q = u.searchParams, put = (k, v, d) => (v === d ? q.delete(k) : q.set(k, v));
    if (T.type !== 'touch') T.o = 'p';
    put('type', T.type, 'touch'); put('res', T.res, DEV[T.type].def); put('o', T.o, 'p'); put('z', T.z, 'fit');
    try { history.replaceState(null, '', u); } catch (e) {  }
    render();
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

  
  const KTITLE = { ...TITLE, inList: '입고 검수', outList: '출고 피킹' };
  const KMENU = [['look', '상품 조회', '스캔 · 재고 · 위치'], ['inList', '입고 검수', '전표 · 수량 확인'], ['outList', '출고 피킹', '위치 순 피킹'], ['count', '재고 조사', '위치별 실사'], ['hist', '작업 이력', '스캔 · 처리 기록'], ['set', '스캔 설정', '연속 스캔 · 소리']];
  const inNext = () => { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length), k = L.findIndex((l, i) => g[i] < l[1]); return k < 0 ? 0 : k; };
  const outK = () => { const L = OUT[S.doc].lines, g = got(S.outGot, S.doc, L.length); return L.findIndex((l, i) => g[i] < l[1]); };
  const sumQ = (D, it) => Object.values(D).reduce((a, d) => a + d.lines.filter((l) => l[0] === it.i).reduce((x, l) => x + l[1], 0), 0);
  function kRows() {
    const s = S.s;
    if (s === 'home') { const open = S.doc && !S.st[S.doc] ? S.doc : null; return [...(open ? [['open', `${open.startsWith('IN') ? 'in' : 'out'}|${open}`, 0]] : []), ...KMENU.map((m, i) => ['go', m[0], i + 1])]; }
    if (s === 'inList' || s === 'outList') return Object.keys(s === 'inList' ? IN : OUT).map((k, i) => ['open', `${s === 'inList' ? 'in' : 'out'}|${k}`, i + 1]);
    if (s === 'count') return S.loc ? itemsAt(S.loc).map((x) => ['cntRow', x.bc]) : Object.values(ZONE).flat().map((l, i) => ['loc', l, i + 1]);
    if (s === 'set') return [['qm', 'cont', 1], ['qm', 'input', 2], ['snd', '', 3], ['reset', '', 4]];
    if (s === 'look') return S.look.slice(1).map((c) => ['relook', c]);
    if (s === 'in' && S.doc) return IN[S.doc].lines.map((l, k) => ['lineQty', k]);
    return [];
  }
  const kc = () => { const n = kRows().length; if (!n) return 0; return Math.max(0, Math.min(S.s === 'in' ? (S.cur ?? inNext()) : T.kc, n - 1)); };
  const setKc = (i) => { if (S.s === 'in') S.cur = i; else T.kc = i; };
  const kr = (i, on, body, q, cls, num) => `<button class="kr${on ? ' on' : ''}${cls || ''}" data-ki="${i}">${num != null ? `<i class="kn">${num}</i>` : ''}<span class="m">${body}</span>${q ? `<span class="q">${q}</span>` : ''}</button>`;
  const kItem = (it) => `<b class="nm">${esc(it.n)}</b><span class="bc">${fmtBc(it.bc)}</span>`;
  const kField = (q) => { const n = +q.v || 0, over = n > q.max; return `<div class="kfld on${over ? ' bad' : ''}${q.fresh ? ' fresh' : ''}" aria-live="polite"><span class="lb">${q.kind === 'cnt' ? '실사' : '수량'}</span><b><span>${n}</span><i class="car"></i></b>${q.kind === 'cnt' ? '' : `<span class="lb">/ ${q.max}</span>`}</div>${over ? `<div class="kerr">${I('error')}${q.max}을(를) 넘을 수 없습니다</div>` : '<div class="khint">숫자 입력 · ENT 확인 · ESC 취소</div>'}`; };
  function kMain() {   // → [위: 현재 상품 · 요약, 아래: 목록]
    const s = S.s, rows = kRows(), c = kc(), q = T.sheet && !['mi', 'confirm'].includes(T.sheet.kind) ? T.sheet : null;
    if (s === 'home') {
      const inDone = Object.keys(IN).filter((k) => S.st[k]).length, outL = Object.entries(OUT).reduce((a, [k, d]) => a + d.lines.filter((l, i) => got(S.outGot, k, d.lines.length)[i] >= l[1]).length, 0), outT = Object.values(OUT).reduce((a, d) => a + d.lines.length, 0);
      const locs = Object.values(ZONE).flat(), locDone = locs.filter((l) => itemsAt(l).every((x) => S.cnt[x.bc] != null)).length;
      return [`<div class="ksum"><span>입고 <b>${inDone}/${Object.keys(IN).length}</b></span><span>피킹 <b>${outL}/${outT}</b></span><span>조사 <b>${locDone}/${locs.length}</b></span></div>`,
        `<div class="kl">${rows.map((r, i) => r[0] === 'open' ? kr(i, i === c, `<b>이어서 작업</b><small>${r[1].split('|')[1]} · 마지막 상태 그대로</small>`, I('right'), ' res', 0) : kr(i, i === c, `<b>${KMENU[r[2] - 1][1]}</b><small>${KMENU[r[2] - 1][2]}</small>`, '', '', r[2])).join('')}</div><p class="khint">SCAN · F8 스캔 · 번호 · ▲▼ · ENT 선택</p>`];
    }
    if (s === 'look') {
      const it = S.look[0] && byBc(S.look[0]), bad = S.last && S.last.k === 'bad' && !T.mi;
      const info = it && !bad ? `<div class="kcur">${kItem(it)}<div class="kst2"><div><span>현재 재고</span><b class="big">${it.stock}<small>개</small></b></div><div><span>위치</span><b class="loc">${it.loc}</b></div></div><div class="kkv"><span>입고 예정</span><b>${sumQ(IN, it)}</b><span>출고 지시</span><b>${sumQ(OUT, it)}</b><span>실사</span><b>${S.cnt[it.bc] ?? '—'}</b></div></div>`
        : `<div class="kmsg">${I('qr')}<b>${bad ? '다시 스캔하세요' : '상품을 스캔하세요'}</b><span>${bad ? '라벨이 손상되었으면 숫자 13자리 · ENT' : '숫자 키로 바코드를 입력해도 됩니다'}</span></div>`;
      const fld = `<div class="kfld look${T.mi ? ' on' : ''}"><span class="lb">바코드</span><b>${T.mi ? `<span>${T.mi}</span><i class="car"></i>` : '<span class="ph">숫자 입력</span>'}</b>${T.mi ? `<span class="lb">${T.mi.length}/13</span>` : ''}</div>`;
      return [info, fld + (rows.length ? `<div class="ksec">최근 조회</div><div class="kl">${rows.map((r, i) => { const x = byBc(r[1]); return kr(i, i === c && !T.mi, `<b>${esc(x.n)}</b><small>${fmtBc(r[1])}</small>`, `<span class="loc">${x.loc}</span>`); }).join('')}</div>` : '')];
    }
    if (s === 'inList' || s === 'outList') {
      const isIn = s === 'inList', L = isIn ? IN : OUT, map = isIn ? S.inGot : S.outGot;
      return [`<div class="ksec">${isIn ? '오늘 입고' : '오늘 출고 · 위치 순'} ${Object.keys(L).length}건</div><div class="kl">${Object.entries(L).map(([k, d], i) => { const g = got(map, k, d.lines.length), [a, t] = prog(d.lines, g), st = S.st[k]; return kr(i, i === c, `<b>${k}</b><small>${isIn ? `${d.from} · ${d.eta}` : `${d.to} · ${d.due}`}</small>`, st ? `<span class="chip ${st === '완료' ? 'ok' : 'warn'}">${st}</span>` : `${a}<small>/${t}</small>`, st ? ' done' : '', i + 1); }).join('')}</div>`];
    }
    if (s === 'in') {
      const D = IN[S.doc], L = D.lines, g = got(S.inGot, S.doc, L.length), [a, t] = prog(L, g), k = c, it = ITEMS[L[k][0]], qq = q && q.kind === 'in' ? q : null;
      return [`<div class="khd"><b>${S.doc}</b><span>${esc(D.from)}</span><em>${a}/${t}</em></div><div class="kcur">${kItem(it)}${qq ? kField(qq) : `<div class="kq"><span>검수</span><b>${g[k]}</b><span>/ 예정 ${L[k][1]}</span>${S.st[S.doc] ? `<span class="chip ok">${S.st[S.doc]}</span>` : `<span class="chip br">${S.qm === 'cont' ? '스캔 +1' : '스캔→수량'}</span>`}</div>`}</div>`,
        `<div class="kl">${L.map(([i, e], j) => kr(j, j === k, `<b>${esc(ITEMS[i].n)}</b>`, `${g[j]}<small>/${e}</small>`, g[j] >= e ? ' done' : '')).join('')}</div>`];
    }
    if (s === 'out') {
      const D = OUT[S.doc], L = D.lines, g = got(S.outGot, S.doc, L.length), k = outK();
      if (k < 0) return [`<div class="kmsg ok">${I('check_circle-fill')}<b>모든 품목을 피킹했습니다</b><span>${S.doc} · ${esc(D.to)} · ${S.st[S.doc] ? '출고 완료' : 'ENT · F3 출고 완료'}</span></div>`];
      const it = ITEMS[L[k][0]], qq = q && q.kind === 'out' ? q : null;
      return [`<div class="kcur"><div class="kr2"><span class="loc big">${it.loc}</span><em>${k + 1}/${L.length} 위치</em></div>${kItem(it)}${qq ? kField(qq) : `<div class="kq"><span>피킹</span><b>${g[k]}</b><span>/ 지시 ${L[k][1]}</span></div>`}</div>`,
        `<div class="ksec">${S.doc} · ${esc(D.to)}</div><div class="kl">${L.map(([i, n], j) => `<div class="kr${j === k ? ' on' : ''}${g[j] >= n ? ' done' : ''}"><span class="m"><b><span class="loc">${ITEMS[i].loc}</span>${esc(ITEMS[i].n)}</b></span><span class="q">${g[j]}<small>/${n}</small></span></div>`).join('')}</div>`];
    }
    if (s === 'count') {
      if (!S.loc) return [`<div class="kmsg">${I('location')}<b>위치 라벨을 스캔하세요</b><span>또는 번호 · ENT로 위치를 고르세요</span></div>`,
        `<div class="kl">${rows.map(([, l], i) => { const its = itemsAt(l), n = its.filter((x) => S.cnt[x.bc] != null).length; return kr(i, i === c, `<b>${l}</b><small>${its.length}품목</small>`, n === its.length ? '<span class="chip ok">완료</span>' : n ? `${n}<small>/${its.length}</small>` : '<span class="chip">미조사</span>', n === its.length ? ' done' : '', i + 1); }).join('')}</div>`];
      const its = itemsAt(S.loc), qq = q && q.kind === 'cnt' ? q : null, x = qq ? byBc(qq.ref) : its[c], v = S.cnt[x.bc], d = v == null ? null : v - x.stock;
      return [`<div class="khd"><span class="loc">${S.loc}</span><span>블라인드 실사</span><em>${its.filter((y) => S.cnt[y.bc] != null).length}/${its.length}</em></div><div class="kcur">${kItem(x)}${qq ? kField(qq) : v == null ? '<div class="kq"><span>실사</span><b>—</b><span>숫자를 입력하세요</span></div>' : `<div class="kq"><span>실사</span><b>${v}</b><span>전산 ${x.stock}</span><span class="chip ${d === 0 ? 'ok' : 'bad'}">${d === 0 ? '일치' : `차이 ${d > 0 ? '+' : ''}${d}`}</span></div>`}</div>`,
        `<div class="kl">${its.map((y, i) => { const cv = S.cnt[y.bc], dd = cv == null ? null : cv - y.stock; return kr(i, y === x, `<b>${esc(y.n)}</b>`, cv == null ? '<span class="chip">미조사</span>' : dd === 0 ? '<span class="chip ok">일치</span>' : `<span class="chip bad">${dd > 0 ? '+' : ''}${dd}</span>`, cv != null && dd === 0 ? ' done' : ''); }).join('')}</div>`];
    }
    if (s === 'hist') {
      const f = T.hf || '전체', list = S.hist.filter((h) => f === '전체' || (f === '오류' ? h[3] === 'bad' : h[1] === f));
      return [`<div class="kflt"><button data-k="LT" tabindex="-1" aria-label="이전 거르기">◀</button><b>${f}</b><span>${list.length}건</span><button data-k="RT" tabindex="-1" aria-label="다음 거르기">▶</button></div><div class="kl">${list.length ? list.map((h) => `<div class="kr"><span class="m"><b class="wrap">${esc(h[2])}</b><small>${h[0]} · ${h[1]}</small></span><span class="chip ${h[3] === 'ok' ? 'ok' : h[3] === 'bad' ? 'bad' : 'warn'}">${h[3] === 'ok' ? '성공' : h[3] === 'bad' ? '오류' : '확인'}</span></div>`).join('') : '<div class="kr"><span class="m"><small>기록이 없습니다</small></span></div>'}</div>`];
    }
    if (s === 'set') return [`<div class="kl">${[['연속 스캔', '스캔마다 수량 +1', S.qm === 'cont' ? '●' : '○'], ['스캔 후 수량 입력', '박스 단위 · 많은 수량', S.qm === 'input' ? '●' : '○'], ['스캔 소리', '성공 한 번 · 오류 두 번', S.snd ? '켜짐' : '꺼짐'], ['시연 작업 초기화', '저장한 진행 상태 삭제', '']].map(([b, sm, v], i) => kr(i, i === c, `<b${i === 3 ? ' style="color:var(--bad)"' : ''}>${b}</b><small>${sm}</small>`, v, '', i + 1)).join('')}</div>`];
    if (s === 'fin') { const f = T.fin || {}; return [`<div class="kmsg ok">${I('check_circle-fill')}<b>${esc(f.t || '처리했습니다')}</b><span>${esc(f.s || '')}</span></div>`, `<div class="kl">${(f.rows || []).map((r) => `<div class="kr"><span class="m"><b>${esc(r[0])}</b></span><span class="q">${esc(r[1])}</span></div>`).join('')}</div><p class="khint">ENT 다음 작업 · F1 작업 현황</p>`]; }
    return [''];
  }
  function kSoft() {
    const q = T.sheet, s = S.s, home = ['홈', 'go', 'home'], qm = [S.qm === 'cont' ? '연속+1' : '수량입력', 'qm', S.qm === 'cont' ? 'input' : 'cont'];
    if (q && q.kind === 'confirm') return [['계속', 'sheetX'], null, null, [q.ok, 'cfOk']];
    if (q && q.kind !== 'mi') return [['−1', 'qd', '-1'], ['+1', 'qd', '1'], ['지움', 'qc'], ['취소', 'sheetX']];
    if (s === 'home') return [['조회', 'go', 'look'], ['입고', 'go', 'inList'], ['출고', 'go', 'outList'], ['조사', 'go', 'count']];
    if (s === 'look') return [['지움', 'mc'], ['이력', 'go', 'hist'], null, home];
    if (s === 'in') return S.st[S.doc] ? [null, null, null, ['목록', 'back']] : [['수량', 'kEnt'], qm, ['완료', 'finIn'], ['목록', 'back']];
    if (s === 'out') return outK() < 0 ? [null, null, S.st[S.doc] ? null : ['완료', 'finOut'], ['목록', 'back']] : [['수량', 'kEnt'], qm, ['건너뜀', 'skip'], ['목록', 'back']];
    if (s === 'count') return S.loc ? [['수량', 'kEnt'], ['위치', 'locX'], ['완료', 'finCnt'], home] : [null, null, null, home];
    if (s === 'hist') return [['◀', 'hfStep', '-1'], ['▶', 'hfStep', '1'], null, home];
    if (s === 'fin') return [['현황', 'go', 'home'], null, null, ['다음', 'go', (T.fin && T.fin.next) || 'home']];
    return [null, null, null, home];
  }
  function kAct(i) { const r = kRows()[i]; if (!r) return; setKc(i); if (H[r[0]]) H[r[0]](r[1]); else render(); }
  function kEnt() {
    const s = S.s;
    if (s === 'look' && T.mi) { if (T.mi.length === 13) return H.mok(); return toast(`바코드 13자리 중 ${T.mi.length}자리를 입력했습니다`); }
    if (s === 'out' && S.doc) { const k = outK(); if (k < 0) { if (!S.st[S.doc]) H.finOut(); return; } return openQty('out', k); }
    if (s === 'fin') return H.go((T.fin && T.fin.next) || 'home');
    if (s === 'in' && S.doc && S.st[S.doc]) return;
    kAct(kc());
  }
  function kDigit(d) {
    const s = S.s, rows = kRows();
    if (['home', 'inList', 'outList', 'set'].includes(s) || (s === 'count' && !S.loc)) { const i = rows.findIndex((r) => r[2] === +d); if (i >= 0) kAct(i); return; }
    if (s === 'look') return H.mn(d);
    if (s === 'in' && S.doc && !S.st[S.doc]) { S.cur = kc(); openQty('in', S.cur); return H.qn(d); }
    if (s === 'out' && S.doc) { const k = outK(); if (k >= 0) { openQty('out', k); H.qn(d); } return; }
    if (s === 'count' && S.loc) { openQty('cnt', itemsAt(S.loc)[kc()].bc); H.qn(d); }
  }
  function kMove(dl) {
    const n = kRows().length;
    if (!n || S.s === 'out') { pd().querySelector('.km').scrollTop += dl * 40; return; }
    setKc(Math.max(0, Math.min(n - 1, kc() + dl))); if (S.s === 'in') save(); render();
  }
  function kPress(k) { dev.querySelectorAll(`.kp-pad [data-k="${k}"], .side[data-k="${k}"]`).forEach((b) => { b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 140); }); }
  function kKey(k) {
    kPress(k);
    if (k === 'SCAN') return H.scan();
    if (/^F\d$/.test(k)) { const f = kSoft()[+k[1] - 1]; if (f && H[f[1]]) H[f[1]](f[2]); return; }
    if (k === 'HM') { T.sheet = null; return H.go('home'); }
    const q = T.sheet;
    if (q && q.kind === 'confirm') { if (k === 'ENT') H.cfOk(); else if (k === 'ESC' || k === 'BS') H.sheetX(); return; }
    if (q && q.kind !== 'mi') {
      if (/^\d$/.test(k)) return H.qn(k);
      if (k === 'ENT') { const kind = q.kind; H.qok(); if (!T.sheet) kAfter(kind); return; }
      const m = { BS: 'qb', CLR: 'qc', ESC: 'sheetX' }; if (m[k]) return H[m[k]]();
      if (k === 'UP' || k === 'RT') return H.qd('1'); if (k === 'DN' || k === 'LT') return H.qd('-1');
      return;
    }
    if (q) T.sheet = null;
    if (/^\d$/.test(k)) return kDigit(k);
    if (k === 'ENT') return kEnt();
    if (k === 'ESC') return S.s === 'look' && T.mi ? H.mc() : H.back();
    if (k === 'BS') { if (S.s === 'look' && T.mi) H.mb(); return; }
    if (k === 'CLR') { if (S.s === 'look') H.mc(); return; }
    if (k === 'UP' || k === 'DN') return kMove(k === 'UP' ? -1 : 1);
    if ((k === 'LT' || k === 'RT') && S.s === 'hist') H.hfStep(k === 'LT' ? -1 : 1);
  }
  function kAfter(kind) {
    if (kind === 'in') { const L = IN[S.doc].lines, g = got(S.inGot, S.doc, L.length), n = L.length, c = S.cur ?? 0; for (let j = 1; j <= n; j++) { const k = (c + j) % n; if (g[k] < L[k][1]) { S.cur = k; break; } } save(); render(); }
    if (kind === 'cnt' && S.loc) { const i = itemsAt(S.loc).findIndex((x) => S.cnt[x.bc] == null); if (i >= 0) { T.kc = i; render(); } }
  }
  Object.assign(H, { kEnt, hfStep: (v) => { const F = ['전체', '입고', '출고', '조사', '조회', '오류'], i = F.indexOf(T.hf || '전체'); T.hf = F[(i + +v + F.length) % F.length]; render(); } });
  const KD = { f1: ['F1', 'F1', 'fn', '기능 1'], f2: ['F2', 'F2', 'fn', '기능 2'], f3: ['F3', 'F3', 'fn', '기능 3'], f4: ['F4', 'F4', 'fn', '기능 4'], sc: ['SCAN', 'SCAN', 'scan', '스캔'],
    es: ['ESC', 'ESC', 'esc', '취소 · 뒤로'], up: ['UP', '▲', 'nav', '위'], dn: ['DN', '▼', 'nav', '아래'], lt: ['LT', '◀', 'nav', '왼쪽'], rt: ['RT', '▶', 'nav', '오른쪽'],
    bs: ['BS', 'BS', 'ed', '한 자리 지우기'], cl: ['CLR', 'CLR', 'ed', '모두 지우기'], en: ['ENT', 'ENT', 'ent', '확인'], hm: ['HM', 'HOME', 'ed', '작업 현황'] };
  for (let d = 0; d < 10; d++) KD[`n${d}`] = [String(d), String(d), 'num', String(d)];
  const KL = {
    compact: ['f1 f2 f3 f4', 'sc', 'es up bs', 'lt dn rt', 'n1 n2 n3', 'n4 n5 n6', 'n7 n8 n9', 'cl n0 en'],
    rugged: ['f1 f2 f3 f4', 'es up hm sc', 'lt dn rt sc', 'n1 n2 n3 bs', 'n4 n5 n6 en', 'n7 n8 n9 en', 'cl n0 n0 en'] };
  const HW = { compact: { qvga: [2.4, 57, 157], wvga: [4.0, 70, 166] }, rugged: { wvga: [4.3, 78, 215], qvga: [3.5, 78, 205] } };
  const MM = { compact: { top: 13, bot: 8, gap: 5, px: 5, rg: 1.4, bz: 1 }, rugged: { top: 20, bot: 13, gap: 6, px: 7, rg: 1.8, bz: 1.5 } };
  function kpGeom() {
    const [w, h, dens] = DEV[T.type].res[T.res], [dg, BW, BH] = HW[T.type][T.res], g = MM[T.type];
    const sh = (dg * 25.4) / Math.hypot(1, w / h), sw = (sh * w) / h, m = w / dens / sw;          // 화면 실제 크기(mm) · 1mm 당 dp
    const kh = BH - g.top - (sh + 2 * g.bz) - g.gap - g.bot, n = KL[T.type].length, row = (kh - (n - 1) * g.rg) / n;
    const st = dev.style, px = (v) => `${(v * m).toFixed(2)}px`;
    st.width = px(BW); st.height = px(BH); st.padding = `${px(g.top)} 0 ${px(g.bot)}`; st.setProperty('--mm', px(1)); st.setProperty('--kh', px(row));
    const scr = dev.querySelector('.kp-scr'), pad = dev.querySelector('.kp-pad');
    scr.style.padding = px(g.bz); pad.style.width = px(BW - 2 * g.px); pad.style.gridAutoRows = px(row); pad.style.gap = px(g.rg); pad.style.marginTop = px(g.gap);
  }
  function kpShell() {
    const rows = KL[T.type], areas = rows.map((r) => { const t = r.split(' '); return `'${t.flatMap((x) => Array(24 / t.length).fill(x)).join(' ')}'`; }).join(' ');
    const seen = [...new Set(rows.join(' ').split(' '))];
    const keys = seen.map((a) => `<button class="k ${KD[a][2]}" style="grid-area:${a}" data-k="${KD[a][0]}" tabindex="-1" aria-label="${KD[a][3]}">${KD[a][1]}</button>`).join('');
    return `<div class="kp-top"><span class="win"></span><span class="led"></span></div>${T.type === 'rugged' ? '<i class="bump tl"></i><i class="bump tr"></i><i class="bump bl"></i><i class="bump br"></i>' : ''}
      <button class="side l" data-k="SCAN" tabindex="-1" aria-label="왼쪽 스캔 버튼"></button><button class="side r" data-k="SCAN" tabindex="-1" aria-label="오른쪽 스캔 버튼"></button>
      <div class="kp-scr"><div id="pd"></div></div><div class="kp-pad" style="grid-template-areas:${areas}" role="group" aria-label="하드웨어 키패드">${keys}</div>`;
  }
  function renderKp() {
    const [w, h, dens] = DEV[T.type].res[T.res], dw = Math.round(w / dens), dh = Math.round(h / dens), cfg = `${T.type}|${T.res}`;   // 키패드 단말은 세로 전용
    if (dev.dataset.cfg !== cfg) { dev.className = `dev kp ${T.type}`; dev.innerHTML = kpShell(); dev.dataset.cfg = cfg; kpGeom(); }
    const kk = `${S.s}|${S.doc}|${S.loc}`;
    if (T.kk !== kk) { T.kk = kk; T.kc = S.s === 'count' && S.loc ? Math.max(0, itemsAt(S.loc).findIndex((x) => S.cnt[x.bc] == null)) : 0; }
    if (T.sheet && T.sheet.kind === 'cnt' && S.loc) T.kc = Math.max(0, itemsAt(S.loc).findIndex((x) => x.bc === T.sheet.ref));
    const p = pd(), L = S.last, [a, b] = kMain(), title = S.s === 'in' || S.s === 'out' ? `${S.s === 'in' ? '입고' : '출고'} ${S.doc}` : KTITLE[S.s];
    p.className = `kp${dw <= 240 ? ' xs' : ' lg'}`; p.style.width = `${dw}px`; p.style.height = `${dh}px`;
    if (T.fx === 'bad') { void p.offsetWidth; p.classList.add('shake'); }
    p.innerHTML = `<div class="kst"><b>${esc(title)}</b><span>${now()}</span>${I('battery')}</div>
      <div class="ksl ${L ? L.k : 'idle'}" role="status" aria-live="assertive">${I(!L ? 'qr' : L.k === 'ok' ? 'check_circle-fill' : L.k === 'bad' ? 'error-fill' : 'warning')}<div class="m">${L ? esc(L.t) : '스캔 대기 중'}${L && L.s ? `<small>${esc(L.s)}</small>` : ''}</div></div>
      <div class="km">${a}${b || ''}</div>
      <div class="ksk">${kSoft().map((f, i) => `<button data-k="F${i + 1}" tabindex="-1"${f ? '' : ' disabled'}><i>F${i + 1}</i>${f ? esc(f[0]) : ''}</button>`).join('')}</div>
      ${T.fx ? `<div class="flash" style="--fc:var(--${T.fx === 'ok' ? 'ok' : T.fx === 'bad' ? 'bad' : 'warn'})"></div>` : ''}
      ${T.sheet && T.sheet.kind === 'confirm' ? `<div class="kcf" role="alertdialog" aria-modal="true"><div><b>${I('warning')}${esc(T.sheet.t)}</b><p>${esc(T.sheet.s)}</p><p class="khint">ESC · F1 계속 작업 · ENT · F4 ${esc(T.sheet.ok)}</p></div></div>` : ''}
      ${T.toast ? `<div class="ptoast" role="status">${I('check_circle-fill')}<span>${esc(T.toast)}</span></div>` : ''}`;
    const led = dev.querySelector('.kp-top .led'); if (led) led.className = `led${T.fx === 'ok' ? ' ok' : T.fx === 'bad' ? ' bad' : ''}`;
    const r = p.querySelector('.kr.on[data-ki]'), box = r && r.closest('.km');
    if (box && r.offsetTop + r.offsetHeight > box.clientHeight) box.scrollTop = r.offsetTop + r.offsetHeight - box.clientHeight + 6;
    strip(`${w}×${h}px · 화면 ${dw}×${dh} (밀도 ${dens})`); fit();
  }

  document.addEventListener('change', (e) => { const s = e.target.closest('[data-pm]'); if (s) onSet(s.dataset.pm, s.value); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('#pdMore')) { popOpen(document.getElementById('pdPop').hidden); return; }
    if (!e.target.closest('#pdPop')) popOpen(false);
    const pv = e.target.closest('[data-pda]');
    if (pv) { e.preventDefault(); pv.blur(); T[pv.dataset.pda] = pv.dataset.v; view(); return; }
    const hk = e.target.closest('[data-k]');
    if (hk) { if (!hk.disabled) kKey(hk.dataset.k); return; }
    const ki = e.target.closest('[data-ki]');
    if (ki) { if (T.sheet && T.sheet.kind !== 'confirm') T.sheet = null; kAct(+ki.dataset.ki); return; }   // 터치로 목록을 눌러도 키패드 ENT와 같은 동작
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; if (H[el.dataset.a]) H[el.dataset.a](el.dataset.v, el);
  });
  document.addEventListener('mousedown', (e) => { if (e.target.closest('[data-k], [data-ki]')) e.preventDefault(); });
  const KMAP = { Enter: 'ENT', Backspace: 'BS', Escape: 'ESC', Delete: 'CLR', ArrowUp: 'UP', ArrowDown: 'DN', ArrowLeft: 'LT', ArrowRight: 'RT', F1: 'F1', F2: 'F2', F3: 'F3', F4: 'F4', F8: 'SCAN', Home: 'HM' };
  document.addEventListener('keydown', (e) => {
    const pop = document.getElementById('pdPop');
    if (pop && !pop.hidden) { if (e.key === 'Escape') { e.preventDefault(); popOpen(false); } return; }   // 메뉴가 열려 있으면 단말 키로 보내지 않는다
    if (T.type !== 'touch') {
      if (e.ctrlKey || e.altKey || e.metaKey || ['SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const k = /^\d$/.test(e.key) ? e.key : e.key === ' ' ? 'SCAN' : KMAP[e.key];
      if (k) { e.preventDefault(); kKey(k); }
      return;
    }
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
