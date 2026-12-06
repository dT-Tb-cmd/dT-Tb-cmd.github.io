/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\world.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-06 by Shadow (v1)
   What it does: WUJU'S WORLD. The hub sits in front of Wuju's room in his
                 neighbourhood in Ionia (Ionia outside the windows, his own
                 cyberpunk touches inside). The room changes with the real clock,
                 following his daily route:
                   06:00-14:00  high study   (studying the old masters)
                   14:00-20:00  cyber cafe   (watching replays, ramen)
                   20:00-06:00  rain loft    (winding down)
                 While you read, the room stays dim and blurred behind the page.
                 LOOK UP (button, L key, or scrolling up past the top) lowers the
                 page like a book: the room comes into focus and Wuju is there,
                 doing his thing. Click him and he talks. Esc / scroll down /
                 the button puts the book back.
   Art:          assets/world/room_*.jpg (original concept art, rooms 17/14/18)
   ============================================================================= */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/pages\/run\/world\.js.*$/, '');
  const STOPS = [
    { id: 'study', from: 6, to: 14, name: 'High study', img: 'room_study.jpg', doing: 'studying the old masters', clip: 'sit',
      lines: ["Morning. I read the old masters before anyone's awake. Your notes are open, so let's work.", "Every master I studied did one thing better than everyone: they never wasted a step.", "Study now, play later. The game rewards the homework."] },
    { id: 'cafe', from: 14, to: 20, name: 'Cyber cafe', img: 'room_cafe.jpg', doing: 'watching replays over ramen', clip: 'vibe',
      lines: ["Afternoon replays. Ramen. This is the good part of the day.", "Watch the replay, not the scoreboard. The scoreboard lies, the map never does.", "You queued yet? Check the draft first."] },
    { id: 'loft', from: 20, to: 6, name: 'Rain loft', img: 'room_loft.jpg', doing: 'winding down with the rain', clip: 'sit',
      lines: ["Late. Rain on the roofs. One more game, or one good lesson and bed?", "Tired games are thrown games. If you're tilted, the loft is open.", "Sit. Breathe. The town's asleep and the castle's still standing."] }
  ];
  const stopNow = (h = new Date().getHours()) => STOPS.find(s => s.from < s.to ? h >= s.from && h < s.to : h >= s.from || h < s.to);

  const css = `
  html.wjWorld body{background:transparent}html.wjWorld{background:#05040a}
  #wjRoom{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
  #wjRoom .img{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(9px) brightness(.32) saturate(1.1);transform:scale(1.04);transition:filter .9s ease,transform .9s ease}
  #wjRoom .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,16,.55),rgba(8,10,16,.78));transition:opacity .9s ease}
  html.wjLook #wjRoom{pointer-events:auto;z-index:2147483000}
  html.wjLook #wjRoom .img{filter:none;transform:scale(1)}html.wjLook #wjRoom .veil{opacity:0}
  html.wjWorld .rail,html.wjWorld #main{transition:transform .9s cubic-bezier(.65,0,.35,1),opacity .9s}
  html.wjLook .rail,html.wjLook #main{transform:translateY(92vh) rotateX(8deg);opacity:.15;pointer-events:none}
  #wjLookBtn{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9002;border:1px solid #ff3df2;background:#07040ee6;color:#ff7af6;border-radius:4px;
    padding:4px 12px;font:700 11px/14px Consolas,'Courier New',monospace;letter-spacing:.18em;cursor:pointer;text-shadow:0 0 6px #ff3df2;box-shadow:0 0 8px #ff3df255}
  #wjLookBtn:hover{background:#ff3df2;color:#07040e;text-shadow:none}
  html.wjT #wjLookBtn{display:none}
  #wjRoomBar{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483100;display:none;align-items:center;gap:12px;padding:9px 14px;
    background:#07040ee8;border:1px solid #b67cff;border-radius:8px;box-shadow:0 0 18px #9b5cff55;font:700 12px Consolas,monospace;letter-spacing:.12em;color:#e9e1ff}
  html.wjLook #wjRoomBar{display:flex}
  @media (max-width:760px){#wjRoomBar{flex-wrap:wrap;justify-content:center;width:calc(100vw - 20px);gap:6px 8px;top:10px;font-size:10px}
    #wjRoomBar .sub{display:none}#wjRoomBar .st{padding:2px 5px}}
  #wjRoomBar span,#wjRoomBar b,#wjRoomBar i{white-space:nowrap}
  html.wjLook .wj-bub{z-index:2147483080!important;max-width:420px}
  #wjRoomBar b{color:#ffc46b}#wjRoomBar i{font-style:normal;color:#7ff6ff}
  #wjRoomBar .st{padding:3px 8px;border:1px solid #6b4d7a;border-radius:4px;color:#a58cb5}#wjRoomBar .st.on{border-color:#ffc46b;color:#ffc46b;box-shadow:0 0 8px #ffc46b55}
  #wjRoomBar button{border:1px solid #ff3df2;background:none;color:#ff7af6;border-radius:4px;padding:3px 10px;font:700 11px Consolas,monospace;letter-spacing:.14em;cursor:pointer}
  #wjRoomBar button:hover{background:#ff3df2;color:#07040e}
  #wjRoomHint{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:2147483100;display:none;font:700 12px Consolas,monospace;letter-spacing:.14em;color:#c8b6ff;text-shadow:0 0 8px #000}
  html.wjLook #wjRoomHint{display:block}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const room = document.createElement('div'); room.id = 'wjRoom'; room.innerHTML = '<div class="img"></div><div class="veil"></div>';
  document.body.appendChild(room); document.documentElement.classList.add('wjWorld');
  const bar = document.createElement('div'); bar.id = 'wjRoomBar'; document.body.appendChild(bar);
  const hint = document.createElement('div'); hint.id = 'wjRoomHint'; hint.textContent = 'click Wuju to talk  ·  Esc or scroll down to go back to your notes'; document.body.appendChild(hint);
  const btn = document.createElement('button'); btn.id = 'wjLookBtn'; btn.textContent = '▲ LOOK UP'; btn.title = "Look up from your notes: Wuju's room (L)"; document.body.appendChild(btn);

  let cur = null, A = null, looking = false, li = 0;
  function setStop(s) {
    cur = s; room.querySelector('.img').style.backgroundImage = `url(${BASE}assets/world/${s.img})`;
    const hh = new Date(); const t = hh.toTimeString().slice(0, 5);
    bar.innerHTML = `<span>WUJU'S ROUTE</span><i>${t}</i><b>${s.name.toUpperCase()}</b><span class="sub">${s.doing}</span>` +
      STOPS.map(x => `<span class="st ${x === s ? 'on' : ''}">${x.name.toUpperCase()} ${String(x.from).padStart(2, '0')}–${String(x.to).padStart(2, '0')}</span>`).join('') +
      '<button data-a="back">▼ BACK TO NOTES</button>';
    bar.querySelector('[data-a=back]').onclick = () => look(false);
  }
  async function wujuIn() {
    const W = window.WUJU; if (!W || !W.Actor) return; W.killAll && W.killAll();
    A = new W.Actor(document.documentElement, { fixed: true, k: (innerHeight * .46) / 600, dismissable: false });
    A.el.style.zIndex = 2147483050; A.el.style.cursor = 'pointer'; A.el.title = 'Talk to Wuju';
    await A.ready([cur.clip, 'wave', 'walk']);
    const x = innerWidth * .64, y = innerHeight * .9;
    A.at(innerWidth + 140, y); A.flip(false);
    await A.walkTo(x, 420); A.show(cur.clip, { loop: true });
    A.el.onclick = async e => { e.stopPropagation(); if (!A) return; await A.play('wave'); if (A && A.alive) A.show(cur.clip, { loop: true });
      say(cur.lines[li++ % cur.lines.length], 6500); };
    setTimeout(() => A && A.alive && looking && say(cur.lines[0], 6000), 400); li = 1;
  }
  function say(t, ms) {                                       // bubble above his head, not over his chest
    if (!A || !A.alive) return; A.say(t, ms); const b = A.bub; if (!b) return;
    const r = A.el.getBoundingClientRect();                   // anchor to where he actually is on this screen
    const w = Math.min(b.offsetWidth, innerWidth - 20);
    const top = innerWidth >= 760 ? innerHeight * .9 - innerHeight * .46 * .92 : r.top + r.height * .06;
    b.style.top = Math.max(70, top - b.offsetHeight - 10) + 'px';
    const cx = innerWidth >= 760 ? innerWidth * .64 : r.left + r.width / 2;
    b.style.left = Math.min(innerWidth - w - 10, Math.max(10, cx - w / 2)) + 'px';
  }
  function look(on) {
    if (on === looking || document.documentElement.classList.contains('wjT')) return;
    looking = on; setStop(stopNow()); document.documentElement.classList.toggle('wjLook', on);
    if (on) wujuIn(); else if (A) { A.kill(); A = null; }
  }
  btn.onclick = () => look(true);
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e.key === 'l' || e.key === 'L') look(!looking); else if (e.key === 'Escape' && looking) look(false); });
  let ups = 0, upT = 0;                                       // scrolling up past the top of your notes = looking up
  addEventListener('wheel', e => {
    if (looking) { if (e.deltaY > 30) look(false); return; }
    const m = document.getElementById('main'); if (!m || m.scrollTop > 0 || e.deltaY >= 0) { ups = 0; return; }
    const t = performance.now(); ups = t - upT < 700 ? ups + 1 : 1; upT = t; if (ups >= 4) { ups = 0; look(true); }
  }, { passive: true });
  setStop(stopNow()); setInterval(() => { const s = stopNow(); if (s !== cur) setStop(s); }, 60000);
  window.WJ_WORLD = { look, stops: STOPS, stopNow };
})();
