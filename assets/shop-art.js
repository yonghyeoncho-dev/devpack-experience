
(() => {
  let uid = 0;
  const OUT = '#2a1c12';
  function draw(name, style, v) {
    if (style === 'studio') { const sv = studio(name, v); if (sv) return `<svg viewBox="0 0 200 200" class="art st" aria-hidden="true" focusable="false">${sv}</svg>`; style = 'flat'; }   // Cafe 스튜디오 연출 (없는 상품은 평면 그림)
    const id = `sa${++uid}`, bold = style === 'bold', soft = style === 'soft';
    const st = bold ? ` stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"` : '';
    const thin = bold ? ` stroke="${OUT}" stroke-width="3" stroke-linecap="round"` : '';
    const hl = (d) => (bold ? '' : `<path d="${d}" fill="#fff" opacity=".28"/>`);       // 빛 반사
    const shadow = `<ellipse cx="100" cy="186" rx="${soft ? 58 : 52}" ry="7" fill="#000" opacity="${soft ? .13 : .1}"/>`;
    const grad = (a, b, n = 'g') => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const PR = 'var(--pr, #1f5c46)';
    const art = {
      
      hot: () => { const [c1, c2, band] = v || ['#6b3f22', '#4a2a16', '#c9a27a'];      // 종이컵 · 뚜껑 · 골판지 슬리브(브랜드 잎 라벨)
        return `${shadow}<path d="M58 52 H142 L132 178 Q131 183 125 183 H75 Q69 183 68 178 Z" fill="#fbf8f3"${st}/>${hl('M66 60 H80 L76 172 H70 Z')}
          <path d="M62 98 H138 L134 142 H66 Z" fill="${band}"${st}/><path d="M64 106 H136 M65 114 H135 M65 126 H135 M66 134 H134" stroke="#000" stroke-opacity=".1" stroke-width="2"/>
          <rect x="85" y="107" width="30" height="26" rx="5" fill="#fbf8f3"/><path d="M100 110 C92 116 92 124 100 130 C108 124 108 116 100 110 Z" fill="${PR}"/>
          <rect x="50" y="38" width="100" height="16" rx="7" fill="#f3efe8"${st}/><rect x="60" y="28" width="80" height="13" rx="6" fill="#e9e3d9"${st}/>
          <path d="M88 20 q4 -8 0 -14 M104 22 q4 -8 0 -14" fill="none" stroke="${c1}" stroke-width="3" stroke-linecap="round" opacity=".35"/>`; },
      ice: () => { const [top, bot, cream] = v || ['#7a4a2b', '#f2e6d6', 0];      // 투명 컵 · 층이 보이는 음료 · 얼음 · 빨대
        return `<defs>${grad(top, bot)}</defs>${shadow}<rect x="96" y="8" width="9" height="84" rx="4" transform="rotate(12 100 50)" fill="${PR}"${thin}/>
          <path d="M52 44 H148 L136 176 Q135 182 128 182 H72 Q65 182 64 176 Z" fill="#eef4f7" opacity=".9"${st}/>
          <path d="M58 ${cream ? 70 : 62} H142 L132 174 Q131 178 126 178 H74 Q69 178 68 174 Z" fill="url(#${id}g)"/>
          ${cream ? `<path d="M56 70 Q60 44 82 50 Q96 34 112 48 Q136 40 144 70 Z" fill="#fffaf2"${st}/>` : ''}
          <rect x="70" y="${cream ? 80 : 70}" width="24" height="22" rx="5" fill="#fff" opacity=".55" transform="rotate(-10 82 90)"/><rect x="104" y="${cream ? 90 : 82}" width="22" height="20" rx="5" fill="#fff" opacity=".5" transform="rotate(12 115 92)"/>
          <rect x="84" y="110" width="20" height="18" rx="5" fill="#fff" opacity=".35"/>${hl('M60 52 H72 L66 168 H62 Z')}`; },
      tea: () => { const c = (v && v[0]) || '#d98e1f';                                  // 유리 찻잔 · 티백 줄
        return `${shadow}<path d="M40 176 H160" stroke="#d9cfc2" stroke-width="10" stroke-linecap="round"/><path d="M48 70 H140 V140 Q140 172 108 172 H80 Q48 172 48 140 Z" fill="#f6f1ea" opacity=".85"${st}/>
          <path d="M54 92 H134 V140 Q134 164 106 164 H82 Q54 164 54 140 Z" fill="${c}" opacity=".88"/><path d="M140 88 Q168 88 166 112 Q164 134 140 132" fill="none" stroke="#e6ddd0" stroke-width="9"/>
          <path d="M112 70 V36" stroke="#c9b9a3" stroke-width="2"/><rect x="102" y="20" width="22" height="18" rx="3" fill="${PR}"${thin}/>${hl('M58 76 H70 V150 Q62 146 58 136 Z')}`; },
      smoothie: () => { const [s1, s2, fr] = v || ['#f7a1b7', '#e45c7f', '#e23a5e'];       // 딸기(기본) · 망고 · 블루베리 등 색 변형
        return `<defs>${grad(s1, s2)}</defs>${shadow}<rect x="104" y="6" width="10" height="80" rx="4" transform="rotate(14 108 46)" fill="#fff"${thin}/>
          <path d="M54 50 H146 L134 178 Q133 182 127 182 H73 Q67 182 66 178 Z" fill="url(#${id}g)"${st}/><path d="M54 50 Q74 30 100 44 Q126 30 146 50 Z" fill="#fff3f6"${st}/>
          <circle cx="78" cy="38" r="9" fill="${fr}"${thin}/><path d="M76 30 l3 -7 4 6" fill="#3f9d4c"/>${hl('M60 58 H72 L66 168 H62 Z')}`; },
      
      croissant: () => `${shadow}<path d="M22 132 Q34 70 100 66 Q166 70 178 132 Q160 150 140 132 Q128 150 100 148 Q72 150 60 132 Q40 150 22 132 Z" fill="#e0a252"${st}/>
          <path d="M60 132 Q62 96 80 80 M100 148 Q98 100 100 68 M140 132 Q138 96 120 80" fill="none" stroke="#b86f26" stroke-width="5" stroke-linecap="round"/>${hl('M52 104 Q70 78 96 74 Q76 86 64 108 Z')}`,
      cake: () => `${shadow}<path d="M34 150 L156 116 V164 L34 176 Z" fill="#f7e7c4"${st}/><path d="M34 150 L156 116 L120 96 Z" fill="#fff3da"${st}/>
          <path d="M34 150 L120 96 L156 116 L156 126 L34 160 Z" fill="#6e3b1c"${st}/><path d="M34 176 L156 164 V170 L34 182 Z" fill="#c9a36b"/>${hl('M44 156 L80 146 L80 150 L44 160 Z')}`,
      cookie: () => `${shadow}<circle cx="100" cy="112" r="64" fill="#d9a35e"${st}/><circle cx="100" cy="112" r="64" fill="none" stroke="#b9823e" stroke-width="6" opacity=".45"/>
          ${[[74, 90], [118, 84], [96, 120], [136, 126], [70, 140], [112, 150], [84, 110]].map(([x, y]) => `<path d="M${x} ${y} l10 -3 4 9 -9 6 -7 -4 z" fill="#4a2a17"/>`).join('')}${hl('M56 88 Q70 62 98 56 Q76 72 66 96 Z')}`,
      muffin: () => `${shadow}<path d="M50 112 H150 L138 180 H62 Z" fill="${PR}"${st}/>${[70, 86, 100, 114, 130].map((x) => `<path d="M${x} 116 L${x - 2 + (x - 100) * .12} 178" stroke="#fff" stroke-width="3" opacity=".45"/>`).join('')}
          <path d="M38 116 Q36 52 100 48 Q164 52 162 116 Q100 128 38 116 Z" fill="#e3b26a"${st}/>${[[76, 80], [112, 70], [130, 96], [92, 104], [64, 102], [104, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#4b3a8c"/>`).join('')}${hl('M56 92 Q62 62 96 56 Q74 70 66 98 Z')}`,
      
      burger: () => { const k = v || {};                                                 // 패티 수 · 치즈 · 채소 · 치킨 · 버섯
        const pat = (y, c = '#6a3a1e') => `<rect x="30" y="${y}" width="140" height="22" rx="11" fill="${c}"${st}/>`;
        let y = 98, mid = '';
        if (k.veg !== false) { mid += `<path d="M28 ${y} Q40 ${y + 12} 52 ${y} Q64 ${y + 12} 76 ${y} Q88 ${y + 12} 100 ${y} Q112 ${y + 12} 124 ${y} Q136 ${y + 12} 148 ${y} Q160 ${y + 12} 172 ${y} V${y + 8} H28 Z" fill="#7cc24a"${st}/><rect x="36" y="${y + 8}" width="128" height="8" rx="3" fill="#e5483a"${thin}/>`; y += 16; }
        if (k.cheese !== false) { mid += `<path d="M34 ${y} H166 L150 ${y + 8} L138 ${y + 18} L126 ${y + 8} H34 Z" fill="#ffc533"${st}/>`; y += 8; }
        mid += pat(y, k.chicken ? '#d78a2e' : '#6a3a1e'); y += 22;
        if (k.mush) { mid += [56, 86, 116, 144].map((x) => `<path d="M${x - 12} ${y - 22} q12 -12 24 0 z" fill="#c9a17a"${thin}/>`).join(''); }
        if (k.double) { mid += `<path d="M34 ${y} H166 L150 ${y + 7} L136 ${y + 15} L122 ${y + 7} H34 Z" fill="#ffc533"${st}/>` + pat(y + 6); y += 28; }
        return `${shadow}<path d="M30 ${y + 2} H170 Q172 ${y + 30} 140 ${y + 34} H60 Q28 ${y + 30} 30 ${y + 2} Z" fill="#e1a04f"${st}/>${mid}
          <path d="M26 100 Q26 30 100 30 Q174 30 174 100 Z" fill="#e8a24c"${st}/>${[[70, 56], [96, 46], [124, 54], [84, 74], [112, 72], [142, 76], [58, 80]].map(([x, yy]) => `<ellipse cx="${x}" cy="${yy}" rx="4.5" ry="2.6" fill="#fff4dc" transform="rotate(-20 ${x} ${yy})"/>`).join('')}${hl('M44 78 Q50 44 88 38 Q62 52 56 82 Z')}`; },
      fries: () => `${shadow}${[[62, 40], [76, 28], [90, 36], [104, 22], [118, 32], [132, 38], [84, 46], [112, 44]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="96" rx="4" fill="#ffd04a"${thin}/>`).join('')}
          <path d="M44 92 H156 L142 180 H58 Z" fill="${PR}"${st}/><path d="M44 92 Q100 120 156 92" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><text x="100" y="152" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="sans-serif">FY</text>`,
      rings: () => `${shadow}${[[66, 140, -8], [118, 146, 10], [92, 104, -4], [136, 100, 14], [64, 92, -12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="24" fill="none" stroke="#d9963c" stroke-width="16" transform="rotate(${r} ${x} ${y})"/>${bold ? `<ellipse cx="${x}" cy="${y}" rx="42" ry="32" fill="none" stroke="${OUT}" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>` : ''}`).join('')}`,
      nuggets: () => `${shadow}<path d="M34 120 H166 L154 180 H46 Z" fill="${PR}"${st}/>${[[62, 104], [96, 94], [132, 106], [80, 124], [118, 124], [100, 110]].map(([x, y], i) => `<path d="M${x - 22} ${y} q4 -20 24 -18 q22 2 20 20 q-2 18 -22 18 q-24 0 -22 -20 z" fill="${i % 2 ? '#d98d36' : '#e7a04a'}"${st}/>`).join('')}`,
      salad: () => `${shadow}<path d="M40 96 H160 L148 176 Q146 182 138 182 H62 Q54 182 52 176 Z" fill="#f6f2e8" opacity=".95"${st}/>
          ${Array.from({ length: 22 }, (_, i) => `<circle cx="${60 + (i * 37) % 82}" cy="${108 + ((i * 23) % 60)}" r="7" fill="${i % 4 ? '#ffd23f' : '#7cc24a'}"/>`).join('')}<path d="M38 96 H162" stroke="${PR}" stroke-width="8" stroke-linecap="round"/>`,
      soda: () => { const c = (v && v[0]) || '#3b1d12';
        return `${shadow}<rect x="104" y="4" width="9" height="56" rx="4" transform="rotate(10 108 30)" fill="#fff"${thin}/><rect x="52" y="40" width="96" height="16" rx="7" fill="#f2f2f2"${st}/>
          <path d="M56 56 H144 L132 180 Q131 184 125 184 H75 Q69 184 68 180 Z" fill="#fff"${st}/><path d="M62 92 H138 L132 150 H68 Z" fill="${PR}"/><circle cx="100" cy="121" r="18" fill="${c}" stroke="#fff" stroke-width="4"/>${hl('M62 62 H74 L70 172 H66 Z')}`; },
      cone: () => `${shadow}<path d="M70 104 L100 184 L130 104 Z" fill="#d9a35e"${st}/><path d="M78 118 L118 140 M84 134 L114 120 M88 152 L110 142" stroke="#b07a3c" stroke-width="3"/>
          <path d="M62 106 Q56 80 80 76 Q72 52 100 48 Q98 24 112 18 Q120 40 122 52 Q144 60 134 80 Q148 90 138 106 Z" fill="#fffaf0"${st}/>${hl('M74 92 Q76 70 96 62 Q84 76 82 96 Z')}`,
      sundae: () => `${shadow}<path d="M46 104 H154 L142 178 Q140 184 132 184 H68 Q60 184 58 178 Z" fill="#fff"${st}/><path d="M52 104 Q50 72 78 70 Q76 44 104 44 Q132 46 128 70 Q154 74 150 104 Z" fill="#fffaf0"${st}/>
          <path d="M62 82 Q76 98 90 80 Q104 100 118 80 Q130 96 142 84" fill="none" stroke="#5a2f17" stroke-width="9" stroke-linecap="round"/><path d="M46 104 H154" stroke="${PR}" stroke-width="9"/>`,
      pie: () => `${shadow}<rect x="34" y="86" width="132" height="72" rx="22" fill="#e2a457"${st}/><path d="M64 106 L80 134 M96 104 L108 134 M128 106 L138 132" stroke="#a7652a" stroke-width="7" stroke-linecap="round"/>${hl('M46 100 Q58 90 84 92 Q60 98 52 118 Z')}`,
      
      water: () => `${shadow}<rect x="84" y="10" width="32" height="16" rx="4" fill="${PR}"${thin}/><path d="M80 26 H120 Q124 44 140 56 V172 Q140 184 128 184 H72 Q60 184 60 172 V56 Q76 44 80 26 Z" fill="#cfe9f7"${st}/>
          <rect x="60" y="92" width="80" height="44" fill="#fff"${thin}/><path d="M76 116 q24 -16 48 0" fill="none" stroke="${PR}" stroke-width="5"/><text x="100" y="130" text-anchor="middle" font-size="13" font-weight="800" fill="${PR}" font-family="sans-serif">2L</text>${hl('M66 60 H76 V168 H66 Z')}`,
      carton: () => { const c = (v && v[0]) || '#ffd43b';
        return `${shadow}<path d="M64 60 L80 30 H120 L136 60 Z" fill="${c}"${st}/><rect x="64" y="60" width="72" height="120" rx="3" fill="${c}"${st}/><rect x="78" y="22" width="44" height="10" fill="#fff"${thin}/>
          <path d="M80 112 Q96 88 122 98 Q112 128 82 132 Z" fill="#fff4b0"/><path d="M84 112 Q98 96 118 102" stroke="#8a6a00" stroke-width="2" fill="none"/>${hl('M68 66 H78 V172 H68 Z')}`; },
      noodle: () => `${shadow}<path d="M44 58 H156 L140 180 H60 Z" fill="#fff"${st}/><path d="M48 88 H152 L146 136 H54 Z" fill="${PR}"/><ellipse cx="100" cy="112" rx="26" ry="16" fill="#fff"/><path d="M84 112 q8 -8 16 0 q8 8 16 0" stroke="#e8590c" stroke-width="4" fill="none"/>
          <rect x="38" y="46" width="124" height="16" rx="4" fill="#f1f3f5"${st}/>${hl('M52 66 H62 L70 172 H64 Z')}`,
      kimbap: () => `${shadow}<path d="M100 36 L176 168 H24 Z" fill="#fff" opacity=".96"${st}/><path d="M100 54 L162 160 H38 Z" fill="#f8f9fa"/><path d="M62 160 L82 126 H118 L138 160 Z" fill="#1f2a24"/>
          <rect x="68" y="84" width="64" height="22" rx="4" fill="${PR}"/><text x="100" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">참치마요</text>`,
      sandwich: () => `${shadow}<path d="M30 170 L100 50 L120 170 Z" fill="#f4d9a6"${st}/><path d="M38 160 L100 60 L104 92 L52 160 Z" fill="#fffdf6"/><path d="M50 150 L98 74" stroke="#f2c94c" stroke-width="7"/><path d="M58 150 L100 84" stroke="#e8a3a3" stroke-width="6"/>
          <path d="M100 50 L170 170 H120 Z" fill="#e9c88c"${st}/><rect x="112" y="120" width="54" height="20" rx="4" fill="${PR}"/>`,
      chips: () => { const c = (v && v[0]) || '#f08c00';
        return `${shadow}<path d="M46 30 H154 L146 44 Q160 110 146 168 L154 182 H46 L54 168 Q40 110 54 44 Z" fill="${c}"${st}/><path d="M46 30 H154 L146 44 H54 Z M46 182 H154 L146 168 H54 Z" fill="#000" opacity=".15"/>
          <ellipse cx="100" cy="112" rx="30" ry="22" fill="#ffd84d" transform="rotate(-16 100 112)"/><ellipse cx="114" cy="122" rx="22" ry="16" fill="#ffe680" transform="rotate(12 114 122)"/>${hl('M60 52 Q56 110 62 160 H70 Q64 110 68 52 Z')}`; },
      icecup: () => `${shadow}<path d="M54 40 H146 L134 180 Q133 184 127 184 H73 Q67 184 66 180 Z" fill="#e7f5ff" opacity=".9"${st}/>${[[66, 60], [100, 54], [118, 78], [78, 92], [104, 112], [72, 132], [112, 146]].map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="24" rx="5" fill="#fff" stroke="#bde0f5" stroke-width="2"/>`).join('')}
          <path d="M54 40 H146" stroke="${PR}" stroke-width="7"/><text x="100" y="172" text-anchor="middle" font-size="12" font-weight="800" fill="${PR}" font-family="sans-serif">ICE</text>`,
      choco: () => `${shadow}<g transform="rotate(-18 100 110)"><rect x="24" y="78" width="152" height="60" rx="6" fill="${PR}"${st}/><rect x="122" y="78" width="54" height="60" fill="#5a2f17"${thin}/>
          ${[0, 1].map((r) => [0, 1].map((c) => `<rect x="${128 + c * 24}" y="${84 + r * 26}" width="20" height="22" rx="3" fill="#6e3b1c"/>`).join('')).join('')}<path d="M122 78 L130 86 L122 94 L130 102 L122 110 L130 118 L122 126 L130 134 L122 138" fill="none" stroke="#fff" stroke-width="2"/></g>`,
      beer: () => `${shadow}<path d="M66 34 H134 L140 46 V172 L134 182 H66 L60 172 V46 Z" fill="#d9b44a"${st}/><rect x="60" y="74" width="80" height="70" fill="#1f2d3d"/><text x="100" y="106" text-anchor="middle" font-size="16" font-weight="900" fill="#f6d365" font-family="sans-serif">LAGER</text>
          <text x="100" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="sans-serif">500ml</text><ellipse cx="100" cy="34" rx="34" ry="6" fill="#c9c9c9"${thin}/>${hl('M66 50 H76 V168 H66 Z')}`,
      wipes: () => `${shadow}<rect x="26" y="74" width="148" height="92" rx="22" fill="#d0ebff"${st}/><rect x="70" y="80" width="60" height="30" rx="12" fill="${PR}"${thin}/><path d="M30 140 Q100 120 170 140" stroke="#fff" stroke-width="6" fill="none"/>
          <text x="100" y="156" text-anchor="middle" font-size="13" font-weight="800" fill="#1864ab" font-family="sans-serif">70매</text>`,
      banana: () => `${shadow}${[[-8, 0], [6, 10], [20, 22]].map(([r, d]) => `<path d="M40 ${80 + d} Q90 ${160 + d} 166 ${100 + d} Q170 ${112 + d} 162 ${118 + d} Q92 ${176 + d} 36 ${96 + d} Z" fill="#ffd43b"${st} transform="rotate(${r} 100 120)"/>`).join('')}<rect x="32" y="74" width="16" height="22" rx="4" fill="#6b8e23"/>`,
      apple: () => `${shadow}${[[74, 122], [128, 128]].map(([x, y]) => `<path d="M${x} ${y - 36} Q${x - 46} ${y - 52} ${x - 44} ${y} Q${x - 40} ${y + 50} ${x} ${y + 42} Q${x + 40} ${y + 50} ${x + 44} ${y} Q${x + 46} ${y - 52} ${x} ${y - 36} Z" fill="#e03131"${st}/><path d="M${x} ${y - 36} q4 -16 14 -20" stroke="#5c3b1e" stroke-width="4" fill="none"/><path d="M${x + 6} ${y - 48} q16 -10 24 2 q-14 8 -24 -2 z" fill="#5fa83a"/>${hl(`M${x - 30} ${y - 14} Q${x - 26} ${y - 34} ${x - 8} ${y - 34} Q${x - 22} ${y - 22} ${x - 22} ${y} Z`)}`).join('')}`,
      bread: () => `${shadow}<path d="M26 136 Q30 86 100 80 Q170 86 174 136 Q170 166 100 168 Q30 166 26 136 Z" fill="#e8b06a"${st}/><path d="M40 132 Q100 112 160 132" stroke="#c8873e" stroke-width="5" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${54 + i * 8}" y="${98 + (i % 3) * 6}" width="4" height="4" fill="#fff"/>`).join('')}${hl('M44 116 Q56 94 90 90 Q64 100 54 122 Z')}`,
      paper: () => `${shadow}<path d="M58 44 H142 L132 180 Q131 184 125 184 H75 Q69 184 68 180 Z" fill="#fff"${st}/><path d="M62 96 H138 L134 136 H66 Z" fill="${PR}"/><rect x="52" y="34" width="96" height="14" rx="6" fill="#f1f3f5"${st}/>`,
      bag: () => `${shadow}<path d="M40 70 H160 L170 182 H30 Z" fill="#f8f9fa"${st}/><path d="M74 70 Q74 34 100 34 Q126 34 126 70" fill="none" stroke="#adb5bd" stroke-width="7"/><rect x="74" y="108" width="52" height="40" rx="8" fill="${PR}"/>`,
    };
    const f = art[name] || art.bag;
    return `<svg viewBox="0 0 200 200" class="art" aria-hidden="true" focusable="false">${f()}</svg>`;
  }
  
  function studio(name, v) {
    const id = `st${++uid}`, PR = 'var(--pr, #256ef4)', ONPR = 'var(--on-pr, #fff)';
    const lin = (n, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    const rad = (n, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}${n}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
    const U = (n) => `url(#${id}${n})`;
    const ground = (rx = 54) => `<ellipse cx="100" cy="188" rx="${rx}" ry="8" fill="${U('gs')}"/><ellipse cx="100" cy="186" rx="${rx * 0.62}" ry="3.2" fill="#000" opacity=".18"/>`;
    const gdefs = rad('gs', [[0, '#000', 0.22], [1, '#000', 0]]);
    const blur = `<filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>`;
    const cupMark = (cx, cy, r, bg, fg) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><path d="M${cx - r * 0.42} ${cy - r * 0.42} H${cx + r * 0.42} L${cx + r * 0.32} ${cy + r * 0.5} H${cx - r * 0.32} Z" fill="${fg}"/><path d="M${cx - r * 0.52} ${cy - r * 0.5} H${cx + r * 0.52}" stroke="${fg}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
    const half = (y) => 46 - (y - 40) * (13 / 144);
    const BODY = 'M54 40 L67 184 A33 5 0 0 0 133 184 L146 40 Z';
    const cyl = lin('cy', [[0, '#000', 0.26], [0.2, '#000', 0], [0.62, '#000', 0], [1, '#000', 0.34]], 1, 0);
    const wallHi = lin('wh', [[0, '#fff', 0], [0.1, '#fff', 0.55], [0.2, '#fff', 0.05], [0.84, '#fff', 0.0], [0.9, '#fff', 0.38], [0.96, '#fff', 0]], 1, 0);
    const drops = [[62, 70], [70, 96], [64, 128], [76, 150], [134, 82], [128, 112], [138, 140], [122, 162], [84, 172], [116, 58], [90, 132], [110, 98]];
    function iceCup({ top, bot, cream = 0, speck = 0, dome = 0, fruit = '', ice = 1 }) {
      const ly = cream ? 76 : dome ? 66 : 60, lh = half(ly);
      const cubes = ice ? [[78, ly + 4, -14, 24], [104, ly + 10, 10, 22], [90, ly + 30, 4, 20], [118, ly + 32, -8, 18]] : [];
      const sp = speck ? Array.from({ length: 26 }, (_, i) => `<circle cx="${66 + (i * 37) % 70}" cy="${ly + 14 + (i * 23) % 100}" r="${1 + (i % 3) * 0.6}" fill="${speck}" opacity=".55"/>`).join('') : '';
      const defs = `${gdefs}${lin('lq', [[0, top], [1, bot]])}${cyl}${wallHi}${rad('cr', [[0, '#ffffff'], [0.7, '#fbf4ea'], [1, '#e9dccb']], 0.4, 0.3, 0.7)}<clipPath id="${id}cp"><path d="${BODY}"/></clipPath>`;
      const straw = (inside) => `<path d="M${inside ? '113 150 L119 40' : '119 40 L124 ' + (dome ? -2 : 6)}" stroke="${PR}" stroke-width="${dome ? 11 : 8}" stroke-linecap="round" ${inside ? 'opacity=".5"' : ''}/>${inside ? '' : `<path d="M117 40 L122 ${dome ? 0 : 8}" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`}`;
      const creamTop = cream ? `<path d="M${100 - lh - 1} ${ly} Q${100 - lh + 4} ${ly - 24} 100 ${ly - 27} Q${100 + lh - 4} ${ly - 24} ${100 + lh + 1} ${ly} Z" fill="${U('cr')}"/><path d="M${100 - lh + 10} ${ly - 8} Q100 ${ly - 20} ${100 + lh - 12} ${ly - 10}" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>` : '';
      const domeLid = dome ? `<path d="M52 40 Q54 2 100 0 Q146 2 148 40 Z" fill="#fff" opacity=".16" stroke="#fff" stroke-opacity=".75" stroke-width="1.4"/>
        <path d="M60 40 Q62 18 92 12 Q78 22 72 40 Z" fill="#fff" opacity=".35"/>
        <path d="M62 40 Q64 20 84 16 Q96 8 112 14 Q134 16 138 40 Z" fill="${U('cr')}"/><path d="M74 30 Q90 20 108 24 Q122 26 130 34" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>
        ${fruit === 'straw' ? `<path d="M80 22 Q72 8 84 4 Q92 2 94 12 Q96 22 86 28 Z" fill="#e8344e"/><path d="M84 4 l-2 -5 5 3 4 -3 -1 5" fill="#3c9a48"/>${[[82, 12], [87, 16], [84, 21], [89, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#ffe08a"/>`).join('')}` : ''}
        ${fruit === 'mango' ? [[82, 14, -10], [96, 8, 8], [108, 16, -4]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="11" height="11" rx="2.5" fill="#ffb21e" transform="rotate(${r} ${x + 5} ${y + 5})"/><rect x="${x + 2}" y="${y + 2}" width="4" height="3" rx="1" fill="#fff" opacity=".45" transform="rotate(${r} ${x + 5} ${y + 5})"/>`).join('') : ''}
        ${fruit === 'blue' ? [[84, 16], [94, 10], [104, 15], [112, 22], [90, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#4b3f9e"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.4" fill="#fff" opacity=".55"/>`).join('') : ''}` : '';
      return `<defs>${defs}</defs>${ground()}
        <g clip-path="url(#${id}cp)"><rect x="40" y="30" width="120" height="${ly - 30}" fill="#fff" opacity=".14"/>
          <rect x="40" y="${ly}" width="120" height="${200 - ly}" fill="${U('lq')}"/>${sp}
          <ellipse cx="100" cy="${ly}" rx="${lh}" ry="6" fill="${top}"/><ellipse cx="100" cy="${ly}" rx="${lh}" ry="6" fill="#fff" opacity=".18"/>
          ${straw(true)}
          ${cubes.map(([x, y, r, s]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.22}" fill="#fff" opacity=".3" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/><path d="M${x - s / 2 + 3} ${y - s / 2 + 5} L${x - s / 2 + 3} ${y - s / 2 + 3} L${x + s / 2 - 6} ${y - s / 2 + 3}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9" stroke-linecap="round"/></g>`).join('')}
          <rect x="40" y="30" width="120" height="170" fill="${U('cy')}"/><rect x="40" y="30" width="120" height="170" fill="${U('wh')}"/>
          ${drops.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${1.6 + (i % 3) * 0.5}" ry="${2 + (i % 3) * 0.6}" fill="#fff" opacity=".55"/><ellipse cx="${x + 0.4}" cy="${y + 1.2}" rx="${1 + (i % 3) * 0.3}" ry=".7" fill="#000" opacity=".12"/>`).join('')}
        </g>
        ${creamTop}
        <path d="${BODY}" fill="none" stroke="#8a96a3" stroke-opacity=".38" stroke-width="1.3"/>
        ${cupMark(100, 132, 10, 'rgba(255,255,255,.88)', PR)}
        ${dome ? domeLid : `<ellipse cx="100" cy="40" rx="49" ry="9" fill="#f7f9fb" opacity=".6" stroke="#8a96a3" stroke-opacity=".35"/><ellipse cx="100" cy="37" rx="41" ry="6" fill="#fff" opacity=".55"/>`}
        ${straw(false)}`;
    }
    function hotCup() {
      const [, , band] = v || ['#6b3f22', '#4a2a16', '#c9a27a'];
      const defs = `${gdefs}${blur}${lin('pp', [[0, '#d8cfc1'], [0.22, '#f6f1e9'], [0.42, '#fffdf9'], [0.78, '#ece4d7'], [1, '#cfc4b4']], 1, 0)}
        ${lin('sl', [[0, '#9c7146'], [0.3, band], [0.5, '#e0bc8c'], [0.8, band], [1, '#8c6239']], 1, 0)}${lin('ld', [[0, '#cfcac3'], [0.35, '#f7f5f2'], [0.7, '#e8e4de'], [1, '#c4beb6']], 1, 0)}`;
      const hw = (y) => 44 - (y - 52) * (12 / 130);
      return `<defs>${defs}</defs>${ground(50)}
        <path d="M${100 - hw(52)} 52 L68 182 A32 5 0 0 0 132 182 L${100 + hw(52)} 52 Z" fill="${U('pp')}"/>
        <path d="M${100 - hw(96)} 96 L${100 - hw(148)} 148 A${hw(148)} 5 0 0 0 ${100 + hw(148)} 148 L${100 + hw(96)} 96 A${hw(96)} 5 0 0 1 ${100 - hw(96)} 96 Z" fill="${U('sl')}"/>
        ${[104, 112, 120, 128, 136, 142].map((y) => `<path d="M${100 - hw(y) + 1} ${y} A${hw(y)} 5 0 0 0 ${100 + hw(y) - 1} ${y}" stroke="#000" stroke-opacity=".07" stroke-width="1.4" fill="none"/>`).join('')}
        ${cupMark(100, 122, 13, PR, ONPR)}
        <path d="M54 52 L58 46 Q100 38 142 46 L146 52 A46 8 0 0 1 54 52 Z" fill="${U('ld')}"/><ellipse cx="100" cy="46" rx="42" ry="6.5" fill="#f9f8f6"/>
        <path d="M62 44 Q66 34 100 32 Q134 34 138 44 Q100 50 62 44 Z" fill="${U('ld')}"/><ellipse cx="116" cy="38" rx="7" ry="2.2" fill="#4a3f36" opacity=".75"/>
        <path d="M70 40 Q84 34 100 34" stroke="#fff" stroke-width="2" opacity=".8" fill="none" stroke-linecap="round"/>
        <g filter="url(#${id}bl)" opacity=".5"><path d="M92 26 q-8 -10 2 -18 q8 -6 0 -14" stroke="#9a8c80" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M110 24 q8 -9 -1 -17 q-7 -6 1 -12" stroke="#9a8c80" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
    }
    function teaMug() {
      const c = (v && v[0]) || '#e2a63a', citrus = /f2b53a/i.test(c);
      const defs = `${gdefs}${blur}${lin('tg', [[0, c, 0.75], [1, c, 0.98]])}${lin('gl', [[0, '#fff', 0.5], [0.15, '#fff', 0.08], [0.8, '#fff', 0.04], [0.92, '#fff', 0.4], [1, '#fff', 0.1]], 1, 0)}`;
      return `<defs>${defs}</defs>${ground(58)}
        <ellipse cx="96" cy="178" rx="62" ry="10" fill="#f3efe9" stroke="#d6cfc4" stroke-width="1.2"/><ellipse cx="96" cy="176" rx="40" ry="5" fill="#e6dfd4"/>
        <path d="M140 92 Q170 92 168 118 Q166 142 140 140" fill="none" stroke="#e9eef2" stroke-width="9" opacity=".9"/><path d="M140 92 Q170 92 168 118 Q166 142 140 140" fill="none" stroke="#9aa6b2" stroke-opacity=".35" stroke-width="1.2"/>
        <path d="M50 70 H142 V138 Q142 172 110 172 H82 Q50 172 50 138 Z" fill="#fff" opacity=".22" stroke="#8a96a3" stroke-opacity=".4" stroke-width="1.3"/>
        <path d="M55 90 H137 V138 Q137 166 108 166 H84 Q55 166 55 138 Z" fill="${U('tg')}"/><ellipse cx="96" cy="90" rx="41" ry="5" fill="#fff" opacity=".22"/>
        ${citrus ? [[80, 92, 9], [108, 96, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe066" stroke="#f4b400" stroke-width="2"/>${[0, 60, 120].map((a) => `<path d="M${x - r * 0.75 * Math.cos(a * Math.PI / 180)} ${y - r * 0.75 * Math.sin(a * Math.PI / 180)} L${x + r * 0.75 * Math.cos(a * Math.PI / 180)} ${y + r * 0.75 * Math.sin(a * Math.PI / 180)}" stroke="#f9c74f" stroke-width="1.2"/>`).join('')}`).join('') : `<path d="M112 70 V40" stroke="#bfae96" stroke-width="1.6"/><rect x="103" y="24" width="20" height="17" rx="3" fill="${PR}"/><path d="M106 30 h14" stroke="${ONPR}" stroke-width="1.6" opacity=".7"/>`}
        <path d="M50 70 H142 V138 Q142 172 110 172 H82 Q50 172 50 138 Z" fill="${U('gl')}"/>
        <g filter="url(#${id}bl)" opacity=".42"><path d="M84 62 q-8 -10 2 -18 q8 -6 0 -14" stroke="#9a8c80" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M104 60 q8 -9 -1 -17" stroke="#9a8c80" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
    }
    const D = {
      ice: () => { const [top, bot, cream] = v || ['#6b4226', '#3d2414', 0]; return iceCup({ top, bot, cream }); },
      hot: hotCup,
      tea: teaMug,
      smoothie: () => { const [s1, s2, fr] = v || ['#f7a1b7', '#e45c7f', '#e23a5e']; return iceCup({ top: s1, bot: s2, speck: fr === '#e23a5e' ? '#b8142f' : fr, dome: 1, ice: 0, fruit: fr === '#ffb000' ? 'mango' : fr === '#4c2fa8' ? 'blue' : 'straw' }); },
      croissant: () => `<defs>${gdefs}${rad('cs', [[0, '#f7c977'], [0.6, '#e09a45'], [1, '#b8692a']], 0.45, 0.35, 0.7)}</defs>${ground(70)}
        <path d="M24 140 Q30 84 100 76 Q170 84 176 140 Q160 160 138 142 Q124 162 100 160 Q76 162 62 142 Q40 160 24 140 Z" fill="${U('cs')}"/>
        ${[[62, 142, 70, 96], [100, 160, 100, 80], [138, 142, 130, 96]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 - 6} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="#9c5420" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"/>`).join('')}
        <path d="M44 120 Q60 92 96 86 Q70 100 56 126 Z" fill="#fff" opacity=".35"/><path d="M110 88 Q140 92 156 112" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/>
        ${[[70, 112], [92, 104], [120, 108], [146, 124], [58, 130]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="1.4" fill="#fff4d6" opacity=".55"/>`).join('')}`,
      cake: () => `<defs>${gdefs}${lin('ct', [[0, '#fff6dc'], [1, '#f6e2b2']])}${lin('cside', [[0, '#f9e4b4'], [1, '#eccb86']], 1, 0)}</defs>${ground(70)}
        <path d="M30 150 L162 112 V160 L30 178 Z" fill="${U('cside')}"/><path d="M30 170 L162 152 V160 L30 178 Z" fill="#b8793e"/><path d="M30 178 L162 160 V164 L30 182 Z" fill="#8f5a2a"/>
        <path d="M30 150 L162 112 L124 92 Q74 112 30 150 Z" fill="${U('ct')}"/>
        <path d="M120 96 Q132 104 140 104 Q150 108 152 116 Q144 120 134 118 Q126 122 118 112 Z" fill="#c2203a" opacity=".85"/><circle cx="132" cy="106" r="4.5" fill="#e6334f"/><circle cx="130.5" cy="104.5" r="1.3" fill="#fff" opacity=".6"/>
        <path d="M44 146 L120 100" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`,
      cookie: () => `<defs>${gdefs}${rad('ck', [[0, '#eab775'], [0.75, '#cf9150'], [1, '#a9692f']], 0.42, 0.38, 0.62)}</defs>${ground(66)}
        <path d="M100 52 Q140 50 158 82 Q172 116 152 146 Q130 174 96 172 Q58 172 42 140 Q30 108 46 80 Q64 52 100 52 Z" fill="${U('ck')}"/>
        <path d="M70 92 q14 6 26 0 M110 128 q12 -8 24 -2 M64 132 q8 8 20 6" stroke="#9c6128" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>
        ${[[78, 80, 10], [122, 78, 9], [98, 112, 11], [140, 118, 9], [72, 138, 10], [114, 150, 9], [86, 104, 7], [128, 98, 6]].map(([x, y, s]) => `<path d="M${x} ${y} l${s} -3 ${s * 0.4} ${s * 0.9} -${s * 0.9} ${s * 0.6} -${s * 0.7} -${s * 0.4} z" fill="#3a1f10"/><path d="M${x + 1} ${y} l${s * 0.6} -2" stroke="#8a5a3a" stroke-width="1.2" stroke-linecap="round"/>`).join('')}
        <path d="M58 90 Q70 64 100 60 Q76 74 66 98 Z" fill="#fff" opacity=".25"/>`,
      muffin: () => `<defs>${gdefs}${rad('mf', [[0, '#f3c785'], [0.7, '#d99a4c'], [1, '#b5722e']], 0.42, 0.32, 0.7)}${lin('lnr', [[0, '#000', 0.22], [0.25, '#fff', 0.18], [0.6, '#000', 0], [1, '#000', 0.3]], 1, 0)}</defs>${ground(56)}
        <path d="M50 112 H150 L138 182 H62 Z" fill="${PR}"/><path d="M50 112 H150 L138 182 H62 Z" fill="${U('lnr')}"/>
        ${[62, 74, 86, 100, 114, 126, 138].map((x) => `<path d="M${x} 114 L${100 + (x - 100) * 0.76} 180" stroke="#fff" stroke-width="2.2" opacity=".28"/>`).join('')}
        <path d="M36 118 Q34 50 100 46 Q166 50 164 118 Q100 132 36 118 Z" fill="${U('mf')}"/>
        ${[[74, 80], [110, 70], [132, 96], [92, 104], [62, 104], [104, 90], [146, 112], [80, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#3f3a8c"/><circle cx="${x - 2.2}" cy="${y - 2.4}" r="2" fill="#fff" opacity=".5"/>`).join('')}
        <path d="M54 92 Q60 62 96 54 Q72 70 64 98 Z" fill="#fff" opacity=".3"/>`,
      bag: () => `<defs>${gdefs}${lin('bg', [[0, '#b98d5c'], [0.25, '#d6ad7a'], [0.55, '#e2bd8c'], [1, '#a77a4a']], 1, 0)}</defs>${ground(58)}
        <path d="M46 64 H154 L162 182 H38 Z" fill="${U('bg')}"/><path d="M46 64 L56 48 H144 L154 64 Z" fill="#c99d6a"/><path d="M56 48 H144 L140 58 H60 Z" fill="#a87b4c" opacity=".6"/>
        <path d="M80 64 Q80 36 100 36 Q120 36 120 64" fill="none" stroke="#8c6239" stroke-width="5"/>${cupMark(100, 124, 22, PR, ONPR)}
        <path d="M52 70 L46 176" stroke="#fff" stroke-width="3" opacity=".25"/>`,
    };
    if (!D[name]) return '';
    return ['ice', 'smoothie', 'hot'].includes(name) ? `<g transform="translate(9 15) scale(.91)">${D[name]()}</g>` : D[name]();   // 컵 음료: 빨대 · 뚜껑 · 김이 화면 위로 잘리지 않게 같은 비율로 조금 줄인다
  }
  function logo(kind) {
    if (kind === 'cafe') return '<svg viewBox="0 0 48 48" class="lg" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="12" fill="var(--pr)"/><path d="M14 15 H34 L31.5 37 Q31.2 39 29 39 H19 Q16.8 39 16.5 37 Z" fill="var(--on-pr, #fff)"/><path d="M12 13 H36" stroke="var(--on-pr, #fff)" stroke-width="3" stroke-linecap="round"/><path d="M16 22 H32" stroke="var(--pr)" stroke-width="3"/><path d="M27 6 L25 13" stroke="var(--on-pr, #fff)" stroke-width="2.6" stroke-linecap="round"/></svg>';
    if (kind === 'food') return '<svg viewBox="0 0 48 48" class="lg" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#1d1a17"/><path d="M24 7 C28 16 36 18 35 29 C34 38 28 42 24 42 C18 42 12 37 13 29 C14 22 19 21 20 14 C23 18 23 22 24 24 C26 20 25 13 24 7 Z" fill="var(--pr)"/><path d="M24 26 C27 30 29 33 28 36 C27 39 21 39 20 36 C19 33 22 31 24 26 Z" fill="#ffd43b"/></svg>';
    return '<svg viewBox="0 0 48 48" class="lg" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="14" fill="var(--pr)"/><path d="M24 13 V35 M13 24 H35" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';
  }
  window.SHOPART = { draw, logo };
})();
