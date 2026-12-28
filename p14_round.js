  /* =====================================================================
     RONDA F: sonidos (guitarra / fanfarria / motor), moto que cae al suelo,
     animaciones de inactividad (personaje + mascotas) y vida extra en las mascotas
     ===================================================================== */
  const IDL = { gt: 0, hb: 0, rt: 0 };
  var SNDM = { on: false };
  const ac = () => { try { jctx = jctx || new (window.AudioContext || window.webkitAudioContext)(); if (jctx.state === 'suspended' && !SNDM.on) jctx.resume(); return jctx; } catch (e) { return null; } };
  /* --- cuerda pulsada (Karplus-Strong) --- */
  const KSB = {};
  function ksBuf(c, f, dur) {
    const key = Math.round(f * 100) + '|' + dur; if (KSB[key]) return KSB[key];
    const sr = c.sampleRate, n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0), N = Math.max(2, Math.round(sr / f)), line = new Float32Array(N);
    for (let i = 0; i < N; i++) line[i] = Math.random() * 2 - 1;
    for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) line[i] = (line[i] + line[(i + 1) % N]) * .5;
    let idx = 0, mx = 0; for (let i = 0; i < n; i++) { const a = line[idx], b = line[(idx + 1) % N], v = (a + b) * .5 * .9965; line[idx] = v; d[i] = a; idx = (idx + 1) % N; const m = Math.abs(a); if (m > mx) mx = m; }
    const fi = Math.floor(sr * .08), nm = mx > 0 ? .9 / mx : 1; for (let i = 0; i < n; i++) { let g = nm; if (i > n - fi) g *= (n - i) / fi; d[i] *= g; }
    return (KSB[key] = buf);
  }
  function pluck(c, f, when, vol, dur) { const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); s.buffer = ksBuf(c, f, dur || 2.4); lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.value = vol; s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(when); }
  function guitarStrum() {
    const c = ac(); if (!c) return; const n = c.currentTime + .03;
    [98, 146.83, 196, 246.94, 293.66, 369.99].forEach((f, i) => pluck(c, f, n + i * .075, .17 - i * .012, 2.6));
    setTimeout(() => { const c2 = ac(); if (!c2) return; const m = c2.currentTime + .02; [392, 493.88, 587.33].forEach((f, i) => pluck(c2, f, m + i * .12, .09, 2)); }, 900);
  }
  function suitFanfare() {
    const c = ac(); if (!c) return; const n = c.currentTime + .03;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => pluck(c, f, n + i * .09, .16, 1.8)); pluck(c, 130.81, n, .2, 2.2); pluck(c, 196, n + .05, .16, 2.2);
  }
  /* --- motor: monocilíndrico de 4 tiempos (estilo FZ). Se sintetiza muestra a muestra: un pulso de escape por cada
         explosión (rpm/120 por segundo), con resonancia grave, chasquido y ruido de admisión; sube y baja como un acelerón --- */
  const ENG = {}; let BSKIN = 'fz';
  /* perfil de motor por moto: fz = monocilíndrico agudo; bobber = bicilíndrico en V grave e irregular ("papa-papa"); ninja = bicilíndrico paralelo que sube de vueltas */
  const EP = {
    /* fz: monocilíndrico liviano y agudo; ninja: bicilíndrico paralelo potente que sube y "grita"; bobber: V-twin grave e irregular con rugido y petardeos */
    fz: { mx: 7600, mx1: 6900, per: 120, un: 0, lo0: 105, lok: 95, hi0: 230, hik: 36, dec: 4.1, pipe: 330, fb: .34, lpf: 4600, sub: 0, pop: 0, noise: .05, vol: .85 },
    ninja: { mx: 10400, mx1: 9300, per: 60, un: .1, lo0: 120, lok: 70, hi0: 300, hik: 24, dec: 4.6, pipe: 210, fb: .5, lpf: 5800, sub: .15, pop: 2.2, noise: .07, vol: 1 },
    bobber: { mx: 3900, mx1: 3600, per: 60, un: .34, lo0: 46, lok: 190, hi0: 105, hik: 110, dec: 2.6, pipe: 96, fb: .62, lpf: 2500, sub: .55, pop: 4, noise: .1, vol: 1.05 }
  };
  function engineBuf(c, kind) {
    const ek = kind + BSKIN; if (ENG[ek]) return ENG[ek]; const E = EP[BSKIN] || EP.fz;
    const sr = c.sampleRate, dur = kind ? 1.25 : 1.05, n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0), raw = new Float32Array(n);
    const up = kind ? .22 : .17, mxr = kind ? E.mx1 : E.mx;
    const rpmAt = tt => { if (tt < up) { const u = tt / up; return 1500 + mxr * (u * u * (3 - 2 * u)); } return 1650 + (mxr - 150) * Math.exp(-(tt - up) * (kind ? E.dec * .78 : E.dec)); };
    let ph = 0, pc = 0, pulses = [], pops = [], lp = 0, seed = kind ? 77 : 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < n; i++) {
      const tt = i / sr, rpm = rpmAt(tt); ph += rpm / E.per / sr;
      if (ph >= 1) { pc++; ph -= 1 + (rnd() - .5) * .08 + (E.un ? (pc % 2 ? E.un : -E.un) : 0); pulses.push({ i0: i, a: (pc % 2 && E.un ? 1.05 : .8) + rnd() * .35 }); if (pulses.length > 9) pulses.shift(); }
      if (E.pop && tt > up + .12 && tt < dur - .12 && rnd() < E.pop * (rpm / 9000) / sr * 14) { pops.push({ i0: i, a: .5 + rnd() * .6 }); if (pops.length > 4) pops.shift(); }
      let v = 0; const lo = E.lo0 + rpm / E.lok, hi = E.hi0 + rpm / E.hik;
      for (let q = 0; q < pulses.length; q++) { const p = pulses[q], a = (i - p.i0) / sr; if (a > .16) continue; const e = Math.exp(-a * (58 + rpm / 70)); v += p.a * e * (Math.sin(6.2832 * lo * a) * .62 + (E.sub ? Math.sin(6.2832 * lo * .5 * a) * E.sub : 0) + Math.sin(6.2832 * hi * a + 1.1) * .3 + Math.sin(6.2832 * (hi * 2.6) * a) * .12 * Math.exp(-a * 70) + (rnd() * 2 - 1) * .3 * Math.exp(-a * 210)); }
      for (let q = 0; q < pops.length; q++) { const p = pops[q], a = (i - p.i0) / sr; if (a > .06) continue; v += p.a * Math.exp(-a * 190) * (rnd() * 2 - 1) * .85; }
      lp += ((rnd() * 2 - 1) - lp) * .12; v += lp * E.noise * (rpm / 8000);
      raw[i] = v;
    }
    /* resonancia del tubo de escape (peine con realimentación) + filtro pasa bajos propio de cada moto */
    const D = Math.max(2, Math.round(sr / E.pipe)), al = 1 - Math.exp(-6.2832 * E.lpf / sr); let y1 = 0, pk = 1e-6;
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = raw[i] + (i >= D ? E.fb * out[i - D] : 0); out[i] = x; }
    { let xp = 0, yp = 0; for (let i = 0; i < n; i++) { const x = out[i]; yp = x - xp + .996 * yp; xp = x; out[i] = yp; } } /* quita el nivel continuo que deja el peine */
    for (let i = 0; i < n; i++) { const tt = i / sr, rpm = rpmAt(tt), g = .5 + .5 * Math.min(1, (rpm - 1500) / 6000); y1 += (Math.tanh(out[i] * 1.2 * g) - y1) * al; out[i] = y1; if (Math.abs(y1) > pk) pk = Math.abs(y1); }
    let ms = 0; for (let i = 0; i < n; i++) ms += out[i] * out[i]; const sc = .17 / Math.sqrt(ms / n + 1e-9); /* mismo volumen medio en las tres motos: cambia el carácter, no cuánto suena */
    for (let i = 0; i < n; i++) { const fa = i / sr < .008 ? i / sr / .008 : 1, fo = n - i < sr * .08 ? (n - i) / (sr * .08) : 1; d[i] = .72 * Math.tanh(out[i] * sc / .72) * fa * fo; }
    return (ENG[ek] = buf);
  }
  /* si existe la carpeta audios/ (fz.mp3, kawasaki.mp3, bobber.mp3), se usa ese sonido en lugar del sintetizado */
  const AUF = {}; const AUN = { fz: 'fz', ninja: 'kawasaki', bobber: 'bobber' };
  function audioFile(sk) {
    if (AUF[sk] !== undefined) return AUF[sk]; AUF[sk] = null; const c = ac(); if (!c || typeof fetch !== 'function') return null;
    (async () => { for (const ext of ['mp3', 'ogg', 'wav', 'm4a']) { try { const r = await fetch('audio/motos/' + AUN[sk] + '.' + ext, { cache: 'force-cache' }); if (!r.ok) continue; const ct = r.headers.get('content-type') || ''; if (/html|json/.test(ct)) continue; AUF[sk] = await c.decodeAudioData(await r.arrayBuffer()); return; } catch (e) {} } })();
    return null;
  }
  let engSrc = null;
  function engineRev(kind) { sndRrum(); } /* un "rrum" por acelerón; el archivo viene de audios/motos/<moto>_rrum.mp3 */

  /* --- la moto cae al suelo si te bajas en el aire --- */
  function bikeFall(dt) {
    if (player.riding || bike.world !== W) { bike.vy = 0; return; }
    bike.vy = bike.vy || 0;
    const s = support(bike.x, bike.z, bike.y, .5);
    if (s.y > NEG / 2 && s.y >= bike.y - .08) { if (bike.y !== s.y) { bike.y = s.y; placeBike(); } bike.vy = 0; return; }
    bike.vy -= 30 * dt; const y0 = bike.y; bike.y += bike.vy * dt; const l = landing(bike.x, bike.z, y0, bike.y);
    if (l.y > NEG / 2) { bike.y = l.y; if (bike.vy < -9) burst(V(bike.x, bike.y + .3, bike.z), 8, 3); bike.vy = 0; }
    else if (bike.y < W.fallY + 3) { /* la moto cayó al vacío: vuelve al último punto seguro (nunca queda flotando en el aire) */
      const sf = player.safe || { x: W.spawn[0], z: W.spawn[2], y: W.ground(W.spawn[0], W.spawn[2]) }; bike.vy = 0; let ok = false;
      for (const [dx, dz] of [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7], [0, 0]]) { const cx = sf.x + dx, cz = sf.z + dz, s2 = support(cx, cz, sf.y + .6, 1); if (s2.y > NEG / 2 && Math.abs(s2.y - sf.y) < 1.2) { bike.x = cx; bike.z = cz; bike.y = s2.y; ok = true; break; } }
      if (!ok) { bike.x = sf.x; bike.z = sf.z; bike.y = sf.y; }
      burst(V(bike.x, bike.y + .6, bike.z), 8, 3); }
    placeBike();
  }

  /* --- zzz de la gata dormida en la moto --- */
  const zTex = ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#050508'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(96, 700); x.strokeText('z', w / 2, h / 2 + 4); x.fillText('z', w / 2, h / 2 + 4); });
  const zSpr = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, depthTest: false })); s.visible = false; s.renderOrder = 20; scene.add(s); return s; });

  /* --- idle: personaje --- */
  const HI = { w: 0, mode: '', rt: 0, c1: -1, ex: [] };
  const bookG = new T.Group(); bookG.visible = false; hero.add(bookG);
  { const cv = '#2a6df4';
    [-1, 1].forEach(s => { const half = new T.Group(); half.position.set(0, 0, 0); half.rotation.z = s * .16; bookG.add(half); box(.3, .035, .44, cv, half, s * .155, -.045, 0); box(.28, .05, .41, '#fff6dc', half, s * .15, 0, 0); box(.26, .004, .39, '#e6dcc0', half, s * .13, .027, 0).castShadow = false; });
    const fp = new T.Group(); fp.position.set(0, .034, 0); bookG.add(fp); HI.flip = fp; const fpg = box(.27, .008, .4, '#fffdf2', fp, .135, 0, 0); fpg.castShadow = false; }
  const cushion = cyl(.58, .6, .1, '#e8283c', hero, 0, .05, -.05, 20); cushion.visible = false; cyl(.5, .5, .02, '#ffd9a0', cushion, 0, .06, 0, 20);
  const cupG = new T.Group(); cupG.visible = false; armR.add(cupG); cupG.position.set(0, -.58, .02);
  { cyl(.085, .068, .17, '#fffaf0', cupG, 0, .09, 0, 14); cyl(.075, .075, .01, '#5a3320', cupG, 0, .172, 0, 14); const hd = mesh(new T.TorusGeometry(.05, .014, 6, 10, Math.PI), M('#fffaf0'), cupG, .1, .1, 0); hd.rotation.z = -Math.PI / 2; cyl(.11, .11, .015, '#fffaf0', cupG, 0, .005, 0, 14);
    HI.steam = [0, 1, 2].map(i => { const s = new T.Mesh(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); cupG.add(s); return s; }); }
  const smoke = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(.16, 8, 6), new T.MeshBasicMaterial({ color: '#c9ced8', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); smoke.push({ m, life: 0 }); }
  function puff(x, y, z, vx, vz) { const s = smoke.find(q => q.life <= 0); if (!s) return; s.life = 1; s.m.visible = true; s.m.position.set(x, y, z); s.vx = vx; s.vz = vz; }
  const easeP = u => u * u * (3 - 2 * u), bl = (o, k, v, w) => { o[k] += (v - o[k]) * w; };

  const _gv = new T.Vector3();
  function ridingHands() {
    const B = bike; hero.updateMatrixWorld(true); B.g.updateMatrixWorld(true);
    [armL, armR].forEach((a, i) => {
      const sd = i ? 1 : -1; { const HP = HANDP[BSKIN] || HANDP.fz; _gv.set(sd * HP[0], HP[1], HP[2]); } B.steer.localToWorld(_gv); body.worldToLocal(_gv);
      const dx = _gv.x - sd * .45, dy = _gv.y - 1.08, dz = _gv.z, L = Math.hypot(dx, dy, dz) || 1;
      a.rotation.set(Math.atan2(-dz, -dy), 0, Math.asin(clamp(dx / L, -1, 1))); a.scale.y = clamp(L / .55, .7, 1.8);
    });
  }
  function idlePose(dt, t) {
    armL.rotation.z = armR.rotation.z = 0; if (!player.riding) legL.rotation.z = legR.rotation.z = 0;
    if (player.riding) ridingHands();
    if (CRN.act && (CRN.mode === 'climb' || CRN.mode === 'tclimb')) { const ph = CRN.cl * 2.6, sw = Math.sin(ph); armL.rotation.x = -2.55 + sw * .55; armR.rotation.x = -2.55 - sw * .55; legL.rotation.x = -.35 - sw * .55; legR.rotation.x = -.35 + sw * .55; body.position.y = Math.abs(Math.sin(ph)) * .03; HI.mode = ''; HI.w = 0; bookG.visible = false; cupG.visible = false; return; }
    let want = '';
    if (!player.warp && !modalOpen && !player.sliding && !paused) {
      if (player.riding) { if (IDL.hb > 15 && !JET.on && !player.air) want = 'rev'; }
      else if (IDL.gt > 15 && !player.air && !JET.on) { const gy = W.ground(player.x, player.z); const onP = player.on || (gy > NEG / 2 && player.y - gy > .6), cid = CHARS[charIdx].id; want = onP ? (cid === 'casstiko' ? 'tetris' : 'coffee') : (IDMAP[cid] || 'read'); }
    }
    if (HI.mode !== want && HI.w < .02) { HI.mode = want; HI.rt = 0; HI.c1 = -1; idmReset(); }
    HI.w = clamp(HI.w + (HI.mode === want && want ? dt / .8 : -dt / .5), 0, 1);
    bookG.visible = HI.mode === 'read' && HI.w > .02; cushion.visible = false; cupG.visible = HI.mode === 'coffee' && HI.w > .02; idmHide();
    if (!HI.mode || HI.w <= .001) return;
    const e = easeP(HI.w); HI.rt += dt;
    if (IDM[HI.mode]) { IDM[HI.mode](e, dt, t); } else if (HI.mode === 'read') {
      const a = -Math.PI / 2 * e; body.rotation.x = a; body.position.set(0, .44 * (1 - Math.cos(a)) + .02 * e, -.44 * Math.sin(a));
      bl(legL.rotation, 'x', -.1 + Math.sin(t * 1.4) * .02, e); bl(legR.rotation, 'x', .04, e); bl(legL.rotation, 'z', .3 + Math.sin(t * 1.7) * .03, e); bl(legR.rotation, 'z', -.2, e);
      bl(armL.rotation, 'x', -1.78, e); bl(armR.rotation, 'x', -1.78, e); bl(armL.rotation, 'z', .1, e); bl(armR.rotation, 'z', -.1, e);
      bookG.position.set(0, 1.04, -.72); bookG.rotation.set(.38, 0, Math.PI); bookG.scale.setScalar(e);
      const ft = HI.rt % 4.2, fu = clamp((ft - 3.4) / .55, 0, 1); HI.flip.visible = ft > 3.4 && ft < 3.95; HI.flip.rotation.z = fu * (Math.PI - .3) - .15 * 0;
      body.position.y += Math.sin(t * 1.3) * .006 * e;
    } else if (HI.mode === 'coffee') {
      body.position.y += -.3 * e; bl(legL.rotation, 'x', -1.36, e); bl(legR.rotation, 'x', -1.3, e); bl(legL.rotation, 'z', -.7, e); bl(legR.rotation, 'z', .7, e); legL.scale.y = legR.scale.y = 1 + .22 * e;
      const ct = HI.rt % 6.5, s = Math.sin(clamp((ct - 3.6) / 1.9, 0, 1) * Math.PI), se = easeP(clamp(s * 1.4, 0, 1));
      bl(armL.rotation, 'x', -.82, e); bl(armL.rotation, 'z', .12, e); bl(armR.rotation, 'x', -1.42 - .74 * se, e); bl(armR.rotation, 'z', -.55 * se, e);
      body.rotation.x += .06 * se * e; body.rotation.x += Math.sin(t * 1.1) * .012 * e;
      cupG.quaternion.copy(armR.quaternion).invert();
      HI.steam.forEach((m, i) => { const u = (t * .45 + i / 3) % 1; m.position.set(Math.sin(t * 2 + i * 2) * .025, .24 + u * .3, 0); m.scale.setScalar(.5 + u); m.material.opacity = .5 * Math.sin(u * Math.PI); });
    } else if (HI.mode === 'rev') {
      const B = bike, cyc = HI.rt % 3.8; let env = 0, which = -1;
      if (cyc < .9) { which = 0; env = (u => u < .33 ? u / .33 : Math.max(0, 1 - (u - .33) / .67))(cyc / .9); } else if (cyc > 1.1 && cyc < 2.0) { which = 1; env = (u => u < .33 ? u / .33 : Math.max(0, 1 - (u - .33) / .67))((cyc - 1.1) / .9); }
      if (which >= 0 && HI.c1 !== Math.floor(HI.rt / 3.8) * 2 + which) { HI.c1 = Math.floor(HI.rt / 3.8) * 2 + which; engineRev(which); }
      const rv = env * e;
      B.rw.rotation.x += (3 + rv * 30) * dt * e; B.fw.rotation.x += 0; B.g.position.y += (Math.sin(t * 61) * .012 + Math.sin(t * 43) * .008) * (.25 + rv); B.L.rotation.z += Math.sin(t * 37) * .012 * rv;
      body.rotation.x += (.09 * rv + Math.sin(t * 5) * .01) * e; armR.rotation.x -= .2 * rv; armL.rotation.x -= .2 * rv; armR.rotation.z += .05 * rv; armL.rotation.z -= .05 * rv;
      if (rv > .25 && Math.random() < dt * 22 * rv) { const yw = bike.yaw, bx = bike.x - Math.sin(yw) * 1.45, bz = bike.z - Math.cos(yw) * 1.45; puff(bx + (Math.random() - .5) * .2, bike.y + .5, bz + (Math.random() - .5) * .2, -Math.sin(yw) * 1.5 + (Math.random() - .5) * .8, -Math.cos(yw) * 1.5 + (Math.random() - .5) * .8); }
      if (HI.rt < 1.2 && which < 0 && !HI.said) { HI.said = 1; toastL('rrum rrum…', 1800); }
    }
    if (HI.mode !== 'rev') HI.said = 0;
  }

  /* --- idle y vida: mascotas --- */
  const eyeSet = new Map();
  function petInit(k, isCat) {
    k._o = 1; k.g.rotation.order = 'YXZ'; k.ears.forEach(e => { e.userData.b = { x: e.rotation.x, z: e.rotation.z }; });
    if (isCat) { const eyes = k.head.children.filter(ch => ch.geometry && ch.geometry.parameters && (ch.geometry.parameters.radius === .04 || ch.geometry.parameters.radius === .018) && ch.position.z > .15);
      const lids = new T.Group(); lids.visible = false; k.head.add(lids); [-1, 1].forEach(s => { const b = box(.085, .014, .01, '#0c0c12', lids, s * .075, .04, .2); b.rotation.z = s * -.18; b.castShadow = false; }); k.eyes = eyes; k.lids = lids;
      k.mouth = mesh(new T.SphereGeometry(.05, 10, 8), '#7a1c2e', k.head, 0, -.1, .175); k.mouth.visible = false; k.mouth.castShadow = false;
      k.tongue = box(.045, .012, .06, '#ff7a98', k.head, 0, -.115, .2); k.tongue.visible = false; k.tongue.castShadow = false; }
  }
  function petOver(p, i, dt, t) {
    const k = p.mk; if (!k.g.visible || !(p.mode === 'follow' || p.mode === 'ride')) { p.iw = 0; if (p.id === 'gato') zSpr.forEach(s => { s.visible = false; }); if (k._o) { k.g.rotation.x = 0; k.g.rotation.z = 0; if (k.lids) { k.lids.visible = false; k.eyes.forEach(m => { m.visible = true; }); } } return; }
    const isCat = p.id === 'gato'; if (!k._o) petInit(k, isCat);
    const ride = p.mode === 'ride', sp = Math.hypot(p.vx || 0, p.vz || 0), s2 = (a, k2) => a;
    /* ---- vida base ---- */
    k.bd.scale.set(1, 1 + Math.sin(t * 2.3 + i * 2) * .014, 1); k.bd.position.x = 0;
    k.ears.forEach((ea, n) => { const tw = Math.max(0, Math.sin(t * 1.3 + i * 4.1 + n * 2.2) - .9) * 5; ea.rotation.z = ea.userData.b.z + (isCat ? (n ? 1 : -1) * tw * .25 : (n ? 1 : -1) * tw * .35); ea.rotation.x = ea.userData.b.x + (isCat ? 0 : tw * .15); });
    k.head.rotation.y = Math.sin(t * .6 + i * 1.7) * .14 * (sp < .6 ? 1 : .3); k.head.rotation.z = 0; if (ride) k.head.rotation.x = 0; k.legs.forEach(l => { l.rotation.z = 0; });
    if (isCat) { k.tail.rotation.x = Math.sin(t * 1.7 + i) * .12; k.tail.rotation.z = Math.sin(t * 2.1 + 1) * .15; k.tail.rotation.y += Math.sin(t * 3.3) * .1; }
    else { k.tail.rotation.x += Math.sin(t * 7 + i) * .12; k.tail.rotation.z = Math.sin(t * 5.5) * .3; k.tail.rotation.y = 0; }
    k.bd.rotation.z = 0; k.bd.position.x = 0; k.bd.rotation.y = 0;
    let bank = 0, pitch = 0;
    if (!ride && !p.fly && sp > .5) { const sw = Math.sin(p.ph * 2.6) * Math.min(1, sp / 3); k.bd.position.y = (isCat ? 1 : .6) * Math.abs(sw) * .06; k.head.rotation.x += Math.sin(p.ph * 5.2) * .05; const ex = sw * .5; k.legs[0].rotation.x += ex; k.legs[3].rotation.x += ex; k.legs[1].rotation.x -= ex; k.legs[2].rotation.x -= ex; if (isCat) k.tail.rotation.x = -.35 + Math.sin(p.ph * 2.6) * .1; }
    else if (!ride && !p.fly) k.bd.position.y = 0;
    if (p.fly) {
      const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), vlat = (p.vx || 0) * cy - (p.vz || 0) * sy, vy = p._py === undefined ? 0 : (p.y - p._py) / Math.max(dt, .001);
      bank = -clamp(vlat * .06, -.45, .45); pitch = -clamp(vy * .07, -.4, .4) + Math.min(.25, sp * .02);
      k.bd.position.y = Math.sin(t * 4.2 + i * 2) * .06; k.legs.forEach((l, n) => { l.rotation.x += Math.sin(t * 6 + n * 1.3) * .2; }); k.tail.rotation.y = Math.sin(t * 4 + i) * .45 + (isCat ? 0 : 0);
      const fl = Math.sin(t * (vy > .8 ? 26 : 17) + i) * .75 + .3; k.wings.L.rotation.z = -fl; k.wings.R.rotation.z = fl;
    }
    p._py = p.y; p._bk = (p._bk || 0) + (bank - (p._bk || 0)) * (1 - Math.exp(-dt * 6)); p._pt = (p._pt || 0) + (pitch - (p._pt || 0)) * (1 - Math.exp(-dt * 6)); k.g.rotation.z = p._bk; k.g.rotation.x = p._pt;
    /* ---- animaciones de inactividad (10 s) ---- */
    let act = 0; if (ride) { if (IDL.hb > 15) act = 3; } else if (IDL.gt > 15 && sp < .8) act = p.fly ? 2 : (p.up < .2 ? 1 : 0);
    p.iw = (p.iw || 0) + ((act ? 1 : 0) - (p.iw || 0)) * (1 - Math.exp(-dt * 5)); if (act) p.ia = act; const w = p.iw; const sleepCat = isCat && p.ia === 3 && w > .4;
    if (k.lids) { k.lids.visible = sleepCat; k.eyes.forEach(m => { m.visible = !sleepCat; }); }
    if (isCat && i === 0) { const zv = p.ia === 3 && w > .25 && ride; zSpr.forEach((s, n) => { s.visible = zv; if (!zv) return; const u = (t * .42 + n / 3) % 1, hp = k.head.getWorldPosition(new T.Vector3()); s.position.set(hp.x + u * .5 + .15, hp.y + .3 + u * .8, hp.z); s.scale.setScalar(.11 + u * .2); s.material.opacity = Math.sin(u * Math.PI) * w; }); }
    if (k.mouth) { k.mouth.visible = false; k.tongue.visible = false; } if (w < .02) p._ps = null;
    p._ax = 0; if (w < .01) return;
    const tI = (p.ia === 3 ? IDL.hb : IDL.gt) - 15, ia = p.ia;
    if (w > .4) { const cc = Math.max(0, tI); p._ax = ia === 1 ? (!isCat && cc % 10 < 4.4 ? 1 : 0) : ia === 3 ? (isCat || cc % 7 < 4.6 ? 1 : 0) : 0; }
    if (ia === 1) {
      /* Mostaza: persigue su cola en círculos y luego se rasca el lomo con el hocico (ciclo de 10 s).
         Shushu: se estira como gato (patas delanteras, lomo, bostezo) y luego se lame una pata (ciclo de 13 s) */
      const c = Math.max(0, tI) % (isCat ? 13 : 10); let Tg, osc = null, spin = 0;
      if (!isCat) {
        if (c < 4.4) { const u = c / 4.4; spin = easeP(u) * TAU * 3; Tg = { bdx: 0, bdz: .2, bdy: 0, hx: .05, hy: .95, hz: 0, tx: 0, ty: -.85, tz: 0, fL: 0, fR: 0, bL: 0, bR: 0, sy: 1 };
          const ph = t * 15; osc = { fL: Math.sin(ph) * .75, fR: -Math.sin(ph) * .75, bL: -Math.sin(ph) * .75, bR: Math.sin(ph) * .75, tz: Math.sin(t * 20) * .3, bdy: Math.abs(Math.sin(ph)) * .05 }; }
        else { Tg = { bdx: -.5, bdz: .16, bdy: -.12, hx: .55, hy: 1.15, hz: .32, tx: .2, ty: 0, tz: 0, fL: .42, fR: .42, bL: -1.35, bR: -1.35, sy: 1 };
          const nb = Math.sin(t * 17); osc = { hx: nb * .16, hz: nb * .05, tz: Math.sin(t * 6) * .25, bdz: Math.sin(t * 8.5) * .03 }; }
      } else {
        if (c < 2.6) Tg = { bdx: .26, bdz: 0, bdy: 0, hx: -.2, hy: 0, hz: 0, tx: -.9, ty: 0, tz: 0, fL: -1.0, fR: -1.0, bL: -.26, bR: -.26, sy: 1, m: 0, ln: 0, lt: 0 };
        else if (c < 5) Tg = { bdx: -.3, bdz: 0, bdy: 0, hx: -.32, hy: 0, hz: 0, tx: -.3, ty: 0, tz: 0, fL: .3, fR: .3, bL: .85, bR: .85, sy: 1, m: 0, ln: 0, lt: 0 };
        else if (c < 7.8) Tg = { bdx: -.18, bdz: 0, bdy: 0, hx: -.6, hy: 0, hz: 0, tx: .2, ty: 0, tz: 0, fL: -.6, fR: -.6, bL: -1.3, bR: -1.3, sy: .86, m: 1, ln: 1, lt: 0 };
        else Tg = { bdx: -.1, bdz: 0, bdy: 0, hx: .78, hy: .15, hz: .25, tx: 0, ty: .3, tz: 0, fL: -2.1, fR: -1.1, bL: -1.2, bR: -1.2, sy: .84, m: 0, ln: 0, lt: 1 };
        osc = c < 7.8 ? null : { fL: Math.sin(t * 10) * .18, hx: Math.sin(t * 10) * .1 };
        if (c >= 5 && c < 7.8) osc = { m: Math.sin(clamp((c - 5.2) / 2.4, 0, 1) * Math.PI) - 1 };
      }
      const S = p._ps || (p._ps = Object.assign({}, Tg)), kk = 1 - Math.exp(-dt * 4.5); for (const q in Tg) { if (S[q] === undefined) S[q] = Tg[q]; S[q] += (Tg[q] - S[q]) * kk; }
      const O = q => S[q] + (osc && osc[q] !== undefined ? osc[q] : 0);
      bl(k.bd.rotation, 'x', O('bdx'), w); bl(k.bd.rotation, 'z', O('bdz'), w); bl(k.bd.position, 'y', O('bdy'), w); bl(k.bd.scale, 'y', S.sy, w);
      bl(k.head.rotation, 'x', O('hx'), w); bl(k.head.rotation, 'y', S.hy, w); bl(k.head.rotation, 'z', O('hz'), w);
      bl(k.tail.rotation, 'x', O('tx'), w); bl(k.tail.rotation, 'y', S.ty, w); bl(k.tail.rotation, 'z', O('tz'), w);
      bl(k.legs[0].rotation, 'x', O('fL'), w); bl(k.legs[1].rotation, 'x', O('fR'), w); bl(k.legs[2].rotation, 'x', O('bL'), w); bl(k.legs[3].rotation, 'x', O('bR'), w);
      if (spin) k.g.rotation.y += spin * w;
      if (isCat) { const mo = clamp(O('m'), 0, 1); k.mouth.visible = mo > .08; k.mouth.scale.set(1, .2 + mo * 1.5, 1); k.mouth.position.y = -.1 - mo * .03; const closed = S.ln > .5 || S.lt > .5; k.lids.visible = closed; k.eyes.forEach(m => { m.visible = !closed; });
        k.tongue.visible = S.lt > .5 && Math.sin(t * 10) > -.2; k.tongue.position.z = .2 + Math.max(0, Math.sin(t * 10)) * .05; }
    } else if (ia === 2) {
      const cyc = Math.max(0, tI) + i * 2.1, n = Math.floor(cyc / 5.2), c = cyc % 5.2, u = clamp(c / 1.3, 0, 1), eu = easeP(u), kind = n % 2;
      if (c < 1.3) {
        if (p.lt !== n && w > .4) { p.lt = n; burst(V(p.x, p.y + .8, p.z), 12, 4); }
        if (isCat) { if (kind === 0) k.g.rotation.z += eu * TAU * w; else k.g.rotation.x -= eu * TAU * w; }
        else { if (kind === 0) k.g.rotation.x -= eu * TAU * w; else k.g.rotation.y += eu * TAU * 1.5 * w; }
        k.legs.forEach(l => bl(l.rotation, 'x', .3 * Math.sin(u * Math.PI), w));
      } else { bl(k.head.rotation, 'z', Math.sin(t * 2.2 + i) * .3, w); bl(k.tail.rotation, 'x', Math.sin(t * 9) * .4, w); k.g.position.y += Math.sin(t * 2.6 + i) * .12 * w; }
    } else if (ia === 3) {
      if (isCat) {
        bl(k.bd.scale, 'y', .86 + Math.sin(t * 1.7) * .05, w); bl(k.bd.scale, 'x', 1.04, w); k.legs.forEach(l => bl(l.rotation, 'x', -1.45, w)); bl(k.head.rotation, 'x', .85 + Math.sin(t * 1.7) * .03, w); bl(k.head.rotation, 'z', .45, w); bl(k.head.rotation, 'y', 0, w); bl(k.tail.rotation, 'y', .1, w); bl(k.tail.rotation, 'x', .05, w); k.ears.forEach(ea => bl(ea.rotation, 'x', ea.userData.b.x + .25, w));
      } else {
        const c = Math.max(0, tI) % 7, dig = c < 4.6 ? Math.min(1, c / .5, (4.6 - c) / .4) : 0, dg = Math.sin(t * 10);
        bl(k.bd.rotation, 'x', -.82 * dig - .62 * (1 - dig), w); bl(k.legsF[0].rotation, 'x', (-1.05 + dg * .5) * dig + .1 * (1 - dig), w); bl(k.legsF[1].rotation, 'x', (-1.05 - dg * .5) * dig + .1 * (1 - dig), w);
        bl(k.legsF[0].rotation, 'z', -.12 * dig, w); bl(k.legsF[1].rotation, 'z', .12 * dig, w); bl(k.head.rotation, 'x', -.3 * dig + Math.sin(t * 5) * .04 * dig, w); bl(k.tail.rotation, 'x', Math.sin(t * 6) * .4, w);
      }
    }
  }

  function updR4(dt, t) {
    try {
      const still = !modalOpen && !player.warp && !player.sliding && !player.ctl && !paused && !(keys.up || keys.down || keys.left || keys.right || Math.abs(jv.x) > .1 || Math.abs(jv.y) > .1);
      IDL.hb = (player.riding && still && Math.abs(bike.speed) < .4 && !player.air && !JET.on) ? IDL.hb + dt : 0;
      if (!player.riding) bikeFall(dt);
      pets.forEach((p, i) => petOver(p, i, dt, t));
      smoke.forEach(s => { if (s.life <= 0) { if (s.m.visible) s.m.visible = false; return; } s.life -= dt * 1.1; s.m.position.x += s.vx * dt; s.m.position.z += s.vz * dt; s.m.position.y += dt * .9; s.m.scale.setScalar(.6 + (1 - s.life) * 1.6); s.m.material.opacity = Math.max(0, s.life) * .45; });
    } catch (e) { if (!updR4.err) { updR4.err = 1; console.error('updR4', e); } }
  }
  const idlePoseSafe = (dt, t) => { try { idlePose(dt, t); } catch (e) { if (!idlePoseSafe.err) { idlePoseSafe.err = 1; console.error('idlePose', e); } } };
