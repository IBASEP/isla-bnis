  const PK = { N: 35, R: ISLG + 3.0, th0: 0, y0: 1.1, yN: 28.5, pads: [] };
  const coinsW1 = [];
  const cpFlags = [];
  const KD = ('pppbpsmppLbsdpompmpbtpsLdpbpmospt' + 'ppp').split('');
  const BEAM_L = { 3: 6.5, 10: 7.5, 18: 8.5, 25: 7.0 }, ROT_L = 6.2, CPI = [8, 17, 26, 34];
  const MVS = { 6: { rad: 1, amp: 1.8, sp: .9 }, 16: { rad: 0, amp: 1.7, sp: 1.2 }, 27: { rad: 1, amp: 2.0, sp: 1.5 } };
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
        const L = k === 'b' ? BEAM_L[i] : ROT_L, w = k === 't' ? 1.4 : i === 18 ? .95 : 1.15;
        pl = mkBeam(x, z, tp, L, w, psi, k === 't' ? '#ff6bd6' : '#ffb25c', k === 't' ? (i === 19 ? .5 : -.42) : 0); pl.idx = i;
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

