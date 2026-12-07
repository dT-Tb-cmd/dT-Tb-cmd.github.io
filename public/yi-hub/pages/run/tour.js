/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\tour.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (DO THIS line + COACHING button on stat cards; no grid-wide tab; tabs top-right like Sprig; simple text box)
   Prev edited:  2026-12-05 by Shadow (v3: '▶ Wuju' explain button on every box, lines in explain.js)
   What it does: PRESENTER TOURS. Wuju stands big on the right side of the
                 screen (about 60% of its height) and teaches how to USE each page:
                   - the page slides over to make room for him, the camera scrolls
                     to each part and frames it (never zooms out to the whole page)
                   - a spotlight on the part he talks about, the rest dimmed
                   - his caption bubble sits by his head, big, never over the target
                   - a ghost pointer leaves his hand and really hovers / clicks
                     things on the page (demo steps), then puts them back
                   - spray-paint circles and arrows on what matters
                   - fourth-wall bits: he knocks on the glass (crack + thud),
                     leans into the camera, changes the page with a TV remote
                   - Back / Pause / Next / chapter list / CC / Stop, keyboard too
                     (← → space Esc)
                 v2: the Back / Pause / Next controls sit right on the box Wuju draws
                   around the part he is explaining (bottom bar only when nothing is
                   highlighted), and every section that has a tour line gets a small
                   "▶ Wuju" button (pages/run/explain.js has a line for every box):
                   click it and Wuju explains just that box.
                 window.wujuTour()      tour of the page you are on
                 window.wujuTour('all') the full hub tour, every page in a row
   Script:       pages/run/tour_steps.js (window.WJ_TOURS). Voice lines are
                 pages/run/tour/<id>.mp3; a step without a recording shows its
                 words at reading speed.
   ============================================================================= */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/run\/tour\.js.*$/, '');   // .../pages/
  const AUD = BASE + 'run/tour/';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s);
  const FALL = { wave: 'thumbs', knock: 'ohisee', leanin: 'ohisee', pointup: 'point', remote: 'point', followme: 'walk' };
  const ccOn = () => { try { return localStorage.getItem('yihub-cc') !== '0'; } catch (e) { return true; } };

  const css = `
  html.wjT:not(.wjSingle) #rail{opacity:.08;transition:opacity .4s}html.wjT #main{scrollbar-width:none}html.wjT #main::-webkit-scrollbar{display:none}html.wjT #wuTourBtn,html.wjT #wuRunBtn,html.wjT #wjFullBtn,html.wjT #yiSkin{display:none!important}
  #main.wjShift{transform-origin:0 0;will-change:transform}
  .wjT-dim{position:fixed;pointer-events:none;z-index:2147483300;border-radius:10px;transition:all .55s cubic-bezier(.65,0,.35,1);
    box-shadow:0 0 0 9999px rgba(5,3,10,.62),0 0 0 3px #b67cff,0 0 26px #9b5cffaa}
  .wjT-dim.off{box-shadow:0 0 0 9999px rgba(5,3,10,.62);left:50%!important;top:50%!important;width:0!important;height:0!important}
  .wjT-dim i{position:absolute;left:-3px;bottom:-30px;background:#b67cff;color:#12081f;font:900 13px Inter,system-ui,sans-serif;letter-spacing:.08em;padding:4px 10px;border-radius:0 0 6px 6px;white-space:nowrap;font-style:normal}
  .wjT-paint{position:fixed;inset:0;pointer-events:none;z-index:2147483310}
  .wjT-bub{position:fixed;z-index:2147483620;max-width:min(620px,34vw);background:#0b0e13f4;border:3px solid #b67cff;color:#f4eeff;border-radius:18px;
    padding:14px 18px;font:700 clamp(17px,1.25vw,24px)/1.35 Inter,system-ui,sans-serif;box-shadow:0 10px 34px #000c;opacity:0;transform:translateY(8px) scale(.97);transition:opacity .2s,transform .2s;pointer-events:none}
  .wjT-bub.on{opacity:1;transform:none}
  .wjT-bub:after{content:'';position:absolute;bottom:-16px;right:var(--tail,40%);border:9px solid transparent;border-top:10px solid #b67cff}
  .wjT-bub b{color:#ffc46b}
  .wjT-bar{position:fixed;z-index:2147483640;bottom:16px;left:var(--barx,40%);transform:translateX(-50%);display:flex;gap:6px;align-items:center;padding:7px 9px;
    background:#0b0e13f2;border:1px solid #b67cff88;border-radius:14px;box-shadow:0 8px 26px #000b;font:700 13px Inter,system-ui,sans-serif;color:#e9e1ff}
  .wjT-bar button,.wjT-bar select{border:1px solid #b67cff66;background:#160d24;color:#efe7ff;border-radius:9px;padding:7px 12px;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}
  .wjT-bar button:hover{background:#7b3cff;color:#fff}.wjT-bar button.on{background:#7b3cff}
  .wjT-bar .st{min-width:92px;text-align:center;color:#c8b6ff;font:800 12px Consolas,monospace}
  .wjT-ptr{position:fixed;z-index:2147483630;width:34px;height:34px;pointer-events:none;opacity:0;transition:opacity .2s;filter:drop-shadow(0 3px 4px #000a)}
  .wjT-ptr.on{opacity:1}
  .wjT-rip{position:fixed;z-index:2147483629;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #ffc46b;pointer-events:none}
  .wjT-swipe{position:fixed;inset:-20vh -30vw;z-index:2147483650;pointer-events:none;background:linear-gradient(100deg,transparent 0 30%,#7b3cff 30% 47%,#ff9f1c 47% 53%,#14110a 53% 70%,transparent 70%);transform:translateX(-110%)}
  .wjT-static{position:fixed;inset:0;z-index:2147483649;pointer-events:none;opacity:0;background:repeating-linear-gradient(0deg,#fff1 0 1px,#0000 1px 3px),radial-gradient(#fff3,#0008)}
  .wjT-crack{position:fixed;z-index:2147483615;pointer-events:none}
  .wjT-end{position:fixed;z-index:2147483645;left:var(--barx,40%);top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;gap:10px;padding:24px 28px;background:#0b0e13f6;border:2px solid #b67cff;border-radius:16px;box-shadow:0 10px 40px #000c;color:#efe7ff;font:700 15px Inter,system-ui,sans-serif;text-align:center}
  .wjT-end h3{margin:0;font:900 22px WjThrow,Impact,sans-serif;letter-spacing:1px;color:#ffc46b}
  .wjT-end button{border:1px solid #b67cff;background:#160d24;color:#fff;border-radius:10px;padding:10px 16px;font:800 14px Inter,system-ui,sans-serif;cursor:pointer}.wjT-end button:hover{background:#7b3cff}
  html.wjSingle .wjT-dim,html.wjSingle .wjT-bar.att{transition:none!important}
  .wjT-bar.att{bottom:auto;transform:none;transition:left .55s cubic-bezier(.65,0,.35,1),top .55s cubic-bezier(.65,0,.35,1)}
  .wjT-bar.att:before{content:'';position:absolute;left:18px;top:-7px;width:12px;height:12px;background:#0b0e13;border-left:1px solid #b67cff88;border-top:1px solid #b67cff88;transform:rotate(45deg)}
  .wjT-bar.att.up:before{top:auto;bottom:-7px;transform:rotate(225deg)}
  .wjLadder{position:fixed;top:-20px;bottom:-20px;width:68px;z-index:2147483590;pointer-events:none;opacity:0;transform:translateY(40px);transition:opacity .25s,transform .25s;
    background:repeating-linear-gradient(180deg,transparent 0 30px,#7a5a32 30px 37px,#4a3418 37px 40px);border-left:7px solid #5b4021;border-right:7px solid #5b4021;box-shadow:inset 2px 0 0 #9b7646,inset -2px 0 0 #2c1d0b,0 0 20px #0008}
  .wjLadder.on{opacity:.92;transform:none}
  .wj .in.wjClimb{animation:wjClimb .32s steps(2) infinite}
  @keyframes wjClimb{0%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-7px) rotate(3deg)}100%{transform:translateY(0) rotate(-3deg)}}
  .wjNotes{position:fixed;left:24px;top:70px;width:min(560px,40vw);max-height:calc(100vh - 140px);overflow:auto;z-index:2147483645;padding:16px 20px 14px;
    background:linear-gradient(180deg,#0b0716f2,#07040ef2);border:1px solid #ff3df2;border-radius:10px;color:#e9ecff;font:500 15px/1.5 Inter,system-ui,sans-serif;
    box-shadow:0 0 18px #ff3df266,0 0 44px #00e5ff22,inset 0 0 24px #00e5ff11;animation:wjNIn .25s ease-out}
  @keyframes wjNIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
  .wjNotes .hd{display:flex;align-items:center;gap:10px;margin-bottom:6px;font:700 12px Consolas,monospace;letter-spacing:.16em;color:#ff7af6;text-shadow:0 0 6px #ff3df2}
  .wjNotes .hd b{color:#7ff6ff;text-shadow:0 0 6px #00e5ff;letter-spacing:.08em}.wjNotes .hd button{margin-left:auto;background:none;border:1px solid #ff3df2;color:#ff7af6;border-radius:4px;cursor:pointer;padding:2px 8px}
  .wjNotes h4{margin:14px 0 4px;font:700 12px Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#ffc46b}
  .wjNotes p{margin:0;color:#dfe3ff}.wjNotes .ft{margin-top:14px;font:600 11px Consolas,monospace;color:#8a7aa8;letter-spacing:.08em}
  #wjFullBtn{position:fixed;right:14px;bottom:146px;z-index:9001;border:1px solid #b67cff;background:rgba(14,6,24,.92);color:#efe7ff;border-radius:999px;padding:8px 15px;font:800 13px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 0 14px #9b5cff66}
  #wjFullBtn:hover{background:#7b3cff}
  @keyframes wjShake{0%,100%{transform:translate(0,0)}25%{transform:translate(-4px,2px)}50%{transform:translate(3px,-3px)}75%{transform:translate(-2px,-1px)}}
  html.wjShake body{animation:wjShake .16s linear 1}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- where things are ---------- */
  function route() { let h = (location.hash || '#profile').slice(1); if (h === 'home' || h === '') h = 'profile'; return h; }
  function routeFrame() { return [...document.querySelectorAll('#main iframe, iframe')].filter(f => !/^wuFrame$/.test(f.id) && f.getBoundingClientRect().width > 300 && f.offsetParent)[0] || null; }
  function docOf(step) { if (step.doc === 'route') { const f = routeFrame(); try { return f && f.contentDocument ? { d: f.contentDocument, f } : null; } catch (e) { return null; } } return { d: document, f: null }; }
  function find(d, spec) {
    if (!spec || !d) return null; let up = 0; const m = spec.match(/\|up(\d+)$/); if (m) { up = +m[1]; spec = spec.replace(/\|up\d+$/, ''); }
    let el = null;
    if (spec.startsWith('head:')) { const t = spec.slice(5).toLowerCase().trim();             // the box around a heading that starts with t
      const h = [...d.querySelectorAll('h1,h2,h3,h4,.card-h,.ch,.hd,.title,.sec-h,.panel-h,.dm-h,.cardTitle')].find(e => (e.textContent || '').trim().replace(/\s+/g, ' ').toLowerCase().startsWith(t) && !e.closest('.wjQ'));
      let p = h && h.parentElement; while (p && p !== d.body) { const r = p.getBoundingClientRect(); if (r.width > 260 && r.height > 90) { el = p; break; } p = p.parentElement; } }
    else if (spec.startsWith('text:')) { const t = spec.slice(5).toLowerCase(); let best = null;
      for (const e of d.querySelectorAll('body *')) { if (e.closest('.wjT-bar,.wjT-bub,.wj,#wuRun,#yiSkin,#wuTourBtn,#wuRunBtn,#wjFullBtn,script,style')) continue; const s = (e.textContent || '').toLowerCase(); if (!s.includes(t)) continue;
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; if (!best || r.width * r.height < best.a) best = { e, a: r.width * r.height }; }
      el = best && best.e; }
    else { try { el = [...d.querySelectorAll(spec)].find(e => { const r = e.getBoundingClientRect(); return r.width && r.height; }) || null; } catch (e) { el = null; } }
    for (let i = 0; i < up && el; i++) el = el.parentElement; return el;
  }
  async function waitEl(step, ms = 6000) { if (step.el && step.el.isConnected) { const D = docOf(step); if (D) return { el: step.el, D }; } const t0 = performance.now(); while (performance.now() - t0 < ms) { const D = docOf(step); const el = D && find(D.d, step.t); if (el) return { el, D }; await sleep(150); } return null; }

  /* ---------- layout: Wuju's zone on the right, the page shifts left ---------- */
  const L = { get W() { return innerWidth; }, get H() { return innerHeight; }, get zone() { return Math.round(Math.max(420, Math.min(760, innerWidth * .34))); },
    get free() { return { x0: 18, x1: innerWidth - this.zone, y0: 64, y1: innerHeight - 84 }; } };
  const CAM = { s: 1, tx: 0, ty: 0 };
  function mainEl() { return document.getElementById('main') || document.body; }
  function setCam(tx, ty, s, secs) { if (window.__wjNoAnim) secs = 0; const m = mainEl(); m.classList.add('wjShift'); m.style.transition = secs ? `transform ${secs}s cubic-bezier(.65,0,.35,1)` : 'none'; CAM.tx = tx; CAM.ty = ty; CAM.s = s; m.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; }
  function clearCam(secs) { setCam(0, 0, 1, secs); setTimeout(() => { if (!T) { const m = mainEl(); m.style.transform = ''; m.style.transition = ''; m.classList.remove('wjShift'); } }, (secs || 0) * 1000 + 50); }
  function topRect(el, D) { const r = el.getBoundingClientRect(); if (!D.f) return { x: r.x, y: r.y, w: r.width, h: r.height }; const fr = D.f.getBoundingClientRect(), s = CAM.s; return { x: fr.x + r.x * s, y: fr.y + r.y * s, w: r.width * s, h: r.height * s }; }
  function natural(R) { const mo = mainEl().getBoundingClientRect(), o = { x: mo.x - CAM.tx, y: mo.y - CAM.ty }; return { x: o.x + (R.x - o.x - CAM.tx) / CAM.s, y: o.y + (R.y - o.y - CAM.ty) / CAM.s, w: R.w / CAM.s, h: R.h / CAM.s, o }; }
  async function scrollTo(el, D, block) {                     // scroll the element's own page so it sits in the middle (or its top near the top when it is tall)
    const sc = D.f ? (D.d.scrollingElement || D.d.documentElement) : mainEl(), view = D.f ? D.d.defaultView.innerHeight : sc.clientHeight;
    const r = el.getBoundingClientRect(), base = D.f ? 0 : sc.getBoundingClientRect().top, h = r.height / (D.f ? 1 : CAM.s);
    const yIn = (D.f ? r.top : (r.top - base) / CAM.s) + sc.scrollTop;   // position inside the scroller, untransformed
    const want = h > view * .78 || block === 'start' ? yIn - 70 : yIn - (view - h) / 2;
    const to = Math.max(0, Math.min(sc.scrollHeight - view, want)); if (Math.abs(to - sc.scrollTop) < 4) return;
    const from = sc.scrollTop, ms = Math.min(900, 300 + Math.abs(to - from) * .25), t0 = performance.now();   // own tween (smooth-scroll stalls in background tabs)
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; sc.scrollTop = from + (to - from) * e; if (k >= 1) break; await sleep(16); }
    sc.scrollTop = to; await sleep(30);
  }
  async function frame(el, D, step) {                          // fit the target into the free area beside Wuju
    await scrollTo(el, D, step.block);
    const N = natural(topRect(el, D)), F = L.free, fw = F.x1 - F.x0, fh = F.y1 - F.y0;
    let s = Math.min(fw * .92 / N.w, Math.max(fh * .84 / N.h, .62), step.max || 1.25); s = Math.max(.45, s);
    const tall = N.h * s > fh * .9, cx = (F.x0 + F.x1) / 2, cy = tall ? F.y0 + 30 + N.h * s / 2 : (F.y0 + F.y1) / 2;
    const tx = cx - N.o.x - s * (N.x + N.w / 2 - N.o.x), ty = cy - N.o.y - s * (N.y + N.h / 2 - N.o.y);
    setCam(tx, ty, s, .75); await sleep(window.__wjNoAnim ? 60 : 780);
    return { x: N.o.x + tx + s * (N.x - N.o.x), y: N.o.y + ty + s * (N.y - N.o.y), w: N.w * s, h: N.h * s };   // where it ends up, even if the transition is still running
  }

  /* ---------- spotlight, paint, pointer, effects ---------- */
  let dim = null, paint = null, bub = null, ptr = null, bar = null;
  function spot(el, D, tag, R0) {
    if (!dim) { dim = document.createElement('div'); dim.className = 'wjT-dim off'; document.documentElement.appendChild(dim); }
    if (!el) { dim.classList.add('off'); dim.innerHTML = ''; placeBar(null); return; }
    const r = R0 || topRect(el, D), p = 10; dim.classList.remove('off');
    Object.assign(dim.style, { left: (r.x - p) + 'px', top: (r.y - p) + 'px', width: (r.w + 2 * p) + 'px', height: (r.h + 2 * p) + 'px' });
    dim.innerHTML = tag ? `<i>${tag}</i>` : '';
    placeBar({ x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p }, !!tag);
  }
  function placeBar(b, tagged) {                                   // the controls ride on the highlight box: under it, or above it when there is no room
    if (!bar) return;
    if (!b) { bar.classList.remove('att', 'up'); bar.style.left = ''; bar.style.top = ''; return; }
    const bw = bar.offsetWidth || 420, bh = bar.offsetHeight || 44, below = b.y + b.h + (tagged ? 38 : 10);
    const up = below + bh > innerHeight - 8; const y = up ? Math.max(8, b.y - bh - 12) : below;
    const x = Math.max(8, Math.min(innerWidth - (T && T.single ? 0 : L.zone) - bw - 8, b.x));
    bar.classList.add('att'); bar.classList.toggle('up', up); bar.style.left = x + 'px'; bar.style.top = y + 'px';
  }
  function paintLayer() { if (!paint) { paint = document.createElement('div'); paint.className = 'wjT-paint'; document.documentElement.appendChild(paint); } return paint; }
  function clearPaint() { if (paint) paint.innerHTML = ''; }
  function sprayOn(el, D, word, color, R0) { const W = window.WUJU; if (!W || !W.sprayCircle) return; const r = R0 || topRect(el, D); W.sprayCircle(paintLayer(), { x: r.x, y: r.y, w: r.w, h: r.h }, { color: color || '#ff9f1c', ms: 900, word }); }
  function arrowTo(el, D, color, R0) {                              // a sprayed arrow from Wuju's side to the target
    const r = R0 || topRect(el, D), x2 = r.x + r.w + 6, y2 = r.y + r.h / 2, x1 = Math.min(innerWidth - L.zone + 40, x2 + 260), y1 = y2 - 90;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight); svg.style.cssText = 'position:fixed;left:0;top:0;overflow:visible';
    const d = `M${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 - 40} ${x2 + 18} ${y2}`, hd = `M${x2 + 46} ${y2 - 20} L${x2 + 10} ${y2} L${x2 + 44} ${y2 + 22}`;
    svg.innerHTML = `<defs><filter id="wjAr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs><g filter="url(#wjAr)" fill="none" stroke="${color || '#3ed492'}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke-width="8"/><path d="${hd}" stroke-width="8"/><path d="${d}" stroke-width="18" opacity=".18"/></g>`;
    paintLayer().appendChild(svg); svg.querySelectorAll('path').forEach((p, i) => { const L0 = p.getTotalLength(); p.style.strokeDasharray = L0; p.style.strokeDashoffset = L0; p.animate([{ strokeDashoffset: L0 }, { strokeDashoffset: 0 }], { duration: i === 1 ? 220 : 650, delay: i === 1 ? 650 : 0, fill: 'forwards', easing: 'ease-out' }); });
  }
  function pointer() { if (!ptr) { ptr = document.createElement('div'); ptr.className = 'wjT-ptr'; ptr.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M3 2l7 19 2.6-7.6L20 11z" fill="#fff" stroke="#14110a" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.documentElement.appendChild(ptr); } return ptr; }
  let ptrAt = null;
  async function ptrMove(x, y, ms = 650) { const p = pointer(); if (!ptrAt) { const h = handPos(); ptrAt = { x: h.x, y: h.y }; } p.classList.add('on'); const a = ptrAt, t0 = performance.now();
    await new Promise(r => { const f = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, arc = Math.sin(k * Math.PI) * -40;
      p.style.left = (a.x + (x - a.x) * e) + 'px'; p.style.top = (a.y + (y - a.y) * e + arc) + 'px'; k < 1 ? requestAnimationFrame(f) : r(); }; f(); }); ptrAt = { x, y }; }
  function ripple(x, y) { const r = document.createElement('div'); r.className = 'wjT-rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.documentElement.appendChild(r); r.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(3.2)', opacity: 0 }], { duration: 500, easing: 'ease-out' }).finished.then(() => r.remove()); }
  function ptrHide() { if (ptr) ptr.classList.remove('on'); ptrAt = null; }
  function fire(el, D, type) { const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: D.d.defaultView, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
    if (type === 'hover') { ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'pointermove', 'mousemove'].forEach(t => { try { el.dispatchEvent(new (t.startsWith('pointer') ? D.d.defaultView.PointerEvent : D.d.defaultView.MouseEvent)(t, Object.assign({}, o, { bubbles: !/enter/.test(t) }))); } catch (e) { } }); if (el.onmouseenter) try { el.onmouseenter(new MouseEvent('mouseenter')); } catch (e) { } }
    if (type === 'leave') { ['mouseout', 'mouseleave', 'pointerleave'].forEach(t => { try { el.dispatchEvent(new D.d.defaultView.MouseEvent(t, Object.assign({}, o, { bubbles: t === 'mouseout' }))); } catch (e) { } }); }
    if (type === 'click') { try { el.click(); } catch (e) { el.dispatchEvent(new D.d.defaultView.MouseEvent('click', o)); } } }
  // demo actions: [{hover:spec},{click:spec},{set:[spec,value]},{wait:ms},{doc:'top'|'route'}]
  async function demo(list, step) {
    let doc = step.doc || 'top';
    for (const a of list || []) { if (!T || T.stop) return;
      if (a.doc) { doc = a.doc; continue; } if (a.wait) { await sleep(a.wait); continue; }
      const spec = a.hover || a.click || (a.set && a.set[0]); const got = await waitEl({ doc, t: spec }, 2500); if (!got) continue;
      const { el, D } = got, r = topRect(el, D), x = r.x + Math.min(r.w / 2, 40), y = r.y + r.h / 2;
      if (!(r.y > 40 && r.y + r.h < innerHeight - 40)) { await scrollTo(el, D); }
      const r2 = topRect(el, D); await ptrMove(r2.x + Math.min(r2.w / 2, 40), r2.y + r2.h / 2);
      if (a.hover) { fire(el, D, 'hover'); await sleep(a.hold || 900); }
      if (a.click) { ripple(r2.x + Math.min(r2.w / 2, 40), r2.y + r2.h / 2); fire(el, D, 'click'); await sleep(a.hold || 700); }
      if (a.set) { ripple(r2.x + r2.w / 2, r2.y + r2.h / 2); el.value = a.set[1]; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await sleep(a.hold || 700); }
    }
  }
  function swipe() { const s = document.createElement('div'); s.className = 'wjT-swipe'; document.documentElement.appendChild(s);
    return s.animate([{ transform: 'translateX(-110%) skewX(-8deg)' }, { transform: 'translateX(0) skewX(-8deg)', offset: .5 }, { transform: 'translateX(110%) skewX(-8deg)' }], { duration: 900, easing: 'cubic-bezier(.7,0,.3,1)' }).finished.then(() => s.remove()); }
  function staticFlash() { const s = document.createElement('div'); s.className = 'wjT-static'; document.documentElement.appendChild(s); s.animate([{ opacity: 0 }, { opacity: .9 }, { opacity: .2 }, { opacity: .7 }, { opacity: 0 }], { duration: 420 }).finished.then(() => s.remove()); }
  let AC = null; function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } return AC; }
  function thud() { const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .12); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .2);
    const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .05, c.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length); n.buffer = b; const g2 = c.createGain(); g2.gain.value = .18; n.connect(g2); g2.connect(c.destination); n.start(t); }
  function crack(x, y, big) { const NS = 'http://www.w3.org/2000/svg', R = big ? 120 : 70, svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wjT-crack'); svg.setAttribute('width', R * 2); svg.setAttribute('height', R * 2); svg.style.left = (x - R) + 'px'; svg.style.top = (y - R) + 'px';
    let d = ''; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.28 + Math.random() * .5, px = R, py = R; d += `M${R} ${R}`; const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) { const l = R / n * (.7 + Math.random() * .6); a += (Math.random() - .5) * .7; px += Math.cos(a) * l; py += Math.sin(a) * l; d += ` L${px.toFixed(1)} ${py.toFixed(1)}`; } }
    let ring = ''; for (let k = 0; k < 2; k++) { const rr = R * (.28 + k * .25); ring += `M${R + rr} ${R}`; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.28, j = rr * (.85 + Math.random() * .3); ring += ` L${(R + Math.cos(a) * j).toFixed(1)} ${(R + Math.sin(a) * j).toFixed(1)}`; } }
    svg.innerHTML = `<path d="${d}" stroke="#ffffffcc" stroke-width="1.6" fill="none"/><path d="${ring}" stroke="#ffffff88" stroke-width="1" fill="none"/><circle cx="${R}" cy="${R}" r="6" fill="#ffffff55"/>`;
    paintLayer().appendChild(svg); svg.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' });
    document.documentElement.classList.add('wjShake'); setTimeout(() => document.documentElement.classList.remove('wjShake'), 170); thud(); }

  /* ---------- Wuju the presenter ---------- */
  let A = null;
  const K = () => (innerHeight * (T && T.single ? .42 : .6)) / 600;                     // HD clips: a standing Wuju is 600 px tall in the file
  const SPOT = () => (T && T.anchor) ? T.anchor : ({ x: innerWidth - L.zone * .48, y: innerHeight - 18 });
  function clipName(n) { const M = window.WUJU && window.WUJU.M; if (M && M.clips[n]) return n; const f = FALL[n]; return f && M && M.clips[f] ? f : 'point'; }
  function handPos() { if (!A || !A.el) return { x: innerWidth - L.zone, y: innerHeight * .5 }; const r = A.el.getBoundingClientRect(); return { x: r.x + r.width * .12, y: r.y + r.height * .42 }; }
  async function wujuIn() {
    const W = window.WUJU; if (!W || !W.Actor) return; if (A && A.alive) return; W.killAll && W.killAll();
    A = new W.Actor(document.documentElement, { fixed: true, k: K(), dismissable: false }); A.el.style.zIndex = 2147483600; A.el.title = '';
    await A.ready(['walk', 'point', 'thumbs', 'ohisee', 'confused'].map(clipName)); const p = SPOT();
    if (T && T.single && T.anchor && !matchMedia('(prefers-reduced-motion:reduce)').matches) {   // tutor: he walks over to you, then leans in over your shoulder
      const kEnd = A.k, a = T.anchor, x0 = a.x > innerWidth / 2 ? innerWidth + 90 : -90, lift = innerHeight * .07, dx = a.x - x0;
      const ms = Math.min(1700, Math.max(900, Math.abs(dx) * 2.2)), t0 = performance.now();
      A.k = kEnd * .55; A.flip(dx > 0); A.show(clipName('walk'), { loop: true }); A.at(x0, a.y - lift);
      await new Promise(r => { const f = () => { if (!A || !A.alive || !T) return r(); const q = Math.min(1, (performance.now() - t0) / ms), e = 1 - (1 - q) * (1 - q);
        A.k = kEnd * (.55 + .45 * e); A.at(x0 + dx * e, a.y - lift * (1 - e)); q < 1 ? requestAnimationFrame(f) : r(); }; f(); });
      if (!A || !A.alive) return; A.k = kEnd; A.flip(false); A.at(a.x, a.y);
      if (window.WUJU.M.clips[clipName('leanin')]) await move('leanin');
      return;
    }
    A.at(p.x, innerHeight + A.k * 600); A.show(clipName('wave'), { loop: false });           // he pops up from below the screen edge
    await A.hop(p.x, p.y, null, { up: innerHeight * .12, ms: 620 });
  }
  async function move(name, o = {}) { if (!A || !A.alive) return; const n = clipName(name); await A.ready([n]); const c = window.WUJU.M.clips[n], p = SPOT();
    if (c.pose === 'close') A.at(innerWidth - c.w * A.k * .5 + 30, innerHeight + 4); else if (A.x !== p.x || A.y !== p.y) A.at(p.x, p.y);   // close-ups fill the corner, right up against the glass
    if (o.loop) { A.show(n, { loop: true }); return; } await A.play(n, o); if (c.pose === 'close' && A && A.alive) A.at(p.x, p.y); }
  function bubble(text) {
    if (!bub) { bub = document.createElement('div'); bub.className = 'wjT-bub'; document.documentElement.appendChild(bub); }
    bub._t = text; if (!text) { bub.classList.remove('on'); return; }
    bub.innerHTML = text.replace(/\*([^*]+)\*/g, '<b>$1</b>'); bub.classList.add('on');
    const z = L.zone, r = A && A.el ? A.el.getBoundingClientRect() : { x: innerWidth - z, y: innerHeight * .4, width: z * .5 };
    const w = Math.min(bub.offsetWidth, z + 120), left = Math.max(T && T.single ? 14 : innerWidth - z - 120, Math.min(innerWidth - w - 14, r.x + r.width * .5 - w * .6));
    bub.style.left = left + 'px'; bub.style.top = Math.max(14, r.y - bub.offsetHeight - 22) + 'px';
    bub.style.setProperty('--tail', Math.max(20, Math.min(w - 40, (r.x + r.width * .5) - left)) + 'px');
  }

  /* ---------- voice + captions ---------- */
  async function speak(step) {
    const text = step.say.replace(/\s*\[[^\]]*\]\s*/g, ' ').trim(), parts = text.split(/(?<=[.!?…]["”')]?)\s+/).filter(Boolean);   // split after . ! ? only when a space follows, so 1.73 stays whole
    let audio = null, dur = Math.max(3, text.length / 14.5);
    if (step.id) { audio = new Audio(AUD + step.id + '.mp3?v=1205k'); dur = await new Promise(r => { audio.onloadedmetadata = () => r(audio.duration || dur); audio.onerror = () => { audio = null; r(dur); }; setTimeout(() => r(dur), 2500); }); }
    T.audio = audio; if (audio) { audio.play().catch(() => { }); hookBob(audio); }
    const tot = parts.reduce((a, p) => a + p.length, 0); let acc = 0; const t0 = performance.now(), cue = parts.map(p => { const c = acc / tot * dur; acc += p.length; return c; });
    const C0 = audio && window.WJ_CAPS && WJ_CAPS[step.id]; if (C0 && C0.length === parts.length) C0.forEach((c, i) => cue[i] = c);   // measured cue times
    let ci = -1; const forced = !audio;
    while (T && !T.stop && !T.skip) { const t = audio ? audio.currentTime : (performance.now() - t0) / 1000;
      let k = 0; cue.forEach((c, i) => { if (t >= c) k = i; }); if (k !== ci) { ci = k; if (ccOn() || forced) bubble(parts[k].trim()); }
      for (const ev of step.at || []) if (!ev.done && t >= ev.t) { ev.done = 1; runAt(ev, step); }
      if (T.paused) { if (audio) audio.pause(); while (T && T.paused && !T.stop && !T.skip) await sleep(120); if (audio && T && !T.stop && !T.skip) audio.play().catch(() => { }); continue; }
      if (audio ? (audio.ended || t >= dur - .02) : t >= dur) break; await sleep(80); }
    (step.at || []).forEach(e => delete e.done); if (audio) audio.pause(); bubble('');
  }
  function hookBob(audio) { try { const c = ac(), src = c.createMediaElementSource(audio), an = c.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(c.destination); const buf = new Uint8Array(512);
    const f = () => { if (!A || !A.alive || audio.ended || audio.paused && audio.currentTime > 0) { A && A.bob(0); return; } an.getByteTimeDomainData(buf); let s = 0; for (const b of buf) s += (b - 128) ** 2; A.bob(Math.min(1, Math.sqrt(s / buf.length) / 30)); requestAnimationFrame(f); }; requestAnimationFrame(f); } catch (e) { } }
  async function runAt(ev, step) {                               // timed beats inside a line: {t, knock:[n], move, spray, arrow, demo}
    if (ev.move) move(ev.move).then(() => A && A.alive && !T.skip && move(step.loop || 'point', { loop: true }));
    if (ev.knock) { const r = A.el.getBoundingClientRect(); for (let i = 0; i < ev.knock; i++) { crack(r.x + r.width * (.2 + i * .05), r.y + r.height * (.42 - i * .04), i === ev.knock - 1); await sleep(ev.gap || 330); } }
    if (ev.spray && T.cur) sprayOn(T.cur.el, T.cur.D, ev.spray, ev.color, T.cur.R);
    if (ev.arrow && T.cur) arrowTo(T.cur.el, T.cur.D, ev.color, T.cur.R);
    if (ev.demo) demo(ev.demo, step);
  }

  /* ---------- the tour ---------- */
  let T = null;
  function chapters(which) { const C = window.WJ_TOURS || {}; if (which && typeof which === 'object') return [which]; if (which && which !== 'all' && C[which]) return [Object.assign({ key: which }, C[which])]; if (which === 'all') return (C._order || Object.keys(C).filter(k => !k.startsWith('_'))).map(k => Object.assign({ key: k }, C[k])).filter(c => c.steps);
    let r = route(); if (!C[r]) r = Object.keys(C).filter(k => !k.startsWith('_') && r.startsWith(k)).sort((a, b) => b.length - a.length)[0] || 'profile'; return [Object.assign({ key: r }, C[r])]; }
  async function goRoute(key) { const C0 = (window.WJ_TOURS || {})[key]; if (C0 && C0.route) key = C0.route; const want = key === 'profile' ? '#profile' : '#' + key; if (location.hash !== want && !(key === 'profile' && /^#?(home|profile)?$/.test(location.hash))) { location.hash = want; await sleep(400); }
    const C = (window.WJ_TOURS || {})[key]; if (C && C.frame) { const t0 = performance.now(); while (performance.now() - t0 < 8000) { const f = routeFrame(); try { if (f && f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.body && f.contentDocument.body.children.length) break; } catch (e) { } await sleep(150); } await sleep(500); } }
  function buildBar(CH) {
    bar = document.createElement('div'); bar.className = 'wjT-bar'; bar.innerHTML = `<button data-a="back" title="Back (←)">◀</button><button data-a="pause" title="Pause (space)">❚❚</button><button data-a="next" title="Next (→)">▶</button><span class="st"></span>
      <select title="Jump to a page">${CH.map((c, i) => `<option value="${i}">${c.title}</option>`).join('')}</select><button data-a="cc" class="${ccOn() ? 'on' : ''}" title="Captions">CC</button><button data-a="stop" title="Stop (Esc)">✕</button>`;
    bar.style.setProperty('--barx', ((L.free.x0 + L.free.x1) / 2) + 'px'); document.documentElement.appendChild(bar);
    bar.onclick = e => { const a = e.target.closest('button'); if (!a) return; act(a.dataset.a); };
    bar.querySelector('select').onchange = e => { T.jump = { c: +e.target.value, s: 0 }; T.skip = true; };
    if (CH.length < 2) bar.querySelector('select').style.display = 'none';
  }
  function act(a) { if (!T) return;
    if (a === 'next') { T.jump = null; T.skip = true; T.paused = false; }
    if (a === 'back') { T.jump = { back: true }; T.skip = true; T.paused = false; }
    if (a === 'pause') { T.paused = !T.paused; bar.querySelector('[data-a=pause]').textContent = T.paused ? '▶︎ Play' : '❚❚'; bar.querySelector('[data-a=pause]').classList.toggle('on', T.paused); }
    if (a === 'cc') { const on = !ccOn(); try { localStorage.setItem('yihub-cc', on ? '1' : '0'); } catch (e) { } bar.querySelector('[data-a=cc]').classList.toggle('on', on); if (!on) bubble(''); }
    if (a === 'notes') { const b = bar.querySelector('[data-a=notes]'); if (npanel) closeNotes(true); else openNotes(b.__n, b.__s); }
    if (a === 'stop') { T.stop = true; T.skip = true; } }
  /* ---------- NOTES: the deep version, like a stats explainer ---------- */
  let npanel = null;
  function notesFor(S) { const N = window.WJ_NOTES || {}; return N[S.id] || N[S.ntag] || N[S.tag] || null; }
  function notesBtn(S) {
    if (!bar) return; let b = bar.querySelector('[data-a=notes]'); const n = notesFor(S);
    if (!b) { b = document.createElement('button'); b.dataset.a = 'notes'; b.textContent = 'NOTES'; b.title = 'Wuju\'s deep notes on this'; bar.insertBefore(b, bar.querySelector('[data-a=cc]')); }
    b.style.display = n ? '' : 'none'; b.__n = n; b.__s = S; closeNotes();
  }
  function openNotes(n, S) {
    closeNotes(); if (!n) return; if (T) { T.paused = true; const p = bar && bar.querySelector('[data-a=pause]'); if (p) { p.textContent = '▶︎ Play'; p.classList.add('on'); } }
    npanel = document.createElement('div'); npanel.className = 'wjNotes';
    npanel.innerHTML = `<div class="hd"><span>WUJU'S NOTES</span><b>${(S.tag || '').replace(/</g, '')}</b><button>✕</button></div>` +
      n.map(([h, t]) => `<h4>${h}</h4><p>${String(t).replace(/</g, '&lt;')}</p>`).join('') + (T ? '<div class="ft">paused · close notes to keep going</div>' : '');
    document.documentElement.appendChild(npanel); npanel.querySelector('button').onclick = () => { closeNotes(true); };
  }
  function closeNotes(resume) { if (npanel) { npanel.remove(); npanel = null; if (resume && T && T.paused) act('pause'); } }
  function onKey(e) { if (!T) return; if (e.key === 'ArrowRight') act('next'); else if (e.key === 'ArrowLeft') act('back'); else if (e.key === ' ') { e.preventDefault(); act('pause'); } else if (e.key === 'Escape') act('stop'); }

  async function undo(list, step) { for (const u of (list || []).slice().reverse()) { try { await demo([u], step); } catch (e) { } } }
  async function runStep(S, CH, ci, si) {
    T.skip = false; clearPaint(); ptrHide();
    bar.querySelector('.st').textContent = `${CH[ci].title.toUpperCase().slice(0, 14)} ${si + 1}/${CH[ci].steps.length}`; bar.querySelector('select').value = ci;
    // target: scroll + frame + spotlight
    T.cur = null;
    if (S.t && T.single) { const got = await waitEl(S, 6000); if (got) { got.R = topRect(got.el, got.D); T.cur = got; spot(got.el, got.D, S.tag, got.R); } else spot(null); }   // one box: page stays still
    else if (S.t) { const got = await waitEl(S, 6000); if (got) { got.R = await frame(got.el, got.D, S); T.cur = got; spot(got.el, got.D, S.tag, got.R); } else spot(null); }
    else { spot(null); if (S.home !== false) { setCam(0, 0, 1, .6); } }
    if (!T || T.stop) return;
    // move + line
    if (S.pre) await move(S.pre);
    if (!T || T.stop || T.skip) return;
    notesBtn(S);
    if (S.knock || S.move) { move(S.move || 'knock'); } else move(S.loop || 'point', { loop: true });
    if (S.spray && T.cur) setTimeout(() => T && T.cur && sprayOn(T.cur.el, T.cur.D, S.spray, S.color, T.cur.R), S.sprayAt || 900);
    if (S.arrow && T.cur) setTimeout(() => T && T.cur && arrowTo(T.cur.el, T.cur.D, S.color, T.cur.R), S.arrowAt || 700);
    if (S.demo) setTimeout(() => T && !T.skip && demo(S.demo, S), (S.demoAt || 1.2) * 1000);
    await speak(S);
    if (S.after && T && !T.stop && !T.skip) await move(S.after);
    if (S.undo) await undo(S.undo, S);
    ptrHide();
  }
  async function play(which) {
    if (T || window.__wjRunBusy) return; const CH = chapters(which); if (!CH.length) return;
    T = { stop: false, skip: false, paused: false }; document.documentElement.classList.add('wjT', 'wuRunning'); qHide(true);
    buildBar(CH); addEventListener('keydown', onKey, true); ac();
    let ci = 0, si = 0;
    T.single = !!CH[0].single;
    if (T.single) {                                            // explain one box: no page move, no zoom; Wuju steps in right beside the box
      document.documentElement.classList.add('wjSingle');
      const got = await waitEl(CH[0].steps[0], 3000);
      if (got) { const r0 = got.el.getBoundingClientRect(), vh = got.D.f ? got.D.d.defaultView.innerHeight : innerHeight;
        if (r0.top < 60 || r0.bottom > vh - 40) { await scrollTo(got.el, got.D); }
        const R = topRect(got.el, got.D), w = innerHeight * .42 * .62;
        const right = innerWidth - (R.x + R.w), x = right > w + 40 ? R.x + R.w + w * .55 + 18 : (R.x > w + 40 ? R.x - w * .55 - 18 : innerWidth - w * .55 - 10);
        T.anchor = { x: Math.max(w * .55, Math.min(innerWidth - w * .5, x)), y: Math.min(innerHeight - 12, Math.max(R.y + R.h + 20, innerHeight * .55)) }; }
    } else { await goRoute(CH[0].key); await scrollTop(CH[0]); }
    await wujuIn();
    if (T && T.single) follow(CH[0].steps[0]);
    while (T && !T.stop && ci < CH.length) {
      const C = CH[ci], S = C.steps[si];
      try { await runStep(S, CH, ci, si); } catch (e) { console.warn('tour step', C.key, si, e); }
      if (!T || T.stop) break;
      let nci = ci, nsi = si + 1;
      if (T.jump && T.jump.back) { if (si > 0) nsi = si - 1; else if (ci > 0) { nci = ci - 1; nsi = CH[nci].steps.length - 1; } else nsi = 0; }
      else if (T.jump && T.jump.c != null) { nci = T.jump.c; nsi = 0; }
      T.jump = null;
      if (nsi >= CH[nci].steps.length) { nci++; nsi = 0; }
      if (nci >= CH.length) break;
      if (nci !== ci) {                                        // next page: remote click, swipe over, follow me
        spot(null); clearPaint(); bubble('');
        if (A && A.alive && !T.stop) { move('remote'); await sleep(1400); }
        staticFlash(); const sw = swipe(); await sleep(420); clearCam(0); await goRoute(CH[nci].key); await scrollTop(CH[nci]); await sw;
      }
      ci = nci; si = nsi;
    }
    await finish(CH, !T || T.stop);
  }
  /* the ladder: when scrolling would push Wuju off the screen, he hops on a ladder and climbs while you scroll */
  let lad = null, ladT = 0, climbT = 0;
  function ladder(forced, x, dir) {
    if (forced === null) { if (lad && lad.classList.contains('on') && performance.now() - climbT > 140 && A && A.in) A.in.classList.remove('wjClimb'); return; }
    if (!lad) { lad = document.createElement('div'); lad.className = 'wjLadder'; lad.innerHTML = '<i></i><i></i>'; document.documentElement.appendChild(lad); }
    if (forced) {
      if (!lad.classList.contains('on') && A && A.in) A.in.animate([{ transform: 'translateY(0) scale(1.08,.9)' }, { transform: 'translateY(-26px) scale(.96,1.06)' }, { transform: 'translateY(0) scale(1,1)' }], { duration: 320, easing: 'ease-out' });   // hop on
      lad.classList.add('on'); lad.style.left = (x - 34) + 'px'; climbT = ladT = performance.now();
      if (A && A.in) { A.in.classList.add('wjClimb'); A.in.style.setProperty('--dir', dir === 'up' ? '-1' : '1'); }
    } else if (lad.classList.contains('on') && performance.now() - ladT > 250) {
      lad.classList.remove('on'); if (A && A.in) { A.in.classList.remove('wjClimb'); A.in.animate([{ transform: 'translateY(-18px)' }, { transform: 'translateY(0) scale(1.08,.92)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }   // hop off
    }
  }
  function follow(step) {                                       // one-box mode: Wuju, the spotlight and the controls stay pinned to the box while you scroll
    let last = '';
    const tick = () => { if (!T || !T.single) return;
      const c = T.cur; if (c && c.el && c.el.isConnected) {
        const R = topRect(c.el, c.D), key = Math.round(R.x) + ',' + Math.round(R.y) + ',' + Math.round(R.w);
        if (key !== last) { last = key; c.R = R; spot(c.el, c.D, step.tag, R);
          const w = innerHeight * .42 * .62, right = innerWidth - (R.x + R.w);
          const x = right > w + 40 ? R.x + R.w + w * .55 + 18 : (R.x > w + 40 ? R.x - w * .55 - 18 : innerWidth - w * .55 - 10);
          const hh = A && A.alive ? A.k * 600 : innerHeight * .42, want = R.y + R.h + 20, lo = hh + 8, hi = innerHeight - 12;
          const yy = Math.max(lo, Math.min(hi, want)), forced = want < lo - 2 || want > hi + 2;
          T.anchor = { x: Math.max(w * .55, Math.min(innerWidth - w * .5, x)), y: yy };
          if (A && A.alive) A.at(T.anchor.x, T.anchor.y); if (bub && bub._t) bubble(bub._t);
        } }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  async function scrollTop(C) { const m = mainEl(); if (m) m.scrollTop = 0; const f = routeFrame(); if (C && C.frame && f) { try { f.contentWindow.scrollTo(0, 0); } catch (e) { } } await sleep(200); }
  async function finish(CH, stopped) {
    spot(null); clearPaint(); bubble(''); ptrHide(); if (T && T.audio) T.audio.pause();
    removeEventListener('keydown', onKey, true);
    if (!stopped && A && A.alive) { await move('thumbs'); }
    closeNotes(); if (A) { A.kill(); A = null; } clearCam(.6); if (bar) bar.remove(); bar = null; if (dim) { dim.remove(); dim = null; } if (paint) { paint.remove(); paint = null; }
    document.documentElement.classList.remove('wjT', 'wuRunning', 'wjSingle'); T = null; if (lad) { lad.remove(); lad = null; } qHide(false);
    if (stopped || CH[0].single) return;
    const e = document.createElement('div'); e.className = 'wjT-end'; e.style.setProperty('--barx', (innerWidth / 2) + 'px');
    e.innerHTML = `<h3>${CH.length > 1 ? 'FULL TOUR DONE' : 'TOUR DONE'}</h3><span>${CH.length > 1 ? 'That\'s the whole hub. Go win a game.' : CH[0].title + ': you know how to use it now.'}</span>${CH.length > 1 ? '' : '<button data-a="all">🎬 Take the full hub tour</button>'}<button data-a="x">Close</button>`;
    document.documentElement.appendChild(e); e.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; e.remove(); if (b.dataset.a === 'all') play('all'); };
  }

  window.wujuTour = which => play(which);
  /* ---------- ? on every section: Wuju explains just that one ---------- */
  const QCSS = `.wjGlow{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:49;background:none!important;border:0!important;padding:0!important;margin:0!important;transition:box-shadow .35s,opacity .35s;
      box-shadow:0 0 0 1px #ff3df266,0 0 10px #ff3df233,0 0 26px #00e5ff1f,inset 0 0 14px #00e5ff14}
    .wjGlow.seen{box-shadow:none;opacity:0}
    .wjGlow.upd{animation:wjNeon 1.8s ease-in-out infinite}
    .wjGlow.hot{box-shadow:0 0 0 2px #ff3df2,0 0 16px #ff3df2aa,0 0 40px #00e5ff66,inset 0 0 22px #00e5ff33!important;opacity:1!important}
    @keyframes wjNeon{0%,100%{box-shadow:0 0 0 1px #00e5ffaa,0 0 12px #00e5ff55,0 0 30px #ff3df233,inset 0 0 14px #00e5ff22}50%{box-shadow:0 0 0 2px #00e5ff,0 0 22px #00e5ffaa,0 0 48px #ff3df266,inset 0 0 24px #00e5ff44}}
    .wjQ{position:absolute;top:8px;right:10px;z-index:50;border:1px solid #ff3df2;background:#07040ef0;color:#ff7af6;border-radius:4px;padding:3px 9px 3px 8px;cursor:pointer;
      font:700 11px/14px Consolas,'Courier New',monospace;letter-spacing:.18em;white-space:nowrap;text-shadow:0 0 6px #ff3df2,0 0 12px #ff3df288;box-shadow:0 0 8px #ff3df266,inset 0 0 6px #ff3df233;transition:all .2s}
    .wjQ b{color:#7ff6ff;text-shadow:0 0 6px #00e5ff,0 0 12px #00e5ff88;font-weight:700;margin-left:4px}
    .wjQ:hover{background:#ff3df2;color:#07040e;text-shadow:none;box-shadow:0 0 14px #ff3df2,0 0 30px #ff3df288;animation:wjFlick .5s steps(1) 1}
    .wjQ:hover b{color:#07040e;text-shadow:none}
    @keyframes wjFlick{0%{opacity:1}20%{opacity:.4}25%{opacity:1}55%{opacity:.7}60%{opacity:1}}
    .wjQ.in{top:8px;right:10px}
    .wjQ.seen{opacity:.4;box-shadow:none;text-shadow:none;border-color:#6b4d7a;color:#a58cb5}.wjQ.seen b{color:#8fb7bd;text-shadow:none}
    .wjQ.seen:hover{opacity:1}
    .wjQ.upd{border-color:#00e5ff;color:#7ff6ff;text-shadow:0 0 6px #00e5ff;box-shadow:0 0 12px #00e5ff88}
    .wjQ[data-tip]:hover:after{content:attr(data-tip);position:absolute;left:0;bottom:24px;white-space:nowrap;background:#07040ef2;border:1px solid #00e5ff;color:#d8fbff;font:700 11px Consolas,monospace;letter-spacing:.06em;padding:4px 8px;border-radius:4px;text-shadow:0 0 6px #00e5ff;box-shadow:0 0 10px #00e5ff55;pointer-events:none}
    html.wjT .wjQ,html.wjT .wjGlow{display:none}
    @media (max-width:760px),(max-height:500px) and (pointer:coarse){
      .wjQ,.wjQ.in{top:6px;right:6px;bottom:auto;left:auto;padding:2px 6px 2px 5px;font-size:9px;letter-spacing:.12em}
      .wjQ.wjBR{top:auto;bottom:6px}
      .wjQ.wjOff{display:none!important}
      .wjQ[data-tip]:hover:after{display:none}}`;
  function qHash(el) { const t = (el.innerText || '').replace(/\s+/g, ' ').slice(0, 4000); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }
  function seenMap() { try { return JSON.parse(localStorage.getItem('yihub-wj-seen') || '{}'); } catch (e) { return {}; } }
  function qState(b) { const m = seenMap(), k = b.dataset.key, h = qHash(b.__box), seen = m[k] === h, upd = !!m[k] && m[k] !== h;
    b.classList.toggle('seen', seen); b.classList.toggle('upd', upd); const ht = (upd ? 'UPDATED' : 'WUJU') + '<b>▸</b>'; if (b.innerHTML !== ht) b.innerHTML = ht;
    const g = b.__glow; if (g) { g.classList.toggle('seen', seen); g.classList.toggle('upd', upd); } }
  function qMark(b) { const m = seenMap(); m[b.dataset.key] = qHash(b.__box); try { localStorage.setItem('yihub-wj-seen', JSON.stringify(m)); } catch (e) { } qState(b); }

  // phone: tabs live in the box's top-right corner; move one that covers a control to the bottom-right, hide it if that fails too,
  // if it lands on another tab, or if its box is too small to hold it
  const PHONEQ = matchMedia('(max-width:760px), (max-height:500px) and (pointer:coarse)');
  function qDeclutter() {
    if (!PHONEQ.matches) return;
    const ds = [document]; document.querySelectorAll('iframe').forEach(f => { try { f.contentDocument && ds.push(f.contentDocument); } catch (e) { } });
    ds.forEach(d => {
      const tabs = [...d.querySelectorAll('.wjQ')]; tabs.forEach(t => t.classList.remove('wjOff', 'wjBR'));
      const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const placed = [];
      for (const t of tabs) {
        if (!t.offsetParent) continue;
        const box = t.parentElement, br = box.getBoundingClientRect();
        if (br.height < 64 || br.width < 150 || /^(BUTTON|A|INPUT|SELECT|LABEL)$/.test(box.tagName) || box.matches('[role=button]')) { t.classList.add('wjOff'); continue; }   // never sit on a button itself
        const ctl = [...box.querySelectorAll('button,a,input,select,textarea,[role=button],h1,h2,h3,h4,.card-h,.ch,.hd,.title,.sec-h')].filter(e => e !== t && !e.closest('.wjQ') && e.offsetParent);
        const rectOf = e => { if (/^(H[1-4])$/.test(e.tagName) || !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) { const g = d.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); if (r.width) return r; } return e.getBoundingClientRect(); };
        const ctlR = ctl.map(rectOf);
        const clash = () => { const r = t.getBoundingClientRect(); return ctlR.some(e => hit(r, e)) || placed.some(p => hit(r, p)); };
        if (clash()) { t.classList.add('wjBR'); if (clash()) { t.classList.remove('wjBR'); t.classList.add('wjOff'); continue; } }
        placed.push(t.getBoundingClientRect());
      }
    });
  }
  if (PHONEQ.matches) { setInterval(qDeclutter, 2000); addEventListener('resize', () => setTimeout(qDeclutter, 300)); addEventListener('hashchange', () => setTimeout(qDeclutter, 1200)); }
  function qHide(h) { const ds = [document]; document.querySelectorAll('iframe').forEach(f => { try { f.contentDocument && ds.push(f.contentDocument); } catch (e) { } }); ds.forEach(d => d.querySelectorAll('.wjQ').forEach(b => b.style.display = h ? 'none' : '')); }
  function qStyle(d) { if (d.getElementById('wjQcss')) return; const s = d.createElement('style'); s.id = 'wjQcss'; s.textContent = QCSS; (d.head || d.documentElement).appendChild(s); }
  function sectionButtons() {
    if (T) return; let C; try { C = chapters()[0]; } catch (e) { return; } if (!C || !C.steps) return;
    const extra = (window.WJ_EXPLAIN || {})[C.key] || [];
    for (const S of extra.concat(C.steps)) {                    // the 'why it matters' explain lines first, tour lines fill any gaps
      if (!S.t || S.t === '.wj' || /\.wj-pill/.test(S.t)) continue;
      const D = docOf(S); if (!D) continue;
      let els; if (S.t.startsWith('all:')) { try { els = [...D.d.querySelectorAll(S.t.slice(4))]; } catch (e) { els = []; } } else { const e1 = find(D.d, S.t); els = e1 ? [e1] : []; }
      for (const el of els) {
        const ex = el && el.querySelector(':scope > .wjQ'); if (ex) { qState(ex); continue; }
        if (!el || el === D.d.body || el.querySelector(':scope > .wj-pill, :scope > * > .wj-pill')) continue;
        if (el.id === 'sgGrid') continue;   // 2026-12-07: each card and the scoreboard have their own tab; a grid-wide one drew a faint square
        const r = el.getBoundingClientRect(); if (r.width < 120 || r.height < 40 || r.height > 2600) continue;   // real boxes only
        qStyle(D.d);
        if (D.d.defaultView.getComputedStyle(el).position === 'static') el.style.position = 'relative';
        const cs = D.d.defaultView.getComputedStyle(el); const b = D.d.createElement('button'); b.className = 'wjQ' + (/hidden|auto|scroll|clip/.test(cs.overflow + cs.overflowY) ? ' in' : '');
        const hh = S.t.startsWith('all:') && el.querySelector('h1,h2,h3,h4,.card-h,.ch,.hd,.title,.sec-h,.panel-h,.cardTitle,b,strong');
        const own = hh && (hh.textContent || '').trim().replace(/\s+/g, ' ').replace(/^\d+\s*·?\s*/, '');
        const lab = (own && own.length < 40 ? own : (S.tag || 'explain')).toLowerCase(); b.dataset.tip = 'Wuju explains: ' + lab; b.setAttribute('aria-label', 'Wuju explains: ' + lab); b.__box = el;
        b.dataset.key = C.key + '|' + lab + '|' + (S.t.startsWith('all:') ? [...D.d.querySelectorAll(S.t.slice(4))].indexOf(el) : 0);
        const step = Object.assign({}, S, { el, t: S.t.startsWith('all:') ? S.t.slice(4) : S.t, tag: lab.toUpperCase(), ntag: S.tag });
        b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); simpleExplain(step, b); qMark(b); };   // 2026-12-07: simple text box, like Sprig
        const gl = D.d.createElement('div'); gl.className = 'wjGlow'; b.__glow = gl; el.appendChild(gl);
        b.onmouseenter = () => gl.classList.add('hot'); b.onmouseleave = () => gl.classList.remove('hot');
        el.appendChild(b); qState(b);
      }
    }
  }

  /* ---------- simple explain (TJ, Dec 7: "like Sprig, a simple text box makes more sense") ----------
     Wuju walks into the bottom-right corner, points, and one text box beside him says what the box is
     for. Tap Wuju, the x, or press Esc to close. Full tours and the Coaching Run are unchanged. */
  const SXCSS = `.wjSx{position:fixed;z-index:2147483080;max-width:min(440px,calc(100vw - 24px));padding:13px 16px 11px;border-radius:14px;background:#0b0e13f4;border:1px solid #c8aa6e;
      color:#e8e2d2;font:500 15.5px/1.5 Inter,system-ui,sans-serif;box-shadow:0 12px 34px #000c,0 0 18px #ff3df233;animation:wjSxIn .2s ease-out}
    .wjSx .who{font:800 11px Consolas,monospace;letter-spacing:.18em;color:#ff7af6;text-shadow:0 0 6px #ff3df2}.wjSx .tg{margin-left:8px;font:700 11px Consolas,monospace;letter-spacing:.12em;color:#7ff6ff}
    .wjSx .x{position:absolute;top:8px;right:10px;border:0;background:none;color:#8d97a6;font:700 15px system-ui;cursor:pointer}
    .wjSx .tx{margin-top:6px}.wjSx .tx b{color:#f0d79a}
    .wjSx .ft{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:9px;font:600 12px Inter,system-ui,sans-serif;color:#8d97a6}
    .wjSx .ft button{border:1px solid #ff3df2;background:none;color:#ff7af6;border-radius:5px;padding:2px 9px;font:700 11px Consolas,monospace;letter-spacing:.1em;cursor:pointer}
    .wjSx .do{margin:7px 0 2px;padding:6px 9px;border-radius:7px;background:#f0d79a1c;border-left:3px solid #f0d79a;color:#fff;font-weight:700;font-size:14px}.wjSx .do span{display:block;font:800 10px Consolas,monospace;letter-spacing:.16em;color:#f0d79a;margin-bottom:2px}
    @keyframes wjSxIn{from{opacity:0;transform:translateY(6px)}}
    html.wjSxOn #wjFullBtn,html.wjSxOn #wuTourBtn,html.wjSxOn #wuRunBtn,html.wjSxOn #yiSkin,html.wjSxOn #wjDock{display:none!important}`;
  let SX = null;
  function closeSimple() { if (!SX) return; const o = SX; SX = null; o.box.remove(); if (o.A) try { o.A.kill(); } catch (e) { } if (o.glow) o.glow.classList.remove('hot');
    removeEventListener('keydown', o.key); closeNotes(); document.documentElement.classList.remove('wjSxOn'); }
  async function simpleExplain(S, b) {
    if (T) return; closeSimple(); qStyle(document);
    if (!document.getElementById('wjSxCss')) { const st = document.createElement('style'); st.id = 'wjSxCss'; st.textContent = SXCSS; document.head.appendChild(st); }
    const phone = PHONEQ.matches && !matchMedia('(orientation:landscape) and (max-height:500px)').matches;
    try { S.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    const glow = b.__glow; if (glow) glow.classList.add('hot');
    const n = notesFor(S), tag = String(S.tag || '').replace(/</g, '&lt;');
    const SBo = window.SBOARD, ck = SBo && SBo.keyFor ? SBo.keyFor(S.tag) : null, doit = ck && SBo.doFor ? SBo.doFor(ck) : '';   // 2026-12-07: action first + COACHING
    const box = document.createElement('div'); box.className = 'wjSx';
    box.innerHTML = `<button class="x" title="Close (Esc)">✕</button><span class="who">WUJU</span><span class="tg">${tag}</span>${doit ? `<div class="do"><span>DO THIS</span>${String(doit).replace(/</g, '&lt;')}</div>` : ''}<div class="tx">${String(S.say || '').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>')}</div>` +
      `<div class="ft">${n ? '<button data-a="n">DEEP NOTES ▸</button>' : ''}${ck ? '<button data-a="c">COACHING ▸</button>' : ''}<span>tap Wuju, ✕ or Esc to close</span></div>`;
    const h = innerHeight * (phone ? .26 : .4);
    Object.assign(box.style, phone ? { left: '12px', right: '12px', bottom: (h + 16) + 'px' } : { right: Math.round(h * .55 + 40) + 'px', bottom: Math.round(h * .35) + 'px' });
    document.documentElement.appendChild(box); document.documentElement.classList.add('wjSxOn');
    const key = e => { if (e.key === 'Escape') closeSimple(); };
    SX = { box, glow, key, A: null }; addEventListener('keydown', key);
    box.querySelector('.x').onclick = closeSimple;
    const nb = box.querySelector('[data-a=n]'); if (nb) nb.onclick = () => openNotes(n, S);
    const cb = box.querySelector('[data-a=c]'); if (cb) cb.onclick = () => { closeSimple(); SBo.coach(ck); };
    const W = window.WUJU; if (!W || !W.Actor) return;
    try {
      W.killAll && W.killAll(); const me = SX, A = new W.Actor(document.documentElement, { fixed: true, k: h / 600, dismissable: false });
      me.A = A; A.el.style.zIndex = 2147483050; A.el.style.cursor = 'pointer'; A.el.title = 'Close'; A.el.onclick = e => { e.stopPropagation(); closeSimple(); };
      await A.ready([clipName('point'), 'walk']); if (SX !== me) return A.kill();
      const x = innerWidth - h * .3, y = innerHeight - 6; A.at(innerWidth + 140, y); A.flip && A.flip(false);
      await A.walkTo(x, 700); if (SX !== me || !A.alive) return; A.show(clipName('point'), { loop: true });
    } catch (e) { }
  }
  setInterval(sectionButtons, 1500);
  window.WJ_TOUR_DEBUG = { reset: () => { CAM.s = 1; CAM.tx = 0; CAM.ty = 0; mainEl().style.transform = ''; }, find, docOf, frame, spot, chapters, route, routeFrame };
  function fullBtn() { if (document.getElementById('wjFullBtn')) return; const b = document.createElement('button'); b.id = 'wjFullBtn'; b.textContent = '🎬 Full hub tour'; b.title = 'Wuju walks you through every page of the hub'; b.onclick = () => play('all'); document.body.appendChild(b); }
  fullBtn();
  // data-built chapters: Wuju's death-map rundown (deathrun.json, from hub_build\deathrun.py) and game reviews (game-review.json)
  fetch(BASE + 'run/deathrun.json?t=' + Date.now()).then(r => r.json()).then(j => { (window.WJ_TOURS = window.WJ_TOURS || {}).deathrun = { title: j.title, route: 'profile', steps: j.steps }; }).catch(() => { });
  setInterval(() => {                                              // the rundown button lives in the death map header (it re-renders, so keep re-adding it)
    const h = document.querySelector('#dmBox .dm-h'); if (!h || h.querySelector('.wj-dr') || !(window.WJ_TOURS || {}).deathrun) return;
    const b = document.createElement('button'); b.className = 'wj-pill wj-dr'; b.textContent = '▶ Wuju: run down my deaths'; b.title = 'Wuju walks through your death map, window by window';
    b.style.cssText = 'position:static;margin-left:10px;vertical-align:middle'; b.onclick = e => { e.stopPropagation(); play('deathrun'); }; h.appendChild(b);
  }, 1200);
  setInterval(() => {                                              // "how it all wins" lives on the win-condition box
    const h = document.querySelector('.wc'); if (!h || h.querySelector('.wj-hw') || !(window.WJ_TOURS || {})['how-to-win']) return;
    const b = document.createElement('button'); b.className = 'wj-pill wj-hw'; b.textContent = '▶ Wuju: how it all wins'; b.title = 'Wuju explains how the whole hub works together to get you the win';
    b.style.cssText = 'position:absolute;top:10px;right:12px;z-index:51'; b.onclick = e => { e.stopPropagation(); play('how-to-win'); };
    if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.appendChild(b);
  }, 1200);
  // ?tour=page | ?tour=all : start the tour by itself once Wuju is loaded (used to record the tour video)
  (async () => { const q = new URLSearchParams(location.search).get('tour'); if (!q) return; for (let i = 0; i < 60 && !(window.WUJU && window.WUJU.Actor && window.WUJU.M); i++) await sleep(250); await sleep(3000); play(q === "page" ? undefined : q); })();
  const tb = document.getElementById('wuTourBtn'); if (tb) { tb.onclick = () => play(); tb.title = 'Wuju shows you how to use this page'; }
})();
