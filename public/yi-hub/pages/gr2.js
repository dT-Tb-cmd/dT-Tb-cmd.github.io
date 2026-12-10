/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\gr2.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-10 by Shadow (normal-draft games: habit card shows did/missed, ladder stays ranked-only)
   What it does: Game Review v2. After the page draws a game, this adds the new
                 cards (champ select, good + bad moments told like a caster,
                 objectives + playbook check, habit stages, runes, backs, the
                 item back-and-forth, full build check, gold/XP vs rank groups)
                 and regroups every card into sections in game order:
                 champ select -> how it was won or lost -> objectives -> habits
                 -> your hands -> damage -> items -> scaling -> more stats.
                 Data: review2.json (gr2\review2.py) + progress.json.
   ============================================================================= */
(function () {
  const R2 = { d: null, prog: null };
  const q = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = m => m == null ? '—' : `${Math.floor(m)}:${String(Math.round(m % 1 * 60)).padStart(2, '0')}`;
  const num = v => v == null ? '—' : Math.round(v).toLocaleString();
  const DD = () => `https://ddragon.leagueoflegends.com/cdn/${R2.d.ver}/img/`;
  const champImg = k => `<img class="g2c" src="${DD()}champion/${k}.png" alt="" onerror="this.style.visibility='hidden'">`;
  const itemImg = (id, t) => id ? `<img class="g2i" src="${DD()}item/${id}.png" title="${esc(t || '')}" alt="${esc(t || '')}" onerror="this.style.display='none'">` : '';
  const ROLE = { TOP: 'Top', JUNGLE: 'Jungle', MIDDLE: 'Mid', BOTTOM: 'Bot', UTILITY: 'Support' };
  const css = document.createElement('style');
  css.textContent = `
  .g2c{width:38px;height:38px;border-radius:8px;vertical-align:middle}.g2i{width:30px;height:30px;border-radius:6px;vertical-align:middle;border:1px solid var(--line)}
  .g2teams{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g2t{border-radius:12px;padding:10px;border:1px solid var(--line)}
  .g2t.blue{background:linear-gradient(180deg,#0d2238,#0f1117)}.g2t.red{background:linear-gradient(180deg,#331015,#0f1117)}
  .g2t h4{margin:0 0 8px;font:700 16px var(--display);text-transform:uppercase;letter-spacing:.05em}.g2t.blue h4{color:#7cc4ff}.g2t.red h4{color:#ff8c96}
  .g2p{display:flex;align-items:center;gap:9px;padding:4px 6px;border-radius:9px;margin:3px 0}.g2p small{color:var(--dim);font:600 11px var(--mono);width:52px;text-transform:uppercase}
  .g2p.you{outline:2px solid var(--gold);background:#2a220c}.g2p.ej{outline:1px dashed var(--foe)}.g2p b{font-weight:700}
  .g2bans{display:flex;gap:4px;margin-top:8px;align-items:center;flex-wrap:wrap}.g2bans img{width:26px;height:26px;border-radius:6px;filter:grayscale(1) brightness(.7)}.g2bans span{color:var(--faint);font:600 11px var(--mono);margin-right:4px}
  .g2runes{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.g2r{display:flex;align-items:center;gap:6px;background:#1b1f2b;border:1px solid var(--line);border-radius:9px;padding:4px 8px;font-size:13px}
  .g2r img{width:26px;height:26px}.g2r em{font-style:normal;color:var(--gold);font:600 12px var(--mono)}.g2r.key{border-color:var(--gold)}
  .g2pb{margin-top:8px}.g2pb div{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:5px 0;font-size:13.5px}.g2pb .h{color:#ff9aa3}.g2pb .y{color:#8fe3b8}
  .g2pb h5{margin:10px 0 2px;font:700 13px var(--mono);letter-spacing:.08em;color:var(--gold);text-transform:uppercase}
  .g2mo{border-left:4px solid var(--hit);background:#10171a;border-radius:10px;padding:10px 12px;margin:10px 0}.g2mo.bad{border-color:var(--foe);background:#1a1013}
  .g2mo h4{margin:0 0 6px;font:700 17px var(--display);text-transform:uppercase;display:flex;justify-content:space-between}.g2mo .story{font-size:15px;line-height:1.5}
  .g2mo .why{margin-top:7px;font-size:13.5px}.g2mo .why b{color:var(--gold)}.g2mo .fix{margin-top:4px;font-size:13.5px;color:#8fe3b8}
  .g2ladder{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:6px 0 2px}.g2ladder i{height:8px;border-radius:3px;background:#272b38}.g2ladder i.on{background:var(--hit)}
  .g2ladder.lk i.on{background:#ffd166;box-shadow:0 0 8px #ffd16677}.g2lab{display:flex;justify-content:space-between;font:600 10px var(--mono);color:var(--faint);text-transform:uppercase}
  .g2h{background:#1b1f2b;border:1px solid var(--line);border-radius:10px;padding:9px 11px}.g2hg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:9px}
  .g2h .tg{float:right;font:800 12px var(--mono)}.g2h .ok{color:var(--hit)}.g2h .no{color:var(--foe)}.g2h b{font-size:14px}
  .g2tl{display:grid;grid-template-columns:1fr 64px 1fr;gap:4px 10px;align-items:center;font-size:13.5px}.g2tl .t{text-align:center;font:600 12px var(--mono);color:var(--dim)}
  .g2tl .me{text-align:right}.g2tl .ans{color:#8fe3b8;font-size:12px}.g2tl .fo{color:#ff9aa3}
  .g2back{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--line);font-size:13.5px}.g2back .t{font:600 12px var(--mono);color:var(--dim);width:44px}
  .g2back .l{margin-left:auto;font:600 12px var(--mono)}.g2sat{background:#2a200c;border:1px solid #6b5420;border-radius:9px;padding:8px 10px;margin-top:8px;font-size:13.5px}
  .g2full{display:grid;grid-template-columns:110px 1fr;gap:6px 10px;align-items:center;font-size:13px}.g2full .row{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
  .g2full .miss{opacity:.35}.g2pct{font:600 11px var(--mono);color:var(--dim);margin-right:6px}
  .g2obj td{font-size:13px}.g2ok{color:var(--hit);font-weight:800}.g2no{color:var(--foe);font-weight:800}
  .g2cv button{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:8px;padding:4px 10px;font:700 12px var(--body);cursor:pointer;margin-right:5px}.g2cv button.on{border-color:var(--you);background:#0f2233}
  .g2key{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;margin-top:6px}.g2key i{display:inline-block;width:18px;height:3px;vertical-align:middle;margin-right:5px}
  .g2wj{display:inline-block;font:800 10px var(--mono);letter-spacing:.1em;background:#2a1a45;color:#d8b8ff;border-radius:4px;padding:1px 5px;margin-right:6px}
  details.g2old summary{cursor:pointer;color:var(--dim);font-size:13px;margin-top:6px}
  @media(max-width:760px){.g2teams{grid-template-columns:1fr}.g2pb div{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  fetch('review2.json?t=' + Date.now()).then(r => r.json()).then(j => { R2.d = j; redo(); }).catch(() => {});
  fetch('replay-checks.json?t=' + Date.now()).then(r => r.json()).then(j => { R2.rc = j; redo(); }).catch(() => {});
  fetch('progress.json?t=' + Date.now()).then(r => r.json()).then(j => { R2.prog = j; redo(); }).catch(() => {});
  function redo() { if (typeof G !== 'undefined' && G && typeof cur === 'number') { try { show(cur); } catch (e) {} } }

  /* ---------- new cards ---------- */
  function draftCard(g, D) {
    const d = D.draft, me = d.team;
    const team = t => {
      const blue = +t === 100, mine = +t === me;
      return `<div class="g2t ${blue ? 'blue' : 'red'}"><h4>${mine ? 'Your team' : 'Their team'} · ${blue ? 'blue side (bottom-left)' : 'red side (top-right)'}</h4>
      ${d.teams[t].map(p => `<div class="g2p ${p.you ? 'you' : ''} ${!mine && p.role === 'JUNGLE' ? 'ej' : ''}"><small>${ROLE[p.role] || ''}</small>${champImg(p.key)}<b>${esc(p.champ)}${p.you ? ' (you)' : ''}</b></div>`).join('')}
      <div class="g2bans"><span>BANS</span>${(d.bans[t] || []).filter(Boolean).map(k => `<img src="${DD()}champion/${k}.png" title="${esc(k)}" alt="">`).join('') || '<span>none</span>'}</div></div>`;
    };
    const order = d.team === 100 ? [100, 200] : [200, 100];
    const rn = d.runes.map((r, i) => `<div class="g2r ${i === 0 ? 'key' : ''}"><img src="https://ddragon.leagueoflegends.com/cdn/img/${r.icon}" alt="">${esc(r.name)}${r.vals.map(v => ` <em>${num(v[2])} ${esc(v[1])}</em>`).join('')}</div>`).join('');
    const vs = d.vs_jg, rate = a => a[1] ? `${a[0]}-${a[1] - a[0]} (${Math.round(100 * a[0] / a[1])}%)` : 'no games';
    const pb = d.playbook ? `<div class="g2pb"><h3 style="margin-top:14px">${esc(d.enemy_jg)}'s game plan · and your answer</h3>
      ${d.playbook.map(p => `<h5>${esc(p.phase)} · ${esc(p.time)}</h5>${p.pairs.map(([a, b]) => `<div><span class="h">HIM: ${esc(a)}</span><span class="y">YOU: ${esc(b)}</span></div>`).join('')}`).join('')}
      <div class="n">From his playbook (his games in your Lab). <a href="#" onclick="event.preventDefault();(window.top||window).location.hash='playbooks-${esc(d.enemy_jg_key)}'" style="color:var(--you)">Open the full ${esc(d.enemy_jg)} playbook →</a></div></div>` : '';
    return `<div class="card full" id="cDraft"><h3>Champ select · the game before the game</h3>
      <div class="g2teams">${order.map(team).join('')}</div>
      <h3 style="margin-top:14px">Your setup</h3>
      <div class="tags"><span>Summoners: ${esc(d.summs.join(' + '))}</span><span>Shards: ${esc(d.shards.join(' · '))}</span><span>Build call: <b>${esc(g.rec_build || '—')}</b>${g.rec_why ? ' · ' + esc(g.rec_why) : ''}</span></div>
      <div class="g2runes">${rn}</div>
      <div class="n">Rune numbers are Riot's own end-of-game rune stats.</div>
      ${d.enemy_jg ? `<h3 style="margin-top:14px">The draft by the numbers</h3><div class="tags"><span>Yi vs ${esc(d.enemy_jg)}, your games: <b>${rate(vs.you)}</b></span><span>Plat II Yi junglers: ${rate(vs.plat)}</span><span>Master+ Yi mains: ${rate(vs.master)}</span></div>
      <div class="n">Small samples: treat these as a hint, not a verdict. The game starts at 50% win chance; the chart below shows where it went from here.</div>` : ''}
      ${pb}</div>`;
  }
  function momentsCard(g, D) {
    if (!D.moments.length) return '';
    const L = D.moments.map(m => `<div class="g2mo ${m.good ? '' : 'bad'}" id="g2mo${m.minute}"><h4><span>${m.good ? 'Won it' : 'Lost it'} · minute ${m.minute}</span><span class="${m.good ? 'pos' : 'neg'}">${m.swing > 0 ? '+' : ''}${m.swing}%</span></h4>
      <div class="story"><span class="g2wj">WUJU</span>${esc(m.story)}</div>
      <div class="why"><b>Why: </b>${m.why.map(esc).join(' ')}</div>${m.fix.length ? `<div class="fix">→ ${m.fix.map(esc).join(' ')}</div>` : ''}
      ${typeof CL !== 'undefined' && CL.includes(g.id + '_' + m.minute + '.mp4') ? `<div style="margin-top:6px"><a href="../local_clips/${g.id}_${m.minute}.mp4" target="_blank" style="color:var(--you);font-weight:700">▶ watch it</a></div>` : ''}</div>`).join('');
    const good = D.moments.filter(m => m.good).length, bad = D.moments.length - good;
    return `<div class="card full" id="cMom2"><h3>The swings · ${good} that won it, ${bad} that hurt</h3>${L}
      <div class="n">The biggest jumps and drops in your team's win chance, in game order. The story comes from the game's own kill, objective and tower events; the why and the fix only say what those events show.</div></div>`;
  }
  function objCard(g, D) {
    if (!D.objectives.length && !D.checks.length) return '';
    const row = o => `<tr><td>${mmss(o.t)}</td><td>${esc(o.obj)}</td><td class="${o.ours ? 'pos' : 'neg'}">${o.ours ? (o.smite ? 'You smited' : 'Your team') : 'Them'}</td><td>${esc(o.you)}${o.you_d != null ? ` · ${num(o.you_d)}` : ''}</td><td class="${o.you_d30 > 5000 ? 'neg' : ''}">${o.you_d30 != null ? num(o.you_d30) : '—'}</td><td>${esc(o.jg)}</td></tr>`;
    return `<div class="card full" id="cObj"><h3>Objectives · and the playbook</h3>
      ${D.checks.length ? `<div class="g2hg" style="margin-bottom:10px">${D.checks.map(c => `<div class="g2h"><span class="tg ${c.ok ? 'ok' : 'no'}">${c.ok ? '✓ ON PLAN' : '✗ OFF PLAN'}</span><b>${esc(c.phase)}</b><div style="font-size:13px;margin-top:4px">Playbook: ${esc(c.rule)}</div><div style="font-size:13px;color:var(--dim)">${esc(c.saw)}</div></div>`).join('')}</div>` : ''}
      <table class="g2obj"><tr><th>Time</th><th>Objective</th><th>Who</th><th>You · units from it</th><th>You 30s before</th><th>Their jungler</th></tr>${D.objectives.map(row).join('')}</table>
      <div class="n">Positions come from Riot's once-a-minute snapshots plus your own kills, deaths and smites; "—" means no position close enough in time to be sure. About 1,500 units = one screen.</div></div>`;
  }
  function replayCard(g) {
    const C = R2.rc && R2.rc[g.id];
    if (!C) return `<div class="card" id="cReplay"><h3>Replay check</h3><p style="margin:0;color:var(--dim)">Not run for this game yet. It needs the replay file, and replays only open on the patch they were played on.</p></div>`;
    const chip = m => m.paid ? `<span class="pos">✓ ${m.takedowns.map(x => `${x.kind} on ${esc(x.who)} +${x.dt}s`).join(', ')}</span>` : m.died != null ? `<span class="neg">✗ you died ${m.died}s later</span>` : `<span style="color:var(--dim)">no takedown within 12s</span>`;
    const DQ = { Varus: 'his R is a skillshot: Q goes untargetable through it', Riven: 'her R2 is a skillshot: Q goes untargetable through it', Ezreal: 'his R is a skillshot: Q through it', Jhin: 'his R shots are skillshots: Q through them', Lucian: 'his R is a line of skillshots: Q through it or step sideways', Teemo: 'his R is a mushroom trap: sweep with your red trinket' };
    return `<div class="card full" id="cReplay"><h3>Replay check · your Highlander</h3>
      <div style="font:700 28px var(--display)">${C.r_paid} of ${C.r_total} <span style="font-size:16px;color:var(--dim)">ultimates led to a takedown within 12 seconds</span></div>
      <table style="margin-top:6px"><tr><th>R at</th><th>What followed</th></tr>${C.r.map(m => `<tr><td>${mmss(m.t / 60)}</td><td style="text-align:left">${chip(m)}${m.paid && m.died != null ? ` <span class="neg">· died ${m.died}s later</span>` : ''}</td></tr>`).join('')}</table>
      <h3 style="margin-top:14px">Your deaths · which ults got you</h3>
      ${C.deaths.map(d => `<div class="g2back"><span class="t">${mmss(d.t / 60)}</span><span>${d.ults_hit.length ? d.ults_hit.map(u => `<b class="neg">${esc(u.champ)} R</b> hit you (${num(u.dmg)} damage)${DQ[u.champ] ? ` · <span style="color:#8fe3b8">${DQ[u.champ]}</span>` : ''}`).join('; ') : 'No enemy ult in the death recap.'}${d.enemy_ults_before.length ? ` <span style="color:var(--dim)">· ults used in the 10s before: ${d.enemy_ults_before.map(x => esc(x.champ) + ' (' + x.dt + 's before)').join(', ')}</span>` : ''}</span></div>`).join('')}
      <div class="n">Read straight from the replay: the ult circle on each team frame drops from its ready glow to the cooldown clock the moment an ult is used. "Paid off" = you got a kill or assist within 12 seconds; it can't see a chase that forced a flash, or an R used to escape. Death recap = Riot's list of what damaged you before each death. W and the other buttons aren't on the team frames, so they're still counts only.</div></div>`;
  }
  const STAGES = ['Untrained', 'Learning', 'Building', 'Habit'];
  const stageOf = n => n >= 9 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
  function habitCard(g) {
    const P = R2.prog; if (!P || !g.habits) return '';
    const H = P.habits.filter(h => h.key in g.habits);
    const RG = G.games.filter(x => x.ranked !== false), idx = RG.indexOf(g); // 0 = newest ranked game; habits count ranked only
    if (g.ranked === false) return `<div class="card full" id="cHab2"><h3>Habits · this game (normal draft)</h3><div class="g2hg">${H.map(h => { const did = g.habits[h.key]; return `<div class="g2h"><span class="tg ${did ? 'ok' : 'no'}">${did ? '✓ DID IT' : '✗ MISSED'}</span><b>${esc(h.label.replace(/like elite/i, 'like Master+ Yi mains'))}</b></div>`; }).join('')}</div><div class="n">Normal game: shown here, but habits only count your ranked games, so this one doesn't move the ladder.</div></div>`;
    return `<div class="card full" id="cHab2"><h3>Habits · this game</h3><div class="g2hg">${H.map(h => {
      const did = g.habits[h.key], tr = h.trend, end = tr.length - idx;           // trend is oldest -> newest
      if (end <= 0) return '';
      const last10 = tr.slice(Math.max(0, end - 10), end), n = last10.filter(Boolean).length, s = stageOf(n);
      return `<div class="g2h"><span class="tg ${did ? 'ok' : 'no'}">${did ? '✓ DID IT' : '✗ MISSED'}</span><b>${esc(h.label.replace(/like elite/i, 'like Master+ Yi mains'))}</b>
        <div class="g2ladder ${s === 3 ? 'lk' : ''}">${STAGES.map((x, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div><div class="g2lab">${STAGES.map((x, i) => `<span style="${i === s ? 'color:var(--ink)' : ''}">${x}</span>`).join('')}</div>
        <small style="color:var(--dim)">${n} of the 10 games up to this one</small></div>`;
    }).join('')}</div>
    <div class="n">A habit climbs Untrained (0-3 of 10) → Learning (4-6) → Building (7-8) → Habit (9-10). Every game moves the window by one, so one good game never makes a habit and one bad game never breaks one.</div></div>`;
  }
  function runesCard(D) {
    const r = D.draft.runes.filter(x => x.vals.length);
    if (!r.length) return '';
    return `<div class="card" id="cRunes"><h3>Rune damage</h3>${r.map(x => `<div class="g2r" style="margin:5px 0"><img src="https://ddragon.leagueoflegends.com/cdn/img/${x.icon}" alt=""><b>${esc(x.name)}</b>${x.vals.map(v => ` <em>${num(v[2])} ${esc(v[1])}</em>`).join(' ·')}</div>`).join('')}
      <div class="n">Riot's end-of-game rune stats, whole game. Items don't get a number: Riot's data doesn't split damage by item.</div></div>`;
  }
  function backsCard(g, D) {
    const fb = R2.d.first_back, b0 = D.backs[0];
    return `<div class="card" id="cBacks"><h3>Every trip back</h3>
      ${D.backs.map(b => `<div class="g2back"><span class="t">${mmss(b.t)}</span>${b.items.map(([id, n]) => itemImg(id, n)).join('')}<span class="l ${b.left > 500 ? 'neg' : ''}">${b.left == null ? '' : num(b.left) + ' left'}</span></div>`).join('')}
      ${b0 && fb.n ? `<div class="n"><b>First back:</b> you at ${mmss(b0.t)} (${b0.items.map(x => esc(x[1])).join(', ')}). Master+ Yi mains go around ${mmss(fb.median_min)} and usually buy ${fb.top.slice(0, 3).map(([n, p]) => `${esc(n)} (${p}%)`).join(', ')}.</div>` : ''}
      ${D.sat.map(s => `<div class="g2sat"><b>${num(s.max)} gold sat in your pocket</b> ${s.from}:00–${s.to + 1}:00.${s.next ? ` Next item: <b>${esc(s.next)}</b>${s.next_cost ? ` (${num(s.next_cost)})` : ''}, finished at ${mmss(s.next_at)}.` : ''}${s.enough ? ` <b style="color:#ffd166">That's enough for the whole ${esc(s.next)}.</b>` : ''}${!s.enough && s.could.length ? ` You could already afford: ${s.could.map(x => `${itemImg(x[0], x[1])} ${esc(x[1])} (${num(x[2])})`).join(', ')}.` : ''}
        ${s.busy ? ' <span style="color:var(--dim)">You were fighting or on objectives in that window: if you couldn\'t back, that\'s fine. Spend it on the very next back.</span>' : ' <span style="color:#ffd166">Gold in your pocket does nothing. Back and spend it to push the lead.</span>'}</div>`).join('')}
      <div class="n">"Left" = gold still unspent right after you shopped (worked out from Riot's minute snapshots, so it's close, not exact).</div></div>`;
  }
  const ARMOR = /Steelcaps|Bramble|Thornmail|Randuin|Frozen Heart|Warden|Dead Man|Iceborn|Sunfire|Jak'Sho|Fimbulwinter/i;
  const PEN = /Ruined King|Dominik|Black Cleaver|Serylda|Terminus|Mortal Reminder/i;
  function tradeCard(g, D) {
    const yours = g.build.map(([n, t]) => ({ t, side: 'me', n })), theirs = (g.counters || []).map(([c, n, t, why]) => ({ t, side: 'them', n: `${c}: ${n}`, why, armor: ARMOR.test(n) }));
    const all = [...yours, ...theirs].sort((a, b) => a.t - b.t);
    let armorSeen = false;
    const rows = all.map(x => {
      if (x.side === 'them') { if (x.armor) armorSeen = true; return `<div></div><div class="t">${mmss(x.t)}</div><div class="fo">${esc(x.n)}<br><small style="color:var(--dim)">${esc(x.why)}</small></div>`; }
      const id = idOf(x.n), ans = armorSeen && PEN.test(x.n);
      const swing = D.moments.find(m => m.good && m.minute >= x.t && m.minute - x.t <= 3);
      return `<div class="me">${itemImg(id, x.n)} <b>${esc(x.n)}</b>${ans ? '<br><span class="ans">↳ answers their armor</span>' : ''}${swing ? `<br><span class="ans">next big swing +${swing.swing}% at ${swing.minute}:00</span>` : ''}</div><div class="t">${mmss(x.t)}</div><div></div>`;
    }).join('');
    return `<div class="card" id="cTrade"><h3>The item back-and-forth</h3><div class="g2tl"><div class="me" style="color:var(--you);font-weight:800">YOU</div><div></div><div class="fo" style="font-weight:800">THEM (vs Yi)</div>${rows}</div>
      <div class="n">Their side only lists items that work against Yi (armor, attack-speed slows, untargetable). "Next big swing" means it happened within 3 minutes of the item, not that the item alone won it.</div></div>`;
  }
  let ITEMID = {};
  function idOf(n) { return ITEMID[n] || null; }
  function fullCard(g, D) {
    const F = D.full, M = R2.d.full_master, have = new Set(F.you.map(x => x[1]));
    const recRow = F.rec.map(n => `<span class="${have.has(n) ? '' : 'miss'}">${itemImg(idOf(n), n)}</span>`).join('');
    const legs = F.you.filter(x => !/Boots|Greaves|Treads|Steelcaps|Shoes/.test(x[1]));
    const boots = F.you.find(x => /Boots|Greaves|Treads|Steelcaps|Shoes/.test(x[1]));
    return `<div class="card" id="cFull"><h3>Full build check</h3><div class="g2full">
      <span>Yours</span><div class="row">${F.you.map(([id, n]) => itemImg(id, n)).join('')}</div>
      <span>${esc(F.rec_name || 'Draft call')}</span><div class="row">${recRow}</div>
      <span>Master+ Yi mains</span><div class="row">${M.top.slice(0, 8).map(([n, p]) => `${itemImg(idOf(n), n)}<span class="g2pct">${p}%</span>`).join('')}</div></div>
      <div class="n">Faded = on the draft call but not in your build. Master+ row = how often each item is in their final build (${M.n} games of 30+ min with 5+ items).
      ${boots ? `<br><b>Boots at full build:</b> ${M.noboots_pct}% of those Master+ games ended with no boots: they sold them for a 6th item. With ${legs.length} items, ${legs.length >= 5 ? 'you were at that point: swapping ' + esc(boots[1]) + ' for a 6th item is the move when the game drags on and you have the gold.' : 'you weren\'t there yet: keep the boots until 5 items are done.'}` : ''}</div></div>`;
  }
  let CVM = 'g';
  function curveCard(g) {
    if (!g.curve || !g.curve.me) return '';
    return `<div class="card full" id="cCurve"><h3>Gold + XP · you vs every rank</h3><div class="g2cv">${[['g', 'Gold'], ['x', 'XP']].map(([k, t]) => `<button data-m="${k}" class="${CVM === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <svg id="g2cvSvg" viewBox="0 0 640 260" style="width:100%;height:260px"></svg><div class="g2key" id="g2cvKey"></div><div class="n" id="g2cvSay"></div></div>`;
  }
  const GC = { bronze: '#b0743d', plat: '#4fd3c4', master: '#f0d79a', you: '#8c9dab' };
  function curveWire(g) {
    const sv = q('#g2cvSvg'); if (!sv) return; const C = R2.d.curves;
    document.querySelectorAll('#cCurve .g2cv button').forEach(b => b.onclick = () => { CVM = b.dataset.m; document.querySelectorAll('#cCurve .g2cv button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    function draw() {
      const me = g.curve.me[CVM]; const lines = Object.entries(C).map(([k, v]) => [k, v[CVM], v.label, v.n]);
      const m1 = Math.min(30, Math.max(...me.map(r => r[0]))); const all = lines.flatMap(l => l[1]).concat(me).filter(r => r[0] <= m1);
      const W = Math.max(320, sv.clientWidth || 640), H = 260, L = 48, Rr = 10, T = 10, B = 24; sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const y1 = Math.max(...all.map(r => r[1])) * 1.05, X = m => L + m / m1 * (W - L - Rr), Y = v => T + (1 - v / y1) * (H - T - B);
      let h = ''; const step = y1 > 12000 ? 4000 : 2000;
      for (let v = 0; v <= y1; v += step) h += `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#fff" stroke-opacity=".07"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#8c9dab">${v / 1000}k</text>`;
      for (let m = 0; m <= m1; m += 5) h += `<text x="${X(m)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#8c9dab">${m}:00</text>`;
      const path = rs => rs.filter(r => r[0] <= m1).map((r, i) => (i ? 'L' : 'M') + X(r[0]).toFixed(1) + ',' + Y(r[1]).toFixed(1)).join('');
      lines.forEach(([k, rs]) => h += `<path d="${path(rs)}" fill="none" stroke="${GC[k]}" stroke-width="2" stroke-dasharray="${k === 'you' ? '3 4' : ''}" opacity=".9"/>`);
      h += `<path d="${path(me)}" fill="none" stroke="#4fb4ff" stroke-width="3.5"/>`;
      sv.innerHTML = h;
      q('#g2cvKey').innerHTML = `<span><i style="background:#4fb4ff;height:4px"></i>This game</span>` + lines.map(([k, rs, lb, n]) => `<span><i style="background:${GC[k]}"></i>${esc(lb)} (${n} games)</span>`).join('');
      const at = (rs, m) => (rs.find(r => r[0] === m) || [])[1];
      const say = [10, 15].map(m => { const v = at(me, m); if (v == null) return ''; const beat = lines.filter(([k, rs]) => k !== 'you' && at(rs, m) != null && v >= at(rs, m)).map(l => l[2]); const lost = lines.filter(([k, rs]) => k !== 'you' && at(rs, m) != null && v < at(rs, m)).map(l => l[2]);
        return `<b>${m}:00</b> ${num(v)} ${CVM === 'g' ? 'gold' : 'XP'}: ${beat.length ? 'ahead of ' + beat.join(', ') : 'behind everyone'}${lost.length && beat.length ? '; behind ' + lost.join(', ') : ''}.`; }).join(' ');
      q('#g2cvSay').innerHTML = say + ' Medians, minute by minute. Gold and XP that stay above a group\'s line mean you scale like that group; climbing above it is how you speed the win up instead of waiting for late game.';
    }
    draw();
  }

  /* ---------- wording: say who "elite" is, and what W / R really measure ---------- */
  function words(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const N = [];
    while (w.nextNode()) N.push(w.currentNode);
    N.forEach(n => { n.nodeValue = n.nodeValue.replace(/elite Yi players/g, 'Master+ Yi mains').replace(/[Ee]lite Yi median/g, 'Master+ Yi median').replace(/vs elite Yi/g, 'vs Master+ Yi mains').replace(/\bElite @/g, 'Master+ @').replace(/elite Master Yi/g, 'Master+ Yi').replace(/\belite\b/g, 'Master+').replace(/\bElite\b/g, 'Master+'); });
  }
  function castsText() {
    const c = q('#cCasts'); if (!c) return;
    c.querySelector('h3').textContent = 'Your buttons · casts per minute';
    const lb = { Q: 'Q · Alpha Strike', W: 'W · auto-reset', E: 'E · Wuju Style', R: 'R · Highlander' };
    c.querySelectorAll('.bar > b').forEach(b => { if (lb[b.textContent]) b.textContent = lb[b.textContent]; });
    const n = c.querySelector('.n');
    const dn = q('#cDodge .n'); if (dn) dn.insertAdjacentHTML('beforeend', ' Riot counts dodges but not which spell you dodged; the replay check reads every enemy ult and shows which ones hit you when you died.');
    if (n) n.insertAdjacentHTML('beforeend', `<br><b>W:</b> Meditate resets your auto attack. One extra auto can decide a fight, so you want it as often as the best Yi mains. <b>R:</b> this counts presses, not payoff. Whether each R got you something is in the replay check below.`);
  }

  /* ---------- regroup ---------- */
  const SECTIONS = [
    ['Champ select', ['cDraft']],
    ['How the game went', ['cWin', 'cMom2', 'cMom', 'gFind']],
    ['Objectives + playbook', ['cObj']],
    ['Habits', ['cHab2', 'cDeaths']],
    ['Your hands', ['cSkills', 'cCasts', 'cReplay', 'cDodge']],
    ['Damage', ['cDmg', 'cRunes']],
    ['Items', ['cBackStart', 'cBuild', 'cBacks', 'cTrade', 'cFull', 'cItems']],
    ['Scaling', ['cEcon', 'cScale', 'cCurve']],
    ['More stats', ['cStats', 'cPings']]];
  const _show = window.show;
  window.show = show = function (i) {
    _show(i);
    if (!R2.d) return;
    if (!Object.keys(ITEMID).length && R2.d.item_ids) ITEMID = R2.d.item_ids;
    const g = G.games[i], D = R2.d.games[g.id], body = q('#body'); if (!D || !body) return;
    const mk = h => { const t = document.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
    const add = [draftCard(g, D), momentsCard(g, D), objCard(g, D), habitCard(g), replayCard(g), runesCard(D), backsCard(g, D), tradeCard(g, D), fullCard(g, D), curveCard(g)].filter(Boolean).map(mk);
    const pool = {}; add.forEach(e => pool[e.id] = e);
    ['cWin', 'cMom', 'gFind', 'cDeaths', 'cSkills', 'cCasts', 'cDodge', 'cDmg', 'cBuild', 'cItems', 'cEcon', 'cScale', 'cStats', 'cPings'].forEach(id => { const e = document.getElementById(id); if (e) pool[id] = e; });
    // the old 3-moment card stays, folded under the new one
    if (pool.cMom) { const d = document.createElement('details'); d.className = 'g2old card full'; d.id = 'cMomOld'; d.innerHTML = '<summary>Micro → macro → enemy view for the 3 biggest swings (detail)</summary>'; d.appendChild(pool.cMom); pool.cMom.classList.remove('card'); pool.cMom = d; }
    if (pool.cDmg) { pool.cDmg.querySelector('h3').textContent = 'Damage sources'; dmgIcons(pool.cDmg); }
    if (pool.cBuild) pool.cBuild.classList.add('full');
    const head = q('#gHead'); body.innerHTML = ''; body.appendChild(head);
    if (g.ranked === false && head && !head.querySelector('.g2nd')) { const t = document.createElement('span'); t.className = 'g2nd'; t.textContent = 'NORMAL DRAFT · not counted in habits'; t.style.cssText = 'display:inline-block;margin:6px 0;padding:3px 9px;border-radius:6px;background:#2a1a45;color:#d8b8ff;font:800 11px var(--mono);letter-spacing:.08em'; head.prepend(t); }
    SECTIONS.forEach(([name, ids]) => {
      const cards = ids.map(id => pool[id]).filter(Boolean); if (!cards.length) return;
      const h = document.createElement('h2'); h.className = 'sec'; h.textContent = name; h.style.marginTop = '18px'; body.appendChild(h);
      const gr = document.createElement('div'); gr.className = 'grid'; cards.forEach(c => gr.appendChild(c)); body.appendChild(gr);
    });
    const E = typeof X !== 'undefined' && X && X.games[g.id], wc = q('#cWin svg');
    if (E && wc && D.moments.length) { const t = document.createElement('div'); t.innerHTML = chart(E.wp, D.moments.map(m => ({ minute: m.minute, swing: m.swing })), E.end); wc.replaceWith(t.firstElementChild); }
    castsText(); words(body); curveWire(g);
  };
  function dmgIcons(card) {
    const S = R2.d.yi_spells, sp = k => S.find(s => s.k === k) || {};
    const map = [[/Wuju/, 'E'], [/Alpha/, 'Q'], [/Double Strike/, 'P'], [/Meditate/, 'W'], [/Highlander/, 'R']];
    card.querySelectorAll('.bar > b').forEach(b => {
      const t = b.textContent; let img = '';
      const m = map.find(([re]) => re.test(t));
      if (m) { const s = sp(m[1]); img = `${DD()}${s.passive ? 'passive' : 'spell'}/${s.img}`; }
      else if (/Smite/.test(t)) img = `${DD()}spell/SummonerSmite.png`;
      if (img) b.innerHTML = `<img src="${img}" alt="" style="width:20px;height:20px;border-radius:4px;vertical-align:middle;margin-right:5px">` + esc(t.replace(/^[QWER] · /, '').replace(/\(true dmg\)/, '(true)'));
    });
    const n = card.querySelector('.n'); if (n) n.textContent = n.textContent.replace("Per-item damage isn't in Riot's data.", "Per-item damage isn't in Riot's data; rune damage is in the next card.");
  }
})();
