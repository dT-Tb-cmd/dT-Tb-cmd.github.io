/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\assets\mascot\mascot.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-05 by Shadow (v2.1: HD clips at 2x, WUJU.killAll for presenter tours; v2: director, move library, idle life,
                 hover reactions, music vibe, streaks/rank, coaching runs,
                 highlights corner, draft sign, graffiti wall)
   What it does: Wuju the mascot lives on the hub like it is a real place.
     DIRECTOR    Actor = one cut-out Wuju. Every clip is made at one shared scale
                 with a measured anchor (feet when standing, seat when sitting),
                 so he can switch moves without jumping. Code does the moving
                 (walk across, hop, land with squash) and the clips do the acting.
                 WUJU.scene(host, steps) runs a script of steps:
                   {walk:x} {hop:[x,y,'sit'|'stand']} {play:'thumbs'} {loop:'vibe'}
                   {say:{audio, caps}} {spray:el,word} {slap:el,text} {sign:''} {wait:ms} {exit:1}
     HOME        "▶ Wuju: last game check" on the Last game card (voice line only
                 when it was written for that exact game, else captions from data).
                 Idle life: after a while he strolls in, reacts to what you hover
                 (thumbs up on a hit goal, confused on a miss), falls asleep if
                 you leave him, wakes up when you come back. Double-click = leave.
     MUSIC       if pages/nowplaying.json is fresh (written by music_watch.py on
                 the PC), he vibes on the beat (clip speed = song BPM / 120) and
                 shows the song name once.
     STREAKS     3+ wins in a row: dance. 3+ losses: anime crying + a break tip.
                 Rank went up since last visit: dance + confetti. Real data only.
     RUNS/TOURS  coach.js sends wuju:run events; he stands in the corner, points
                 and talks while the line plays, reacts to the words, thumbs up
                 at the end.
     HIGHLIGHTS  on the Highlights page he sits in the video corner, silent, and
                 does the mask-drop freak-out on every kill (boom times).
     DRAFT       on Draft check he holds up a sign with the current verdict.
     WALL        every tag he sprays is also kept on pages/wall.html.
   ============================================================================= */
