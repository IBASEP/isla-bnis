(function(){
  /* ================= MUNDO 2: Valle BNIS (grande, para recorrer en moto) ================= */
  const w2g = new T.Group(); w2g.visible = false; scene.add(w2g);
  const W2 = { id: 'valle', circles: [], plats: [], cont: true, bound: 205, fog: [150, 560], coins: [], cm: null, fallY: -60, spawn: [0, 0, 8] };
  const smooth01 = t => { t = sat(t); return t * t * (3 - 2 * t); };
  const hillRaw = (x, z) => {
    const r = Math.hypot(x, z), fl = 1 - Math.exp(-(r * r) / 1500);
    const h = (6.2 * Math.sin(x * .021 + 1.3) * Math.cos(z * .018) + 4.4 * Math.sin((x + z) * .013 + .5) + 2.2 * Math.sin(x * .052) * Math.sin(z * .047)) * fl;
    return h + Math.pow(smooth01((r - 165) / 50), 2) * 34 + 3;
  };
  const RAMPS = [[40, -55, 2.2], [-70, -30, 1.1], [-95, 60, .2], [70, 80, 4.1], [20, 120, 3.3], [-30, -105, 5.4], [105, -20, 2.9], [-120, -5, 0.7]].map(a => ({ x: a[0], z: a[1], a: a[2], len: 15, w: 9, h: 3.8, base: hillRaw(a[0], a[1]) }));
  const rampH = (x, z) => { let m = -1e9; for (let i = 0; i < RAMPS.length; i++) { const r = RAMPS[i], dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 400) continue; const u = dx * Math.sin(r.a) + dz * Math.cos(r.a), v = dx * Math.cos(r.a) - dz * Math.sin(r.a); if (u >= 0 && u <= r.len && Math.abs(v) <= r.w / 2) m = Math.max(m, r.base + r.h * u / r.len); } return m; };
  W2.ground = (x, z) => Math.max(hillRaw(x, z), rampH(x, z));
  /* terreno */
  { const TS = 520, TN = coarse ? 110 : 160, tg = new T.PlaneGeometry(TS, TS, TN, TN); tg.rotateX(-Math.PI / 2);
    const pa = tg.attributes.position, col = new Float32Array(pa.count * 3), c = new T.Color(), cA = new T.Color('#7ddc6a'), cB = new T.Color('#4fbf5f'), cS = new T.Color('#f3e2a6'), cR = new T.Color('#aaa0c0'), cW = new T.Color('#ffffff');
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), h = hillRaw(x, z); pa.setY(i, h);
      const n = .5 + .5 * Math.sin(x * .09) * Math.sin(z * .083 + 1); c.copy(cA).lerp(cB, n * .8); if (h < 1.1) c.lerp(cS, sat((1.1 - h) / 2)); if (h > 14) c.lerp(cR, smooth01((h - 14) / 8)); if (h > 28) c.lerp(cW, smooth01((h - 28) / 6)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals();
    const tm = new T.Mesh(tg, new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad })); tm.receiveShadow = true; w2g.add(tm); }
  /* camino en bucle */
  const road2 = []; for (let i = 0; i <= 300; i++) { const t = i / 300 * TAU, r = 112 + 20 * Math.sin(2 * t + .7) + 11 * Math.sin(3 * t + 2); road2.push([Math.cos(t) * r * 1.12, Math.sin(t) * r * .92]); }
  { const ys = road2.map(p => W2.ground(p[0], p[1]) + .3);
    w2g.add(new T.Mesh(ribbon(road2, 6.2, ys, 0, i => (i >> 2) % 2 ? '#f2d98a' : '#f6e3a0'), vcMat));
    const lines = new T.Mesh(ribbon(road2, .14, ys.map(y => y + .04), 0, () => '#ffffff', i => i % 3 !== 0), vcMat); w2g.add(lines); }
  /* rampas */
  RAMPS.forEach(r => { const sh = new T.Shape(); sh.moveTo(0, -2); sh.lineTo(r.len, -2); sh.lineTo(r.len, r.h); sh.lineTo(0, 0); sh.closePath(); const geo = new T.ExtrudeGeometry(sh, { depth: r.w, bevelEnabled: false }); geo.translate(0, 0, -r.w / 2);
    const m = new T.Mesh(geo, M('#ff8a3d')); m.position.set(r.x, r.base, r.z); m.rotation.y = r.a - Math.PI / 2; m.castShadow = true; m.receiveShadow = true; w2g.add(m);
    const st = box(.5, .1, r.w, '#ffffff', w2g, 0, 0, 0); st.position.set(r.x + Math.sin(r.a) * (r.len - .4), r.base + r.h - .02, r.z + Math.cos(r.a) * (r.len - .4)); st.rotation.y = r.a - Math.PI / 2 + 0; st.castShadow = false; st.rotation.z = 0; });
  /* árboles y rocas instanciados */
  const nearRoad2 = (x, z, d) => { for (let i = 0; i < road2.length; i += 2) { const p = road2[i]; if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < d * d) return true; } return false; };
  const nearRamp = (x, z) => RAMPS.some(r => Math.hypot(x - (r.x + Math.sin(r.a) * 8), z - (r.z + Math.cos(r.a) * 8)) < 16);
  { const NT = coarse ? 260 : 420, trunkI = new T.InstancedMesh(new T.CylinderGeometry(.22, .32, 1.6, 6), M('#8a5a36'), NT), crownI = new T.InstancedMesh(flat(new T.ConeGeometry(1.5, 3.2, 7)), new T.MeshToonMaterial({ gradientMap: grad }), NT), crown2 = new T.InstancedMesh(flat(new T.IcosahedronGeometry(1.5, 1)), new T.MeshToonMaterial({ gradientMap: grad }), NT);
    const d = new T.Object3D(), gc = ['#2fbf71', '#27a862', '#3fd07f', '#58c25a'], pc = ['#ff9fc2', '#ffb3d1', '#ff8fb8', '#ffc4de'];
    let n = 0; for (let tr = 0; n < NT && tr < NT * 6; tr++) { const a = rnd() * TAU, r = 18 + Math.sqrt(rnd()) * 165, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearRoad2(x, z, 10) || nearRamp(x, z)) continue; if (Math.hypot(x - 15, z + 12) < 9) continue;
      const h = W2.ground(x, z), s = .8 + rnd() * .9, pink = rnd() > .75; d.position.set(x, h + .8 * s, z); d.rotation.set(0, rnd() * TAU, 0); d.scale.setScalar(s); d.updateMatrix(); trunkI.setMatrixAt(n, d.matrix);
      d.position.set(x, h + (pink ? 2.4 : 3) * s, z); d.updateMatrix(); (pink ? crown2 : crownI).setMatrixAt(n, d.matrix); (pink ? crownI : crown2).setMatrixAt(n, new T.Matrix4().makeScale(0, 0, 0));
      crownI.setColorAt(n, new T.Color(gc[(rnd() * gc.length) | 0])); crown2.setColorAt(n, new T.Color(pc[(rnd() * pc.length) | 0])); W2.circles.push({ x, z, r: .5 * s }); n++; }
    trunkI.count = crownI.count = crown2.count = n; [trunkI, crownI, crown2].forEach(m => { m.castShadow = true; m.frustumCulled = false; w2g.add(m); }); }
  { const NR = 90, rk = new T.InstancedMesh(flat(new T.DodecahedronGeometry(1, 0)), M('#aab3c5'), NR), d = new T.Object3D(); let n = 0;
    for (let tr = 0; n < NR && tr < 900; tr++) { const a = rnd() * TAU, r = 20 + rnd() * 170, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearRoad2(x, z, 9) || nearRamp(x, z)) continue; const s = .6 + rnd() * 1.8; d.position.set(x, W2.ground(x, z) + s * .3, z); d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); d.scale.set(s, s * .8, s); d.updateMatrix(); rk.setMatrixAt(n, d.matrix); if (s > 1.2) W2.circles.push({ x, z, r: s * .8 }); n++; }
    rk.count = n; rk.castShadow = true; rk.frustumCulled = false; w2g.add(rk); }
  /* nubes del valle */
  for (let i = 0; i < 18; i++) { const a = rnd() * TAU, r = 30 + rnd() * 190; cloud(Math.cos(a) * r, 45 + rnd() * 40, Math.sin(a) * r, 2 + rnd() * 2.5); w2g.add(clouds[clouds.length - 1].g); }
  /* carteles de habilidades a lo largo del camino */
  const SKILLS = [['React', 'framework principal'], ['PostgreSQL', 'PL/pgSQL, mi base de siempre'], ['PHP · Laravel', 'backend y reescritura del EDP'], ['FastAPI', 'API del sistema de EDPs'], ['JavaScript', 'jQuery, Ajax, HTML5 y CSS3'], ['Git · GitHub', 'GitFlow y GitLab'], ['Docker · Linux', 'entornos reproducibles'], ['Node.js · MongoDB', 'aprendiendo ahora']];
  SKILLS.forEach((s, k) => { const i = Math.floor(k * (road2.length - 1) / SKILLS.length) + 6, p = road2[i], q = road2[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, side = k % 2 ? 1 : -1, x = p[0] + nx * 11 * side, z = p[1] + nz * 11 * side, h = W2.ground(x, z);
    const g = new T.Group(); g.position.set(x, h, z); g.rotation.y = Math.atan2(-nx * side, -nz * side); w2g.add(g);
    [-2.7, 2.7].forEach(px => cyl(.14, .16, 4.4, '#8a5a36', g, px, 2.2, 0, 8)); box(6.4, 2.4, .25, '#fffaf0', g, 0, 4.3, 0);
    const tx = signTex(1024, 384, PAL[k % PAL.length], '#14213d', s[0], s[1], '#14213d'); plane(6.2, 2.3, tx, g, 0, 4.3, .14); plane(6.2, 2.3, tx, g, 0, 4.3, -.14, 0, Math.PI); W2.circles.push({ x: x - Math.cos(g.rotation.y) * 2.7, z: z + Math.sin(g.rotation.y) * 2.7, r: .35 }, { x: x + Math.cos(g.rotation.y) * 2.7, z: z - Math.sin(g.rotation.y) * 2.7, r: .35 }); });
  /* arco de bienvenida y portal de regreso */
  { const g = new T.Group(); g.position.set(0, W2.ground(0, -16), -16); w2g.add(g); [-6, 6].forEach(x => cyl(.3, .36, 7, '#35435f', g, x, 3.5, 0, 10)); box(13.4, 2.4, .5, '#1f2a6e', g, 0, 7.2, 0); plane(12.6, 2.1, signTex(1024, 170, '#1f2a6e', '#ffd23f', 'VALLE BNIS', 'recorre el mundo en moto', '#ffffff'), g, 0, 7.2, .27); W2.circles.push({ x: -6, z: -16, r: .5 }, { x: 6, z: -16, r: .5 }); }
  const portalB = makePortal('#ff8a3d', '#ffe58a', 'Volver a la isla'); w2g.add(portalB.g);
  { portalB.x = 22; portalB.z = 6; const gy = W2.ground(22, 6); portalB.y = gy + 2.7; portalB.g.position.set(22, portalB.y, 6); portalB.g.rotation.y = -Math.PI / 2 - .4; portalB.gy = gy; }
  /* monedas del valle */
  const coinsW2 = [];
  { let acc2 = 0; for (let i = 1; i < road2.length; i++) { const a = road2[i - 1], b = road2[i]; acc2 += Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc2 > 10) { acc2 = 0; coinsW2.push([b[0], W2.ground(b[0], b[1]) + 1.3, b[1]]); } } }
  RAMPS.forEach(r => { for (let k = 0; k < 5; k++) { const u = r.len + 3 + k * 3.2, x = r.x + Math.sin(r.a) * u, z = r.z + Math.cos(r.a) * u; coinsW2.push([x, r.base + r.h + 1.8 + Math.sin(k / 4 * Math.PI) * 2.2, z]); } });
  for (let n = 0, tr = 0; n < 40 && tr < 600; tr++) { const a = rnd() * TAU, r = 25 + rnd() * 160, x = Math.cos(a) * r, z = Math.sin(a) * r; if (W2.circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.2)) continue; coinsW2.push([x, W2.ground(x, z) + 1.3, z]); n++; }
  makeCoins(W2, coinsW2, w2g, 62);
  BYTES_TOTAL = W1.coins.length + W2.coins.length; setBytes();
  /* turbo en el camino del valle */
  const boosts2 = [20, 85, 150, 215, 270].map(i => ({ x: road2[i][0], z: road2[i][1] }));
  boosts2.forEach(b => { const m = new T.Mesh(new T.CircleGeometry(2.2, 20), new T.MeshBasicMaterial({ color: '#1fe0ff', transparent: true, opacity: .8 })); m.rotation.x = -Math.PI / 2; m.position.set(b.x, W2.ground(b.x, b.z) + .36, b.z); w2g.add(m); });
})
