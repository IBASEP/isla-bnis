  /* ================= JUEGO: física, plataformas, parkour, pista y portal ================= */
  const NEG = -1e9;
  const W1 = { id: 'isla', circles, plats: [], cont: false, bound: 0, fog: [90, 260], coins: [], cm: null, fallY: -14, spawn: [0, 0, 5.5], ground: (x, z) => (x * x + z * z < ISLG * ISLG ? 0 : NEG) };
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
    const p = { x: o.x || 0, z: o.z || 0, bx: o.x || 0, bz: o.z || 0, r: o.r, top: o.top, base: o.top, dx: 0, dz: 0, mv: o.mv || null, mesh: o.mesh || null, safe: o.safe === undefined ? !o.mv : o.safe, cp: o.cp || null };
    p.hit = o.hit || ((x, z) => { const dx = x - p.x, dz = z - p.z; return dx * dx + dz * dz <= p.r * p.r; });
    W1.plats.push(p); return p;
  }
  function updPlats(t) {
    W1.plats.forEach(p => {
      if (p.rot) { const a1 = p.rot.a0 === undefined ? (p.rot.a0 = p.rot.a) : p.rot.a0, a2 = a1 + t * p.rot.sp; p.dang = a2 - p.rot.cur; p.rot.cur = a2; p.tx = Math.cos(a2); p.tz = Math.sin(a2); if (p.gr) p.gr.rotation.y = -a2; }
      if (p.blink) { const T4 = 4.6, tt = (t + p.blink.ph) % T4, was = p.off; p.off = tt > 3.5; const warn = tt > 2.7 && tt <= 3.5; if (p.mesh) p.mesh.visible = !p.off && (!warn || Math.floor(t * 9) % 2 === 0); if (p.off && !was && player.on === p) player.on = null; }
      if (!p.mv) return; const m = p.mv; let nx = p.bx, nz = p.bz;
      if (m.type === 'orb') { const a = t * m.sp + m.ph; nx += Math.cos(a) * m.amp; nz += Math.sin(a) * m.amp; }
      else if (m.type === 'lift') p.top = p.base + Math.sin(t * m.sp + m.ph) * m.amp;
      else { const off = Math.sin(t * m.sp + m.ph) * m.amp; nx += m.dx * off; nz += m.dz * off; }
      p.dx = nx - p.x; p.dz = nz - p.z; p.x = nx; p.z = nz; if (p.mesh) p.mesh.position.set(nx, p.top, nz);
    });
  }

  /* --- parkour: espiral con saltos, equilibrio, ascensores y plataformas móviles --- */
  const PAL = ['#ff6b9a', '#ffc21a', '#4cc9f0', '#8b7bff', '#2fd08a', '#ff8a3d'];
  function padVis(x, z, top, r, col) {
    const g = new T.Group(); g.position.set(x, top, z); scene.add(g);
    mesh(new T.CylinderGeometry(r, r * .92, .6, 14), col, g, 0, -.3, 0);
    const rim = mesh(new T.TorusGeometry(r * .93, .06, 6, 20), '#ffffff', g, 0, .01, 0); rim.rotation.x = Math.PI / 2; rim.castShadow = false;
    const c = mesh(flat(new T.ConeGeometry(r * .85, r * 1.1, 6)), '#8f7fa6', g, 0, -.6 - r * .55, 0); c.rotation.x = Math.PI; c.castShadow = false;
    return g;
  }
  function beamVis(x, z, top, L, w, psi, col) {
    const g = new T.Group(); g.position.set(x, top, z); g.rotation.y = -psi; scene.add(g);
    mesh(new T.BoxGeometry(L, .5, w), col, g, 0, -.25, 0);
    [-1, 1].forEach(sd => { const c = mesh(flat(new T.ConeGeometry(w * .9, w * 1.8, 6)), '#8f7fa6', g, sd * (L / 2 - .7), -.5 - w * .9, 0); c.rotation.x = Math.PI; c.castShadow = false; box(.14, .06, w, '#ffffff', g, sd * L / 2, .02, 0).castShadow = false; });
    for (let k = -2; k <= 2; k++) { const d = box(.5, .02, .1, '#ffffff', g, k * L / 5.2, .01, 0); d.castShadow = false; }
    return g;
  }
  const PK = { N: 35, R: ISLG + 3.0, th0: 0, y0: 1.1, yN: 28.5, pads: [] };
  const coinsW1 = [];
  const cpFlags = [];
  const KD = ('pppbpsmppLbsdpompmpbtpsLdpbpmospt' + 'ppp').split('');
  const BEAM_L = { 3: 6.5, 10: 7.5, 19: 8.5, 26: 7.0 }, ROT_L = 6.2, CPI = [8, 16, 25, 34];
  const MVS = { 6: { rad: 1, amp: 1.8, sp: .9 }, 15: { rad: 0, amp: 1.7, sp: 1.2 }, 17: { rad: 1, amp: 1.6, sp: 1.3 }, 28: { rad: 0, amp: 2.0, sp: 1.5 } };
  const CYC = [.9, 1.1, .8, 1.3, 1.0, .8, 1.7, .9, 1.5, 1.2, 1.7, 1.0, .7, 1.6, 1.0, 1.2, 1.7, .9, .6, 1.4, 1.1, 1.5, 1.3];
  const RISE0 = KD.slice(0, -1).map((k, i) => (k === 'b' || k === 't') ? 0 : CYC[i % CYC.length]);
  const circleCol = p => (px, pz, m) => { const dx = px - p.x, dz = pz - p.z, d = Math.hypot(dx, dz); if (d >= p.r + m) return null; if (d < 1e-4) return { inside: true, nx: p.x + p.r + m, nz: p.z }; return { inside: d <= p.r, nx: p.x + dx / d * (p.r + m), nz: p.z + dz / d * (p.r + m) }; };
  const rectCol = (p, L, w) => (px, pz, m) => {
    const dx = px - p.x, dz = pz - p.z, al = dx * p.tx + dz * p.tz, ac = -dx * p.tz + dz * p.tx, hl = L / 2, hw = w / 2, cl = clamp(al, -hl, hl), cc = clamp(ac, -hw, hw), dl = al - cl, dc = ac - cc, dd = Math.hypot(dl, dc);
    if (dd >= m) return null; if (dd < 1e-5) return { inside: true, nx: px, nz: pz };
    const nl = cl + dl / dd * m, nc = cc + dc / dd * m; return { inside: false, nx: p.x + p.tx * nl - p.tz * nc, nz: p.z + p.tz * nl + p.tx * nc };
  };
  function mkBeam(x, z, tp, L, w, psi, col, rotSp) {
    const gr = beamVis(x, z, tp, L, w, psi, col); const p = mkPlat({ x, z, r: L / 2, top: tp, mesh: gr, safe: !rotSp, hit: (px, pz) => { const dx = px - p.x, dz = pz - p.z, al = dx * p.tx + dz * p.tz, ac = -dx * p.tz + dz * p.tx; return Math.abs(al) <= L / 2 + .05 && Math.abs(ac) <= w / 2 + .12; } });
    p.tx = Math.cos(psi); p.tz = Math.sin(psi); p.col = rectCol(p, L, w); p.gr = gr;
    if (rotSp) { p.rot = { a: psi, sp: rotSp, cur: psi }; p.dang = 0; }
    return p;
  }
  { const rad = i => (KD[i] === 'b' || KD[i] === 't') ? 0 : i === PK.N - 1 ? 2.3 : CPI.includes(i) ? 2.0 : KD[i] === 's' ? 1.1 : (KD[i] === 'm' || KD[i] === 'o' || KD[i] === 'd') ? 1.55 : KD[i] === 'L' ? 1.7 : [1.7, 1.5, 1.9, 1.6][i % 4];
    const ext = i => KD[i] === 'b' ? BEAM_L[i] : KD[i] === 't' ? ROT_L : rad(i) * 2;
    const rsum = RISE0.reduce((a, b) => a + b, 0), rk = (PK.yN - PK.y0) / rsum, rise = RISE0.map(r => r * rk), top = [PK.y0]; rise.forEach(r => top.push(top[top.length - 1] + r));
    const g0 = rise.map((r, i) => { let g = 5.0 - 1.7 * r + .3 * Math.sin(i * 2.3); if (['o', 'L', 'd', 't'].some(k => KD[i] === k || KD[i + 1] === k) || i === 16 || i + 1 === 16) g = Math.min(g, 2.8); return Math.max(1.9, g); });
    const sArc = [0]; for (let i = 0; i < PK.N - 1; i++) sArc.push(sArc[i] + ext(i) / 2 + g0[i] + ext(i + 1) / 2);
    const Stot = sArc[PK.N - 1], thE0 = 3.3562;
    for (let i = 0; i < PK.N; i++) {
      const last = i === PK.N - 1, th = thE0 - (Stot - sArc[i]) / PK.R, R = PK.R + (last || KD[i] === 'b' || KD[i] === 't' ? 0 : Math.sin(i * 1.7) * 1.4);
      const x = Math.cos(th) * R, z = Math.sin(th) * R, tp = top[i], r = rad(i), k = KD[i], psi = th + Math.PI / 2;
      let pl, gr; const cp = CPI.includes(i) ? { n: i } : null;
      if (k === 'b' || k === 't') {
        const L = k === 'b' ? BEAM_L[i] : ROT_L, w = k === 't' ? 1.4 : i === 19 ? .95 : 1.15;
        pl = mkBeam(x, z, tp, L, w, psi, k === 't' ? '#ff6bd6' : '#ffb25c', k === 't' ? (i === 20 ? .5 : -.42) : 0); pl.idx = i;
        PK.pads.push({ x, z, top: tp, r: L / 2, th, p: pl, kind: k }); coinsW1.push([x, tp + 1.2, z]); continue;
      }
      let mv = null, col = PAL[i % PAL.length];
      if (k === 'm') { const m = MVS[i]; mv = m.rad ? { dx: Math.cos(th), dz: Math.sin(th), amp: m.amp, sp: m.sp, ph: i } : { dx: Math.cos(psi), dz: Math.sin(psi), amp: m.amp, sp: m.sp, ph: i }; col = '#ff3b57'; }
      else if (k === 'L') { mv = { type: 'lift', amp: 1.15, sp: .85, ph: i }; col = '#19b8a6'; }
      else if (k === 'o') { mv = { type: 'orb', amp: 1.6, sp: i === 14 ? 1.0 : -1.2, ph: i }; col = '#a78bff'; }
      else if (k === 'd') col = '#ff9ad5';
      gr = padVis(x, z, tp, r, col);
      pl = mkPlat({ x, z, r, top: tp, mv, mesh: gr, cp, safe: k === 'd' ? false : undefined }); pl.idx = i; pl.col = circleCol(pl);
      if (k === 'd') { pl.blink = { ph: i * 1.3 }; pl.off = false; const h0 = pl.hit; pl.hit = (px, pz) => !pl.off && h0(px, pz); }
      PK.pads.push({ x, z, top: tp, r, th, p: pl, kind: k });
      if (cp) { const fl = new T.Group(); gr.add(fl); cyl(.05, .05, 1.8, '#e5e7eb', fl, r * .5, .9, 0, 6); cp.flag = box(.7, .4, .05, '#ff3b57', fl, r * .5 + .38, 1.55, 0); cpFlags.push(cp); }
      if (k !== 'd') coinsW1.push([x, tp + 1.2, z]);
      if (i < 3) circles.push({ x, z, r: r * .85, yt: tp });
    } }
  PK.th0 = PK.pads[0].th;
  /* piedras del borde que estorban la entrada */
  island.children.forEach(c => { if (c.geometry && c.geometry.type === 'DodecahedronGeometry' && Math.hypot(c.position.x, c.position.z) > ISLG - 3) { let d = Math.atan2(c.position.z, c.position.x) - PK.th0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .42) c.visible = false; } });
  /* cartel de inicio del parkour (con candado hasta ver todos los proyectos) */
  const pkSign = (() => { const p0 = PK.pads[0], sg = new T.Group(), rr = ISLC - 2.2, ax = Math.cos(p0.th) * rr, az = Math.sin(p0.th) * rr; sg.position.set(ax, 0, az); sg.rotation.y = Math.atan2(-ax, -az) + Math.PI; scene.add(sg);
    cyl(.09, .09, 1.7, '#35435f', sg, 0, .85, 0, 8); box(3.5, 1.25, .12, '#14213d', sg, 0, 2.55, 0);
    const mk = (c1, t1, t2) => { const gg = new T.Group(); sg.add(gg); [0, Math.PI].forEach(ry => plane(3.3, 1.05, signTex(640, 210, c1, '#14213d', t1, t2, '#14213d'), gg, 0, 2.55, ry ? -.07 : .07, 0, ry)); return gg; };
    const open = mk('#ffc21a', 'PARKOUR', 'sube por las plataformas'), shut = mk('#ff8a8a', 'MINIJUEGOS BLOQUEADOS', 'mira todos los proyectos (VER)');
    return { g: sg, open, shut, x: ax, z: az }; })();
  /* ruta secreta de Shushu: plataformas pequeñas que se alejan del camino hacia la moto */
  const SHU = { x: 0, z: 0, top: 0, r: 3.1 };
  { const st = PK.pads[13]; let px = st.x, pz = st.z, pt = st.top; const D = [7.4, 7.8, 7.2, 8.0, 7.6, 8.2, 7.8, 8.0, 7.6, 8.2], B = [1.0, .7, .4, .2, .1, .05, .05, .05, .05, .05];
    D.forEach((d, k) => { const th = Math.atan2(pz, px), psi = th + Math.PI / 2 - B[k]; px += Math.cos(psi) * d; pz += Math.sin(psi) * d; pt += 1.15;
      const lastK = k === D.length - 1, r = lastK ? SHU.r : [1.3, 1.2, 1.35, 1.2][k % 4], mvk = k === 2 || k === 5 || k === 7 ? { type: 'orb', amp: 1.3, sp: k === 5 ? -1.3 : 1.1, ph: k } : null;
      const g = padVis(px, pz, pt, r, lastK ? '#ffd1e8' : '#c9b8ff'); const pp = mkPlat({ x: px, z: pz, r, top: pt, mv: mvk, mesh: g }); pp.col = circleCol(pp);
      if (lastK) { SHU.x = px; SHU.z = pz; SHU.top = pt; const cu = mesh(new T.SphereGeometry(.9, 12, 8), '#ff9fc2', g, .9, .12, -.4); cu.scale.set(1, .28, 1); }
      else if (k % 2 === 0) coinsW1.push([px, pt + 1.3, pz, 1]); }); }

  /* --- pista flotante: rectas, curvas y saltos --- */
  const padL = PK.pads[PK.N - 1], thE = padL.th;
  const uX = Math.cos(thE), uZ = Math.sin(thE);
  const TY = padL.top, S0 = { x: padL.x + uX * (padL.r + 1.2), z: padL.z + uZ * (padL.r + 1.2) };
  const RHW = 3.0;
  function makePath(x0, z0, y0, a0, pieces) {
    const P = { pts: [], ys: [], sd: [], ramps: [], lh: y0, cx: 0, cz: 0, yaw: 0, a: a0 };
    let x = x0, z = z0, a = a0; const push = (sd, y) => { P.pts.push([x, z]); P.ys.push(y0 + y); P.sd.push(sd); };
    push(true, 0);
    pieces.forEach(pc => {
      const k = pc[0];
      if (k === 'S' || k === 'R') { const L = pc[1], n = Math.max(2, Math.round(L / 1.6)), H = k === 'R' ? pc[2] : 0; if (k === 'R') P.ramps.push(P.pts.length - 1); for (let i = 1; i <= n; i++) { x += Math.cos(a) * L / n; z += Math.sin(a) * L / n; push(true, H * i / n); } }
      else if (k === 'A') { const R = pc[1], da = pc[2] * Math.PI / 180, n = Math.max(3, Math.ceil(Math.abs(da) / .13)), sg = da > 0 ? 1 : -1, cx = x - Math.sin(a) * R * sg, cz = z + Math.cos(a) * R * sg; for (let i = 1; i <= n; i++) { const hh = a + da * i / n; x = cx + Math.sin(hh) * R * sg; z = cz - Math.cos(hh) * R * sg; push(true, 0); } a += da; }
      else if (k === 'G') { const L = pc[1]; x += Math.cos(a) * L; z += Math.sin(a) * L; P.sd[P.sd.length - 1] = false; push(true, 0); }
    });
    P.a = a;
    P.sample = (px, pz) => {
      let bi = -1, bt = 0, bd = RHW * RHW, bx = 0, bz = 0, bvx = 0, bvz = 0;
      for (let i = 0; i < P.pts.length - 1; i++) {
        if (!P.sd[i]) continue; const a1 = P.pts[i], b1 = P.pts[i + 1], vx = b1[0] - a1[0], vz = b1[1] - a1[1], wx = px - a1[0], wz = pz - a1[1], l2 = vx * vx + vz * vz;
        let t = l2 ? (wx * vx + wz * vz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = a1[0] + vx * t, qz = a1[1] + vz * t, d2 = (qx - px) ** 2 + (qz - pz) ** 2;
        if (d2 < bd) { bd = d2; bi = i; bt = t; bx = qx; bz = qz; bvx = vx; bvz = vz; }
      }
      if (bi < 0) return null;
      P.lh = P.ys[bi] + (P.ys[bi + 1] - P.ys[bi]) * bt; P.cx = bx; P.cz = bz; P.yaw = Math.atan2(bvx, bvz); return P.lh;
    };
    P.plat = mkPlat({ top: y0, hit: (px, pz) => { const h = P.sample(px, pz); if (h === null) return false; P.plat.lh = h; return true; } });
    P.plat.hz = true; P.plat.lh = y0; return P;
  }
  const TRACK = [['S', 26], ['A', 16, 90], ['S', 18], ['A', 14, -110], ['S', 12], ['R', 8, 2.4], ['G', 9], ['S', 14], ['A', 17, 160], ['S', 22], ['A', 12, -90], ['A', 12, 90], ['S', 10], ['R', 8, 2.4], ['G', 10], ['S', 14], ['A', 15, -120], ['S', 16], ['R', 8, 2.8], ['G', 11], ['S', 22]];
  const MAIN = makePath(S0.x, S0.z, TY, thE, TRACK);
  const road = MAIN.pts, roadY = MAIN.ys, roadSolid = MAIN.sd, rampAt = MAIN.ramps, roadPlat = MAIN.plat, roadSample = MAIN.sample, rs = MAIN;
  const lastP = road[road.length - 1], prevP = road[road.length - 2]; let tdx = lastP[0] - prevP[0], tdz = lastP[1] - prevP[1]; const tl = Math.hypot(tdx, tdz); tdx /= tl; tdz /= tl;
  /* Mostaza: una plataforma diminuta y escondida, muy por debajo del borde de la pista (se llega dejándose caer) */
  const FORK = 7, fp = road[FORK];
  const SPUR = makePath(fp[0], fp[1], TY, thE, [['S', 4]]); SPUR.plat.hit = () => false;   /* (sin atajo rosa: solo geometría de referencia) */
  const MOSR = 4, MOSG = 0;
  const MOS = (() => { const g0 = road[FORK + 1], h0 = road[FORK - 1]; let dx = g0[0] - h0[0], dz = g0[1] - h0[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const off = RHW + MOSR + 15;
    return { x: fp[0] + dz * off, z: fp[1] - dx * off, top: TY - 20, r: MOSR, a: Math.atan2(-dx, dz) + Math.PI, tx: dz, tz: -dx }; })();
  const mosPlat = mkPlat({ x: MOS.x, z: MOS.z, r: MOS.r, top: MOS.top, safe: false });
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
  function drawPath(P, cA, cB, cRamp, dy) {
    const ys = P.ys.map(y => y + (dy || 0)), noRoad = i => !P.sd[i], isRamp = i => P.ys[i + 1] > P.ys[i] + .01;
    const m = new T.Mesh(ribbon(P.pts, RHW, ys, .7, i => isRamp(i) ? cRamp : (i % 2 ? cA : cB), noRoad), vcMat); m.receiveShadow = true; m.castShadow = true; trackG.add(m);
    [1, -1].forEach(sg => { const sd = P.pts.map((p, i) => { const a = P.pts[Math.max(0, i - 1)], b = P.pts[Math.min(P.pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] + (-dz / l) * (RHW - .25) * sg, p[1] + (dx / l) * (RHW - .25) * sg]; }); trackG.add(new T.Mesh(ribbon(sd, .25, ys.map(y => y + .05), 0, i => (i >> 1) % 2 ? '#ff3b57' : '#ffffff', noRoad), vcMat)); });
    trackG.add(new T.Mesh(ribbon(P.pts, .12, ys.map(y => y + .06), 0, () => '#ffd23f', i => i % 3 !== 0 || !P.sd[i] || isRamp(i)), vcMat));
  }
  drawPath(MAIN, '#7f8fd8', '#7787d0', '#ff9a4d', 0);
  /* isla de Mostaza */
  { const g = padVis(MOS.x, MOS.z, MOS.top, MOS.r, '#f6d36b'), t0 = Math.atan2(MOS.tz, MOS.tx), far = t0 + Math.PI; const tg = new T.Group(); tg.position.set(Math.cos(far) * 2.4, 0, Math.sin(far) * 2.4); g.add(tg); cyl(.12, .16, 1.0, '#8a5a36', tg, 0, .5, 0, 6); mesh(flat(new T.IcosahedronGeometry(.9, 1)), '#ffb703', tg, 0, 1.55, 0);
    const n = 8; for (let k = 0; k < n; k++) { const ph = far + (k / (n - 1) - .5) * Math.PI * 1.2, bx = MOS.x + Math.cos(ph) * (MOS.r - .5), bz = MOS.z + Math.sin(ph) * (MOS.r - .5); circles.push({ x: bx, z: bz, r: .4, yt: MOS.top + .6 }); const b = cyl(.4, .4, 1.0, k % 2 ? '#ff3b57' : '#ffffff', scene, bx, MOS.top + .5, bz, 12); b.castShadow = false; }
    coinsW1.push([MOS.x + Math.cos(far + .9) * 2.4, MOS.top + 1.4, MOS.z + Math.sin(far + .9) * 2.4, 1], [MOS.x + Math.cos(far - .9) * 2.4, MOS.top + 1.4, MOS.z + Math.sin(far - .9) * 2.4, 1]); }
  const startPad = mesh(new T.BoxGeometry(RHW * 2, .08, 2), '#ffffff', trackG, 0, 0, 0); startPad.position.set(S0.x + uX * 1.2, TY + .07, S0.z + uZ * 1.2); startPad.rotation.y = Math.atan2(uX, uZ); startPad.castShadow = false;
  /* monedas en la pista (y arcos de monedas sobre los saltos) */
  { let acc2 = 0; for (let i = 0; i < road.length - 1; i++) { const a = road[i], b = road[i + 1];
      if (roadSolid[i]) { acc2 += Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc2 > 5.2 && roadY[i + 1] <= roadY[i] + .01) { acc2 = 0; coinsW1.push([b[0], roadY[i + 1] + 1.1, b[1]]); } }
      else for (let k = 1; k <= 4; k++) { const t = k / 5; coinsW1.push([a[0] + (b[0] - a[0]) * t, roadY[i] + 1.4 + Math.sin(t * Math.PI) * 2, a[1] + (b[1] - a[1]) * t]); } } }
  /* turbo antes de cada rampa y en la primera recta */
  const boosts = [];
  function addBoost(P, i) { const p = P.pts[i], q = P.pts[i + 1], ang = Math.atan2(q[0] - p[0], q[1] - p[1]); const tx = ctex(128, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let k = 0; k < 3; k++) { x.fillStyle = k % 2 ? '#fff6a8' : '#ffffff'; x.beginPath(); x.moveTo(w / 2, 30 + k * 70); x.lineTo(w - 14, 90 + k * 70); x.lineTo(w - 38, 98 + k * 70); x.lineTo(w / 2, 66 + k * 70); x.lineTo(38, 98 + k * 70); x.lineTo(14, 90 + k * 70); x.fill(); } });
    const m = new T.Mesh(new T.PlaneGeometry(3.4, 4.8), new T.MeshBasicMaterial({ map: tx, transparent: true, color: '#1fe0ff' })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.rotation.y = ang + Math.PI; m.position.set(p[0], P.ys[i] + .1, p[1]); trackG.add(m); boosts.push({ x: p[0], z: p[1], y: P.ys[i] }); }
  [12].concat(rampAt.map(i => i - 4)).forEach(i => addBoost(MAIN, i));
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
