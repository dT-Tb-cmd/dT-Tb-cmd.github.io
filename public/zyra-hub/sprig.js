/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Zyra Hub
   File:         duo\zyra-hub\sprig.js
   Made by:      Shadow (Claude)
   Last edited:  2026-12-07 (death rundown button) |  2026-12-07 by Shadow (v3: UPDATED / seen tab states like Wuju; tabs on every tile, lead at 15, forecast, game list, call sheet)
   What it does: The Zyra Hub's world and its guide, SPRIG (an original
                 gardener-spirit mascot), modelled on the Yi Hub's Wuju layer:
                 - SPRIG'S GARDEN: a room behind the page that follows the real
                   clock (06-14 greenhouse study, 14-20 terrace cafe, 20-06 rain
                   conservatory). It stays dim and blurred while you read.
                   LOOK UP (button, L key, or scrolling up past the top) lowers the
                   page; Sprig hops in; click him for a line. Esc goes back.
                 - TOURS: "Tour this page" and "Full hub tour". Sprig stands on the
                   right, the box he talks about is lit up and scrolled into view,
                   captions by his head. Controls < || > and x; keys arrows/space/Esc.
                 - SPRIG tabs: a small tab on each main box; click = Sprig explains
                   that box (what it is, why it wins games, how to read it, what to do).
                 - PHONE: one SPRIG button (bottom right) opens a menu (tours, the
                   garden, how to install on iPhone/Android). Turned sideways, the
                   hub becomes a vine-framed visor with a page-name + clock bar.
                 Sprig moves with code (bob, hop, walk, flip): 4 cut-out poses.
   Art:          assets/world/zy_*.jpg, assets/sprig/*.png (original AI art,
                 ElevenLabs flow zROj1Vv023GusAda6Fl1, Dec 7).
   Needs:        window.ZD (data.js) for live numbers in the lines.
   ============================================================================= */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/sprig\.js.*$/, '');
  const $ = id => document.getElementById(id);
  const Z = window.ZD || {}, W = Z.wincon || {}, B = Z.bench || {}, M = Z.me || {};
  const E = B.elite || {}, L = (B.elo && B.elo.n >= 10) ? B.elo : (B.plat || {}), LN = (B.elo && B.elo.n >= 10) ? 'Bronze' : 'Plat II';
  const S = (M.sig_zyra && M.sig_zyra.n >= 3) ? M.sig_zyra : (M.sig || {});
  const PHONE = '(max-width:760px), (max-height:500px) and (pointer:coarse)';
  const VISOR = '(orientation:landscape) and (max-height:500px)';
  const mqP = matchMedia(PHONE), mqV = matchMedia(VISOR);
  const small = () => mqP.matches && !mqV.matches;

  /* ---------------- the garden ---------------- */
  const STOPS = [
    { id: 'greenhouse', from: 6, to: 14, name: 'Greenhouse study', img: 'zy_greenhouse.jpg', doing: 'reading up on the matchup',
      lines: ['Morning. The seeds are watered, the notes are open. What are we fixing today?', 'Vision wins games before the fight starts. Plant first, fight second.', 'Every game has a pivot minute. We plant a seed there.'] },
    { id: 'terrace', from: 14, to: 20, name: 'Terrace cafe', img: 'zy_terrace.jpg', doing: 'watching replays over noodles',
      lines: ['Afternoon replays. Watch where their jungler walked, not who got the kill.', 'Four deaths or fewer. Say it with me.', 'Queue up with your Yi? Check the call sheet first.'] },
    { id: 'conservatory', from: 20, to: 6, name: 'Rain conservatory', img: 'zy_conservatory.jpg', doing: 'winding down with the rain',
      lines: ['Late. The glowflowers are out. One good game, then bed.', 'Tired games are thrown games. If you are tilted, sit with me a bit.', 'Rain on the glass. Garden grows overnight. So do you.'] }
  ];
  const stopNow = (h = new Date().getHours()) => STOPS.find(s => s.from < s.to ? h >= s.from && h < s.to : h >= s.from || h < s.to);

  const css = `
  html.zyWorld,html.zyWorld body{background:#050a07}html.zyWorld body{background:transparent}
  html.zyWorld .main{background:linear-gradient(180deg,#08100b99,#08100bcc)}
  #zyRoom{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
  #zyRoom .img{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(9px) brightness(.34) saturate(1.1);transform:scale(1.04);transition:filter .9s,transform .9s}
  #zyRoom .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,10,7,.45),rgba(5,10,7,.75));transition:opacity .9s}
  html.zyLook #zyRoom{pointer-events:auto;z-index:2147483000}html.zyLook #zyRoom .img{filter:none;transform:scale(1)}html.zyLook #zyRoom .veil{opacity:0}
  html.zyWorld .rail,html.zyWorld .main{transition:transform .9s cubic-bezier(.65,0,.35,1),opacity .9s}
  html.zyLook .rail,html.zyLook .main{transform:translateY(92vh) rotateX(8deg);opacity:.15;pointer-events:none}
  #zyLookBtn{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9002;border:1px solid #f04fc0;background:#050a07e6;color:#ff8ad8;border-radius:4px;padding:4px 12px;
    font:700 11px/14px Consolas,monospace;letter-spacing:.18em;cursor:pointer;text-shadow:0 0 6px #f04fc0;box-shadow:0 0 8px #f04fc055}
  #zyLookBtn:hover{background:#f04fc0;color:#050a07;text-shadow:none}
  html.zyT #zyLookBtn{display:none}
  #zyBar{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483100;display:none;align-items:center;gap:12px;padding:9px 14px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px);
    background:#050a07e8;border:1px solid #6fbf5a;border-radius:8px;box-shadow:0 0 18px #6fbf5a55;font:700 12px Consolas,monospace;letter-spacing:.12em;color:#e6efe2}
  html.zyLook #zyBar{display:flex}#zyBar b{color:#b8f29a}#zyBar i{font-style:normal;color:#ff8ad8}
  #zyBar .st{padding:3px 8px;border:1px solid #2f5a3a;border-radius:4px;color:#93a79a}#zyBar .st.on{border-color:#b8f29a;color:#b8f29a;box-shadow:0 0 8px #b8f29a55}
  #zyBar button{border:1px solid #f04fc0;background:none;color:#ff8ad8;border-radius:4px;padding:3px 10px;font:700 11px Consolas,monospace;letter-spacing:.14em;cursor:pointer}
  #zyHint{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:2147483100;display:none;font:700 12px Consolas,monospace;letter-spacing:.14em;color:#cfe8c8;text-shadow:0 0 8px #000;text-align:center}
  html.zyLook #zyHint{display:block}
  @media (max-width:760px){#zyBar .sub,#zyBar .st{display:none}#zyBar{font-size:10px;top:10px}}
  /* ---------------- Sprig ---------------- */
  .sprig{position:fixed;z-index:2147483050;height:var(--h,300px);transform-origin:50% 100%;pointer-events:auto;cursor:pointer;filter:drop-shadow(0 8px 12px #000a)}
  .sprig .bd{transform-origin:50% 100%;animation:spBob 2.4s ease-in-out infinite}.sprig img{display:block;height:var(--h,300px);width:auto;user-select:none;-webkit-user-drag:none}
  .sprig.flip .bd{transform:scaleX(-1)}.sprig.flip .bd{animation-name:spBobF}
  @keyframes spBob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-4%) scale(.98,1.02)}}
  @keyframes spBobF{0%,100%{transform:scaleX(-1) translateY(0)}50%{transform:scaleX(-1) translateY(-4%)}}
  .sprig.hop .bd{animation:spHop .42s ease-out 1}.sprig.flip.hop .bd{animation:spHopF .42s ease-out 1}
  @keyframes spHop{0%{transform:scale(1.12,.86)}40%{transform:translateY(-22%) scale(.94,1.08)}80%{transform:scale(1.06,.94)}100%{transform:none}}
  @keyframes spHopF{0%{transform:scaleX(-1) scale(1.12,.86)}40%{transform:scaleX(-1) translateY(-22%) scale(.94,1.08)}100%{transform:scaleX(-1)}}
  .sprig.walk .bd{animation:spWalk .36s ease-in-out infinite}.sprig.flip.walk .bd{animation:spWalkF .36s ease-in-out infinite}
  @keyframes spWalk{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6%) rotate(3deg)}}
  @keyframes spWalkF{0%,100%{transform:scaleX(-1) translateY(0) rotate(-3deg)}50%{transform:scaleX(-1) translateY(-6%) rotate(3deg)}}
  .sp-bub{position:fixed;z-index:2147483080;max-width:min(420px,calc(100vw - 24px));padding:12px 15px;border-radius:14px;background:#0e1811f2;border:1px solid #6fbf5a;
    color:#e6efe2;font:500 15.5px/1.45 "IBM Plex Sans",system-ui,sans-serif;box-shadow:0 10px 30px #000c,0 0 16px #6fbf5a44;animation:spIn .2s ease-out}
  .sp-bub b{color:#b8f29a}.sp-bub .who{display:block;font:800 11px Consolas,monospace;letter-spacing:.18em;color:#ff8ad8;margin-bottom:4px}
  @keyframes spIn{from{opacity:0;transform:translateY(6px)}}
  /* ---------------- tours ---------------- */
  #zyTourBtns{position:fixed;right:16px;bottom:16px;z-index:9001;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
  #zyTourBtns button{border:1px solid #f04fc0;background:#0b0610e6;color:#fff;border-radius:999px;padding:8px 14px;font:700 13px "IBM Plex Sans",system-ui;cursor:pointer;box-shadow:0 0 10px #f04fc055}
  #zyTourBtns button.g{border-color:#6fbf5a;box-shadow:0 0 10px #6fbf5a55}
  #zyTourBtns button:hover{background:#f04fc0;color:#050a07}
  html.zyT #zyTourBtns,html.zyLook #zyTourBtns,html.zyE #zyTourBtns{display:none}
  #zySpot{position:fixed;z-index:2147483040;border-radius:14px;box-shadow:0 0 0 3px #b8f29a,0 0 24px #b8f29a88,0 0 0 9999px #000000a8;pointer-events:none;transition:all .45s cubic-bezier(.4,0,.2,1);display:none}
  html.zyT #zySpot{display:block}
  #zyCtl{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483100;display:none;gap:6px;align-items:center;padding:6px 8px;border-radius:999px;background:#050a07f0;border:1px solid #6fbf5a}
  html.zyT #zyCtl{display:flex}#zyCtl button{border:0;background:#13211a;color:#e6efe2;border-radius:999px;min-width:40px;height:36px;font:700 15px system-ui;cursor:pointer}
  #zyCtl span{font:700 12px Consolas,monospace;color:#93a79a;padding:0 8px;white-space:nowrap}
  /* ---------------- SPRIG tabs ---------------- */
  .zyTab{position:absolute;top:8px;right:10px;z-index:5;border:1px solid #f04fc0;background:#0b0610;color:#ff8ad8;border-radius:5px;padding:2px 7px;
    font:800 10.5px/1.2 Consolas,monospace;letter-spacing:.12em;cursor:pointer;box-shadow:0 0 8px #f04fc055}
  .zyTab:hover{background:#f04fc0;color:#050a07}.zyTabHost{position:relative}
  .zyTab.seen{opacity:.45;box-shadow:none;border-color:#6b4d7a;color:#a58cb5}.zyTab.seen:hover{opacity:1}
  .zyTab.upd{opacity:1;border-color:#00e5ff;color:#7ff6ff;text-shadow:0 0 6px #00e5ff;box-shadow:0 0 12px #00e5ff88}
  .ww>*{position:relative;padding-bottom:34px!important}.ww>*>.zyTab{top:auto;bottom:8px}
  .sp-bub .spDo{margin:0 0 7px;padding:6px 9px;border-radius:7px;background:#b8f29a1c;border-left:3px solid #b8f29a;color:#fff;font-weight:700}.sp-bub .spDo span{display:block;font:800 10px Consolas,monospace;letter-spacing:.16em;color:#b8f29a;margin-bottom:2px}
  .sp-bub .nb{margin-top:9px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:12px;color:#93a79a}
  .sp-bub .nb button{border:1px solid #f04fc0;background:none;color:#ff8ad8;border-radius:5px;padding:2px 9px;font:700 11px Consolas,monospace;letter-spacing:.1em;cursor:pointer}
  .zyNotes{position:fixed;left:24px;top:70px;width:min(560px,42vw);max-height:calc(100vh - 140px);overflow:auto;z-index:2147483090;padding:16px 20px 14px;border-radius:14px;
    background:#08100bf6;border:1px solid #6fbf5a;box-shadow:0 16px 40px #000d,0 0 22px #6fbf5a44;color:#e6efe2;font:500 15px/1.5 "IBM Plex Sans",system-ui,sans-serif;animation:spIn .2s ease-out}
  .zyNotes .hd{display:flex;align-items:center;gap:10px;margin-bottom:4px;font:800 12px Consolas,monospace;letter-spacing:.16em;color:#ff8ad8}.zyNotes .hd b{color:#b8f29a;letter-spacing:.08em}
  .zyNotes .hd button{margin-left:auto;border:1px solid #f04fc0;background:none;color:#ff8ad8;border-radius:4px;cursor:pointer;font:700 13px system-ui;padding:0 7px}
  .zyNotes h4{margin:13px 0 3px;font:800 11.5px Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#b8f29a}.zyNotes p{margin:0}
  @media (max-width:760px){.zyNotes{left:10px;right:10px;width:auto;top:60px;max-height:calc(100vh - 120px)}}
  .zyTabHost.zyGlow{box-shadow:0 0 0 1px #f04fc066,0 0 18px #f04fc033!important}
  /* ---------------- phone ---------------- */
  #zyDock,#zySheet,#zyVisor{display:none}
  @media ${PHONE}{
    #zyTourBtns,#zyLookBtn{display:none!important}
    #zyDock{display:flex;position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:9003;width:60px;height:60px;border-radius:50%;
      align-items:center;justify-content:center;border:2px solid #6fbf5a;background:radial-gradient(circle at 50% 35%,#1d3a24,#050a07);cursor:pointer;box-shadow:0 0 16px #6fbf5a88;padding:0;overflow:hidden}
    #zyDock img{width:84%;margin-top:14%}
    #zyDock::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:1px solid #f04fc077;animation:zyDp 2.6s ease-in-out infinite}
    @keyframes zyDp{50%{transform:scale(1.08);opacity:.3}}
    html.zyT #zyDock,html.zyLook #zyDock{display:none}
    #zySheet.on{display:block;position:fixed;inset:0;z-index:9004;background:#0008;backdrop-filter:blur(3px)}
    #zySheet .pan{position:absolute;left:0;right:0;bottom:0;padding:14px 16px max(18px,env(safe-area-inset-bottom));background:linear-gradient(#10201a,#050a07);border-top:2px solid #6fbf5a;border-radius:18px 18px 0 0;animation:zyUp .22s ease-out}
    @keyframes zyUp{from{transform:translateY(100%)}}
    #zySheet h4{margin:2px 4px 10px;font:800 12px Consolas,monospace;letter-spacing:.2em;color:#b8f29a}
    #zySheet .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #zySheet button{min-height:50px;border-radius:12px;border:1px solid #2f5a3a;background:#ffffff08;color:#e6efe2;font:700 14px system-ui;text-align:left;padding:8px 12px}
    #zySheet button b{display:block;font-size:11px;color:#93a79a;font-weight:600;margin-top:2px}
    #zySheet .tip{margin:12px 4px 0;color:#93a79a;font:600 12.5px system-ui}
    .main{padding-bottom:90px}
    .zyTab{right:8px;font-size:9.5px;padding:1px 5px}
  }
  @media ${VISOR}{
    .app{grid-template-columns:calc(140px + env(safe-area-inset-left)) minmax(0,1fr)!important;grid-template-rows:1fr!important;height:100vh;padding:30px env(safe-area-inset-right) 14px 0;box-sizing:border-box}
    .rail{display:block!important;overflow-y:auto;overflow-x:hidden!important;padding:6px 8px 20px calc(10px + env(safe-area-inset-left))!important;border:0!important;
      background:linear-gradient(90deg,#0d1d12,#07110b)!important;box-shadow:inset -2px 0 0 #6fbf5a66,4px 0 18px #000a;clip-path:polygon(0 0,100% 3%,100% 97%,0 100%)}
    .rail .brand{margin:0 0 6px!important}.rail .brand b{font-size:14px}.rail .brand img{width:28px;height:28px}.rail .brand small{display:none}
    .rail .grp{display:block!important;font:800 9px Consolas,monospace!important;letter-spacing:.2em;color:#ff8ad8!important;margin:10px 4px 2px!important;text-transform:uppercase}
    .rail a.nv{min-height:28px!important;padding:4px 8px!important;font-size:12px!important;border-radius:4px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rail a.nv em{display:none}
    .rail a.nv[aria-current=page]{background:#6fbf5a1c!important;box-shadow:inset 2px 0 0 #b8f29a!important}
    .main{border-radius:14px 14px 22px 22px;box-shadow:inset 0 0 0 1px #6fbf5a55,inset 0 0 40px #6fbf5a22;margin:0 4px}
    #zyVisor{display:block;position:fixed;inset:0;z-index:9000;pointer-events:none}
    #zyVisor .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 3px)}
    #zyVisor .vig{position:absolute;inset:0;background:radial-gradient(120% 140% at 50% 50%,transparent 64%,#06140aaa 88%,#050a07ee)}
    #zyVisor .top{position:absolute;left:50%;top:6px;transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:3px 14px;border:1px solid #6fbf5a;border-radius:6px;background:#050a07e6;
      font:800 11px Consolas,monospace;letter-spacing:.16em;color:#b8f29a;white-space:nowrap}
    #zyVisor .top i{font-style:normal;color:#ff8ad8}
    #zyVisor .c{position:absolute;width:46px;height:46px;border:2px solid #6fbf5a;opacity:.8}
    #zyVisor .c1{left:6px;top:6px;border-right:0;border-bottom:0;border-radius:14px 0 0 0}#zyVisor .c2{right:6px;top:6px;border-left:0;border-bottom:0;border-radius:0 14px 0 0}
    #zyVisor .c3{left:6px;bottom:6px;border-right:0;border-top:0;border-radius:0 0 0 14px}#zyVisor .c4{right:6px;bottom:6px;border-left:0;border-top:0;border-radius:0 0 14px 0}
    #zyDock{width:50px;height:50px}
  }`;
  const st = document.createElement('style'); st.id = 'zySprigCss'; st.textContent = css; document.head.appendChild(st);

  /* ---------------- Sprig, the actor ---------------- */
  const POSE = { idle: 'idle.png', wave: 'wave.png', point: 'point.png', thumbs: 'thumbs.png' };
  Object.values(POSE).forEach(p => { const i = new Image(); i.src = BASE + 'assets/sprig/' + p; });
  class Sprig {
    constructor(h) {
      this.el = document.createElement('div'); this.el.className = 'sprig';
      this.el.innerHTML = '<div class="bd"><img alt="Sprig"></div>'; this.img = this.el.querySelector('img');
      this.h = h; this.el.style.setProperty('--h', Math.round(h) + 'px'); this.pose('idle');
      document.body.appendChild(this.el); this.x = 0; this.y = 0; this.alive = true; this.bub = null;
    }
    pose(p) { this.img.src = BASE + 'assets/sprig/' + (POSE[p] || POSE.idle); return this; }
    at(x, y) { this.x = x; this.y = y; const r = this.el.offsetWidth || this.h * .62; this.el.style.left = (x - r / 2) + 'px'; this.el.style.top = (y - this.h) + 'px'; return this; }
    flip(on) { this.el.classList.toggle('flip', !!on); return this; }
    hop() { this.el.classList.remove('hop'); void this.el.offsetWidth; this.el.classList.add('hop'); return new Promise(r => setTimeout(r, 430)); }
    walkTo(x, y, speed = 520) {
      return new Promise(res => {
        const x0 = this.x, y0 = this.y, d = Math.hypot(x - x0, y - y0), ms = Math.max(250, d / speed * 1000), t0 = performance.now();
        this.flip(x < x0); this.el.classList.add('walk');
        const step = t => { if (!this.alive) return res(); const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          this.at(x0 + (x - x0) * e, y0 + (y - y0) * e); if (k < 1) requestAnimationFrame(step); else { this.el.classList.remove('walk'); this.flip(false); res(); } };
        requestAnimationFrame(step);
      });
    }
    say(html, ms, near) {
      this.hush(); const b = document.createElement('div'); b.className = 'sp-bub'; b.innerHTML = '<span class="who">SPRIG</span>' + html; document.body.appendChild(b); this.bub = b;
      const r = this.el.getBoundingClientRect(), w = Math.min(b.offsetWidth, innerWidth - 24);
      let left = r.left + r.width / 2 - w * .75, top = r.top - b.offsetHeight - 8;
      if (near === 'left') { left = r.left - w - 12; top = r.top + r.height * .1; }
      if (top < 60 || left < 10) { left = Math.min(innerWidth - w - 12, Math.max(12, r.left + r.width / 2 - w / 2)); top = Math.max(60, r.top - b.offsetHeight - 8); }
      b.style.left = Math.max(12, Math.min(innerWidth - w - 12, left)) + 'px'; b.style.top = Math.max(12, top) + 'px';
      if (ms) this._t = setTimeout(() => this.hush(), ms); return b;
    }
    hush() { clearTimeout(this._t); if (this.bub) { this.bub.remove(); this.bub = null; } }
    kill() { this.alive = false; this.hush(); this.el.remove(); }
  }
  window.SPRIG = { Sprig };

  /* ---------------- garden: look up ---------------- */
  const room = document.createElement('div'); room.id = 'zyRoom'; room.innerHTML = '<div class="img"></div><div class="veil"></div>'; document.body.appendChild(room);
  document.documentElement.classList.add('zyWorld');
  const bar = document.createElement('div'); bar.id = 'zyBar'; document.body.appendChild(bar);
  const hint = document.createElement('div'); hint.id = 'zyHint'; hint.textContent = 'tap Sprig to talk  ·  Esc or scroll down to go back to your notes'; document.body.appendChild(hint);
  const lbtn = document.createElement('button'); lbtn.id = 'zyLookBtn'; lbtn.textContent = '▲ LOOK UP'; lbtn.title = "Look up from your notes: Sprig's garden (L)"; document.body.appendChild(lbtn);
  let cur = null, A = null, looking = false, li = 0;
  function setStop(s) {
    cur = s; room.querySelector('.img').style.backgroundImage = `url(${BASE}assets/world/${s.img})`;
    bar.innerHTML = `<span>SPRIG'S GARDEN</span><i>${new Date().toTimeString().slice(0, 5)}</i><b>${s.name.toUpperCase()}</b><span class="sub">${s.doing}</span>` +
      STOPS.map(x => `<span class="st ${x === s ? 'on' : ''}">${x.name.toUpperCase()} ${String(x.from).padStart(2, '0')}–${String(x.to).padStart(2, '0')}</span>`).join('') + '<button data-a="back">▼ BACK TO NOTES</button>';
    bar.querySelector('[data-a=back]').onclick = () => look(false);
  }
  async function sprigIn() {
    if (A) A.kill(); const h = Math.min(innerHeight * .42, 360); A = new Sprig(h);
    const x = innerWidth * (small() ? .5 : .66), y = innerHeight * .92;
    A.at(innerWidth + 120, y); await A.walkTo(x, y, 600); if (!A || !A.alive) return; A.pose('wave'); await A.hop();
    A.say(cur.lines[0], 6500); li = 1; setTimeout(() => A && A.alive && A.pose('idle'), 1600);
    A.el.onclick = async e => { e.stopPropagation(); if (!A) return; A.pose('thumbs'); await A.hop(); A.say(cur.lines[li++ % cur.lines.length], 6500); setTimeout(() => A && A.alive && A.pose('idle'), 1500); };
  }
  function look(on) {
    if (on === looking || document.documentElement.classList.contains('zyT')) return;
    looking = on; setStop(stopNow()); document.documentElement.classList.toggle('zyLook', on); closeSheet();
    if (on) sprigIn(); else if (A) { A.kill(); A = null; }
  }
  lbtn.onclick = () => look(true);
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (document.documentElement.classList.contains('zyT')) return;
    if (e.key === 'l' || e.key === 'L') look(!looking); else if (e.key === 'Escape' && looking) look(false); });
  let ups = 0, upT = 0;
  addEventListener('wheel', e => {
    if (looking) { if (e.deltaY > 30) look(false); return; }
    const m = document.getElementById('main'); if (!m || m.scrollTop > 0 || e.deltaY >= 0) { ups = 0; return; }
    const t = performance.now(); ups = t - upT < 700 ? ups + 1 : 1; upT = t; if (ups >= 4) { ups = 0; look(true); }
  }, { passive: true });
  setStop(stopNow()); setInterval(() => { const s = stopNow(); if (s !== cur) setStop(s); }, 60000);

  /* ---------------- the script ---------------- */
  const p = v => v == null ? '–' : Math.round(v) + '%', n2 = v => v == null ? '–' : (+v).toFixed(2), n0 = v => v == null ? '–' : Math.round(v);
  const TOUR = {
    profile: [
      { sel: '.pf-hero', pose: 'wave', say: `Hey, I'm <b>Sprig</b>. I look after this garden. This is your profile: rank, season and how many Zyra games you have.` },
      { sel: '.wc', pose: 'point', say: `Your <b>win condition</b>. Two rules: <b>4 deaths or fewer</b>, and <b>first drake</b>. Do both and Zyra-type supports win <b>${p(W.both && W.both.win)}</b> of games.` },
      { sel: '#sgGrid', pose: 'point', say: `Your <b>signature stats</b>. The pink dot is you, grey is ${LN} Zyras, green is the top one-tricks. Get the pink dot to the right.` },
      { sel: '#wwTiles', pose: 'point', say: `What wins games for supports like you. Deaths first, then the drake, then lane gold and vision.` },
      { sel: '#fixList', pose: 'thumbs', say: `<b>Fix first</b>: the few things furthest below your elo. Work top to bottom.` } ],
    'call-sheet': [
      { sel: '.pick', pose: 'point', say: `Type their <b>support</b> and their <b>jungler</b>. On the PC hub, <b>Load my live game</b> fills them in for you.` },
      { sel: '#cLane', pose: 'point', say: `How mage supports do against that support, and the plan for the lane.` },
      { sel: '#cJg', pose: 'point', say: `How often their jungler kills bot lane before 8:00, and when. Have a seed down before he shows.` },
      { sel: '#cJobs', pose: 'thumbs', say: `Your <b>3 jobs</b> this game. Read them in champ select.` } ],
    vision: [ { sel: '.vframe', pose: 'point', say: `The <b>vision clock</b>: where the enemy jungler really is at each minute. Your wards are for him. Slide the minute and read the plan.` } ],
    protocol: [
      { sel: '.stp:nth-of-type(1)', pose: 'point', say: `The duo plan, top to bottom. Step 1: win lane with poke.` },
      { sel: '.stp:nth-of-type(2)', pose: 'point', say: `Step 2 is the special one: a W seed on the pivot spot at 2:00 tells your Yi which way their jungler went.` },
      { sel: '.stp:nth-of-type(3)', pose: 'point', say: `Step 3: E when Yi is in range, R after he commits.` },
      { sel: '.stp:nth-of-type(4)', pose: 'thumbs', say: `Then first drake, then end it with Yi. Same plan as his call sheet.` } ],
    kit: [ { sel: '#v-kit .pf-card', pose: 'point', say: `Zyra's exact numbers from the game files. The <b>W seed</b> lasts 60 seconds and reveals whoever steps on it: that's your free trap ward.` } ],
    why: [ { sel: '#v-why .pf-card', pose: 'point', say: `Why Zyra: with a mage support, Master Yi wins the most and has the safest floor.` } ],
    'one-tricks': [
      { sel: '#otCmp', pose: 'point', say: `You next to <b>Bronze</b>, Plat II and the <b>best Zyras</b> on the same numbers. Teal means one-trick level, red means below your elo.` },
      { sel: '#otList', pose: 'thumbs', say: `The one-tricks themselves. Watch how often they ward and how few times they die.` } ],
    'game-review': [
      { sel: '#grFrame', pose: 'point', say: `Game review, laid out like TJ's: your habits, then pick a game for the win-chance line, the 3 biggest swings, and how you did next to elite supports. Hit <b>▶ Sprig: run down this game</b> and I'll walk you through it.` } ],
    mechanics: [ { sel: '#hmFrame', pose: 'point', say: `The <b>Hidden mechanics lab</b>: hidden rules of your seeds and plants to test in the Practice Tool. Do each card, mark it confirmed, changed or broken, then hit <b>Copy results</b> and send them over.` } ],
    deaths: [ { sel: '.dmap', pose: 'point', say: `Every death on one map. Yellow is before 15 minutes. Where the dots bunch up is where you face-check: send a seed in first.` } ]
  };
  const ORDER = ['profile', 'call-sheet', 'vision', 'protocol', 'kit', 'why', 'mechanics', 'one-tricks', 'game-review', 'deaths'];
  const NAMES = { profile: 'Profile', 'call-sheet': 'Call sheet', vision: 'Vision clock', protocol: 'Duo protocol', kit: 'Zyra kit', why: 'Why Zyra', 'one-tricks': 'Elite one-tricks', 'game-review': 'Game review', deaths: 'Death map', mechanics: 'Hidden mechanics lab' };


  /* ---------------- deep notes (like Wuju's NOTES): what it measures, where the number comes from, why it matters, the trap, what to do ---------------- */
  const NOTES = {
    wc: [['What it measures', 'Two habits that go with winning for Zyra-type supports: finishing with 4 deaths or fewer, and your team taking the first dragon.'],
      ['Where the numbers come from', `${W.n || '–'} ranked solo games with a mage support (${W.zyra_n || '–'} on Zyra), Bronze to Challenger, 15 minutes or longer. Win rate when the habit happened vs when it did not.`],
      ['Why it matters', 'A support who dies gives gold and map control and leaves the ADC alone. Zyra has no dash, so deaths are the thing she controls most. First drake is a team result, but you set it up with vision and by being there with Yi.'],
      ['The trap', 'These go with winning; they do not prove one causes the other. A team that is already winning dies less. Still, the death count is yours: nobody forces the face-check.'],
      ['What to do', 'Count your deaths during the game. After the third: only fights your team starts. Ward the drake a minute before it spawns.']],
    ww: [['What it measures', 'Four habits and the win rate when supports do them vs when they don\'t.'], ['Where the numbers come from', 'Same ranked mage-support games as the win condition.'],
      ['Why it matters', 'It ranks what to work on: the bigger the gap between the two numbers, the more the habit is worth.'], ['The trap', 'Lane gold and vision partly follow from winning. Treat them as signs you are playing well, not shortcuts.'],
      ['What to do', 'Deaths first, then the drake. Then a ward every minute.']],
    fix: [['What it measures', 'Your stats that are below Bronze Zyras (your elo), biggest gap first.'], ['Where the numbers come from', 'Your support games against 178 Bronze and 40 elite Zyra games. Until you have 3 Zyra games, yours come from your support games on other champions.'],
      ['Why it matters', 'Fixing the habit furthest below your elo gains the most for the least effort.'], ['The trap', 'Trying to fix everything at once. One habit per session sticks; five don\'t.'], ['What to do', 'Pick the top line. Say it before every game this week.']],
    sig: [['How to read it', 'The big number is you. On the bar: the pink dot is you, grey is Bronze Zyras (your elo), blue is Plat II, green is the top one-tricks. Further right is better.'],
      ['Where the numbers come from', 'Medians of your support games and of each group\'s ranked Zyra support games. Real wards only: Riot logs Zyra seeds as wards, so they are left out.'],
      ['Why these groups', 'Bronze is where you are, the one-tricks are where you are going. Passing the grey dot means you play that habit above your rank.'],
      ['The trap', 'Small samples move a lot. Seven games can swing a median. Trust it more after 10+ games.'], ['What to do', 'Red tags first: those are habits where even your own rank is ahead of you.']],
    lane: [['What it measures', 'How mage supports do against this support (or support type): win rate, gold vs them at 15, deaths before 15.'], ['Where the numbers come from', 'Ranked mage-support games in the warehouse. Under 5 games against one champion, it uses the whole type.'],
      ['Why it matters', 'It tells you whether to play for kills in lane or for your jungler.'], ['The trap', 'Matchup numbers are averages. A great player on their side beats the average.'], ['What to do', 'Read the plan line in champ select and play it for the first 6 minutes.']],
    jg: [['What it measures', 'How often their jungler gets a bot-lane kill before 8:00, and when the first one usually happens.'], ['Where the numbers come from', 'Ranked games: kills on bot lane or support before 8:00 that their jungler took part in.'],
      ['Why it matters', 'Early ganks are where supports die first. Knowing the minute lets you have a seed down before he arrives.'], ['The trap', 'It does not show ganks that failed or never came. Seeing him is still better than guessing.'],
      ['What to do', 'Seed the river bush and tri-bush 30 seconds before his usual time. Ping Yi when he shows.']],
    jobs: [['What it measures', 'The three things that decide most of a support\'s game.'], ['Why it matters', 'In a live game you can\'t think about 20 stats. Three you can.'], ['What to do', 'Say them out loud in champ select. Check them after the game in Game review.']],
    ot: [['How to read it', 'Your column against Bronze, Plat II and the one-tricks on the same stats. Teal = one-trick level, red = below your elo.'], ['Where the numbers come from', 'Medians of ranked Zyra support games for each group; yours from your support games.'],
      ['Why it matters', 'It shows which gaps are rank gaps (Bronze vs one-tricks) and which are yours alone (you vs Bronze).'], ['The trap', 'The one-trick sample is small (40 games). Read it as direction.'], ['What to do', 'Close the gaps to Bronze first, then chase the one-trick column.']],
    review: [['How to read it', 'Top: did you hit the two rules. Then what went right, what to fix, your stats against your elo and the one-tricks, and where you died.'], ['Where the numbers come from', 'Riot\'s match and minute-by-minute timeline for that game.'],
      ['Why it matters', 'One game shows the habit in action, so the fix is concrete.'], ['The trap', 'One game is noise. Look for the same miss across several games.'], ['What to do', 'If both rules are green and you lost, it was not on you. If not, fix the first red note.']],
    dmap: [['How to read it', 'Every death of yours before 15:00 on the map. Use the slider for time, the chips for champion and death type, and hover a dot to replay the fight.'], ['Where the numbers come from', 'Riot kill events with positions, plus where both teams were in the seconds before.'],
      ['Why it matters', 'Deaths are rule 1. A cluster is a habit, not bad luck.'], ['The trap', 'Riot does not record wards or what was visible, so "spotted" spots are estimates from the fight.'], ['What to do', 'Find your biggest cluster. That is where to send a seed first, or stop walking.']],
    imp: [['How to read it', 'Your goals, frozen at a baseline. Each card: where you started, your last 10 games, and the target. Grey tick = start, white dot = now, flag = target.'], ['Where the numbers come from', 'Your support games, oldest first. The baseline was frozen on Dec 7 from your last 7 support games.'],
      ['Why it matters', 'A habit only counts if it shows up game after game. This tracks it.'], ['The trap', 'Few games so far, so one game moves the line a lot.'], ['What to do', 'Play Zyra games. After 5 games since the baseline, the status uses those games.']],
    pool: [['What it measures', 'Your support champions scored on your own results (pulled toward 50% so 2 games can\'t look like 20) and how each does in Plat II support games.'], ['Where the numbers come from', 'Your support games and ranked Plat II games in the warehouse. Zyra has no games of yours yet, so her score uses Plat II supports on her.'],
      ['Why it matters', 'One or two champions means fewer new matchups and faster habits.'], ['The trap', 'A champion you are 2–0 on looks great on two games. Give it 10.'], ['What to do', 'Zyra first. Keep one backup for when she is banned.']],
    champs: [['How to read it', 'Pick a champion. The radar puts you against Master+ supports on that champion: the dashed ring is their average, further out is better.'], ['Where the numbers come from', 'Your support games on that champion vs Master+ ranked games on it (10+ games needed).'],
      ['Why it matters', 'It shows the shape of your game: where you match good players and where you fall short.'], ['The trap', 'Under 10 games of yours the shape is rough.'], ['What to do', 'Look for the point furthest inside the ring. That is the habit to copy first.']]
  };
  NOTES.lead = NOTES.lead || [['What it measures', 'Your gold minus the enemy support\'s gold at 15:00, split into support item & farm, kill gold and assist gold, and what your deaths cost.'], ['Where the numbers come from', 'Riot\'s 15-minute frames and kill log for your support games. Assist gold and gold lost while dead are estimates.'], ['Why it matters', 'Supports that are ahead at 15 win far more. Most of the gap at low elo is bounties handed over by dying.'], ['The trap', 'A few games make big swings. Wait for 10+ before trusting it.'], ['What to do', 'Zero deaths before 15 first. Then poke for the support item stacks.']];
  NOTES.fc = NOTES.fc || [['What it measures', 'Your win rate predicted from four early numbers: deaths before 15, gold vs their support, wards before 15, first drake. Then again with one fixed at a time.'], ['Where the numbers come from', 'A logistic regression trained on every ranked support game in the warehouse (Bronze, Plat II, elite).'], ['Why it matters', 'It ranks your fixes by how many wins each is worth.'], ['The trap', 'It shows what goes with winning, it cannot prove cause, and it only calls about 6 games in 10 right.'], ['What to do', 'Work on the longest bar first.']];
  NOTES.draft = NOTES.draft || [['What it measures', 'Zyra (or mage-support) win rate and gold at 15 into their support and ADC, with your ADC, and how often their jungler kills bot lane before 8:00.'], ['Where the numbers come from', 'Ranked games in the warehouse. Zyra numbers when there are 3+ games, mage supports otherwise.'], ['The trap', 'A matchup with 4 games can swing either way. The game count is next to every number.'], ['What to do', 'Read the call in loading screen. The two rules (4 deaths or fewer, first drake) beat any matchup.']];
  NOTES.build = NOTES.build || [['What it measures', 'Rune pages, summoners, boots and items Zyra players finish, with games and win rate.'], ['Where the numbers come from', 'Ranked Zyra support games: elite one-tricks, Plat II and Bronze.'], ['The trap', 'Win rate is what happened, not what the item did. Item impact has the cleaner number.'], ['What to do', 'Copy the elite page and first two items. Change only with a reason.']];
  NOTES.items = NOTES.items || [['What it measures', 'Win Probability Added: change in your team\'s win chance in the 3 minutes after an item finishes.'], ['Where the numbers come from', 'A win-chance model trained on every game in the warehouse, scored out-of-fold.'], ['The trap', 'Under 20 buys the number is noise. Late items look great because games are already decided.'], ['What to do', 'Lean on items with many buys and a green bar.']];
  NOTES.ranks = NOTES.ranks || [['What it measures', 'Where each of your numbers sits on the ladder, from Iron to Challenger.'], ['Where the numbers come from', 'Bronze, Plat II and one-trick games are measured. A rank in between is estimated from where your number falls between them, so it shows with ≈.'], ['Why it matters', 'A card that changes material is a habit that actually improved, not a lucky game.'], ['What to do', 'Turn the red cards into metal first. Then push the metal ones into gems.']];
  NOTES.board = NOTES.board || [['What it measures', 'Every stat we can measure for your role, grouped by job, each in the material of the rank it plays at.'], ['Where the numbers come from', 'Your games vs Bronze, Plat II and one-trick Zyra games; win impact from every ranked support game in the warehouse.'], ['The trap', 'A gem on a ●○○ stat looks great but barely wins games. Read the dots.'], ['What to do', 'Tick \'Only stats that win games\' and turn those red squares into metal first.']];
  let NP = null;
  function closeNotes() { if (NP) { NP.remove(); NP = null; } }
  function openNotes(key, title) { closeNotes(); const n = NOTES[key]; if (!n) return;
    NP = document.createElement('div'); NP.className = 'zyNotes';
    NP.innerHTML = `<div class="hd"><span>SPRIG'S NOTES</span><b>${title || ''}</b><button title="Close">✕</button></div>` + n.map(([h, t]) => `<h4>${h}</h4><p>${t}</p>`).join('');
    document.body.appendChild(NP); NP.querySelector('button').onclick = closeNotes; }
  /* explain tabs: what it is -> why it wins -> how to read yours -> what to do */
  const EXPL = [
    ['.wc', 'wc', 'WIN CONDITION', () => `<b>Your win condition.</b> Two rules from ${W.n || '–'} ranked games with a Zyra-type support. Deaths are the big one: 4 or fewer wins ${p(W.deaths && W.deaths.met_win)}, more wins ${p(W.deaths && W.deaths.not_win)}. First drake adds the rest. You hit rule 1 in ${p(S.deaths_le4)} of your support games, so that's the one to work on.`],
    ['#grBoard', 'ranks', 'RANKS', () => `<b>Your scoreboard.</b> Each card's tag says what rank that number plays at, and the card is made of it: <b>bronze, silver, gold and platinum shine like metal</b>, <b>emerald and diamond are cut gems</b>. Climb a rank and the card changes material. Green glow is one-trick level, red is below your elo. The star count is how many are already at one-trick level: fill the board.`],
    ['#leadWhy', 'lead', 'LEAD AT 15', () => `<b>Your lead at 15.</b> Your gold minus the enemy support's at 15:00, split by where it came from. Left side: what you earned. Right side: what your deaths gave away. If the red bars are bigger than the whole lead, deaths are the fix, not farming.`],
    ['#fcBox', 'fc', 'FORECAST', () => `<b>Your forecast.</b> A win model trained on thousands of ranked support games, fed only your first 15 minutes. Each bar is your win rate if you fixed one thing. The longest bar is the habit worth the most. It is a forecast, not a promise.`],
    ['#glist', 'review', 'YOUR GAMES', () => `<b>Your games.</b> Every game pulled, newest first. Click one to check it against your two rules.`],
    ['#esup', 'lane', 'THEIR SUPPORT', () => `<b>Their support.</b> What the enemy support does to you and the one thing to watch for. Read it in loading screen.`],
    ['#ejg', 'jg', 'THEIR JUNGLER', () => `<b>Their jungler.</b> Where he likes to be early, so your seed goes there before he does.`],
    ['#otList', 'ot', 'ONE-TRICKS', () => `<b>The one-tricks.</b> The best Zyra players on the ladder, with their numbers. Click one to put yourself next to them.`],
    ['#ztCall', 'draft', 'THE CALL', () => `<b>The call.</b> Built from how Zyra and mage supports did into the champions you typed. Red lines are the danger: read those out loud in loading screen.`],
    ['#ztBuild .card', 'build', 'BUILD LAB', () => `<b>Build Lab.</b> What Zyra players actually build. Pick the group at the top: elite is the goal, Bronze is what your elo does. Green pills beat that group's average, red ones lose more.`],
    ['#ztItems .card', 'items', 'ITEM IMPACT', () => `<b>Item impact.</b> How much each item moved the team's win chance in the 3 minutes after it was finished. Thin means few buys, so don't trust it yet.`],
    ['#fixList', 'fix', 'FIX FIRST', () => `<b>Fix first.</b> I only list what's below your elo, biggest first. Fix one per session, not all of them.`],
    ['#impBox', 'imp', 'TRACKER', () => `<b>Improvement tracker.</b> Your goals with where you started, your last 10 and the target. A goal turns green when your games pass the target.`],
    ['#dmBox', 'dmap', 'DEATH MAP', () => `<b>Death map.</b> Every death before 15:00. A cluster is a habit. Hover a dot to replay the fight and see who caught you.`],
    ['#ppBox', 'pool', 'CHAMP POOL', () => `<b>Champion pool pick.</b> Your support champions scored on your results and on Plat II. Play the two it picks for your next 20 games.`],
    ['#chBody', 'champs', 'YOUR CHAMPS', () => `<b>Your champions.</b> Click one: the radar puts you against Master+ supports on it. Further out is better; the dashed ring is their average.`],
    ['#cLane', 'lane', 'LANE', () => `<b>Lane.</b> Win rate and gold for mage supports against this support type. Under 45% means play for the jungler, not the lane kill.`],
    ['#cJg', 'jg', 'THEIR JUNGLER', () => `<b>Their jungler.</b> If he kills bot lane often before 8:00, your W seed in the river bush is a life saver. Put it down 30 seconds before his usual time.`],
    ['#cJobs', 'jobs', '3 JOBS', () => `<b>3 jobs.</b> These three cover most of what decides a support's game. Say them out loud in champ select.`],
    ['#otCmp', 'ot', 'YOU VS THE BEST', () => `<b>You vs the best.</b> Your elo column is the bar to clear first. The one-trick column is where you're headed. Vision and control wards are the easiest gaps to close.`],
    ['#rvbox', 'review', 'GAME REVIEW', () => `<b>Game review.</b> Read the two rule boxes first. If both are green and you lost, it wasn't on you.`],
    ['#v-deaths .dmap', 'dmap', 'DEATH MAP', () => `<b>Death map.</b> Clusters are habits. A cluster in their jungle means face-checking: send a seed in first.`]
  ];
  function tabs() {
    const sig = document.querySelectorAll('#sgGrid .sg');
    sig.forEach(el => { const h = el.querySelector('h4'); addTab(el, () => { const nt = el.querySelector('.nt'), tg = el.querySelector('.tag');
      return `<b>${h ? h.textContent : ''}.</b> ${nt ? nt.textContent : ''} ${tg ? 'Right now: <b>' + tg.textContent.toLowerCase() + '</b>.' : ''} Get the pink dot past the grey one first, then chase the green.`; }, 'sig', h ? h.textContent.toUpperCase() : 'STAT'); });
    const ROWT = { Fighting: 'Fighting: kills, assists, damage. For supports <b>assists and KDA</b> line up with winning most; kill participation and CC time barely do on their own.',
      Survival: 'Survival: staying alive. <b>Deaths and time spent dead</b> are among the strongest win signals for a support: dead supports can\'t ward, peel or zone.',
      Economy: 'Economy: gold. <b>Gold per minute and gold over their support at 15</b> are strong. Supports shouldn\'t farm, so CS barely matters.',
      Vision: 'Vision: wards. At your elo these <b>barely change who wins</b> on their own, but they\'re the biggest gap to the one-tricks. Ward with a reason.',
      Objectives: 'Objectives: drakes and towers. The <b>strongest row of all</b>: supports who help take drakes and towers win games.' };
    document.querySelectorAll('#sbBoard .sbRow').forEach(el => { if (!el.offsetParent) return; const g = el.dataset.g; addTab(el, () => (ROWT[g] || g) + ' Click any square for what it means.', 'board', g.toUpperCase()); });
    document.querySelectorAll('#sbProg .sbRow').forEach(el => { if (!el.offsetParent) return; addTab(el, () => `<b>${el.dataset.g} progress.</b> This row in your last 10 games against the games before. <b>Green ▲</b> got better, red ▼ got worse, grey • stayed flat. The bottom line shows a rank change.`, 'board', 'PROGRESS ' + el.dataset.g.toUpperCase()); });
    document.querySelectorAll('#wwTiles > *').forEach((el, i) => { if (!el.offsetParent) return; const b = el.querySelector('b,strong'), s = el.querySelector('span,small'), lab = (el.innerText || '').replace(/SPRIG ▸|UPDATED ▸/g, '').trim().split('\n');
      addTab(el, () => `<b>${lab[0] || ''} ${lab[1] || ''}.</b> That is the win rate for Zyra-type supports when this happens. ${lab.slice(2).join(' ')}: the gap between the two numbers is how much this habit is worth.`, 'ww', 'WHAT WINS ' + (i + 1)); });
    document.querySelectorAll('.wc-part').forEach((el, i) => { if (!el.offsetParent) return; const h = el.querySelector('h4');
      addTab(el, () => `<b>${h ? h.textContent : 'Rule ' + (i + 1)}.</b> One of your two win-condition rules. The big number is the win rate when it happens, the small one when it doesn't. ${(el.querySelector('.wc-cue') || {}).textContent || ''}`, 'wc', 'RULE ' + (i + 1)); });
    EXPL.forEach(([sel, nk, title, fn]) => { const el = document.querySelector(sel); if (el && el.offsetParent !== null || (el && sel.startsWith('#v-'))) addTab(el.closest('.pf-card,.wc,.dmap,.imp,.ppick,.ch') || el, fn, nk, title); });
  }
  /* seen / UPDATED (like Wuju): dim once read, glows cyan UPDATED when the box's numbers change after you read it */
  const SEENK = 'zyhub-sp-seen';
  function hashOf(el) { const t = (el.innerText || '').replace(/SPRIG ▸|UPDATED ▸/g, '').replace(/\s+/g, ' ').slice(0, 4000); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }
  function seenMap() { try { return JSON.parse(localStorage.getItem(SEENK) || '{}'); } catch (e) { return {}; } }
  function tState(t) { const m = seenMap(), k = t.dataset.key, h = hashOf(t.__host), seen = m[k] === h, upd = !!m[k] && m[k] !== h;
    t.classList.toggle('seen', seen); t.classList.toggle('upd', upd); const tx = upd ? 'UPDATED ▸' : 'SPRIG ▸'; if (t.textContent !== tx) t.textContent = tx; }
  function tMark(t) { const m = seenMap(); m[t.dataset.key] = hashOf(t.__host); try { localStorage.setItem(SEENK, JSON.stringify(m)); } catch (e) { } tState(t); }
  function addTab(host, fn, nk, title) {
    if (!host) return; const ex = host.querySelector(':scope > .zyTab'); if (ex) { tState(ex); return; }
    host.classList.add('zyTabHost'); const t = document.createElement('button'); t.className = 'zyTab'; t.textContent = 'SPRIG ▸'; t.title = 'Sprig explains this';
    t.__host = host; t.dataset.key = (location.hash || '#profile') + '|' + title;
    t.onclick = e => { e.stopPropagation(); tMark(t); explain(host, fn(), nk, title); }; host.appendChild(t); tState(t);
  }
  let EA = null;
  async function explain(host, html, nk, title) {
    if (EA) EA.kill(); if (T) return; const h = small() ? 150 : Math.min(innerHeight * .42, 300); EA = new Sprig(h);
    host.scrollIntoView({ block: 'center', behavior: 'smooth' }); host.classList.add('zyGlow'); document.documentElement.classList.add('zyE');
    EA.at(innerWidth + 100, innerHeight - 8); await EA.walkTo(innerWidth - h * .36, innerHeight - 8, 900);
    if (!EA || !EA.alive) return; EA.pose('point'); await EA.hop();
    const SBo = window.SBOARD, ck = nk === 'sig' && SBo && SBo.keyFor ? SBo.keyFor(title) : null, doit = ck && SBo.doFor ? SBo.doFor(ck) : '';   // 2026-12-07: action first + COACHING
    if (doit) html = `<div class="spDo"><span>DO THIS</span>${doit.replace(/</g, '&lt;')}</div>` + html;
    const bub = EA.say(html + `<div class="nb">${NOTES[nk] ? '<button data-n="1">DEEP NOTES ▸</button>' : ''}${ck ? '<button data-c="1">COACHING ▸</button>' : ''}<span>tap Sprig or press Esc to close</span></div>`, 0, small() ? null : 'left');
    const nbt = bub && bub.querySelector('[data-n]'); if (nbt) nbt.onclick = e => { e.stopPropagation(); openNotes(nk, title); };
    const cbt = bub && bub.querySelector('[data-c]'); if (cbt) cbt.onclick = e => { e.stopPropagation(); if (EA) { EA.kill(); EA = null; } closeNotes(); host.classList.remove('zyGlow'); document.documentElement.classList.remove('zyE'); SBo.coach(ck); };
    const done = () => { if (EA) { EA.kill(); EA = null; } closeNotes(); host.classList.remove('zyGlow'); document.documentElement.classList.remove('zyE'); removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') { if (NP) closeNotes(); else done(); } };
    EA.el.onclick = done; addEventListener('keydown', esc);
  }

  /* ---------------- tours ---------------- */
  const tb = document.createElement('div'); tb.id = 'zyTourBtns';
  tb.innerHTML = '<button class="g" data-t="all">🎬 Full hub tour</button><button data-t="page">🎙 Tour this page</button>'; document.body.appendChild(tb);
  const spot = document.createElement('div'); spot.id = 'zySpot'; document.body.appendChild(spot);
  const ctl = document.createElement('div'); ctl.id = 'zyCtl'; ctl.innerHTML = '<button data-c="prev" title="Back (←)">◀</button><span></span><button data-c="next" title="Next (→)">▶</button><button data-c="x" title="Close (Esc)">✕</button>'; document.body.appendChild(ctl);
  let T = null, TA = null;
  const view = () => { const h = location.hash.slice(1); return ORDER.includes(h) ? h : 'profile'; };
  function tour(which) {
    if (looking) look(false); if (EA) { EA.kill(); EA = null; } closeSheet();
    const pages = which === 'all' ? ORDER : [view()];
    const steps = Array.isArray(which) ? which : []; if (!Array.isArray(which)) pages.forEach(pg => (TOUR[pg] || []).forEach((s, i) => steps.push(Object.assign({ page: pg, first: i === 0 }, s))));
    T = { steps, i: 0 }; document.documentElement.classList.add('zyT');
    const h = small() ? 170 : Math.min(innerHeight * .5, 380); TA = new Sprig(h); TA.at(innerWidth + 120, innerHeight - 8);
    TA.walkTo(innerWidth - h * (small() ? .32 : .38), innerHeight - 8, 700).then(() => go(0));
  }
  async function go(i) {
    if (!T) return; T.i = Math.max(0, Math.min(T.steps.length - 1, i)); const s = T.steps[T.i];
    if (view() !== s.page) { location.hash = s.page; await new Promise(r => setTimeout(r, 350)); }
    ctl.querySelector('span').textContent = `${s.label || NAMES[s.page]} · ${T.i + 1} / ${T.steps.length}`;
    if (s.act) { try { s.act(); } catch (e) { } await new Promise(r => setTimeout(r, 300)); if (!T) return; }
    const el = document.querySelector('.view.on ' + s.sel) || document.querySelector(s.sel);
    if (el) { el.scrollIntoView({ block: small() ? 'start' : 'center', behavior: 'smooth' }); await new Promise(r => setTimeout(r, 450));
      const r = el.getBoundingClientRect(), pad = 8, maxH = innerHeight * (small() ? .5 : .8);
      Object.assign(spot.style, { left: r.left - pad + 'px', top: Math.max(4, r.top - pad) + 'px', width: r.width + pad * 2 + 'px', height: Math.min(r.height + pad * 2, maxH) + 'px', display: '' });
    } else spot.style.display = 'none';
    if (!TA) return; TA.pose(s.pose || 'idle'); await TA.hop(); if (!T) return;
    TA.say(s.say + (T.i === T.steps.length - 1 ? '<div style="margin-top:8px;font-size:12px;color:#93a79a">That\'s the tour. ✕ to close.</div>' : ''), 0);
  }
  function endTour() { T = null; if (TA) { TA.kill(); TA = null; } spot.style.display = 'none'; document.documentElement.classList.remove('zyT'); }
  tb.onclick = e => { const b = e.target.closest('button'); if (b) tour(b.dataset.t); };
  ctl.onclick = e => { const b = e.target.closest('button'); if (!b || !T) return; if (b.dataset.c === 'x') endTour(); else go(T.i + (b.dataset.c === 'next' ? 1 : -1)); };
  addEventListener('keydown', e => { if (!T) return; if (e.key === 'Escape') endTour(); else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(T.i + 1); } else if (e.key === 'ArrowLeft') go(T.i - 1); });
  addEventListener('resize', () => { if (T) go(T.i); });

  /* ---------------- phone ---------------- */
  const dock = document.createElement('button'); dock.id = 'zyDock'; dock.title = 'Sprig'; dock.innerHTML = `<img src="${BASE}assets/sprig/idle.png" alt="Sprig">`; document.body.appendChild(dock);
  const sheet = document.createElement('div'); sheet.id = 'zySheet'; document.body.appendChild(sheet);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function openSheet() {
    sheet.innerHTML = `<div class="pan"><h4>SPRIG</h4><div class="g">
      <button data-a="page">🎙 Tour this page<b>${NAMES[view()]}</b></button><button data-a="all">🎬 Full hub tour<b>all ${ORDER.length} pages</b></button>
      <button data-a="look">🌿 Sprig's garden<b>${stopNow().name}</b></button><button data-a="vision">🕐 Vision clock<b>where he is now</b></button></div>
      ${standalone ? '' : `<p class="tip">${ios ? 'Put the hub on your home screen: tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>.' : 'Put the hub on your home screen: browser menu ⋮, then <b>Add to Home screen</b>.'}</p>`}
      <p class="tip">Tip: tap any <b>SPRIG ▸</b> tab on a box and he explains it.</p></div>`;
    sheet.classList.add('on');
    sheet.onclick = e => { const b = e.target.closest('button'); if (!b) { if (e.target === sheet) closeSheet(); return; } const a = b.dataset.a; closeSheet();
      if (a === 'look') look(true); else if (a === 'vision') location.hash = 'vision'; else tour(a); };
  }
  function closeSheet() { sheet.classList.remove('on'); }
  dock.onclick = openSheet;
  const vis = document.createElement('div'); vis.id = 'zyVisor';
  vis.innerHTML = '<div class="scan"></div><div class="vig"></div><div class="c c1"></div><div class="c c2"></div><div class="c c3"></div><div class="c c4"></div><div class="top"><span>ZYRA HUB</span><b id="zyVp"></b><i id="zyVt"></i></div>';
  document.body.appendChild(vis);
  const vt = () => { const a = $('zyVp'), b = $('zyVt'); if (a) a.textContent = (NAMES[view()] || '').toUpperCase(); if (b) b.textContent = new Date().toTimeString().slice(0, 5); };
  vt(); setInterval(vt, 20000); addEventListener('hashchange', () => { vt(); if (EA) { EA.kill(); EA = null; } });

  const ready = () => { setTimeout(tabs, 300); setInterval(tabs, 1500); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready); else ready();

  /* ---------------- death rundown (Shadow, 2026-12-07; same idea as Wuju's in the Yi Hub) ----------------
     Built live from his own death list (profile rp.deaths): each window (0-4, 4-8, 8-12, 12-15) gets its
     count, worst zone and how they happened; a real death is replayed; a rule only where there are 8+ deaths. */
  function deathRun() {
    const P = window.DMLAST, R = P && P.rp; if (!R || !R.deaths || !R.deaths.length) return;
    const D = R.deaths, G = R.games || [], ng = G.length, MIN = 8, pc = (a, b) => b ? Math.round(100 * a / b) : 0;
    const HOW = { hunted: 'caught', facecheck: 'ran into them', fight: 'lost a fight' };
    const zp = z => /^(your|their)/.test(z) ? z : 'the ' + z, inW = (d, a, b) => d[0] >= a && d[0] < (b >= 15 ? b + 1 : b);
    const top = xs => { const c = {}; xs.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0] || [null, 0]; };
    const clk = q => { const b = document.querySelector(q); if (b) b.click(); };
    const pre = (a, b) => () => clk(`.dm-pre button[data-a="${a}"][data-b="${b}"]`);
    const mm = m => `${Math.floor(m)}:${String(Math.round(m % 1 * 60)).padStart(2, '0')}`;
    const RULE = { hunted: z => `Mostly you got caught: they saw you first and walked to you. Ward ahead of where you walk in ${zp(z)}, and move with your ADC or toward your team, not alone.`,
      facecheck: z => `Mostly you walked into them. No walking into fog in ${zp(z)}: drop a ward or a W seed first, or go around.`,
      fight: z => `Mostly you took a fight and lost it. Before you go in, count them. Two or more, or behind on levels? Back off and wait for your team.` };
    const all = D.filter(d => d[0] < 16);
    const st = [{ page: 'profile', label: 'Death rundown', sel: '#dmBox .dm-h', pose: 'wave',
      act: () => { clk('.dm-ch button[data-c=""]'); clk('.dm-ch button[data-k=""]'); pre(0, 15)(); },
      say: `<b>Death rundown.</b> ${all.length} deaths before 15 minutes in your last ${ng} support games. Let's go window by window, worst spot first.` }];
    [[0, 4, 'Laning start'], [4, 8, 'Early laning'], [8, 12, 'First objectives'], [12, 15, 'Pre-15']].forEach(([a, b, nm]) => {
      const W = D.filter(d => inW(d, a, b)), n = W.length;
      if (!n) { st.push({ page: 'profile', label: nm, sel: '#dmBox svg.dm-m', act: pre(a, b), say: `<b>${nm}, ${a}–${b} min:</b> no deaths here. Keep it that way.`, pose: 'thumbs' }); return; }
      const [z, zn] = top(W.map(d => d[5])), ZW = W.filter(d => d[5] === z), [h] = top(ZW.map(d => d[7])), multi = pc(W.filter(d => d[4] >= 2).length, n);
      let say = `<b>${nm}, ${a}–${b} min:</b> ${n} death${n > 1 ? 's' : ''}. Worst spot: ${zp(z)}, ${zn} of them. ${multi}% had two or more enemies in them.`;
      if (n < MIN) say += ` Only ${n} here, too few to call it a pattern yet.`;
      else { const gw = new Set(ZW.map(d => d[6])), wi = [...gw], wo = G.map((_, i) => i).filter(i => !gw.has(i));
        if (wi.length >= 5 && wo.length >= 5) say += ` You won ${pc(wi.filter(i => G[i].w).length, wi.length)}% of games with a death there, ${pc(wo.filter(i => G[i].w).length, wo.length)}% without.`; }
      st.push({ page: 'profile', label: nm, sel: '#dmBox svg.dm-m', act: pre(a, b), say, pose: 'point' });
      const ex = ZW.filter(d => d[7] === h).sort((x, y) => (G[y[6]] || {}).t - (G[x[6]] || {}).t)[0];
      if (ex) { const i = W.indexOf(ex);
        st.push({ page: 'profile', label: nm + ' · replay', sel: '#dmBox .dm-g', pose: 'point',
          act: () => { pre(a, b)(); setTimeout(() => { const dot = document.querySelector(`#dmBox .dm-d[data-i="${i}"]`); if (dot) dot.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, 150); },
          say: `Here's one: ${mm(ex[0])}, ${ex[3]} got you${ex[4] >= 2 ? `, with ${ex[4] - 1} more` : ', one on one'} (${HOW[ex[7]] || ex[7]}). ` + (n >= MIN ? RULE[h](z) : 'Watch the replay on the right: where were you, and who could see you?') }); }
    });
    if (all.length >= MIN) { const [z, zn] = top(all.map(d => d[5])), [h] = top(all.filter(d => d[5] === z).map(d => d[7]));
      st.push({ page: 'profile', label: 'Fix this one', sel: '#dmBox svg.dm-m', pose: 'thumbs', act: pre(0, 15),
        say: `<b>If you fix one thing:</b> ${zp(z)}. ${zn} of your ${all.length} deaths before 15 are there, mostly ${HOW[h] || h}. ${RULE[h](z)}` }); }
    else st.push({ page: 'profile', label: 'Wrap-up', sel: '#dmBox svg.dm-m', pose: 'thumbs', act: pre(0, 15), say: `Only ${all.length} deaths so far, so no big rule yet. Play more games and I'll find the pattern.` });
    tour(st);
  }
  setInterval(() => { const h = document.querySelector('#dmBox .dm-h'); if (!h || h.querySelector('.zy-dr') || !/^your/i.test((h.querySelector('h3') || {}).textContent || '')) return;
    const b = document.createElement('button'); b.className = 'zy-dr'; b.type = 'button'; b.textContent = '▶ Sprig: run down my deaths';
    b.style.cssText = 'margin:2px 0 6px;border:1.5px solid #b8f29a;background:#b8f29a1a;color:#b8f29a;border-radius:999px;padding:4px 12px;font:700 12.5px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 0 10px #b8f29a33';
    b.onclick = e => { e.stopPropagation(); deathRun(); }; h.insertBefore(b, h.querySelector('h3').nextSibling); }, 1200);
  window.zyDeathRun = deathRun;
  window.zyTour = tour; window.ZY_WORLD = { look, stops: STOPS, stopNow };
  if (/[?&]tour=(page|all)/.test(location.search)) setTimeout(() => tour(RegExp.$1), 800);
})();
