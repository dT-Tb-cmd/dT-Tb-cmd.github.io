/* =============================================================
   Project : Yi Hub
   What it does: phone mode.
     Portrait: one WUJU button (bottom-right) opens a menu with the tours,
       Coaching Run, Wuju's room and the map style, instead of four floating
       stacks; fixes the profile header, Wuju's size and his bubbles.
     Landscape (phone turned sideways): the hub becomes Wuju's visor -
       nav down the left strut, WUJU OS bar with the page name + clock,
       heavy visor frame with tsuba corners, scanlines, boot-up on rotate.
   Made by : Shadow
   Last edited: 2026-12-06
   ============================================================= */
(function () {
  const PHONE = '(max-width:760px), (max-height:500px) and (pointer:coarse)';
  const VISOR = '(orientation:landscape) and (max-height:500px)';
  const mqP = matchMedia(PHONE), mqV = matchMedia(VISOR);
  const portrait = () => mqP.matches && !mqV.matches;
  window.WJ_PHONE_K = () => portrait() ? .58 : 1;          // mascot.js multiplies Wuju's size by this

  const css = document.createElement('style'); css.id = 'wjMobileCss';
  css.textContent = `
  #wjDock,#wjSheet,#wjVisor,#wjBoot{display:none}
  @media ${PHONE}{
    #wjFullBtn,#wuTourBtn,#wuRunBtn,#yiSkin,#wjLookBtn{display:none!important}
    #wjDock{display:flex;position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:9003;width:58px;height:58px;border-radius:50%;
      align-items:center;justify-content:center;border:2px solid #ff3df2;background:radial-gradient(circle at 50% 35%,#2a0f3d,#07040e);color:#ff9cf8;
      font:900 11px/1 Consolas,monospace;letter-spacing:.16em;box-shadow:0 0 16px #ff3df288,inset 0 0 12px #9b5cff66;cursor:pointer;-webkit-tap-highlight-color:transparent}
    #wjDock::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:1px solid #ffc46b77;animation:wjDockP 2.6s ease-in-out infinite}
    @keyframes wjDockP{50%{transform:scale(1.08);opacity:.3}}
    html.wjT #wjDock,html.wjLook #wjDock{display:none}
    #wjSheet.on{display:block;position:fixed;inset:0;z-index:9004;background:#0008;backdrop-filter:blur(3px)}
    #wjSheet .pan{position:absolute;left:0;right:0;bottom:0;padding:14px 16px max(18px,env(safe-area-inset-bottom));background:linear-gradient(#140a22,#07040e);
      border-top:2px solid #ff3df2;border-radius:18px 18px 0 0;box-shadow:0 -10px 40px #000c;animation:wjUp .22s ease-out}
    @keyframes wjUp{from{transform:translateY(100%)}}
    #wjSheet h4{margin:2px 4px 10px;font:800 12px Consolas,monospace;letter-spacing:.2em;color:#ff7af6}
    #wjSheet .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #wjSheet button{min-height:48px;border-radius:12px;border:1px solid #6b4d7a;background:#ffffff08;color:#f1e6ff;font:700 14px Inter,system-ui,sans-serif;text-align:left;padding:8px 12px}
    #wjSheet button b{display:block;font-size:11px;color:#a58cb5;font-weight:600;margin-top:2px}
    #wjSheet button.on{border-color:#ffc46b;color:#ffc46b}
    #wjSheet button.inst{width:100%;display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;margin-bottom:8px;border:1px solid #ffc46b;background:linear-gradient(90deg,#2a1440,#140a22);font-size:16px}
    #wjSheet button.inst img{width:44px;height:44px;border-radius:12px;grid-row:span 2}
    #wjSheet button.inst b{flex-basis:100%;margin-left:56px;margin-top:-14px}
    html.wjCanInstall #wjDock{border-color:#ffc46b}
        #wjUpd{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9020;padding:10px 18px;border-radius:999px;border:2px solid #ffc46b;
      background:#1a1006;color:#ffc46b;font:800 13px Consolas,monospace;letter-spacing:.12em;white-space:nowrap;box-shadow:0 0 18px #ffc46b88;animation:wjUpdP 1.6s ease-in-out infinite}
    @keyframes wjUpdP{50%{box-shadow:0 0 30px #ffc46bcc,0 0 0 4px #ffc46b33}}
    #wjUpd span{font:600 11px Inter,system-ui,sans-serif;letter-spacing:0;color:#ffe3b0;margin-left:6px}
        #wjSheet .tip{margin:12px 4px 0;color:#a58cb5;font:600 12px Inter,system-ui,sans-serif}
    html body .pf-hero{grid-template-columns:1fr!important;text-align:center;justify-items:center}html body #pfImg{margin:0 auto;width:84px;height:84px}
    html body .pf-hero h1{font-size:34px;line-height:1.05}
    html body .pf-switch{position:static!important;margin:12px auto 0!important;align-items:center!important;max-width:none!important}
    html body .pfs-list{justify-content:center!important}html body .pf-chips{justify-content:center}
    .wjT-bub{max-width:calc(100vw - 24px)!important;font-size:16px!important}
    .wjNotes{left:10px!important;right:10px;width:auto!important;top:60px!important}
    .main{padding-bottom:84px;-webkit-overflow-scrolling:touch}
  }
  @media ${PHONE} and (max-width:760px){
    .rail{position:sticky;top:0;z-index:50;background:linear-gradient(#0d0716,#0b0e13);box-shadow:0 1px 0 #ff3df233,0 6px 16px #0008;scrollbar-width:none}
    .rail::-webkit-scrollbar{display:none}
    .rail a.nv{min-height:36px;padding:6px 12px;border-radius:999px;font-size:14px}
    .rail a.nv[aria-current=page]{box-shadow:inset 0 0 0 1px #ffc46b;background:#ffc46b14}
  }
  /* ---------- sideways: Wuju's visor ---------- */
  @media ${VISOR}{
    html,body{background:#05030a}
    .app{grid-template-columns:calc(138px + env(safe-area-inset-left)) minmax(0,1fr)!important;grid-template-rows:1fr!important;height:100vh;
      padding:30px env(safe-area-inset-right) 16px 0;box-sizing:border-box}
    .rail{display:block!important;overflow-y:auto;padding:6px 8px 20px calc(10px + env(safe-area-inset-left))!important;border:0!important;
      background:linear-gradient(90deg,#120720,#0a0612)!important;box-shadow:inset -2px 0 0 #ff3df255,4px 0 18px #000a;
      clip-path:polygon(0 0,100% 3%,100% 97%,0 100%)}
    .rail{overflow-x:hidden!important}.rail .brand{margin:0 0 6px!important;max-width:100%;overflow:hidden}.rail .brand span{min-width:0}.rail .brand b{font-size:14px;overflow:hidden;text-overflow:ellipsis}.rail .brand img{width:28px;height:28px}
    .rail .grp{display:block!important;font:800 9px Consolas,monospace!important;letter-spacing:.2em;color:#ff7af6!important;margin:10px 4px 2px!important;text-transform:uppercase}
    .rail a.nv{min-height:28px!important;padding:4px 8px!important;font-size:12px!important;border-radius:4px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .rail a.nv em{display:none}
    .rail a.nv[aria-current=page]{background:#ff3df21c!important;box-shadow:inset 2px 0 0 #ff3df2!important;color:#ffc6fb!important}
    .main{border-radius:14px 14px 22px 22px;box-shadow:inset 0 0 0 1px #9b5cff44,inset 0 0 40px #9b5cff22;margin:0 4px;background:#0b0e13}
    #wjVisor{display:block;position:fixed;inset:0;z-index:9000;pointer-events:none}
    #wjVisor .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff07 0 1px,transparent 1px 3px);mix-blend-mode:overlay}
    #wjVisor .vig{position:absolute;inset:0;background:radial-gradient(120% 140% at 50% 50%,transparent 62%,#1a0630aa 88%,#05030aee)}
    #wjVisor svg{position:absolute;inset:0;width:100%;height:100%}
    #wjVisor .top{position:absolute;top:4px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:3px 14px;
      background:#0b0614ee;border:1px solid #b67cff;border-bottom:2px solid #ffc46b;border-radius:3px 3px 10px 10px;
      font:800 11px Consolas,monospace;letter-spacing:.16em;color:#efe7ff;white-space:nowrap;box-shadow:0 0 14px #9b5cff66}
    #wjVisor .top i{width:7px;height:7px;border-radius:50%;background:#ff3d6e;box-shadow:0 0 8px #ff3d6e;animation:wjBlink 1.6s steps(2) infinite}
    @keyframes wjBlink{50%{opacity:.25}}
    #wjVisor .top u{text-decoration:none;color:#ff9cf8}#wjVisor .top b{color:#ffc46b;border-left:1px solid #6b4d7a;padding-left:10px}
    #wjVisor .rk{position:absolute;top:6px;right:calc(14px + env(safe-area-inset-right));font:800 10px Consolas,monospace;letter-spacing:.14em;color:#7ff6ff;
      padding:2px 8px;border:1px solid #2bc8d877;border-radius:3px;background:#05101588}
    #wjVisor .ft{position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font:700 9px Consolas,monospace;letter-spacing:.24em;color:#a58cb5}
    #wjDock{width:46px!important;height:46px!important;font-size:9px!important;bottom:22px!important;right:calc(18px + env(safe-area-inset-right))!important;z-index:9005!important}
    #wjSheet .pan{left:auto!important;right:12px!important;bottom:12px!important;width:360px;border-radius:14px!important;border:2px solid #ff3df2!important}
    #wjBoot.on{display:flex;position:fixed;inset:0;z-index:9010;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:#05030a;
      font:900 22px Consolas,monospace;letter-spacing:.3em;color:#ff9cf8;text-shadow:0 0 14px #ff3df2;pointer-events:none}
    #wjBoot small{font-size:10px;letter-spacing:.3em;color:#ffc46b}
    #wjBoot .bar{width:180px;height:3px;background:#2a1440;overflow:hidden}#wjBoot .bar i{display:block;height:100%;width:0;background:#ffc46b;animation:wjLoad .7s ease-out forwards}
    @keyframes wjLoad{to{width:100%}}
    .wjT-bub{max-width:46vw!important;font-size:14px!important}
  }`;
  document.head.appendChild(css);

  // the theme colour + home-screen app tags (Add to Home Screen opens full screen)
  [['theme-color', '#07040e'], ['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes'],
   ['apple-mobile-web-app-status-bar-style', 'black-translucent'], ['apple-mobile-web-app-title', 'Yi Hub']].forEach(([n, c]) => {
    if (document.querySelector(`meta[name="${n}"]`)) return; const m = document.createElement('meta'); m.name = n; m.content = c; document.head.appendChild(m); });
  const vp = document.querySelector('meta[name=viewport]'); if (vp && !/viewport-fit/.test(vp.content)) vp.content += ',viewport-fit=cover';
  if (!document.querySelector('link[rel=manifest]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
  if (!document.querySelector('link[rel=apple-touch-icon]')) { const l = document.createElement('link'); l.rel = 'apple-touch-icon'; l.href = 'assets/app/icon-180.png'; document.head.appendChild(l); }

  let installEvt = null; const inFrame = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; document.documentElement.classList.add('wjCanInstall'); });
  addEventListener('appinstalled', () => { installEvt = null; document.documentElement.classList.remove('wjCanInstall'); });
  if ('serviceWorker' in navigator && !inFrame) navigator.serviceWorker.register('sw.js').catch(() => {});
  async function install(out) {
    if (installed()) { out.textContent = "You're already in the app."; return; }
    if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; out.textContent = r.outcome === 'accepted' ? 'Installed. Look for Wuju on your home screen.' : 'No problem. Tap again any time.'; return; }
    out.innerHTML = inFrame
      ? 'Open the hub on its own first: tap <b>⋮ → Open in browser</b> (or the ↗ icon), then tap Install again.'
      : 'In Chrome: tap <b>⋮</b> (top right) → <b>Add to home screen</b> → <b>Install</b>. In Samsung Internet: <b>☰ → Add page to → Home screen</b>.';
  }
  // ---- updates: the PC's "Update Yi Hub app" button writes version.json; the app notices and offers a one-tap reload ----
  const VKEY = 'yihub-ver';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  async function latest() {
    if (inFrame) return null;
    try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? (await r.json()).v : null; } catch (e) { return null; }
  }
  async function checkUpdate(manual) {
    const v = await latest(); if (!v) return manual ? (inFrame ? 'Updates come to the installed app.' : "Can't reach the update server right now.") : '';
    const cur = lsGet(VKEY);
    if (!cur) { lsSet(VKEY, v); return manual ? 'Up to date.' : ''; }
    if (cur !== v) { showUpdate(v); return 'Update ready: tap the gold bar.'; }
    return manual ? 'Up to date (' + new Date(v).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ').' : '';
  }
  async function applyUpdate(v) {
    lsSet(VKEY, v);
    try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) {}
    try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {}
    location.reload();
  }
  function showUpdate(v) {
    let b = document.getElementById('wjUpd'); if (b) return;
    b = document.createElement('button'); b.id = 'wjUpd'; b.innerHTML = '⟳ UPDATE READY <span>tap to load it</span>';
    b.onclick = () => { b.textContent = 'UPDATING...'; applyUpdate(v); };
    document.body.appendChild(b);
  }
  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }
  ready(() => {
    // ---- the WUJU button + its menu ----
    const dock = document.createElement('button'); dock.id = 'wjDock'; dock.textContent = 'WUJU'; dock.setAttribute('aria-label', 'Wuju menu'); document.body.appendChild(dock);
    const sheet = document.createElement('div'); sheet.id = 'wjSheet'; sheet.innerHTML = '<div class="pan" role="dialog" aria-label="Wuju menu"></div>'; document.body.appendChild(sheet);
    const pan = sheet.firstChild;
    const press = id => { const b = document.getElementById(id); if (b) b.click(); };
    function skin() { try { return localStorage.getItem('yihub-mapskin') || 'hd'; } catch (e) { return 'hd'; } }
    function fill() {
      const s = skin(), side = mqV.matches;
      pan.innerHTML = `<h4>WUJU OS // MENU</h4>${installed() ? '' : `<button data-a="install" class="inst"><img src="assets/app/icon-192.png" alt="">Install Yi Hub<b>Wuju on your home screen, opens like an app</b></button><p id="wjInstOut" class="tip" style="margin:0 4px 10px"></p>`}<div class="g">
        <button data-a="hw" style="grid-column:1/-1">🏆 How it all wins<b>How every page works together to get you the win</b></button>
        <button data-a="page">🎙 Tour this page<b>Wuju explains what's on screen</b></button>
        <button data-a="full">🎬 Full hub tour<b>Every page, start to end</b></button>
        <button data-a="run">🎙 Coaching Run<b>Your last game, walked through</b></button>
        <button data-a="look">▲ Look up<b>Wuju's room right now</b></button>
        <button data-a="hd" class="${s === 'hd' ? 'on' : ''}">Map: HD</button>
        <button data-a="classic" class="${s === 'classic' ? 'on' : ''}">Map: Classic</button></div>
        <button data-a="upd" style="width:100%;margin-top:8px">⟳ Check for updates<b id="wjUpdOut">${lsGet(VKEY) ? 'Version ' + new Date(lsGet(VKEY)).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Gets the newest hub from your PC'}</b></button>
        <button data-a="dev" style="width:100%;margin-top:8px">📱 This device<b>What your phone reports to the hub</b></button>
        <pre id="wjDev" style="display:none;white-space:pre-wrap;margin:8px 0 0;padding:10px;border:1px solid #2bc8d877;border-radius:10px;background:#05101588;color:#9ff7ff;font:600 11.5px/1.45 Consolas,monospace;max-height:40vh;overflow:auto"></pre>
        <p class="tip">${side ? 'Turn the phone upright to leave the visor.' : 'Turn your phone sideways to put on Wuju\'s visor.'}</p>`;
    }
    async function showDevice() {     // only what the browser itself reports; nothing guessed
      const out = document.getElementById('wjDev'); out.style.display = 'block'; const L = [];
      const n = navigator; L.push('Screen     ' + screen.width + ' x ' + screen.height + ' (x' + devicePixelRatio + ' = ' + Math.round(screen.width * devicePixelRatio) + ' x ' + Math.round(screen.height * devicePixelRatio) + ' px)');
      L.push('Window     ' + innerWidth + ' x ' + innerHeight + '  ' + (mqV.matches ? 'sideways' : 'upright'));
      if (n.hardwareConcurrency) L.push('CPU cores  ' + n.hardwareConcurrency);
      if (n.deviceMemory) L.push('RAM        ' + n.deviceMemory + ' GB or more (browsers cap this at 8)');
      try { const c = document.createElement('canvas').getContext('webgl'); const x = c && c.getExtension('WEBGL_debug_renderer_info');
        if (x) L.push('GPU        ' + c.getParameter(x.UNMASKED_RENDERER_WEBGL)); } catch (e) {}
      try { if (n.userAgentData && n.userAgentData.getHighEntropyValues) { const h = await n.userAgentData.getHighEntropyValues(['model', 'platformVersion']);
        if (h.model) L.push('Model      ' + h.model); if (h.platformVersion) L.push('Android    ' + h.platformVersion); } } catch (e) {}
      const m = n.userAgent.match(/;\s*(SM-[A-Z0-9]+)/); if (m && !L.some(l => l.startsWith('Model'))) L.push('Model      ' + m[1]);
      L.push('Browser    ' + (/SamsungBrowser\/([\d.]+)/.test(n.userAgent) ? 'Samsung Internet ' + RegExp.$1 : /Chrome\/([\d.]+)/.test(n.userAgent) ? 'Chrome ' + RegExp.$1 : 'other'));
      if (n.getBattery) try { const bt = await n.getBattery(); L.push('Battery    ' + Math.round(bt.level * 100) + '%' + (bt.charging ? ' charging' : '')); } catch (e) {}
      L.push('Refresh    measuring...'); out.textContent = L.join('\n');
      let f = 0; const t0 = performance.now(); (function r(t) { f++; if (t - t0 < 1000) requestAnimationFrame(r); else { L[L.length - 1] = 'Refresh    ~' + Math.round(f * 1000 / (t - t0)) + ' Hz'; out.textContent = L.join('\n'); } })(t0);
    }
    dock.onclick = () => { fill(); sheet.classList.add('on'); };
    sheet.onclick = e => {
      if (e.target === sheet) { sheet.classList.remove('on'); return; }
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'dev') { showDevice(); return; }
      if (a === 'upd') { const o = document.getElementById('wjUpdOut'); o.textContent = 'Checking...'; checkUpdate(true).then(t => { o.textContent = t; if (document.getElementById('wjUpd')) sheet.classList.remove('on'); }); return; }
      if (a === 'install') { install(document.getElementById('wjInstOut')); return; }
      sheet.classList.remove('on');
      if (a === 'hw') { if (window.wujuTour) wujuTour('how-to-win'); return; }
      if (a === 'page') press('wuTourBtn'); else if (a === 'full') press('wjFullBtn'); else if (a === 'run') press('wuRunBtn');
      else if (a === 'look') { if (window.WJ_WORLD) WJ_WORLD.look(true); }
      else { const sb = document.querySelector(`#yiSkin button[data-v="${a}"]`); if (sb) sb.click(); }
    };

    // ---- the visor ----
    const V = document.createElement('div'); V.id = 'wjVisor'; V.setAttribute('aria-hidden', 'true');
    V.innerHTML = `<div class="scan"></div><div class="vig"></div>
      <svg viewBox="0 0 1000 500" preserveAspectRatio="none">
        <defs><linearGradient id="vzG" x1="0" x2="1"><stop offset="0" stop-color="#ffc46b"/><stop offset=".5" stop-color="#b67cff"/><stop offset="1" stop-color="#ffc46b"/></linearGradient></defs>
        <path d="M0 0H1000V22Q500 4 0 22Z" fill="#0b0614"/><path d="M0 22Q500 4 1000 22" fill="none" stroke="url(#vzG)" stroke-width="2"/>
        <path d="M0 500H1000V488Q500 498 0 488Z" fill="#0b0614"/><path d="M0 488Q500 498 1000 488" fill="none" stroke="url(#vzG)" stroke-width="2"/>
        <path d="M2 60V440" stroke="#ff3df2" stroke-width="2" opacity=".5"/><path d="M998 60V440" stroke="#ff3df2" stroke-width="2" opacity=".5"/>
      </svg>
      ${['left:6px;top:6px', 'right:6px;top:6px', 'left:6px;bottom:6px', 'right:6px;bottom:6px'].map(p => `<svg style="position:absolute;${p};width:26px;height:26px" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="#ffc46b" stroke-width="1.6"/><circle cx="13" cy="13" r="4" fill="#ff3df2"/><path d="M13 1v5M13 20v5M1 13h5M20 13h5" stroke="#b67cff" stroke-width="1.6"/></svg>`).join('')}
      <div class="top"><i></i>WUJU OS // <u id="wjVPage">HUB</u><b id="wjVClock"></b></div><div class="rk" id="wjVRank"></div>
      <div class="ft">CHANNEL YOUR KI · TAP WUJU FOR THE MENU</div>`;
    document.body.appendChild(V);
    const boot = document.createElement('div'); boot.id = 'wjBoot'; boot.innerHTML = 'WUJU OS<small>VISOR ON · SYNCING</small><div class="bar"><i></i></div>'; document.body.appendChild(boot);

    function pageName() {
      const cur = document.querySelector('.rail a.nv[aria-current=page]');
      if (cur) return cur.childNodes[0].textContent.trim().toUpperCase();
      return /profile|^$/.test(location.hash.slice(1)) ? 'PROFILE' : location.hash.slice(1).split('-')[0].toUpperCase();
    }
    function rank() {   // read from the profile chips; show nothing if it isn't there
      const t = (document.getElementById('pfChips') || {}).textContent || ''; const m = t.match(/(Iron|Bronze|Silver|Gold|Platinum|Emerald|Diamond|Master|Grandmaster|Challenger)\s*(IV|III|II|I)?\s*·\s*(\d+)\s*LP/);
      return m ? `${m[1].slice(0, 4).toUpperCase()} ${m[2] || ''} · ${m[3]} LP` : '';
    }
    function tick() {
      if (!mqV.matches) return; const d = new Date();
      document.getElementById('wjVClock').textContent = d.toTimeString().slice(0, 5);
      document.getElementById('wjVPage').textContent = pageName();
      const r = rank(), el = document.getElementById('wjVRank'); el.textContent = r; el.style.display = r ? '' : 'none';
    }
    if (!inFrame) { setTimeout(() => checkUpdate(false), 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(false); }); setInterval(() => checkUpdate(false), 600000); }
    setInterval(tick, 1000); if (mqV.matches) setTimeout(() => { const rl = document.getElementById('rail'); if (rl) rl.scrollLeft = 0; }, 300); addEventListener('hashchange', () => setTimeout(tick, 60)); tick();
    function onVisor() {
      tick(); sheet.classList.remove('on'); const rl = document.getElementById('rail'); if (rl && mqV.matches) rl.scrollLeft = 0;
      if (mqV.matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        boot.classList.remove('on'); void boot.offsetWidth; boot.classList.add('on');
        boot.animate([{ opacity: 1, clipPath: 'inset(0 0 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: .7 }, { opacity: 0, clipPath: 'inset(48% 0 48% 0)' }], { duration: 1100, easing: 'ease-in' })
          .finished.then(() => boot.classList.remove('on'));
      }
    }
    (mqV.addEventListener ? mqV.addEventListener('change', onVisor) : mqV.addListener(onVisor));
  });
})();
