/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\coach.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-05 by Shadow (wuju:run events; tours start from the top of their page; tours for Pathing review, Highlights, Graffiti wall)
   What it does: "Coaching Run": Wuju Master walks you through the hub live -
                 a camera that pulls back, pushes in and drifts over the page
                 (CSS transform on the page body), a neon red spotlight on what
                 he is talking about, voice lines, captions (CC), and steps that
                 jump between hub pages (other pages open in a full-screen frame).
   Steps:        RUNS[name] = [{page, audio, say, pin, wide, zoom, max, glow[], tag,
                 cues:[{t, zoom, max, glow, tag}]}]; target = CSS selector or "text:<words>" (+"|upN").
   ============================================================================= */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/run\/coach\.js.*$/, '');   // .../pages/
  const RUNS = {
    'g1-854': { title: "8:54 · Kai'Sa under tower", steps: [
      { page: 'index', pin: '5691217624_534', zoom: 'text:Worst window|up1', max: 2.4, glow: ['text:Worst window|up1'], tag: 'WORST WINDOW', audio: 'h4.mp3',
        say: 'And look at your worst window. Eight to twelve minutes. This death? Eight fifty-four. Right on schedule.',
        cues: [{ t: 3.4, zoom: '.dm-m', max: 1.3, glow: ['.dm-m'], tag: 'DEATH 8:54' }] },
      { page: 'index', zoom: '.dm-m', max: 1.45, glow: ['.dm-vm', '.dm-spt'], tag: 'IN THEIR SIGHT', audio: 'h2.mp3',
        say: "See this? In their sight, a hundred percent. That's Kai'Sa's ward, sitting right on your path." },
      { page: 'index', zoom: '.dm-m', max: 1.6, glow: ['text:nearest ally'], tag: 'NEAREST ALLY', audio: 'h3.mp3',
        say: "Nearest ally? Eighteen hundred units away. That's not backup, bro. That's a rumor." },
      { page: 'jg-tracking.html#Chogath', wide: true, zoom: 'svg', max: 1.25, glow: [], tag: '', audio: 'n1.mp3',
        say: "Now, who was jungling for them? Cho'Gath. Let's go see where he likes to hang out." },
      { page: 'jg-tracking.html#Chogath', zoom: 'text:where he ganks before 15:00|up1', max: 2.2, glow: ['text:where he ganks before 15:00|up1'], tag: 'HIS GANKS', audio: 'n2.mp3',
        say: "His favorite gank? Bot. Forty-four times before fifteen minutes. That's your side of the map, bro." },
      { page: 'jg-tracking.html#Chogath', zoom: 'text:q (rupture) is a delayed knockup|up1', max: 2.4, glow: ['text:q (rupture) is a delayed knockup|up1'], tag: 'HIS Q', audio: 'n3.mp3',
        say: "And his Q is a delayed knock-up. When it lands, you Q. Not before." },
      { page: 'index', zoom: 'text:2+ enemies|up1', max: 2.4, glow: ['text:2+ enemies|up1'], tag: '2+ ENEMIES', audio: 'h5.mp3',
        say: 'Seventy-eight percent of your early deaths are into two or more people. Count first. Then click.' }
    ] }
  };


  const TOURS = {
    '': { title: 'Your hub', steps: [
      { doc: 'top', zoom: 'text:your win condition|up1', max: 1.6, glow: ['text:your win condition|up1'], tag: 'WIN CONDITION', audio: 't_home1.mp3',
        say: 'Welcome to your hub, bro. Up top: your win condition. Take first drake, three deaths or fewer. Do both? Fourteen and oh.' },
      { doc: 'top', zoom: 'text:your signature stats|up1', max: 1.5, glow: ['text:your signature stats|up1'], tag: 'SIGNATURE STATS', audio: 't_home2.mp3',
        say: "Signature stats. You versus Plat Two Yis and the top one-tricks. Find your biggest gap. That's your homework." },
      { doc: 'top', zoom: '.dm-m', max: 1.4, glow: ['.dm-m'], tag: 'DEATH MAP', audio: 't_home3.mp3',
        say: 'Your death map. Every death before fifteen. Hover one to replay the fight, click to pin it, or hit the coaching run for the full roast.' },
      { doc: 'top', zoom: 'text:fix first|up1', max: 2, glow: ['text:fix first|up1'], tag: 'FIX FIRST', audio: 't_home4.mp3',
        say: 'And fix first. Ten seconds before every queue. Read it. Every time.' } ] },
    'pathing-review': { title: 'Pathing review', steps: [
      { doc: 'route', zoom: '.kpis', max: 1.6, glow: ['.kpis'], tag: 'WARDS + FIRST CLEAR', audio: 't_pr1.mp3',
        say: "Pathing review. Your last fifteen jungle games. Up top: how often the ward timer would've caught their jungler, and your first clear against elite Yis." },
      { doc: 'route', zoom: '.mapbox', max: 1.25, glow: ['.mapbox'], tag: 'THE MAP', audio: 't_pr2.mp3',
        say: "Pick a game and drag the slider. Blue is you, red is their jungler. The diamonds are ward picks. Green would've caught him, grey missed." },
      { doc: 'route', zoom: '#vs', max: 1.8, glow: ['#vs'], tag: 'YOU VS ELITE YI', audio: 't_pr3.mp3',
        say: "Right side: you versus elite Yi at three, five, eight and ten minutes. Red numbers are where you're behind. Fix the first clear first." } ] },
    'highlights': { title: 'Highlights', steps: [
      { doc: 'route', zoom: '.play', max: 1.3, glow: ['.play'], tag: 'BEST PLAYS', audio: 't_hl1.mp3',
        say: "Highlights. Your best plays, best first. Hit play and I'll be in the corner losing my mind on every kill." },
      { doc: 'route', zoom: '.tl', max: 1.8, glow: ['.tl'], tag: 'KILL TIMELINE', audio: 't_hl2.mp3',
        say: "The red dots are the kills, drawn to scale. Turn on CC if you want my lines on screen." } ] },
    'wall': { title: 'Graffiti wall', steps: [
      { doc: 'route', zoom: '#tags', max: 1.5, glow: ['#tags'], tag: 'THE WALL', audio: 't_wall1.mp3',
        say: "The wall. Every tag I spray on your last game ends up here. Orange is what you missed, green is what you nailed. Make it greener." } ] },
    'draft': { title: 'Draft check', steps: [
      { doc: 'top', zoom: 'text:draft check|up2', max: 1.3, glow: ['text:draft check|up2'], tag: 'DRAFT CHECK', audio: 't_draft1.mp3',
        say: 'Draft check. Fill in champions as they lock in. It gives you the build, the runes, and the calls for that exact comp.' } ] },
    'build-lab': { title: 'Build Lab', steps: [
      { doc: 'route', zoom: "text:how items work with his kit|up1", max: 1.6, glow: ["text:how items work with his kit|up1"], tag: 'ITEMS × YI', audio: 't_build1.mp3',
        say: "Build Lab. Every item, and how it actually works with Yi's kit. Hit video for proof." },
      { doc: 'route', zoom: 'text:which build? find their team|up1', max: 1.8, glow: ['text:which build? find their team|up1'], tag: 'WHICH BUILD', audio: 't_build2.mp3',
        say: 'Fast way: scroll to which build, find their team comp, hit load build. Items and runes, done.' } ] },
    'matchup-lab': { title: 'Jungle Matchup Lab', steps: [
      { doc: 'route', zoom: 'text:jungle matchup lab|up2', max: 1.3, glow: ['label'], tag: 'PICK THE MATCHUP', audio: 't_mu1.mp3',
        say: 'Matchup Lab. Pick your champ and theirs. Glance at it in loading screen.' },
      { doc: 'route', zoom: 'text:game plan|up1', max: 1.6, glow: ['text:game plan|up1'], tag: 'GAME PLAN', audio: 't_mu2.mp3',
        say: "Game plan up top: when you're stronger, when they gank, where to ward. Save it as a PDF if you want." } ] },
    'playbooks': { title: 'Jungler playbooks', steps: [
      { doc: 'route', zoom: '#oppSel', max: 2.2, glow: ['#oppSel'], tag: 'ENEMY JUNGLER', audio: 't_pb1.mp3',
        say: 'Jungler playbooks. One for every enemy jungler. Pick him up here.' },
      { doc: 'route', zoom: 'text:quick read|up1', max: 1.6, glow: ['text:quick read|up1'], tag: 'QUICK READ', audio: 't_pb2.mp3',
        say: 'Read the quick read in loading screen. Then click a phase. Opening, scuttle, ganks. Each one shows his plan and yours.' } ] },
    'jg-tracking': { title: 'JG tracking', steps: [
      { doc: 'route', zoom: 'svg', max: 1.25, glow: ['svg'], tag: 'WHERE HE GOES', audio: 't_jg1.mp3',
        say: 'JG tracking. Where their jungler actually goes. Press play, or drag the timeline.' },
      { doc: 'route', zoom: 'text:pathingspotsward timer|up1', max: 2.4, glow: ['text:pathingspotsward timer'], tag: 'THREE VIEWS', audio: 't_jg2.mp3',
        say: 'Pathing is his routes. Spots is where he stands. Ward timer tells you when your ward gets the most value.' } ] },
    'training': { title: 'Training suite', steps: [
      { doc: 'route', zoom: 'text:a 20-minute session|up1', max: 1.8, glow: ['text:a 20-minute session|up1'], tag: '20-MINUTE SESSION', audio: 't_tr1.mp3',
        say: 'Training suite. Two drills for your hands, and a twenty-minute session. Do it before ranked.' } ] },
    'mechanics': { title: 'Hidden mechanics lab', steps: [
      { doc: 'route', zoom: 'text:double strike feeds itself|up1', max: 1.8, glow: ['text:double strike feeds itself|up1'], tag: 'TEST CARD', audio: 't_hm1.mp3',
        say: "Hidden mechanics lab. Do the inputs in Practice Tool, record it, send me the clip. I grade it: confirmed, changed, or broken." } ] },
    'invade-protocol': { title: 'Invade protocol', steps: [
      { doc: 'route', zoom: 'text:go / no-go|up1', max: 1.8, glow: ['text:go / no-go|up1'], tag: 'GO / NO-GO', audio: 't_inv1.mp3',
        say: 'Invade protocol. Go down the list before you invade. If anything says abort... you abort. No hero plays.' } ] }
  };

  const css = `
  #wuRunBtn{position:fixed;right:14px;bottom:58px;z-index:9001;border:1px solid #ff1e3c;background:rgba(14,4,8,.92);color:#ffe1e6;border-radius:999px;padding:8px 15px;font:800 13px Inter,system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;box-shadow:0 0 14px rgba(255,30,60,.45)}
  #wuRunBtn:hover,#wuTourBtn:hover{background:#ff1e3c;color:#fff}
  #wuTourBtn{position:fixed;right:14px;bottom:102px;z-index:9001;border:1px solid #ff1e3c;background:rgba(14,4,8,.92);color:#ffe1e6;border-radius:999px;padding:8px 15px;font:800 13px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 0 14px rgba(255,30,60,.45)}
  #wuRun{position:fixed;inset:0;z-index:2147483000;pointer-events:none}
  #wuRun .c{position:absolute;width:46px;height:46px;border:0 solid #ff1e3c;filter:drop-shadow(0 0 6px #ff1e3c)}
  #wuRun .tl{left:18px;top:18px;border-left-width:2px;border-top-width:2px}#wuRun .tr{right:18px;top:18px;border-right-width:2px;border-top-width:2px}
  #wuRun .bl{left:18px;bottom:18px;border-left-width:2px;border-bottom-width:2px}#wuRun .br{right:18px;bottom:18px;border-right-width:2px;border-bottom-width:2px}
  #wuRun .bar{position:absolute;left:50%;transform:translateX(-50%);top:16px;display:flex;gap:14px;align-items:center;padding:7px 14px;border:1px solid #ff1e3c;border-radius:6px;background:rgba(10,4,8,.88);
    font:700 13px Consolas,'DejaVu Sans Mono',monospace;color:#ffe1e6;letter-spacing:.06em;box-shadow:0 0 14px rgba(255,30,60,.45);pointer-events:auto}
  #wuRun .bar b{color:#ff1e3c}#wuRun .dots{display:flex;gap:5px}#wuRun .dots i{width:9px;height:9px;border-radius:50%;border:1px solid #ff1e3c}#wuRun .dots i.on{background:#ff1e3c;box-shadow:0 0 8px #ff1e3c}
  #wuRun .bar button{border:1px solid #ff1e3c88;background:transparent;color:#ffb3bf;border-radius:4px;padding:2px 8px;font:800 12px Consolas,monospace;cursor:pointer}
  #wuRun .bar button.on{background:#ff1e3c;color:#fff}
  #wuRun .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 1px,transparent 1px 3px)}
  #wuRun .cap{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);width:min(900px,80vw);text-align:center;padding:8px 16px;background:rgba(10,4,8,.86);border-left:3px solid #ff1e3c;color:#fff;
    font:700 17px Consolas,'DejaVu Sans Mono',monospace;text-shadow:0 0 6px #ff1e3c;display:none}
  #wuRun.cc .cap.show,#wuRun .cap.show.force{display:block}
  #wuRun .end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;gap:10px;padding:22px 26px;background:rgba(10,4,8,.94);border:1px solid #ff1e3c;border-radius:10px;box-shadow:0 0 30px rgba(255,30,60,.5);pointer-events:auto;font:700 14px Inter,system-ui,sans-serif;color:#ffe1e6;text-align:center}
  #wuRun .end h3{margin:0 0 4px;font:800 18px Consolas,monospace;color:#ff1e3c;letter-spacing:.08em}
  #wuRun .end button{border:1px solid #ff1e3c;background:#1a0710;color:#fff;border-radius:8px;padding:9px 14px;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}
  #wuRun .end button:hover{background:#ff1e3c}
  html.wuRunning #wuRunBtn,html.wuRunning #wuTourBtn,html.wuRunning #yiSkin{display:none!important}
  .wuSpot{position:fixed;pointer-events:none;z-index:2147482999;border:2px solid #ff1e3c;border-radius:6px;
    box-shadow:0 0 0 9999px rgba(4,2,6,.55),0 0 14px #ff1e3c,0 0 34px rgba(255,30,60,.55),inset 0 0 14px rgba(255,30,60,.35);animation:wuP 1.3s ease-in-out infinite;transition:opacity .3s}
  .wuSpot.more{box-shadow:0 0 14px #ff1e3c,0 0 34px rgba(255,30,60,.55),inset 0 0 14px rgba(255,30,60,.35)}
  .wuSpot i{position:absolute;left:-2px;top:-26px;background:#ff1e3c;color:#fff;font:800 12px Consolas,monospace;padding:3px 8px;border-radius:3px 3px 0 0;letter-spacing:.08em;white-space:nowrap;font-style:normal}
  @keyframes wuP{0%,100%{outline:0 solid rgba(255,30,60,0)}50%{outline:6px solid rgba(255,30,60,.18)}}
  #wuFrame{position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:2147482990;background:#0b0e13;opacity:0;transition:opacity .45s}
  #wuFrame.on{opacity:1}
  #wuRun .flash{position:absolute;inset:0;background:radial-gradient(circle,rgba(255,30,60,.25),transparent 70%);opacity:0;transition:opacity .25s}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- camera on a document ----------
  function Cam(doc) { this.doc = doc; this.cur = { tx: 0, ty: 0, s: 1 }; this.y0 = 0; }
  Cam.prototype.start = function () {
    const d = this.doc, w = d.defaultView; this.y0 = w.scrollY; d.documentElement.style.overflow = 'hidden';
    d.body.style.transformOrigin = '0 0'; d.body.style.transition = 'none'; this.set(0, -this.y0, 1); w.scrollTo(0, 0); void d.body.offsetHeight;
  };
  Cam.prototype.set = function (tx, ty, s, secs, ease) {
    const b = this.doc.body; b.style.transition = secs ? `transform ${secs}s ${ease || 'cubic-bezier(.65,0,.35,1)'}` : 'none';
    this.cur = { tx, ty, s }; b.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  };
  Cam.prototype.find = function (spec) {
    if (!spec) return null; let up = 0; const m = spec.match(/\|up(\d+)$/); if (m) { up = +m[1]; spec = spec.replace(/\|up\d+$/, ''); }
    let el = null; const d = this.doc;
    if (spec.startsWith('text:')) { const t = spec.slice(5).toLowerCase(); let best = null;
      for (const e of d.querySelectorAll('body *')) { if (e.closest('#wuRun,#yiSkin,#wuRunBtn,#wuTourBtn')) continue; const s = (e.textContent || '').toLowerCase(); if (!s.includes(t)) continue;
        const r = e.getBoundingClientRect(); if (!r.width) continue; if (!best || r.width * r.height < best.a) best = { e, a: r.width * r.height }; }
      el = best && best.e; }
    else el = d.querySelector(spec);
    for (let i = 0; i < up && el; i++) el = el.parentElement; return el;
  };
  Cam.prototype.natural = function (el) { const r = el.getBoundingClientRect(), c = this.cur; return { x: (r.x - c.tx) / c.s, y: (r.y - c.ty) / c.s, w: r.width / c.s, h: r.height / c.s }; };
  Cam.prototype.frame = function (spec, maxS, secs) {          // push in (or pull back) so the target fills the screen
    const el = this.find(spec); if (!el) return false; const n = this.natural(el), w = this.doc.defaultView, W = w.innerWidth, H = w.innerHeight;
    const s = Math.max(.55, Math.min(W * .76 / n.w, H * .7 / n.h, maxS || 2.2));
    let tx = W / 2 - (n.x + n.w / 2) * s, ty = H / 2 + 16 - (n.y + n.h / 2) * s;
    const PW = this.doc.documentElement.scrollWidth, PH = this.doc.body.scrollHeight;
    tx = Math.min(0, Math.max(W - PW * s, tx)); ty = Math.min(0, Math.max(H - PH * s, ty));
    this.set(tx, ty, s, secs == null ? 1.1 : secs); return true;
  };
  Cam.prototype.pullback = function (secs) { const c = this.cur, w = this.doc.defaultView, W = w.innerWidth, H = w.innerHeight, s = Math.max(.6, c.s * .62);
    const cx = (W / 2 - c.tx) / c.s, cy = (H / 2 - c.ty) / c.s; this.set(W / 2 - cx * s, H / 2 - cy * s, s, secs || .7); };
  Cam.prototype.drift = function (secs) { const c = this.cur, w = this.doc.defaultView, W = w.innerWidth, H = w.innerHeight, k = 1.045;   // slow push while he talks
    const cx = (W / 2 - c.tx) / c.s, cy = (H / 2 - c.ty) / c.s, s = c.s * k; this.set(W / 2 - cx * s, H / 2 - cy * s, s, secs, 'linear'); };
  Cam.prototype.stop = function () { const d = this.doc; d.body.style.transition = 'none'; d.body.style.transform = ''; d.documentElement.style.overflow = ''; d.defaultView.scrollTo(0, this.y0); };

  // ---------- spotlight boxes (drawn in the top page, over the frame if any) ----------
  function spot(cam, specs, tag, off) {
    document.querySelectorAll('.wuSpot').forEach(b => b.remove());
    (specs || []).forEach((sp, k) => { const e = cam.find(sp); if (!e) return; const r = e.getBoundingClientRect(), p = 8;
      const b = document.createElement('div'); b.className = 'wuSpot' + (k ? ' more' : '');
      Object.assign(b.style, { left: (r.x + off.x - p) + 'px', top: (r.y + off.y - p) + 'px', width: (r.width + 2 * p) + 'px', height: (r.height + 2 * p) + 'px' });
      if (tag && !k) { const i = document.createElement('i'); i.textContent = tag; b.appendChild(i); } document.documentElement.appendChild(b); });
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function waitFor(fn, ms) { const t0 = performance.now(); while (performance.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(120); } return false; }
  const NOCAM = { find() { return null; }, frame() { return false; }, pullback() {}, drift() {}, set() {}, start() {}, stop() {} };
  function attachNow(fr, cam) { let d = null; try { d = fr.contentDocument; } catch (e) {} if (!d || !d.body) return NOCAM; if (cam && cam.doc === d) return cam; const c = new Cam(d); c.start(); return c; }
  async function attach(fr, cam) {                                // camera on the framed page; if the page can't be reached the run still talks over it
    let d = null; try { d = fr.contentDocument; } catch (e) {}
    if (d && d.readyState !== 'complete') await waitFor(() => fr.contentDocument && fr.contentDocument.readyState === 'complete', 6000);
    return attachNow(fr, cam);
  }

  // ---------- pin a death on the death map (same as hovering + clicking its dot) ----------
  async function pinDeath(key) {
    for (let k = 0; k < 40 && !(window.DMD || []).length; k++) await sleep(150);
    const D = window.DMD || []; const i = D.findIndex(d => d && d[15] && String(d[15].clip || '').includes(key)); if (i < 0) return;
    const c = document.querySelector(`.dm-d[data-i="${i}"]`); if (!c) return;
    c.scrollIntoView({ block: 'center' }); await sleep(200);
    if (c.onmouseenter) c.onmouseenter(new MouseEvent('mouseenter')); else c.dispatchEvent(new MouseEvent('mouseenter'));
    await sleep(150);
    if (c.onclick) c.onclick(new MouseEvent('click', { bubbles: true })); else c.dispatchEvent(new MouseEvent('click', { bubbles: true }));   // one click = pinned
    await sleep(700);
    if (window.requestAnimationFrame) { const t0 = performance.now();          // hold the little fight replay on "in their sight 100%"
      while (performance.now() - t0 < 3500) { const v = document.querySelector('.dm-vm'); if (v && /100%/.test(v.textContent)) break; await sleep(80); } }
  }

  // ---------- the run ----------
  let RUN = null;
  const wjEv = (phase, d) => { try { window.dispatchEvent(new CustomEvent('wuju:run', { detail: Object.assign({ phase }, d || {}) })); } catch (e) { } };
  async function play(name) {
    if (RUN) return; const R = typeof name === 'object' ? name : RUNS[name]; if (!R) return; RUN = { stop: false };
    const ui = document.createElement('div'); ui.id = 'wuRun';
    let cc = false; try { cc = localStorage.getItem('yihub-cc') === '1'; } catch (e) {}
    ui.innerHTML = `<div class="scan"></div><div class="flash"></div><div class="c tl"></div><div class="c tr"></div><div class="c bl"></div><div class="c br"></div>
      <div class="bar"><span>WUJU // ${R.tour ? 'PAGE TOUR' : 'COACHING RUN'}</span><b>${R.title}</b><span class="dots">${R.steps.map(() => '<i></i>').join('')}</span><button class="ccb">CC</button><button class="x">✕ STOP</button></div>
      <div class="cap"></div><div class="end"><h3>${R.tour ? 'TOUR COMPLETE' : 'RUN COMPLETE'}</h3>${R.tour ? '<span>' + R.title + ' — you know the drill now.</span>' : '<span>Want the full breakdown?</span><button data-a="bd">▶ Watch the 8:54 breakdown</button><button data-a="pb">Open Cho\'Gath playbook</button>'}<button data-a="x">Close</button></div>`;
    document.documentElement.appendChild(ui); document.documentElement.classList.add('wuRunning'); wjEv('start', { title: R.title, tour: !!R.tour }); ui.classList.toggle('cc', cc); ui.querySelector('.ccb').classList.toggle('on', cc);
    ui.querySelector('.ccb').onclick = () => { cc = !cc; ui.classList.toggle('cc', cc); ui.querySelector('.ccb').classList.toggle('on', cc); try { localStorage.setItem('yihub-cc', cc ? '1' : '0'); } catch (e) {} };
    const cap = ui.querySelector('.cap'), dots = ui.querySelectorAll('.dots i'), flash = ui.querySelector('.flash');
    const top = new Cam(document); top.start(); let cam = top, frame = null, framePage = null, audio = null;
    const off = () => { const f = cam && cam.doc && cam.doc !== document && cam.doc.defaultView && cam.doc.defaultView.frameElement; if (!f) return { x: 0, y: 0 }; const r = f.getBoundingClientRect(); return { x: r.x, y: r.y }; };
    const finish = () => { RUN = null; try { if (cam && cam !== top && cam.stop) cam.stop(); } catch (e) {} if (audio) audio.pause(); document.querySelectorAll('.wuSpot').forEach(b => b.remove()); if (frame) frame.remove(); top.stop(); ui.remove(); document.documentElement.classList.remove('wuRunning'); };
    ui.querySelector('.x').onclick = () => { RUN.stop = true; wjEv('stop'); finish(); };
    ui.querySelectorAll('.end button').forEach(b => b.onclick = () => { const a = b.dataset.a; finish();
      if (a === 'pb') location.href = BASE + 'playbooks/index.html#Chogath';
      if (a === 'bd') { const bt = [...document.querySelectorAll('.dm-ang button')].find(x => /Breakdown/.test(x.textContent)); if (bt) { bt.scrollIntoView({ block: 'center' }); bt.click(); } } });
    for (let k = 0; k < R.steps.length; k++) {
      if (!RUN || RUN.stop) return; const S = R.steps[k]; dots.forEach((d, j) => d.classList.toggle('on', j <= k));
      // page switch: hub pages other than index open in a full-screen frame with their own camera
      const PG = S.page || 'index';                                   // tours stay on the hub page; only runs jump to other pages
      if (PG !== 'index' && PG !== framePage) {
        spot(cam, [], '', off()); flash.style.opacity = 1; setTimeout(() => flash.style.opacity = 0, 260);
        if (!frame) { frame = document.createElement('iframe'); frame.id = 'wuFrame'; document.documentElement.appendChild(frame); }
        frame.classList.remove('on'); frame.src = BASE + S.page; framePage = S.page;
        await new Promise(r => { frame.onload = r; setTimeout(r, 6000); }); await sleep(1600);
        cam = await attach(frame, null); frame.classList.add('on'); await sleep(450);
      } else if (PG === 'index' && framePage) {
        spot(cam, [], '', off()); flash.style.opacity = 1; setTimeout(() => flash.style.opacity = 0, 260);
        frame.classList.remove('on'); await sleep(450); frame.remove(); frame = null; framePage = null; cam = top;
      }
      try {
      if (S.doc === 'route') { const rf = routeFrame(); if (rf) { cam = await attach(rf, cam === top ? null : cam); } }
      else if (S.doc === 'top') cam = top;
      if (frame) cam = await attach(frame, cam);                    // the framed page may have reloaded itself (hub auto-update): re-attach
      if (S.pin) { top.stop(); await pinDeath(S.pin); top.start(); }
      if (S.zoom) await waitFor(() => ((frame || (S.doc === 'route' && routeFrame())) ? attachNow(frame || routeFrame(), cam) : cam).find(S.zoom), 5000);
      if (S.doc === 'route' && routeFrame()) cam = attachNow(routeFrame(), cam);
      if (frame) cam = await attach(frame, cam);
      // camera: pull back first (so you see where we are), then push in on the target
      spot(cam, [], '', off());
      if (S.wide) { cam.set(0, 0, 1, .8); await sleep(850); } else if (k) { cam.pullback(.6); await sleep(620); }
      if (S.zoom) { cam.frame(S.zoom, S.max, 1.1); await sleep(1150); }
      spot(cam, S.glow, S.tag, off());
      // voice + caption; cues move the camera mid-line
      audio = new Audio(BASE + 'run/' + S.audio); cap.textContent = S.say.replace(/\s*\[[^\]]*\]\s*/g, ' '); cap.classList.add('show');
      let noVoice = false;
      const dur = await new Promise(r => { audio.onloadedmetadata = () => r(audio.duration || 5); audio.onerror = () => { noVoice = true; r(Math.max(3.5, S.say.length / 15)); }; setTimeout(() => r(5), 3000); });
      cap.classList.toggle('force', noVoice);                       // no recording yet: always show the words, at reading speed
      audio.play().catch(() => {}); const t0 = performance.now(); wjEv('say', { text: S.say, audio: noVoice ? null : audio, dur });
      if (!S.cues) cam.drift(Math.max(2, dur));
      for (const q of S.cues || []) { await sleep(Math.max(0, q.t * 1000 - (performance.now() - t0))); if (!RUN || RUN.stop) return;
        if (frame) cam = await attach(frame, cam); spot(cam, [], '', off()); cam.pullback(.5); await sleep(520); cam.frame(q.zoom, q.max, .9); await sleep(950); spot(cam, q.glow, q.tag, off()); }
      await new Promise(r => { audio.onended = r; setTimeout(r, (dur + .8) * 1000 - (performance.now() - t0)); });
      } catch (err) { console.warn('coaching run step', k, err); if (audio && !audio.ended) await new Promise(r => { audio.onended = r; setTimeout(r, 9000); }); }   // never stop the run on one bad step
      cap.classList.remove('show'); wjEv('quiet'); await sleep(250);
    }
    if (!RUN) return; wjEv('end'); spot(cam, [], '', off()); if (frame) { frame.remove(); frame = null; } top.set(0, 0, 1, .8); await sleep(800);
    ui.querySelector('.end').style.display = 'flex';
  }
  function route() { return (location.hash || '').slice(1); }
  function routeFrame() { return [...document.querySelectorAll('iframe')].filter(f => f.id !== 'wuFrame' && f.getBoundingClientRect().width > 300 && f.offsetParent)[0] || null; }
  window.wujuRun = play;
  // Tour: always starts from the start - the tour's own page, scrolled to the top - so you never have to get there first.
  window.wujuTour = async () => {
    if (RUN) return; let r = route(); if (!TOURS[r]) r = Object.keys(TOURS).filter(k => k && r.startsWith(k)).sort((a, b) => b.length - a.length)[0] || '';
    const T = TOURS[r];
    if (r === '' && !/^(profile|home)?$/.test(route())) { location.hash = '#profile'; await sleep(900); }   // Home tour from another page: go Home
    const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0);
    const f = routeFrame(); if (f) { try { f.contentWindow.scrollTo(0, 0); const se = f.contentDocument && f.contentDocument.scrollingElement; if (se) se.scrollTop = 0; } catch (e) { } }
    await sleep(450); play(Object.assign({ tour: true }, T));
  };
  function tourBtn() { if (document.getElementById('wuTourBtn')) return; const b = document.createElement('button'); b.id = 'wuTourBtn'; b.textContent = '🎙 Tour this page';
    b.title = 'Wuju Master explains this page and the fastest way to use it'; b.onclick = () => window.wujuTour(); document.body.appendChild(b); }
  tourBtn();
  function btn() { if (document.getElementById('wuRunBtn') || !document.querySelector('.dm-m')) return false;
    const b = document.createElement('button'); b.id = 'wuRunBtn'; b.textContent = '🎙 Coaching Run'; b.title = "Wuju Master walks you through your 8:54 death, Cho'Gath's ganks and the fix";
    b.onclick = () => play('g1-854'); document.body.appendChild(b); return true; }
  let n = 0; const iv = setInterval(() => { if (btn() || ++n > 60) clearInterval(iv); }, 500);
})();
