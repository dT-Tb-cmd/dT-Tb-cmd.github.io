/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub + Zyra Hub
   File:         yi-hub\pages\run\guide.js  and  duo\zyra-hub\guide.js (same file)
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (v1)
   What it does: A section guide in the empty margin left of the page (TJ: "like the
                 synergy team thing ... expand and collapse"). A slim vertical tab
                 names the section you're looking at; click it and a panel slides
                 out from behind the menu: what it is, how to read it, what to do.
                 It follows you as you scroll. Open/closed is remembered.
                 Hidden when the margin is too narrow (phones).
   ============================================================================= */
(function () {
  const ZY = /zyra/i.test(document.title), C = ZY ? '#b8f29a' : '#f0d79a', C2 = ZY ? '#6fbf5a' : '#c8aa6e';
  const champ = ZY ? 'Zyra' : 'Yi', elo = ZY ? 'Bronze' : 'Plat II', role = ZY ? 'support' : 'jungler';
  /* [selector or #page, title, what it is, how to read it, what to do] */
  const S = [
    ['.wc', 'Win condition', `The two habits that decide most ${role} games, found in thousands of ranked games.`, 'Big number = win rate when the habit happens, small number = when it doesn\'t. The gap is what the habit is worth.', 'Hit both rules every game before worrying about anything else.'],
    ['#grBoard', 'Signature stats', `Your key numbers next to ${elo} players and the top ${champ} one-tricks.`, 'Each card\'s tag is the rank that number plays at, and the card is made of that rank: metal from Iron to Platinum, gems from Emerald up. Glow = one-trick level, red = below your elo. The goal line under each card is the target.', 'Turn red cards into metal first, then metal into gems. The star count fills as you go.'],
    ['#sgGrid', 'Signature stats', `Your key numbers next to ${elo} players and the top ${champ} one-tricks.`, 'Each card\'s tag is the rank that number plays at, and the card is made of that rank: metal from Iron to Platinum, gems from Emerald up. Glow = one-trick level, red = below your elo. The goal line under each card is the target.', 'Turn red cards into metal first, then metal into gems. The star count fills as you go.'],
    ['#leadWhy', 'Lead at 15', `Why your gold at 15:00 is ahead or behind the enemy ${ZY ? 'support' : 'jungler'}.`, 'Left: where your gold came from. Right: what your deaths gave away. If the red bars beat the whole lead, deaths are the problem.', 'Fewer deaths before 15 is usually the cheapest gold you will ever earn.'],
    ['#fcBox', 'Forecast', `Your win rate if you fixed one mistake at a time, from a model trained on ranked ${role}s.`, 'Grey = as you played. Each coloured bar is a fix. The longest bar is the biggest lever.', 'Work on the longest bar first. It is a forecast, not a promise.'],
    ['#wwTiles', 'What wins', `Habits that go with winning for ${ZY ? 'Zyra-type supports' : 'junglers'}.`, 'Big % = win rate when it happens, small line = when it doesn\'t.', 'Pick one habit per session and only track that one.'],
    ['#impBox', 'Improvement tracker', 'Your goals: where you started, your last 10 games and the target.', 'The white dot is now, the grey tick is where you started, the flag is the target. Right is better.', 'Play 10 games on one goal before judging it.'],
    ['#dmBox', 'Death map', 'Every death before 15:00 on the map.', 'A cluster of dots is a habit, not bad luck. Hover a dot to replay the fight.', 'Find your biggest cluster and ward or avoid that spot next game.'],
    ['#ppBox', 'Champion pool', 'Your champions scored on your own results and on higher-elo games.', 'Scores are pulled toward 50% so a 2-0 champion can\'t look perfect.', `Stick to the picks it suggests for 20 games.`],
    ['#chBody', 'Your champions', 'Pick a champion to see your shape on it next to high-elo players.', 'Further out on the radar is better; the dashed ring is their average.', 'Copy the habit furthest inside the ring first.'],
    ['#fixList', 'Fix first', 'The numbers below your elo, biggest gap first.', 'Only the top line matters this week.', 'One fix per session. Ignore the rest until it turns teal.'],
    ['#irRules', 'Rules & timings', 'The timers and rules the hub uses.', 'Reference only.', 'Glance before a game if you forget a timer.']
  ];
  const PAGES = {
    draft: ['Draft check', ZY ? 'Type their support, their ADC, their jungler and your ADC to get the call for the game.' : 'Fill both teams to get the build and the call for this game.', 'Green beats average, teal is about average, red is a hard spot. Game counts are next to every number.', 'Read the call out loud in loading screen.'],
    'build-lab': ['Build Lab', `What good ${champ} players actually build, with games and win rate.`, 'Green pills beat that group\'s average, red lose more. Small counts are shown, not hidden.', 'Copy the elite page and first two items. Change only with a reason.'],
    'item-impact': ['Item impact', 'How much each item moved the team\'s win chance in the 3 minutes after it finished (WPA).', 'Green bar = helped, red = hurt. "thin" = under 20 buys, don\'t trust it yet.', 'Lean on items with many buys and a green bar.'],
    'call-sheet': ['Call sheet', 'The live read on the game you\'re in or about to play.', 'Top to bottom: who matters, where the danger is, what to do.', 'Check it in loading screen, not mid-fight.'],
    'game-review': ['Game review', 'Your games checked against your win-condition rules.', 'Green boxes = rule hit. Both green and still lost = not on you.', 'Look at the first red box and the minute it went wrong.'],
    deaths: ['Death map', 'Every early death on the map.', 'Clusters are habits. Hover a dot to replay the fight.', 'Ward or avoid your biggest cluster.'],
    'one-tricks': ['Elite one-tricks', `The best ${champ} players and their numbers.`, 'Your elo column is the first bar to clear, the one-trick column is the goal.', 'Pick one of their numbers and chase only that.'],
    vision: ['Vision clock', 'When and where to ward, minute by minute.', 'Each ring is a timing; the spots are where good players put wards.', 'Ward on the clock, not when you remember.'],
    protocol: ['Duo protocol', 'How the two of you play together.', 'Read it as a script: who calls what, and when.', 'Agree on one call before queueing.'],
    kit: ['Zyra kit', 'Her abilities and how they work together.', 'Combos at the top, details below.', 'Practise the top combo in a custom game.'],
    why: ['Why Zyra', 'Why Zyra fits your game.', 'Short reasons, backed by numbers.', 'Read once, then go play.'],
    playbooks: ['Jungler playbooks', 'How to play into each enemy jungler.', 'One card per jungler.', 'Read the card for tonight\'s enemy.'],
    'jg-tracking': ['JG tracking', 'Where enemy junglers usually start and path.', 'Heat = where they tend to be at that minute.', 'Ward where he will be, not where he was.'],
    training: ['Training suite', 'Drills for the habits that matter.', 'Each drill has a target time or score.', 'One drill a day beats five once a week.'],
    highlights: ['Highlights', 'Your best plays.', 'Ranked by how much the play swung the game.', 'Watch what you did right and repeat it.']
  };
  const css = `
  #gdBox{position:fixed;z-index:60;display:flex;align-items:stretch;top:110px;max-height:calc(100vh - 140px);transition:opacity .2s}
  #gdBox.off{opacity:0;pointer-events:none}
  #gdTab{writing-mode:vertical-rl;transform:rotate(180deg);border:1px solid #ffffff14;border-left:0;border-radius:0 0 0 0;background:radial-gradient(120% 60% at 0% 0%,${ZY ? '#14261a' : '#2a2414'},#0c121c 70%);
    color:${C};cursor:pointer;padding:14px 7px;font:700 13px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;display:flex;gap:10px;align-items:center;
    border-radius:12px 0 0 12px;box-shadow:0 0 14px ${C}22}
  #gdTab:hover{background:#ffffff0a}#gdTab b{color:#e8efe9;font-weight:800;letter-spacing:.1em}#gdTab i{font-style:normal;transition:transform .25s}
  #gdBox.open #gdTab i{transform:rotate(180deg)}
  #gdPanel{width:0;overflow:hidden;transition:width .3s ease;border:1px solid #ffffff14;border-left:0;border-radius:0 14px 14px 0;
    background:radial-gradient(120% 60% at 0% 0%,${ZY ? '#14261a' : '#2a2414'},#0c121c 70%);box-shadow:8px 0 28px #000a}
  #gdBox.open #gdPanel{width:var(--gdw,290px)}
  #gdIn{width:var(--gdw,290px);box-sizing:border-box;padding:14px 16px 16px;overflow-y:auto;max-height:calc(100vh - 140px)}
  #gdIn h4{margin:0 0 10px;font:800 19px/1.1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:${C}}
  #gdIn h5{margin:10px 0 3px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:${C2}}
  #gdIn p{margin:0;font:500 13.5px/1.45 system-ui,sans-serif;color:#d6dde3}
  #gdIn .gdx{margin-top:12px;font-size:11.5px;color:#7d8899;border-top:1px solid #ffffff12;padding-top:8px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'gdBox';
  box.innerHTML = `<div id="gdPanel"><div id="gdIn"></div></div><button id="gdTab" aria-expanded="false" title="What this section is"><i>▸</i><span>This section</span><b id="gdName"></b></button>`;
  document.body.appendChild(box);
  const tab = box.querySelector('#gdTab'), inn = box.querySelector('#gdIn'), nm = box.querySelector('#gdName');
  let open = false; try { open = localStorage.getItem('gd-open-' + (ZY ? 'zy' : 'yi')) === '1'; } catch (e) { }
  function setOpen(o) { open = o; box.classList.toggle('open', o); tab.setAttribute('aria-expanded', o); try { localStorage.setItem('gd-open-' + (ZY ? 'zy' : 'yi'), o ? '1' : '0'); } catch (e) { } }
  tab.onclick = () => setOpen(!open); setOpen(open);
  function current() {
    const h = (location.hash.slice(1) || 'profile').replace(/-std\d+$|-runes$/, '');
    if (h !== 'profile') { const base = Object.keys(PAGES).find(k => h === k || h.startsWith(k + '-')); return base ? PAGES[base] : null; }
    let best = null; const line = innerHeight * .4;
    for (const s of S) { const el = document.querySelector(s[0]); if (!el || !el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.top <= line && r.bottom > 40) best = s.slice(1); }
    if (!best) { const f = S.find(s => { const el = document.querySelector(s[0]); return el && el.offsetParent; }); best = f ? f.slice(1) : null; }
    return best;
  }
  let last = '';
  function place() {
    const main = document.querySelector('main') || document.body, r = main.getBoundingClientRect(), wrap = document.querySelector('.view.on .wrap, main .wrap'), wr = wrap ? wrap.getBoundingClientRect() : null;
    const gutter = wr ? wr.left - r.left : 0;
    box.style.left = r.left + 'px';
    box.style.setProperty('--gdw', Math.max(230, Math.min(300, gutter - 44)) + 'px');
    const g = current(); box.classList.toggle('off', gutter < 40 || !g);
    if (!g) return; const key = g[0]; if (key === last) return; last = key;
    nm.textContent = g[0];
    inn.innerHTML = `<h4>${g[0]}</h4><h5>What it is</h5><p>${g[1]}</p><h5>How to read it</h5><p>${g[2]}</p><h5>What to do</h5><p>${g[3]}</p><p class="gdx">Follows you as you scroll. Click the tab to close.</p>`;
  }
  const main = document.querySelector('main'); (main || window).addEventListener('scroll', () => requestAnimationFrame(place), { passive: true });
  addEventListener('scroll', () => requestAnimationFrame(place), { passive: true });
  addEventListener('resize', place); addEventListener('hashchange', () => { last = ''; setTimeout(place, 300); }); setInterval(place, 1000); setTimeout(place, 800);
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
})();
