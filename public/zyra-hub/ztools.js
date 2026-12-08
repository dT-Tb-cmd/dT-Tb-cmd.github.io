/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Zyra Hub
   File:         duo\zyra-hub\ztools.js
   Made by:      Shadow (Claude), for TJ / WardTaxEvasion
   Last edited:  2026-12-07 (Draft check in the Yi Hub layout: VS board, graded rows, call card) |  2026-12-07 by Shadow (v1)
   What it does: The three Yi Hub tools, rebuilt for a Zyra support:
                 #draft       Draft check - pick their support, their ADC, their
                              jungler and your ADC; see how Zyra (and mage supports)
                              do into each and get the call for the game.
                 #build-lab   Build Lab - what elite / Plat II / Bronze Zyras build
                              (runes, summoners, first item, two-item paths, boots)
                              with games and win rate, and his own builds.
                 #item-impact Item impact - Win Probability Added per item for
                              Zyra, mage supports and all supports, plus his items.
                 Data: tools.js (window.ZT) from duo\zyra_tools.py. Never invents a
                 number: anything without games says so.
   ============================================================================= */
(function () {
  const Z = window.ZT; if (!Z) return;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const DD = 'https://ddragon.leagueoflegends.com/cdn/16.23.1/img/', CK = { 'Wukong': 'MonkeyKing', 'Nunu & Willump': 'Nunu', 'Renata Glasc': 'Renata', "Kai'Sa": 'Kaisa', "Cho'Gath": 'Chogath', "Kha'Zix": 'Khazix', 'LeBlanc': 'Leblanc', "Vel'Koz": 'Velkoz', "Bel'Veth": 'Belveth', "Kog'Maw": 'KogMaw', "Rek'Sai": 'RekSai', "K'Sante": 'KSante' }, CI = n => `${DD}champion/${CK[n] || String(n).replace(/[^A-Za-z]/g, '')}.png`, II = id => `${DD}item/${id}.png`, RI = p => `https://ddragon.leagueoflegends.com/cdn/img/${p}`;
  const img = (src, cls = '') => `<img class="${cls}" src="${src}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
  const pm = v => v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString();
  const G = '#b8f29a', T = '#5fd6c8', R = '#ff6b70', N = '#93a79a';
  const tone = (w, base) => w == null ? N : w >= base + 5 ? G : w >= base - 3 ? T : R;
  const css = `
  .zt h1{margin:0 0 4px}.zt .sub{color:#93a79a;font-size:14px;margin:0 0 16px;max-width:900px}
  .zt .card{background:#10151c;border:1px solid #23342a;border-radius:16px;padding:16px 18px;margin:0 0 14px;position:relative}
  .zt .card h3{margin:0 0 10px;font-size:17px}.zt .card h3 small{display:block;font-weight:400;font-size:12.5px;color:#8d97a6;margin-top:2px}
  .zt .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}.zt .grid.b2{grid-template-columns:repeat(auto-fit,minmax(340px,1fr))}
  .zt .row.rpr{display:block}.zt .row.rpr .rp{margin-bottom:6px}.zt .row.rpr .nm{display:flex;justify-content:space-between;gap:10px;align-items:center}
  .zt .pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px}
  .zt .pick label{display:block;font:700 11.5px/1 system-ui;letter-spacing:.1em;text-transform:uppercase;color:#93a79a;margin-bottom:6px}
  .zt .pick .in{display:flex;align-items:center;gap:8px;background:#0b1015;border:1.5px solid #2b4033;border-radius:12px;padding:6px 10px}
  .zt .pick .in img{width:34px;height:34px;border-radius:8px}.zt .pick input{flex:1;min-width:0;background:none;border:0;color:#e8efe9;font:600 15px system-ui;outline:none}
  .zt .stat{border:2px solid var(--k);border-radius:14px;padding:12px 14px;background:linear-gradient(180deg,color-mix(in srgb,var(--k) 10%,#10151c),#10151c);box-shadow:0 0 16px color-mix(in srgb,var(--k) 20%,transparent)}
  .zt .stat .l{font:700 11.5px system-ui;letter-spacing:.1em;text-transform:uppercase;color:#c9d1dc;display:flex;gap:8px;align-items:center}.zt .stat .l img{width:26px;height:26px;border-radius:6px}
  .zt .stat .v{font:800 34px/1.1 "Barlow Condensed",system-ui;color:var(--k);margin:6px 0 2px;text-shadow:0 0 12px color-mix(in srgb,var(--k) 40%,transparent)}
  .zt .stat .n{font-size:12.5px;color:#93a79a}.zt .stat .n b{color:#e8efe9}
  .zt .call{border:2px solid ${G};border-radius:16px;padding:14px 18px;background:#0f1a12}.zt .call h3{color:${G}}
  .zt .call li{margin:6px 0;line-height:1.45}.zt .call li b{color:${G}}.zt .call .src{font-size:12px;color:#8d97a6;margin-top:8px}
  .zt .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.zt .tabs button{border:1.5px solid #2b4033;background:#0b1015;color:#c9d1dc;border-radius:999px;padding:6px 14px;font:700 13px system-ui;cursor:pointer}
  .zt .tabs button.on{border-color:${G};color:#07110a;background:${G}}
  .zt .row{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #1c2a21}.zt .row:first-of-type{border-top:0}
  .zt .row .ic{display:flex;gap:4px}.zt .row .ic img{width:32px;height:32px;border-radius:7px;border:1px solid #2b4033}
  .zt .row .nm{flex:1;min-width:0;font-size:14px}.zt .row .nm small{display:block;color:#8d97a6;font-size:12px}
  .zt .pill{display:inline-block;min-width:52px;text-align:center;padding:2px 9px;border-radius:999px;border:1.5px solid var(--k);color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);font:800 13px system-ui}
  .zt table{width:100%;border-collapse:collapse;font-size:13.5px}.zt th{text-align:left;color:#8d97a6;font:700 11px system-ui;letter-spacing:.08em;text-transform:uppercase;padding:6px 8px}
  .zt td{padding:6px 8px;border-top:1px solid #1c2a21}.zt td.num,.zt th.num{text-align:right}.zt td img{width:26px;height:26px;border-radius:6px;vertical-align:middle;margin-right:8px}
  .zt .thin{font-size:11px;color:#8d97a6;margin-left:6px}.zt .bar{position:relative;height:8px;background:#1c2430;border-radius:4px;min-width:90px}
  .zt .bar i{position:absolute;top:0;bottom:0;border-radius:4px}.zt .bar::after{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:#566}
  .zt .znote{font-size:12.5px;color:#8d97a6;margin:8px 0 0}.zt .rp{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.zt .rp img{width:30px;height:30px}
  .zt .rp img.ks{width:46px;height:46px}.zt .gm{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.zt .gm span{font-size:12px;color:#8d97a6}
  @media(max-width:760px){.zt .stat .v{font-size:28px}.zt td,.zt th{padding:5px 4px}.zt .hide-s{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------ Draft check */
  const D = Z.draft, CH = D.champs.filter(c => c && !/^\d+$/.test(c)).sort();
  const PK = [['esup', 'Their support', 'Morgana'], ['eadc', 'Their ADC', ''], ['ejgl', 'Their jungler', ''], ['aadc', 'Your ADC', '']];
  function look(tab, ch) {   // Zyra numbers when there are 3+ games, else mage supports, else nothing
    const z = D.zyra[tab][ch], m = D.mage[tab][ch];
    if (z && z.n >= 3) return Object.assign({ src: 'Zyra', base: D.base.zyra }, z);
    if (m) return Object.assign({ src: 'mage supports', base: D.base.mage }, m);
    if (z) return Object.assign({ src: 'Zyra', base: D.base.zyra, thin: true }, z);
    return null;
  }
  function dStat(label, ch, r, what) {
    if (!ch) return `<div class="stat" style="--k:#2b4033"><div class="l">${label}</div><div class="v" style="color:#56685c">—</div><div class="n">Pick a champion above.</div></div>`;
    if (!r) return `<div class="stat" style="--k:${N}"><div class="l">${img(CI(ch))}${label}: ${esc(ch)}</div><div class="v">No games</div><div class="n">No Zyra or mage-support games ${what} ${esc(ch)} in the data yet.</div></div>`;
    const k = tone(r.win, r.base);
    return `<div class="stat" style="--k:${k}"><div class="l">${img(CI(ch))}${label}: ${esc(ch)}</div><div class="v">${r.win}% win</div><div class="n"><b>${r.n}</b> ${r.src} games${r.thin ? ' (thin)' : ''} · ${r.src} average ${r.base}%${r.gd != null ? ` · gold vs their support at 15 <b>${pm(r.gd)}</b>` : ''}</div></div>`;
  }
  function jStat(ch) {
    if (!ch) return `<div class="stat" style="--k:#2b4033"><div class="l">Their jungler</div><div class="v" style="color:#56685c">—</div><div class="n">Pick a champion above.</div></div>`;
    const j = D.jungler[ch]; if (!j) return `<div class="stat" style="--k:${N}"><div class="l">${img(CI(ch))}Their jungler: ${esc(ch)}</div><div class="v">No games</div><div class="n">Fewer than 4 games with ${esc(ch)} against a support in the data.</div></div>`;
    const k = j.per_game >= D.jungler_avg * 1.25 ? R : j.per_game <= D.jungler_avg * .8 ? G : T;
    return `<div class="stat" style="--k:${k}"><div class="l">${img(CI(ch))}Their jungler: ${esc(ch)}</div><div class="v">${j.per_game} bot kills</div><div class="n">before 8:00 per game, over <b>${j.n}</b> games · all junglers average <b>${D.jungler_avg}</b></div></div>`;
  }
  function call(s, e, j, a) {
    const L = [], rs = look('vs_sup', s), re = look('vs_adc', e), ra = look('with_adc', a), rj = D.jungler[j], tg = c => (D.tags[c] || []);
    if (rs) L.push(rs.win < rs.base - 3 ? `<b>Hard lane into ${esc(s)}</b> (${rs.win}% over ${rs.n} games). Don't trade first: keep your E for when she commits, and play for your jungler.` :
      rs.win >= rs.base + 5 ? `<b>Good lane into ${esc(s)}</b> (${rs.win}% over ${rs.n} games). Poke with Q and plants every time she walks up.` : `<b>Even lane into ${esc(s)}</b> (${rs.win}% over ${rs.n} games). Win it with poke, not all-ins.`);
    if (s && tg(s).includes('Tank')) L.push(`${esc(s)} is an engage support: stand behind your minions and hold E for the moment ${esc(s)} walks in.`);
    else if (s && tg(s).includes('Mage')) L.push(`${esc(s)} is a mage: this is a poke war. Seeds in the lane bushes so she can't stand there.`);
    if (rs && rs.gd != null) L.push(rs.gd >= 0 ? `Into ${esc(s)} you usually come out <b>${pm(rs.gd)} gold</b> ahead at 15. Keep it by not dying.` : `Into ${esc(s)} you usually fall <b>${pm(rs.gd)} gold</b> behind at 15. Take farm-safe trades only.`);
    if (re && re.win < re.base - 3) L.push(`${esc(e)} is a tough ADC for you (${re.win}% over ${re.n} games). Ward for your jungler to come bot.`);
    if (rj) L.push(rj.per_game >= D.jungler_avg * 1.25 ? `<b>${esc(j)} comes bot a lot</b> (${rj.per_game} kills before 8:00 a game). Seed the river bush at 2:45 and again at 5:30.` : `${esc(j)} kills bot lane ${rj.per_game} times before 8:00 a game, about average. One river ward by 3:00 covers it.`);
    if (ra) L.push(ra.win >= ra.base + 5 ? `With <b>${esc(a)}</b> you win ${ra.win}% (${ra.n} games): play the lane together and push for drake.` : ra.win < ra.base - 3 ? `With ${esc(a)} it's ${ra.win}% (${ra.n} games): play safe early and scale with plants.` : `With ${esc(a)}: ${ra.win}% over ${ra.n} games, about average.`);
    L.push('Every game: <b>4 deaths or fewer</b> and <b>first drake</b>. Those two rules win more than any matchup.');
    return L;
  }
  /* Draft check, Yi Hub layout (TJ, Dec 7): both teams top to support on a VS board over the rift,
     the rows our data covers (their support / ADC / jungler, your ADC) graded green / teal / red,
     lane numbers on the side rails, then the call card: biggest threat, Zyra build, the call. */
  const ROLES = [['top', 'Top'], ['jgl', 'Jungle'], ['mid', 'Mid'], ['adc', 'Bot'], ['sup', 'Support']];
  const RI_ = { top: '⛰', jgl: '🌿', mid: '✦', adc: '➶', sup: '✚' };
  const css2 = `
  .zd .top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px}
  .zd .top h1{margin:0}.zd .top .sub{margin:4px 0 0}
  .zd .btns{display:flex;gap:8px}.zd .btns button,.zd .cbtn{border:1.5px solid ${G};background:#0c140f;color:${G};border-radius:10px;padding:8px 14px;font:800 13px system-ui;cursor:pointer}
  .zd .btns button:hover,.zd .cbtn:hover{background:${G};color:#07110a}
  .zd .vs{position:relative;display:grid;grid-template-columns:34px 1fr 1fr 34px;gap:0;border:2px solid ${G}55;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1px ${G}22,0 10px 34px ${G}1a;
    background:linear-gradient(180deg,#0a120dcc,#0a120ddd),url(assets/map/rift_hd.jpg) center/cover}
  .zd .rail{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:8px;padding:12px 0;background:#08100bcc;border-right:1px solid ${G}33}
  .zd .rail.r{border-right:0;border-left:1px solid ${G}33}
  .zd .rail b{font:800 20px/1 "Barlow Condensed",system-ui;color:var(--k,${N});text-shadow:0 0 10px var(--k,transparent)}
  .zd .rail span{writing-mode:vertical-rl;transform:rotate(180deg);font:800 11px system-ui;letter-spacing:.18em;color:${G}}
  .zd .side{padding:10px 12px}.zd .side h4{margin:0 0 8px;font:800 13px system-ui;letter-spacing:.16em;color:${G};display:flex;justify-content:space-between}
  .zd .side.th h4{flex-direction:row-reverse;color:#ff9bb0}.zd .side h4 small{font:500 11px system-ui;letter-spacing:0;color:#93a79a}
  .zd .slot{display:flex;align-items:center;gap:10px;margin:0 0 8px;padding:8px 10px;border-radius:12px;border:1.5px solid var(--k,#ffffff14);background:linear-gradient(90deg,color-mix(in srgb,var(--k,#000) 14%,#0b120ecc),#0b120e99);box-shadow:0 0 14px color-mix(in srgb,var(--k,#000) 22%,transparent)}
  .zd .side.th .slot{flex-direction:row-reverse;text-align:right}
  .zd .slot .pt{width:52px;height:52px;border-radius:50%;border:2px solid var(--k,#2b4033);background:#0b1015 center/cover;flex:0 0 52px;box-shadow:0 0 12px color-mix(in srgb,var(--k,#000) 40%,transparent)}
  .zd .slot .tx{flex:1;min-width:0}.zd .slot .rl{font:800 10.5px system-ui;letter-spacing:.14em;color:#93a79a;text-transform:uppercase}
  .zd .slot input{width:100%;background:none;border:0;color:#fff;font:800 18px "Barlow Condensed",system-ui;outline:none;padding:1px 0}
  .zd .side.th .slot input{text-align:right}.zd .slot input::placeholder{color:#56685c;font-weight:600}
  .zd .slot .tg{font-size:11.5px;color:#c9d1dc;min-height:14px}
  .zd .slot .pl{font:800 14px system-ui;padding:3px 10px;border-radius:999px;border:1.5px solid var(--k);color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);text-shadow:0 0 8px var(--k);white-space:nowrap}
  .zd .slot .pl small{display:block;font:600 10px system-ui;color:#93a79a;text-shadow:none;text-align:center}
  .zd .slot.key{border-width:2px}
  .zd .btns .lv{border-color:#ff6b9a;color:#ffd1e0;display:inline-flex;align-items:center;gap:7px}.zd .btns .lv i{width:9px;height:9px;border-radius:50%;background:#ff3d7f;box-shadow:0 0 8px #ff3d7f;animation:zdP 1.4s infinite}
  .zd .btns .lv:hover{background:#ff6b9a;color:#160610}@keyframes zdP{50%{opacity:.35}}
  .zd .lvs{margin:-2px 0 12px;padding:10px 14px;border:2px solid var(--k,#ff6b9a);border-radius:14px;background:color-mix(in srgb,var(--k,#ff6b9a) 9%,#0d1218);font-size:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 0 14px color-mix(in srgb,var(--k,#ff6b9a) 25%,transparent)}
  .zd .lvs b{color:#fff}.zd .lvs em{font:800 11px system-ui;letter-spacing:.14em;color:var(--k,#ff6b9a);font-style:normal}
  .zd .lvs button{border:1.5px solid var(--k,#ff6b9a);background:transparent;color:var(--k,#ff6b9a);border-radius:999px;padding:4px 12px;font:800 12px system-ui;cursor:pointer}.zd .lvs button:hover{background:var(--k,#ff6b9a);color:#07090c}
  .zd .slot .sp{font-size:10.5px;color:#93a79a}
  .zd .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:110px;height:110px;border-radius:50%;border:3px solid #ff6b9a;display:grid;place-items:center;
    font:900 44px/1 "Barlow Condensed",system-ui;font-style:italic;color:#ffd1e0;text-shadow:0 0 18px #ff3d7f;background:radial-gradient(#0a120dee,#0a120d88);box-shadow:0 0 30px #ff3d7f55,inset 0 0 20px #ff3d7f33;pointer-events:none}
  .zd .cc{margin-top:16px;border:2px solid ${G};border-radius:18px;padding:16px 18px;background:linear-gradient(180deg,color-mix(in srgb,${G} 6%,#10151c),#0e1319);box-shadow:0 0 0 1px ${G}22,0 8px 26px ${G}1a}
  .zd .thr{border:2px solid var(--k);border-radius:14px;padding:10px 14px;margin-bottom:14px;background:color-mix(in srgb,var(--k) 9%,#0d1218);box-shadow:0 0 16px color-mix(in srgb,var(--k) 25%,transparent)}
  .zd .thr em{display:block;font:800 11px system-ui;letter-spacing:.16em;color:var(--k);font-style:normal;margin-bottom:4px}
  .zd .thr b{font:800 20px "Barlow Condensed",system-ui;color:#fff}
  .zd .bh{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.zd .bh h2{margin:0;font:800 26px "Barlow Condensed",system-ui;color:#fff}
  .zd .bh small{display:block;color:#93a79a;font-size:13px}
  .zd .bg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:14px 0}
  .zd .bg h5{margin:0 0 8px;font:800 11.5px system-ui;letter-spacing:.16em;color:${G}}
  .zd .bg .ic{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px}.zd .bg .ic img{width:32px;height:32px;border-radius:7px;border:1px solid #2b4033}
  .zd .bg p{margin:0;font-size:13px;color:#c9d1dc}.zd .bg p b{color:#fff}
  .zd .cl li{margin:7px 0;line-height:1.45}.zd .cl li b{color:${G}}
  @media(max-width:860px){.zd .vs{grid-template-columns:1fr}.zd .rail,.zd .mid{display:none}.zd .side.th .slot{flex-direction:row;text-align:left}.zd .side.th .slot input{text-align:left}.zd .side.th h4{flex-direction:row}}`;
  const st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);
  const EX = { a_sup: 'Zyra', a_adc: 'Jinx', e_sup: 'Leona', e_adc: 'Caitlyn', e_jgl: 'Lee Sin', e_top: 'Darius', e_mid: 'Ahri', a_top: 'Garen', a_jgl: 'Master Yi', a_mid: 'Lux' };
  const KEYS = ['a_top', 'a_jgl', 'a_mid', 'a_adc', 'a_sup', 'e_top', 'e_jgl', 'e_mid', 'e_adc', 'e_sup'];
  const OLD = { e_sup: 'zt_esup', e_adc: 'zt_eadc', e_jgl: 'zt_ejgl', a_adc: 'zt_aadc' };
  function draft() {
    const el = $('ztDraft'); if (!el) return;
    if (!el.dataset.on2) {
      el.dataset.on2 = 1; el.classList.add('zd');
      const side = (t, cls, title, note) => `<div class="side ${cls}"><h4><span>${title}</span><small>${note}</small></h4>${ROLES.map(([r, l]) => `<div class="slot" id="zs_${t}_${r}"><div class="pt"></div><div class="tx"><div class="rl">${RI_[r]} ${l}${t === 'a' && r === 'sup' ? ' · you' : ''}</div><input id="zd_${t}_${r}" list="ztCh" placeholder="Type a champion" autocomplete="off"><div class="tg"></div></div><div class="pv"></div></div>`).join('')}</div>`;
      el.innerHTML = `<div class="top"><div><h1>Draft check</h1><p class="sub">Fill both teams top to support, like the loading screen. Graded rows are the ones our numbers cover: their support, ADC and jungler, and your ADC (${D.base.zyra_n} ranked Zyra games, ${D.base.mage_n.toLocaleString()} mage-support games). Green = better than average, teal = about average, red = worse.</p></div>
        <div class="btns"><button id="zdLive" class="lv"><i></i>Load live game</button><button id="zdEx">Load example</button><button id="zdClr">Clear</button></div></div>
       <div class="lvs" id="zdLs" hidden></div>
       <datalist id="ztCh">${CH.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
       <div class="vs"><div class="rail" id="zdRl"><b>–</b><span>YOUR BOT LANE</span></div>${side('a', 'mi', 'YOUR TEAM', 'Zyra by default')}${side('e', 'th', 'THEIR TEAM', 'their bot lane + jungler count most')}<div class="rail r" id="zdRr"><b>–</b><span>LANE MATCHUP</span></div><div class="mid">VS</div></div>
       <div class="cc" id="ztCall"></div>`;
      KEYS.forEach(k => { const i = $('zd_' + k); let v = ''; try { v = localStorage.getItem('zd_' + k) || (OLD[k] ? localStorage.getItem(OLD[k]) : '') || ''; } catch (e) { } i.value = v || (k === 'a_sup' ? 'Zyra' : ''); i.addEventListener('input', () => { i.dataset.sp = ''; paint(); }); });
      $('zdLive').onclick = () => live(false);
      $('zdEx').onclick = () => { KEYS.forEach(k => { $('zd_' + k).value = EX[k] || ''; $('zd_' + k).dataset.sp = ''; }); $('zdLs').hidden = true; paint(); };
      $('zdClr').onclick = () => { KEYS.forEach(k => { $('zd_' + k).value = k === 'a_sup' ? 'Zyra' : ''; $('zd_' + k).dataset.sp = ''; }); $('zdLs').hidden = true; paint(); };
    }
    paint();
  }
  const QN = { 420: 'Ranked solo', 440: 'Flex', 400: 'Normal draft', 430: 'Normal blind', 490: 'Quickplay', 450: 'ARAM' };
  const RM = { TOP: 'top', JUNGLE: 'jgl', MIDDLE: 'mid', BOTTOM: 'adc', UTILITY: 'sup' };
  function lvMsg(k, html) { const b = $('zdLs'); b.hidden = false; b.style.setProperty('--k', k); b.innerHTML = html; const t = b.querySelector('[data-t]'); if (t) t.onclick = () => live(true); }
  async function live(test) {
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { lvMsg('#ffb35c', '<em>LIVE GAME</em><span>This works in the desktop Zyra Hub (it asks Riot through the PC). Open it on the PC.</span>'); return; }
    lvMsg('#5fd6c8', `<em>LIVE GAME</em><span>${test ? 'Finding a ranked game that\'s live right now…' : 'Asking Riot if WardTaxEvasion is in a game…'}</span>`);
    let d; try { d = await (await fetch('/api/live?' + (test ? 'test=1' : 'id=' + encodeURIComponent('WardTaxEvasion#IRS')), { cache: 'no-store' })).json(); } catch (e) { d = { ok: false, msg: 'The desktop hub\'s server didn\'t answer. Restart the Zyra Hub.' }; }
    if (!d.ok) { lvMsg(d.why === 'notingame' ? '#ffb35c' : R, `<em>LIVE GAME</em><span>${esc(d.msg || 'No game found.')}</span>${d.why === 'notingame' || d.why === 'none' ? '<button data-t="1">Test with someone else\'s live game</button>' : ''}`); return; }
    const put = (t, list) => list.forEach(p => { const r = RM[p.role]; if (!r) return; const i = $('zd_' + t + '_' + r); if (i) { i.value = p.name; i.dataset.sp = (p.spells || []).filter(Boolean).join(' + '); } });
    KEYS.forEach(k => { $('zd_' + k).value = ''; $('zd_' + k).dataset.sp = ''; });
    put('a', d.allies || []); put('e', d.enemies || []);
    const me = (d.allies || []).find(p => p.me), mins = d.length ? Math.max(0, Math.round(d.length / 60)) : 0;
    lvMsg(d.test ? '#f04fc0' : G, `<em>${d.test ? 'TEST · SOMEONE ELSE\'S LIVE GAME' : 'LIVE NOW'}</em><span><b>${esc(QN[d.queue] || d.mode || 'Game')}</b> · ${d.side} side · ${d.length > 60 ? mins + ' min in' : 'loading in now'}${me ? ` · ${d.test ? 'you\'re sat in the support seat' : 'you'}: <b>${esc(me.name)}</b>` : ''}. Roles are a best guess (Riot doesn't say who plays which lane).</span>${d.test ? '<button data-t="1">Another test game</button>' : ''}`);
    paint();
  }
  function paint() {
    const V = {}; KEYS.forEach(k => { const x = ($('zd_' + k).value || '').trim(); try { localStorage.setItem('zd_' + k, x); } catch (e) { } V[k] = CH.find(c => c.toLowerCase() === x.toLowerCase()) || ''; });
    const s = V.e_sup, e = V.e_adc, j = V.e_jgl, a = V.a_adc;
    const RS = look('vs_sup', s), RE = look('vs_adc', e), RA = look('with_adc', a), RJ = D.jungler[j];
    const jk = RJ ? (RJ.per_game >= D.jungler_avg * 1.25 ? R : RJ.per_game <= D.jungler_avg * .8 ? G : T) : null;
    const grade = { e_sup: RS && [tone(RS.win, RS.base), RS.win + '%', RS.n + ' games'], e_adc: RE && [tone(RE.win, RE.base), RE.win + '%', RE.n + ' games'], a_adc: RA && [tone(RA.win, RA.base), RA.win + '%', RA.n + ' games'], e_jgl: RJ && [jk, RJ.per_game + ' kills', 'bot, pre-8:00'] };
    KEYS.forEach(k => { const [t, r] = k.split('_'), sl = $('zs_' + k), ch = V[k], gr = grade[k];
      sl.querySelector('.pt').style.backgroundImage = ch ? `url(${CI(ch)})` : 'none';
      sl.querySelector('.tg').textContent = ch ? (D.tags[ch] || []).join(' · ') + ($('zd_' + k).dataset.sp ? '  ·  ' + $('zd_' + k).dataset.sp : '') : '';
      sl.classList.toggle('key', !!gr); sl.style.setProperty('--k', gr ? gr[0] : (ch ? '#2b4033' : '#ffffff14'));
      sl.querySelector('.pv').innerHTML = gr ? `<span class="pl">${gr[1]}<small>${gr[2]}</small></span>` : (ch && ['e_sup', 'e_adc', 'e_jgl', 'a_adc'].includes(k) ? '<span class="pl" style="--k:#56685c">no games</span>' : ''); });
    const rail = (id, r) => { const x = $(id); x.style.setProperty('--k', r ? tone(r.win, r.base) : N); x.querySelector('b').textContent = r ? r.win + '%' : '–'; };
    rail('zdRl', RA); rail('zdRr', RS);
    // biggest threat = the worst graded row
    const cand = [['their support', s, RS, 'vs_sup'], ['their ADC', e, RE], ['your ADC pairing', a, RA]].filter(x => x[2]).map(x => ({ who: x[0], ch: x[1], r: x[2], gap: x[2].win - x[2].base }));
    if (RJ) cand.push({ who: 'their jungler', ch: j, jg: RJ, gap: -100 * (RJ.per_game / D.jungler_avg - 1) / 4 });
    const worst = cand.sort((x, y) => x.gap - y.gap)[0];
    const thr = worst ? (worst.jg ? `<div class="thr" style="--k:${jk}"><em>BIGGEST THREAT · THEIR JUNGLER</em><b>${esc(worst.ch)}</b> — ${worst.jg.per_game} bot-lane kills before 8:00 a game (all junglers ${D.jungler_avg}). Seed the river bush at 2:45 and 5:30.</div>`
      : `<div class="thr" style="--k:${tone(worst.r.win, worst.r.base)}"><em>${worst.gap < -3 ? 'BIGGEST THREAT' : 'WATCH'} · ${worst.who.toUpperCase()}</em><b>${esc(worst.ch)}</b> — ${worst.r.win}% over ${worst.r.n} ${worst.r.src} games (average ${worst.r.base}%).</div>`)
      : `<div class="thr" style="--k:${N}"><em>BIGGEST THREAT</em>Fill in their bot lane and jungler to see it.</div>`;
    const eb = B.elite, p0 = (B.elite_full_pages || [])[0], path = (eb.paths || [])[0], sm = (eb.summs || [])[0];
    const tanks = [V.e_top, V.e_jgl, V.e_mid, V.e_adc, V.e_sup].filter(c => c && (D.tags[c] || []).includes('Tank')).length;
    const heal = [V.e_top, V.e_jgl, V.e_mid, V.e_adc, V.e_sup].filter(c => c && /Soraka|Yuumi|Sona|Nami|Aatrox|Vladimir|Sylas|Warwick|Dr. Mundo|Fiddlesticks|Swain|Briar|Illaoi|Olaf|Volibear|Renata Glasc|Seraphine|Milio|Senna|Gwen/.test(c));
    $('ztCall').innerHTML = thr + `<div class="bh"><div><h2>Zyra · elite build</h2><small>What the ${eb.n} elite Zyra games run most${tanks >= 2 ? ` · ${tanks} tanks on their side: Liandry's / Void Staff matter` : ''}${heal.length ? ` · healing (${heal.map(esc).join(', ')}): Morellonomicon` : ''}</small></div>
      <div class="btns"><button class="cbtn" id="zdCopy">Copy the call</button><button class="cbtn" onclick="location.hash='build-lab'">Open in Build Lab</button></div></div>
      <div class="bg"><div><h5>RUNES</h5>${p0 ? `<div class="ic">${p0.icons.map(ic => `<img src="${RI(ic)}" alt="" onerror="this.style.visibility='hidden'">`).join('')}</div><p><b>${esc(p0.keystone)}</b> · ${esc(p0.minors.join(' · '))} | ${esc(p0.secondary.join(' · '))}</p><p>${p0.n} games · ${wp(p0.win, eb.win)}</p>` : '<p>Not enough games.</p>'}</div>
       <div><h5>FIRST TWO ITEMS</h5>${path ? `<div class="ic">${path.k.map(i => img(II(i.id))).join('')}</div><p><b>${path.k.map(i => esc(i.name)).join(' → ')}</b></p><p>${path.n} games · ${wp(path.win, eb.win)}</p>` : '<p>Not enough games.</p>'}</div>
       <div><h5>SUMMS</h5>${sm ? `<p><b>${esc(sm.k.join(' + '))}</b></p><p>${sm.n} games · ${wp(sm.win, eb.win)}</p>` : '<p>Not enough games.</p>'}</div></div>
      <h5 style="margin:6px 0 4px;font:800 11.5px system-ui;letter-spacing:.16em;color:${G}">THE CALL</h5><ol class="cl">${call(s, e, j, a).map(x => `<li>${x}</li>`).join('')}</ol>
      <p class="src znote">Matchup numbers are ranked games in the warehouse. Lines about engage or mage supports come from the champion's class, not from your games. Top and mid aren't graded: we have no support numbers for them yet.</p>`;
    $('zdCopy').onclick = () => { const t = [...$('ztCall').querySelectorAll('.thr,.cl li')].map(x => x.textContent.trim()).join('\n'); try { navigator.clipboard.writeText(t); $('zdCopy').textContent = 'Copied ✓'; } catch (e) { } };
  }

  /* ------------------------------------------------------------ Build Lab */
  const B = Z.build; let BG = 'elite';
  function bRows(list, f) { return list.length ? list.map(f).join('') : '<p class="znote">Not enough games.</p>'; }
  function wp(w, base) { return `<span class="pill" style="--k:${tone(w, base)}">${w == null ? '–' : w + '%'}</span>`; }
  function build() {
    const el = $('ztBuild'); if (!el) return; const g = B[BG], base = g.win;
    const pages = BG === 'elite' ? B.elite_full_pages : [];
    el.innerHTML = `<h1>What Zyras actually build <small style="font-size:14px;color:#93a79a">patch ${esc(Z.patch)} · ranked games</small></h1><p class="sub">What Zyra players actually build, from ranked games. Win rate pills compare each choice with that group's average (${base}%): green is better, red is worse. Small counts are shown, not hidden.</p>
     <div class="tabs">${['elite', 'plat', 'elo'].map(k => `<button data-g="${k}" class="${k === BG ? 'on' : ''}">${esc(B[k].label)} · ${B[k].n} games</button>`).join('')}<button data-g="mine" class="${BG === 'mine' ? 'on' : ''}">Your builds · ${B.mine.length} games</button></div>
     ${BG === 'mine' ? mine() : `<div class="grid b2">
      <div class="card"><h3>Rune page<small>keystone · main tree · second tree</small></h3>${pages.length ? pages.map(p => `<div class="row rpr"><div class="rp">${p.icons.map((ic, i) => `<img class="${i ? '' : 'ks'}" src="${RI(ic)}" alt="" onerror="this.style.visibility='hidden'">`).join('')}</div><div class="nm"><span>${esc(p.keystone)}<small>${esc(p.minors.join(' · '))} | ${esc(p.secondary.join(' · '))} · ${p.n} games</small></span>${wp(p.win, base)}</div></div>`).join('') + '<p class="znote">Exact full pages from the elite games. Other keystones below.</p>' : ''}
        ${bRows(g.pages, p => `<div class="row"><div class="rp"><img class="ks" src="${RI(p.kicon)}" alt="" onerror="this.style.visibility='hidden'"></div><div class="nm">${esc(p.keystone)}<small>${esc(p.prim)} + ${esc(p.sub)} · ${p.n} games</small></div>${wp(p.win, base)}</div>`)}</div>
      <div class="card"><h3>First item<small>first finished item</small></h3>${bRows(g.first, r => `<div class="row"><div class="ic">${img(II(r.k.id))}</div><div class="nm">${esc(r.k.name)}<small>${r.n} games</small></div>${wp(r.win, base)}</div>`)}
        ${g.quest ? `<p class="znote">Support item quest finished at <b>${g.quest} min</b> (middle game).</p>` : ''}</div>
      <div class="card"><h3>First two items<small>in buy order</small></h3>${bRows(g.paths, r => `<div class="row"><div class="ic">${r.k.map(i => img(II(i.id))).join('')}</div><div class="nm">${r.k.map(i => esc(i.name)).join(' → ')}<small>${r.n} games</small></div>${wp(r.win, base)}</div>`)}</div>
      <div class="card"><h3>Summoners &amp; boots</h3>${bRows(g.summs, r => `<div class="row"><div class="nm">${esc(r.k.join(' + '))}<small>${r.n} games</small></div>${wp(r.win, base)}</div>`)}
        ${bRows(g.boots, r => `<div class="row"><div class="ic">${r.k.id ? img(II(r.k.id)) : ''}</div><div class="nm">${esc(r.k.name)}<small>${r.n} games</small></div>${wp(r.win, base)}</div>`)}</div>
     </div>
     <div class="card"><h3>Every item they finish<small>first four finished items, how often, when and how it went</small></h3><table><tr><th>Item</th><th class="num">Games</th><th class="num hide-s">Done at</th><th class="num">Win</th></tr>
      ${g.items.map(r => `<tr><td>${img(II(r.id))}${esc(r.name)}</td><td class="num">${r.n}</td><td class="num hide-s">${r.minute} min</td><td class="num">${wp(r.win, base)}</td></tr>`).join('')}</table>
      <p class="znote">Win rate is what happened in those games, not proof the item caused it. Item impact shows the cleaner number.</p></div>`}`;
    el.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { BG = b.dataset.g; build(); });
  }
  function mine() {
    if (!B.mine.length) return '<div class="card"><p class="znote">No support games of yours yet.</p></div>';
    return `<div class="card"><h3>Your last ${B.mine.length} support games<small>finished items in buy order. None on Zyra yet; once there are, compare with the elite tab.</small></h3>
     ${B.mine.map(g => `<div class="row"><div class="ic">${img(CI(g.champ))}</div><div class="nm">${esc(g.champ)} · <b style="color:${g.win ? G : R}">${g.win ? 'Win' : 'Loss'}</b><small>${esc(g.date)} · ${esc(g.keystone)}</small>
       <div class="gm">${g.items.map(i => `${img(II(i.id))}<span>${i.minute}</span>`).join('')}</div></div></div>`).join('')}</div>`;
  }

  /* ------------------------------------------------------------ Item impact */
  const I = Z.items; let IT = 'zyra';
  function bar(w, ci, mx) { const x = v => 50 + 50 * Math.max(-1, Math.min(1, v / mx)); const k = w > 0 ? G : R;
    return `<div class="bar"><i style="left:${Math.min(50, x(w))}%;width:${Math.abs(x(w) - 50)}%;background:${k}"></i></div>`; }
  function items() {
    const el = $('ztItems'); if (!el) return;
    const T2 = { zyra: ['Zyra', I.zyra], mage: ['Mage supports', I.mage], all: ['All supports', I.all], first: ['First item (all supports)', I.first], quest: ['Support item upgrade', I.quest], boots: ['Boots', I.boots], mine: ['Your games', null] };
    const L = T2[IT][1], mx = L ? Math.max(4, ...L.map(r => Math.abs(r.wpa))) : 1;
    el.innerHTML = `<h1>Item impact <small style="font-size:14px;color:#93a79a">WPA</small></h1><p class="sub">${esc(I.method)} ${I.games.toLocaleString()} support games. Green bars raised the team's win chance, red lowered it. A pill shows how sure it is: grey "thin" means under 20 buys.</p>
     <div class="tabs">${Object.entries(T2).map(([k, v]) => `<button data-t="${k}" class="${k === IT ? 'on' : ''}">${esc(v[0])}</button>`).join('')}</div>
     ${IT === 'mine' ? mineI() : `<div class="card"><table><tr><th>Item</th><th class="num">WPA</th><th class="hide-s"></th><th class="num">Win rate</th><th class="num">Buys</th><th class="num hide-s">Done at</th></tr>
       ${L.length ? L.map(r => `<tr><td>${img(II(r.id))}${esc(r.item)}${r.thin ? '<span class="thin">thin</span>' : ''}</td><td class="num"><span class="pill" style="--k:${r.wpa > 1 ? G : r.wpa < -1 ? R : T}">${r.wpa > 0 ? '+' : ''}${r.wpa}</span></td><td class="hide-s">${bar(r.wpa, r.ci, mx)}</td><td class="num">${r.winrate}%</td><td class="num">${r.n}</td><td class="num hide-s">${r.minute} min</td></tr>`).join('') : '<tr><td colspan="6" class="znote">Not enough buys yet.</td></tr>'}</table>
       <p class="znote">WPA is in win-chance points: +5 means the team's chance went up 5 points in the 3 minutes after the item finished. ± ranges are wide on small counts.</p></div>`}`;
    el.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { IT = b.dataset.t; items(); });
  }
  function mineI() {
    if (!I.mine.length) return '<div class="card"><p class="znote">No item buys of yours in games the model covers yet.</p></div>';
    return `<div class="card"><h3>Your items, game by game<small>what each finished item did to your team's win chance, next to the support average for that item</small></h3>${I.mine.map(g => `<div class="row"><div class="ic">${img(CI(g.champ))}</div><div class="nm">${esc(g.champ)} · <b style="color:${g.win ? G : R}">${g.win ? 'Win' : 'Loss'}</b>
      <table style="margin-top:6px">${g.items.map(i => `<tr><td>${img(II(i.id))}${esc(i.item)}</td><td class="num">${i.minute} min</td><td class="num"><span class="pill" style="--k:${i.wpa > 1 ? G : i.wpa < -1 ? R : T}">${i.wpa > 0 ? '+' : ''}${i.wpa}</span></td><td class="num hide-s" style="color:#8d97a6">${i.avg == null ? '' : 'avg ' + (i.avg > 0 ? '+' : '') + i.avg}</td></tr>`).join('')}</table></div></div>`).join('')}</div>`;
  }

  function go() { const h = location.hash.slice(1); if (h === 'draft') draft(); else if (h === 'build-lab') build(); else if (h === 'item-impact') items(); }
  addEventListener('hashchange', go); if (document.readyState === 'complete') go(); else addEventListener('load', go);
  window.ZTOOLS = { draft, build, items };
})();
