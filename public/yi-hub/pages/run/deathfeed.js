/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\deathfeed.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-05 by Shadow (v2: death map links to the full game review)
   What it does: Feeds the death-map patterns (pages/death-patterns.json, from
                 hub_build\deathrun.py) into the rest of the hub:
                   - Fix first: the death pattern that costs the most games,
                     with its win rates and game counts, on top of the list
                   - Draft check: an extra call for every enemy pick that has
                     killed TJ 4+ times before 15 (count shown)
                 Only patterns with enough deaths are in the file (see min_n).
   ============================================================================= */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const zp = z => /^(your|their)/.test(z) ? z : 'the ' + z;
  fetch('pages/death-patterns.json?t=' + Date.now()).then(r => r.json()).then(P => {
    window.DEATHPAT = P;
    // Fix first: put the costliest death pattern on top (re-check, the profile view re-renders)
    setInterval(() => {
      const L = document.getElementById('fixList'); const W = P.worst;
      if (!L || !W || L.querySelector('.df-w')) return;
      const li = document.createElement('li'); li.className = 'df-w';
      li.innerHTML = `<b>Deaths in ${esc(zp(W.zone))}, ${W.window[0]}–${W.window[1]} min:</b> you won ${W.wr_with}% of the ${W.games_with} games where you died there, ${W.wr_without}% of the ${W.games_without} where you didn't. ${esc(W.rule)} <a href="#profile" onclick="setTimeout(()=>window.wujuTour&&wujuTour('deathrun'),50)">▶ Wuju's death rundown</a>`;
      L.insertBefore(li, L.firstChild);
    }, 1500);
    // Death map: "▶ Full game review" next to "Game N on <champ>" in the replay panel
    const fc = () => document.getElementById('dmFc');
    new MutationObserver(() => {
      const box = fc(); if (!box) return;
      box.querySelectorAll('small').forEach(sm => {
        const m = (sm.textContent || '').match(/^Game (\d+) on/); if (!m || sm.querySelector('.df-gr')) return;
        const ts = (P.game_ts || [])[+m[1] - 1]; if (!ts) return;
        const a = document.createElement('a'); a.className = 'df-gr'; a.href = '#game-review'; a.textContent = ' · ▶ full game review';
        a.style.cssText = 'color:#b67cff;font-weight:700;text-decoration:none;cursor:pointer';
        a.onclick = () => { try { localStorage.setItem('yihub-gr-pick', String(ts)); } catch (e) { } };
        sm.appendChild(a);
      });
    }).observe(document.body, { childList: true, subtree: true });
    // Draft check: killer calls, added under the calls after each re-render
    const out = document.getElementById('out');
    if (out) new MutationObserver(() => {
      const ul = out.querySelector('.calls'); if (!ul || ul.querySelector('.df-k')) return;
      const picks = [...document.querySelectorAll('#slots input')].map(i => (i.value || '').trim()).filter(Boolean);
      picks.forEach(n => { const k = (P.by_killer || {})[n]; if (!k) return;
        const li = document.createElement('li'); li.className = 'df-k';
        li.textContent = `${n} has killed you ${k.n} times before 15 in your last ${P.games} games, mostly ${k.how_txt||k.how}, in ${zp(k.zone)} around ${Math.round(k.avg_min)} min: ${k.tip}.`;
        ul.appendChild(li); });
    }).observe(out, { childList: true, subtree: true });
  }).catch(() => { });
})();
