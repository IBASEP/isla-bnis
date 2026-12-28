  /* ================= ronda A: cúpula, tobogán, camino de Mostaza, pernos del parkour, reinicio y fauna ================= */
  /* --- cúpula que cierra la isla hasta ver todos los proyectos --- */
  const dome = (() => { const g = new T.Group(); scene.add(g); const geo = new T.SphereGeometry(ISLG + .9, 40, 16, 0, TAU, 0, Math.PI / 2);
    const fill = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#8fe3ff', transparent: true, opacity: .07, side: T.DoubleSide, depthWrite: false, fog: false }));
    const wire = new T.LineSegments(new T.WireframeGeometry(new T.SphereGeometry(ISLG + .9, 20, 8, 0, TAU, 0, Math.PI / 2)), new T.LineBasicMaterial({ color: '#c8f3ff', transparent: true, opacity: .32, fog: false }));
    g.add(fill, wire); return { g, fill, wire, k: 1 }; })();
  function refreshLock() { const lk = domeLocked(); pkSign.open.visible = !lk; pkSign.shut.visible = lk; if (lk) { dome.k = 1; dome.g.visible = true; } else if (dome.g.visible) dome.fade = true; }
  /* --- pernos: 4 en la isla, 3 en el parkour --- */
  [[4, 4], [5, 16], [6, 25]].forEach(([ci, pi]) => { const c = commits[ci], pd = PK.pads[pi]; c.x = pd.x; c.z = pd.z; c.y = pd.top; c.m.position.set(pd.x, pd.top + 1.4, pd.z); c.rg.position.set(pd.x, pd.top + .12, pd.z); });

  /* --- Mostaza: escondida en una plataforma diminuta bajo la pista; un trampolín la devuelve arriba --- */
  dome.beam = { visible: false, material: { opacity: 0 } }; dome.lbM = { visible: false };
  const RET = { plat: {}, on: true };
  const SPR = (() => { const dx = fp[0] - MOS.x, dz = fp[1] - MOS.z, l = Math.hypot(dx, dz), sx = MOS.x + dx / l * 1.5, sz = MOS.z + dz / l * 1.5, g = new T.Group(); g.position.set(sx, MOS.top, sz); scene.add(g);
    cyl(1.0, 1.1, .22, '#ff3b57', g, 0, .11, 0, 16); const co = mesh(new T.TorusGeometry(.62, .09, 6, 14), '#cfd6e6', g, 0, .42, 0); co.rotation.x = Math.PI / 2; const co2 = mesh(new T.TorusGeometry(.62, .09, 6, 14), '#cfd6e6', g, 0, .7, 0); co2.rotation.x = Math.PI / 2; const top = cyl(.95, .95, .14, '#ffd23f', g, 0, .98, 0, 16);
    return { g, top, x: sx, z: sz, cool: 0, tx: fp[0], tz: fp[1] }; })();
  function showReturn() {}

  /* --- tobogán de Shushu --- */
  const SL = (() => { const sx = SHU.x, sz = SHU.z, sy = SHU.top, ey = .55; let best = null;
    const sm = s => s * s * (3 - 2 * s);
    const phi = PK.pads[0].th + .17, ex = Math.cos(phi) * (ISLC - 5.2), ez = Math.sin(phi) * (ISLC - 5.2), ra = Math.hypot(sx, sz), re = Math.hypot(ex, ez), aa = Math.atan2(sz, sx), ae = Math.atan2(ez, ex), cl = th => ((th % TAU) + TAU) % TAU;
    /* el tobogán rodea la isla (en espiral hacia el parkour) en vez de cruzarla */
    for (const dir of [1, -1]) {
      const sw = dir > 0 ? cl(ae - aa) : -cl(aa - ae), pts = []; let clear = 1e9;
      for (let i = 0; i <= 140; i++) { const s = i / 140, th = aa + sw * s, rr = ra + (re - ra) * sm(Math.min(1, s * 1.15)), p = [Math.cos(th) * rr, sy + (ey - sy) * sm(s), Math.sin(th) * rr]; pts.push(p);
        W1.plats.forEach(pl => { if (pl.hz || pl.rot === undefined && pl.r === undefined) return; if (Math.hypot(pl.x - sx, pl.z - sz) < 9) return; const hd = Math.max(0, Math.hypot(p[0] - pl.x, p[2] - pl.z) - (pl.r + 1.7)), vd = Math.max(0, Math.abs(p[1] - pl.top) - 1.2); clear = Math.min(clear, Math.hypot(hd, vd)); }); }
      const sc = Math.min(clear, 6) - Math.abs(sw) * .5; if (!best || sc > best.sc) best = { sc, pts, E: [ex, ey, ez], phi };
    }
    { const q = best.pts, k0 = q.findIndex(p => Math.hypot(p[0] - sx, p[2] - sz) > SHU.r + 1.9), tx = q[k0][0] - sx, tz = q[k0][2] - sz, tl = Math.hypot(tx, tz) || 1; best.A = [sx + tx / tl * (SHU.r + 1.7), sy, sz + tz / tl * (SHU.r + 1.7)]; best.pts = [best.A.slice()].concat(q.slice(k0)); }
    const pts = best.pts; for (let i = 1; i < pts.length; i++) if (pts[i][1] > pts[i - 1][1]) pts[i][1] = pts[i - 1][1];
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const pos = [], col = [], hw = 1.35, cA = new T.Color('#ff7eb6'), cB = new T.Color('#ffffff'), rA = new T.Color('#ff3b57'), rB = new T.Color('#ffd23f');
    const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const tx = b[0] - a[0], tz = b[2] - a[2], l = Math.hypot(tx, tz) || 1; return [-tz / l, tx / l]; };
    const quad = (a, b, c, d, cc) => { [a, b, c, a, c, d].forEach(p => { pos.push(p[0], p[1], p[2]); col.push(cc.r, cc.g, cc.b); }); };
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], na = nrm(i), nb = nrm(i + 1), L0 = [a[0] + na[0] * hw, a[1], a[2] + na[1] * hw], R0 = [a[0] - na[0] * hw, a[1], a[2] - na[1] * hw], L1 = [b[0] + nb[0] * hw, b[1], b[2] + nb[1] * hw], R1 = [b[0] - nb[0] * hw, b[1], b[2] - nb[1] * hw];
      quad(L0, L1, R1, R0, (i >> 1) % 2 ? cA : cB); const up = v => [v[0], v[1] + .6, v[2]]; quad(L0, L1, up(L1), up(L0), i % 2 ? rA : rB); quad(R0, R1, up(R1), up(R0), i % 2 ? rA : rB); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, side: T.DoubleSide, transparent: true, opacity: 0 }); const mesh3 = new T.Mesh(geo, mat); mesh3.visible = false; mesh3.frustumCulled = false; scene.add(mesh3);
    const pad = new T.Mesh(new T.RingGeometry(.9, 1.5, 28), new T.MeshBasicMaterial({ color: '#ff3b57', transparent: true, opacity: .9, side: T.DoubleSide })); pad.rotation.x = -Math.PI / 2; pad.position.set(best.A[0], best.A[1] + .08, best.A[2]); pad.visible = false; scene.add(pad);
    const lb = pill('Tobogán al parkour', '#ff9ac4'); lb.position.set(best.A[0], best.A[1] + 3.4, best.A[2]); lb.scale.set(4.8, 1.2, 1); lb.visible = false; scene.add(lb);
    return { pts, cum, len: cum[cum.length - 1], A: best.A, E: best.E, mat, mesh3, pad, lb, on: false, op: 0, riding: false, s: 0 }; })();
  function showSlide() { SL.on = true; SL.mesh3.visible = true; SL.pad.visible = true; SL.lb.visible = true; }
  function startSlide() { SL.riding = true; SL.s = 0; player.sliding = true; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; walk = null; burst(V(SL.A[0], SL.A[1] + 1, SL.A[2]), 14, 4); toast('¡Tobogán directo al parkour! Agárrate'); }
  function slidePos(s) { const c = SL.cum; let i = 1; while (i < c.length - 1 && c[i] < s) i++; const k = clamp((s - c[i - 1]) / Math.max(1e-4, c[i] - c[i - 1]), 0, 1), a = SL.pts[i - 1], b = SL.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.atan2(b[0] - a[0], b[2] - a[2])]; }
  function endSlide() { const e = slidePos(SL.len); SL.riding = false; player.sliding = false; player.x = e[0]; player.z = e[2]; player.y = W.ground(e[0], e[2]); player.air = false; player.on = null; player.yaw = e[3]; player.vx = Math.sin(e[3]) * 5; player.vz = Math.cos(e[3]) * 5; player.safe = { x: e[0], z: e[2], y: player.y, yaw: e[3] }; pets.forEach(p => { if (p.found) { p.x = e[0] - Math.sin(e[3]) * 2; p.z = e[2] - Math.cos(e[3]) * 2; p.y = player.y; p.vx = p.vz = 0; p.fly = false; p.up = 0; } }); burst(V(e[0], .6, e[2]), 24, 6); toast('Llegaste al inicio del parkour'); }

  /* --- fauna del día y de la noche (anclada al mundo, no al jugador) --- */
  const fau = { bf: [], dr: [], bd: [], ff: [], ow: [], slots: [] };
  const dsk = R => { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R; return { ox: Math.cos(a) * r, oz: Math.sin(a) * r }; };
  const glowTex = ctex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,200,1)'); g.addColorStop(.35, 'rgba(255,240,120,.6)'); g.addColorStop(1, 'rgba(255,240,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const bm = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true });
  { const WC = ['#ff7eb6', '#ffd23f', '#6fd3ff', '#ff9a4d', '#b39bff', '#ffffff'];
    const mkDr = (w, n, R) => { for (let i = 0; i < n; i++) { const g = new T.Group(); const b0 = new T.Mesh(new T.CylinderGeometry(.05, .035, .95, 6), bm('#17b8a6')); b0.rotation.x = Math.PI / 2; g.add(b0); const ws = []; [[-1, .16], [-1, -.12], [1, .16], [1, -.12]].forEach(([sd, zz]) => { const w = new T.Mesh(new T.PlaneGeometry(.55, .13), bm('#d9f7ff')); w.material.opacity = .65; w.geometry.translate(sd * .3, 0, 0); w.position.z = zz; g.add(w); ws.push(w); }); g.visible = false; scene.add(g); fau.dr.push({ g, ws, ph: rnd() * TAU, ...dsk(R), oy: .8 + rnd() * 2.2, sp: .5 + rnd() * .5, w }); } };
    mkDr(W1, 7, ISLC - 3); mkDr(W2, 12, 105);
    const mkBd = (w, n, sc, by) => { for (let i = 0; i < n; i++) { const g = new T.Group(), c = ['#ffffff', '#ffd23f', '#6fd3ff', '#ff7eb6', '#ffffff'][i % 5]; const b0 = new T.Mesh(new T.SphereGeometry(.32, 10, 8), bm(c)); b0.scale.set(1, .8, 1.4); g.add(b0); const hd = new T.Mesh(new T.SphereGeometry(.2, 8, 6), bm(c)); hd.position.set(0, .12, .42); g.add(hd); const bk = new T.Mesh(new T.ConeGeometry(.07, .2, 5), bm('#ff8a3d')); bk.rotation.x = Math.PI / 2; bk.position.set(0, .1, .62); g.add(bk); const wl = new T.Mesh(new T.PlaneGeometry(.75, .3), bm(c)), wr = new T.Mesh(new T.PlaneGeometry(.75, .3), bm(c)); wl.geometry.translate(-.4, 0, 0); wr.geometry.translate(.4, 0, 0); g.add(wl, wr); g.visible = false; scene.add(g); const q = dsk(10 * sc); fau.bd.push({ g, wl, wr, ph: rnd() * TAU, rad: (9 + rnd() * 9) * sc, oy: 9 + rnd() * 5 + by, sp: (.28 + rnd() * .2) * (i % 2 ? -1 : 1) / Math.sqrt(sc), cx: q.ox, cz: q.oz, w }); } };
    mkBd(W1, 5, 1, 0); mkBd(W2, 7, 4, 16);
    for (let i = 0; i < 70; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.scale.set(.9, .9, 1); s.visible = false; scene.add(s); fau.ff.push({ s, ph: rnd() * TAU, ...dsk(ISLC - 2), oy: .5 + rnd() * 3.5, sp: .2 + rnd() * .3 }); }
    const owl = () => { const g = new T.Group(), wh = '#f7f3ea'; const bd = new T.Mesh(new T.SphereGeometry(.55, 14, 10), new T.MeshToonMaterial({ color: wh, gradientMap: grad, emissive: '#555a70' })); bd.scale.set(1, 1.2, .9); g.add(bd);
      const hd = new T.Group(); hd.position.set(0, .78, .05); g.add(hd); hd.add(new T.Mesh(new T.SphereGeometry(.42, 14, 10), new T.MeshToonMaterial({ color: wh, gradientMap: grad, emissive: '#555a70' })));
      const eyes = [], wings = [];
      [-1, 1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(.16, 10, 8), new T.MeshBasicMaterial({ color: '#ffd23f' })); e.position.set(sd * .17, .04, .33); hd.add(e); eyes.push(e); const pu = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: '#14213d' })); pu.position.set(sd * .17, .04, .46); hd.add(pu); const ear = new T.Mesh(new T.ConeGeometry(.1, .24, 5), new T.MeshToonMaterial({ color: wh, gradientMap: grad })); ear.position.set(sd * .27, .4, 0); ear.rotation.z = -sd * .3; hd.add(ear);
        const wp = new T.Group(); wp.position.set(sd * .46, .2, -.05); g.add(wp); const wg = new T.Mesh(new T.SphereGeometry(.3, 8, 6), new T.MeshToonMaterial({ color: '#d9d3c4', gradientMap: grad })); wg.scale.set(.35, 1, .7); wg.position.set(sd * .04, -.28, 0); wp.add(wg); wp.userData.sd = sd; wp.rotation.z = sd * .06; wings.push(wp); });
      const bk = new T.Mesh(new T.ConeGeometry(.07, .17, 5), new T.MeshBasicMaterial({ color: '#ff8a3d' })); bk.rotation.x = Math.PI / 2; bk.position.set(0, -.02, .44); hd.add(bk); g.userData = { hd, eyes, wings }; return g; }; fau.mkOwl = owl;
    const slots = []; trees.forEach(t => { const rr = Math.hypot(t.x, t.z); if (rr < 9 || rr > ISLC - 3.5) return; const bb = new T.Box3().setFromObject(t.g); slots.push({ t, x: (bb.min.x + bb.max.x) / 2, y: bb.max.y - .34, z: (bb.min.z + bb.max.z) / 2, owl: null }); });
    fau.slots = slots; const pick = []; slots.forEach(sl => { if (pick.length < 7 && pick.every(q => Math.hypot(q.x - sl.x, q.z - sl.z) > 11)) pick.push(sl); });
    pick.forEach(sl => { const g = owl(); g.scale.setScalar(.7); g.position.set(sl.x, sl.y, sl.z); g.rotation.y = rnd() * TAU; g.visible = false; scene.add(g); const o = { g, ph: rnd() * TAU, slot: sl, state: 'perch', ft: 0, dur: 1, from: V(0, 0, 0), to: V(0, 0, 0), arc: 3 }; sl.owl = o; o.w = W1; fau.ow.push(o); });
    { const s2 = (W2.perch || []).map(p => ({ t: { x: p.x, z: p.z, wob: 0 }, x: p.x, y: p.y, z: p.z, owl: null })), pk2 = []; s2.forEach(sl => { if (pk2.length < 6 && Math.hypot(sl.x, sl.z) > 24 && pk2.every(q => Math.hypot(q.x - sl.x, q.z - sl.z) > 22)) pk2.push(sl); });
      pk2.forEach(sl => { const g = owl(); g.scale.setScalar(.85); g.position.set(sl.x, sl.y, sl.z); g.rotation.y = rnd() * TAU; g.visible = false; scene.add(g); const o = { g, ph: rnd() * TAU, slot: sl, state: 'perch', ft: 0, dur: 1, from: V(0, 0, 0), to: V(0, 0, 0), arc: 3, w: W2, pool: s2 }; sl.owl = o; fau.ow.push(o); }); } }
  const IR = ISLC - 1;
  const gyF = (x, z) => { const g = W.ground(x, z); return g > NEG / 2 ? Math.max(0, g) : 0; };
  const clampI = (x, z) => { const r = Math.hypot(x, z), RR = W === W2 ? 116 : IR; return r > RR ? [x * RR / r, z * RR / r] : [x, z]; };
  function owlFly(o) {
    const free = (o.pool || fau.slots).filter(sl => !sl.owl && Math.hypot(sl.x - player.x, sl.z - player.z) > 7 && Math.hypot(sl.x - o.slot.x, sl.z - o.slot.z) > 8); if (!free.length) return;
    const tg = free[Math.floor(rnd() * free.length)]; o.slot.t.wob = 1; o.slot.owl = null; tg.owl = o; o.from.copy(o.g.position); o.to.set(tg.x, tg.y, tg.z); const dd = Math.hypot(o.to.x - o.from.x, o.to.z - o.from.z); o.dur = .9 + dd / 16; o.arc = 2.5 + dd * .1; o.ft = 0; o.state = 'fly'; o.slot = tg; o.g.userData.hd.rotation.y = 0;
    o.g.rotation.y = Math.atan2(o.to.x - o.from.x, o.to.z - o.from.z); burst(V(o.from.x, o.from.y, o.from.z), 8, 3);
  }
  function updFauna(dt, t) {
    const inI = W === W1 || W === W2, day = inI ? clamp(1 - curTod.lamp * 2.2, 0, 1) : 0, night = inI ? clamp((curTod.star - .25) / .6, 0, 1) : 0;
    fau.dr.forEach(f => { const on = day > .05 && f.w === W; f.g.visible = on; if (!on) return; const hov = Math.sin(t * .7 + f.ph) > .35, q = clampI(f.ox + (hov ? 0 : Math.sin(t * f.sp + f.ph) * 8), f.oz + (hov ? 0 : Math.cos(t * f.sp + f.ph) * 8)); f.g.position.set(q[0], gyF(q[0], q[1]) + f.oy + Math.sin(t * 5 + f.ph) * .06, q[1]); f.g.rotation.y = f.ph + t * .2; f.ws.forEach((w, i) => { w.rotation.z = Math.sin(t * 40 + i) * .25; }); });
    fau.bd.forEach(f => { const on = day > .05 && f.w === W; f.g.visible = on; if (!on) return; const a = t * f.sp + f.ph; f.g.position.set(f.cx + Math.cos(a) * f.rad, f.oy + Math.sin(t * .9 + f.ph) * 1.2, f.cz + Math.sin(a) * f.rad); f.g.rotation.y = Math.atan2(-Math.sin(a) * Math.sign(f.sp), Math.cos(a) * Math.sign(f.sp)); f.g.rotation.z = -.25 * Math.sign(f.sp); const fl = Math.sin(t * 9 + f.ph) * .6; f.wl.rotation.z = -fl; f.wr.rotation.z = fl; });
    fau.ff.forEach(f => { const on = night > .05; f.s.visible = on; if (!on) return; const q = clampI(f.ox + Math.sin(t * f.sp + f.ph) * 3, f.oz + Math.cos(t * f.sp * .9 + f.ph) * 3); f.s.position.set(q[0], gyF(q[0], q[1]) + f.oy + Math.sin(t * 1.3 + f.ph) * .6, q[1]); const gl = .5 + .5 * Math.sin(t * 2.4 + f.ph * 3); f.s.material.opacity = night * (.25 + gl * .75); const sz2 = .55 + gl * .55; f.s.scale.set(sz2, sz2, 1); });
    fau.ow.forEach(o => {
      const u = o.g.userData, on = night > .3 && o.w === W;
      if (o.state === 'fly') {
        if (!on) { o.g.position.copy(o.to); o.state = 'perch'; } else {
          o.ft += dt; const k = Math.min(1, o.ft / o.dur), e = k * k * (3 - 2 * k); o.g.position.set(o.from.x + (o.to.x - o.from.x) * e, o.from.y + (o.to.y - o.from.y) * e + Math.sin(Math.PI * k) * o.arc, o.from.z + (o.to.z - o.from.z) * e);
          const fl = .55 + Math.sin(t * 22 + o.ph) * .75; u.wings.forEach(w => { w.rotation.z = w.userData.sd * fl; }); o.g.rotation.x = -.35 * Math.sin(Math.PI * k);
          if (k >= 1) { o.state = 'perch'; o.g.rotation.x = 0; u.wings.forEach(w => { w.rotation.z = w.userData.sd * .06; }); burst(V(o.to.x, o.to.y, o.to.z), 6, 2); }
        }
        o.g.visible = on; return;
      }
      o.g.visible = on; if (!on) return;
      u.hd.rotation.y = Math.sin(t * .5 + o.ph) * .9; const bl = Math.sin(t * .8 + o.ph * 2) > .93 ? .12 : 1; u.eyes.forEach(e => { e.scale.y = bl; });
      if (Math.hypot(player.x - o.slot.t.x, player.z - o.slot.t.z) < 2.6 && !player.sliding) owlFly(o);
    });
  }
  /* --- reinicio de progreso con doble confirmación --- */
  { const b = $('#btnReset'); if (b) b.addEventListener('click', () => {
      openModal('<span class="tag">Reiniciar</span><h2>¿Empezar de cero?</h2><p>Se borrarán tus personajes, pernos, hojas y mascotas de este navegador.</p><div class="mrow"><button class="btn" id="rs1" type="button" data-focus>Cancelar</button><button class="btn pri" id="rs2" type="button" style="background:#ff3b57;color:#fff">Sí, continuar</button></div>', r => {
        $('#rs1', r).addEventListener('click', closeModal);
        $('#rs2', r).addEventListener('click', () => { closeModal(); setTimeout(() => openModal('<span class="tag">Última confirmación</span><h2>Esto no se puede deshacer</h2><p>Tu progreso se borrará y la isla se reiniciará.</p><div class="mrow"><button class="btn" id="rs3" type="button" data-focus>No, volver</button><button class="btn pri" id="rs4" type="button" style="background:#ff3b57;color:#fff">Borrar todo</button></div>', r2 => {
          $('#rs3', r2).addEventListener('click', closeModal);
          $('#rs4', r2).addEventListener('click', () => { try { Object.keys(localStorage).filter(k => k.startsWith('isla-') && k !== 'isla-vid').forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('isla-vis'); } catch (e) {} location.reload(); });
        }), 260); });
      }); }); }
  /* --- contador de proyectos, visitas reales, pistas del QR, checkpoint --- */
  const setProjN = () => { const e = $('#projN'); if (e) e.textContent = PROJECTS.filter(k => PROG.visited[k]).length + ' / ' + PROJECTS.length; };
  setProjN();
  let unlockMsgPending = false;
  function markWent(id) {
    if (!PROJECTS.includes(id) || PROG.went[id]) return; PROG.went[id] = true; saveProg();
    const n = PROJECTS.filter(k => PROG.went[k]).length;
    if (n >= 2) unlockSuit('ingeniero', '¡Visitaste proyectos de verdad! Ganaste el personaje Ingeniero.');
    else toast('Proyecto visitado · ' + n + ' de 2');
  }
  pBody.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="http"]'); if (a && curPanel) markWent(curPanel); });
  const CLUES = [
    'Mostaza no vive en la pista: está más abajo. A veces hay que atreverse a caer.',
    'Luego de 2 semáforos, se encuentra el cielo y el mar.',
    'Shushu es un gatito dormilón, pero le encanta subirse a lo más alto de las plataformas.',
    'Hay pernos que brillan en el suelo... y otros que solo alcanzan los que saltan.',
    'Si no te mueves por un rato, tus mascotas harán algo para entretenerse.',
    'De noche, las lechuzas te vigilan desde los árboles. No les gusta que las molesten.',
    'Para ser Ingeniero, hay que salir de la isla: abre un par de proyectos de verdad.',
    'En el escenario del Mundo Música hay un juego de ritmo con cuatro teclas: haz 100 puntos y cambiarás tu estilo.',
    'La grúa gigante de la Obra EDPs tiene una escalera. Arriba, en la cabina, apilas ductos en una torre: hasta 250.',
    'Hay un tercer secreto que no escondió Bastián, sino quien le ayudó a armar la isla. Vive donde se guardan las claves, lejos del centro, y parpadea muy suave.'
  ];
  function showClueText() {
    let i = 0; try { i = +localStorage.getItem('isla-clue') || 0; localStorage.setItem('isla-clue', String((i + 1) % CLUES.length)); } catch (e) {}
    openModal('<span class="tag">QR escaneado</span><h2>Pista ' + (i + 1) + ' de ' + CLUES.length + '</h2><p>' + CLUES[i] + '</p><div class="mrow"><button class="btn pri" id="qOk" type="button" data-focus>Entendido</button><button class="btn" id="qMore" type="button">Otra pista</button></div>', r => { $('#qOk', r).addEventListener('click', closeModal); $('#qMore', r).addEventListener('click', () => { closeModal(); setTimeout(showClueText, 60); }); });
  }
  SPOTS.push({ id: '__qr', x: (() => { shortener.g.updateMatrixWorld(true); const v = new T.Vector3(); shortener.qr.getWorldPosition(v); return v.x; })(), z: (() => { const v = new T.Vector3(); shortener.qr.getWorldPosition(v); return v.z; })(), get r() { return shortener.qr.scale.x > .6 ? 3.4 : 0; }, label: 'Escanear el QR' });
  const btnCp = $('#btnCp');
  function toCheckpoint() { const c = pk.lastCp; if (!c || player.sliding || player.warp || modalOpen) return; player.safe = { x: c.x, z: c.z, y: c.y, yaw: c.yaw }; respawn(); toast('De vuelta al checkpoint'); }
  if (btnCp) btnCp.addEventListener('click', () => { toCheckpoint(); cv.focus({ preventScroll: true }); });
  /* --- actualización por cuadro --- */
  function updRound(dt, t) {
    if (dome.g.visible) { if (dome.fade) { dome.k = Math.max(0, dome.k - dt / 1.6); dome.fill.material.opacity = .07 * dome.k; dome.wire.material.opacity = .32 * dome.k; if (dome.k <= 0) { dome.g.visible = false; dome.fade = false;  } } else dome.wire.material.opacity = .22 + Math.sin(t * 2) * .1; }
    dome.beam.visible = W === W1 && !pets[1].found; dome.beam.material.opacity = .16 + Math.sin(t * 2.4) * .06; dome.lbM.visible = W === W1 && !pets[1].found;
    if (SL.on) { SL.op = Math.min(1, SL.op + dt * .9); SL.mat.opacity = SL.op; SL.pad.scale.setScalar(1 + Math.sin(t * 4) * .1); const vv = W === W1; SL.mesh3.visible = vv; SL.pad.visible = vv && !SL.riding; SL.lb.visible = vv && !SL.riding; }
    if (SL.on && !SL.riding && W === W1 && !player.riding && !player.warp && !modalOpen && Math.hypot(player.x - SL.A[0], player.z - SL.A[2]) < 1.7 && Math.abs(player.y - SL.A[1]) < 2.4) startSlide();
    if (SL.riding) { const k = SL.s / SL.len, v = 6 + 11 * Math.min(1, k * 1.8); SL.s = Math.min(SL.len, SL.s + v * dt); const q = slidePos(SL.s); player.x = q[0]; player.z = q[2]; player.y = q[1]; player.yaw = q[3]; player.vx = player.vz = 0; player.air = false; const dd = Math.atan2(Math.sin(q[3] + Math.PI - cam.yaw), Math.cos(q[3] + Math.PI - cam.yaw)); cam.yaw += dd * (1 - Math.exp(-dt * 2.2)); if (SL.s >= SL.len) endSlide(); }
    updFauna(dt, t);
    if (unlockMsgPending && !curPanel && !modalOpen) { unlockMsgPending = false; openModal('<span class="tag">¡Isla abierta!</span><h2>Ya viste todos los proyectos</h2><p>La cúpula se desvaneció. Ahora el parkour, la pista de moto y el Valle BNIS son tuyos. Ojo con las caídas.</p><div class="mrow"><button class="btn pri" id="uOk" type="button" data-focus>¡Vamos!</button></div>', r => { $('#uOk', r).addEventListener('click', closeModal); }); }
    if (!PROG.disc.pista && W === W1 && player.on === roadPlat) { PROG.disc.pista = true; saveProg(); refreshPlaces(); toast('Nuevo lugar en Lugares: Pista de moto'); }
    if (btnCp) btnCp.hidden = !(pk.lastCp && W === W1 && !player.sliding && !curPanel);
  }
  /* --- aviso al encontrar a las mascotas --- */
  function onPetFound(p) { if (p.id === 'gato') showSlide(); else showReturn(); }
  pets.forEach(p => { if (p.found) onPetFound(p); });
  refreshLock();
