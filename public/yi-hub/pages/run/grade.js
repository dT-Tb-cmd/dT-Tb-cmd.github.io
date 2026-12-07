/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub + Zyra Hub
   File:         yi-hub\pages\run\grade.js  and  duo\zyra-hub\grade.js (same file)
   Made by:      Shadow (Claude)
   Last edited:  2026-12-07 by Shadow (v6: side ornaments on the stat grid; v5: ≈ rank cards in their rank's material - metal sheen for Iron-Platinum, cut gem + sparkle for Emerald and up)
   What it does: Makes the colour grades loud and rewarding (TJ: "a sense of
                 satisfaction ... like a dopamine hit"):
                 - every signature-stat card is graded from its tag:
                     TOP  = one-trick / elite level  (glowing animated border, ★)
                     UP   = above your elo            (teal border, ▲)
                     MID  = between / below one-tricks (grey border)
                     DOWN = below your elo            (red border, ▼)
                   the border, the big number and the tag all take that colour
                 - a scoreboard above the cards: how many are at one-trick level,
                   above, below, with a segmented bar; "ALL ELITE" when every one is
                 - when a stat moves up a grade since the last visit, a burst of
                   confetti and a "+1 at one-trick level" toast (remembered per hub)
                 - green/red values in comparison tables become bordered pills
                 Reads only what the page already shows; changes no numbers.
   ============================================================================= */
(function () {
  const HUB = /zyra/i.test(document.title) ? 'zy' : 'yi';
  const C = HUB === 'zy'
    ? { top: '#b8f29a', top2: '#f04fc0', up: '#5fd6c8', mid: '#93a79a', down: '#ff6b70' }
    : { top: '#ffd76a', top2: '#ff3df2', up: '#3fe0c8', mid: '#9aa6b6', down: '#ff5b62' };
  const ORN = encodeURIComponent(HUB === 'zy'
    ? `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 54'><path d='M21 2 L3 27 L21 52' fill='#0c140f' stroke='${C.top}' stroke-width='2.2' stroke-linejoin='round'/><path d='M17 12 Q9 20 8 27 Q9 34 17 42' fill='none' stroke='#6fbf5a' stroke-width='1.4'/><path d='M15 21 L9 27 L15 33 Z' fill='${C.top2}'/><path d='M12 16 l-3 -2 M12 38 l-3 2' stroke='${C.top}' stroke-width='1.4' stroke-linecap='round'/></svg>`
    : `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 54'><path d='M21 2 L3 27 L21 52' fill='#0c121c' stroke='${C.top}' stroke-width='2.2' stroke-linejoin='miter'/><path d='M17 11 L7 27 L17 43' fill='none' stroke='#c8aa6e' stroke-width='1'/><path d='M16 20 L10 27 L16 34 Z' fill='${C.top}'/><circle cx='18.5' cy='27' r='1.6' fill='#fff6d8'/></svg>`);
  const css = `
  .sg.gr{border:2px solid var(--gc)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--gc) 30%,transparent),0 6px 22px color-mix(in srgb,var(--gc) 22%,transparent)!important;transition:box-shadow .3s,border-color .3s}
  .sg.gr::after{width:5px!important;background:var(--gc)!important}
  .sg.gr .v{color:var(--gc)!important;text-shadow:0 0 14px color-mix(in srgb,var(--gc) 45%,transparent)}
  .sg.gr .tag{background:var(--gc)!important;color:#07090c!important;font-size:12.5px!important;padding:4px 10px!important;letter-spacing:.08em!important;box-shadow:0 0 10px color-mix(in srgb,var(--gc) 55%,transparent)}
  .sg.gr .tag::before{content:var(--gi);margin-right:5px}
  .sg.g-down{background:linear-gradient(180deg,color-mix(in srgb,var(--gc) 9%,#121820),#0f141b)!important}
  .sg.g-top{position:relative;background:linear-gradient(180deg,color-mix(in srgb,var(--gc) 12%,#121820),#0f141b)!important;box-shadow:0 0 0 1px var(--gc),0 0 26px color-mix(in srgb,var(--gc) 45%,transparent),inset 0 0 26px color-mix(in srgb,var(--gc) 12%,transparent)!important}
  .sg.g-top::before{content:"";position:absolute;inset:-2px;border-radius:inherit;padding:2px;pointer-events:none;
    background:conic-gradient(from var(--ga,0deg),var(--gc),${C.top2},var(--gc),transparent 40%,var(--gc));
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:grSpin 4s linear infinite}
  @property --ga{syntax:'<angle>';inherits:false;initial-value:0deg}
  @keyframes grSpin{to{--ga:360deg}}
  .sg.g-top .v::after{content:" ★";font-size:.6em;vertical-align:.35em;color:var(--gc)}
  .sg .nt b.goal{display:block;color:#f2f6f3;font-weight:800;margin-bottom:3px;font-size:1.05em}
  .sg.gr .nt b.goal{color:var(--gc)}

  /* rank materials (TJ, Dec 7): metals shine, gems are cut and sparkle */
  .sg.gRk{--m1:#555;--m2:#ddd;--m3:#888}
  .sg.gRk.rk-iron{--m1:#3a3d40;--m2:#b9bec2;--m3:#6d7378}
  .sg.gRk.rk-bronze{--m1:#5a3216;--m2:#f3b98a;--m3:#a8683a}
  .sg.gRk.rk-silver{--m1:#5d6870;--m2:#ffffff;--m3:#aab6bf}
  .sg.gRk.rk-gold{--m1:#7a5212;--m2:#fff1b0;--m3:#d9a63a}
  .sg.gRk.rk-platinum{--m1:#14615b;--m2:#c9fff8;--m3:#3fd0c2}
  .sg.gRk.rk-emerald{--m1:#023d1f;--m2:#7dffb8;--m3:#12c76a}
  .sg.gRk.rk-diamond{--m1:#123a9e;--m2:#d9ecff;--m3:#4f93ff}
  .sg.gRk.rk-master{--m1:#3a1260;--m2:#f0d2ff;--m3:#a659e0}
  .sg.gRk.rk-grandmaster{--m1:#6a1b0a;--m2:#ffd2b8;--m3:#ff6a3d}
  .sg.gRk.rk-challenger{--m1:#5b4a14;--m2:#fffbe0;--m3:#8fd4ff}
  .sg.gRk{position:relative;border-color:transparent!important}
  .sg.gRk::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:3px;pointer-events:none;z-index:1;
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
  .sg.gRk.rkM::before{background:linear-gradient(115deg,var(--m1) 0%,var(--m3) 18%,var(--m2) 26%,var(--m3) 34%,var(--m1) 50%,var(--m3) 66%,var(--m2) 74%,var(--m3) 82%,var(--m1) 100%);background-size:250% 100%;animation:rkSheen 5s linear infinite}
  .sg.gRk.rkG::before{padding:3px;background:conic-gradient(from 20deg,var(--m1),var(--m3),var(--m2),var(--m1),var(--m3),var(--m1),var(--m2),var(--m3),var(--m1),var(--m3),var(--m2),var(--m1));filter:saturate(1.2)}
  @keyframes rkSheen{to{background-position:-250% 0}}
  .sg.gRk .tag{color:#0a0a0a!important;text-shadow:0 1px 0 rgba(255,255,255,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(0,0,0,.35),0 0 12px color-mix(in srgb,var(--m3) 60%,transparent)!important}
  .sg.gRk.rkM .tag{background:linear-gradient(115deg,var(--m3) 0%,var(--m2) 22%,var(--m3) 40%,var(--m1) 60%,var(--m3) 78%,var(--m2) 100%)!important;background-size:220% 100%!important;animation:rkSheen 3.5s linear infinite}
  .sg.gRk.rkG .tag{background:linear-gradient(135deg,var(--m2) 0 14%,var(--m3) 14% 38%,var(--m1) 38% 52%,var(--m3) 52% 74%,var(--m2) 74% 82%,var(--m3) 82%)!important;color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.7)!important;position:relative}
  .sg.gRk.rkG .tag::after{content:"✦";position:absolute;right:-6px;top:-8px;font-size:13px;color:#fff;text-shadow:0 0 6px #fff,0 0 12px var(--m3);animation:rkTw 2.4s ease-in-out infinite}
  @keyframes rkTw{0%,100%{opacity:0;transform:scale(.4) rotate(0)}45%{opacity:1;transform:scale(1.15) rotate(45deg)}60%{opacity:.2}}
  .sg.gRk .v{background:linear-gradient(115deg,var(--m3) 0%,var(--m2) 30%,var(--m3) 50%,var(--m1) 75%,var(--m3) 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--m3) 50%,transparent))}
  .sg.gRk.rkM .v{background-size:220% 100%;animation:rkSheen 5s linear infinite}
  .sg.gRk.rkG{background:radial-gradient(120% 80% at 85% 0%,color-mix(in srgb,var(--m3) 16%,transparent),transparent 60%),linear-gradient(180deg,color-mix(in srgb,var(--m1) 30%,#11161d),#0f141b)!important}
  .sg.gRk.rkM{background:linear-gradient(180deg,color-mix(in srgb,var(--m1) 28%,#11161d),#0f141b)!important}
  .sg.gRk .nt b.goal{color:var(--m2)!important}
  @media (prefers-reduced-motion:reduce){.sg.gRk::before,.sg.gRk .tag,.sg.gRk .v,.sg.gRk .tag::after{animation:none!important}}

  /* side ornaments on the stat grid (TJ, Dec 7): hextech gold for Yi, vine + thorn for Zyra */
  #sgGrid{position:relative}
  #sgGrid::before,#sgGrid::after{content:"";position:absolute;top:50%;width:22px;height:54px;margin-top:-27px;pointer-events:none;z-index:2;
    background:no-repeat center/contain url("data:image/svg+xml,${ORN}");filter:drop-shadow(0 0 6px ${C.top}aa);animation:ornPulse 3.2s ease-in-out infinite}
  #sgGrid::before{left:-26px}
  #sgGrid::after{right:-26px;transform:scaleX(-1)}
  @keyframes ornPulse{50%{filter:drop-shadow(0 0 12px ${C.top})}}
  @media (max-width:760px){#sgGrid::before,#sgGrid::after{display:none}}
  .sg.g-pop{animation:grPop .9s ease-out}
  @keyframes grPop{0%{transform:scale(1)}25%{transform:scale(1.045)}60%{transform:scale(.99)}100%{transform:scale(1)}}
  #grBoard{margin:6px 0 14px;padding:14px 16px;border-radius:14px;border:2px solid var(--bc);background:linear-gradient(90deg,color-mix(in srgb,var(--bc) 12%,#0d1218),#0d1218 70%);
    box-shadow:0 0 22px color-mix(in srgb,var(--bc) 25%,transparent)}
  #grBoard .hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px}
  #grBoard .big{font:800 30px/1 "Barlow Condensed",system-ui,sans-serif;color:var(--bc);text-shadow:0 0 12px color-mix(in srgb,var(--bc) 50%,transparent)}
  #grBoard .msg{font:600 14px system-ui,sans-serif;color:#e6e9ee}
  #grBoard .cts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
  #grBoard .ct{padding:3px 10px;border-radius:999px;border:1.5px solid var(--k);color:var(--k);font:700 12.5px system-ui,sans-serif;background:color-mix(in srgb,var(--k) 12%,transparent)}
  #grBoard .bar{display:flex;gap:3px;margin-top:10px;height:12px}
  #grBoard .bar i{flex:1;border-radius:4px;background:var(--k);box-shadow:0 0 8px color-mix(in srgb,var(--k) 50%,transparent)}
  #grBoard.all{animation:grGlow 2.2s ease-in-out infinite}
  @keyframes grGlow{50%{box-shadow:0 0 40px color-mix(in srgb,var(--bc) 60%,transparent)}}
  .grToast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483600;padding:12px 22px;border-radius:999px;border:2px solid ${C.top};background:#0b0f14f2;
    color:${C.top};font:800 18px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;box-shadow:0 0 30px color-mix(in srgb,${C.top} 60%,transparent);animation:grT 3.2s ease-out forwards}
  @keyframes grT{0%{opacity:0;transform:translate(-50%,-14px) scale(.9)}12%{opacity:1;transform:translate(-50%,0) scale(1.05)}20%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0}}
  .grBit{position:fixed;z-index:2147483590;width:8px;height:12px;border-radius:2px;pointer-events:none;animation:grFall var(--d) cubic-bezier(.2,.6,.4,1) forwards}
  @keyframes grFall{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
  td b.up,td b.dn,td .up>b,.ch-nums .nr b.up,.ch-nums .nr b.dn,.otc .up,.otc .dn{display:inline-block;padding:1px 9px;border-radius:999px;border:1.5px solid currentColor;background:color-mix(in srgb,currentColor 14%,transparent);font-weight:800}
  @media (prefers-reduced-motion:reduce){.sg.g-top::before,#grBoard.all,.sg.g-pop{animation:none}}`;
  const st = document.createElement('style'); st.id = 'grCss'; st.textContent = css; document.head.appendChild(st);

  const LV = { top: [C.top, '"★"', 3], up: [C.up, '"▲"', 2], mid: [C.mid, '"•"', 1], down: [C.down, '"▼"', 0] };
  function level(tag) {
    const t = (tag || '').toLowerCase();
    if (/one-trick level|elite level|challenger level|master\+ level/.test(t)) return 'top';
    if (/^above|between/.test(t)) return 'up';
    if (/below one-tricks|below elite|below master/.test(t) || !t) return 'mid';
    if (/^below|worse/.test(t)) return 'down';
    return 'mid';
  }
  const KEY = 'grade-' + HUB + '-' + (location.hash.slice(1) || 'profile');
  function mem() { try { return JSON.parse(localStorage.getItem('grade-mem-' + HUB) || '{}'); } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem('grade-mem-' + HUB, JSON.stringify(m)); } catch (e) { } }
  let last = '';
  function run() {
    const grid = document.getElementById('sgGrid'); if (!grid || !grid.offsetParent) return;
    const cards = [...grid.querySelectorAll('.sg')]; if (!cards.length) return;
    const cnt = { top: 0, up: 0, mid: 0, down: 0 }, M = mem(), gains = [];
    const owner = (document.querySelector('#pfName,.pf-hero h1') || {}).textContent || '';
    cards.forEach(c => {
      const tg = c.querySelector('.tag'), h = (c.querySelector('h4') || {}).textContent || '', lv = LV[c.dataset.g] ? c.dataset.g : level(tg && tg.textContent); cnt[lv]++;
      if (!c.classList.contains('g-' + lv) || (c.dataset.rc && c.style.getPropertyValue('--gc') !== c.dataset.rc)) { c.classList.remove('g-top', 'g-up', 'g-mid', 'g-down'); c.classList.add('gr', 'g-' + lv); c.style.setProperty('--gc', c.dataset.rc || LV[lv][0]); c.style.setProperty('--gi', LV[lv][1]); }
      const rm = /≈\s*(Iron|Bronze|Silver|Gold|Platinum|Emerald|Diamond|Master|Grandmaster|Challenger)/i.exec(tg ? tg.textContent : ''), rk = rm ? rm[1].toLowerCase() : '';
      if (c.dataset.rk !== rk) { c.className = c.className.replace(/\b(gRk|rkM|rkG|rk-\w+)\b/g, '').trim(); c.dataset.rk = rk;
        if (rk) c.classList.add('gRk', 'rk-' + rk, /emerald|diamond|master|grandmaster|challenger/.test(rk) ? 'rkG' : 'rkM'); }
      const k = owner + '|' + h, was = M[k];
      if (was != null && LV[lv][2] > was) gains.push([c, lv, h]);
      M[k] = LV[lv][2];
    });
    save(M);
    const sig = JSON.stringify(cnt) + owner; if (sig !== last) { last = sig; board(grid, cnt, cards.length); }
    if (gains.length) celebrate(gains);
  }
  function board(grid, n, tot) {
    let b = document.getElementById('grBoard');
    if (!b) { b = document.createElement('div'); b.id = 'grBoard'; grid.parentNode.insertBefore(b, grid); }
    const all = n.top === tot, pct = Math.round(100 * n.top / tot);
    const bc = all ? C.top : n.down === 0 ? C.up : n.top >= n.down ? C.top : C.down;
    b.style.setProperty('--bc', bc); b.classList.toggle('all', all);
    const msg = all ? 'EVERY STAT AT ONE-TRICK LEVEL. That is the top of the mountain.' :
      n.down === 0 ? `Nothing below your elo. ${tot - n.top} to go for a full board of ★.` :
      `Turn the ${n.down} red ${n.down > 1 ? 'ones' : 'one'} teal first, then chase the ★.`;
    b.innerHTML = `<div class="hd"><span class="big">★ ${n.top} / ${tot}</span><span class="msg">at one-trick level · ${msg}</span></div>
      <div class="cts"><span class="ct" style="--k:${C.top}">★ ${n.top} one-trick level</span><span class="ct" style="--k:${C.up}">▲ ${n.up} above your elo</span>${n.mid ? `<span class="ct" style="--k:${C.mid}">• ${n.mid} in between</span>` : ''}<span class="ct" style="--k:${C.down}">▼ ${n.down} below your elo</span></div>
      <div class="bar">${'top,up,mid,down'.split(',').flatMap(l => Array(n[l]).fill(`<i style="--k:${LV[l][0]}"></i>`)).join('')}</div>`;
  }
  function celebrate(gains) {
    const top = gains.filter(g => g[1] === 'top').length;
    gains.forEach(([c]) => { c.classList.remove('g-pop'); void c.offsetWidth; c.classList.add('g-pop'); const r = c.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 26); });
    const t = document.createElement('div'); t.className = 'grToast';
    t.textContent = top ? `★ +${top} at one-trick level!` : `▲ ${gains.length} stat${gains.length > 1 ? 's' : ''} moved up a grade!`;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3400);
  }
  function burst(x, y, n) {
    const cols = [C.top, C.top2, C.up, '#ffffff'];
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'grBit';
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 160;
      e.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 140}px;--r:${Math.random() * 720 - 360}deg;--d:${900 + Math.random() * 700}ms`;
      document.body.appendChild(e); setTimeout(() => e.remove(), 1800); }
  }
  window.GRADE = { run, burst };
  setInterval(run, 1200); addEventListener('hashchange', () => setTimeout(run, 400));
})();
