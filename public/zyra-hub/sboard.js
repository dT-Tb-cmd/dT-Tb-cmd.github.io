/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub + Zyra Hub
   File:         yi-hub\pages\run\sboard.js  and  duo\zyra-hub\sboard.js (same file)
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (v2: Wuju/Sprig explain each square in its popup; row tabs)
   What it does: Turns the stat-card section into three views, flipped with the
                 triangles on each side (TJ, Dec 7):
                   ◂ FULL BOARD  every stat we can measure (~30), one square each,
                                 rows by job (fighting, survival, economy, vision,
                                 objectives), each square in its rank's material,
                                 a win-impact dot (strong / some / little), and a
                                 toggle to show only the stats that win games.
                                 Click a square for its numbers.
                     CARDS       the 8-12 signature cards (unchanged)
                   PROGRESS ▸    the same squares, your last 10 games against the
                                 games before them: up, down or flat, and rank change.
                 Data: board.js (window.SB) from hub_build\stat_board.py.
   ============================================================================= */
(function () {
  const ZY = /zyra/i.test(document.title), C = ZY ? '#b8f29a' : '#f0d79a', C2 = ZY ? '#f04fc0' : '#ff3df2', RED = ZY ? '#ff6b70' : '#ff5b62';
  const LAD = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald', 'Diamond', 'Master', 'Grandmaster', 'Challenger'];
  const MAT = { Iron: ['#3a3d40', '#b9bec2', '#6d7378'], Bronze: ['#5a3216', '#f3b98a', '#a8683a'], Silver: ['#5d6870', '#ffffff', '#aab6bf'], Gold: ['#7a5212', '#fff1b0', '#d9a63a'],
    Platinum: ['#14615b', '#c9fff8', '#3fd0c2'], Emerald: ['#023d1f', '#7dffb8', '#12c76a'], Diamond: ['#123a9e', '#d9ecff', '#4f93ff'], Master: ['#3a1260', '#f0d2ff', '#a659e0'],
    Grandmaster: ['#6a1b0a', '#ffd2b8', '#ff6a3d'], Challenger: ['#5b4a14', '#fffbe0', '#8fd4ff'] };
  const GEM = { Emerald: 1, Diamond: 1, Master: 1, Grandmaster: 1, Challenger: 1 };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const F = { n0: v => Math.round(v).toLocaleString(), n1: v => (+v).toFixed(1), n2: v => (+v).toFixed(2), pct: v => Math.round(v) + '%', pct1: v => (+v).toFixed(1) + '%',
    pm: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString(), mn: v => { const m = Math.floor(v), s = Math.round((v - m) * 60); return m + ':' + String(s === 60 ? 59 : s).padStart(2, '0'); } };
  const fm = (o, v) => v == null ? '–' : (F[o.fmt] || F.n1)(v);
  const WHO = ZY ? 'Sprig' : 'Wuju', OPP = ZY ? 'their support' : 'their jungler';
  /* one plain line per stat: what it is, then what to do (shown when you click a square) */
  const TXT = {
    kills: ['Champions you killed.', ZY ? 'Supports win by setting up kills, not taking them. Leave the last hit to your ADC.' : 'Kills snowball a jungler. Gank lanes that are pushed and low.'],
    deaths: ['Times you died.', 'The cheapest win in the game: every death you skip is gold and time you keep.'],
    assists: ['Kills you helped with.', ZY ? 'Land E or R in fights and you get these for free.' : 'Show up to fights your lanes start.'],
    kda: ['(Kills + assists) ÷ deaths.', 'Mostly a result of the other stats. Fix deaths and it climbs by itself.'],
    kp: ['Share of your team\'s kills you were part of.', 'On its own it barely changes who wins. Be at the big fights, skip the pointless ones.'],
    dpm: ['Damage to champions per minute.', ZY ? 'Plants do most of it. Seed under every fight.' : 'Stay in fights longer by not dying first.'],
    dshare: ['Your share of your team\'s champion damage.', 'Context only: it goes up when your team does less.'],
    ccm: ['Seconds of crowd control you land per minute.', ZY ? 'Your E root starts fights. Land it on the carry, not the tank.' : 'Context only for Yi.'],
    takenm: ['Damage you take per minute.', 'Lower is better here: taking less means you are positioned well.'],
    d15: ['Deaths before 15:00.', 'Early deaths hand the enemy lane and jungle the game. Two or fewer.'],
    solo: ['Deaths with no enemy needing help.', 'A solo death is a mistake you made alone: face-checks and bad trades.'],
    deadp: ['Share of the game spent dead.', 'Among the strongest win signals. Stay alive, and dying late costs more than dying early.'],
    life: ['Your longest time alive in one stretch.', 'Long lives mean you stayed useful. Back before you\'re low, not after.'],
    gpm: ['Gold earned per minute.', ZY ? 'Poke with Q to finish the support quest, then take objectives.' : 'Full clears, no idle time, take every free camp.'],
    cspm: ['Minions and monsters per minute.', ZY ? 'Supports shouldn\'t farm much. Leave the wave to your ADC.' : 'Never walk past a camp that is up.'],
    cs10: ['CS at 10 minutes.', ZY ? 'Low is normal for a support.' : 'A clean full clear plus scuttle puts you on target.'],
    g10: ['Total gold at 10 minutes.', 'Early gold comes from clean farm and not dying.'],
    g15: ['Total gold at 15 minutes.', 'Gold at 15 is the best single read of how the early game went.'],
    gd15: [`Your gold minus ${OPP}'s at 15.`, 'Strong win signal: ahead at 15 wins most games. Don\'t give him free gold by dying.'],
    xd15: [`Your XP minus ${OPP}'s at 15.`, ZY ? 'Stay in lane for the XP. Roam only when the wave is pushed.' : 'Levels win early skirmishes. Farm while you path, don\'t wander.'],
    lv15: ['Your level at 15 minutes.', 'Comes from XP: stay near minions and camps.'],
    l6: ['When you hit level 6.', 'Earlier ult = earlier kill threat. Lower is better.'],
    fitem: ['When you finish your first big item.', 'Earlier first item = earlier power spike. Lower is better.'],
    vspm: ['Vision score per minute.', ZY ? 'Wards placed, wards cleared, seeds that spot people.' : 'Context for a jungler: helpful but not a win stat.'],
    wpm: ['Wards placed per minute (Zyra seeds not counted).', 'Barely changes who wins on its own at this level. Ward with a reason, not for the number.'],
    wkm: ['Enemy wards cleared per minute.', 'Clear their river and drake wards before an objective.'],
    cw: ['Control wards bought per game.', 'One on every back. Drop it at the next objective.'],
    w15: ['Wards placed before 15:00.', 'River and drake wards before 3:00 and 6:00 are the ones that matter.'],
    fdrake: ['How often your team takes the first drake.', 'Part of the win condition. Ward the pit a minute before it spawns.'],
    fgrubs: ['How often your team takes the first grubs.', 'Free tower damage early. Take them when bot or top is pushed.'],
    drakes: ['Drakes your team takes per game.', 'Strong win signal. Rotate to every drake with priority.'],
    objm: ['Damage to objectives (drakes, grubs, towers) per minute.', 'Strong win signal: hit objectives whenever the map is safe.'],
    towm: ['Damage to towers per minute.', 'Towers win games. After a kill, hit the tower instead of backing.'],
    fb: ['How often you were part of first blood.', 'Nice when it happens, but don\'t force it.'],
    jcs10: ['Jungle camps farmed by 10:00.', 'A full clear by 3:15 then no idle time.'],
    invade: ['Camps you took from their jungle.', 'Take their camps when you know he is on the other side.'],
    scut: ['Scuttle crabs you took.', 'First scuttle is a 2v2 fight: go when your lanes have push.'],
    hsm: ['Heals and shields on teammates per minute.', 'Context: Zyra doesn\'t heal, so this mostly reflects which champion you played.'],
    quest: ['When you finish the support item quest.', 'Earlier is better: poke and last-hit with Q.']
  };
  const IMP = { strong: ['●●●', 'Strong: lines up with winning'], some: ['●●○', 'Some: a little to do with winning'], little: ['●○○', 'Little: barely changes who wins'] };
  const css = `
  #sbWrap{position:relative}
  .sbArr{position:absolute;top:50%;width:26px;height:60px;margin-top:-30px;border:0;padding:0;cursor:pointer;z-index:5;background:no-repeat center/contain;filter:drop-shadow(0 0 6px ${C}aa);transition:transform .15s,filter .15s}
  .sbArr:hover{filter:drop-shadow(0 0 14px ${C});transform:scale(1.12)}.sbArr.l{left:-30px}.sbArr.r{right:-30px}.sbArr.r:hover{transform:scaleX(-1) scale(1.12)}.sbArr.r{transform:scaleX(-1)}
  .sbArr[disabled]{opacity:.25;cursor:default;filter:none}
  #sbNav{display:flex;justify-content:center;gap:6px;margin:0 0 12px}
  #sbNav button{border:1.5px solid #ffffff1c;background:#0b1016;color:#9aa6b6;border-radius:999px;padding:5px 14px;font:700 12px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
  #sbNav button.on{border-color:${C};color:#0a0d10;background:${C};box-shadow:0 0 12px ${C}66}
  .sbView{display:none}.sbView.on{display:block}#sgGrid.sbOff{display:none!important}
  .sbBar{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:0 0 12px;font:500 12.5px system-ui,sans-serif;color:#9aa6b6}
  .sbBar label{display:flex;gap:6px;align-items:center;cursor:pointer;color:#d6dde3;font-weight:600}.sbBar i{font-style:normal;color:${C};letter-spacing:1px}
  .sbRow{margin:0 0 14px;position:relative}.sbRow h5{margin:0 0 9px;min-height:24px;line-height:24px;font:700 12px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:${C}}
  .sbRow h5 small{color:#7d8899;letter-spacing:.06em;margin-left:8px;font-weight:600}
  .sbG{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}
  .sbT{position:relative;text-align:left;border:2px solid transparent;border-radius:11px;padding:8px 9px 7px;cursor:pointer;color:#e8efe9;min-height:84px;
    background:linear-gradient(#10161e,#0d1218) padding-box,linear-gradient(#2a3442,#2a3442) border-box;transition:transform .12s}
  .sbT:hover{transform:translateY(-2px)}
  .sbT .l{font:700 10.5px/1.15 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c9d1dc;padding-right:22px;min-height:24px}
  .sbT .v{font:800 23px/1.05 "Barlow Condensed",system-ui,sans-serif;margin:3px 0 2px}
  .sbT .t{font:700 9.5px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#9aa6b6}
  .sbT .d{position:absolute;top:7px;right:7px;font-size:8px;letter-spacing:1px;color:${C}}
  .sbT.little{opacity:.72}.sbOnly .sbT.little{display:none}
  .sbT.top{background:linear-gradient(color-mix(in srgb,${C} 14%,#10161e),#0d1218) padding-box,linear-gradient(135deg,${C},${C2},${C}) border-box;box-shadow:0 0 14px ${C}55}
  .sbT.top .v{color:${C};text-shadow:0 0 10px ${C}88}.sbT.top .t{color:${C}}
  .sbT.down{background:linear-gradient(color-mix(in srgb,${RED} 10%,#10161e),#0d1218) padding-box,linear-gradient(${RED},${RED}) border-box}.sbT.down .v,.sbT.down .t{color:${RED}}
  .sbT.mat{background:linear-gradient(color-mix(in srgb,var(--m1) 30%,#10161e),#0d1218) padding-box,linear-gradient(115deg,var(--m1),var(--m3),var(--m2),var(--m3),var(--m1)) border-box}
  .sbT.mat.gem{background:linear-gradient(color-mix(in srgb,var(--m1) 34%,#10161e),#0d1218) padding-box,conic-gradient(from 20deg,var(--m1),var(--m3),var(--m2),var(--m1),var(--m3),var(--m2),var(--m1)) border-box}
  .sbT.mat .v{background:linear-gradient(115deg,var(--m3),var(--m2) 40%,var(--m3));-webkit-background-clip:text;background-clip:text;color:transparent}.sbT.mat .t{color:var(--m2)}
  .sbT.na{opacity:.5}
  .sbT .pg{font:700 11px system-ui,sans-serif;margin-top:2px}.sbT .pg b{font-size:15px}
  .sbT.up2{background:linear-gradient(color-mix(in srgb,#3ed492 14%,#10161e),#0d1218) padding-box,linear-gradient(#3ed492,#3ed492) border-box}.sbT.up2 .v{color:#3ed492}
  .sbT.dn2{background:linear-gradient(color-mix(in srgb,${RED} 12%,#10161e),#0d1218) padding-box,linear-gradient(${RED},${RED}) border-box}.sbT.dn2 .v{color:${RED}}
  .sbT.flat .v{color:#9aa6b6}
  #sbPop{position:fixed;z-index:2147483000;max-width:340px;padding:12px 14px;border-radius:12px;background:#0b0f14f5;border:1.5px solid ${C};box-shadow:0 10px 30px #000c;font:500 13px/1.45 system-ui,sans-serif;color:#d6dde3}
  #sbPop h6{margin:0 0 6px;font:800 15px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:${C}}
  #sbPop table{width:100%;border-collapse:collapse;margin:4px 0}#sbPop td{padding:2px 0}#sbPop td:last-child{text-align:right;font-weight:700;color:#fff}
  #sbPop .x{position:absolute;top:6px;right:9px;border:0;background:none;color:#8d97a6;font:700 14px system-ui;cursor:pointer}#sbPop p{margin:6px 0 0;color:#9aa6b6;font-size:12px}
  #sbPop .sbEx{margin-top:9px;padding-top:8px;border-top:1px solid #ffffff14;font-size:12.5px;color:#d6dde3}#sbPop .sbEx span{display:block;font:800 10.5px Consolas,monospace;letter-spacing:.16em;color:${C2};margin-bottom:3px}#sbPop .sbEx b{color:#fff;font-weight:600}
  .sbRow > .wjGlow,.sbRow.zyGlow{box-shadow:none!important;outline:0!important}.sbRow > .wjGlow{display:none!important}
  .sbEmpty{padding:18px;border:1px dashed #ffffff22;border-radius:12px;color:#9aa6b6;font:500 14px system-ui,sans-serif}
  @media (max-width:760px){.sbArr{display:none}.sbG{grid-template-columns:repeat(auto-fill,minmax(108px,1fr))}}`;
  const stE = document.createElement('style'); stE.textContent = css; document.head.appendChild(stE);

  let VIEW = 0, ONLY = false;     // -1 board, 0 cards, 1 progress
  try { ONLY = localStorage.getItem('sb-only') === '1'; } catch (e) { }
  function rankName(o) { const r = o.rank; if (!r) return null; const m = /≈\s*(\w+)/.exec(r.t); return m ? m[1] : null; }
  function tileCls(o) {
    const r = o.rank, nm = rankName(o);
    if (!r) return ['na', ''];
    if (r.k === 'top') return ['top', ''];
    if (nm && MAT[nm] && r.k === 'up') { const m = MAT[nm]; return ['mat' + (GEM[nm] ? ' gem' : ''), `--m1:${m[0]};--m2:${m[1]};--m3:${m[2]}`]; }
    if (nm && MAT[nm]) { const m = MAT[nm]; return ['mat' + (GEM[nm] ? ' gem' : ''), `--m1:${m[0]};--m2:${m[1]};--m3:${m[2]}`]; }
    return [r.k === 'down' ? 'down' : 'na', ''];
  }
  function rows(fn) {
    const S = window.SB; return S.order.map(g => { const L = S.stats.filter(o => o.group === g); if (!L.length) return '';
      return `<div class="sbRow" data-g="${g}"><h5>${g}<small>${L.length} stats</small></h5><div class="sbG">${L.map(fn).join('')}</div></div>`; }).join('');
  }
  function board() {
    const S = window.SB, el = document.getElementById('sbBoard');
    const top = S.stats.filter(o => o.rank && o.rank.k === 'top').length;
    el.innerHTML = `<div class="sbBar"><span><b style="color:${C}">★ ${top} / ${S.stats.length}</b> at one-trick level, over your last ${S.games} games</span>
      <label><input type="checkbox" id="sbOnly" ${ONLY ? 'checked' : ''}> Only stats that win games</label>
      <span>Win impact: <i>●●●</i> strong <i>●●○</i> some <i>●○○</i> little</span></div><div id="sbRows" class="${ONLY ? 'sbOnly' : ''}">` +
      rows(o => { const [k, sty] = tileCls(o), nm = rankName(o);
        const tag = o.rank ? (o.rank.k === 'top' ? '★ one-trick' : nm ? '≈ ' + nm : o.rank.t) : 'no rank';
        return `<button class="sbT ${k} ${o.tier}" style="${sty}" data-k="${o.k}"><span class="d" title="${IMP[o.tier][1]}">${IMP[o.tier][0]}</span><div class="l">${esc(o.label)}</div><div class="v">${fm(o, o.me)}</div><div class="t">${esc(tag)}</div></button>`; }) + '</div>';
    el.querySelector('#sbOnly').onchange = e => { ONLY = e.target.checked; try { localStorage.setItem('sb-only', ONLY ? '1' : '0'); } catch (x) { } el.querySelector('#sbRows').classList.toggle('sbOnly', ONLY); };
    el.querySelectorAll('.sbT').forEach(b => b.onclick = ev => pop(b, b.dataset.k));
  }
  function progress() {
    const S = window.SB, el = document.getElementById('sbProg'), has = S.stats.some(o => o.progress);
    if (!has) { el.innerHTML = `<div class="sbEmpty">Progress compares your last 10 games with the games before them, so it needs at least 15 games. You have ${S.games} so far: it fills in by itself as games come in.</div>`; return; }
    let up = 0, dn = 0;
    const html = rows(o => { const p = o.progress; if (!p) return `<div class="sbT na"><div class="l">${esc(o.label)}</div><div class="v">–</div><div class="t">not enough games</div></div>`;
      const d = p.now - p.before, better = o.low ? -d : d, tol = Math.max(Math.abs(p.before) * .04, o.fmt === 'pct' ? 2 : o.fmt === 'n0' ? 1 : .05);
      const k = better > tol ? 'up2' : better < -tol ? 'dn2' : 'flat'; if (k === 'up2') up++; if (k === 'dn2') dn++;
      const rc = p.rank_before !== p.rank_now ? `<div class="t">${esc(p.rank_before || '–')} → ${esc(p.rank_now || '–')}</div>` : `<div class="t">${esc(p.rank_now || '')}</div>`;
      return `<button class="sbT ${k} ${o.tier}" data-k="${o.k}"><span class="d">${IMP[o.tier][0]}</span><div class="l">${esc(o.label)}</div><div class="v">${k === 'up2' ? '▲' : k === 'dn2' ? '▼' : '•'} ${fm(o, p.now)}</div><div class="pg">was ${fm(o, p.before)}</div>${rc}</button>`; });
    el.innerHTML = `<div class="sbBar"><span>Your last 10 games against the ${S.stats.find(o => o.progress).progress.n_before} before them. <b style="color:#3ed492">▲ ${up} better</b> · <b style="color:${RED}">▼ ${dn} worse</b></span>
      <label><input type="checkbox" id="sbOnly2" ${ONLY ? 'checked' : ''}> Only stats that win games</label></div><div id="sbRows2" class="${ONLY ? 'sbOnly' : ''}">${html}</div>`;
    el.querySelector('#sbOnly2').onchange = e => { ONLY = e.target.checked; try { localStorage.setItem('sb-only', ONLY ? '1' : '0'); } catch (x) { } el.querySelector('#sbRows2').classList.toggle('sbOnly', ONLY); };
    el.querySelectorAll('.sbT[data-k]').forEach(b => b.onclick = () => pop(b, b.dataset.k));
  }
  function pop(btn, k) {
    const S = window.SB, o = S.stats.find(x => x.k === k); if (!o) return; let p = document.getElementById('sbPop'); if (p) p.remove();
    p = document.createElement('div'); p.id = 'sbPop';
    const gl = S.groups.map(g => `<tr><td>${esc(g.label)}</td><td>${fm(o, o.groups[g.k])}</td></tr>`).join('');
    const goal = o.groups.ot != null ? `${fm(o, o.groups.ot)} or ${o.low ? (o.fmt === 'mn' ? 'sooner' : 'fewer') : 'more'}` : '–';
    p.innerHTML = `<button class="x">✕</button><h6>${esc(o.label)}</h6><table><tr><td><b>You</b> (${o.n} games)</td><td>${fm(o, o.me)}</td></tr>${gl}</table>
      <p><b style="color:${C}">Goal:</b> ${goal} (one-trick level) · ${o.rank ? esc(o.rank.t) : 'no rank'}</p>
      <p><b style="color:${C}">${IMP[o.tier][0]}</b> ${IMP[o.tier][1]} (on its own it calls ${Math.round(o.auc * 100)}% of game pairs right; 50% is a coin flip). ${o.low ? 'Lower is better.' : 'Higher is better.'}</p>
      ${o.progress ? `<p>Last 10 games: ${fm(o, o.progress.now)} · before: ${fm(o, o.progress.before)}</p>` : ''}
      ${TXT[o.k] ? `<div class="sbEx"><span>${WHO.toUpperCase()} EXPLAINS</span>${esc(TXT[o.k][0])} <b>${esc(TXT[o.k][1])}</b></div>` : ''}`;
    document.body.appendChild(p);
    const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; p.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
    const close = () => { p.remove(); removeEventListener('mousedown', out, true); };
    const out = e => { if (!p.contains(e.target) && e.target !== btn) close(); };
    p.querySelector('.x').onclick = close; setTimeout(() => addEventListener('mousedown', out, true), 0);
  }
  function show(v) {
    VIEW = Math.max(-1, Math.min(1, v));
    const g = document.getElementById('sgGrid'), b = document.getElementById('sbBoard'), pr = document.getElementById('sbProg');
    g.classList.toggle('sbOff', VIEW !== 0); b.classList.toggle('on', VIEW === -1); pr.classList.toggle('on', VIEW === 1);
    if (VIEW === -1) board(); if (VIEW === 1) progress();
    document.querySelectorAll('#sbNav button').forEach(x => x.classList.toggle('on', +x.dataset.v === VIEW));
    document.querySelector('.sbArr.l').disabled = VIEW === -1; document.querySelector('.sbArr.r').disabled = VIEW === 1;
    const lab = ['Full board', 'Cards', 'Progress'];
    document.querySelector('.sbArr.l').title = VIEW === -1 ? '' : (VIEW === 0 ? 'Full board: every stat' : 'Back to the cards');
    document.querySelector('.sbArr.r').title = VIEW === 1 ? '' : (VIEW === 0 ? 'Progress: last 10 games vs before' : 'Back to the cards');
    const p = document.getElementById('sbPop'); if (p) p.remove();
  }
  function init() {
    const g = document.getElementById('sgGrid'); if (!g || !window.SB || document.getElementById('sbWrap')) return !!document.getElementById('sbWrap');
    if (!g.querySelector('.sg')) return false;
    const w = document.createElement('div'); w.id = 'sbWrap'; g.parentNode.insertBefore(w, g); w.appendChild(g);
    const nav = document.createElement('div'); nav.id = 'sbNav'; nav.innerHTML = '<button data-v="-1">◂ Full board</button><button data-v="0" class="on">Cards</button><button data-v="1">Progress ▸</button>';
    w.insertBefore(nav, g);
    const bd = document.createElement('div'); bd.id = 'sbBoard'; bd.className = 'sbView'; w.appendChild(bd);
    const pg = document.createElement('div'); pg.id = 'sbProg'; pg.className = 'sbView'; w.appendChild(pg);
    const orn = (window.GRADE && window.GRADE.ORN) || '';
    ['l', 'r'].forEach(s => { const a = document.createElement('button'); a.className = 'sbArr ' + s; a.setAttribute('aria-label', s === 'l' ? 'Previous view' : 'Next view');
      a.style.backgroundImage = `url("data:image/svg+xml,${orn}")`; a.onclick = () => show(VIEW + (s === 'l' ? -1 : 1)); w.appendChild(a); });
    nav.querySelectorAll('button').forEach(b => b.onclick = () => show(+b.dataset.v));
    addEventListener('keydown', e => { if (e.key === 'Escape') { const p = document.getElementById('sbPop'); if (p) p.remove(); } });
    show(0); return true;
  }
  const t = setInterval(() => { if (init()) clearInterval(t); }, 700);
  window.SBOARD = { show };
})();
