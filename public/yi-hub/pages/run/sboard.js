/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub + Zyra Hub
   File:         yi-hub\pages\run\sboard.js  and  duo\zyra-hub\sboard.js (same file)
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (v13: death map restyled; v12: improvement tracker + what-wins tiles restyled; v11: forecast box restyled; v10: How-to-do-it steps open the trainer with the target loaded; v9: vs AI drills; v8: practice -> ranked track; v7: lever = one line in the box, details + its own steps in Coaching; v6: biggest lever, from your games; v5: lead restyled; v4: views loop around; v3: action first, COACHING panel per stat from your own games; v2: explains + row tabs)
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
    deaths: ['Times you died. The cheapest win in the game: every death you skip is gold and time you keep.', 'Back at 1/3 HP, and never walk forward with 2+ enemies missing.'],
    assists: ['Kills you helped with.', ZY ? 'Land E or R in fights and you get these for free.' : 'Show up to fights your lanes start.'],
    kda: ['(Kills + assists) ÷ deaths. Mostly a result of the other stats.', 'Fix deaths and it climbs by itself.'],
    kp: ['Share of your team\'s kills you were part of. On its own it barely changes who wins.', 'Be at the big fights, skip the pointless ones.'],
    dpm: ['Damage to champions per minute.', ZY ? 'Plants do most of it. Seed under every fight.' : 'Stay in fights longer by not dying first.'],
    dshare: ['Your share of your team\'s champion damage. It goes up when your team does less, so it\'s context only.', 'Don\'t chase it: chase damage per minute instead.'],
    ccm: ['Seconds of crowd control you land per minute.', ZY ? 'Land E on the carry, not the tank.' : 'Context only for Yi: ignore it.'],
    takenm: ['Damage you take per minute. Lower is better: taking less means you\'re positioned well.', 'Stand behind your front line and don\'t walk into fog.'],
    d15: ['Deaths before 15:00.', 'Early deaths hand the enemy lane and jungle the game. Two or fewer.'],
    solo: ['Deaths with no enemy needing help.', 'A solo death is a mistake you made alone: face-checks and bad trades.'],
    deadp: ['Share of the game spent dead, one of the strongest win signals. Late deaths cost the most.', 'Stay alive after 20 minutes: never face-check late.'],
    life: ['Your longest time alive in one stretch.', 'Long lives mean you stayed useful. Back before you\'re low, not after.'],
    gpm: ['Gold earned per minute.', ZY ? 'Poke with Q to finish the support quest, then take objectives.' : 'Full clears, no idle time, take every free camp.'],
    cspm: ['Minions and monsters per minute.', ZY ? 'Supports shouldn\'t farm much. Leave the wave to your ADC.' : 'Never walk past a camp that is up.'],
    cs10: [ZY ? 'CS at 10 minutes. Low is normal for a support.' : 'CS at 10 minutes.', ZY ? 'Leave the wave to your ADC.' : 'A clean full clear plus scuttle puts you on target.'],
    g10: ['Total gold at 10 minutes.', 'Early gold comes from clean farm and not dying.'],
    g15: ['Total gold at 15 minutes, the best single read of how the early game went.', 'No idle time and no early deaths.'],
    gd15: [`Your gold minus ${OPP}'s at 15. Being ahead at 15 wins most games.`, 'Don\'t give them free gold by dying.'],
    xd15: [`Your XP minus ${OPP}'s at 15.`, ZY ? 'Stay in lane for the XP. Roam only when the wave is pushed.' : 'Levels win early skirmishes. Farm while you path, don\'t wander.'],
    lv15: ['Your level at 15 minutes. It comes from XP.', 'Stay near minions and camps.'],
    l6: ['When you hit level 6. Earlier ult = earlier kill threat.', 'Don\'t leave XP behind: stay on camps or in lane until 6.'],
    fitem: ['When you finish your first big item. Earlier = earlier power spike.', 'Back with enough gold for a full component.'],
    vspm: [ZY ? 'Vision score per minute: wards placed, wards cleared, seeds that spot people.' : 'Vision score per minute. Helpful for a jungler but not a win stat.', ZY ? 'A ward every minute and a control ward every back.' : 'Sweep before you gank; don\'t chase the number.'],
    wpm: ['Wards placed per minute (Zyra seeds not counted). On its own it barely changes who wins at this level.', 'Ward where the next fight or objective is, not for the number.'],
    wkm: ['Enemy wards cleared per minute.', 'Clear their river and drake wards before an objective.'],
    cw: ['Control wards bought per game.', 'One on every back. Drop it at the next objective.'],
    w15: ['Wards placed before 15:00.', 'River and drake wards before 3:00 and 6:00 are the ones that matter.'],
    fdrake: ['How often your team takes the first drake.', 'Part of the win condition. Ward the pit a minute before it spawns.'],
    fgrubs: ['How often your team takes the first grubs.', 'Free tower damage early. Take them when bot or top is pushed.'],
    drakes: ['Drakes your team takes per game, a strong win signal.', 'Rotate to every drake when your lanes have priority.'],
    objm: ['Damage to objectives (drakes, grubs, towers) per minute, a strong win signal.', 'Hit an objective whenever the map is safe.'],
    towm: ['Damage to towers per minute.', 'Towers win games. After a kill, hit the tower instead of backing.'],
    fb: ['How often you were part of first blood.', 'Nice when it happens, but don\'t force it.'],
    jcs8: ['Jungle camps farmed by 8:00.', 'Full clear, then go straight into your second clear: no wandering after the first gank.'],
    cs15: ['Minions and monsters by 15:00.', 'Take every camp on its timer and clear side waves your lanes leave.'],
    lvl4: ['When you hit level 4.', 'Finish your full clear by 3:15 so level 4 comes right after.'],
    back: ['When you first go back to the shop.', 'Back after your clear on a full-component amount, not with a half-empty pocket.'],
    jcs10: ['Jungle camps farmed by 10:00.', 'A full clear by 3:15 then no idle time.'],
    invade: ['Camps you took from their jungle.', 'Take their camps when you know he is on the other side.'],
    scut: ['Scuttle crabs you took.', 'First scuttle is a 2v2 fight: go when your lanes have push.'],
    hsm: ['Heals and shields on teammates per minute. Zyra doesn\'t heal, so it mostly reflects the champion.', 'Ignore it on Zyra.'],
    quest: ['When you finish the support item quest.', 'Earlier is better: poke and last-hit with Q.']
  };
  /* 2-3 concrete steps per stat for the Coaching panel (falls back to the one-line action) */
  const STEPS = {
    deaths: ['Before any fight, check the minimap: if 2+ enemies are missing, don\'t walk forward.', 'Back with 1/3 HP instead of staying for one more wave or camp.', ZY ? 'After you land E, step back behind your ADC instead of chasing.' : 'Don\'t chase past the river without vision.'],
    d15: ['Ward the river bush on your side before 3:00.', ZY ? 'When their jungler is missing, stand behind your ADC, not in the bush.' : 'Don\'t invade without knowing where their jungler is.', 'If you die once early, play the next 3 minutes safe.'],
    deadp: ['Deaths late in the game cost the most: after 20 minutes, never face-check.', 'Back early instead of dying with gold in your pocket.', 'Respawn timers grow every level: one late death can lose a baron.'],
    solo: ['Never walk into fog alone. Send a seed or ward first.', 'If you are ahead, push only while the enemy is shown on the map.', 'Count enemy summoners before you trade.'],
    gd15: ['Skip early deaths: each one hands him a bounty and you lose farm while dead.', ZY ? 'Poke with Q every time she walks up to finish the support quest.' : 'Full clear, then take the scuttle on the side your lanes push.', 'Back on a good timer (full wave crashed, camps cleared), not when you\'re desperate.'],
    xd15: ['Stay near minions or camps: XP only comes when you\'re close.', ZY ? 'Roam only when the wave is pushed into their tower.' : 'Don\'t walk across the map with nothing to do.', 'Dying is the biggest XP loss of all.'],
    g15: ['No idle time: always farming, fighting or walking to an objective.', 'Back with a purpose: buy a full component.', 'Don\'t die before 15.'],
    gpm: [ZY ? 'Finish the support quest early with Q poke.' : 'Clear camps on cooldown.', 'Take towers after you win a fight instead of backing.', 'Stay alive: dead players earn nothing.'],
    cspm: ['Take every camp on its respawn timer.', 'Clear the wave on your way when a lane is empty.', 'Don\'t wait in bushes doing nothing.'],
    jcs8: ['Practise your full clear until it\'s under 3:15.', 'Reset camps on their timers: they respawn 2:15 after you take them.', 'Gank only when a lane is set up; otherwise farm.'],
    cs15: ['Take every camp on its respawn timer.', 'Clear a side wave when a lane is empty.', 'Don\'t die: deaths cost the most farm.'],
    lvl4: ['Learn one clear route and repeat it until it\'s automatic.', 'Smite the third camp of your clear to save time.'],
    back: ['Back after clearing your camps, not mid-route.', 'Walk back to the camps that will be up when you return.'],
    jcs10: ['Practise your full clear until it\'s under 3:15.', 'Take the scuttle on the side your lanes push.', 'Never leave a camp up when you pass it.'],
    dpm: [ZY ? 'Seed under every fight: plants do most of your damage.' : 'Stay in fights longer by not diving first.', ZY ? 'Use R where the enemy team is grouped, not on one person.' : 'Hit the closest target, don\'t chase the backline.'],
    kda: ['This follows the others: fix deaths first and it climbs on its own.'],
    assists: [ZY ? 'Land E on whoever your ADC is hitting.' : 'Show up to fights your lanes start.', 'Group for drakes and towers.'],
    vspm: ['A ward every minute, a control ward every back.', 'Clear their river ward before every drake.', ZY ? 'Seeds in lane bushes count: use them.' : 'Sweep before you gank.'],
    wpm: ['Place a ward each time your trinket is up.', 'Ward where the next objective is, not where you are.'],
    wkm: ['Buy a control ward every back and put it at the next objective.', 'Sweep the drake bush 1 minute before drake.'],
    cw: ['Buy one every back, even with spare gold of 75.', 'Put it in the river by drake or herald.'],
    w15: ['Ward river at 2:45 and again at 5:30.', 'Ward their jungle entrance when your lane is pushed.'],
    drakes: ['Rotate to every drake with lane priority.', 'Ward the pit a minute before it spawns.', 'Don\'t start a drake if their jungler is shown near you.'],
    objm: ['After a won fight, hit an objective before backing.', 'Group with your team for drakes and towers.'],
    towm: ['After a kill, hit the tower instead of recalling.', 'Push side waves into towers when the map is safe.'],
    fdrake: ['Ward the drake pit at 4:00.', 'Push your lane before 5:00 so you can move first.'],
    quest: ['Poke with Q and auto when she walks up: each hit counts toward the quest.', 'Don\'t miss last hits that your ADC can\'t take.'],
    l6: ['Stay in lane or on camps for the XP until 6.', 'Don\'t die before 6.'],
    fitem: ['Back with enough gold for a full component, not one small item.', 'Don\'t die with gold.']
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
  #sbPop .sbDo,#sbCoach .sbDo{margin:2px 0 8px;padding:7px 10px;border-radius:8px;background:color-mix(in srgb,${C} 14%,transparent);border-left:3px solid ${C};color:#fff;font-weight:700;font-size:13.5px}
  #sbPop .sbDo span,#sbCoach .sbDo span{display:block;font:800 10px Consolas,monospace;letter-spacing:.16em;color:${C};margin-bottom:2px}
  #sbPop .sbCo{margin-top:10px;border:1.5px solid ${C2};background:none;color:${C2};border-radius:6px;padding:4px 12px;font:800 11px Consolas,monospace;letter-spacing:.12em;cursor:pointer}#sbPop .sbCo:hover{background:${C2};color:#0a0a0a}
  #sbCoach{position:fixed;z-index:2147483100;right:24px;top:90px;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 120px);overflow-y:auto;padding:16px 18px;border-radius:14px;background:#0b0f14f8;border:1.5px solid ${C2};box-shadow:0 14px 40px #000d,0 0 18px ${C2}44;font:500 13.5px/1.5 system-ui,sans-serif;color:#d6dde3}
  #sbCoach h6{margin:0 0 8px;font:800 14px Consolas,monospace;letter-spacing:.12em;color:${C2}}#sbCoach b{color:#fff}#sbCoach p{margin:6px 0}#sbCoach ol{margin:4px 0 6px;padding-left:20px}#sbCoach li{margin:4px 0}
  #sbCoach .sm{font-size:12px;color:#8d97a6}#sbCoach .x{position:absolute;top:8px;right:10px;border:0;background:none;color:#8d97a6;font:700 15px system-ui;cursor:pointer}
  #sbPop .sbEx{margin-top:9px;padding-top:8px;border-top:1px solid #ffffff14;font-size:12.5px;color:#d6dde3}#sbPop .sbEx span{display:block;font:800 10.5px Consolas,monospace;letter-spacing:.16em;color:${C2};margin-bottom:3px}#sbPop .sbEx b{color:#fff;font-weight:600}
  .sbRow > .wjGlow,.sbRow.zyGlow{box-shadow:none!important;outline:0!important}.sbRow > .wjGlow{display:none!important}
  /* "Why your lead at 15" in the card style (TJ, Dec 7) */
  #leadWhy.lwUp{border:2px solid var(--lc)!important;border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,var(--lc) 9%,#10151c),#0e1319)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--lc) 25%,transparent),0 8px 26px color-mix(in srgb,var(--lc) 18%,transparent)}
  #leadWhy .lwHero{display:grid;grid-template-columns:auto 1fr auto;gap:6px 18px;align-items:center;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #ffffff12}
  #leadWhy .lwHero .big{font:800 48px/1 "Barlow Condensed",system-ui,sans-serif;color:var(--lc);text-shadow:0 0 16px color-mix(in srgb,var(--lc) 50%,transparent)}
  #leadWhy .lwHero .tg{display:inline-block;margin-bottom:4px;padding:3px 10px;border-radius:999px;background:var(--lc);color:#07090c;font:800 11.5px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}
  #leadWhy .lwHero .gl{font:700 13.5px system-ui,sans-serif;color:var(--lc)}#leadWhy .lwHero .sub{font-size:12.5px;color:#9aa6b6;margin-top:2px}
  #leadWhy .lwHero .do{grid-column:1/-1;padding:7px 11px;border-radius:8px;background:color-mix(in srgb,var(--lc) 14%,transparent);border-left:3px solid var(--lc);color:#fff;font-weight:700;font-size:14px}
  #leadWhy .lwHero .do small{display:block;margin-top:4px;font:500 12.5px/1.45 system-ui,sans-serif;color:#c9d1dc}
  #leadWhy .lwHero .do span{display:block;font:800 10px Consolas,monospace;letter-spacing:.16em;color:var(--lc);margin-bottom:2px}
  #leadWhy .lwHero .co{border:1.5px solid ${C2};background:none;color:${C2};border-radius:6px;padding:5px 12px;font:800 11px Consolas,monospace;letter-spacing:.12em;cursor:pointer;white-space:nowrap}#leadWhy .lwHero .co:hover{background:${C2};color:#0a0a0a}
  #leadWhy.lwUp h3{font-size:15px!important;color:#c9d1dc}
  #leadWhy.lwUp .lwt{height:14px!important;border-radius:7px!important;background:#1a2230!important;overflow:visible}
  #leadWhy.lwUp .lwt i{border-radius:7px;box-shadow:0 0 10px currentColor;filter:saturate(1.2)}
  #leadWhy.lwUp .lwr>b{display:inline-block;justify-self:end;padding:2px 9px;border-radius:999px;border:1.5px solid currentColor;background:color-mix(in srgb,currentColor 12%,transparent);font-weight:800}
  #leadWhy.lwUp .lwe{display:inline-block;float:right;margin-top:8px;padding:4px 12px;border-radius:999px;border:1.5px solid currentColor;font:800 15px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em}
  #leadWhy.lwUp .lwc>div:after{content:"";display:block;clear:both}
  #leadWhy.lwUp .lwp>div{border:2px solid var(--tc,#2a3442);background:linear-gradient(180deg,color-mix(in srgb,var(--tc,#2a3442) 12%,#121a22),#0f141b)!important;box-shadow:0 0 12px color-mix(in srgb,var(--tc,#000) 22%,transparent)}
  #leadWhy.lwUp .lwp>div>b{color:var(--tc)!important;font-size:30px!important;text-shadow:0 0 10px color-mix(in srgb,var(--tc) 45%,transparent)}
  @media (max-width:760px){#leadWhy .lwHero{grid-template-columns:1fr}#leadWhy .lwHero .big{font-size:40px}}
  .tk{grid-column:1/-1;margin-top:2px;padding:10px 12px;border:1px solid #ffffff14;border-radius:10px;background:#0b1016}
  .tk .tkSteps{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font:800 11px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5d6876}
  .tk .tkSteps span{padding:4px 9px;border-radius:999px;border:1.5px solid #2a3442}.tk .tkSteps span.on{border-color:${C};color:#07090c;background:${C};box-shadow:0 0 10px ${C}77}
  .tk .tkSteps span.done{border-color:#3ed492;color:#3ed492}.tk .tkSteps b{color:#5d6876}
  .tk .tkT{margin:8px 0 6px;font:600 13px system-ui,sans-serif;color:#c9d1dc}.tk .tkT b{color:#fff}
  .tk .tkRow{display:grid;grid-template-columns:62px 1fr 40px;gap:8px;align-items:center;margin:4px 0}.tk .tkRow small{font:700 11px system-ui,sans-serif;color:#9aa6b6}.tk .tkRow small:last-child{text-align:right;color:#fff}
  .tk .tkBar{display:grid;grid-template-columns:repeat(10,1fr);gap:3px}.tk .tkBar i{height:12px;border-radius:3px;background:#1b2330;border:1px solid #2a3442}
  .tk .tkBar i.h{background:#3ed492;border-color:#3ed492;box-shadow:0 0 8px #3ed49288}.tk .tkBar i.m{background:color-mix(in srgb,${RED} 25%,#1b2330);border-color:${RED}}
  .tk .tkBar i.need{outline:2px dashed ${C};outline-offset:1px}.tk .tkBar.dim{opacity:.4}
  .tk p{margin:6px 0 0;font:500 12.5px/1.45 system-ui,sans-serif;color:#c9d1dc}.tk p b{color:#fff}.tk p.sm{color:#9aa6b6;font-size:12px}
  .tk .tkDr{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tk .tkDr a{padding:4px 11px;border-radius:999px;border:1.5px solid ${C};color:${C};text-decoration:none;font:800 11.5px system-ui,sans-serif}.tk .tkDr a:hover{background:${C};color:#07090c}
  .tk .tkSoon{padding:4px 11px;border-radius:999px;border:1.5px dashed #5d6876;color:#9aa6b6;font:700 11.5px system-ui,sans-serif}
  #sbDrills{margin:0 0 12px;padding:10px 12px;border:1px solid #ffffff14;border-radius:12px;background:#0b1016}
  #sbDrills .drH{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;font:500 12px/1.4 system-ui,sans-serif;color:#9aa6b6}#sbDrills .drH b{font:800 12px Consolas,monospace;letter-spacing:.14em;color:${C2}}#sbDrills .drH span b{font:inherit;color:#fff}
  #sbDrills .drL{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
  #sbDrills .drC{flex:1 1 200px;max-width:280px;padding:8px 10px;border-radius:10px;border:1.5px solid ${C2}77;background:#10141c}#sbDrills .drC.pass{border-color:#3ed492;box-shadow:0 0 12px #3ed49255}
  #sbDrills .drC.sug{border-style:dashed}#sbDrills .drT{display:flex;justify-content:space-between;font:800 12px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#e8efe9}
  #sbDrills .drT button{border:0;background:none;color:#8d97a6;cursor:pointer}#sbDrills .drG{font:500 11.5px system-ui,sans-serif;color:#9aa6b6;margin:3px 0}#sbDrills .drG b{color:#fff}
  #sbDrills .drB{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin:5px 0}#sbDrills .drB i{height:11px;border-radius:3px;background:#1b2330;border:1px solid #2a3442}
  #sbDrills .drB i.h{background:#3ed492;border-color:#3ed492}#sbDrills .drB i.m{background:color-mix(in srgb,${RED} 25%,#1b2330);border-color:${RED}}
  #sbDrills .drS{font:700 11.5px system-ui,sans-serif;color:#c9d1dc}#sbDrills .drC.pass .drS{color:#3ed492}#sbDrills .drE{font:500 12.5px system-ui,sans-serif;color:#9aa6b6;padding:6px 0}
  #sbDrills button[data-add],.tk .tkAdd{margin-top:6px;border:1.5px solid ${C2};background:none;color:${C2};border-radius:999px;padding:4px 11px;font:800 11.5px system-ui,sans-serif;cursor:pointer}
  #sbDrills .drF{margin-top:6px;font:500 11px system-ui,sans-serif;color:#6b7686}
  #sbPop .sbDr{margin:10px 0 0 6px;border:1.5px solid #3ed492;background:none;color:#3ed492;border-radius:6px;padding:4px 12px;font:800 11px Consolas,monospace;letter-spacing:.1em;cursor:pointer}#sbPop .sbDr.on{background:#3ed492;color:#07090c}
  #sbCoach .sbTr{margin:5px 0 2px;border:1.5px solid #3ed492;background:#3ed4921a;color:#3ed492;border-radius:999px;padding:4px 12px;font:800 11.5px system-ui,sans-serif;cursor:pointer}#sbCoach .sbTr:hover{background:#3ed492;color:#07110a}#sbCoach .sbTrP{font-size:12px;color:#c9d1dc}
  /* forecast box in the card style (TJ, Dec 7) */
  #fcBox.fcUp{border:2px solid ${C}!important;border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,${C} 7%,#10151c),#0e1319)!important;box-shadow:0 0 0 1px ${C}33,0 8px 26px ${C}22}
  #fcBox .fcHero{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #ffffff12}
  #fcBox .fcHero .now{font:800 40px/1 "Barlow Condensed",system-ui,sans-serif;color:#c9d1dc}#fcBox .fcHero .arr{font:800 26px/1 system-ui;color:#5d6876}
  #fcBox .fcHero .best{font:800 48px/1 "Barlow Condensed",system-ui,sans-serif;color:${C};text-shadow:0 0 16px ${C}88}
  #fcBox .fcHero .tg{display:inline-block;padding:3px 10px;border-radius:999px;background:${C};color:#07090c;font:800 11.5px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}
  #fcBox .fcHero .sub{flex-basis:100%;font:500 12.5px/1.45 system-ui,sans-serif;color:#9aa6b6}#fcBox .fcHero .sub b{color:#fff}
  #fcBox.fcUp .fct>div:not(.fh){border:1px solid #ffffff10}
  #fcBox.fcUp .fct>div:not(.fh)>b:nth-of-type(1){justify-self:end;padding:1px 10px;border-radius:999px;border:1.5px solid currentColor;background:color-mix(in srgb,currentColor 12%,transparent);font-weight:800}
  #fcBox.fcUp .ftk{height:14px!important;border-radius:7px!important;background:#1a2230!important}
  #fcBox.fcUp .ftk i{border-radius:7px;box-shadow:0 0 10px currentColor}
  #fcBox.fcUp .fr>b em{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;border:1.5px solid #3ed492;color:#3ed492;font-style:normal;font-weight:800;font-size:12px}
  #fcBox.fcUp .fr.all{padding:6px 8px;border-radius:10px;border:1.5px solid ${C}66;background:${C}0f}
  #fcBox.fcUp .fr.all>b{color:${C};font-size:15px}
  /* improvement tracker + what-wins tiles in the card style (TJ, Dec 7) */
  #impBox.imUp{border:2px solid ${C}!important;border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,${C} 6%,#10151c),#0e1319)!important;box-shadow:0 0 0 1px ${C}33,0 8px 26px ${C}1f}
  #impBox.imUp .imp-w>div>b{font-size:30px!important;text-shadow:0 0 12px currentColor}
  #impBox.imUp .lg{border:2px solid var(--lgc,#2a3442)!important;border-radius:14px;box-shadow:0 0 14px color-mix(in srgb,var(--lgc,#000) 25%,transparent)}
  #impBox.imUp .lg-r span{border-width:2px!important;font-weight:700;box-shadow:0 0 10px color-mix(in srgb,currentColor 30%,transparent)}
  #impBox.imUp .ig{border:2px solid var(--ic,#2a3442)!important;border-left-width:2px!important;border-radius:14px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--ic,#2a3442) 11%,#121a22),#0f141b)!important;box-shadow:0 0 16px color-mix(in srgb,var(--ic,#000) 22%,transparent)}
  #impBox.imUp .ig .iv b{color:var(--ic)!important;text-shadow:0 0 10px color-mix(in srgb,var(--ic) 40%,transparent)}
  #impBox.imUp .ig .iv b.t{color:#fff!important;padding:0 8px;border-radius:999px;border:1.5px solid ${C};text-shadow:none}
  #impBox.imUp .ig .gbt{height:12px!important;border-radius:6px!important}
  #impBox.imUp .ig .gbf{border-radius:6px;box-shadow:0 0 10px var(--ic)}
  #impBox.imUp .ig .gbs b{display:inline-block;padding:1px 9px;border-radius:999px;border:1.5px solid var(--ic);color:var(--ic)!important;background:color-mix(in srgb,var(--ic) 12%,transparent)}
  #impBox.imUp .ig.top{box-shadow:0 0 0 1px var(--ic),0 0 24px color-mix(in srgb,var(--ic) 45%,transparent)!important}
  #impBox.imUp .ig.top .ih h4::after{content:" ★";color:var(--ic)}
  #wwTiles.wwUp>div{border:2px solid ${C}66!important;border-radius:14px!important;background:linear-gradient(180deg,color-mix(in srgb,${C} 9%,#10151c),#0f141b)!important;box-shadow:0 0 14px ${C}22}
  #wwTiles.wwUp>div>b{color:${C}!important;text-shadow:0 0 12px ${C}88}
  #wwTiles.wwUp>div>em{display:inline-block;margin-top:4px;padding:1px 9px;border-radius:999px;border:1.5px solid ${RED};color:${RED}!important;background:color-mix(in srgb,${RED} 10%,transparent);font-style:normal;font-weight:700}
  /* death map in the card style (TJ, Dec 7) */
  #dmBox.dmUp{border:2px solid ${C}!important;border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,${C} 6%,#10151c),#0e1319)!important;box-shadow:0 0 0 1px ${C}33,0 8px 26px ${C}1f}
  #dmBox.dmUp .dm-h h3{color:${C}!important;text-shadow:0 0 12px ${C}66;letter-spacing:.08em}
  #dmBox.dmUp .dm-ch button.on,#dmBox.dmUp .dm-pre button.on{border:1.5px solid ${C}!important;background:color-mix(in srgb,${C} 18%,#0b1016)!important;color:#fff!important;box-shadow:0 0 10px ${C}55}
  #dmBox.dmUp .dm-hist i.on{background:linear-gradient(180deg,${RED},${C})!important;box-shadow:0 0 8px ${RED}66}
  #dmBox.dmUp #dmLbl{color:${C}!important;text-shadow:0 0 10px ${C}77}
  #dmBox.dmUp .dm-mw svg.dm-m{border:2px solid ${C}88;border-radius:14px;box-shadow:0 0 18px ${C}2e}
  #dmBox.dmUp .dm-big{font:800 24px/1.2 "Barlow Condensed",Inter,sans-serif!important;color:#fff!important}
  #dmBox.dmUp .dm-big::first-line{color:${RED};text-shadow:0 0 12px ${RED}55}
  #dmBox.dmUp .dm-tip{position:relative;padding:10px 12px 10px 12px;border:2px solid ${C};border-radius:12px;background:color-mix(in srgb,${C} 10%,#0d1218);color:#fff!important;font-weight:600;box-shadow:0 0 14px ${C}33}
  #dmBox.dmUp .dm-tip::before{content:"DO THIS";display:block;margin-bottom:4px;font:800 11px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.14em;color:${C}}
  #dmBox.dmUp .dmGoal{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 14px;padding:8px 12px;border:1.5px solid var(--gc);border-radius:12px;background:color-mix(in srgb,var(--gc) 9%,#0d1218);font:500 13px/1.4 system-ui,sans-serif;color:#c9d1dc}
  #dmBox.dmUp .dmGoal b{color:var(--gc)}#dmBox.dmUp .dmGoal .pl{padding:1px 9px;border-radius:999px;border:1.5px solid var(--gc);color:var(--gc);font-weight:800;font-size:12px}
  #dmBox.dmUp .dmGoal button{margin-left:auto;border:1.5px solid ${C};background:transparent;color:${C};border-radius:999px;padding:3px 11px;font:800 11.5px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.1em;cursor:pointer}
  #dmBox.dmUp .dmGoal button:hover{background:${C};color:#07090c}
  #dmBox.dmUp .dm-spot,#dmBox.dmUp .dm-how{border:1.5px solid #ffffff14;border-radius:12px!important}
  #dmBox.dmUp .dm-spot i,#dmBox.dmUp .dm-how i,#dmBox.dmUp .dm-z i{height:11px!important;border-radius:6px!important;box-shadow:0 0 9px color-mix(in srgb,currentColor 0%,transparent),0 0 8px #ffffff10}
  #dmBox.dmUp .dm-how i{box-shadow:0 0 10px rgba(255,255,255,.08)}
  #dmBox.dmUp .dm-z div:first-child i{box-shadow:0 0 12px ${RED}88}#dmBox.dmUp .dm-z div:first-child span,#dmBox.dmUp .dm-z div:first-child b{color:${RED};font-weight:800}
  #dmBox.dmUp .dm-k>div{border:2px solid var(--kc,${C}55);border-radius:12px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--kc,${C}) 10%,#10151c),#0b1016)!important;box-shadow:0 0 12px color-mix(in srgb,var(--kc,${C}) 22%,transparent)}
  #dmBox.dmUp .dm-k>div b{color:var(--kc,#fff)!important;text-shadow:0 0 10px color-mix(in srgb,var(--kc,${C}) 45%,transparent);font-size:24px!important}
  #dmBox.dmUp .dm-fc{border:1.5px solid ${C}44;border-radius:12px}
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
    el.innerHTML = `<div class="sbBar"><span><b style="color:${C}">★ ${top} / ${S.stats.length}</b> at one-trick level, over your last ${S.games} ${S.ranked_only ? 'ranked games (normals are practice)' : 'games (all queues until you have 10 ranked)'}</span>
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
    const act = TXT[o.k] ? `<div class="sbDo"><span>DO THIS</span>${esc(TXT[o.k][1])}</div>` : '';
    p.innerHTML = `<button class="x">✕</button><h6>${esc(o.label)}</h6>${act}<table><tr><td><b>You</b> (${o.n} games)</td><td>${fm(o, o.me)}</td></tr>${gl}</table>
      <p><b style="color:${C}">Goal:</b> ${goal} (one-trick level) · ${o.rank ? esc(o.rank.t) : 'no rank'}</p>
      <p><b style="color:${C}">${IMP[o.tier][0]}</b> ${IMP[o.tier][1]} (on its own it calls ${Math.round(o.auc * 100)}% of game pairs right; 50% is a coin flip). ${o.low ? 'Lower is better.' : 'Higher is better.'}</p>
      ${o.progress ? `<p>Last 10 games: ${fm(o, o.progress.now)} · before: ${fm(o, o.progress.before)}</p>` : ''}
      ${TXT[o.k] ? `<div class="sbEx"><span>${WHO.toUpperCase()} EXPLAINS</span>${esc(TXT[o.k][0])}</div>` : ''}
      ${o.coach ? '<button class="sbCo">COACHING ▸</button>' : ''}${canDrill(o.k) ? (dGet().some(d => d.k === o.k) ? '<button class="sbDr on">✓ IN YOUR DRILLS</button>' : '<button class="sbDr">＋ PRACTISE VS AI</button>') : '<p style="font-size:11.5px">Can\'t be drilled vs bots: train it in normals.</p>'}`;
    document.body.appendChild(p);
    const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; p.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
    const close = () => { p.remove(); removeEventListener('mousedown', out, true); };
    const out = e => { if (!p.contains(e.target) && e.target !== btn) close(); };
    const db = p.querySelector('.sbDr'); if (db) db.onclick = () => { dGet().some(d => d.k === o.k) ? dDel(o.k) : dAdd(o.k); close(); };
    p.querySelector('.x').onclick = close; const cb = p.querySelector('.sbCo'); if (cb) cb.onclick = () => { close(); coach(o.k); }; setTimeout(() => addEventListener('mousedown', out, true), 0);
  }
  /* "How to do it" steps that a trainer can test become links that open it with the target loaded (Yi Hub only) */
  const TRAIN = ZY ? [] : [
    [/practi[sc]e your full clear|full clear until|tighten your first clear|smite the third camp|second clear/i, { kind: 'clear', hash: '#clear-trainer', name: 'Clear Trainer', target: 170, label: 'Full clear (pro does 2:44)' }],   /* trainer clock: the pro clears in 2:44-2:47, so 2:50 = within 6 s of him (3:15 is the in-game target) */
    [/one clear route|first clear route/i, { kind: 'card', hash: '#first-clear', name: 'First Clear card' }],
    [/lane pushed|pushed toward|lane that.s pushed/i, { kind: 'drill', k: 'ganks10', hash: '#pathing-review', name: 'Pathing review: your gank routes' }],
    [/gank from the side|lane bush|not straight down/i, { kind: 'card', hash: '#pathing-review', name: 'Pathing review: how you walk into lanes' }],
    [/their jungler (shows|is shown)|other side of the map|where their jungler/i, { kind: 'card', hash: '#jg-tracking', name: 'JG tracking: where their jungler usually is' }],
    [/q-?dodge|dodge|walk out of skillshots/i, { kind: 'card', hash: '#dodge-trainer', name: 'Dodge Trainer' }]];
  function trainFor(txt) { const m = TRAIN.find(t => t[0].test(txt)); return m ? m[1] : null; }
  function clearRuns(since) { let L = []; try { L = JSON.parse(localStorage.getItem('yiClearRuns') || '[]'); } catch (e) { } return L.filter(r => r.at >= since); }
  function openTrainer(T) {
    if (T.kind === 'clear') { let D = null; try { D = JSON.parse(localStorage.getItem('hubDrill') || 'null'); } catch (e) { }
      if (!D || D.kind !== 'clear' || D.target !== T.target) D = { kind: 'clear', target: T.target, label: T.label, need: 5, since: Date.now() };
      try { localStorage.setItem('hubDrill', JSON.stringify(D)); } catch (e) { } }
    const c = document.getElementById('sbCoach'); if (c) c.remove(); location.hash = T.hash;
  }
  function stepHTML(x) {
    const T = trainFor(x); if (!T) return `<li>${esc(x)}</li>`;
    let prog = ''; if (T.kind === 'clear') { let D = null; try { D = JSON.parse(localStorage.getItem('hubDrill') || 'null'); } catch (e) { }
      if (D && D.kind === 'clear') { const R = clearRuns(D.since), g = R.filter(r => r.t <= D.target).length; prog = ` · <b>${Math.min(g, D.need)}/${D.need}</b> clean runs${g >= D.need ? ' ✓' : ''}`; } }
    if (T.kind === 'drill') { const on = dGet().some(d => d.k === T.k), o2 = window.SB.stats.find(z => z.k === T.k);
      return `<li>${esc(x)}<br><button class="sbTr" data-tr="${T.hash}">▸ ${esc(T.name)}</button> ${o2 ? `<button class="sbTr" data-adddr="${T.k}">${on ? '✓ vs AI drill: ' : '＋ vs AI drill: '}${esc(o2.label)}</button>` : ''}</li>`; }
    return `<li>${esc(x)}<br><button class="sbTr" data-tr="${T.hash}">▸ ${esc(T.name)}${T.target ? ` · target ${F.mn(T.target / 60)} loaded` : ''}</button><span class="sbTrP">${prog}</span></li>`;
  }
  function coachHTML(o) {
    const c = o.coach, S = window.SB, goalTxt = `${fm(o, c.goal)} or ${o.low ? (o.fmt === 'mn' ? 'sooner' : 'fewer') : 'more'}`;
    let lead = '';
    if (c.win_hit != null && c.win_miss != null) lead = `In your games that hit the goal you won <b>${c.win_hit}%</b>. When you missed it: <b>${c.win_miss}%</b>.`;
    if (c.win_hit != null && c.win_miss != null && c.win_hit <= c.win_miss + 3) lead += ` <b style="color:${C}">In your games this hasn't been what decides wins, so put it behind your ●●● stats.</b>`;
    else if (c.win_hit == null && c.n_hit < 3) lead = `You've hit the goal in only <b>${c.n_hit} of ${c.n}</b> games, too few to compare wins yet.`;
    const wl = c.in_wins != null && c.in_losses != null ? `<p>Your number in wins: <b>${fm(o, c.in_wins)}</b> · in losses: <b>${fm(o, c.in_losses)}</b>.</p>` : '';
    const lv0 = o.k === 'gd15' ? leverText() : null;
    const steps = lv0 ? lv0.steps : STEPS[o.k] || (TXT[o.k] ? [TXT[o.k][1]] : []);
    const lv = o.k === 'gd15' ? leverText() : null;
    return `<h6>${WHO.toUpperCase()}'S COACHING · ${esc(o.label)}</h6>
      ${lv ? `<div class="sbDo"><span>DO THIS · YOUR BIGGEST LEVER</span>${esc(lv.act)}</div>${trackHTML()}<h6 style="margin-top:10px">WHY THIS ONE</h6><p>${esc(lv.why)}</p>` : TXT[o.k] ? `<div class="sbDo"><span>DO THIS</span>${esc(TXT[o.k][1])}</div>` : ''}
      <p><b>Goal:</b> ${goalTxt} (${c.goal === o.groups.ot ? 'one-trick level' : 'your win condition'}). You're at <b>${fm(o, o.me)}</b> and hit it in <b>${c.n_hit} of ${c.n}</b> games.</p>
      ${lead ? `<p>${lead}</p>` : ''}${wl}
      ${steps.length ? `<h6 style="margin-top:10px">HOW TO DO IT</h6><ol>${steps.map(stepHTML).join('')}</ol>` : ''}
      <p class="sm">${IMP[o.tier][0]} ${IMP[o.tier][1]}. From your last ${c.n} games${S.games < 15 ? ', a small sample, so read it as a first look' : ''}.</p>`;
  }
  function coach(k) {
    const o = window.SB && window.SB.stats.find(x => x.k === k); if (!o || !o.coach) return false;
    let p = document.getElementById('sbCoach'); if (p) p.remove();
    p = document.createElement('div'); p.id = 'sbCoach'; p.innerHTML = '<button class="x">✕</button>' + coachHTML(o); document.body.appendChild(p);
    const close = () => { p.remove(); removeEventListener('keydown', esc2); }; const esc2 = e => { if (e.key === 'Escape') close(); };
    p.querySelector('.x').onclick = close; addEventListener('keydown', esc2);
    p.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { const T = TRAIN.map(t => t[1]).find(t => t.hash === b.dataset.tr); if (T) { removeEventListener('keydown', esc2); openTrainer(T); } });
    p.querySelectorAll('[data-adddr]').forEach(b => b.onclick = () => { const k = b.dataset.adddr; dGet().some(d => d.k === k) ? dDel(k) : dAdd(k); b.textContent = (dGet().some(d => d.k === k) ? '✓ vs AI drill: ' : '＋ vs AI drill: ') + ((window.SB.stats.find(z => z.k === k) || {}).label || k); });
    return true;
  }
  /* card titles -> board stats, so the stat cards' Wuju/Sprig bubbles can open the same coaching */
  const ALIAS = { 'deaths / game': 'deaths', 'deaths before 15:00': 'd15', 'deaths before 15': 'd15', 'gold vs enemy support at 15': 'gd15', 'gold lead at 15': 'gd15', 'xp vs enemy support at 15': 'xd15',
    'support item done': 'quest', 'time spent dead': 'deadp', 'vision score / min': 'vspm', 'wards placed / min': 'wpm', 'wards cleared / min': 'wkm', 'control wards / game': 'cw',
    'kill participation': 'kp', 'damage / min': 'dpm', 'gold at 15': 'g15', 'jungle cs at 10': 'jcs10', 'jungle cs at 8': 'jcs8', 'cs at 15': 'cs15', 'level 4': 'lvl4', 'first back': 'back' };
  function keyFor(title) { const t = String(title || '').toLowerCase().trim(); const k = ALIAS[t] || (window.SB && (window.SB.stats.find(o => o.label.toLowerCase() === t) || {}).k);
    return k && window.SB.stats.find(o => o.k === k && o.coach) ? k : null; }
  /* the single biggest lever by 15:00, from stat_board.py's lever (gold lost to each leak vs the one-tricks) */
  function leverText() {
    const L = window.SB && window.SB.lever; if (!L) return null; const g = L.gold, n = v => Math.round(v).toLocaleString(), ot = ZY ? 'one-trick Zyras' : 'one-trick Yis';
    const rest = Object.entries(g).filter(([k]) => k !== L.pick).map(([k, v]) => `${({ deaths: 'deaths', farm: ZY ? 'income' : 'farm', fights: 'fights' })[k]} ${n(v)}`).join(', ');
    let act = '', why = '';
    if (L.pick === 'fights') {
      act = ZY ? 'Be in more early fights: land E on whoever your ADC is trading with.' : 'Gank more after your first clear: hit the lane that\'s pushed toward their tower.';
      why = `${ot} take part in ${L.ka_ot} kills by 15, you take part in ${L.ka_me} (${L.k_me} vs ${L.k_ot} kills). That's about ${n(g.fights)} gold a game.` +
        (L.d_me <= L.d_ot ? ` You already die less than them (${L.d_me} vs ${L.d_ot}) and farm close to their pace, so turn that tempo into kills.` : '');
    } else if (L.pick === 'farm') {
      if (ZY && L.quest && L.quest[0] && L.quest[1]) { act = 'Finish your support item quest sooner: poke with Q and plants on every trade.';
        why = `You finish it at ${F.mn(L.quest[0])}, ${ot} at ${F.mn(L.quest[1])}. Their income by 15 is about ${n(g.farm)} gold higher than yours.`; }
      else if (L.curve) { const c = L.curve, g8 = c.jcs8[1] - c.jcs8[0], g15 = c.cs15[1] - c.cs15[0];
        act = g15 > g8 + 2 ? 'Fix your pathing between 10 and 15: after every gank or objective, walk to the next camp that\'s up.' : 'Tighten your first clear: full clear by 3:15, no detours.';
        why = `You're ${g8 <= 1 ? 'even' : g8 + ' CS behind'} at 8 (${c.jcs8[0]} vs ${c.jcs8[1]}) but ${g15} behind by 15 (${c.cs15[0]} vs ${c.cs15[1]}). That's about ${n(g.farm)} gold a game.`; }
      else { act = 'Farm more between fights.'; why = `About ${n(g.farm)} gold a game behind ${ot} in farm by 15.`; }
    } else {
      const W = L.where || {}, top = L.wtop, k = W[top] || 0, txt = {
        'their jungle': 'You\'re getting caught in their jungle: ward the entrance before you invade, or skip it without lane priority.',
        'river': 'You\'re dying in the river: ward it before you walk through, and path along your own side.',
        'bot lane': ZY ? 'You\'re dying in bot lane: when their jungler isn\'t on the map, stand behind your ADC and ward the tribush.' : 'You\'re dying in bot lane: only gank bot when their jungler is shown elsewhere.',
        'top lane': ZY ? 'You\'re dying top side: don\'t roam there without vision.' : 'You\'re dying top side: check where their jungler is before ganking top.',
        'mid lane': 'You\'re dying around mid: cross it only when mid is pushed.',
        'your jungle': 'You\'re getting invaded: ward your buff entrances and back off when they show three.' };
      act = txt[top] || 'Cut your early deaths.';
      why = `${k} of your ${L.deaths} early deaths were in ${top}${L.solo ? `, ${L.solo} with nobody near you` : ''}${L.by_jg ? `, ${L.by_jg} with their jungler involved` : ''}. You die ${L.d_me} times before 15, ${ot} ${L.d_ot}: about ${n(g.deaths)} gold a game.`;
    }
    why = why.charAt(0).toUpperCase() + why.slice(1);
    let steps = [];
    if (L.pick === 'fights') steps = ZY ? ['Land E on whoever your ADC is trading with.', 'Step forward with your ADC the moment their support uses a cooldown.', 'Ping your jungler when bot is pushed and they\'re low.']
      : ['After your first full clear, look for a lane pushed toward their tower whose laner has summoners up.', 'Gank from the side (lane bush or river), not straight down the lane.', 'When their jungler shows on the other side of the map, that\'s your window: go.'];
    else if (L.pick === 'farm') steps = ZY && L.quest ? ['Q them every time they walk up to last-hit.', 'Put seeds where they stand to farm: plant hits count too.', 'Don\'t back with the quest at 90%: finish it first.']
      : /pathing/.test(act) ? ['After every gank or objective, walk to the next camp that\'s up.', 'Camps respawn 2:15 after you take them: be there on the spawn.', 'Take a side wave when a lane is empty instead of walking past it.']
      : ['Practise one full clear route until it\'s under 3:15.', 'Smite the third camp to save time.', 'Don\'t stop to gank a lane that isn\'t set up.'];
    else steps = [act, 'Before walking into fog, check where their jungler was last seen.', 'After an early death, play the next 3 minutes safe.'];
    return { act, steps, why: why + (rest ? ` Other leaks: ${rest} gold.` : '') + ` From your last ${L.games} games.` };
  }
  /* practice (draft normals) -> ranked -> locked in, for the current lever */
  function trackHTML() {
    const L = window.SB && window.SB.lever, T = L && L.track; if (!T) return '';
    const seg = (G, need, on) => { const a = G.slice(-10); return `<div class="tkBar${on ? '' : ' dim'}">${Array.from({ length: 10 }, (_, i) => { const g = a[i]; return `<i class="${g ? (g.hit ? 'h' : 'm') : ''}${i === need - 1 ? ' need' : ''}" title="${g ? esc(g.date) + ': ' + (g.v == null ? '–' : g.v) + ' ' + esc(T.unit) + (g.hit ? ' ✓' : ' ✗') : 'not played yet'}"></i>`; }).join('')}</div>`; };
    const st = T.status, stepC = k => st === k ? 'on' : (k === 'practice' && st !== 'practice') || (k === 'ranked' && st === 'locked') ? 'done' : '';
    const lk = LEVER_DRILL(), dd = lk && dGet().find(d => d.k === lk), ds = dd && dState(dd);
    const drill = (lk ? (dd ? `<span class="tkSoon">vs AI drill: ${ds ? ds.hits : 0}/4 hits${ds && ds.passed ? ' ✓' : ''}</span>` : `<button class="tkAdd" data-add="${lk}">＋ Add the vs AI drill for this</button>`) : `<span class="tkSoon">${L.pick === 'fights' ? 'Kills can\'t be practised against bots, and your gank timing is already at one-trick level: the gap is turning ganks into kills, so this one goes straight to normals.' : 'This one trains in normals.'}</span>`)
      + (!ZY && L.pick === 'farm' ? '<a href="#clear-trainer">Clear Trainer ▸</a><a href="#first-clear">First Clear card ▸</a>' : '');
    const ck = T.check, pays = ck.win_hit != null && ck.win_miss != null ? (ck.win_hit > ck.win_miss + 3 ? `In your last ${ck.n} ranked games you won <b>${ck.win_hit}%</b> when you hit it, <b>${ck.win_miss}%</b> when you didn't: this lever pays off.` : `In your last ${ck.n} ranked games hitting it hasn't won you more (${ck.win_hit}% vs ${ck.win_miss}%): if that holds, the next lever takes over.`) : '';
    const msg = st === 'practice' ? `Play <b>draft normals</b> until 7 of your last 10 hit it (<b>${T.practice_hits} / 7</b> so far, ${T.practice.length} played). Win or lose doesn't count, only the target.`
      : st === 'ranked' ? `Practice passed. Now in <b>ranked</b>: keep hitting it in 6 of 10 (<b>${T.ranked_hits} / 6</b>, ${T.ranked.length} played). Under 6 sends it back to normals.`
      : `<b>Locked in.</b> ${T.ranked_hits} of your last 10 ranked games hit it. The next biggest lever is up next.`;
    return `<div class="tk"><div class="tkSteps">${lk ? `<span class="${ds && ds.passed ? 'done' : st === 'practice' ? 'on' : 'done'}">0 · Drill (vs AI)</span><b>→</b>` : ''}<span class="${stepC('practice')}">1 · Practice (normals)</span><b>→</b><span class="${stepC('ranked')}">2 · Ranked</span><b>→</b><span class="${stepC('locked')}">3 · Locked in</span></div>
      <div class="tkT">Target each game: <b>${esc(T.target)}</b></div>
      <div class="tkRow"><small>Normals</small>${seg(T.practice, 7, st === 'practice')}<small>${T.practice_hits}/7</small></div>
      <div class="tkRow"><small>Ranked</small>${seg(T.ranked, 6, st !== 'practice')}<small>${T.ranked_hits}/6</small></div>
      <p>${msg}</p>${pays ? `<p class="sm">${pays}</p>` : ''}<div class="tkDr">${drill}</div></div>`;
  }
  /* ---------- vs AI drills (TJ, Dec 7): pick up to 3 squares; Co-op vs AI games score them automatically ---------- */
  const DKEY = 'drills-' + (ZY ? 'zy' : 'yi');
  function dGet() { try { return JSON.parse(localStorage.getItem(DKEY) || '[]'); } catch (e) { return []; } }
  function dSet(a) { try { localStorage.setItem(DKEY, JSON.stringify(a)); } catch (e) { } drills(); const p = document.getElementById('sbPop'); if (p) p.remove(); }
  function canDrill(k) { return !!(window.SB && (window.SB.drillable || []).includes(k)); }
  function dAdd(k) { const a = dGet(); if (a.some(d => d.k === k)) return; if (a.length >= 3) { alert('You already have 3 drills. Remove one first: more than that and none of them stick.'); return; } a.push({ k, since: Date.now() }); dSet(a); }
  function dDel(k) { dSet(dGet().filter(d => d.k !== k)); }
  function dState(d) {
    const o = window.SB.stats.find(x => x.k === d.k); if (!o) return null;
    const goal = o.groups.ot, ok = v => v != null && (o.low ? v <= goal : v >= goal);
    const G = ((window.DR || {}).games || []).filter(g => g.ts >= d.since - 864e5 && g.m && d.k in g.m && (!g.role || g.role === (ZY ? 'UTILITY' : 'JUNGLE'))).slice(-5);
    const hits = G.filter(g => ok(g.m[d.k])).length;
    return { o, goal, G, hits, ok, passed: G.length >= 5 && hits >= 4 };
  }
  const LEVER_DRILL = () => { const L = window.SB && window.SB.lever; if (!L) return null; if (L.pick === 'farm') return ZY ? 'quest' : (/pathing/.test((leverText() || {}).act || '') ? 'cs15' : 'jcs8'); return null; };
  function drills() {
    let el = document.getElementById('sbDrills'); const w = document.getElementById('sbWrap'); if (!w) return;
    if (!el) { el = document.createElement('div'); el.id = 'sbDrills'; w.insertBefore(el, document.getElementById('sbNav').nextSibling); }
    const A = dGet(), lk = LEVER_DRILL(), sug = lk && !A.some(d => d.k === lk) ? lk : null;
    const nAI = ((window.DR || {}).games || []).filter(g => !g.role || g.role === (ZY ? 'UTILITY' : 'JUNGLE')).length;
    el.innerHTML = `<div class="drH"><b>VS AI DRILLS</b><span>Pick up to 3 from the full board (click a square → Practise vs AI). Play <b>Co-op vs AI</b>: each game scores them automatically when the data refreshes. Pass = target hit in 4 of 5 games. Bot games stay in the drill log only, never in your stats.</span></div>
      <div class="drL">${A.length ? A.map(d => { const S = dState(d); if (!S) return ''; const o = S.o;
        return `<div class="drC${S.passed ? ' pass' : ''}"><div class="drT">${esc(o.label)} <button data-del="${o.k}" title="Remove">✕</button></div>
          <div class="drG">Target: <b>${fm(o, S.goal)} or ${o.low ? (o.fmt === 'mn' ? 'sooner' : 'fewer') : 'more'}</b> (one-trick level)</div>
          <div class="drB">${Array.from({ length: 5 }, (_, i) => { const g = S.G[i]; return `<i class="${g ? (S.ok(g.m[o.k]) ? 'h' : 'm') : ''}" title="${g ? esc(g.date + ' · ' + (g.champ || '') + ': ' + fm(o, g.m[o.k])) : 'next vs AI game'}"></i>`; }).join('')}</div>
          <div class="drS">${S.passed ? '✓ Passed: now take it to draft normals' : `${S.hits} / 4 hits · ${S.G.length} of 5 games played`}</div></div>`; }).join('')
        : `<div class="drE">No drills yet.${sug ? '' : ' Open the full board (◂) and click a square to add one.'}</div>`}
        ${sug ? (() => { const o = window.SB.stats.find(x => x.k === sug); return o ? `<div class="drC sug"><div class="drT">Suggested: ${esc(o.label)}</div><div class="drG">It drills your biggest lever.</div><button data-add="${o.k}">＋ Add this drill</button></div>` : ''; })() : ''}</div>
      <div class="drF">${nAI} vs AI game${nAI === 1 ? '' : 's'} as ${ZY ? 'support' : 'jungler'} in your drill log${window.DR && window.DR.built ? ' · updated ' + esc(window.DR.built) : ''}.</div>`;
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => dDel(b.dataset.del));
    el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => dAdd(b.dataset.add));
  }
  function upgradeLead() {
    const el = document.getElementById('leadWhy'); if (!el || el.hidden || !el.querySelector('.lwc') || el.querySelector('.lwHero')) return;
    const h3 = el.querySelector('h3'), m = /is\s*([+−-]?[\d,]+)/.exec(h3 ? h3.firstChild.textContent : ''); if (!m) return;
    const lead = +m[1].replace(/[−]/, '-').replace(/,/g, ''), o = window.SB && window.SB.stats.find(x => x.k === 'gd15'), c = o && o.coach;
    const goal = c ? c.goal : null, RED2 = RED, TEAL = '#5fd6c8';
    const atGoal = goal != null && lead >= goal - Math.abs(goal) * .03;   // same 3% rule as the cards
    const lc = atGoal ? C : lead > 0 ? TEAL : RED2; el.style.setProperty('--lc', lc); el.classList.add('lwUp');
    const tag = atGoal ? '★ One-trick level' : lead <= 0 ? 'Behind ' + OPP : o && o.rank && o.rank.k !== 'top' ? o.rank.t : 'Ahead, below one-trick level';
    const hero = document.createElement('div'); hero.className = 'lwHero';
    hero.innerHTML = `<div class="big">${lead > 0 ? '+' : lead < 0 ? '−' : ''}${Math.abs(lead).toLocaleString()}</div>
      <div><span class="tg">${esc(tag)}</span><div class="gl">${goal != null ? `Goal: ${F.pm(goal)} or more vs ${OPP} at 15 (one-trick level)` : `Gold vs ${OPP} at 15`}</div>
        <div class="sub">${c ? `You hit it in ${c.n_hit} of ${c.n} games${c.win_hit != null && c.win_miss != null ? ` · won ${c.win_hit}% when you did, ${c.win_miss}% when you didn't` : ''}.` : ''}</div></div>
      ${c ? '<button class="co">COACHING ▸</button>' : '<span></span>'}
      ${(() => { const lv = leverText(); return lv ? `<div class="do"><span>DO THIS · YOUR BIGGEST LEVER</span>${esc(lv.act)}</div>${trackHTML()}` : `<div class="do"><span>DO THIS</span>${esc((TXT.gd15 || [])[1] || '')}</div>`; })()}`;
    el.insertBefore(hero, h3); const cb = hero.querySelector('.co'); if (cb) cb.onclick = () => coach('gd15');
    hero.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { dAdd(b.dataset.add); hero.remove(); el.classList.remove('lwUp'); upgradeLead(); });
    el.querySelectorAll('.lwe').forEach(e => { e.style.color = /[−-]/.test(e.textContent) ? RED2 : C; });
    el.querySelectorAll('.lwp>div').forEach(d => { const b = d.querySelector('b'); if (!b) return; const t = b.textContent.trim(), pc = /%$/.test(t), v = parseFloat(t.replace(/[−]/, '-').replace(/[+,%]/g, ''));
      d.style.setProperty('--tc', isNaN(v) ? '#2a3442' : pc ? (v >= 50 ? '#3ed492' : RED2) : (v > 0 ? '#3ed492' : RED2)); });
  }
  function upgradeFc() {
    const el = document.getElementById('fcBox'); if (!el || el.hidden || !el.querySelector('.fcs') || el.querySelector('.fcHero')) return;
    const R = [...el.querySelectorAll('.fcs .fr')], num = r => parseFloat(((r.querySelector('b') || {}).textContent || '').replace(/[^\d.\-]/g, ' ').trim().split(' ')[0]);
    if (R.length < 2) return; const now = num(R[0]), all = num(R[R.length - 1]); if (isNaN(now) || isNaN(all)) return;
    const best = R.slice(1, -1).map(r => ({ n: (r.querySelector('span') || {}).firstChild ? r.querySelector('span').firstChild.textContent.trim() : '', d: num(r) - now })).sort((a, b) => b.d - a.d)[0];
    el.classList.add('fcUp'); R.forEach(r => { const em = r.querySelector('b em'); if (em) r.querySelector('.ftk i:last-child').style.color = getComputedStyle(r.querySelector('.ftk i:last-child')).backgroundColor; });
    const hero = document.createElement('div'); hero.className = 'fcHero';
    hero.innerHTML = `<span class="now">${now}%</span><span class="arr">→</span><span class="best">${all}%</span><span class="tg">+${(all - now).toFixed(1)} win rate on the table</span>
      <div class="sub">Your forecast win rate as you play now, and with every fix below. The biggest single one: <b>${esc((best && best.n) || '')}</b> (+${best ? best.d.toFixed(1) : 0}). These are perfect-game what-ifs; your lever in the box above is the realistic first step toward them.</div>`;
    el.insertBefore(hero, el.querySelector('h3').nextSibling);
  }
  function upgradeImp() {
    const w = document.getElementById('wwTiles'); if (w && w.children.length) w.classList.add('wwUp');
    const b = document.getElementById('impBox'); if (!b || !b.querySelector('.ig')) return; b.classList.add('imUp');
    b.querySelectorAll('.ig').forEach(g => { const t = ((g.querySelector('.gbs') || {}).textContent || '').toLowerCase();
      const k = /target (hit|met|reached)|on target|at target|goal hit/.test(t) ? 'top' : /better/.test(t) ? 'up' : /worse/.test(t) ? 'down' : 'flat';
      if (g.dataset.ik === k) return; g.dataset.ik = k; g.classList.toggle('top', k === 'top');
      g.style.setProperty('--ic', k === 'top' ? C : k === 'up' ? '#3ed492' : k === 'down' ? RED : '#8d97a6'); });
    const lg = b.querySelector('.lg'); if (lg) { const no = lg.querySelectorAll('.lg-r .no').length, ok = lg.querySelectorAll('.lg-r .ok').length; lg.style.setProperty('--lgc', no === 0 && ok ? '#3ed492' : ok >= no ? C : RED); }
    const W = b.querySelectorAll('.imp-w>div>b'); if (W.length >= 2) { const a = parseFloat(W[0].textContent), z = parseFloat(W[1].textContent); if (!isNaN(a) && !isNaN(z)) W[1].style.color = z > a ? '#3ed492' : z < a ? RED : '#c9d1dc'; }
  }
  setInterval(upgradeImp, 1000);
  function upgradeDm() {
    const b = document.getElementById('dmBox'); if (!b || !b.querySelector('.dm-s')) return; b.classList.add('dmUp');
    const own = /^your/i.test(((b.querySelector('.dm-h h3') || {}).textContent || '').trim());
    const lbl = ((document.getElementById('dmLbl') || {}).textContent || ''), full = /^0:00\s*.\s*15:00/.test(lbl.trim());
    const st = window.SB && (window.SB.stats || []).find(x => x.k === 'd15'), cg = st && st.coach;
    const key = (own ? 1 : 0) + '|' + lbl + '|' + b.querySelectorAll('.dm-d').length;
    if (b.dataset.dmk === key && b.querySelector('.dm-k[data-g]')) return; b.dataset.dmk = key;
    const K = [...b.querySelectorAll('.dm-k>div')];
    K.forEach(d => { const t = (d.querySelector('small') || {}).textContent || '', v = parseFloat((d.querySelector('b') || {}).textContent);
      let c = '';
      if (/per game/i.test(t) && full && own && cg && cg.goal != null && !isNaN(v)) c = v <= cg.goal ? '#3ed492' : v <= cg.goal * 1.5 ? C : RED;
      else if (/worst window/i.test(t)) c = RED;
      if (c) d.style.setProperty('--kc', c); else d.style.removeProperty('--kc'); });
    const k = b.querySelector('.dm-k'); if (k) k.dataset.g = 1;
    const old = b.querySelector('.dmGoal'); if (old) old.remove();
    if (!own || !cg || cg.goal == null || !st.n) return;
    const tip = b.querySelector('.dm-tip'); if (!tip) return;
    const hit = st.me != null && st.me <= cg.goal, gc = hit ? '#3ed492' : RED, decides = cg.win_hit > cg.win_miss + 3;
    const g = document.createElement('div'); g.className = 'dmGoal'; g.style.setProperty('--gc', gc);
    g.innerHTML = `<span>Goal: <b>${cg.goal} or fewer deaths before 15</b></span><span class="pl">you ${st.me == null ? '—' : (+st.me).toFixed(1)}</span><span>hit in ${cg.n_hit} of ${cg.n} games${decides ? ` · you win <b>${cg.win_hit}%</b> when you hit it, ${cg.win_miss}% when you don't` : ` · hasn't been what decides your wins yet`}</span><button type="button">COACHING ▸</button>`;
    g.querySelector('button').onclick = () => window.SBOARD && SBOARD.coach('d15');
    tip.after(g);
  }
  setInterval(upgradeDm, 800);
  setInterval(upgradeFc, 900);
  setInterval(upgradeLead, 900); setInterval(() => { if (document.getElementById('sbWrap') && !document.getElementById('sbDrills')) drills(); }, 1000);
  function show(v) {
    VIEW = ((v + 1) % 3 + 3) % 3 - 1;   // loops: progress ▸ wraps to full board, full board ◂ wraps to progress
    const g = document.getElementById('sgGrid'), b = document.getElementById('sbBoard'), pr = document.getElementById('sbProg');
    g.classList.toggle('sbOff', VIEW !== 0); b.classList.toggle('on', VIEW === -1); pr.classList.toggle('on', VIEW === 1);
    if (VIEW === -1) board(); if (VIEW === 1) progress();
    document.querySelectorAll('#sbNav button').forEach(x => x.classList.toggle('on', +x.dataset.v === VIEW));
    const lab = { '-1': 'Full board', '0': 'Cards', '1': 'Progress' }, nx = d => lab[String(((VIEW + d + 1) % 3 + 3) % 3 - 1)];
    document.querySelector('.sbArr.l').title = '◂ ' + nx(-1); document.querySelector('.sbArr.r').title = nx(1) + ' ▸';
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
  const doFor = k => (TXT[k] || [])[1] || '';
  window.SBOARD = { show, coach, keyFor, doFor };
})();
