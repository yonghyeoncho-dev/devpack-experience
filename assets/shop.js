
(() => {
  const P = new URLSearchParams(location.search), root = document.documentElement;
  const BIZ = ['cafe', 'food', 'retail', 'public'].includes(P.get('biz')) ? P.get('biz') : 'cafe';
  if (BIZ === 'public') return;
  const SH = window.DPShell, A = window.SHOPART; SH.sprite();
  const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`;
  const RES = { p: [1080, 1920, '세로형 1080×1920'], l: [1920, 1080, '가로형 1920×1080'], s: [768, 1024, '소형 768×1024'] };
  const IDLE = 90, WARN = 20, DONE_BACK = 15;

  
  const BR = {
    cafe: { n: '빅컵커피', en: 'BIGCUP COFFEE', tag: '큰 컵에 가득, 매일 마시는 커피', kind: '커피 전문점 · 가상 프랜차이즈', art: 'studio', tok: true,
      pr: [['#256ef4', 'DevPack 기본']], hero: ['ice', 'smoothie', 'hot'], ac: ['#c2410c', '#ffa94d'] },
    food: { n: '플레임 야드', en: 'FLAME YARD', tag: '직화로 굽는 수제 버거', kind: '버거 · 패스트푸드', art: 'bold',
      pr: [['#e8590c', '플레임 오렌지'], ['#c92a2a', '칠리 레드'], ['#2b8a3e', '피클 그린'], ['#1c7ed6', '쿨 블루']], hero: ['fries', 'burger', 'soda'],
      w: { bg: '#fff7ee', sf: '#ffffff', sf2: '#ffe8cc', tx: '#1d1a17', tx2: '#6b5d52', ln: '#f0dcc6', ac: '#c23d0a', hero: '#ffe3c2' },
      b: { bg: '#121010', sf: '#1d1a17', sf2: '#2a2520', tx: '#fff4e6', tx2: '#c2b2a1', ln: '#3a322b', ac: '#ffc533', hero: '#1d1a17' } },
    retail: { n: '데일리 플러스', en: 'daily+', tag: '24시간 셀프 계산대', kind: '편의점 · 무인매장', art: 'flat',
      pr: [['#0c8599', '틸'], ['#1971c2', '오션 블루'], ['#2f9e44', '프레시 그린'], ['#d6336c', '체리 핑크']], hero: ['chips', 'carton', 'noodle'],
      w: { bg: '#f1f5f7', sf: '#ffffff', sf2: '#e6eef2', tx: '#14212b', tx2: '#5a6b78', ln: '#dbe5ea', ac: '#b35c00', hero: '#dff3f5' },
      b: { bg: '#0d1418', sf: '#152027', sf2: '#1c2a33', tx: '#e9f1f5', tx2: '#9fb2bf', ln: '#26363f', ac: '#fcc419', hero: '#12222a' } },
  };
  const B = BR[BIZ];

  
  const MENU = {
    cafe: { cats: [['best', '추천'], ['coffee', '커피'], ['latte', '라떼'], ['ade', '에이드'], ['smoothie', '스무디'], ['tea', '티'], ['dessert', '디저트']],
      items: [
        ['c1', '아메리카노', 1500, 'best coffee', ['ice', ['#3d2414', '#6b4226']], 'BEST', '큰 컵에 가득 담은 데일리 블렌드', 'coffee', 'both'],
        ['c2', '카페라떼', 2900, 'best latte', ['ice', ['#a87a52', '#f4ebdf']], '', '에스프레소와 고소한 우유', 'latte', 'both'],
        ['c3', '바닐라라떼', 3300, 'latte', ['ice', ['#b8895c', '#fbf1e2']], '', '바닐라 시럽을 넣은 라떼', 'latte', 'both'],
        ['c4', '헤이즐넛 아메리카노', 2000, 'coffee', ['ice', ['#4a2c18', '#7a5235']], '', '헤이즐넛 시럽 한 번', 'coffee', 'both'],
        ['c5', '콜드브루', 2800, 'coffee', ['ice', ['#2e1a0e', '#4f2f1a']], '', '저온에서 오래 추출', 'coffee', 'ice'],
        ['c6', '아인슈페너', 3500, 'best coffee', ['ice', ['#3d2414', '#4f2f1a', 1]], 'NEW', '진한 커피 위 달콤한 크림', 'coffee', 'ice'],
        ['c7', '카푸치노', 2900, 'latte', ['hot', ['#8a5a36', '#6b3f22', '#c9a27a']], '', '풍성한 우유 거품', 'latte', 'hot'],
        ['c8', '초코라떼', 3300, 'latte', ['ice', ['#5a2f17', '#e9d7c6']], '', '진한 초콜릿 소스', 'latte', 'both'],
        ['c9', '말차라떼', 3500, 'latte', ['ice', ['#7fa650', '#eef3e2']], '', '말차와 우유', 'latte', 'both'],
        ['c10', '레몬에이드', 3500, 'best ade', ['ice', ['#f6d32d', '#fff5b8']], 'BEST', '레몬청과 탄산수', 'ade', 'ice'],
        ['c11', '자몽에이드', 3500, 'ade', ['ice', ['#f0627a', '#ffd3d9']], '', '자몽청과 탄산수', 'ade', 'ice'],
        ['c12', '청포도에이드', 3500, 'ade', ['ice', ['#9fcf4a', '#e8f6c8']], '', '청포도청과 탄산수', 'ade', 'ice'],
        ['c13', '블루레몬에이드', 3500, 'ade', ['ice', ['#3b8fe0', '#d7ecff']], 'NEW', '블루 시럽 · 레몬', 'ade', 'ice'],
        ['c14', '딸기 요거트 스무디', 3900, 'best smoothie', ['smoothie'], '', '딸기와 플레인 요거트', 'smoothie', 'ice'],
        ['c15', '망고 스무디', 3900, 'smoothie', ['smoothie', ['#ffd35c', '#f59f00', '#ffb000']], '', '망고 퓨레', 'smoothie', 'ice'],
        ['c16', '블루베리 스무디', 3900, 'smoothie', ['smoothie', ['#b197fc', '#6741d9', '#4c2fa8']], '', '블루베리와 요거트', 'smoothie', 'ice'],
        ['c17', '유자차', 2800, 'tea', ['tea', ['#f2b53a']], '', '유자청을 듬뿍', 'tea', 'both'],
        ['c18', '캐모마일', 2500, 'tea', ['tea', ['#e8c26a']], '', '은은한 허브티', 'tea', 'both'],
        ['c19', '복숭아 아이스티', 2500, 'best tea', ['ice', ['#f4a26b', '#ffe1c7']], 'BEST', '달콤한 복숭아 홍차', 'tea', 'ice'],
        ['c20', '크루아상', 2500, 'dessert', ['croissant'], '', '매일 굽는 버터 크루아상', 'bake', ''],
        ['c21', '치즈케이크', 3900, 'dessert', ['cake'], '', '진한 크림치즈', 'cake', ''],
        ['c22', '초코칩 쿠키', 1800, 'best dessert', ['cookie'], '', '다크 초콜릿 청크', 'bake', ''],
        ['c23', '블루베리 머핀', 2500, 'dessert', ['muffin'], '', '블루베리를 듬뿍', 'bake', ''],
      ] },
    food: { cats: [['best', '추천'], ['burger', '버거'], ['side', '사이드'], ['drink', '음료'], ['dessert', '디저트']],
      items: [
        ['f1', '스모크 클래식 버거', 6900, 'best burger', ['burger', {}], 'BEST', '직화 소고기 패티 · 체다 · 스모크 소스', 'burger'],
        ['f2', '더블 치즈 플레임', 8900, 'best burger', ['burger', { double: 1 }], '인기', '패티 두 장 · 체다 두 장', 'burger'],
        ['f3', '크리스피 치킨 버거', 6500, 'burger', ['burger', { chicken: 1, cheese: false }], '', '바삭한 통닭다리살', 'burger'],
        ['f4', '그릴드 머쉬룸 버거', 7400, 'burger', ['burger', { mush: 1 }], 'NEW', '구운 양송이 · 트러플 마요', 'burger'],
        ['f5', '감자튀김', 2300, 'best side', ['fries'], '', '겉바속촉 스트레이트 컷', 'side'],
        ['f6', '어니언 링', 2900, 'side', ['rings'], '', '통양파 링', 'side'],
        ['f7', '치킨 너겟 6조각', 3500, 'side', ['nuggets'], '', '소스 1개 포함', 'sauce'],
        ['f8', '콘 샐러드', 2400, 'side', ['salad'], '', '스위트콘 · 마요', ''],
        ['f9', '콜라', 2000, 'drink', ['soda', ['#3b1d12']], '', '', 'drink'],
        ['f10', '제로 콜라', 2000, 'drink', ['soda', ['#111111']], '', '', 'drink'],
        ['f11', '레모네이드', 2800, 'best drink', ['soda', ['#f6d32d']], '', '생레몬 착즙', 'drink'],
        ['f12', '아이스티', 2300, 'drink', ['soda', ['#b5651d']], '', '복숭아 아이스티', 'drink'],
        ['f13', '소프트 아이스크림', 1500, 'dessert', ['cone'], '', '우유 소프트', ''],
        ['f14', '초코 선데', 2800, 'best dessert', ['sundae'], '', '초콜릿 소스', ''],
        ['f15', '애플 파이', 2200, 'dessert', ['pie'], '', '시나몬 사과 필링', ''],
      ] },
    retail: { cats: [['fruit', '과일'], ['bakery', '베이커리'], ['coffee', '셀프 커피']],
      items: [
        ['r1', '생수 2L', 1200, 'scan', ['water'], '', '', ''], ['r2', '바나나 우유 240ml', 1700, 'scan', ['carton', ['#ffd43b']], '2+1', '', ''],
        ['r3', '매운 컵라면', 1500, 'scan', ['noodle'], '', '', ''], ['r4', '삼각김밥 참치마요', 1400, 'scan', ['kimbap'], '', '', ''],
        ['r5', '햄치즈 샌드위치', 3200, 'scan', ['sandwich'], '할인', '', ''], ['r6', '감자칩 오리지널', 1800, 'scan', ['chips', ['#f08c00']], '1+1', '', ''],
        ['r7', '얼음컵', 800, 'scan', ['icecup'], '', '', ''], ['r8', '다크 초콜릿 바', 1300, 'scan', ['choco'], '', '', ''],
        ['r9', '캔맥주 500ml', 3500, 'scan', ['beer'], '성인', '', ''], ['r10', '물티슈 70매', 1500, 'scan', ['wipes'], '', '', ''],
        ['r11', '바나나 1송이', 3500, 'fruit', ['banana'], '', '', ''], ['r12', '사과 2입', 4000, 'fruit', ['apple'], '', '', ''],
        ['r13', '소금빵', 2500, 'bakery', ['bread'], '', '', ''], ['r14', '셀프 원두커피', 1500, 'coffee', ['paper'], '', '', ''],
      ] },
  }[BIZ];
  const ITEMS = MENU.items.map(([id, n, p, cat, art, badge, d, o, temp], i) => ({ id, n, p, cat: cat.split(' '), art, badge, d, o, temp, bc: `880${String(4100 + i * 37).padStart(5, '0')}${String(10 + i).padStart(5, '0')}` }));
  const byId = (id) => ITEMS.find((x) => x.id === id);
  const art = (it, v) => A.draw(it.art[0], B.art, v !== undefined ? v : it.art[1]);
  const CG = { temp: ['온도', [['HOT', 0], ['ICE', 0]]], size: ['사이즈', [['기본 20oz', 0], ['대용량 32oz', 1000]]], ice3: ['얼음', [['보통', 0], ['적게', 0], ['많이', 0]]], shot: ['샷', [['기본', 0], ['+1 샷', 500], ['+2 샷', 1000]]],
    milk: ['우유', [['우유', 0], ['오트 우유', 600], ['저지방 우유', 0]]], syrup: ['시럽', [['없음', 0], ['바닐라', 300], ['헤이즐넛', 300], ['카라멜', 300]]],
    sweet: ['당도', [['기본', 0], ['덜 달게', 0]]], warm: ['데우기', [['그대로', 0], ['따뜻하게', 0]]], fork: ['포크', [['1개', 0], ['2개', 0]]],
    rl: ['사이즈', [['보통', 0], ['라지', 700]]], sauce: ['소스', [['바비큐', 0], ['허니 머스터드', 0], ['스위트 칠리', 0]]], ice: ['얼음', [['보통', 0], ['적게', 0]]] };
  const CO = { coffee: ['temp', 'size', 'shot', 'syrup'], latte: ['temp', 'size', 'shot', 'milk', 'syrup'], tea: ['temp', 'size', 'sweet'], ade: ['size', 'sweet', 'ice3'], smoothie: ['size', 'sweet'], bake: ['warm'], cake: ['fork'], side: ['rl'], sauce: ['sauce'], drink: ['rl', 'ice'] };
  const SET = [['단품', 0, '버거만'], ['세트', 2600, '버거 + 사이드 + 음료'], ['라지 세트', 3400, '사이드 · 음료 라지']];
  const SIDES = [['f5', '감자튀김', 0], ['f6', '어니언 링', 600], ['f8', '콘 샐러드', 0], ['f7', '치킨 너겟 4조각', 900]];
  const DRINKS = [['f9', '콜라', 0], ['f10', '제로 콜라', 0], ['f12', '아이스티', 0], ['f11', '레모네이드', 800]];
  const TOPS = [['치즈 추가', 800], ['베이컨 추가', 1200], ['패티 추가', 2500], ['양파 빼기', 0], ['피클 빼기', 0]];
  const SCANSEQ = ['r2', 'r6', 'r3', 'r2', 'r5', 'r9', 'r6', 'r1', 'r4', 'r2', 'r8', 'r10', 'r7'];
  const COUPON = { code: '2412', off: 1000, min: 5000 };

  
  const fresh = () => ({ scr: 'attract', where: '', cat: MENU.cats[0][0], cart: [], mod: null, pay: '', order: null, lines: [], coupon: 0, bag: false, scanN: 0, idle: 0, cd: 0, cin: '' });
  const S = Object.assign(fresh(), { r: RES[P.get('r')] ? P.get('r') : 'p', big: P.has('big'), hc: P.has('hc'), low: P.has('low'), toast: '', color: B.pr[0][0], fixed: false });
  const kd = document.getElementById('kd'), stage = document.getElementById('stage');

  
  const TH = window.DPTheme;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => `#${c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')}`;
  const toHex = (c) => { if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase(); const m = String(c).match(/[\d.]+/g); return m ? hex(m.slice(0, 3).map(Number)) : '#ffffff'; };
  const tok = (k) => { const t = document.createElement('i'); t.style.color = `var(${k})`; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return toHex(c); };
  const brandColor = () => (TH && TH.st.pr) || (B.tok && TH ? TH.pri() : B.pr[0][0]);
  let acBase = '';
  function paint() {
    const dark = root.dataset.t === 'black';
    const base = B.tok ? { bg: tok('--bg'), sf: tok('--sf'), sf2: tok('--sf2'), tx: tok('--tx'), tx2: tok('--tx2'), ln: tok('--ln'), ac: B.ac[dark ? 1 : 0] } : { ...(dark ? B.b : B.w) };
    if (S.hc) { Object.assign(base, dark ? { bg: '#000000', sf: '#0b0b0b', sf2: '#1a1a1a', tx: '#ffffff', tx2: '#f0f0f0', ln: '#bdbdbd' } : { bg: '#ffffff', sf: '#ffffff', sf2: '#f1f1f1', tx: '#000000', tx2: '#1a1a1a', ln: '#3d3d3d' }); }
    let pr = brandColor(), n = 0; S.color = pr; S.fixed = false;
    while (S.hc && TH.cr(pr, base.sf) < 4.5 && n++ < 20) { pr = TH.mix(pr, dark ? '#ffffff' : '#000000', 0.08); S.fixed = true; }
    const ac = (TH && TH.st.se) || base.ac;
    if (TH && TH.ctx && acBase !== base.ac) { acBase = base.ac; TH.ctx({ seBase: () => acBase }); }   // 브랜드 컬러 패널의 Secondary 기본값 = 이 업종의 강조색
    const pressed = TH.mix(pr, dark ? '#ffffff' : '#000000', 0.12);
    const v = { ...base, hero: B.tok ? TH.mix(pr, base.sf, dark ? 0.84 : 0.9) : base.hero, ac, 'on-ac': TH.onOf(ac), 'ac-on-promo': TH.st.se ? TH.safe(ac, '#1d1a17') : ac,
      pr, 'pr-h': pressed, 'on-pr-h': TH.onOf(pressed), 'pr-focus': TH.safe(pr, base.sf), 'pr-s': TH.mix(pr, base.sf, dark ? 0.8 : 0.88), 'on-pr': TH.onOf(pr), 'pr-tx': TH.safe(pr, base.sf) };
    Object.entries(v).forEach(([k, x]) => kd.style.setProperty(`--${k}`, x));
  }

  
  function unitOf(it, sel) {
    let p = it.p;
    if (BIZ === 'cafe') (CO[it.o] || []).forEach((g) => { p += CG[g][1][sel[g] || 0][1]; });
    if (BIZ === 'food') {
      if (it.o === 'burger') { p += SET[sel.set || 0][1]; if (sel.set) { p += SIDES[sel.side || 0][2] + DRINKS[sel.drink || 0][2]; } (sel.top || []).forEach((t) => { p += TOPS[t][1]; }); }
      else (CO[it.o] || []).forEach((g) => { p += CG[g][1][sel[g] || 0][1]; });
    }
    return p;
  }
  function descOf(it, sel) {
    if (BIZ === 'cafe') return (CO[it.o] || []).filter((g) => !(g === 'temp' && it.temp !== 'both')).map((g) => CG[g][1][sel[g] || 0][0]).filter((x) => !['없음', '기본', '그대로', '우유', '1개', '보통', '기본 20oz'].includes(x)).join(' · ') || (it.temp === 'ice' ? 'ICE' : it.temp === 'hot' ? 'HOT' : '');
    if (it.o === 'burger') return [SET[sel.set || 0][0], ...(sel.set ? [SIDES[sel.side || 0][1], DRINKS[sel.drink || 0][1]] : []), ...(sel.top || []).map((t) => TOPS[t][0])].join(' · ');
    return (CO[it.o] || []).map((g) => CG[g][1][sel[g] || 0][0]).filter((x) => !['보통'].includes(x)).join(' · ');
  }
  const cartN = () => S.cart.reduce((a, c) => a + c.qty, 0), cartT = () => S.cart.reduce((a, c) => a + c.unit * c.qty, 0);
  function addCart(it, sel, qty) {
    const key = `${it.id}|${JSON.stringify(sel)}`, ex = S.cart.find((c) => c.key === key);
    if (ex) ex.qty += qty; else S.cart.push({ key, id: it.id, sel, qty, unit: unitOf(it, sel), desc: descOf(it, sel) });
  }
  const promo = (it, q) => (it.badge === '1+1' ? Math.floor(q / 2) * it.p : it.badge === '2+1' ? Math.floor(q / 3) * it.p : it.badge === '할인' ? 500 * q : 0);
  function rTot() { const sub = S.lines.reduce((a, l) => a + byId(l.id).p * l.qty, 0), disc = S.lines.reduce((a, l) => a + promo(byId(l.id), l.qty), 0), cp = S.coupon && sub - disc >= COUPON.min ? S.coupon : 0, bag = S.bag ? 100 : 0; return { sub, disc, cp, bag, pay: sub - disc - cp + bag, n: S.lines.reduce((a, l) => a + l.qty, 0) }; }

  
  const vert = () => S.r !== 'l';
  const badge = (b) => (b ? `<span class="bdg${b === 'BEST' || b === '인기' ? ' hot' : b === '성인' ? ' age' : ''}">${b}</span>` : '');
  function header() {
    return `<header class="sh-h"><button class="brand" data-a="home" aria-label="${B.n} 처음 화면">${A.logo(BIZ)}<span><b>${B.n}</b><small>${B.en}</small></span></button>
      ${S.where && S.scr !== 'attract' ? `<span class="wh">${I(S.where === 'in' ? 'home' : 'upload')}${S.where === 'in' ? '매장 식사' : '포장'}</span>` : ''}<span class="sp"></span>
      <button class="hb" data-a="a11y" aria-haspopup="dialog">${I('eye')}<span>접근성</span></button><button class="hb" data-a="home">${I('home')}<span>처음으로</span></button></header>`;
  }
  function attractCafe() {
    const hero = byId('c6'), row = ['c1', 'c10', 'c14'].map(byId);
    return `<div class="attract cafe-ad" data-a="start" role="button" tabindex="0" aria-label="주문 시작">
      <div class="ad-top"><span class="att-logo">${A.logo(BIZ)}</span><div class="att-tx"><h1>${B.n}</h1><p class="en">${B.en}</p></div><p class="ad-tag">${B.tag}</p></div>
      <div class="ad-hero"><div class="ad-copy"><small>SIGNATURE · 시그니처</small><h2>${esc(hero.n)}</h2><p>${esc(hero.d)}</p><b class="ad-price">${won(hero.p)}</b><span class="ad-note">대용량 32oz 로 바꿔도 +${won(CG.size[1][1][1])}</span></div><div class="ad-shot">${art(hero)}</div></div>
      <div class="ad-row">${row.map((it) => `<div class="ad-it"><div class="ad-ia">${art(it)}</div><div><b>${esc(it.n)}</b><span>${won(it.p)}</span></div></div>`).join('')}</div>
      <div class="cta">화면을 터치해 주문하세요 ${I('right')}</div>
      <div class="att-f"><button data-a="a11y">${I('eye')}큰 글씨 · 고대비 · 낮은 화면</button><span>${B.kind} · 가상 브랜드</span></div></div>`;
  }
  function attract() {
    if (BIZ === 'cafe') return attractCafe();
    const h = B.hero.map((n, i) => `<div class="ha h${i}">${A.draw(n, B.art)}</div>`).join('');
    return `<div class="attract" data-a="start" role="button" tabindex="0" aria-label="주문 시작"><div class="att-art">${h}</div>
      <div class="att-tx"><div class="att-logo">${A.logo(BIZ)}</div><h1>${B.n}</h1><p class="en">${B.en}</p><p>${B.tag}</p></div>
      <div class="cta">${BIZ === 'retail' ? `${I('qr')}화면을 누르고 셀프 계산 시작` : `${I('right')}화면을 터치해 주문하세요`}</div>
      <div class="att-f"><button data-a="a11y">${I('eye')}큰 글씨 · 고대비 · 낮은 화면</button><span>${B.kind} · 가상 브랜드</span></div></div>`;
  }
  function where(next) {
    const opt = (k, ic, t, s) => `<button class="wc" data-a="${next ? 'where2' : 'where'}" data-v="${k}"><div class="wa">${A.draw(ic, B.art)}</div><b>${t}</b><span>${s}</span></button>`;
    return `<div class="wq"><h2>${next ? '드시고 가세요, 포장하세요?' : '어디에서 드시나요?'}</h2><p>${next ? '선택한 뒤 결제로 넘어갑니다' : '주문 방법을 먼저 골라 주세요'}</p>
      <div class="wg">${opt('in', BIZ === 'cafe' ? 'hot' : 'burger', '매장에서 먹고 가요', BIZ === 'cafe' ? '머그 · 유리잔에 담아 드려요' : '트레이에 담아 드려요')}${opt('out', 'bag', '포장해 갈게요', BIZ === 'cafe' ? '일회용 컵 · 캐리어 제공' : '포장 봉투에 담아 드려요')}</div>
      ${next ? '<button class="ghost" data-a="go" data-v="menu">이전으로</button>' : ''}</div>`;
  }
  const card = (it) => `<button class="pc" data-a="pick" data-v="${it.id}"><div class="pa">${art(it)}${badge(it.badge)}</div><b>${esc(it.n)}</b>${BIZ === 'cafe' && it.d ? `<small class="pd">${esc(it.d)}</small>` : ''}${BIZ === 'food' && it.o === 'burger' ? `<span class="pp">${won(it.p)}<small>세트 ${won(it.p + SET[1][1])}</small></span>` : `<span class="pp">${won(it.p)}</span>`}</button>`;
  function promoBanner() {
    if (S.cat !== 'best') return '';
    const it = byId(BIZ === 'cafe' ? 'c13' : 'f2');
    return `<button class="promo" data-a="pick" data-v="${it.id}"><div class="pr-tx"><small>${BIZ === 'cafe' ? '이번 주 새 메뉴' : '이번 주 인기'}</small><b>${esc(it.n)}</b><span>${BIZ === 'cafe' ? esc(it.d) : '세트로 바꾸면 사이드 업그레이드 600원'}</span><em>${won(it.p)} ${I('right')}</em></div><div class="pr-art">${art(it)}</div></button>`;
  }
  function cartList(compact) {
    if (!S.cart.length) return `<div class="empty">${I('purchase')}<b>담은 메뉴가 없습니다</b><span>메뉴를 누르면 여기에 담깁니다</span></div>`;
    return `<ul class="cl">${S.cart.map((c, i) => { const it = byId(c.id); return `<li><div class="ct">${art(it)}</div><div class="cm"><b>${esc(it.n)}</b>${c.desc ? `<small>${esc(c.desc)}</small>` : ''}<em>${won(c.unit * c.qty)}</em></div>
      <div class="stp"><button data-a="cq" data-v="${i}|-1" aria-label="${esc(it.n)} 하나 빼기">${I('minus')}</button><b aria-live="polite">${c.qty}</b><button data-a="cq" data-v="${i}|1" aria-label="${esc(it.n)} 하나 더">${I('add')}</button></div>${compact ? '' : `<button class="rm" data-a="crm" data-v="${i}" aria-label="${esc(it.n)} 삭제">${I('close')}</button>`}</li>`; }).join('')}</ul>`;
  }
  function menu() {
    const items = ITEMS.filter((x) => x.cat.includes(S.cat)), n = cartN();
    const cats = `<nav class="cats" aria-label="메뉴 분류">${MENU.cats.map(([k, l]) => `<button data-a="cat" data-v="${k}" aria-pressed="${S.cat === k}">${l}</button>`).join('')}</nav>`;
    const grid = `<div class="mg-w">${promoBanner()}<div class="mg">${items.map(card).join('')}</div></div>`;
    if (vert()) {
      const thumbs = S.cart.slice(-3).map((c) => `<span class="th">${art(byId(c.id))}</span>`).join('');
      return `${cats}${grid}<div class="cartbar"><button class="cb-l" data-a="go" data-v="cart" ${n ? '' : 'disabled'}><span class="ths">${thumbs || `<span class="th e">${I('purchase')}</span>`}</span><span class="cnt">${n ? `${n}개 담음` : '메뉴를 골라 주세요'}</span><b>${won(cartT())}</b></button>
        <button class="cb-go" data-a="checkout" ${n ? '' : 'disabled'}>주문하기 ${I('right')}</button></div>`;
    }
    return `<div class="hz"><div class="rail">${cats}</div><div class="hz-m">${grid}</div><aside class="cp"><h3>주문 내역 <span>${n}개</span></h3>${cartList(true)}<div class="cp-f"><div class="tt"><span>합계</span><b>${won(cartT())}</b></div><button class="cb-go" data-a="checkout" ${n ? '' : 'disabled'}>주문하기 ${I('right')}</button></div></aside></div>`;
  }
  function cartScr() {
    return `<div class="cs"><div class="cs-h"><h2>주문 내역을 확인해 주세요</h2><button class="ghost" data-a="go" data-v="menu">${I('add')}메뉴 더 담기</button></div>${cartList(false)}
      <div class="cs-f"><div class="tt"><span>총 ${cartN()}개</span><b>${won(cartT())}</b></div><div class="bt2"><button class="ghost" data-a="go" data-v="menu">이전</button><button class="cb-go" data-a="toPay" ${cartN() ? '' : 'disabled'}>결제하기 ${I('right')}</button></div></div></div>`;
  }
  function payScr() {
    const total = BIZ === 'retail' ? rTot().pay : cartT(), n = BIZ === 'retail' ? rTot().n : cartN();
    const M = [['card', 'money', '신용 · 체크카드', '카드를 꽂거나 대 주세요'], ['easy', 'qr', '간편결제', 'QR · 바코드 결제'], ...(BIZ === 'cafe' ? [['gift', 'star', '기프티콘 · 쿠폰', '바코드를 스캔해 주세요']] : [])];
    const bag = BIZ === 'retail' ? `<div class="bagq"><div class="bga">${A.draw('bag', B.art)}</div><div><b>봉투가 필요하세요?</b><span>재사용 봉투 100원</span></div><div class="seg2"><button data-a="bag" data-v="0" aria-pressed="${!S.bag}">필요 없어요</button><button data-a="bag" data-v="1" aria-pressed="${S.bag}">넣어 주세요</button></div></div>` : '';
    return `<div class="pay"><h2>결제 수단을 선택해 주세요</h2><div class="tsum"><span>${n}개${S.where ? ` · ${S.where === 'in' ? '매장 식사' : '포장'}` : ''}</span><b>${won(total)}</b></div>${bag}
      <div class="pmg">${M.map(([k, ic, t, s]) => `<button class="pm" data-a="pay" data-v="${k}">${I(ic)}<b>${t}</b><span>${s}</span></button>`).join('')}</div>
      <div class="bt2"><button class="ghost" data-a="back">이전</button></div><p class="mock">${I('info')}모의 결제입니다. 실제로 결제되지 않습니다.</p></div>`;
  }
  function paying() {
    const card = S.pay === 'card', gift = S.pay === 'gift';
    return `<div class="paying"><div class="pv ${card ? 'card' : 'qr'}">${card ? '<div class="slot"></div><div class="ccard"><i></i></div>' : `<div class="phone"><div class="qrc">${I(gift ? 'star' : 'qr')}</div></div>`}</div>
      <h2>${card ? '카드를 꽂아 주세요' : gift ? '기프티콘 바코드를 스캐너에 대 주세요' : 'QR 코드를 스캐너에 대 주세요'}</h2><p>결제 승인 중입니다 · 화면을 끄지 마세요</p><div class="pbar"><i></i></div>
      <button class="ghost" data-a="payX">결제 취소</button><p class="mock">${I('info')}모의 결제 · 잠시 뒤 승인 화면으로 넘어갑니다</p></div>`;
  }
  function done() {
    const o = S.order || {};
    if (BIZ === 'retail') {
      return `<div class="done rc"><div class="rcp" aria-label="영수증"><b class="rh">${B.n}</b><small>셀프 계산대 03 · ${o.time}</small><hr>${o.lines.map(([n, q, p, d]) => `<div class="rl"><span>${esc(n)} × ${q}</span><b>${won(p)}</b></div>${d ? `<div class="rl dc"><span>└ 행사 할인</span><b>-${won(d)}</b></div>` : ''}`).join('')}
        <hr>${o.cp ? `<div class="rl dc"><span>쿠폰</span><b>-${won(o.cp)}</b></div>` : ''}${o.bag ? `<div class="rl"><span>재사용 봉투</span><b>${won(100)}</b></div>` : ''}<div class="rl tt"><span>결제 금액</span><b>${won(o.pay)}</b></div><small>${o.method} · 승인번호 ${o.no} (모의)</small></div>
        <div class="dn-r"><div class="ok">${I('check')}</div><h2>결제가 끝났습니다</h2><p>상품과 영수증을 챙겨 주세요.<br>이용해 주셔서 감사합니다.</p><div class="bt2"><button class="ghost" data-a="rcpt">영수증 출력</button><button class="cb-go" data-a="home">처음으로 (${S.cd})</button></div></div></div>`;
    }
    return `<div class="done"><div class="ok">${I('check')}</div>${BIZ === 'cafe' ? `<div class="dn-no"><p class="lb">대기번호</p><div class="no">${o.no}</div><small>픽업대 화면에 이 번호가 뜨면 받아 가세요</small></div>` : `<p class="lb">주문번호</p><div class="no">${o.no}</div>`}
      <h2>${BIZ === 'cafe' ? '주문이 접수되었습니다' : '주문 완료!'}</h2><p>${BIZ === 'cafe' ? '음료가 준비되면 픽업대 화면에 번호가 표시됩니다.' : `예상 대기 약 ${o.wait}분 · 번호가 호출되면 픽업대에서 받아 가세요.`}</p>
      <ul class="dl">${o.lines.map(([n, q, d]) => `<li><b>${esc(n)} × ${q}</b>${d ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ul><div class="tsum"><span>${o.where} · ${o.method}</span><b>${won(o.pay)}</b></div>
      <div class="bt2"><button class="ghost" data-a="rcpt">영수증 출력</button><button class="cb-go" data-a="home">처음으로 (${S.cd})</button></div></div>`;
  }
  function scanScr() {
    const t = rTot(), next = byId(SCANSEQ[S.scanN % SCANSEQ.length]);
    const lines = S.lines.length ? `<ul class="rli">${S.lines.map((l, i) => { const it = byId(l.id), d = promo(it, l.qty); return `<li${i === 0 ? ' class="new"' : ''}><div class="ct">${art(it)}</div><div class="cm"><b>${esc(it.n)}</b><small>${it.bc}${it.badge ? ` · <span class="bdg sm${it.badge === '성인' ? ' age' : ''}">${it.badge}</span>` : ''}</small>${d ? `<small class="dc">행사 할인 -${won(d)}</small>` : ''}</div>
      <div class="stp"><button data-a="rq" data-v="${i}|-1" aria-label="${esc(it.n)} 하나 빼기">${I('minus')}</button><b>${l.qty}</b><button data-a="rq" data-v="${i}|1" aria-label="${esc(it.n)} 하나 더">${I('add')}</button></div><em>${won(it.p * l.qty - d)}</em></li>`; }).join('')}</ul>`
      : `<div class="empty">${I('qr')}<b>아직 담은 상품이 없습니다</b><span>상품 바코드를 스캐너에 비춰 주세요</span></div>`;
    const box = `<div class="scb"><div class="scv"><div class="beam"></div>${A.draw(next.art[0], B.art, next.art[1])}</div><div class="sct"><b>바코드를 스캐너에 비춰 주세요</b><span>스캐너는 화면 아래에 있습니다 (시연)</span></div>
      <button class="cb-go scan" data-a="scan">${I('qr')}바코드 스캔 (시연)</button><button class="ghost" data-a="nobc">${I('grid')}바코드 없는 상품</button></div>`;
    const tot = `<div class="rt"><div class="rr"><span>상품 ${t.n}개</span><b>${won(t.sub)}</b></div><div class="rr dc"><span>행사 할인</span><b>-${won(t.disc)}</b></div><div class="rr dc"><span>쿠폰</span><b>${S.coupon ? (t.cp ? `-${won(t.cp)}` : `${won(COUPON.min)} 이상 적용`) : '—'}</b></div>
      <div class="rr tt"><span>결제할 금액</span><b>${won(t.pay - t.bag)}</b></div><div class="bt2"><button class="ghost" data-a="cpn">${I('star')}쿠폰 · 할인</button><button class="cb-go" data-a="toPay" ${t.n ? '' : 'disabled'}>결제하기 ${I('right')}</button></div></div>`;
    return vert() ? `<div class="rs">${box}<div class="rs-l">${lines}</div>${tot}</div>` : `<div class="hz rsh"><div class="rs-l">${lines}</div><aside class="cp">${box}${tot}</aside></div>`;
  }
  const lowSp = () => `<div class="lowsp" aria-hidden="true">${A.logo(BIZ)}<span>낮은 화면 모드 · 조작 영역을 아래로 모았습니다</span></div>`;

  
  function optModal() {
    const m = S.mod, it = byId(m.id), sel = m.sel, unit = unitOf(it, sel), groups = (CO[it.o] || []).filter((g) => !(g === 'temp' && it.temp !== 'both'));
    const v = BIZ === 'cafe' && it.temp === 'both' ? (sel.temp ? ['ice', it.art[0] === 'ice' ? it.art[1] : ['#7a4a2b', '#f2e6d6']] : ['hot', it.art[0] === 'hot' ? it.art[1] : undefined]) : null;
    const pic = v ? A.draw(v[0], B.art, v[1]) : art(it);
    return `<div class="dim" data-a="modX"></div><div class="sheet opt" role="dialog" aria-modal="true" aria-label="${esc(it.n)} 옵션"><div class="op-art">${pic}</div><div class="op-b">
      <div class="op-h"><div><b>${esc(it.n)}</b>${it.d ? `<p>${esc(it.d)}</p>` : ''}${it.temp && it.temp !== 'both' ? `<span class="bdg">${it.temp === 'ice' ? 'ICE 전용' : 'HOT 전용'}</span>` : ''}</div><button class="x" data-a="modX" aria-label="닫기">${I('close')}</button></div>
      ${groups.map((g) => `<div class="og"><span>${CG[g][0]}</span><div class="seg" role="radiogroup" aria-label="${CG[g][0]}">${CG[g][1].map(([l, p], i) => `<button data-a="os" data-v="${g}|${i}" role="radio" aria-checked="${(sel[g] || 0) === i}" class="${g === 'temp' ? (i ? 'ice' : 'hot') : ''}">${l}${p ? `<small>+${won(p)}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
      <div class="og"><span>수량</span><div class="stp big"><button data-a="oq" data-v="-1" aria-label="하나 빼기">${I('minus')}</button><b>${m.qty}</b><button data-a="oq" data-v="1" aria-label="하나 더">${I('add')}</button></div></div>
      <div class="op-f"><button class="ghost" data-a="modX">취소</button><button class="cb-go" data-a="oAdd">${won(unit * m.qty)} 담기</button></div></div></div>`;
  }
  function setModal() {
    const m = S.mod, it = byId(m.id), sel = m.sel, steps = sel.set ? ['구성', '사이드', '음료', '토핑'] : ['구성', '토핑'], st = steps[m.step];
    const choice = (list, key, sub) => `<div class="chg">${list.map((x, i) => { const on = (sel[key] || 0) === i, ix = byId(x[0]); return `<button class="ch" data-a="ss" data-v="${key}|${i}" aria-pressed="${on}"><div class="cha">${key === 'set' ? (i ? `<div class="combo">${art(it)}${A.draw('fries', B.art)}${A.draw('soda', B.art)}</div>` : art(it)) : A.draw(ix.art[0], B.art, ix.art[1])}</div><b>${x[sub ? 1 : 0]}</b><span>${x[sub ? 2 : 1] ? `+${won(x[sub ? 2 : 1])}` : key === 'set' ? x[2] : '추가 금액 없음'}</span>${key === 'set' && i ? `<small>${x[2]}</small>` : ''}</button>`; }).join('')}</div>`;
    let body = '';
    if (st === '구성') body = choice(SET, 'set');
    if (st === '사이드') body = choice(SIDES, 'side', 1);
    if (st === '음료') body = choice(DRINKS, 'drink', 1);
    if (st === '토핑') body = `<div class="tops">${TOPS.map(([l, p], i) => `<button data-a="tp" data-v="${i}" aria-pressed="${(sel.top || []).includes(i)}">${I((sel.top || []).includes(i) ? 'checkbox' : 'checkbox_blank')}<b>${l}</b><span>${p ? `+${won(p)}` : '무료'}</span></button>`).join('')}</div>`;
    const last = m.step === steps.length - 1;
    return `<div class="dim" data-a="modX"></div><div class="sheet setm" role="dialog" aria-modal="true" aria-label="${esc(it.n)} 주문"><div class="op-h"><div><b>${esc(it.n)}</b><p>${esc(descOf(it, sel))}</p></div><button class="x" data-a="modX" aria-label="닫기">${I('close')}</button></div>
      <ol class="wiz">${steps.map((x, i) => `<li class="${i < m.step ? 'd' : i === m.step ? 'on' : ''}"><i>${i + 1}</i>${x}</li>`).join('')}</ol><h3>${{ 구성: '단품 또는 세트를 골라 주세요', 사이드: '사이드를 골라 주세요', 음료: '음료를 골라 주세요', 토핑: '토핑을 추가하거나 빼 주세요 (여러 개 선택)' }[st]}</h3>${body}
      <div class="op-f"><button class="ghost" data-a="${m.step ? 'sPrev' : 'modX'}">${m.step ? '이전' : '취소'}</button><button class="cb-go" data-a="${last ? 'sAdd' : 'sNext'}">${last ? `${won(unitOf(it, sel))} 담기` : `다음 ${I('right')}`}</button></div></div>`;
  }
  function upModal() {
    const list = ['f14', 'f13', 'f6'].map(byId);
    return `<div class="dim" data-a="modX"></div><div class="sheet up" role="dialog" aria-modal="true" aria-label="함께 주문"><div class="op-h"><div><b>함께 드시면 좋아요</b><p>담았습니다 · 디저트나 사이드를 추가하시겠어요?</p></div></div>
      <div class="chg">${list.map((x) => `<button class="ch" data-a="upAdd" data-v="${x.id}"><div class="cha">${art(x)}</div><b>${esc(x.n)}</b><span>+ ${won(x.p)}</span></button>`).join('')}</div>
      <div class="op-f one"><button class="cb-go" data-a="modX">괜찮아요, 계속 주문할게요</button></div></div>`;
  }
  function nobcModal() {
    const c = S.mod.cat || 'fruit';
    return `<div class="dim" data-a="modX"></div><div class="sheet nobc" role="dialog" aria-modal="true" aria-label="바코드 없는 상품"><div class="op-h"><div><b>바코드 없는 상품</b><p>과일 · 베이커리 · 셀프 커피는 여기서 골라 주세요</p></div><button class="x" data-a="modX" aria-label="닫기">${I('close')}</button></div>
      <nav class="cats">${MENU.cats.map(([k, l]) => `<button data-a="ncat" data-v="${k}" aria-pressed="${c === k}">${l}</button>`).join('')}</nav>
      <div class="chg">${ITEMS.filter((x) => x.cat.includes(c)).map((x) => `<button class="ch" data-a="nbAdd" data-v="${x.id}"><div class="cha">${art(x)}</div><b>${esc(x.n)}</b><span>${won(x.p)}</span></button>`).join('')}</div></div>`;
  }
  function cpnModal() {
    return `<div class="dim" data-a="modX"></div><div class="sheet cpn" role="dialog" aria-modal="true" aria-label="쿠폰 번호 입력"><div class="op-h"><div><b>쿠폰 번호를 입력해 주세요</b><p>앱 쿠폰은 바코드를 스캐너에 비춰도 됩니다 · 시연 번호 ${COUPON.code}</p></div><button class="x" data-a="modX" aria-label="닫기">${I('close')}</button></div>
      <div class="cin${S.mod.err ? ' bad' : ''}" aria-live="polite">${S.cin ? esc(S.cin.replace(/./g, '●')) : '<span>숫자 4자리</span>'}</div>${S.mod.err ? `<p class="err">${I('error')}${S.mod.err}</p>` : ''}
      <div class="npd">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-a="cn" data-v="${d}">${d}</button>`).join('')}<button data-a="cc">지우기</button><button data-a="cn" data-v="0">0</button><button data-a="cb" aria-label="한 자리 지우기">${I('back')}</button></div>
      <div class="op-f"><button class="ghost" data-a="modX">취소</button><button class="cb-go" data-a="cOk" ${S.cin.length === 4 ? '' : 'disabled'}>적용</button></div></div>`;
  }
  function ageModal() {
    const it = byId(S.mod.id);
    return `<div class="dim"></div><div class="sheet age" role="alertdialog" aria-modal="true" aria-label="성인 확인"><div class="age-i">${I('warning')}</div><b>성인 확인이 필요한 상품입니다</b><p>${esc(it.n)} · 주류는 직원이 신분증을 확인한 뒤 계산할 수 있습니다.</p>
      <p class="mock">${I('info')}시연에서는 직원 호출 대신 아래 버튼으로 확인을 마칩니다.</p><div class="op-f"><button class="ghost" data-a="ageNo">빼고 계속하기</button><button class="cb-go" data-a="ageOk">직원 확인 완료 (시연)</button></div></div>`;
  }
  function a11yModal() {
    const t = (k, ic, b, s) => `<button class="ax" data-a="ax" data-v="${k}" aria-pressed="${S[k]}">${I(ic)}<div><b>${b}</b><span>${s}</span></div><i>${S[k] ? '켜짐' : '꺼짐'}</i></button>`;
    return `<div class="dim" data-a="modX"></div><div class="sheet a11" role="dialog" aria-modal="true" aria-label="접근성"><div class="op-h"><div><b>보기 편하게</b><p>주문 중에도 바꿀 수 있고, 담은 메뉴는 그대로 남습니다</p></div><button class="x" data-a="modX" aria-label="닫기">${I('close')}</button></div>
      ${t('big', 'language', '큰 글씨', '글자와 버튼을 크게')}${t('hc', 'theme', '고대비', '글자와 테두리를 진하게')}${t('low', 'down', '낮은 화면', '휠체어 · 어린이 눈높이로 조작 영역을 아래로')}
      <div class="op-f one"><button class="cb-go" data-a="modX">확인</button></div></div>`;
  }
  const idleModal = () => `<div class="dim"></div><div class="sheet idle" role="alertdialog" aria-modal="true"><div class="age-i">${I('time')}</div><b>계속 주문하시겠어요?</b><div class="cdn">${Math.max(0, IDLE - S.idle)}</div><p>시간이 지나면 담은 내용을 지우고 처음 화면으로 돌아갑니다.</p><div class="op-f"><button class="ghost" data-a="home">처음으로</button><button class="cb-go" data-a="modX">계속하기</button></div></div>`;

  
  function render() {
    const [w, h] = RES[S.r];
    kd.className = `shop biz-${BIZ} r-${S.r}${S.big ? ' big' : ''}${S.hc ? ' hc' : ''}${S.low ? ' low' : ''} s-${S.scr}`;
    kd.style.width = `${w}px`; kd.style.height = `${h}px`;
    const m = S.mod, body = { attract, where: () => where(false), where2: () => where(true), menu, cart: cartScr, pay: payScr, paying, done, scan: scanScr }[S.scr]();
    const modal = !m ? '' : { opt: optModal, set: setModal, up: upModal, nobc: nobcModal, cpn: cpnModal, age: ageModal, a11y: a11yModal, idle: idleModal }[m.k]();
    kd.innerHTML = `${S.scr === 'attract' ? '' : header()}<main class="sb">${S.low && S.scr !== 'attract' ? lowSp() : ''}${body}</main>${modal}${S.toast ? `<div class="toast" role="status">${I('check_circle-fill')}<span>${esc(S.toast)}</span></div>` : ''}`;
    const mk = m ? `${m.k}|${m.id || ''}` : ''; if (mk && mk === render.last) kd.querySelectorAll('.sheet, .dim').forEach((e) => e.classList.add('still')); render.last = mk;
    strip(); fit();
  }
  function fit() { const [w, h] = RES[S.r], sw = stage.clientWidth - 48, sh = stage.clientHeight - 48; kd.style.transform = `translate(-50%, -50%) scale(${Math.min(sw / w, sh / h, 1)})`; }
  function strip() {
    SH.strip({ prod: 'kiosk', res: Object.entries(RES).map(([k, [, , l]]) => [k, l]), resCur: S.r,
      extra: `<label class="sc-sel"><span>업종</span><select data-sc="biz" aria-label="업종">${[['cafe', 'Cafe · 카페'], ['food', 'Restaurant · 버거'], ['retail', 'Retail · 편의점'], ['public', 'Public Service · 공공']].map(([k, l]) => `<option value="${k}"${k === BIZ ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`,
      badge: '신규 설계 · 가상 브랜드', note: '모의 결제 · 실제 결제 · POS · 프린터 연동 없음',
      on: (k, v) => { if (k === 'style') { paint(); render(); } if (k === 'res') { S.r = v; render(); } if (k === 'biz') go(v); } });
  }
  function go(biz) { const u = new URLSearchParams({ biz, r: S.r }); location.href = SH.href(`kiosk.html?${u}`); }
  function toast(m) { S.toast = m; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = ''; const t = kd.querySelector('.toast'); if (t) t.remove(); }, 2400); }
  function reset(msg) { const keep = { r: S.r, big: S.big, hc: S.hc, low: S.low }; Object.assign(S, fresh(), keep); paint(); render(); if (msg) toast(msg); }

  
  let payT;
  const H = {
    start: () => { S.scr = BIZ === 'cafe' ? 'where' : BIZ === 'food' ? 'menu' : 'scan'; render(); },
    home: () => reset(), back: () => { S.scr = BIZ === 'retail' ? 'scan' : vert() ? 'cart' : 'menu'; render(); },
    where: (v) => { S.where = v; S.scr = 'menu'; render(); }, where2: (v) => { S.where = v; S.scr = 'pay'; render(); },
    go: (v) => { S.scr = v; S.mod = null; render(); }, cat: (v) => { S.cat = v; render(); },
    pick: (id) => { const it = byId(id); if (BIZ === 'food' && it.o === 'burger') S.mod = { k: 'set', id, sel: { set: 0, side: 0, drink: 0, top: [] }, step: 0 };
      else if (CO[it.o]) S.mod = { k: 'opt', id, sel: it.temp === 'ice' ? { temp: 1 } : {}, qty: 1 };
      else { addCart(it, {}, 1); toast(`${it.n}을(를) 담았습니다`); return; } render(); },
    os: (v) => { const [g, i] = v.split('|'); S.mod.sel[g] = +i; render(); }, oq: (v) => { S.mod.qty = Math.max(1, Math.min(20, S.mod.qty + +v)); render(); },
    oAdd: () => { const m = S.mod, it = byId(m.id); addCart(it, { ...m.sel }, m.qty); S.mod = null; toast(`${it.n} ${m.qty}개를 담았습니다`); },
    ss: (v) => { const [k, i] = v.split('|'); S.mod.sel[k] = +i; render(); },
    tp: (v) => { const t = S.mod.sel.top, i = +v; if (t.includes(i)) t.splice(t.indexOf(i), 1); else t.push(i); t.sort(); render(); },
    sNext: () => { S.mod.step++; render(); }, sPrev: () => { S.mod.step--; render(); },
    sAdd: () => { const m = S.mod, it = byId(m.id); addCart(it, { ...m.sel, top: [...m.sel.top] }, 1); S.mod = { k: 'up' }; render(); },
    upAdd: (id) => { addCart(byId(id), {}, 1); S.mod = null; toast(`${byId(id).n}을(를) 함께 담았습니다`); },
    cq: (v) => { const [i, d] = v.split('|').map(Number), c = S.cart[i]; c.qty += d; if (c.qty < 1) S.cart.splice(i, 1); render(); },
    crm: (v) => { S.cart.splice(+v, 1); render(); },
    checkout: () => { if (!cartN()) return; S.scr = vert() ? 'cart' : BIZ === 'food' ? 'where2' : 'pay'; render(); },
    toPay: () => { S.scr = BIZ === 'food' ? 'where2' : 'pay'; render(); },
    bag: (v) => { S.bag = v === '1'; render(); },
    pay: (v) => { S.pay = v; S.scr = 'paying'; render(); clearTimeout(payT); payT = setTimeout(finishPay, 2600); },
    payX: () => { clearTimeout(payT); S.scr = 'pay'; render(); toast('결제를 취소했습니다'); },
    rcpt: () => toast('영수증을 출력했습니다 (시연)'),
    modX: () => { S.mod = null; S.idle = 0; render(); },
    a11y: () => { S.mod = { k: 'a11y' }; render(); }, ax: (v) => { S[v] = !S[v]; paint(); render(); },
    scan: () => { const id = SCANSEQ[S.scanN++ % SCANSEQ.length], it = byId(id); if (it.badge === '성인') { S.mod = { k: 'age', id }; render(); return; } addLine(id); },
    ageOk: () => { const id = S.mod.id; S.mod = null; addLine(id); }, ageNo: () => { S.mod = null; toast('주류를 빼고 계속합니다'); },
    rq: (v) => { const [i, d] = v.split('|').map(Number), l = S.lines[i]; l.qty += d; if (l.qty < 1) S.lines.splice(i, 1); render(); },
    nobc: () => { S.mod = { k: 'nobc', cat: 'fruit' }; render(); }, ncat: (v) => { S.mod.cat = v; render(); }, nbAdd: (id) => { S.mod = null; addLine(id); },
    cpn: () => { S.cin = ''; S.mod = { k: 'cpn' }; render(); }, cn: (v) => { if (S.cin.length < 4) S.cin += v; S.mod.err = ''; render(); }, cc: () => { S.cin = ''; render(); }, cb: () => { S.cin = S.cin.slice(0, -1); render(); },
    cOk: () => { if (S.cin !== COUPON.code) { S.mod.err = '사용할 수 없는 쿠폰 번호입니다'; S.cin = ''; render(); return; } S.coupon = COUPON.off; S.mod = null; toast(`쿠폰 ${won(COUPON.off)} 할인을 적용했습니다 (${won(COUPON.min)} 이상)`); },
  };
  function addLine(id) { const it = byId(id), i = S.lines.findIndex((l) => l.id === id); if (i >= 0) { const [l] = S.lines.splice(i, 1); l.qty++; S.lines.unshift(l); } else S.lines.unshift({ id, qty: 1 });
    const q = S.lines[0].qty, d = promo(it, q) - promo(it, q - 1); toast(d && it.badge !== '할인' ? `${it.n} · ${it.badge} 행사 적용` : `${it.n} ${won(it.p)}`); }
  function finishPay() {
    const method = { card: '신용 · 체크카드', easy: '간편결제', gift: '기프티콘' }[S.pay], now = new Date(), time = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (BIZ === 'retail') { const t = rTot(); S.order = { method, time, no: String(Math.floor(10000000 + Math.random() * 89999999)), lines: S.lines.map((l) => { const it = byId(l.id); return [it.n, l.qty, it.p * l.qty, promo(it, l.qty)]; }), cp: t.cp, bag: t.bag, pay: t.pay }; }
    else S.order = { method, no: BIZ === 'cafe' ? `A-${20 + Math.floor(Math.random() * 70)}` : String(300 + Math.floor(Math.random() * 200)), wait: 4 + Math.min(9, cartN()), where: S.where === 'in' ? '매장 식사' : '포장', pay: cartT(), lines: S.cart.map((c) => [byId(c.id).n, c.qty, c.desc]) };
    S.scr = 'done'; S.cd = DONE_BACK; render();
  }

  kd.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; S.idle = 0; if (H[el.dataset.a]) H[el.dataset.a](el.dataset.v, el); });
  kd.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('attract')) { e.preventDefault(); H.start(); } });
  if (TH) TH.on(() => { paint(); render(); });
  ['pointerdown', 'keydown'].forEach((t) => document.addEventListener(t, (e) => { if (e.target.closest && e.target.closest('#sc')) return; S.idle = 0; if (S.mod && S.mod.k === 'idle') { S.mod = null; render(); } }, true));
  setInterval(() => {
    if (root.classList.contains('no-sc')) return;   // 메인 미리보기에서는 멈춘 화면으로 둔다
    if (S.scr === 'done') { S.cd--; if (S.cd <= 0) reset(); else { const b = kd.querySelector('.done .cb-go'); if (b) b.textContent = `처음으로 (${S.cd})`; } return; }
    if (S.scr === 'attract' || S.scr === 'paying') return;
    S.idle++;
    if (S.idle >= IDLE) reset('오래 사용하지 않아 처음 화면으로 돌아왔습니다');
    else if (S.idle >= IDLE - WARN) { if (!S.mod || S.mod.k !== 'idle') { S.mod = { k: 'idle' }; render(); } else { const c = kd.querySelector('.cdn'); if (c) c.textContent = IDLE - S.idle; } }
  }, 1000);
  window.addEventListener('resize', fit);
  const s0 = P.get('s');
  if (P.has('demo')) {
    if (BIZ === 'cafe') { addCart(byId('c1'), { temp: 1, size: 1 }, 2); addCart(byId('c10'), {}, 1); addCart(byId('c14'), {}, 1); addCart(byId('c22'), {}, 1); S.where = 'in'; }
    if (BIZ === 'food') { addCart(byId('f1'), { set: 1, side: 1, drink: 3, top: [0] }, 1); addCart(byId('f2'), { set: 0, side: 0, drink: 0, top: [] }, 1); addCart(byId('f14'), {}, 1); S.where = 'out'; }
    if (BIZ === 'retail') { ['r2', 'r2', 'r6', 'r6', 'r3', 'r5', 'r1'].forEach((id) => { const i = S.lines.findIndex((l) => l.id === id); if (i >= 0) S.lines[i].qty++; else S.lines.unshift({ id, qty: 1 }); }); S.scanN = 5; }
  }
  if (s0 && ['where', 'menu', 'cart', 'pay', 'scan', 'where2'].includes(s0)) S.scr = s0;
  if (P.get('cat') && MENU.cats.some((c) => c[0] === P.get('cat'))) S.cat = P.get('cat');
  if (s0 === 'done') { S.pay = 'card'; finishPay(); }
  if (P.get('opt') && byId(P.get('opt'))) { if (S.scr === 'attract') S.scr = BIZ === 'retail' ? 'scan' : 'menu'; H.pick(P.get('opt')); }
  paint(); render();
})();
