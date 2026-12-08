/* rift3d.js — 3D steampunk Summoner's Rift for the Yi Training Suite (three.js r128, bundled as three.min.js).
   Made by Shadow, 2026-11-12. Everything here is original: procedural brass/iron/copper textures and models built
   from primitives. The map LAYOUT (walls, brush) is the game's pathing grid via rift.js; no Riot art or models.
   Coordinates: League map units, map (x, y) -> three (x, height, -y). Camera matches the trainers' League camera
   (pitch ~56°, fov ~40°, ~2600 units across), so 2D overlays drawn with the old projection line up with the 3D scene.

   API
     RIFT3D.init()                      -> true if WebGL is available (adds a full-screen canvas behind the page canvas)
     RIFT3D.view({tx,ty,tilt,pitch,fov,s0,W,H})   camera on (tx,ty); s0 = pixels per unit at the target
     RIFT3D.sync(list)                  units: [{id, kind, x, y, face:[x,y]?, alpha?, glow?, tint?, scale?}]  (missing ids are hidden)
     RIFT3D.fx(list)                    effects: orb / ring / disc / rect / beam (see fxSet)
     RIFT3D.render(t)                   draw a frame (t in seconds)
     RIFT3D.project(x,y,h)              -> [sx,sy] screen pixels of a point h units above the ground
*/
(function () {
  const R3 = { ok: false };
  let THREE_ = null, renderer, scene, camP, camO, cam, sun, gas, steam, steamPos, steamVel, gearMesh, gearCount = 0, canalTex, view = { tx: 7400, ty: 7400, tilt: true, pitch: 56, fov: 40, s0: 0.6, W: 1, H: 1 };
  const WH = 120, BRUSH_H = 55;   // wall and hedge heights (units)
  // ---------- procedural textures ----------
  function canvasTex(n, paint, repeat) {
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); paint(g, n);
    const t = new THREE_.CanvasTexture(c); t.wrapS = t.wrapT = THREE_.RepeatWrapping; if (repeat) t.repeat.set(repeat, repeat);
    t.anisotropy = 4; t.encoding = THREE_.sRGBEncoding; return t;
  }
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function wrapEllipse(g, n, x, y, rx, ry, rot, fill, stroke) {   // draw tile-wrapped so textures repeat without seams
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const X = x + ox, Y = y + oy; if (X + rx < 0 || X - rx > n || Y + rx < 0 || Y - rx > n) continue;
      g.beginPath(); g.ellipse(X, Y, rx, ry, rot, 0, 7); if (fill) g.fill(); if (stroke) g.stroke(); }
  }
  function cobble(g, n) {   // sepia cobblestone / packed earth
    g.fillStyle = '#3a3022'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) { const x = rnd() * n, y = rnd() * n, r = 10 + rnd() * 26, l = 30 + rnd() * 25;
      g.fillStyle = `hsl(${32 + rnd() * 10},${18 + rnd() * 12}%,${l * 0.5}%)`; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; wrapEllipse(g, n, x, y, r, r * (0.6 + rnd() * 0.4), rnd() * 3, true, true); }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,230,180'},${rnd() * 0.06})`; g.fillRect(rnd() * n, rnd() * n, 2, 2); }
  }
  function earth(g, n) {   // dark packed soil with a few stones and brass filings
    g.fillStyle = '#2a2219'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 120; i++) { const x = rnd() * n, y = rnd() * n, r = 40 + rnd() * 90; g.fillStyle = `rgba(${rnd() < .5 ? '60,48,32' : '20,16,11'},${0.08 + rnd() * 0.12})`; wrapEllipse(g, n, x, y, r, r * 0.7, rnd() * 3, true); }
    for (let i = 0; i < 28; i++) { const x = rnd() * n, y = rnd() * n, r = 3 + rnd() * 6; g.fillStyle = `hsl(32,10%,${20 + rnd() * 10}%)`; wrapEllipse(g, n, x, y, r, r * 0.7, rnd() * 3, true); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rnd() < .7 ? '0,0,0' : '210,160,80'},${rnd() * 0.08})`; g.fillRect(rnd() * n, rnd() * n, 2, 2); }
  }
  function plates(g, n) {   // riveted iron plates with brass seams
    g.fillStyle = '#2c2a27'; g.fillRect(0, 0, n, n);
    const s = n / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const l = 16 + rnd() * 8; g.fillStyle = `hsl(30,6%,${l}%)`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
      const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gr; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
      g.fillStyle = '#b8862b'; for (const [a, b] of [[10, 10], [s - 10, 10], [10, s - 10], [s - 10, s - 10]]) { g.beginPath(); g.arc(i * s + a, j * s + b, 4, 0, 7); g.fill(); }
    }
    g.strokeStyle = 'rgba(184,134,43,.55)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, n); g.moveTo(0, i * s); g.lineTo(n, i * s); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,60,20,${rnd() * 0.12})`; g.fillRect(rnd() * n, rnd() * n, 3, 3); }   // rust flecks
  }
  function hedge(g, n) {   // verdigris copper leaves
    g.fillStyle = '#1d3a30'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) { const x = rnd() * n, y = rnd() * n, r = 5 + rnd() * 9; g.fillStyle = `hsl(${150 + rnd() * 25},${30 + rnd() * 25}%,${18 + rnd() * 22}%)`; wrapEllipse(g, n, x, y, r, r * 0.5, rnd() * 3, true); }
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(200,140,60,${0.25 + rnd() * 0.3})`; g.beginPath(); g.arc(rnd() * n, rnd() * n, 2 + rnd() * 2, 0, 7); g.fill(); }   // copper buds
  }
  function canal(g, n) {
    g.fillStyle = '#1b3b3a'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(150,220,200,${0.05 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * n, x = rnd() * n; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 6, x + 60, y + 6, x + 90, y); g.stroke(); }
  }
  function soft(g, n) { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }
  // ---------- materials ----------
  let M = {};
  function mats() {
    const S = (o) => new THREE_.MeshStandardMaterial(o);
    M.brass = S({ color: 0xc08a32, metalness: 0.85, roughness: 0.32 });
    M.copper = S({ color: 0xb2603a, metalness: 0.8, roughness: 0.38 });
    M.iron = S({ color: 0x34322f, metalness: 0.7, roughness: 0.55 });
    M.leather = S({ color: 0x4a3122, metalness: 0.1, roughness: 0.85 });
    M.glass = S({ color: 0x222, metalness: 0.2, roughness: 0.1, emissive: 0xffb347, emissiveIntensity: 1.6 });
    M.wall = S({ map: canvasTex(512, plates), color: 0xffffff, metalness: 0.55, roughness: 0.6, side: THREE_.DoubleSide, flatShading: true });
    M.hedge = S({ map: canvasTex(512, hedge), color: 0xffffff, metalness: 0.35, roughness: 0.7, side: THREE_.DoubleSide });
    M.ground = S({ map: canvasTex(512, earth, 1), color: 0xffffff, metalness: 0.05, roughness: 0.95 });
    canalTex = canvasTex(256, canal);
    M.canal = S({ map: canalTex, color: 0xffffff, metalness: 0.45, roughness: 0.18, transparent: true, opacity: 0.93 });
    M.lane = S({ map: canvasTex(512, cobble), color: 0xa89878, metalness: 0.05, roughness: 0.9 });
    M.rim = S({ color: 0xc89a42, metalness: 0.9, roughness: 0.3 });
  }
  // ---------- map geometry ----------
  function geo(pos, uv) { const g = new THREE_.BufferGeometry(); g.setAttribute('position', new THREE_.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE_.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
  function prism(shape, h, uvs) {   // tops of polys at height h + sides from contour segs
    const P = [], U = [];
    for (const q of shape.polys) { const p = q.p; for (let i = 1; i < p.length - 1; i++) for (const v of [p[0], p[i + 1], p[i]]) { P.push(v[0], h, -v[1]); U.push(v[0] / uvs, v[1] / uvs); } }
    for (const s of shape.segs) { const a = s.a, b = s.b, L = Math.hypot(b[0] - a[0], b[1] - a[1]) / uvs, u0 = (a[0] + a[1]) / uvs;
      P.push(a[0], 0, -a[1], b[0], 0, -b[1], b[0], h, -b[1], a[0], 0, -a[1], b[0], h, -b[1], a[0], h, -a[1]);
      U.push(u0, 0, u0 + L, 0, u0 + L, h / uvs, u0, 0, u0 + L, h / uvs, u0, h / uvs); }
    return geo(P, U);
  }
  function bandGeo(pts, half, y, uvs) {
    const P = [], U = [];
    for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * (half + 40), ny = ux * (half + 40);
      const q = [[a[0] + nx - ux * 40, a[1] + ny - uy * 40], [b[0] + nx + ux * 40, b[1] + ny + uy * 40], [b[0] - nx + ux * 40, b[1] - ny + uy * 40], [a[0] - nx - ux * 40, a[1] - ny - uy * 40]];
      for (const i of [0, 1, 2, 0, 2, 3]) { P.push(q[i][0], y, -q[i][1]); U.push(q[i][0] / uvs, q[i][1] / uvs); } }
    return geo(P, U);
  }
  function gearGeometry() {
    const s = new THREE_.Shape(), n = 10, r1 = 46, r2 = 60;
    for (let i = 0; i < n * 2; i++) { const a0 = i / (n * 2) * Math.PI * 2, a1 = (i + 1) / (n * 2) * Math.PI * 2, r = i % 2 ? r1 : r2;
      const p0 = [Math.cos(a0) * r, Math.sin(a0) * r], p1 = [Math.cos(a1) * r, Math.sin(a1) * r]; i ? s.lineTo(...p0) : s.moveTo(...p0); s.lineTo(...p1); }
    const hole = new THREE_.Path(); hole.absarc(0, 0, 16, 0, Math.PI * 2, true); s.holes.push(hole);
    const g = new THREE_.ExtrudeGeometry(s, { depth: 12, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
  }
  function buildMap() {
    const sh = RIFT.shapes();
    const ground = new THREE_.Mesh(new THREE_.PlaneGeometry(17000, 17000), M.ground); M.ground.map.repeat.set(30, 30);
    ground.rotation.x = -Math.PI / 2; ground.position.set(7400, 0, -7400); ground.receiveShadow = true; scene.add(ground);
    for (const L of RIFT.LANES) { const m = new THREE_.Mesh(bandGeo(L, 290, 2, 600), M.lane); m.receiveShadow = true; scene.add(m); }
    const riv = new THREE_.Mesh(bandGeo(RIFT.RIVER, 520, 4, 700), M.canal); riv.receiveShadow = true; scene.add(riv);
    for (const [x, y, r] of RIFT.PITS) { const d = new THREE_.Mesh(new THREE_.CircleGeometry(r, 48), M.canal); d.rotation.x = -Math.PI / 2; d.position.set(x, 4.5, -y); scene.add(d); }
    const walls = new THREE_.Mesh(prism(sh.wall, WH, 260), M.wall); walls.castShadow = walls.receiveShadow = true; scene.add(walls);
    const hedges = new THREE_.Mesh(prism(sh.brush, BRUSH_H, 180), M.hedge); hedges.castShadow = true; hedges.receiveShadow = true; scene.add(hedges);
    // brass rim along the wall tops, pipes down the faces, gears turning on top
    const segs = sh.wall.segs, rimG = new THREE_.BoxGeometry(1, 12, 16), rim = new THREE_.InstancedMesh(rimG, M.rim, segs.length), o = new THREE_.Object3D();
    segs.forEach((s, i) => { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy); o.position.set(s.m[0], WH + 4, -s.m[1]); o.rotation.set(0, Math.atan2(dy, dx), 0); o.scale.set(L + 2, 1, 1); o.updateMatrix(); rim.setMatrixAt(i, o.matrix); });
    scene.add(rim);
    const pipeIdx = segs.map((s, i) => i).filter(i => (i * 2654435761 >>> 0) % 29 === 0);
    const pipe = new THREE_.InstancedMesh(new THREE_.CylinderGeometry(9, 9, WH + 30, 10), M.copper, pipeIdx.length);
    pipeIdx.forEach((si, i) => { const s = segs[si]; o.position.set(s.m[0], WH / 2, -s.m[1]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); pipe.setMatrixAt(i, o.matrix); });
    pipe.castShadow = true; scene.add(pipe);
    const tops = []; for (const q of sh.wall.polys) if (q.p.length === 4 && (q.b[2] - q.b[0]) > 300 && tops.length < 260 && rnd() < 0.5) tops.push([(q.b[0] + q.b[2]) / 2, (q.b[1] + q.b[3]) / 2]);
    gearCount = tops.length; gearMesh = new THREE_.InstancedMesh(gearGeometry(), M.brass, gearCount); gearMesh.userData.pos = tops; scene.add(gearMesh);
    // steam: soft puffs that rise around the camera target
    const N = 260, pg = new THREE_.BufferGeometry(); steamPos = new Float32Array(N * 3); steamVel = new Float32Array(N);
    for (let i = 0; i < N; i++) { steamPos[i * 3] = rnd() * 4000 - 2000; steamPos[i * 3 + 1] = rnd() * 500; steamPos[i * 3 + 2] = rnd() * 4000 - 2000; steamVel[i] = 25 + rnd() * 45; }
    pg.setAttribute('position', new THREE_.BufferAttribute(steamPos, 3));
    steam = new THREE_.Points(pg, new THREE_.PointsMaterial({ size: 140, map: canvasTex(64, soft), transparent: true, opacity: 0.16, depthWrite: false, color: 0xf3e3c7 }));
    scene.add(steam);
  }
  // ---------- models (original designs) ----------
  const geoC = {};
  const cyl = (rt, rb, h, s = 12) => geoC['c' + rt + rb + h + s] || (geoC['c' + rt + rb + h + s] = new THREE_.CylinderGeometry(rt, rb, h, s));
  const sph = (r, s = 16) => geoC['s' + r + s] || (geoC['s' + r + s] = new THREE_.SphereGeometry(r, s, Math.max(8, s * 0.75)));
  const box = (x, y, z) => geoC['b' + x + y + z] || (geoC['b' + x + y + z] = new THREE_.BoxGeometry(x, y, z));
  function part(g, m, x, y, z, rx = 0, ry = 0, rz = 0, sc) { const o = new THREE_.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (sc) o.scale.set(...sc); o.castShadow = true; return o; }
  function glowMat(color, k = 1) { return new THREE_.MeshStandardMaterial({ color: 0x111111, emissive: color, emissiveIntensity: k, metalness: 0.1, roughness: 0.3 }); }
  function makeSwordsman() {   // the player's clockwork swordsman (original)
    const g = new THREE_.Group(), core = glowMat(0xffb347, 2.2);
    g.add(part(cyl(13, 11, 70), M.iron, -18, 35, 0), part(cyl(13, 11, 70), M.iron, 18, 35, 0));          // legs
    g.add(part(cyl(40, 34, 34), M.leather, 0, 82, 0));                                                    // belt / skirt
    g.add(part(cyl(36, 42, 90), M.brass, 0, 140, 0));                                                     // torso
    g.add(part(sph(13), core, 0, 150, 36));                                                               // chest core
    g.add(part(sph(26), M.copper, -46, 178, 0, 0, 0, 0, [1, 0.7, 1]), part(sph(26), M.copper, 46, 178, 0, 0, 0, 0, [1, 0.7, 1]));   // pauldrons
    g.add(part(cyl(10, 10, 70), M.iron, -52, 135, 6, 0.2), part(cyl(10, 10, 70), M.iron, 52, 135, 10, -0.5));                       // arms
    g.add(part(sph(27), M.iron, 0, 212, 0));                                                              // head
    g.add(part(box(34, 6, 6), core, 0, 214, 24));                                                         // eye slit
    g.add(part(cyl(7, 9, 46), M.copper, -20, 205, -26, -0.25), part(cyl(7, 9, 38), M.copper, 20, 200, -26, -0.25));                   // back stacks
    const blade = new THREE_.Group(); blade.position.set(56, 112, 30); blade.rotation.set(1.15, 0, 0);
    blade.add(part(box(7, 170, 3), new THREE_.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.95, roughness: 0.15, emissive: 0x332200, emissiveIntensity: 0.4 }), 0, 95, 0));
    blade.add(part(new THREE_.TorusGeometry(11, 4, 8, 12), M.brass, 0, 8, 0, Math.PI / 2), part(cyl(5, 5, 26), M.leather, 0, -8, 0));
    g.add(blade); g.userData.blade = blade; g.userData.core = core; g.userData.h = 245; return g;
  }
  function makeMech(color) {   // enemy caster: brass walker with an emitter arm
    const g = new THREE_.Group(), em = glowMat(color, 1.4);
    g.add(part(cyl(14, 18, 60), M.iron, -26, 30, 0), part(cyl(14, 18, 60), M.iron, 26, 30, 0));
    g.add(part(cyl(50, 44, 70), M.iron, 0, 95, 0), part(sph(48), M.brass, 0, 140, 0, 0, 0, 0, [1, 0.8, 1]));
    g.add(part(sph(16), em, 0, 150, 40), part(cyl(9, 11, 70), M.copper, -30, 185, -18), part(cyl(9, 11, 54), M.copper, -10, 178, -26));
    const arm = new THREE_.Group(); arm.position.set(52, 130, 0); arm.add(part(cyl(11, 14, 80), M.brass, 0, 0, 30, Math.PI / 2), part(sph(14), em, 0, 0, 72)); g.add(arm);
    g.userData.core = em; g.userData.arm = arm; g.userData.h = 215; return g;
  }
  function makeCamp(kind, color) {   // automaton monsters, one silhouette per camp type
    const g = new THREE_.Group(), em = glowMat(new THREE_.Color(color), 1.8);
    if (kind === 'golem') {   // Blue / Red buff
      g.add(part(cyl(22, 26, 80), M.iron, -40, 40, 0), part(cyl(22, 26, 80), M.iron, 40, 40, 0), part(cyl(78, 66, 120), M.iron, 0, 140, 0), part(sph(30), em, 0, 160, 66));
      g.add(part(sph(40), M.brass, -92, 175, 0), part(sph(40), M.brass, 92, 175, 0), part(cyl(20, 26, 110), M.iron, -98, 110, 10), part(cyl(20, 26, 110), M.iron, 98, 110, 10), part(sph(32), M.iron, 0, 225, 10));
      g.add(part(cyl(12, 14, 80), M.copper, -30, 240, -40), part(cyl(12, 14, 64), M.copper, 30, 232, -40)); g.userData.h = 290;
    } else if (kind === 'boiler') {   // Gromp
      g.add(part(sph(85), M.copper, 0, 85, 0, 0, 0, 0, [1.1, 0.85, 1.1]), part(sph(22), em, -36, 120, 70), part(sph(22), em, 36, 120, 70), part(cyl(16, 20, 80), M.iron, 0, 170, -30));
      for (const s of [-1, 1]) g.add(part(cyl(14, 18, 50), M.iron, s * 60, 25, 40), part(cyl(14, 18, 50), M.iron, s * 60, 25, -40)); g.userData.h = 220;
    } else if (kind === 'hound') {   // Wolves
      g.add(part(box(54, 50, 120), M.iron, 0, 70, 0), part(box(44, 40, 50), M.brass, 0, 92, 68), part(box(8, 8, 8), em, -12, 98, 94), part(box(8, 8, 8), em, 12, 98, 94));
      for (const [x, z] of [[-20, 40], [20, 40], [-20, -40], [20, -40]]) g.add(part(cyl(7, 6, 50), M.copper, x, 25, z)); g.add(part(cyl(5, 5, 60), M.copper, 0, 90, -80, 1)); g.userData.h = 140;
    } else if (kind === 'bird') {   // Raptors
      g.add(part(sph(38), M.brass, 0, 75, 0, 0, 0, 0, [0.9, 0.9, 1.2]), part(new THREE_.ConeGeometry(12, 40, 8), M.iron, 0, 80, 52, Math.PI / 2), part(sph(7), em, 0, 92, 34));
      g.add(part(cyl(4, 4, 50), M.iron, -14, 25, 0), part(cyl(4, 4, 50), M.iron, 14, 25, 0), part(box(60, 6, 30), M.copper, 0, 92, -30, 0.3)); g.userData.h = 130;
    } else if (kind === 'roller') {   // Krugs
      g.add(part(cyl(60, 60, 110, 16), M.iron, 0, 62, 0, 0, 0, Math.PI / 2), part(sph(24), em, 0, 62, 50), part(cyl(16, 16, 40), M.brass, -64, 62, 0, 0, 0, Math.PI / 2), part(cyl(16, 16, 40), M.brass, 64, 62, 0, 0, 0, Math.PI / 2)); g.userData.h = 150;
    } else if (kind === 'drone') {   // minion / Q target
      g.add(part(sph(30), M.brass, 0, 60, 0), part(sph(9), em, 0, 64, 26), part(cyl(4, 4, 40), M.iron, -14, 20, 0), part(cyl(4, 4, 40), M.iron, 14, 20, 0), part(cyl(5, 5, 26), M.copper, 0, 96, -8)); g.userData.h = 110;
    } else {   // dummy / post
      g.add(part(cyl(14, 18, 150), M.leather, 0, 75, 0), part(cyl(46, 46, 10, 20), M.brass, 0, 130, 14, Math.PI / 2), part(sph(12), em, 0, 130, 22)); g.userData.h = 170;
    }
    g.userData.core = em; return g;
  }
  function makeModel(kind, tint) {
    if (kind === 'yi') return makeSwordsman();
    if (kind === 'mech') return makeMech(new THREE_.Color(tint || '#ff8844'));
    return makeCamp(kind, tint || '#7bd389');
  }
  // ---------- units ----------
  const units = new Map();
  R3.sync = function (list) {
    const seen = new Set();
    for (const u of list) {
      seen.add(u.id); let e = units.get(u.id);
      if (!e || e.kind !== u.kind || e.tint !== u.tint) { if (e) scene.remove(e.g); const g = makeModel(u.kind, u.tint); scene.add(g); e = { g, kind: u.kind, tint: u.tint, px: u.x, py: u.y, face: 0, walk: 0 }; units.set(u.id, e); }
      const g = e.g, dx = u.x - e.px, dy = u.y - e.py, mv = Math.hypot(dx, dy);
      if (u.face) { const fx = u.face[0] - u.x, fy = u.face[1] - u.y; if (Math.hypot(fx, fy) > 5) e.face = Math.atan2(fx, -fy); }
      else if (mv > 0.5) e.face = Math.atan2(dx, -dy);
      e.walk += mv * 0.035; e.px = u.x; e.py = u.y;
      g.visible = (u.alpha ?? 1) > 0.3; g.position.set(u.x, (u.lift || 0) + (mv > 0.5 ? Math.abs(Math.sin(e.walk)) * 6 : 0), -u.y);
      const cur = g.rotation.y; let d = e.face - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; g.rotation.y = cur + d * 0.35;
      const sc = u.scale || 1; g.scale.set(sc, sc, sc);
      if (g.userData.core) g.userData.core.emissiveIntensity = 0.9 + (u.glow || 0) * 2.5;
      if (g.userData.blade) g.userData.blade.rotation.x = 1.15 - (u.swing || 0) * 1.6;
      if (g.userData.arm) g.userData.arm.rotation.x = -(u.glow || 0) * 0.6;
      e.lastH = (g.userData.h || 200) * sc;
    }
    for (const [id, e] of units) if (!seen.has(id)) { scene.remove(e.g); units.delete(id); }
  };
  R3.height = id => (units.get(id) || {}).lastH || 200;
  // ---------- effects ----------
  const pools = {};
  function pool(kind, make) { const p = pools[kind] || (pools[kind] = { list: [], used: 0, make }); if (p.used >= p.list.length) { const m = make(); scene.add(m); p.list.push(m); } const m = p.list[p.used++]; m.visible = true; return m; }
  const addMat = (c, o) => new THREE_.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE_.AdditiveBlending, side: THREE_.DoubleSide });
  R3.fx = function (list) {
    for (const k in pools) pools[k].used = 0;
    for (const f of list) {
      const col = new THREE_.Color(f.color || '#ffcc66');
      if (f.kind === 'orb') {   // missile: glowing core + trail, flying above the ground
        const m = pool('orb', () => { const g = new THREE_.Group(); g.add(new THREE_.Mesh(sph(1, 14), addMat(0xffffff, 0.75)), new THREE_.Mesh(sph(1.5, 14), addMat(0xffffff, 0.18)));
          const tr = new THREE_.Mesh(cyl(0.35, 1, 1, 10), addMat(0xffffff, 0.35)); tr.rotation.x = Math.PI / 2; g.add(tr); g.userData.tr = tr; return g; });
        const r = f.r || 40; m.position.set(f.x, f.h ?? 80, -f.y); m.children[0].scale.setScalar(r * 0.7); m.children[1].scale.setScalar(r * 0.7);
        m.children.forEach(c => c.material.color.copy(col)); m.rotation.set(0, Math.atan2(f.dx || 0, -(f.dy || 1)) + Math.PI, 0);
        m.userData.tr.scale.set(r * 0.8, f.trail || 260, r * 0.8); m.userData.tr.position.set(0, 0, (f.trail || 260) / 2);
      } else if (f.kind === 'ring' || f.kind === 'disc') {
        const m = pool(f.kind, () => { const mm = new THREE_.Mesh(f.kind === 'ring' ? new THREE_.RingGeometry(0.94, 1, 64) : new THREE_.CircleGeometry(1, 64), addMat(0xffffff, 0.3)); mm.rotation.x = -Math.PI / 2; return mm; });
        m.scale.setScalar(f.r); m.position.set(f.x, (f.h || 0) + 7, -f.y); m.material.color.copy(col); m.material.opacity = f.alpha ?? 0.3;
      } else if (f.kind === 'rect' || f.kind === 'beam') {   // ground strip (indicator) or tall light beam
        const m = pool(f.kind, () => { const mm = new THREE_.Mesh(f.kind === 'rect' ? new THREE_.PlaneGeometry(1, 1) : box(1, 1, 1), addMat(0xffffff, 0.3)); if (f.kind === 'rect') mm.geometry = new THREE_.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); return mm; });
        const L = f.len, w = f.w, cx = f.x + f.dx * L / 2, cy = f.y + f.dy * L / 2;
        m.position.set(cx, f.kind === 'beam' ? 70 : 8, -cy); m.rotation.set(0, Math.atan2(f.dx, -f.dy), 0);
        m.scale.set(w, f.kind === 'beam' ? 120 : 1, L); m.material.color.copy(col); m.material.opacity = f.alpha ?? 0.3;
      }
    }
    for (const k in pools) { const p = pools[k]; for (let i = p.used; i < p.list.length; i++) p.list[i].visible = false; }
  };
  // ---------- camera ----------
  R3.view = function (v) { Object.assign(view, v); };
  function placeCamera() {
    const { tx, ty, W, H } = view;
    if (renderer.domElement.width !== W || renderer.domElement.height !== H) renderer.setSize(W, H, false);
    if (view.tilt) {
      const th = view.pitch * Math.PI / 180, F = (H / 2) / Math.tan(view.fov * Math.PI / 360), D = F / view.s0;
      cam = camP; cam.fov = view.fov; cam.aspect = W / H; cam.near = Math.max(10, D * 0.1); cam.far = D + 14000;
      cam.position.set(tx, D * Math.sin(th), -ty + D * Math.cos(th)); cam.up.set(0, 1, 0); cam.lookAt(tx, 0, -ty); cam.updateProjectionMatrix();
    } else {
      const k = view.s0; cam = camO; cam.left = -W / 2 / k; cam.right = W / 2 / k; cam.top = H / 2 / k; cam.bottom = -H / 2 / k; cam.near = 10; cam.far = 8000;
      cam.position.set(tx, 4000, -ty); cam.up.set(0, 0, -1); cam.lookAt(tx, 0, -ty); cam.updateProjectionMatrix();
    }
    sun.position.set(tx - 1600, 2600, -ty + 900); sun.target.position.set(tx, 0, -ty); sun.target.updateMatrixWorld();
    gas.position.set(tx, 380, -ty + 120);
  }
  R3.project = function (x, y, h = 0) { const v = new THREE_.Vector3(x, h, -y).project(cam || camP); return [(v.x + 1) / 2 * view.W, (1 - v.y) / 2 * view.H]; };
  // ---------- frame ----------
  R3.render = function (t) {
    if (!R3.ok) return;
    placeCamera();
    canalTex.offset.set(t * 0.03, t * 0.01);
    if (gearMesh) { const o = new THREE_.Object3D(); gearMesh.userData.pos.forEach((p, i) => { o.position.set(p[0], WH + 8, -p[1]); o.rotation.set(0, t * (i % 2 ? 0.6 : -0.6), 0); o.updateMatrix(); gearMesh.setMatrixAt(i, o.matrix); }); gearMesh.instanceMatrix.needsUpdate = true; }
    if (steam) { const N = steamVel.length; for (let i = 0; i < N; i++) { steamPos[i * 3 + 1] += steamVel[i] * 0.016; if (steamPos[i * 3 + 1] > 600) steamPos[i * 3 + 1] = 0; }
      steam.position.set(view.tx, 0, -view.ty); steam.geometry.attributes.position.needsUpdate = true; }
    renderer.render(scene, cam);
  };
  R3.init = function (opts = {}) {
    if (R3.ok) return true;
    THREE_ = window.THREE; if (!THREE_ || !window.RIFT) return false;
    try {
      const c = document.createElement('canvas'); c.id = 'rift3d'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;display:block';
      renderer = new THREE_.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE_.PCFSoftShadowMap;
    renderer.outputEncoding = THREE_.sRGBEncoding; renderer.toneMapping = THREE_.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    document.body.insertBefore(renderer.domElement, document.body.firstChild);
    scene = new THREE_.Scene(); scene.background = new THREE_.Color(0x1a140d); scene.fog = new THREE_.Fog(0x2a2016, 3200, 9000);
    camP = new THREE_.PerspectiveCamera(40, 1, 10, 20000); camO = new THREE_.OrthographicCamera(-1, 1, 1, -1, 1, 8000); cam = camP;
    scene.add(new THREE_.HemisphereLight(0xffe2b0, 0x2a1d10, 0.55));
    sun = new THREE_.DirectionalLight(0xffc27a, 1.45); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -2200; sc.right = 2200; sc.top = 2200; sc.bottom = -2200; sc.near = 100; sc.far = 7000; sun.shadow.bias = -0.0006;
    scene.add(sun, sun.target);
    gas = new THREE_.PointLight(0xffa040, 1.1, 1300, 1.6); scene.add(gas);
    mats(); buildMap();
    R3.ok = true; return true;
  };
  window.RIFT3D = R3;
})();
