  const WH = (() => {
    /* ====== JARDÍN BOTÁNICO (antes «Mi camino») · mapa a la mitad, pensado para recorrer y leer ====== */
    const LK = { x: 0, z: 14, a: 22, b: 24 }, DOME = { x: 0, z: -60 }, PLZ = 17;
    const bx = z => z < -6 ? 9 * Math.sin(2 * Math.PI * Math.min(1, (-6 - z) / 42)) * Math.sin(Math.PI * Math.min(1, (-6 - z) / 42)) : 0;
    const pts = []; for (let z = 66; z >= -44; z -= 2) pts.push([bx(z), z]);
    const RR = 104, cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = cum[cum.length - 1];
    const dirAt = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
    const at = d => { const i = Math.max(0, cum.findIndex(v => v >= d)); return { i, x: pts[i][0], z: pts[i][1], yw: dirAt(i) }; };
    /* perfil del puente: escalones de subida, arco de madera y escalones de bajada */
    const BR = { z0: 34, z1: -6, yb: 1.1, ya: 1.3, s0: 40, s1: -12, hw: 2.3 };
    const deckY = z => z > BR.s0 || z < BR.s1 ? null : z > BR.z0 ? BR.yb * (BR.s0 - z) / (BR.s0 - BR.z0) : z >= BR.z1 ? BR.yb + BR.ya * Math.sin(Math.PI * (BR.z0 - z) / (BR.z0 - BR.z1)) : BR.yb * (z - BR.s1) / (BR.z1 - BR.s1);
    const lakeE = (x, z) => ((x - LK.x) / LK.a) ** 2 + ((z - LK.z) / LK.b) ** 2;
    const base = (x, z) => {
      const dp = nearestPt(pts, x, z).d, dd = Math.hypot(x - DOME.x, z - DOME.z), st = Math.hypot(x, z - 60);
      let h = (2.4 * Math.sin(x * .05 + 2) * Math.cos(z * .045) + 1.4 * Math.sin((x - z) * .03)) * smooth((dp - 10) / 14) * smooth((dd - 24) / 8) * smooth((st - 18) / 8) * smooth((Math.sqrt(lakeE(x, z)) - 1.5) / .4);
      h -= 1.6 * smooth((1 - lakeE(x, z)) / .14);
      return h;
    };
    const hPhys = (x, z) => { const b = base(x, z), d = deckY(z); if (d === null) return b; const k = 1 - smooth((Math.abs(x) - BR.hw) / .5); return b + (d - b) * k; };
    const W6 = mkMini('historia', 'Jardín Botánico', { R: RR, spawn: [0, 0, 56], yaw: Math.PI, skyTop: '#62b9ff', skyBot: '#fff0d4', h: hPhys, hv: base,
      col: (c, x, z, h, r) => { const n = .5 + .5 * Math.sin(x * .13) * Math.cos(z * .11 + 1); c.set('#86d968').lerp(new T.Color('#62c158'), n); if (h > 1.8) c.lerp(new T.Color('#b9ee82'), sat((h - 1.8) / 3));
        const e = lakeE(x, z); if (e < 1.18) { const k = sat((1.18 - e) / .12); c.lerp(new T.Color(h < -.9 ? '#2d8a8f' : '#c9b98a'), k * (h < -.9 ? .9 : .6)); }
        const ds = Math.hypot((x) / 15, (z - 58) / 14); if (ds < 1) { c.lerp(new T.Color(n > .5 ? '#b98e5b' : '#a98150'), sat((1 - ds) / .35)); }
        const dp = Math.hypot(x - DOME.x, z - DOME.z); if (dp < PLZ + 3) c.lerp(new T.Color('#e8e6dc'), sat((PLZ + 3 - dp) / 3));
        if (r > 84) mix(c, '#62c158', '#2f8f4e', (r - 84) / 18); } });
    W6.color = '#ffb35c'; W6.msg = 'Jardín Botánico: cruza el puente y sigue el sendero, cada letrero es una etapa'; const g = W6.grp, rg = mkRng2(31);
    /* instancias (árboles, flores): pocas llamadas de dibujo */
    const dum = new T.Object3D(), tmpC = new T.Color();
    const inst = (geo, n, fn, shadow) => { const m = new T.InstancedMesh(geo, new T.MeshToonMaterial({ gradientMap: grad }), n); for (let i = 0; i < n; i++) { fn(i, dum, tmpC); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); m.setColorAt(i, tmpC); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.castShadow = !!shadow; m.receiveShadow = false; m.frustumCulled = false; g.add(m); return m; };
    const nearPath = (x, z, d) => nearestPt(pts, x, z).d < d;
    const inLake = (x, z, k) => lakeE(x, z) < k;
    /* ---- camino de tierra (inicio) y camino de concreto blanco ---- */
    { const dp = pts.filter(p => p[1] >= 38), wp = pts.filter(p => p[1] <= -10);
      g.add(new T.Mesh(ribbon(dp, 2.5, dp.map(() => .07), 0, i => i % 2 ? '#a07844' : '#ad8450'), vcMat));
      g.add(new T.Mesh(ribbon(wp, 2.7, wp.map(() => .09), 0, i => (i >> 1) % 2 ? '#f7f5ee' : '#efece2'), vcMat));
      [1, -1].forEach(sg => { const ed = wp.map((p, i) => { const a = wp[Math.max(0, i - 1)], b = wp[Math.min(wp.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] + (-dz / l) * 2.85 * sg, p[1] + (dx / l) * 2.85 * sg]; }); g.add(new T.Mesh(ribbon(ed, .22, ed.map(() => .22), .2, () => '#d8d5c8'), vcMat)); }); }
    /* ---- plaza y cúpula de concreto blanco ---- */
    { const pz = new T.Mesh(new T.CircleGeometry(PLZ, 56), new T.MeshToonMaterial({ color: '#f4f2ea', gradientMap: grad })); pz.rotation.x = -Math.PI / 2; pz.position.set(DOME.x, .1, DOME.z); pz.receiveShadow = true; g.add(pz);
      const rg2 = new T.Mesh(new T.RingGeometry(PLZ - 2.2, PLZ - 1.8, 56), new T.MeshBasicMaterial({ color: '#d6d2c2', side: T.DoubleSide })); rg2.rotation.x = -Math.PI / 2; rg2.position.set(DOME.x, .12, DOME.z); g.add(rg2);
      const dg = new T.Group(); dg.position.set(DOME.x, .1, DOME.z); g.add(dg);
      cyl(7.2, 7.6, .5, '#fbfaf5', dg, 0, .25, 0, 40); cyl(6.6, 6.6, .1, '#e9e6d9', dg, 0, .55, 0, 40);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, cx = Math.cos(a) * 5.6, cz = Math.sin(a) * 5.6; cyl(.42, .5, 5.6, '#fbfaf5', dg, cx, 3.3, cz, 12); cyl(.6, .6, .3, '#e3e0d2', dg, cx, .7, cz, 12); cyl(.6, .6, .3, '#e3e0d2', dg, cx, 6.2, cz, 12); walkCol(W6, DOME.x + cx, DOME.z + cz, .62); }
      const tor = mesh(new T.TorusGeometry(5.6, .36, 8, 40), '#fbfaf5', dg, 0, 6.3, 0); tor.rotation.x = Math.PI / 2;
      mesh(new T.SphereGeometry(6.1, 36, 16, 0, TAU, 0, Math.PI / 2), '#ffffff', dg, 0, 6.4, 0).scale.y = .78;
      cyl(.5, .8, .8, '#f1eee2', dg, 0, 11.3, 0, 12); sph(.55, '#ffd23f', dg, 0, 12.1, 0, 10, 8);
      const hs = pill('✦ CENTRO DE MUNDOS ✦', '#ffb35c'); hs.position.set(DOME.x, 15.6, DOME.z); hs.scale.set(11, 2.6, 1); g.add(hs); W6.hubSign = hs; }
    /* ---- laguna: agua, muro de roca, nenúfares, patos ---- */
    const wat = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: '#4bc4cf', transparent: true, opacity: .84, depthWrite: false })); wat.rotation.x = -Math.PI / 2; wat.scale.set(LK.a + .8, LK.b + .8, 1); wat.position.set(LK.x, -.18, LK.z); wat.scale.set(LK.a + .8, 1, 1); g.add(wat);
    wat.rotation.set(-Math.PI / 2, 0, 0); wat.scale.set(LK.a + .8, LK.b + .8, 1);
    const wat2 = new T.Mesh(new T.RingGeometry(.35, .98, 48), new T.MeshBasicMaterial({ color: '#c9f5f2', transparent: true, opacity: .25, depthWrite: false, side: T.DoubleSide })); wat2.rotation.x = -Math.PI / 2; wat2.scale.set(LK.a, LK.b, 1); wat2.position.set(LK.x, -.15, LK.z); g.add(wat2);
    { const ring = []; const ST = 76; for (let i = 0; i < ST; i++) { const t = i / ST * TAU, x = LK.x + Math.sin(t) * (LK.a + 1.3), z = LK.z + Math.cos(t) * (LK.b + 1.3); if (Math.abs(x) < 4.4 && (z > LK.z + 20 || z < LK.z - 20)) continue; ring.push([x, z, t]); }
      inst(new T.DodecahedronGeometry(1, 0), ring.length, (i, d, c) => { const [x, z, t] = ring[i], s = 1 + rg() * .5; d.position.set(x, .35 + rg() * .2, z); d.rotation.set(rg(), t, rg()); d.scale.set(1.35 * s, .95 * s, 1.1 * s); c.set(['#9a9a96', '#aaa9a2', '#8d8d8a', '#b8b6ac'][i % 4]); }, true);
      ring.forEach(r => walkCol(W6, r[0], r[1], 1.25)); }
    /* nenúfares y flores de loto */
    inst(new T.CylinderGeometry(1, 1, .05, 10), 34, (i, d, c) => { let x, z, k = 0; do { x = LK.x + (rg() * 2 - 1) * (LK.a - 2); z = LK.z + (rg() * 2 - 1) * (LK.b - 2); } while ((lakeE(x, z) > .78 || Math.abs(x) < 4.2) && k++ < 40); d.position.set(x, -.1, z); d.rotation.set(0, rg() * 6, 0); const s = .6 + rg() * .5; d.scale.set(s, 1, s); c.set(i % 3 ? '#4cae55' : '#3f9b4b'); });
    inst(new T.SphereGeometry(.34, 8, 6), 16, (i, d, c) => { let x, z, k = 0; do { x = LK.x + (rg() * 2 - 1) * (LK.a - 3); z = LK.z + (rg() * 2 - 1) * (LK.b - 3); } while ((lakeE(x, z) > .7 || Math.abs(x) < 4.6) && k++ < 40); d.position.set(x, .08, z); d.rotation.set(0, 0, 0); d.scale.set(1, .8, 1); c.set(i % 2 ? '#ffb3d6' : '#fff4fb'); });
    /* patos */
    const ducks = []; for (let i = 0; i < 7; i++) { const dk = new T.Group(); sph(.34, '#fffdf4', dk, 0, .22, 0, 8, 6).scale.set(1, .8, 1.35); sph(.2, i % 3 ? '#2f7d4f' : '#fffdf4', dk, 0, .62, .32, 8, 6); box(.14, .07, .22, '#ffa43a', dk, 0, .6, .55); sph(.07, '#14213d', dk, .1, .68, .42, 5, 4); sph(.07, '#14213d', dk, -.1, .68, .42, 5, 4); box(.2, .1, .3, '#f1ead0', dk, 0, .3, -.5); g.add(dk); ducks.push({ g: dk, a: rg() * TAU, rx: 6 + rg() * 13, rz: 7 + rg() * 15, sp: (.05 + rg() * .07) * (i % 2 ? 1 : -1), ph: rg() * 6 }); }
    /* ---- escalones de concreto y puente de madera con barandas ---- */
    { const sg = new T.Group(); g.add(sg);
      const stairs = (zA, zB, up) => { const n = 9; for (let i = 0; i < n; i++) { const z0 = zA + (zB - zA) * i / n, z1 = zA + (zB - zA) * (i + 1) / n, y = BR.yb * (up ? (i + .65) : (n - i - .35)) / n; box(BR.hw * 2 + .6, y, Math.abs(z1 - z0) + .02, i % 2 ? '#d9d6cb' : '#e6e3d8', sg, 0, y / 2, (z0 + z1) / 2); } [-1, 1].forEach(s => { const wall = box(.7, BR.yb + .5, Math.abs(zB - zA), '#cfccbf', sg, s * (BR.hw + .6), (BR.yb + .5) / 2 - .1, (zA + zB) / 2); wall.rotation.x = 0; }); };
      stairs(BR.s0, BR.z0, true); stairs(BR.z1, BR.s1, false);
      const N = 40, dz = (BR.z0 - BR.z1) / N;
      for (let i = 0; i < N; i++) { const za = BR.z0 - dz * i, zb = za - dz, ya = deckY(za), yb = deckY(zb), L2 = Math.hypot(dz, yb - ya) + .03, pl = box(BR.hw * 2 + .2, .34, L2, i % 2 ? '#a9753f' : '#b7824a', sg, 0, (ya + yb) / 2 - .17, (za + zb) / 2); pl.rotation.x = Math.atan2(yb - ya, dz); }
      [-1, 1].forEach(s => { for (let i = 0; i <= N; i += 2) { const z = BR.z0 - dz * i, y = deckY(z); cyl(.11, .13, 1.15, '#7e5230', sg, s * (BR.hw + .05), y + .55, z, 7); if (i < N) { const z2 = z - dz * 2, y2 = deckY(z2), r = box(.16, .16, Math.hypot(dz * 2, y2 - y) + .05, '#8c5d34', sg, s * (BR.hw + .05), (y + y2) / 2 + 1.05, (z + z2) / 2); r.rotation.x = Math.atan2(y2 - y, dz * 2); const r2 = box(.1, .1, Math.hypot(dz * 2, y2 - y) + .05, '#8c5d34', sg, s * (BR.hw + .05), (y + y2) / 2 + .55, (z + z2) / 2); r2.rotation.x = r.rotation.x; } }
        for (let z = BR.z0 + 1; z >= BR.z1 - 1; z -= 1.2) walkCol(W6, s * (BR.hw + .16), z, .4); });
      /* pilotes bajo el puente */
      for (let z = BR.z0 - 4; z > BR.z1; z -= 7) [-1, 1].forEach(s => { const y = deckY(z); cyl(.2, .24, y + 1.8, '#6b4526', sg, s * 1.9, (y - 1.8) / 2 - .2, z, 8); });
      /* barandas de los escalones */
      [[BR.s0, BR.z0], [BR.z1, BR.s1]].forEach(([za, zb]) => [-1, 1].forEach(s => { for (let z = Math.min(za, zb); z <= Math.max(za, zb); z += 1.5) walkCol(W6, s * (BR.hw + .6), z, .5); })); }
    /* ---- sauce llorón junto al inicio del puente ---- */
    const strands = [];
    { const wx = -12, wz = 44, wg = new T.Group(); wg.position.set(wx, W6.ground(wx, wz), wz); g.add(wg);
      cyl(.7, 1.1, 5.2, '#6f4a2a', wg, 0, 2.6, 0, 10); const lean = cyl(.5, .7, 3.4, '#6f4a2a', wg, .9, 6, 0, 8); lean.rotation.z = -.35; walkCol(W6, wx, wz, 1.2);
      [[0, 8.2, 0, 4.8], [2.6, 7.4, 1.2, 3.4], [-2.2, 7.6, -1, 3.6], [1, 9, -2, 3], [-1, 8.6, 2.2, 3.2]].forEach(q => sph(q[3], '#4fb866', wg, q[0], q[1], q[2], 10, 8).scale.y = .7);
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rg() * .3, rr0 = 2.6 + rg() * 3.2, len = 4.6 + rg() * 2.6, st = box(.07, len, .07, i % 2 ? '#59c27a' : '#6fd08a', wg, Math.cos(a) * rr0, 7.4 - len / 2 + rg() * .6, Math.sin(a) * rr0); st.castShadow = false; strands.push({ m: st, ph: rg() * 6, len, y: st.position.y }); } }
    /* ---- árboles: bosque (coníferas, caducos) y flores en el pasto ---- */
    { const trees = []; for (let k = 0; k < 360 && trees.length < (coarse ? 70 : 120); k++) { const a = rg() * TAU, r = 12 + rg() * 86, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearPath(x, z, 12) || inLake(x, z, 1.5) || Math.hypot(x - DOME.x, z - DOME.z) < PLZ + 4 || Math.hypot(x + 12, z - 44) < 8 || Math.hypot(x, z - 58) < 20) continue; if (r < 44 && rg() < .55) continue; trees.push([x, z, .8 + rg() * .9, rg() < .6]); }
      const co = trees.filter(t => t[3]), de = trees.filter(t => !t[3]);
      inst(new T.CylinderGeometry(.3, .4, 2.2, 6), trees.length, (i, d, c) => { const t = trees[i]; d.position.set(t[0], W6.ground(t[0], t[1]) + 1.1 * t[2], t[1]); d.rotation.set(0, 0, 0); d.scale.set(t[2], t[2], t[2]); c.set('#7a5230'); });
      inst(new T.ConeGeometry(2.1, 3.4, 8), co.length, (i, d, c) => { const t = co[i]; d.position.set(t[0], W6.ground(t[0], t[1]) + 3.1 * t[2], t[1]); d.rotation.set(0, i, 0); d.scale.set(t[2], t[2], t[2]); c.set(['#2d8a55', '#26784a', '#349c5f'][i % 3]); }, true);
      inst(new T.ConeGeometry(1.5, 2.6, 8), co.length, (i, d, c) => { const t = co[i]; d.position.set(t[0], W6.ground(t[0], t[1]) + 5.2 * t[2], t[1]); d.rotation.set(0, i, 0); d.scale.set(t[2], t[2], t[2]); c.set(['#2d8a55', '#26784a', '#349c5f'][i % 3]); });
      inst(new T.SphereGeometry(2, 9, 7), de.length, (i, d, c) => { const t = de[i]; d.position.set(t[0], W6.ground(t[0], t[1]) + 3.6 * t[2], t[1]); d.rotation.set(0, 0, 0); d.scale.set(t[2] * 1.15, t[2], t[2] * 1.15); c.set(['#56d27a', '#3fbf6a', '#7be08a', '#f3a8c8'][i % 4]); }, true);
      trees.forEach(t => walkCol(W6, t[0], t[1], .5 * t[2])); }
    { const FL = [], n = coarse ? 220 : 420; for (let k = 0; k < 1200 && FL.length < n; k++) { const a = rg() * TAU, r = 4 + rg() * 88, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearestPt(pts, x, z).d < 3.6 || inLake(x, z, 1.35) || Math.hypot(x - DOME.x, z - DOME.z) < PLZ + .5 || Math.hypot(x, z - 58) < 14) continue; FL.push([x, z, k]); }
      inst(new T.SphereGeometry(.2, 6, 5), FL.length, (i, d, c) => { const f = FL[i]; d.position.set(f[0], W6.ground(f[0], f[1]) + .45, f[1]); d.rotation.set(0, 0, 0); d.scale.set(1, .8, 1); c.set(['#ff7eb6', '#ffd23f', '#ffffff', '#8b7bff', '#ff9a4d', '#ff5a7a'][i % 6]); });
      inst(new T.CylinderGeometry(.03, .03, .45, 4), FL.length, (i, d, c) => { const f = FL[i]; d.position.set(f[0], W6.ground(f[0], f[1]) + .22, f[1]); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); c.set('#3fa968'); }); }
    /* rocas sueltas */
    for (let k = 0; k < 8; k++) { const a = rg() * TAU, r = 18 + rg() * 60, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearPath(x, z, 8) || inLake(x, z, 1.6) || Math.hypot(x - DOME.x, z - DOME.z) < PLZ + 3) continue; const rk = mesh(flat(new T.DodecahedronGeometry(.9 + rg() * .8, 0)), '#aab3c5', g, x, W6.ground(x, z) + .3, z); rk.scale.y = .8; walkCol(W6, x, z, 1); }
    /* macetas con flores y bancas a lo largo del camino */
    { const pot = (x, z, col) => { const pg = new T.Group(); pg.position.set(x, W6.ground(x, z), z); g.add(pg); cyl(.55, .4, .7, '#c26a3c', pg, 0, .35, 0, 10); cyl(.5, .5, .08, '#4a2f1b', pg, 0, .7, 0, 10); [[0, 0], [.22, .1], [-.2, .15], [.05, -.25]].forEach((q, i) => { cyl(.025, .025, .5, '#3fa968', pg, q[0], .95, q[1], 4); sph(.17, i % 2 ? col : '#ffd23f', pg, q[0], 1.2 + (i % 2) * .1, q[1], 7, 5); }); walkCol(W6, x, z, .55); };
      const bench = (x, z, yaw) => { const bg2 = new T.Group(); bg2.position.set(x, W6.ground(x, z), z); bg2.rotation.y = yaw; g.add(bg2); [-.9, .9].forEach(s => box(.14, .5, .8, '#6b4a2b', bg2, s, .25, 0)); box(2.2, .1, .8, '#b98348', bg2, 0, .55, 0); box(2.2, .5, .1, '#b98348', bg2, 0, .95, -.38); walkCol(W6, x, z, 1.1); };
      const col = ['#ff7eb6', '#ffffff', '#ff9a4d', '#c28bff'];
      for (let k = 0; k < 8; k++) { const s = at(78 + k * 4.6), nx = Math.cos(s.yw), nz = -Math.sin(s.yw); [-1, 1].forEach(sd => { if ((k + (sd > 0 ? 0 : 1)) % 2) pot(s.x + nx * 3.5 * sd, s.z + nz * 3.5 * sd, col[(k + (sd > 0 ? 1 : 0)) % 4]); }); }
      [[-5, 12], [5, 8]].forEach(q => { const s = at(L - 8 + q[1] * 0), nx = Math.cos(s.yw), nz = -Math.sin(s.yw); void s; });
      { const s1 = at(88), s2 = at(L - 20); [[s1, 1], [s1, -1], [s2, 1], [s2, -1]].forEach(([s, sd]) => bench(s.x + Math.cos(s.yw) * 4.6 * sd, s.z - Math.sin(s.yw) * 4.6 * sd, s.yw + (sd > 0 ? -Math.PI / 2 : Math.PI / 2))); }
      [[-6, 52], [6, 54], [-5, 63], [7, 46]].forEach(q => pot(q[0] - 6 * (q[0] > 0 ? 0 : 0), q[1], col[Math.abs(q[0] + q[1]) % 4 | 0])); }
    /* muro de concreto del inicio + retrato (primer letrero con mi foto) */
    { const wg = new T.Group(); wg.position.set(14, 0, 54); wg.rotation.y = -.5; g.add(wg); wg.position.y = W6.ground(14, 54); box(15, 2.8, .9, '#d3d0c4', wg, 0, 1.4, 0); box(15.4, .3, 1.2, '#e6e3d8', wg, 0, 2.9, 0); for (let i = -3; i <= 3; i++) box(.18, 2.4, 1, '#c3c0b3', wg, i * 2.1, 1.3, 0); for (let i = -3; i <= 3; i++) walkCol(W6, 14 + Math.cos(.5) * i * 2.1, 54 + Math.sin(.5) * i * 2.1, 1.25);
      const px = 8.6, pz = 51, pg = new T.Group(); pg.position.set(px, W6.ground(px, pz), pz); pg.rotation.y = Math.atan2(-7, 9); g.add(pg);
      [-1.8, 1.8].forEach(sd => cyl(.13, .16, 3.2, '#6b4a2b', pg, sd, 1.6, -.1, 8)); box(4.5, 4.6, .35, '#ffc21a', pg, 0, 3.4, 0); box(4.1, 4.2, .2, '#14213d', pg, 0, 3.4, .16);
      const pm = new T.Mesh(new T.PlaneGeometry(3.8, 4.05), new T.MeshBasicMaterial({ color: '#cfd6e6' })); pm.position.set(0, 3.4, .27); pg.add(pm); new T.TextureLoader().load(FOTO, tx => { pm.material.map = tx; pm.material.color.set('#ffffff'); pm.material.needsUpdate = true; });
      const lb = new T.Sprite(new T.SpriteMaterial({ map: signTex(1024, 300, '#ffb35c', '#14213d', 'Bastián Ibaceta', 'Ingeniero en Informática', '#14213d'), transparent: true, depthWrite: false, fog: false })); lb.position.set(0, 6.5, 0); lb.scale.set(7.2, 2.1, 1); pg.add(lb); walkCol(W6, px, pz, 2.4);
      spotOf(W6, '__perfil', px, pz, 8, 'Conocer mi historia', () => perfilModal()); W6.photoAt = { x: px, z: pz }; }
    { const g0 = stand(W6, -7.5, 57, Math.atan2(7.5, 6), 6.6, 2.5, 2.2, '#ffb35c', '#14213d', 'JARDÍN BOTÁNICO', 'cruza el puente: cada letrero es una etapa'); void g0; walkCol(W6, -7.5, 57, .5); }
    /* ---- estaciones: letreros bajos y de cara al camino ---- */
    const props = { cap: (gg) => { cyl(.55, .62, .6, '#14213d', gg, 0, 4.15, 0, 14); box(2.1, .18, 2.1, '#14213d', gg, 0, 4.55, 0).rotation.y = .4; sph(.16, '#ffd23f', gg, .95, 4.3, .95, 8, 6); }, dev: (gg) => { box(2.2, 1.4, .16, '#1b2440', gg, 0, 4.4, 0); plane(2, 1.2, signTex(256, 150, '#0e1530', '#7ff0b8', '</>', null, null), gg, 0, 4.4, .1); box(.16, .4, .16, '#35435f', gg, 0, 3.55, 0); }, coin: (gg) => { const c = cyl(.9, .9, .18, '#ffc21a', gg, 0, 4.4, 0, 24); c.rotation.order = 'YXZ'; c.rotation.x = Math.PI / 2; gg.userData.spin = c; }, crates: (gg) => { box(1.1, .9, 1.1, '#c9a36b', gg, -.7, 3.75, 0); box(1.1, .9, 1.1, '#b98e57', gg, .7, 3.75, 0); box(1.1, .9, 1.1, '#d6b27c', gg, 0, 4.65, 0); }, board: (gg) => { box(2.6, 1.5, .16, '#2c5c43', gg, 0, 4.4, 0); plane(2.4, 1.35, signTex(256, 150, '#2c5c43', '#ffffff', 'Informática', null, null), gg, 0, 4.4, .1); }, flag: (gg) => { cyl(.06, .06, 2.7, '#cfd6e6', gg, 0, 4.9, 0, 6); plane(1.4, .85, signTex(256, 150, '#8b7bff', '#ffffff', 'IET', null, null), gg, .72, 5.8, 0); plane(1.4, .85, signTex(256, 150, '#8b7bff', '#ffffff', 'IET', null, null), gg, .72, 5.8, 0, 0, Math.PI); } };
    const spinners = [];
    HIST.forEach((h, k) => { const s = at(72 + k * 5.6), side = k % 2 ? -1 : 1, lx = Math.cos(s.yw) * side, lz = -Math.sin(s.yw) * side, x = s.x + lx * 6.3, z = s.z + lz * 6.3;
      const fx = -lx * .5 - Math.sin(s.yw) * .85, fz = -lz * .5 - Math.cos(s.yw) * .85, gg = stand(W6, x, z, Math.atan2(fx, fz), 6.4, 2.9, 2.3, h.col, h.fg, h.tag, [h.cg, h.co]); props[h.prop](gg); if (gg.userData.spin) spinners.push(gg.userData.spin);
      walkCol(W6, x, z, .5); spotOf(W6, '__hist' + k, x, z, 6.5, h.t, () => histModal(h)); const bd = cyl(2.4, 2.7, .1, h.col, g, x, W6.ground(x, z) + .1, z, 24); bd.castShadow = false; });
    /* final: arco HOY, competencias y contacto, a la entrada de la plaza */
    { const e = at(L - 2), gg = new T.Group(); gg.position.set(e.x, 0, e.z); gg.rotation.y = e.yw; g.add(gg); [-1, 1].forEach(sd => cyl(.26, .3, 6.2, '#35435f', gg, sd * 3.8, 3.1, 0, 10)); box(8.6, 1.9, .45, '#ff8a3d', gg, 0, 6.4, 0); plane(8.1, 1.65, signTex(1024, 220, '#ff8a3d', '#ffffff', 'HOY', 'y lo que viene...', '#14213d'), gg, 0, 6.4, .25);
      const COMP = [['Excel avanzado', 'Power BI', 'KPIs e indicadores', 'Análisis de costos', 'Planificación de abastecimiento', 'Mejora continua'], ['SQL · PostgreSQL', 'Python · FastAPI', 'React · JavaScript', 'PHP · Laravel', 'Git · Docker · Linux', 'Inglés B1']];
      const ctx2 = ctex(1024, 640, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#14213d'; rr(x, 4, 4, w - 8, h - 8, 44); x.fill(); x.fillStyle = '#ffd23f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(80, 700); x.fillText('COMPETENCIAS', w / 2, 84);
        x.textAlign = 'left'; COMP.forEach((c, ci) => c.forEach((t, i) => { const yy = 188 + i * 62; x.fillStyle = '#ffd23f'; x.font = F(40, 700); x.fillText('▸', 38 + ci * 500, yy); x.fillStyle = '#ffffff'; fit(x, t, 400, 42, 600); x.fillText(t, 84 + ci * 500, yy); }));
        x.textAlign = 'center'; x.fillStyle = '#9ad8ff'; fit(x, 'Docencia · coordinación académica · gestión de equipos', w * .9, 38, 500); x.fillText('Docencia · coordinación académica · gestión de equipos', w / 2, 588); });
      { const cx = e.x + 12.5, cz = e.z + 4, cg = new T.Group(); cg.position.set(cx, W6.ground(cx, cz), cz); cg.rotation.y = Math.atan2(-.55, .9); g.add(cg);
        [-1, 1].forEach(sd => cyl(.14, .16, 4.4, '#35435f', cg, sd * 3.0, 2.2, 0, 8)); box(6.6, 4.2, .26, '#ffd23f', cg, 0, 3.6, 0); plane(6.3, 3.94, ctx2, cg, 0, 3.6, .15); plane(6.3, 3.94, ctx2, cg, 0, 3.6, -.15, 0, Math.PI); walkCol(W6, cx, cz, 1.2);
        spotOf(W6, '__comp', cx, cz, 7, 'Ver mis competencias', () => openModal('<span class="tag">Competencias</span><h2>Lo que sé hacer</h2><ul class="chips">' + COMP.flat().map(t => '<li>' + t + '</li>').join('') + '</ul><p class="sub" style="margin-top:12px">Docencia, coordinación académica y gestión de equipos.</p><div class="mrow"><button class="btn pri" type="button" id="cOk" data-focus>Seguir recorriendo</button></div>', r => { $('#cOk', r).addEventListener('click', closeModal); })); }
      { const kx = e.x - 12.5, kz = e.z + 4; const kg = stand(W6, kx, kz, Math.atan2(.55, .9), 6.2, 2.6, 2.4, '#2fd08a', '#14213d', 'CONTACTO', 'escríbeme desde el formulario');
        box(2.0, 1.3, 1.1, '#fff3d6', kg, 0, .8, 1.0); box(2.0, .1, 1.15, '#e63946', kg, 0, 1.5, 1.0); walkCol(W6, kx, kz, .6);
        const kb = pill('Contáctame', '#2fd08a'); kb.position.set(0, 5.1, 0); kb.scale.set(4.6, 1.2, 1); kg.add(kb);
        spotOf(W6, '__contact', kx, kz, 7, 'Contáctame', () => contactModal()); } }
    W6.pts = pts; W6.L = L; W6.at = at; W6.dirAt = dirAt; W6.dome = { x: DOME.x, z: DOME.z, R: PLZ }; W6.verSpot = { x: -26, z: 40, yaw: Math.atan2(26, 12) }; W6.deckY = deckY;
    addTick(W6, (t, dt) => { spinners.forEach(s => { s.rotation.y = t * 1.6; }); strands.forEach(s => { s.m.rotation.z = Math.sin(t * .9 + s.ph) * .08; s.m.rotation.x = Math.cos(t * .7 + s.ph) * .06; });
      ducks.forEach(d => { d.a += d.sp * dt; const x = LK.x + Math.cos(d.a) * d.rx, z = LK.z + Math.sin(d.a) * d.rz; d.g.position.set(x, -.12 + Math.sin(t * 2 + d.ph) * .03, z); d.g.rotation.y = Math.atan2(-Math.sin(d.a) * d.rx * Math.sign(d.sp), Math.cos(d.a) * d.rz * Math.sign(d.sp)) + (d.sp < 0 ? Math.PI : 0) * 0; }); });
    return W6;
  })();
