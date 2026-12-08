/* =============================================================
   Project : Zyra Hub
   File    : duo\zyra-hub\lock.js
   What it does: passcode lock for the public GitHub copy only (not the
     Claude artifact, not the PC), same as the Yi Hub's. passcode.json holds
     a salt + SHA-256 fingerprint written by TJ's "Set Zyra Hub passcode"
     script; the code itself is never stored. Each device asks once, then
     remembers. A casual lock: it keeps visitors out of the app, it does not
     encrypt the files in the public repo.
   Made by : Shadow
   Last edited: 2026-12-07 (copied from yi-hub lock.js, Zyra colours)
   ============================================================= */
(function () {
  if (!/github\.io$/i.test(location.hostname)) return;
  const KEY = 'zyhub-unlock', d = document.documentElement;
  d.classList.add('zyLocked');
  const st = document.createElement('style');
  st.textContent = `html.zyLocked body>*:not(#zyLock){visibility:hidden!important}
  html.zyLocked .app{display:none!important}
  html.zyLocked,html.zyLocked body{overflow:hidden!important;width:100%!important;max-width:100vw!important}
  #zyLock{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;box-sizing:border-box;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;
    background:radial-gradient(circle at 50% 30%,#14301b,#050a07 70%);color:#e8f5ea;font:600 15px Inter,system-ui,sans-serif;text-align:center}
  #zyLock img{width:96px;height:96px;border-radius:24px;box-shadow:0 0 24px #b8f29a88}
  #zyLock h1{margin:0;font:900 20px Consolas,monospace;letter-spacing:.24em;color:#b8f29a;text-shadow:0 0 12px #6fbf5a}
  #zyLock p{margin:0;color:#93a79a;font-size:13px}
  #zyLock input{width:min(260px,80vw);min-height:56px;border-radius:12px;border:2px solid #b8f29a;background:#10201a;color:#b8f29a;
    font:800 22px Consolas,monospace;letter-spacing:.3em;text-align:center;outline:none}
  #zyLock input::placeholder{color:#a8c2ae;letter-spacing:.04em;font:600 15px Inter,system-ui,sans-serif}
  #zyLock input:focus{border-color:#f04fc0;box-shadow:0 0 0 3px #f04fc044}
  #zyLock button{min-height:48px;width:min(260px,80vw);border-radius:12px;border:2px solid #f04fc0;background:#1a0716;color:#ff8ad8;font:800 14px Consolas,monospace;letter-spacing:.2em}
  #zyLock .no{color:#ff6b8b;min-height:18px}
  #zyLock.shake input{animation:zyShake .35s}@keyframes zyShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
  d.appendChild(st);
  const unlock = () => { d.classList.remove('zyLocked'); const l = document.getElementById('zyLock'); if (l) l.remove(); setTimeout(() => dispatchEvent(new Event('resize')), 50); };
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  fetch('passcode.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(cfg => {
    if (!cfg || !cfg.hash || !cfg.salt) { unlock(); return; }                // no passcode set yet: open
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === cfg.hash) { unlock(); return; }
    const show = () => {
      const L = document.createElement('div'); L.id = 'zyLock';
      L.innerHTML = `<img src="icon-192.png" alt=""><h1>ZYRA HUB</h1><p>Private hub. Tap the box and type your passcode.</p>
        <input type="password" inputmode="numeric" autocomplete="current-password" aria-label="Passcode" placeholder="Tap here to type"><button>UNLOCK</button><p class="no"></p>`;
      document.body.appendChild(L);
      const inp = L.querySelector('input'), no = L.querySelector('.no');
      async function tryIt() {
        if ((await sha(cfg.salt + inp.value)) === cfg.hash) { try { localStorage.setItem(KEY, cfg.hash); } catch (e) {} unlock(); }
        else { no.textContent = 'Not it. Try again.'; inp.value = ''; L.classList.remove('shake'); void L.offsetWidth; L.classList.add('shake'); }
      }
      L.querySelector('button').onclick = tryIt; inp.onkeydown = e => { if (e.key === 'Enter') tryIt(); };
      setTimeout(() => inp.focus(), 100);
    };
    document.body ? show() : document.addEventListener('DOMContentLoaded', show);
  });
})();
