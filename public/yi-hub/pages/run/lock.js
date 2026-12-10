/* =============================================================
   Project : Yi Hub
   What it does: passcode lock for the public GitHub copy only (not the
     Claude artifact, not the PC). passcode.json holds a salt + SHA-256
     fingerprint written by the PC's "Set Yi Hub passcode" button; the
     code itself is never stored. Each device asks once, then remembers.
     A casual lock: it keeps visitors out of the app, it does not encrypt
     the files in the public repo.
   Made by : Shadow
   Last edited: 2026-12-10 (window.WJ_LOCK_BASE lets a page in a subfolder,
     like allhub/, use the same lock; unset = '' = same as before)
   ============================================================= */
(function () {
  if (!/github\.io$/i.test(location.hostname)) return;
  const KEY = 'yihub-unlock', d = document.documentElement, B = window.WJ_LOCK_BASE || '';
  d.classList.add('wjLocked');
  const st = document.createElement('style');
  st.textContent = `html.wjLocked body>*:not(#wjLock){visibility:hidden!important}
  html.wjLocked .app{display:none!important}
  html.wjLocked,html.wjLocked body{overflow:hidden!important;width:100%!important;max-width:100vw!important}
  #wjLock{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;box-sizing:border-box;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;
    background:radial-gradient(circle at 50% 30%,#2a0f3d,#07040e 70%);color:#efe7ff;font:600 15px Inter,system-ui,sans-serif;text-align:center}
  #wjLock img{width:96px;height:96px;border-radius:24px;box-shadow:0 0 24px #ff3df288}
  #wjLock h1{margin:0;font:900 20px Consolas,monospace;letter-spacing:.24em;color:#ff9cf8;text-shadow:0 0 12px #ff3df2}
  #wjLock p{margin:0;color:#a58cb5;font-size:13px}
  #wjLock input{width:min(260px,80vw);min-height:56px;border-radius:12px;border:2px solid #ffc46b;background:#241536;color:#ffc46b;
    font:800 22px Consolas,monospace;letter-spacing:.3em;text-align:center;outline:none}
  #wjLock input::placeholder{color:#c9b3dc;letter-spacing:.04em;font:600 15px Inter,system-ui,sans-serif}
  #wjLock input:focus{border-color:#ff3df2;box-shadow:0 0 0 3px #ff3df244}
  #wjLock button{min-height:48px;width:min(260px,80vw);border-radius:12px;border:2px solid #ffc46b;background:#1a1006;color:#ffc46b;font:800 14px Consolas,monospace;letter-spacing:.2em}
  #wjLock .no{color:#ff6b8b;min-height:18px}
  #wjLock.shake input{animation:wjShake .35s}@keyframes wjShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
  d.appendChild(st);
  const unlock = () => { d.classList.remove('wjLocked'); const l = document.getElementById('wjLock'); if (l) l.remove(); setTimeout(() => dispatchEvent(new Event('resize')), 50); };
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  fetch(B + 'passcode.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(cfg => {
    if (!cfg || !cfg.hash || !cfg.salt) { unlock(); return; }                // no passcode set yet: open
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === cfg.hash) { unlock(); return; }
    const show = () => {
      const L = document.createElement('div'); L.id = 'wjLock';
      L.innerHTML = `<img src="${B}assets/app/icon-192.png" alt=""><h1>WUJU OS</h1><p>Private hub. Tap the box and type your passcode.</p>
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
