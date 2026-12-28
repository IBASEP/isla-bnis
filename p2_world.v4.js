  /* ================= JUEGO: física, plataformas, parkour, pista y portal ================= */
  const NEG = -1e9;
  const W1 = { id: 'isla', circles, plats: [], cont: false, bound: 0, fog: [90, 260], coins: [], cm: null, fallY: -14, spawn: [0, 0, 5.5], ground: (x, z) => (x * x + z * z < 29.8 * 29.8 ? 0 : NEG) };
  let W = W1;
  const sup = { y: 0, p: null };
  function support(x, z, y, tol) {
    let h = W.ground(x, z), pp = null; const ps = W.plats;
    for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (p.hit(x, z)) { const tp = p.hz ? p.lh : p.top; if (tp <= y + tol && tp > h) { h = tp; pp = p; } } }
    sup.y = h; sup.p = pp; return sup;
  }
  function landing(x, z, y0, y1) {
    let best = NEG, pp = null; const g = W.ground(x, z);
    if (g > NEG / 2) { if (W.cont ? y1 <= g : (y0 >= g - .06 && y1 <= g)) best = g; }
    const ps = W.plats;
    for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (p.hit(x, z)) { const tp = p.hz ? p.lh : p.top; if (y0 >= tp - .06 && y1 <= tp && tp > best) { best = tp; pp = p; } } }
    sup.y = best; sup.p = pp; return sup;
  }
  function mkPlat(o) {
    const p = { x: o.x || 0, z: o.z || 0, bx: o.x || 0, bz: o.z || 0, r: o.r, top: o.top, dx: 0, dz: 0, mv: o.mv || null, mesh: o.mesh || null, safe: !o.mv, cp: o.cp || null };
    p.hit = o.hit || ((x, z) => { const dx = x - p.x, dz = z - p.z; return dx * dx + dz * dz <= p.r * p.r; });
    W1.plats.push(p); return p;
  }
  function updPlats(t) {
    W1.plats.forEach(p => {
      if (!p.mv) return; const m = p.mv, off = Math.sin(t * m.sp + m.ph) * m.amp, nx = p.bx + m.dx * off, nz = p.bz + m.dz * off;
      p.dx = nx - p.x; p.dz = nz - p.z; p.x = nx; p.z = nz; if (p.mesh) p.mesh.position.set(nx, p.top, nz);
    });
  }

  /* --- parkour en espiral alrededor de la isla --- */
  const PAL = ['#ff6b9a', '#ffc21a', '#4cc9f0', '#8b7bff', '#2fd08a', '#ff8a3d'];
  function padVis(x, z, top, r, col) {
    const g = new T.Group(); g.position.set(x, top, z); scene.add(g);
    mesh(new T.CylinderGeometry(r, r * .92, .6, 14), col, g, 0, -.3, 0);
    const rim = mesh(new T.TorusGeometry(r * .93, .06, 6, 20), '#ffffff', g, 0, .01, 0); rim.rotation.x = Math.PI / 2; rim.castShadow = false;
    const c = mesh(flat(new T.ConeGeometry(r * .85, r * 1.1, 6)), '#8f7fa6', g, 0, -.6 - r * .55, 0); c.rotation.x = Math.PI; c.castShadow = false;
    return g;
  }
  const PK = { N: 28, R: 32, th0: -1.2, step: 5.4 / 32, y0: 1.1, yN: 28.5, pads: [] };
  const coinsW1 = [];
  const cpFlags = [];
  for (let i = 0; i < PK.N; i++) {
    const last = i === PK.N - 1, th = PK.th0 + i * PK.step, R = PK.R + (last ? 0 : Math.sin(i * 1.7) * 1.4);
    const x = Math.cos(th) * R, z = Math.sin(th) * R, top = PK.y0 + (PK.yN - PK.y0) * i / (PK.N - 1), r = last ? 2.3 : [1.7, 1.5, 1.9, 1.6][i % 4];
    const mv = [6, 13, 20].includes(i);
    const g = padVis(x, z, top, r, mv ? '#ff3b57' : PAL[i % PAL.length]);
    const cp = [7, 14, 21, 27].includes(i) ? { n: i } : null;
    const p = mkPlat({ x, z, r, top, mv: mv ? { dx: Math.cos(th), dz: Math.sin(th), amp: 2.0, sp: 1.1, ph: i } : null, mesh: g, cp });
    PK.pads.push({ x, z, top, r, th, p });
    if (cp) { const f = new T.Group(); f.position.set(0, 0, 0); g.add(f); cyl(.05, .05, 1.8, '#e5e7eb', f, r * .5, .9, 0, 6); const fl = box(.7, .4, .05, '#ff3b57', f, r * .5 + .38, 1.55, 0); cp.flag = fl; cpFlags.push(cp); }
    coinsW1.push([x, top + 1.2, z]);
    if (i < 4) circles.push({ x, z, r: r * .85, yt: top });
  }
  /* isla escondida (para el galgo) */
  const ip = PK.pads[12], isl = { top: ip.top + .8, r: 2.5 };
  isl.x = ip.x - Math.cos(ip.th) * 6; isl.z = ip.z - Math.sin(ip.th) * 6;
  { const g = padVis(isl.x, isl.z, isl.top, isl.r, '#7ddc6a'); mkPlat({ x: isl.x, z: isl.z, r: isl.r, top: isl.top, mesh: null });
    const tg = new T.Group(); tg.position.set(-.9, 0, .6); g.add(tg); cyl(.1, .14, .9, '#8a5a36', tg, 0, .45, 0, 6); mesh(flat(new T.IcosahedronGeometry(.8, 1)), '#ff9fc2', tg, 0, 1.4, 0);
    coinsW1.push([isl.x + .9, isl.top + 1.2, isl.z - .8], [isl.x + 1.6, isl.top + 1.2, isl.z]); }

  /* --- pista flotante: rectas, curvas y saltos --- */
  const padL = PK.pads[PK.N - 1], thE = padL.th;
  const uX = Math.cos(thE), uZ = Math.sin(thE), cX = -Math.sin(thE), cZ = Math.cos(thE);
  const TY = padL.top, S0 = { x: padL.x + uX * (padL.r + 1.2), z: padL.z + uZ * (padL.r + 1.2) };
  const TRACK = [['S', 26], ['A', 16, 90], ['S', 18], ['A', 14, -110], ['S', 12], ['R', 8, 2.4], ['G', 9], ['S', 14], ['A', 17, 160], ['S', 22], ['A', 12, -90], ['A', 12, 90], ['S', 10], ['R', 8, 2.4], ['G', 10], ['S', 14], ['A', 15, -120], ['S', 16], ['R', 8, 2.8], ['G', 11], ['S', 22]];
  const road = [], roadY = [], roadSolid = [], rampAt = [];
  { let lx = 0, lz = 0, hd = 0; const push = (sd, y) => { road.push([S0.x + lx * uX + lz * cX, S0.z + lx * uZ + lz * cZ]); roadY.push(TY + y); roadSolid.push(sd); };
    push(true, 0);
    TRACK.forEach(pc => {
      const k = pc[0];
      if (k === 'S' || k === 'R') { const L = pc[1], n = Math.max(2, Math.round(L / 1.6)), H = k === 'R' ? pc[2] : 0; if (k === 'R') rampAt.push(road.length - 1); for (let i = 1; i <= n; i++) { lx += Math.cos(hd) * L / n; lz += Math.sin(hd) * L / n; push(true, H * i / n); } }
      else if (k === 'A') { const R = pc[1], a = pc[2] * Math.PI / 180, n = Math.max(3, Math.ceil(Math.abs(a) / .13)), sg = a > 0 ? 1 : -1, cx = lx - Math.sin(hd) * R * sg, cz = lz + Math.cos(hd) * R * sg; for (let i = 1; i <= n; i++) { const hh = hd + a * i / n; lx = cx + Math.sin(hh) * R * sg; lz = cz - Math.cos(hh) * R * sg; push(true, 0); } hd += a; }
      else if (k === 'G') { const L = pc[1]; lx += Math.cos(hd) * L; lz += Math.sin(hd) * L; roadSolid[roadSolid.length - 1] = false; push(true, 0); }
    }); }
  const lastP = road[road.length - 1], prevP = road[road.length - 2]; let tdx = lastP[0] - prevP[0], tdz = lastP[1] - prevP[1]; const tl = Math.hypot(tdx, tdz); tdx /= tl; tdz /= tl;
  const RHW = 3.0, rs = { lh: 0, cx: 0, cz: 0, yaw: 0 };
  function roadSample(x, z) {
    let bi = -1, bt = 0, bd = RHW * RHW, bx = 0, bz = 0, bvx = 0, bvz = 0;
    for (let i = 0; i < road.length - 1; i++) {
      if (!roadSolid[i]) continue; const a = road[i], b = road[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], wx = x - a[0], wz = z - a[1], l2 = vx * vx + vz * vz;
      let t = l2 ? (wx * vx + wz * vz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = a[0] + vx * t, pz = a[1] + vz * t, d2 = (px - x) ** 2 + (pz - z) ** 2;
      if (d2 < bd) { bd = d2; bi = i; bt = t; bx = px; bz = pz; bvx = vx; bvz = vz; }
    }
    if (bi < 0) return null;
    rs.lh = roadY[bi] + (roadY[bi + 1] - roadY[bi]) * bt; rs.cx = bx; rs.cz = bz; rs.yaw = Math.atan2(bvx, bvz); return rs.lh;
  }
  const roadPlat = mkPlat({ top: TY, hit: (x, z) => { const h = roadSample(x, z); if (h === null) return false; roadPlat.lh = h; return true; } });
  roadPlat.hz = true; roadPlat.lh = TY;
  function ribbon(pts, hw, y, thick, colorFn, skip) {
    const pos = [], col = [], n = pts.length;
    const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    for (let i = 0; i < n - 1; i++) {
      if (skip && skip(i)) continue; const na = nrm(i), nb = nrm(i + 1), A = pts[i], B = pts[i + 1], c = new T.Color(colorFn(i));
      const L0 = [A[0] + na[0] * hw, A[1] + na[1] * hw], R0 = [A[0] - na[0] * hw, A[1] - na[1] * hw], L1 = [B[0] + nb[0] * hw, B[1] + nb[1] * hw], R1 = [B[0] - nb[0] * hw, B[1] - nb[1] * hw];
      const ya = Array.isArray(y) ? y[i] : y, yb = Array.isArray(y) ? y[i + 1] : y;
      const quad = (p0, p1, p2, p3) => { [p0, p1, p2, p0, p2, p3].forEach(p => { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); }); };
      quad([L0[0], ya, L0[1]], [L1[0], yb, L1[1]], [R1[0], yb, R1[1]], [R0[0], ya, R0[1]]);
      if (thick) { quad([L0[0], ya, L0[1]], [L0[0], ya - thick, L0[1]], [L1[0], yb - thick, L1[1]], [L1[0], yb, L1[1]]); quad([R0[0], ya, R0[1]], [R1[0], yb, R1[1]], [R1[0], yb - thick, R1[1]], [R0[0], ya - thick, R0[1]]); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    return g;
  }
  const vcMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
  const trackG = new T.Group(); scene.add(trackG);
  const isRamp = i => roadY[i + 1] > roadY[i] + .01, noRoad = i => !roadSolid[i];
  { const m = new T.Mesh(ribbon(road, RHW, roadY, .7, i => isRamp(i) ? '#ff9a4d' : (i % 2 ? '#7f8fd8' : '#7787d0'), noRoad), vcMat); m.receiveShadow = true; m.castShadow = true; trackG.add(m);
    const sides = [1, -1].map(sg => road.map((p, i) => { const a = road[Math.max(0, i - 1)], b = road[Math.min(road.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] + (-dz / l) * (RHW - .25) * sg, p[1] + (dx / l) * (RHW - .25) * sg]; }));
    sides.forEach(sd => { trackG.add(new T.Mesh(ribbon(sd, .25, roadY.map(y => y + .05), 0, i => (i >> 1) % 2 ? '#ff3b57' : '#ffffff', noRoad), vcMat)); });
    trackG.add(new T.Mesh(ribbon(road, .12, roadY.map(y => y + .06), 0, () => '#ffd23f', i => i % 3 !== 0 || !roadSolid[i] || isRamp(i)), vcMat)); }
  const startPad = mesh(new T.BoxGeometry(RHW * 2, .08, 2), '#ffffff', trackG, 0, 0, 0); startPad.position.set(S0.x + uX * 1.2, TY + .07, S0.z + uZ * 1.2); startPad.rotation.y = Math.atan2(uX, uZ); startPad.castShadow = false;
  /* monedas en la pista (y arcos de monedas sobre los saltos) */
  { let acc2 = 0; for (let i = 0; i < road.length - 1; i++) { const a = road[i], b = road[i + 1];
      if (roadSolid[i]) { acc2 += Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc2 > 5.2 && !isRamp(i)) { acc2 = 0; coinsW1.push([b[0], roadY[i + 1] + 1.1, b[1]]); } }
      else for (let k = 1; k <= 4; k++) { const t = k / 5; coinsW1.push([a[0] + (b[0] - a[0]) * t, roadY[i] + 1.4 + Math.sin(t * Math.PI) * 2, a[1] + (b[1] - a[1]) * t]); } } }
  /* turbo antes de cada rampa y en la primera recta */
  const boosts = [];
  [12].concat(rampAt.map(i => i - 4)).forEach(i => { const p = road[i], q = road[i + 1], ang = Math.atan2(q[0] - p[0], q[1] - p[1]); const tx = ctex(128, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let k = 0; k < 3; k++) { x.fillStyle = k % 2 ? '#fff6a8' : '#ffffff'; x.beginPath(); x.moveTo(w / 2, 30 + k * 70); x.lineTo(w - 14, 90 + k * 70); x.lineTo(w - 38, 98 + k * 70); x.lineTo(w / 2, 66 + k * 70); x.lineTo(38, 98 + k * 70); x.lineTo(14, 90 + k * 70); x.fill(); } });
    const m = new T.Mesh(new T.PlaneGeometry(3.4, 4.8), new T.MeshBasicMaterial({ map: tx, transparent: true, color: '#1fe0ff' })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.rotation.y = ang + Math.PI; m.position.set(p[0], TY + .1, p[1]); trackG.add(m); boosts.push({ x: p[0], z: p[1] }); });
  /* portal */
  function makePortal(col1, col2, label) {
    const g = new T.Group(); scene.add(g);
    const ring = mesh(new T.TorusGeometry(2.5, .3, 12, 36), new T.MeshBasicMaterial({ color: col1 }), g, 0, 0, 0); ring.castShadow = false;
    const tex = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const gr = x.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); gr.addColorStop(0, col2); gr.addColorStop(1, col1); x.fillStyle = gr; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 2, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 12; x.lineCap = 'round'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(w / 2, h / 2, 34 + k * 26, k * 1.6, k * 1.6 + 2.2); x.stroke(); } });
    const disc = new T.Mesh(new T.CircleGeometry(2.3, 36), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .92, side: T.DoubleSide })); g.add(disc);
    const orbs = []; for (let k = 0; k < 10; k++) { const o = new T.Mesh(new T.SphereGeometry(.14, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' })); g.add(o); orbs.push(o); }
    const lb = pill(label, col1); lb.position.set(0, 4.3, 0); g.add(lb);
    return { g, disc, orbs, ring };
  }
  const portalA = makePortal('#8b7bff', '#1fe0ff', 'Mundo 2 · Valle BNIS');
  { const lp = road[road.length - 1]; portalA.x = lp[0]; portalA.z = lp[1]; portalA.y = TY + 2.7; portalA.g.position.set(lp[0], portalA.y, lp[1]); portalA.g.rotation.y = Math.atan2(tdx, tdz); }
  /* pantalla de la pista: letrero de inicio */
  { const sg = new T.Group(); sg.position.set(S0.x + uX * 3, TY, S0.z + uZ * 3); sg.rotation.y = Math.atan2(uX, uZ); trackG.add(sg);
    [-1, 1].forEach(s => cyl(.12, .12, 4.4, '#35435f', sg, s * 3.7, 2.2, 0, 8));
    box(7.8, .3, .3, '#35435f', sg, 0, 4.4, 0); plane(6.6, 1.4, signTex(1024, 220, '#1f2a6e', '#ffd23f', 'PISTA BNIS', 'acelera hasta el portal', '#ffffff'), sg, 0, 3.55, -.2, 0, Math.PI); }
  /* monedas del suelo de la isla */
  zoneList.forEach(z => [.34, .52, .7].forEach(k => coinsW1.push([z.ax * k, 1.0, z.az * k])));
  for (let n = 0, tr = 0; n < 12 && tr < 800; tr++) { const a = rnd() * TAU, r = 5 + rnd() * 21, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!freeSpot(x, z, 5)) continue; coinsW1.push([x, 1.0, z]); n++; }