(function () {
  const ME = document.currentScript;
  const BASE = (ME && ME.src || '').replace(/mascot\.js.*$/, '');
  const MODE = (ME && ME.dataset.mode) || 'hub';
  const TJ = 'Remove Scoundrel#NA1';
  let M = null, PF = null;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const canAlpha = (() => { const v = document.createElement('video'); return !!v.canPlayType && v.canPlayType('video/webm; codecs="vp9"') !== ''; })();
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const ccOn = () => { try { return localStorage.getItem('yihub-cc') !== '0'; } catch (e) { return true; } };
  const off = () => store.get('yihub-wuju-off', false);

  /* ---------------- styles ---------------- */
  const css = `
  @font-face{font-family:WjTag;src:url(${BASE}fonts/tag.woff2) format('woff2');font-display:block}
  @font-face{font-family:WjThrow;src:url(${BASE}fonts/throwup.woff2) format('woff2');font-display:block}
  .wj{position:absolute;pointer-events:auto;cursor:pointer;z-index:60;will-change:left,top}
  .wj.fixed{position:fixed;z-index:2147483000}
  .wj .in{transform-origin:50% 100%;will-change:transform}
  .wj video{display:none;position:absolute;left:0;top:0;pointer-events:none}
  .wj video.on{display:block}
  .wj.flip video{transform:scaleX(-1)}
  .wj-pill{position:absolute;pointer-events:auto;cursor:pointer;border:1px solid #f0a53a88;background:#1a1208ee;color:#ffc46b;font:700 12px Inter,system-ui,sans-serif;padding:5px 11px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 14px #0008;z-index:61;transition:opacity .3s}
  .wj-pill:hover{background:#2a1c0a}
  .wj-bub{position:absolute;max-width:290px;background:#0b0e13f2;border:2px solid #9b5cff;color:#efe7ff;border-radius:14px;padding:8px 12px;font:600 13px/1.35 Inter,system-ui,sans-serif;box-shadow:0 6px 22px #000a;pointer-events:none;opacity:0;transition:opacity .2s;z-index:62}
  .wj-bub.fixed{position:fixed;z-index:2147483001}
  .wj-bub.on{opacity:1}
  .wj-paint{position:absolute;pointer-events:none;overflow:visible;z-index:41}
  .wj-paint.tag{pointer-events:auto}
  .wj-paint path{fill:none;stroke-linecap:round;stroke-linejoin:round}
  .wj-stk{position:absolute;pointer-events:auto;z-index:42;font:900 13px WjThrow,Impact,sans-serif;letter-spacing:.5px;color:#14110a;background:#ffd166;border:2px solid #14110a;border-radius:8px;padding:2px 9px 3px;box-shadow:2px 3px 0 #0009;transform-origin:50% 50%}
  .wj-stk.g{background:#3ed492}
  .wj-tagsig{position:absolute;pointer-events:auto;z-index:41;font:400 30px WjTag,cursive;color:#b67cff;text-shadow:2px 2px 0 #0008;white-space:nowrap}
  .wj-signtxt{position:absolute;pointer-events:none;font:900 11.5px/1.05 WjThrow,Impact,sans-serif;color:#2a1a08;text-align:center;display:flex;align-items:center;justify-content:center;padding:4px;overflow:hidden}
  .wj-conf{position:fixed;inset:0;pointer-events:none;z-index:2147483002;overflow:hidden}
  .wj-conf i{position:absolute;top:-12px;width:8px;height:12px;border-radius:2px}
  @keyframes wjdrip{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  .wj-drip{transform-origin:top;animation:wjdrip 1.4s ease-out forwards}
  `;
  function addCss() { if ($('#wjCss')) return; const s = document.createElement('style'); s.id = 'wjCss'; s.textContent = css; document.head.appendChild(s); }
  function rel(el, host) { const a = el.getBoundingClientRect(); if (host === null) return { x: a.left, y: a.top, w: a.width, h: a.height }; const b = host.getBoundingClientRect(); return { x: a.left - b.left + (host.scrollLeft || 0), y: a.top - b.top + (host.scrollTop || 0), w: a.width, h: a.height }; }
  function anim(el, kf, ms, ease) { return el.animate(kf, { duration: ms, easing: ease || 'linear', fill: 'forwards' }).finished; }

  /* ---------------- the actor ---------------- */
  const ALL = new Set(), FY = () => innerHeight - 104;   // corner spot: above the hub's bottom-right buttons
  class Actor {
    constructor(host, opts = {}) {
      ALL.add(this);
      this.host = host; this.fixed = !!opts.fixed; this.k = (opts.k || (M.scale || .55)) * (window.WJ_PHONE_K ? WJ_PHONE_K() : 1); this.x = 0; this.y = 0; this.cur = null; this.alive = true;   // k: smaller on a phone held upright
      this.el = document.createElement('div'); this.el.className = 'wj' + (this.fixed ? ' fixed' : ''); this.in = document.createElement('div'); this.in.className = 'in'; this.el.appendChild(this.in);
      (this.fixed ? document.documentElement : host).appendChild(this.el); this.v = {};
      if (!this.fixed && getComputedStyle(host).position === 'static') host.style.position = 'relative';
      this.el.title = 'Wuju · double-click to send him away';
      this.el.addEventListener('dblclick', () => { this.leave(); if (opts.dismissable !== false) store.set('yihub-wuju-off-until', Date.now() + 3600e3); });
    }
    clip(name) { const c = M.clips[name]; if (!c) return null; if (!this.v[name]) { const v = document.createElement('video'); v.src = BASE + c.src; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.__c = c; this.in.appendChild(v); this.v[name] = v; } return this.v[name]; }
    async ready(names) { await Promise.all(names.map(n => { const v = this.clip(n); return v && new Promise(r => { if (v.readyState >= 2) r(); else { v.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 5000); } }); })); }
    size(c) { return { w: c.w * this.k, h: c.h * this.k }; }
    place() { const c = this.cur && this.cur.__c; if (!c) return; const s = this.size(c); this.el.style.width = s.w + 'px'; this.el.style.height = s.h + 'px'; this.in.style.width = s.w + 'px'; this.in.style.height = s.h + 'px';
      const ax = (this.el.classList.contains('flip') ? c.w - c.ax : c.ax) * this.k; this.el.style.left = (this.x - ax) + 'px'; this.el.style.top = (this.y - c.ay * this.k) + 'px'; this.cur.style.width = s.w + 'px'; this.cur.style.height = s.h + 'px'; }
    at(x, y) { this.x = x; this.y = y; this.place(); return this; }
    flip(on) { this.el.classList.toggle('flip', !!on); this.place(); }
    show(name, o = {}) { const v = this.clip(name); if (!v) return null; if (this.cur && this.cur !== v) { this.cur.pause(); this.cur.classList.remove('on'); }
      this.cur = v; v.loop = !!(o.loop ?? v.__c.loop); v.playbackRate = o.rate || 1; if (o.restart !== false) { try { v.currentTime = o.from || 0; } catch (e) { } } v.classList.add('on'); this.place(); v.play().catch(() => { }); this.name = name; return v; }
    async play(name, o = {}) { const v = this.show(name, Object.assign({}, o, { loop: false })); if (!v) return; await new Promise(r => { const end = () => r(); v.addEventListener('ended', end, { once: true }); setTimeout(end, (o.ms || (v.__c.dur * 1000 / (o.rate || 1))) + 400); }); }
    async walkTo(x, speed = 120) { const dx = x - this.x; if (Math.abs(dx) < 4) return; this.flip(dx > 0); this.show('walk', { loop: true }); const ms = Math.abs(dx) / speed * 1000, x0 = this.x, t0 = performance.now();
      await new Promise(r => { const f = () => { if (!this.alive) return r(); const p = Math.min(1, (performance.now() - t0) / ms), e = p < .1 ? p * p * 5 : p > .9 ? 1 - (1 - p) * (1 - p) * 5 : p; this.at(x0 + dx * Math.min(1, Math.max(0, e)), this.y); p < 1 ? requestAnimationFrame(f) : r(); }; f(); }); }
    async hop(x, y, then, o = {}) { const x0 = this.x, y0 = this.y, up = o.up || 46, ms = o.ms || 520, t0 = performance.now();
      await anim(this.in, [{ transform: 'scale(1.08,.9)' }, { transform: 'scale(1,1)' }], 120);
      await new Promise(r => { const f = () => { const p = Math.min(1, (performance.now() - t0) / ms); this.at(x0 + (x - x0) * p, y0 + (y - y0) * p - Math.sin(p * Math.PI) * up); this.in.style.transform = `scale(${1 - .04 * Math.sin(p * Math.PI)},${1 + .06 * Math.sin(p * Math.PI)})`; p < 1 ? requestAnimationFrame(f) : r(); }; f(); });
      if (then) this.show(then, { loop: true }); this.at(x, y);
      await anim(this.in, [{ transform: 'scale(1.1,.88)' }, { transform: 'scale(1,1)' }], 160, 'ease-out'); this.in.style.transform = ''; }
    bob(level) { this.in.style.transform = `translateY(${-level * 5}px) scale(${1 + level * .025})`; }
    async leave() { if (!this.alive) return; const r = this.fixed ? innerWidth + 120 : (this.host.clientWidth || 1200) + 120; this.flip(true); this.show('walk', { loop: true });
      await anim(this.el, [{ opacity: 1 }, { opacity: 0 }], 900); this.kill(); }
    kill() { ALL.delete(this); this.alive = false; Object.values(this.v).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); this.el.remove(); if (this.bub) this.bub.remove(); }
    say(text, ms) { if (!ccOn() && !ms) return; if (!this.bub) { this.bub = document.createElement('div'); this.bub.className = 'wj-bub' + (this.fixed ? ' fixed' : ''); (this.fixed ? document.documentElement : this.host).appendChild(this.bub); }
      const b = this.bub; if (!text) { b.classList.remove('on'); return; } b.textContent = text; b.classList.add('on');
      const r = this.el.getBoundingClientRect(), hr = this.fixed ? { left: 0, top: 0 } : this.host.getBoundingClientRect();
      b.style.left = Math.max(4, r.left - hr.left + (this.fixed ? 0 : this.host.scrollLeft) + r.width / 2 - 200) + 'px'; b.style.top = (r.top - hr.top + (this.fixed ? 0 : this.host.scrollTop) - b.offsetHeight - 4) + 'px';
      if (ms) { clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.remove('on'), ms); } }
  }

  /* voice: plays a line, bobs the actor with its loudness, shows captions */
  async function voice(actor, line, onCap) {
    if (!line.audio) {                       // captions-only line (written by wuju_lines.py, not voiced yet)
      const t0 = performance.now(); let ci = -1;
      while (actor.alive) { const t = (performance.now() - t0) / 1000; let k = -1; line.caps.forEach((c, i) => { if (t >= c.t) k = i; });
        if (k !== ci) { ci = k; if (k >= 0) { actor.say(line.caps[k].s); onCap && onCap(line.caps[k], t); } } if (t >= line.dur) break; await sleep(100); }
      return; }
    const audio = new Audio(BASE + line.audio); let ac = null, an = null;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(audio); an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(ac.destination); } catch (e) { }
    const ok = await audio.play().then(() => true).catch(() => false); const t0 = performance.now(), now = () => ok ? audio.currentTime : (performance.now() - t0) / 1000;
    const total = ok ? (audio.duration || line.dur) : line.dur, buf = new Uint8Array(512); let ci = -1;
    await new Promise(res => { const f = () => { if (!actor.alive) { audio.pause(); return res(); } const t = now();
      if (an) { an.getByteTimeDomainData(buf); let s = 0; for (const b of buf) s += (b - 128) ** 2; actor.bob(Math.min(1, Math.sqrt(s / buf.length) / 30)); }
      let k = -1; (line.caps || []).forEach((c, i) => { if (t >= c.t) k = i; }); if (k !== ci) { ci = k; if (k >= 0) { actor.say(line.caps[k].s); onCap && onCap(line.caps[k], t); } }
      if (t >= total || audio.ended) { actor.bob(0); return res(); } requestAnimationFrame(f); }; f(); });
    try { ac && ac.close(); } catch (e) { }
  }

  /* ---------------- graffiti kit ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  function sprayCircle(host, box, opts) {
    const pad = 12, W = box.w + pad * 2 + 30, H = box.h + pad * 2 + 60, id = 'wjf' + Math.random().toString(36).slice(2, 7);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wj-paint' + (opts.tag ? ' tag' : '')); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.style.left = (box.x - pad - 15) + 'px'; svg.style.top = (box.y - pad - 30) + 'px';
    const cx = W / 2, cy = (box.h + pad * 2) / 2 + 30, rx = W / 2 - 8, ry = (box.h + pad * 2) / 2 + 2;
    let d = ''; const N = 46, start = -2.4, end = start + Math.PI * 2 + .55;
    for (let k = 0; k <= N; k++) { const a = start + (end - start) * k / N, wob = 1 + Math.sin(a * 3.1) * .035 + Math.sin(a * 7.3) * .02; d += (k ? 'L' : 'M') + (cx + Math.cos(a) * rx * wob).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * wob * (k / N > .9 ? 1.08 : 1)).toFixed(1); }
    svg.innerHTML = `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.floor(Math.random() * 99)}"/><feDisplacementMap in="SourceGraphic" scale="5"/><feGaussianBlur stdDeviation=".7"/></filter></defs><g filter="url(#${id})"><path d="${d}" stroke="${opts.color}" stroke-width="7" opacity=".93"/><path d="${d}" stroke="${opts.color}" stroke-width="15" opacity=".18"/></g>`;
    const ps = svg.querySelectorAll('path'), L = ps[0].getTotalLength(); ps.forEach(p => { p.style.strokeDasharray = L; p.style.strokeDashoffset = opts.instant ? 0 : L; });
    host.appendChild(svg);
    [[cx - rx * .35, cy + ry * .93, 16], [cx + rx * .1, cy + ry, 26], [cx + rx * .55, cy + ry * .8, 12]].forEach(([x, y, h]) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x - 2); r.setAttribute('y', y); r.setAttribute('width', 4); r.setAttribute('height', h); r.setAttribute('rx', 2); r.setAttribute('fill', opts.color); r.setAttribute('opacity', '.85'); if (!opts.instant) { r.setAttribute('class', 'wj-drip'); r.style.animationDelay = (opts.ms / 1000 + .1) + 's'; } svg.appendChild(r); });
    if (opts.word) throwUp(svg, opts.word, 8, 18, opts, id);
    if (!opts.instant) { mist(svg, d, L, opts.color, opts.ms); ps.forEach(p => p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: opts.ms, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' })); }
    if (opts.tag) { svg.addEventListener('dblclick', () => { svg.remove(); dropMark('circle'); }); }
    return svg;
  }
  function throwUp(svg, word, xr, yb, opts, fid) {
    const g = document.createElementNS(NS, 'g'), cid = fid + 'c';
    const mk = (fill, stroke, sw) => { const t = document.createElementNS(NS, 'text'); t.textContent = word; t.setAttribute('x', xr); t.setAttribute('y', yb); t.setAttribute('text-anchor', 'start'); t.setAttribute('style', `font:400 24px WjThrow,Impact,sans-serif;letter-spacing:1px;fill:${fill};stroke:${stroke};stroke-width:${sw}px;paint-order:stroke;stroke-linejoin:round`); return t; };
    const sh = mk('#000', '#000', 7); sh.setAttribute('transform', 'translate(3 3)'); sh.setAttribute('opacity', '.45');
    const ol = mk('none', '#ff9f1c', 6), fl = mk('#7b3cff', 'none', 0), sn = mk('none', '#fff', 1.2); sn.setAttribute('opacity', '.55'); sn.setAttribute('transform', 'translate(-1 -1)');
    const cp = document.createElementNS(NS, 'clipPath'); cp.id = cid; const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', 0); r.setAttribute('y', -10); r.setAttribute('height', 60); r.setAttribute('width', opts.instant ? 9999 : 0); cp.appendChild(r); svg.querySelector('defs').appendChild(cp);
    [sh, ol, fl, sn].forEach(t => g.appendChild(t)); g.setAttribute('clip-path', `url(#${cid})`); svg.appendChild(g);
    if (!opts.instant) { ol.setAttribute('opacity', 0); sn.setAttribute('opacity', 0);
      setTimeout(() => { r.animate([{ width: '0px' }, { width: svg.getAttribute('width') + 'px' }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' }); r.setAttribute('width', 9999);
        setTimeout(() => { ol.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'forwards' }); setTimeout(() => sn.animate([{ opacity: 0 }, { opacity: .55 }], { duration: 200, fill: 'forwards' }), 260); }, 650); }, opts.ms * .9); }
  }
  function mist(svg, d, L, color, ms) {
    const p2 = document.createElementNS(NS, 'path'); p2.setAttribute('d', d); p2.setAttribute('stroke', 'none'); svg.appendChild(p2);
    for (let i = 0; i < 70; i++) { const f = i / 70, q = p2.getPointAtLength(f * L), a = Math.random() * 6.28, rr = 6 + Math.random() * 12, c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (q.x + Math.cos(a) * rr).toFixed(1)); c.setAttribute('cy', (q.y + Math.sin(a) * rr).toFixed(1)); c.setAttribute('r', (.6 + Math.random() * 1.3).toFixed(1)); c.setAttribute('fill', color); c.setAttribute('opacity', 0); svg.appendChild(c);
      c.animate([{ opacity: 0 }, { opacity: .25 + Math.random() * .35 }], { duration: 120, delay: f * ms, fill: 'forwards' }); }
    p2.remove();
  }
  function slap(host, box, text, instant) {
    const s = document.createElement('div'); s.className = 'wj-stk g'; s.textContent = text; host.appendChild(s);
    const rot = (Math.random() * 14 - 7).toFixed(1); s.style.left = (box.x - 10) + 'px'; s.style.top = (box.y - 16) + 'px'; s.style.transform = `rotate(${rot}deg)`;
    if (!instant) s.animate([{ transform: `rotate(${rot * 3}deg) scale(2.4)`, opacity: 0 }, { transform: `rotate(${rot}deg) scale(.92)`, opacity: 1, offset: .7 }, { transform: `rotate(${rot}deg) scale(1)` }], { duration: 260, easing: 'ease-out' });
    s.title = 'Double-click to peel off'; s.ondblclick = () => { s.remove(); dropMark('slap'); }; return s;
  }
  function signTag(host, x, y, instant) {
    const t = document.createElement('div'); t.className = 'wj-tagsig'; t.textContent = 'wuju'; host.appendChild(t); t.style.left = x + 'px'; t.style.top = y + 'px';
    if (!instant) t.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
    t.title = 'Double-click to wipe'; t.ondblclick = () => { t.remove(); dropMark('sig'); }; return t;
  }
  const marks = () => store.get('yihub-wjmarks', null);
  function addMark(t, m) { let M0 = marks(); if (!M0 || M0.t !== t) M0 = { t, list: [] }; M0.list = M0.list.filter(x => x.kind !== m.kind || x.i !== m.i); M0.list.push(m); store.set('yihub-wjmarks', M0);
    if (m.kind !== 'sig') { const W = store.get('yihub-wjwall', []); if (!W.find(x => x.t === t && x.kind === m.kind && x.i === m.i)) { W.push(Object.assign({ t, at: Date.now() }, m)); store.set('yihub-wjwall', W.slice(-200)); } } }
  function dropMark(kind) { const M0 = marks(); if (!M0) return; M0.list = M0.list.filter(x => x.kind !== kind); store.set('yihub-wjmarks', M0); }
  function confetti(ms = 2600) { const c = document.createElement('div'); c.className = 'wj-conf'; document.documentElement.appendChild(c); const col = ['#7b3cff', '#ff9f1c', '#3ed492', '#ffd166', '#ff5d6e'];
    for (let i = 0; i < 90; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = col[i % col.length]; c.appendChild(p); p.animate([{ transform: `translate(0,0) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 200}px,${innerHeight + 40}px) rotate(${Math.random() * 720}deg)` }], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }); }
    setTimeout(() => c.remove(), ms + 1500); }

  /* ---------------- data ---------------- */
  function lastGameInfo() {
    const P = PF && PF.profiles && PF.profiles[TJ]; if (!P || !P.baseline || !P.rp || !P.rp.games || !P.rp.games.length) return null;
    const G = P.rp.games, g = G[G.length - 1], val = k => k.startsWith('flag:') ? g.f[k.slice(5)] : g[k];
    const rows = P.baseline.goals.map((q, i) => { const v = val(q.k); if (v == null) return null; const ok = q.low ? v <= q.target : v >= q.target; return { i, q, v, ok, miss: ok ? 0 : Math.abs(v - q.target) / Math.max(.01, Math.abs(q.target)) }; }).filter(Boolean);
    let streak = 0; for (let i = G.length - 1; i >= 0 && G[i].w === g.w; i--) streak++;
    return { P, g, rows, worst: rows.filter(r => !r.ok).sort((a, b) => b.miss - a.miss)[0] || null, streak, win: !!g.w };
  }
  const fmt = r => r.q.fmt === 'pc' ? Math.round(r.v * 100) + '%' : (Math.round(r.v * 10) / 10);
  function dataCaps(info) {
    const g = info.g, out = [{ t: 0, s: `Last game, ${g.c}. ${g.w ? 'You won.' : 'You lost.'}` }];
    info.rows.filter(r => r.ok).forEach(r => out.push({ t: out.length * 2.4, s: `${r.q.label}: ${fmt(r)}. Clean.` }));
    if (info.worst) out.push({ t: out.length * 2.4, s: `${info.worst.q.label}: ${fmt(info.worst)}. ${info.worst.q.cue || ''}`.trim() });
    return out;
  }

  /* ---------------- HOME: last game check ---------------- */
  let busy = false, idleActor = null;
  async function lastGameBit(card, info) {
    if (busy) return; busy = true; if (idleActor) { idleActor.kill(); idleActor = null; }
    const host = card.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const pill = $('.wj-pill', host); if (pill) pill.style.opacity = 0;
    host.querySelectorAll('.wj-paint,.wj-stk,.wj-tagsig').forEach(e => e.remove()); store.set('yihub-wjmarks', null);
    const a = new Actor(host, { dismissable: false }); await a.ready(['walk', 'sit', 'spray', 'thumbs']);
    const cb = rel(card, host), line = (M.lines || []).find(l => l.t === info.g.t), chips = card.querySelectorAll('.lg-r span');
    a.at(cb.x + cb.w + 60, cb.y); await a.walkTo(cb.x + cb.w * .8);
    await a.hop(cb.x + cb.w * .8, cb.y, 'sit');
    let slapped = 0;
    const onCap = c => { if (!slapped && /clean/i.test(c.s)) { const okr = info.rows.find(r => r.ok); if (okr && chips[info.rows.indexOf(okr)]) { slap(host, rel(chips[info.rows.indexOf(okr)], host), 'CLEAN'); addMark(info.g.t, { kind: 'slap', i: info.rows.indexOf(okr), word: 'CLEAN', label: okr.q.label }); slapped = 1; } } };
    const sprayAt = line ? line.spray_at : null;
    let talk;
    if (line) talk = voice(a, line, onCap);
    else talk = (async () => { for (const c of dataCaps(info)) { if (!a.alive) return; a.say(c.s); onCap(c); await sleep(2400); } })();
    // spray at the cue (or when the talk ends)
    if (info.worst && chips[info.rows.indexOf(info.worst)]) {
      if (sprayAt != null) await sleep(sprayAt * 1000); else await talk;
      const kb = rel(chips[info.rows.indexOf(info.worst)], host), c = M.clips.spray;
      const fx = Math.min(cb.x + cb.w - 20, kb.x + kb.w + c.ax * a.k * .72);
      await a.hop(fx, cb.y + cb.h + 2, null, { up: 30 }); a.flip(false);
      a.show('spray', { loop: false }); await sleep(c.hit * 1000);
      const word = M.words[info.worst.q.k] || 'NOPE'; sprayCircle(host, kb, { color: '#ff9f1c', ms: c.sweep * 1000, word });
      addMark(info.g.t, { kind: 'circle', i: info.rows.indexOf(info.worst), word, label: info.worst.q.label });
      await sleep((c.dur - c.hit) * 1000);
    }
    await talk; a.say('');
    if (!info.worst) await a.play('thumbs');
    signTag(host, cb.x + cb.w - 120, cb.y + cb.h - 40); addMark(info.g.t, { kind: 'sig', i: -1 }); await sleep(700);
    await a.walkTo(cb.x + cb.w + 80, 160); a.kill(); busy = false; pill && (pill.style.opacity = 1);
  }
  function restoreMarks(card, info) {
    const host = card.parentElement; if ($('.wj-paint.tag', host) || $('.wj-stk', host) || $('.wj-tagsig', host)) return;
    const M0 = marks(); if (!M0 || M0.t !== info.g.t) return; const chips = card.querySelectorAll('.lg-r span'), cb = rel(card, host);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    M0.list.forEach(m => { if (m.kind === 'circle' && chips[m.i]) sprayCircle(host, rel(chips[m.i], host), { color: '#ff9f1c', ms: 0, instant: true, word: m.word, tag: true });
      if (m.kind === 'slap' && chips[m.i]) slap(host, rel(chips[m.i], host), m.word, true); if (m.kind === 'sig') signTag(host, cb.x + cb.w - 120, cb.y + cb.h - 40, true); });
  }
  function pill(card, info) {
    const host = card.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    let p = $('.wj-pill', host); if (!p) { p = document.createElement('button'); p.className = 'wj-pill'; p.textContent = '▶ Wuju: last game check'; host.appendChild(p); }
    p.onclick = () => lastGameBit(card, info); const cb = rel(card, host); p.style.left = (cb.x + cb.w - 190) + 'px'; p.style.top = (cb.y - 30) + 'px';
  }

  /* ---------------- HOME: idle life + hover reactions + streaks ---------------- */
  let lastInput = Date.now(), reactAt = 0;
  ['mousemove', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach(e => addEventListener(e, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
  const idleOk = () => !off() && Date.now() > store.get('yihub-wuju-off-until', 0) && !document.documentElement.classList.contains('wuRunning');
  function visibleCards() { return [...document.querySelectorAll('#impBox .lg, #impBox .ig, .wc-part')].filter(el => { const r = el.getBoundingClientRect(); return r.width > 160 && r.top > 60 && r.bottom < innerHeight - 20; }); }
  async function idleLife() {
    for (;;) {
      await sleep(4000); if (busy || idleActor || !idleOk() || location.hash.replace('#', '') && !/^(profile|home)?$/.test(location.hash.replace('#', ''))) continue;
      if (Date.now() - lastInput < 20000) continue;                    // wait until you've been still for 20 s
      const cards = visibleCards(); if (!cards.length) continue;
      const card = cards[Math.floor(Math.random() * cards.length)], host = document.getElementById('impBox') && card.closest('#impBox') ? $('#impBox') : card.parentElement;
      const a = idleActor = new Actor(host); await a.ready(['walk', 'sit', 'sleep', 'deadpan', 'ohisee', 'vibe']);
      const cb = rel(card, host); a.at(cb.x + cb.w + 60, cb.y); await a.walkTo(cb.x + cb.w * (.55 + Math.random() * .3));
      await a.hop(a.x, cb.y, 'sit'); a.cur.pause(); let napping = false; const tStart = Date.now();
      while (a.alive && idleActor === a) {
        await sleep(1000); if (busy) break; if (a.reacting) continue;
        if (musicOn()) { if (a.name !== 'vibe') { await a.hop(a.x, cb.y, null, { up: 16 }); a.show('vibe', { loop: true, rate: musicRate() }); songBubble(a); } else a.cur.playbackRate = musicRate(); continue; }
        if (a.name === 'vibe') { a.show('sit', { loop: true }); a.cur.pause(); }
        if (!napping && Date.now() - lastInput > 90000) { napping = true; a.show('sleep', { loop: false }); a.cur.ontimeupdate = () => { if (a.cur && a.name === 'sleep' && a.cur.currentTime > a.cur.duration - .1) a.cur.currentTime = Math.max(0, a.cur.duration - 2); }; continue; }
        if (napping && Date.now() - lastInput < 1500) { napping = false; a.cur.ontimeupdate = null; await a.hop(a.x, cb.y, null, { up: 16 }); await a.play('deadpan', { ms: 2600 }); await a.walkTo(cb.x + cb.w + 80, 170); break; }
        if (!napping && Date.now() - tStart > 45000 && Date.now() - lastInput < 3000) { await a.hop(a.x, cb.y, null, { up: 16 }); await a.play('ohisee'); await a.walkTo(cb.x + cb.w + 80, 170); break; }
      }
      a.kill(); if (idleActor === a) idleActor = null;
    }
  }
  // hover: thumbs on a goal that hit, confused on one that missed (only when he is around)
  document.addEventListener('mouseover', e => {
    const a = idleActor; if (!a || !a.alive || busy || Date.now() - reactAt < 7000) return;
    const t = e.target.closest('.lg-r span, .ig'); if (!t) return; const good = t.classList.contains('ok') || /On target|Improving/.test(t.textContent), bad = t.classList.contains('no') || /Not yet/.test(t.textContent);
    if (!good && !bad) return; reactAt = Date.now(); const prev = a.name, y = a.y; a.reacting = true;
    (async () => { if (a.cur && a.cur.ontimeupdate) a.cur.ontimeupdate = null; await a.hop(a.x, y, null, { up: 12, ms: 300 }); await a.play(good ? 'thumbs' : 'confused'); if (a.alive) { a.show(prev === 'vibe' ? 'vibe' : 'sit', { loop: true, rate: prev === 'vibe' ? musicRate() : 1 }); if (a.name === 'sit') a.cur.pause(); } a.reacting = false; })();
  }, { passive: true });
  async function streakCheck(info) {
    if (!info || !idleOk() || sessionStorage.getItem('wj-streak')) return; sessionStorage.setItem('wj-streak', '1');
    const R = (info.P.ranks || {}).RANKED_SOLO_5x5, rk = R ? `${R.tier} ${R.rank}` : null, ORD = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'], DIV = { IV: 0, III: 1, II: 2, I: 3 };
    const score = r => r ? ORD.indexOf(r.tier) * 4 + (DIV[r.rank] || 0) : -1, prev = store.get('yihub-wj-rank', null); store.set('yihub-wj-rank', R ? { tier: R.tier, rank: R.rank } : null);
    let what = null; if (prev && R && score(R) > score(prev)) what = 'rank'; else if (info.streak >= 3 && info.win) what = 'win'; else if (info.streak >= 3 && !info.win) what = 'loss';
    if (!what) return; await sleep(1500);
    const a = new Actor(document.documentElement, { fixed: true, k: (M.scale || .55) * .9 }); await a.ready(['walk', what === 'loss' ? 'cry' : 'dance']);
    a.at(innerWidth + 70, FY()); await a.walkTo(innerWidth - 150, 170); a.flip(false);
    if (what === 'loss') { a.say(`${info.streak} losses in a row. Take ten, then play one game.`, 6000); await a.play('cry'); }
    else { confetti(); a.say(what === 'rank' ? `New rank: ${rk}. Let's go.` : `${info.streak} wins in a row. Keep it rolling.`, 6000); await a.play('dance'); }
    await a.walkTo(innerWidth + 80, 170); a.kill();
  }

  /* ---------------- MUSIC ---------------- */
  let NP = null, songShown = '';
  const musicOn = () => NP && NP.playing && Date.now() / 1000 - (NP.ts || 0) < 12;
  const musicRate = () => Math.max(.6, Math.min(1.6, (NP && NP.bpm ? NP.bpm : 120) / (M.clips.vibe && M.clips.vibe.bpm || 120)));
  function songBubble(a) { if (!NP || !NP.title) return; const key = NP.title + NP.artist; if (key === songShown) return; songShown = key; a.say(`♪ ${NP.title}${NP.artist ? ' · ' + NP.artist : ''}`, 4500); }
  async function musicPoll() { for (;;) { try { const r = await fetch(BASE + '../../pages/nowplaying.json', { cache: 'no-store' }); NP = r.ok ? await r.json() : null; } catch (e) { NP = null; } await sleep(3000); } }
  let corner = null;
  async function musicCorner() {           // on pages without an idle Wuju, he vibes in the corner while you listen
    for (;;) { await sleep(3000); const home = /^#?(profile|home)?$/.test(location.hash), want = musicOn() && idleOk() && !busy && !idleActor && !home && !document.querySelector('.wj.fixed:not(.corner)') && MODE === 'hub';
      if (want && !corner) { corner = new Actor(document.documentElement, { fixed: true, k: (M.scale || .55) * .7 }); corner.el.classList.add('corner'); await corner.ready(['walk', 'vibe']); corner.at(innerWidth + 60, FY()); await corner.walkTo(innerWidth - 90, 150); corner.flip(false); corner.show('vibe', { loop: true, rate: musicRate() }); songBubble(corner); }
      else if (corner && want) { if (corner.cur) corner.cur.playbackRate = musicRate(); songBubble(corner); }
      else if (corner && !want) { const c = corner; corner = null; await c.walkTo(innerWidth + 80, 170); c.kill(); } }
  }

  /* ---------------- COACHING RUNS / TOURS ---------------- */
  let runActor = null;
  addEventListener('wuju:run', async e => {
    const d = e.detail || {}; if (off()) return;
    if (d.phase === 'start') { [...ALL].forEach(x => x.kill()); idleActor = null; corner = null; signA = null;
      runActor = new Actor(document.documentElement, { fixed: true, k: (M.scale || .55) * .95, dismissable: false }); runActor.el.style.zIndex = 2147483600;
      await runActor.ready(['walk', 'point', 'thumbs', 'confused', 'ohisee']); runActor.at(innerWidth + 60, FY()); await runActor.walkTo(innerWidth - 130, 170); runActor.flip(false); runActor.show('ohisee', { loop: false }); }
    if (!runActor || !runActor.alive) return;
    if (d.phase === 'say') { const s = (d.text || '').toLowerCase(); const react = /worst|died|death|caught|mistake|too many|late|missed/.test(s) ? 'confused' : /nice|clean|good|win|peak|perfect|right/.test(s) ? 'thumbs' : null;
      runActor.show('point', { loop: true }); if (d.audio) hookBob(runActor, d.audio);
      if (react) setTimeout(async () => { if (runActor && runActor.alive && runActor.name === 'point') { await runActor.play(react); if (runActor && runActor.alive) runActor.show('point', { loop: true }); } }, Math.min(2500, (d.dur || 4) * 400)); }
    if (d.phase === 'quiet') { runActor.show('point', { loop: true }); runActor.cur.pause(); }
    if (d.phase === 'end') { const a = runActor; runActor = null; await a.play('thumbs'); await a.walkTo(innerWidth + 80, 170); a.kill(); }
    if (d.phase === 'stop') { const a = runActor; runActor = null; a.kill(); }
  });
  function hookBob(a, audio) { try { if (audio.__wjHooked) return; audio.__wjHooked = 1; const ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaElementSource(audio), an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(ac.destination); const buf = new Uint8Array(512);
    const f = () => { if (!a.alive || audio.ended || audio.paused && audio.currentTime > 0) { a.bob(0); try { ac.close(); } catch (e) { } return; } an.getByteTimeDomainData(buf); let s = 0; for (const b of buf) s += (b - 128) ** 2; a.bob(Math.min(1, Math.sqrt(s / buf.length) / 30)); requestAnimationFrame(f); }; requestAnimationFrame(f); } catch (e) { } }

  /* ---------------- HIGHLIGHTS: silent corner freak-outs ---------------- */
  function highlights() {
    const H = window.HL || null; if (!H) return;
    document.querySelectorAll('video[data-play]').forEach(v => {
      const play = H.plays.find(p => p.id === v.dataset.play); if (!play || !play.kill_at || !play.kill_at.length) return;
      const box = v.parentElement; if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      let a = null, last = 0, live = false;
      v.addEventListener('timeupdate', async () => { const now = v.currentTime, prev = last; last = now; if (off() || now < prev || now - prev > 2) return;
        const hit = play.kill_at.find(t => prev < t - .1 && now >= t - .1); if (hit == null || live) return; live = true;
        if (!a) { a = new Actor(box, { k: (M.scale || .55) * .45, dismissable: false }); a.el.style.zIndex = 5; await a.ready(['freakout']); }
        const r = rel(v, box); a.at(r.x + r.w - 76, r.y + 84); a.el.style.opacity = 1; await a.play('freakout', { from: 1.9, ms: 2500 / Math.max(1, v.playbackRate) , rate: Math.max(1, v.playbackRate) }); if (a) a.el.style.opacity = 0; live = false; });
      v.addEventListener('seeked', () => { last = v.currentTime; });
      v.addEventListener('play', async () => { if (!a && !off()) { a = new Actor(box, { k: (M.scale || .55) * .45, dismissable: false }); a.el.style.zIndex = 5; a.el.style.opacity = 0; await a.ready(['freakout']); a.show('freakout'); a.cur.pause(); } }, { once: true });
    });
  }

  /* ---------------- DRAFT: the sign ---------------- */
  let signA = null, signText = '';
  async function draftSign() {
    for (;;) { await sleep(2500); const view = document.getElementById('v-draft'), on = view && view.classList.contains('on'), src = document.querySelector('#out .calls li');
      let txt = on && src ? src.textContent.trim() : ''; if (txt.length > 44) txt = txt.slice(0, 44).replace(/\s+\S*$/, '') + '…';
      if (txt && idleOk() && !signA) { signA = new Actor(document.documentElement, { fixed: true, k: (M.scale || .55) * 1.35 }); await signA.ready(['walk', 'sign']); signA.at(innerWidth + 60, FY()); await signA.walkTo(innerWidth - 170, 150); signA.flip(false); signA.show('sign', { loop: true }); signText = ''; }
      if (signA && txt && txt !== signText) { signText = txt; let t = signA.el.querySelector('.wj-signtxt'); if (!t) { t = document.createElement('div'); t.className = 'wj-signtxt'; signA.el.appendChild(t); }
        const c = M.clips.sign, k = signA.k, s = c.sign || [.18, .38, .64, .28]; t.style.left = s[0] * c.w * k + 'px'; t.style.top = s[1] * c.h * k + 'px'; t.style.width = s[2] * c.w * k + 'px'; t.style.height = s[3] * c.h * k + 'px'; t.textContent = txt; }
      if (signA && !txt) { const a = signA; signA = null; await a.walkTo(innerWidth + 80, 170); a.kill(); } }
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    if (!canAlpha) return;
    try { M = await (await fetch(BASE + 'mascot.json', { cache: 'no-store' })).json(); } catch (e) { return; }
    addCss(); window.WUJU = { Actor, sprayCircle, slap, signTag, confetti, M, off: v => store.set('yihub-wuju-off', !!v), killAll: () => { [...ALL].forEach(x => x.kill()); idleActor = null; corner = null; signA = null; runActor = null; } };
    if (MODE === 'show') return;   // Wuju's breakdown booth drives the actor itself
    if (MODE === 'highlights') { const go = () => window.HL && document.querySelector('video[data-play]') ? highlights() : setTimeout(go, 400); go(); return; }
    try { PF = await (await fetch(BASE + '../../pages/profiles.json')).json(); } catch (e) { }
    const check = () => {
      const card = $('#impBox .lg'); if (!card || !PF || !window.PFCUR || window.PFCUR.id !== TJ) { document.querySelectorAll('.wj-pill,.wj-paint.tag,.wj-stk,.wj-tagsig').forEach(e => e.remove()); return; }
      if (card.__wj) return; card.__wj = 1; const info = lastGameInfo(); if (!info) return; restoreMarks(card, info); pill(card, info); streakCheck(info);
    };
    new MutationObserver(check).observe(document.getElementById('impBox') || document.body, { childList: true, subtree: true });
    addEventListener('resize', () => { document.querySelectorAll('.wj-paint.tag,.wj-stk,.wj-tagsig').forEach(s => s.remove()); const c = $('#impBox .lg'); if (c && !busy) { const i = lastGameInfo(); if (i) { restoreMarks(c, i); pill(c, i); } } });
    check(); window.WUJU.run = () => { const c = $('#impBox .lg'), i = lastGameInfo(); if (c && i) lastGameBit(c, i); };
    idleLife(); musicPoll(); musicCorner(); draftSign();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
