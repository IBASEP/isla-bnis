  /* ================= MUNDO 2: Valle BNIS (grande, para recorrer en moto) ================= */
  const w2g = new T.Group(); w2g.visible = false; scene.add(w2g);
  const W2 = { id: 'valle', name: 'Valle BNIS', circles: [], plats: [], cont: true, bound: 124, fog: [110, 430], coins: [], cm: null, fallY: -60, spawn: [0, 0, 8], perch: [] };
  const smooth01 = t => { t = sat(t); return t * t * (3 - 2 * t); };
  /* camino en bucle, con subidas y bajadas */
  const road2 = [], roadH2 = []; for (let i = 0; i <= 300; i++) { const t = i / 300 * TAU, r = 68 + 10 * Math.sin(2 * t + .7) + 6 * Math.sin(3 * t + 2); road2.push([Math.cos(t) * r * 1.08, Math.sin(t) * r * .9]); roadH2.push(7 + 5.5 * Math.sin(t + .5) + 3 * Math.sin(2 * t + 1.7) + 1.4 * Math.sin(5 * t)); }
  const nearRd = (x, z) => { let b = 1e9, bi = 0; for (let i = 0; i < road2.length; i += 2) { const p = road2[i], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; bi = i; } } return { d: Math.sqrt(b), i: bi }; };
  /* montañas interiores, lago helado y rampas naturales */
  const PEAKS = [[-35, -24, 25, 9.5], [37, 27, 21, 8.5], [-8, 44, 27, 9.5], [22, -43, 19, 8], [-52, 22, 15, 7]];
  const LAKE = { x: -30, z: 4, r: 11 };
  const baseH = (x, z) => {
    const r = Math.hypot(x, z), fl = smooth01((r - 26) / 18);
    let h = 3 + fl * (4.6 * Math.sin(x * .05 + 1.3) * Math.cos(z * .043) + 3.2 * Math.sin((x + z) * .031 + .5) + 1.9 * Math.sin(x * .11) * Math.sin(z * .095));
    for (let k = 0; k < PEAKS.length; k++) { const p = PEAKS[k], d2 = (x - p[0]) ** 2 + (z - p[1]) ** 2; h += p[2] * Math.exp(-d2 / (2 * p[3] * p[3])); }
    const ld = Math.hypot(x - LAKE.x, z - LAKE.z); if (ld < LAKE.r + 9) { const lf = smooth01(1 - (ld - LAKE.r + 4) / 12); h = h * (1 - lf) + 0.7 * lf; }
    return h + Math.pow(smooth01((r - 98) / 28), 2) * 36;
  };
  const hillRaw = (x, z) => { const n = nearRd(x, z), k = smooth01((n.d - 7.5) / 17); if (k >= 1) return baseH(x, z); return roadH2[n.i] * (1 - k) + baseH(x, z) * k; };
  const RIDX = [20, 70, 120, 175, 225, 270];
  const RAMPS = RIDX.map(i => { const a = road2[i], b = road2[i + 1], hh = hillRaw(a[0], a[1]); return { x: a[0], z: a[1], a: Math.atan2(b[0] - a[0], b[1] - a[1]), len: 14, w: 9, h: 3.8, base: hh }; });
  const rampH = (x, z) => { let m = -1e9; for (let i = 0; i < RAMPS.length; i++) { const r = RAMPS[i], dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 400) continue; const u = dx * Math.sin(r.a) + dz * Math.cos(r.a), v = dx * Math.cos(r.a) - dz * Math.sin(r.a); if (u >= 0 && u <= r.len && Math.abs(v) <= r.w / 2) m = Math.max(m, r.base + r.h * u / r.len); } return m; };
  W2.ground = (x, z) => Math.max(hillRaw(x, z), rampH(x, z));
  /* terreno */
  { const TS = 300, TN = coarse ? 100 : 150, tg = new T.PlaneGeometry(TS, TS, TN, TN); tg.rotateX(-Math.PI / 2);
    const pa = tg.attributes.position, col = new Float32Array(pa.count * 3), c = new T.Color(), cA = new T.Color('#7ddc6a'), cB = new T.Color('#4fbf5f'), cS = new T.Color('#f3e2a6'), cR = new T.Color('#aaa0c0'), cW = new T.Color('#ffffff'), cI = new T.Color('#8fdcff'), cI2 = new T.Color('#d8f6ff'), cRd = new T.Color('#e7c98a');
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), h = hillRaw(x, z); pa.setY(i, h);
      const n = .5 + .5 * Math.sin(x * .09) * Math.sin(z * .083 + 1); c.copy(cA).lerp(cB, n * .8); if (h > 12) c.lerp(cR, smooth01((h - 12) / 7)); if (h > 23) c.lerp(cW, smooth01((h - 23) / 5));
      const ld = Math.hypot(x - LAKE.x, z - LAKE.z); if (ld < LAKE.r + 3) { c.lerp(cS, smooth01((LAKE.r + 3 - ld) / 3)); if (ld < LAKE.r - .5) c.copy(cI).lerp(cI2, .5 + .5 * Math.sin(x * .6 + z * .4)); }
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals();
    const tm = new T.Mesh(tg, new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad })); tm.receiveShadow = true; w2g.add(tm); }
  { const ys = road2.map((p, i) => roadH2[i] + .3);
    w2g.add(new T.Mesh(ribbon(road2, 6.2, ys, 0, i => (i >> 2) % 2 ? '#f2d98a' : '#f6e3a0'), vcMat));
    const lines = new T.Mesh(ribbon(road2, .14, ys.map(y => y + .04), 0, () => '#ffffff', i => i % 3 !== 0), vcMat); w2g.add(lines); }
  /* arcos de roca sobre el camino */
  [95, 205].forEach(i => { const a = road2[i], b = road2[i + 1], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz), nx = -tz / l, nz = tx / l, y = roadH2[i], g = new T.Group(); g.position.set(a[0], y, a[1]); g.rotation.y = Math.atan2(tx, tz); w2g.add(g);
    [-1, 1].forEach(sd => { const pl = mesh(flat(new T.DodecahedronGeometry(3.4, 0)), '#b9a8d0', g, sd * 6.4, 4.4, 0); pl.scale.set(1, 2.4, 1); W2.circles.push({ x: a[0] + nx * 6.4 * sd, z: a[1] + nz * 6.4 * sd, r: 3 }); });
    const lt = mesh(flat(new T.DodecahedronGeometry(3.2, 0)), '#c9b9de', g, 0, 10.4, 0); lt.scale.set(3.4, .9, 1.1); });
  /* rampas */
  RAMPS.forEach(r => { const sh = new T.Shape(); sh.moveTo(0, -2); sh.lineTo(r.len, -2); sh.lineTo(r.len, r.h); sh.lineTo(0, 0); sh.closePath(); const geo = new T.ExtrudeGeometry(sh, { depth: r.w, bevelEnabled: false }); geo.translate(0, 0, -r.w / 2);
    const m = new T.Mesh(geo, M('#ff8a3d')); m.position.set(r.x, r.base, r.z); m.rotation.y = r.a - Math.PI / 2; m.castShadow = true; m.receiveShadow = true; w2g.add(m);
    const st = box(.5, .1, r.w, '#ffffff', w2g, 0, 0, 0); st.position.set(r.x + Math.sin(r.a) * (r.len - .4), r.base + r.h - .02, r.z + Math.cos(r.a) * (r.len - .4)); st.rotation.y = r.a - Math.PI / 2 + 0; st.castShadow = false; st.rotation.z = 0; });
  /* árboles y rocas instanciados */
  const nearRoad2 = (x, z, d) => nearRd(x, z).d < d;
  const nearRamp = (x, z) => RAMPS.some(r => Math.hypot(x - (r.x + Math.sin(r.a) * 8), z - (r.z + Math.cos(r.a) * 8)) < 16);
  const inLake = (x, z, m) => Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + (m || 0);
  { const NT = coarse ? 190 : 300, trunkI = new T.InstancedMesh(new T.CylinderGeometry(.22, .32, 1.6, 6), M('#8a5a36'), NT), crownI = new T.InstancedMesh(flat(new T.ConeGeometry(1.5, 3.2, 7)), new T.MeshToonMaterial({ gradientMap: grad }), NT), crown2 = new T.InstancedMesh(flat(new T.IcosahedronGeometry(1.5, 1)), new T.MeshToonMaterial({ gradientMap: grad }), NT);
    const d = new T.Object3D(), gc = ['#2fbf71', '#27a862', '#3fd07f', '#58c25a'], pc = ['#ff9fc2', '#ffb3d1', '#ff8fb8', '#ffc4de'];
    let n = 0; for (let tr = 0; n < NT && tr < NT * 8; tr++) { const a = rnd() * TAU, r = 20 + Math.sqrt(rnd()) * 88, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearRoad2(x, z, 8) || nearRamp(x, z) || inLake(x, z, 3)) continue; if (Math.hypot(x - 15, z + 12) < 9) continue;
      const h = W2.ground(x, z); if (h > 16) continue; const s = .8 + rnd() * .9, pink = rnd() > .75; d.position.set(x, h + .8 * s, z); d.rotation.set(0, rnd() * TAU, 0); d.scale.setScalar(s); d.updateMatrix(); trunkI.setMatrixAt(n, d.matrix);
      d.position.set(x, h + (pink ? 2.4 : 3) * s, z); d.updateMatrix(); (pink ? crown2 : crownI).setMatrixAt(n, d.matrix); (pink ? crownI : crown2).setMatrixAt(n, new T.Matrix4().makeScale(0, 0, 0));
      crownI.setColorAt(n, new T.Color(gc[(rnd() * gc.length) | 0])); crown2.setColorAt(n, new T.Color(pc[(rnd() * pc.length) | 0])); W2.circles.push({ x, z, r: .5 * s }); if (W2.perch.length < 80 && !pink) W2.perch.push({ x, y: h + 4.5 * s - .3, z }); n++; }
    trunkI.count = crownI.count = crown2.count = n; [trunkI, crownI, crown2].forEach(m => { m.castShadow = true; m.frustumCulled = false; w2g.add(m); }); }
  { const NR = 70, rk = new T.InstancedMesh(flat(new T.DodecahedronGeometry(1, 0)), M('#aab3c5'), NR), d = new T.Object3D(); let n = 0;
    for (let tr = 0; n < NR && tr < 900; tr++) { const a = rnd() * TAU, r = 20 + rnd() * 92, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearRoad2(x, z, 9) || nearRamp(x, z) || inLake(x, z, 1)) continue; const s = .6 + rnd() * 1.8; d.position.set(x, W2.ground(x, z) + s * .3, z); d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); d.scale.set(s, s * .8, s); d.updateMatrix(); rk.setMatrixAt(n, d.matrix); if (s > 1.2) W2.circles.push({ x, z, r: s * .8 }); n++; }
    rk.count = n; rk.castShadow = true; rk.frustumCulled = false; w2g.add(rk); }
  /* nubes del valle */
  for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = 20 + rnd() * 110; cloud(Math.cos(a) * r, 52 + rnd() * 30, Math.sin(a) * r, 2 + rnd() * 2.5); w2g.add(clouds[clouds.length - 1].g); }
  /* carteles de habilidades a lo largo del camino */
  const SKILLS = [['React', 'framework principal'], ['PostgreSQL', 'PL/pgSQL, mi base de siempre'], ['PHP · Laravel', 'backend y reescritura del EDP'], ['FastAPI', 'API del sistema de EDPs'], ['JavaScript', 'jQuery, Ajax, HTML5 y CSS3'], ['Git · GitHub', 'GitFlow y GitLab'], ['Docker · Linux', 'entornos reproducibles'], ['Node.js · MongoDB', 'aprendiendo ahora']];
  SKILLS.forEach((s, k) => { const i = Math.floor(k * (road2.length - 1) / SKILLS.length) + 6, p = road2[i], q = road2[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, side = k % 2 ? 1 : -1, x = p[0] + nx * 10 * side, z = p[1] + nz * 10 * side, h = W2.ground(x, z);
    const g = new T.Group(); g.position.set(x, h, z); g.rotation.y = Math.atan2(-nx * side, -nz * side); w2g.add(g);
    [-2.7, 2.7].forEach(px => cyl(.14, .16, 4.4, '#8a5a36', g, px, 2.2, 0, 8)); box(6.4, 2.4, .25, '#fffaf0', g, 0, 4.3, 0);
    const tx = signTex(1024, 384, PAL[k % PAL.length], '#14213d', s[0], s[1], '#14213d'); plane(6.2, 2.3, tx, g, 0, 4.3, .14); plane(6.2, 2.3, tx, g, 0, 4.3, -.14, 0, Math.PI); W2.circles.push({ x: x - Math.cos(g.rotation.y) * 2.7, z: z + Math.sin(g.rotation.y) * 2.7, r: .35 }, { x: x + Math.cos(g.rotation.y) * 2.7, z: z - Math.sin(g.rotation.y) * 2.7, r: .35 }); });
  /* arco de bienvenida y portal de regreso */
  { const g = new T.Group(); g.position.set(0, W2.ground(0, -16), -16); w2g.add(g); [-6, 6].forEach(x => cyl(.3, .36, 7, '#35435f', g, x, 3.5, 0, 10)); box(13.4, 2.4, .5, '#1f2a6e', g, 0, 7.2, 0); plane(12.6, 2.1, signTex(1024, 170, '#1f2a6e', '#ffd23f', 'VALLE BNIS', 'recorre el mundo en moto', '#ffffff'), g, 0, 7.2, .27); W2.circles.push({ x: -6, z: -16, r: .5 }, { x: 6, z: -16, r: .5 }); }
  const portalB = makePortal('#ff8a3d', '#ffe58a', 'Volver a la isla'); w2g.add(portalB.g);
  { portalB.x = 22; portalB.z = 6; const gy = W2.ground(22, 6); portalB.y = gy + 2.7; portalB.g.position.set(22, portalB.y, 6); portalB.g.rotation.y = -Math.PI / 2 - .4; portalB.gy = gy; }
  /* monedas del valle */
  const coinsW2 = [];
  { let acc2 = 0; for (let i = 1; i < road2.length; i++) { const a = road2[i - 1], b = road2[i]; acc2 += Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc2 > 12) { acc2 = 0; coinsW2.push([b[0], roadH2[i] + 1.5, b[1]]); } } }
  RAMPS.forEach(r => { for (let k = 0; k < 5; k++) { const u = r.len + 3 + k * 3.2, x = r.x + Math.sin(r.a) * u, z = r.z + Math.cos(r.a) * u; coinsW2.push([x, r.base + r.h + 1.8 + Math.sin(k / 4 * Math.PI) * 2.2, z]); } });
  for (let n = 0, tr = 0; n < 28 && tr < 600; tr++) { const a = rnd() * TAU, r = 28 + rnd() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; if (W2.circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.2) || W2.ground(x, z) > 14) continue; coinsW2.push([x, W2.ground(x, z) + 1.3, z]); n++; }
  makeCoins(W2, coinsW2, w2g, 30);
  BYTES_TOTAL = W1.coins.length + W2.coins.length; setBytes();
  /* turbo en el camino del valle */
  const boosts2 = RIDX.map(i => i - 6).concat([40, 150]).map(i => ({ x: road2[i][0], z: road2[i][1] }));
  boosts2.forEach(b => { const m = new T.Mesh(new T.CircleGeometry(2.2, 20), new T.MeshBasicMaterial({ color: '#1fe0ff', transparent: true, opacity: .8 })); m.rotation.x = -Math.PI / 2; m.position.set(b.x, W2.ground(b.x, b.z) + .36, b.z); w2g.add(m); });
