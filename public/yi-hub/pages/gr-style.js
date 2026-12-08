/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub + Zyra Hub
   File:         yi-hub\pages\gr-style.js  and  duo\zyra-hub\review\gr-style.js (same file)
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (v1)
   What it does: Gives the Game review page the profile's card look (TJ, Dec 7):
                 glowing hub-coloured frames on every card, habit cards graded by
                 status (locked in = gold/green glow + star, climbing = green,
                 slipping / work on it = red, not enough games = grey), a win/loss
                 frame on the game header, a DO THIS line (the game's biggest
                 finding) under it, glowing bars and green/red pills in the tables.
                 Zyra only: SPRIG ▸ explain tabs on each card (the Yi page already
                 has Wuju's). Detects the hub from the page title.
   ============================================================================= */
(function () {
  const ZY = /zyra/i.test(document.title);
  const C = ZY ? '#b8f29a' : '#ffd76a', C2 = ZY ? '#f04fc0' : '#ff3df2', UP = '#3ed492', RED = ZY ? '#ff6b70' : '#ff5b62', MID = ZY ? '#93a79a' : '#9aa6b6';
  const css = `
  h1{text-shadow:0 0 18px ${C}55}
  h2.sec{color:${C}!important;text-shadow:0 0 12px ${C}55;letter-spacing:.08em!important;display:flex;align-items:center;gap:10px}
  h2.sec::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,${C}66,transparent)}
  .card,.head{border:2px solid ${C}55!important;border-radius:16px!important;background:linear-gradient(180deg,color-mix(in srgb,${C} 6%,#10151c),#0e1319)!important;box-shadow:0 0 0 1px ${C}1f,0 8px 26px ${C}14}
  .card h3{color:${C}!important;text-shadow:0 0 10px ${C}44;letter-spacing:.06em!important}
  .head{border-color:var(--hc,${C})!important;box-shadow:0 0 0 1px var(--hc,${C}),0 0 26px color-mix(in srgb,var(--hc,${C}) 30%,transparent)!important}
  .head h2{font-size:34px!important}.head h2 .w,.head h2 .l{text-shadow:0 0 14px currentColor}
  .hb{border:2px solid var(--gc,#2a3442)!important;border-radius:14px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--gc,#2a3442) 10%,#121a22),#0f141b)!important;box-shadow:0 0 14px color-mix(in srgb,var(--gc,#000) 20%,transparent)}
  .hb b{font-size:15px!important}
  .hb .st{background:var(--gc)!important;color:#07090c!important;box-shadow:0 0 10px color-mix(in srgb,var(--gc) 50%,transparent)}
  .hb.gTop{box-shadow:0 0 0 1px var(--gc),0 0 24px color-mix(in srgb,var(--gc) 45%,transparent)!important}.hb.gTop b::after{content:" ★";color:var(--gc)}
  .hb .tr i{height:8px!important;border-radius:3px!important}.hb .tr i.y{background:${UP}!important;box-shadow:0 0 6px ${UP}88}
  .grDo{margin:-4px 0 14px;padding:12px 14px;border:2px solid ${C};border-radius:14px;background:color-mix(in srgb,${C} 10%,#0d1218);box-shadow:0 0 18px ${C}33;font-size:15px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .grDo em{font:800 11px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.16em;color:${C};font-style:normal;flex-basis:100%}
  .grDo span{flex:1;color:#fff;font-weight:600}
  .grDo button{border:1.5px solid ${C};background:transparent;color:${C};border-radius:999px;padding:4px 12px;font:800 12px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.1em;cursor:pointer}.grDo button:hover{background:${C};color:#07090c}
  .grDo.ok{border-color:${UP};background:color-mix(in srgb,${UP} 9%,#0d1218)}.grDo.ok em{color:${UP}}
  .bar .t{height:12px!important;border-radius:6px!important}.bar .t i{box-shadow:0 0 10px color-mix(in srgb,currentColor 0%,transparent),0 0 9px ${C}55}.bar.low .t i{box-shadow:0 0 9px ${RED}66}
  td.pos,td.neg{font-weight:800}td.pos span,td.neg span{display:inline-block}
  td.pos{color:${UP}!important;text-shadow:0 0 8px ${UP}55}td.neg{color:${RED}!important;text-shadow:0 0 8px ${RED}55}
  .find li b{background:color-mix(in srgb,var(--fc,#272b38) 22%,#151b22)!important;color:var(--fc,#c9d1dc)!important;border:1px solid var(--fc,#272b38)}
  .find li.sz3{--fc:${RED}}.find li.sz2{--fc:#ffb35c}.find li.sz1{--fc:${MID}}
  .endm{border-width:2px!important;border-radius:12px!important;box-shadow:0 0 14px ${RED}2e}.endm.ok{box-shadow:0 0 14px ${UP}2e}
  .mo{border:1.5px solid ${C}33!important;border-radius:12px!important}
  .ld{border:1.5px solid ${C}44}
  .spTab{position:absolute;top:10px;right:12px;border:1.5px solid ${C};background:#0c140f;color:${C};border-radius:999px;padding:2px 9px;font:800 10.5px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.12em;cursor:pointer;z-index:2}
  .spTab:hover,.spTab.on{background:${C};color:#07090c}
  .spEx{margin:0 0 10px;padding:9px 11px;border:1.5px dashed ${C};border-radius:10px;background:#0d1a12;font-size:13.5px;color:#dfeedd}
  .spEx b{color:${C}}
  .card,.head{position:relative}`;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  const ST = { 'LOCKED': C, 'SOLID': ZY ? '#5fd6c8' : '#3fe0c8', 'CLIMBING': UP, 'SLIPPING': RED, 'WORK': RED, 'NOT': '#5d6876' };
  const EX = {   // Sprig's one-line explains (Zyra page)
    cWin: '<b>Win chance</b> for your team, minute by minute, from a model trained on ranked games. The numbered dots are the 3 biggest swings; the red dashed line is where your plan first broke. Start your review there.',
    cMom: '<b>The 3 biggest swings.</b> For each: what happened, your HP and level (micro), where you were vs the action (macro), what the enemy had (enemy view), and the likely root cause. Tag how each felt, and make one your takeaway.',
    cStats: '<b>Pro stats</b> vs the median elite (Master+) support. Gold and XP are vs their support at 15. Green = at or better than elite, red = worse.',
    cPings: '<b>Pings</b> this game vs your wins and elite supports. Riot only keeps the totals. Red = under half the elite average.',
    gFind: '<b>My findings</b>, biggest gap first. Red = fix first, orange = worth fixing, grey = small. The top one is the DO THIS line under the game header.',
    cVision: '<b>Vision</b> vs elite players on the same champion. A support wins games with vision: score a minute, wards, control wards and wards cleared.',
    cSkills: '<b>Skill order</b>, every level. Red outline = a level where you could have put a point in R and didn\'t.',
    cCasts: '<b>Ability use</b> per minute vs elite players on this champion. Red bar = 28%+ fewer casts. Riot only counts casts, not the order in a fight.',
    cBuild: '<b>Build</b> with finish times, the enemy comp tags, and when your support item finished vs elite.',
    cEcon: '<b>Gold, CS and XP</b> at 10 and 15 vs elite, plus your lead over THEIR support at 15 and what your deaths handed them.',
    cScale: '<b>Scaling path</b>: your gold or XP vs the elite path, minute by minute. Tap a marker and I\'ll say what that moment did to the gap.',
    cDeaths: '<b>Deaths before 15.</b> Your goal is 2 or fewer. See where they happened on the death map.'
  };
  function run() {
    document.querySelectorAll('.hb').forEach(h => { const st = ((h.querySelector('.st') || {}).textContent || '').trim().split(' ')[0];
      const c = ST[st] || '#5d6876'; h.style.setProperty('--gc', c); h.classList.toggle('gTop', st === 'LOCKED' || st === 'SOLID'); });
    const hd = document.getElementById('gHead');
    if (hd) {
      const win = !!hd.querySelector('h2 .w'); hd.style.setProperty('--hc', win ? UP : RED);
      if (!hd.nextElementSibling || !hd.nextElementSibling.classList.contains('grDo')) {
        const li = document.querySelector('#gFind ol li'), d = document.createElement('div');
        if (li) { const t = li.cloneNode(true); const tag = t.querySelector('b'); const area = tag ? tag.textContent.toLowerCase() : ''; if (tag) tag.remove();
          d.className = 'grDo'; d.innerHTML = `<em>DO THIS · biggest gap this game${area ? ' · ' + area : ''}</em><span></span><button type="button">ALL FINDINGS ▸</button>`;
          d.querySelector('span').textContent = t.textContent.trim();
          d.querySelector('button').onclick = () => document.getElementById('gFind').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        else { d.className = 'grDo ok'; d.innerHTML = '<em>DO THIS</em><span>Nothing big to fix by the numbers. Play the next one the same way.</span>'; }
        hd.after(d);
      }
    }
    if (ZY) document.querySelectorAll('.card[id],#gHead').forEach(c => {
      const k = c.id, ex = EX[k]; if (!ex || c.querySelector(':scope>.spTab')) return;
      const b = document.createElement('button'); b.className = 'spTab'; b.type = 'button'; b.textContent = 'SPRIG ▸';
      b.onclick = () => { const o = c.querySelector(':scope>.spEx'); if (o) { o.remove(); b.classList.remove('on'); return; }
        const p = document.createElement('div'); p.className = 'spEx'; p.innerHTML = ex; const h3 = c.querySelector('h3'); (h3 || c.firstChild).after(p); b.classList.add('on'); };
      c.appendChild(b);
    });
  }
  let q = 0; new MutationObserver(() => { if (!q) { q = 1; requestAnimationFrame(() => { q = 0; run(); }); } }).observe(document.body, { childList: true, subtree: true });
  run();
})();
