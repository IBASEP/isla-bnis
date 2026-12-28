  /* snapshot de todo lo que pertenece a la isla (se oculta en el mundo 2) */
  const w1Objs = scene.children.filter(o => o !== hero && !o.isLight && o !== sun.target && o !== starPts);

  /* ================= monedas (bytes) ================= */
  const coinGeo = new T.BoxGeometry(.66, .86, .05);
  const pageTex = (() => { const c = document.createElement('canvas'); c.width = 132; c.height = 172; const x = c.getContext('2d'); x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 132, 172); x.strokeStyle = '#6aa8ff'; x.lineWidth = 3; for (let y = 34; y < 172; y += 17) { x.beginPath(); x.moveTo(0, y); x.lineTo(132, y); x.stroke(); } x.strokeStyle = '#ff6b6b'; x.lineWidth = 4; x.beginPath(); x.moveTo(30, 0); x.lineTo(30, 172); x.stroke(); x.fillStyle = '#c9cfdc'; [30, 86, 142].forEach(y => { x.beginPath(); x.arc(13, y, 6, 0, 6.3); x.fill(); }); x.strokeStyle = '#14213d'; x.lineWidth = 6; x.strokeRect(0, 0, 132, 172); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; })();
  const coinMat = new T.MeshToonMaterial({ map: pageTex, gradientMap: grad, emissive: '#6b6b6b' });
  function thinList(list, n) {
    const keep = list.filter(p => p.length > 3), rest = list.filter(p => p.length <= 3), need = Math.max(0, n - keep.length), out = keep.slice();
    for (let i = 0; i < need && rest.length; i++) out.push(rest[Math.floor((i + .5) * rest.length / need)]);
    return out.map(p => [p[0], p[1], p[2]]);
  }
  function makeCoins(w, list0, parent, n) {
    const list = thinList(list0, n); const im = new T.InstancedMesh(coinGeo, coinMat, list.length); im.frustumCulled = false; (parent || scene).add(im); w.cm = im;
    w.coins = list.map(p => ({ x: p[0], y: p[1], z: p[2], got: false, s: 1 }));
  }
  makeCoins(W1, coinsW1, null, 20);
  w1Objs.push(W1.cm);
  let bytes = 0, BYTES_TOTAL = 0; const LT = { on: false, t: 0, ms: 0, acc: 0 };
  const cdm = new T.Object3D(); cdm.rotation.order = 'YXZ';
  function updCoins(t, dt) {
    const cs = W.coins, im = W.cm, r2 = player.riding ? 2.2 : .95;
    if (LT.on && !modalOpen) { LT.t += dt; LT.acc += dt; if (LT.acc > .1) { LT.acc = 0; const bn = $('#bytesN'); bn.textContent = bytes + ' / ' + BYTES_TOTAL + ' · ' + fmtLT(LT.t * 1000); } }
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (!c.got && (player.x - c.x) ** 2 + (player.z - c.z) ** 2 < r2 * r2 && Math.abs(player.y + .9 - c.y) < 1.6) {
        c.got = true; bytes++; burst(V(c.x, c.y, c.z), 4, 2.5); if (!LT.on && bytes === 1) { LT.on = true; LT.t = 0; } if (bytes === BYTES_TOTAL) { LT.on = false; LT.ms = LT.t * 1000; } setBytes();
        if (bytes === BYTES_TOTAL) { toast('¡Juntaste todas las hojas!'); onPagesDone(); } else if (bytes % 10 === 0) toast(bytes + ' hojas de cuaderno');
      }
      if (c.got) c.s = Math.max(0, c.s - dt * 6);
      cdm.position.set(c.x, c.y + Math.sin(t * 2.5 + i) * .12, c.z); cdm.rotation.set(.22, t * 1.9 + i, 0); cdm.scale.setScalar(c.s); cdm.updateMatrix(); im.setMatrixAt(i, cdm.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }
  function setBytes() { $('#bytesN').textContent = bytes + ' / ' + BYTES_TOTAL + (LT.on || bytes === BYTES_TOTAL && LT.ms ? ' · ' + fmtLT(LT.on ? LT.t * 1000 : LT.ms) : ''); }

  /* ================= mascotas ================= */
  function mkLeg(parent, r, h, col, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); const geo = new T.CylinderGeometry(r, r * .8, h, 6); geo.translate(0, -h / 2, 0); const m = new T.Mesh(geo, M(col)); m.castShadow = true; g.add(m); parent.add(g); return g; }
  function mkWings(parent, y, z, size, col, tip) {
    const W2g = { L: null, R: null, g: new T.Group() }; W2g.g.visible = false; parent.add(W2g.g);
    [-1, 1].forEach(sd => {
      const w = new T.Group(); w.position.set(sd * .11 * size, y, z); W2g.g.add(w);
      for (let i = 0; i < 4; i++) { const f = new T.Group(); f.rotation.y = sd * (i * .34 - .15); w.add(f); const len = (.52 - i * .06) * size; const m = mesh(new T.SphereGeometry(1, 10, 6), i > 1 ? tip : col, f, sd * len * .52, 0, 0); m.scale.set(len * .5, .035 * size, .1 * size); m.castShadow = false; }
      W2g[sd < 0 ? 'L' : 'R'] = w;
    });
    return W2g;
  }
  function makeCat() {
    const g = new T.Group(), bd = new T.Group(), c = '#1c1c26', cw = '#fbfbfb', dk = '#0c0c12'; g.add(bd);
    mesh(new T.SphereGeometry(.26, 14, 10), c, bd, 0, .34, 0).scale.set(.85, .8, 1.35);
    mesh(new T.SphereGeometry(.17, 12, 8), cw, bd, 0, .26, .2).scale.set(.9, .85, .75);
    mesh(new T.SphereGeometry(.12, 10, 8), cw, bd, 0, .17, .05).scale.set(.9, .5, 1.5);
    const head = new T.Group(); head.position.set(0, .56, .36); bd.add(head);
    mesh(new T.SphereGeometry(.2, 14, 10), c, head);
    const ears = [-1, 1].map(s => { const e = mesh(new T.ConeGeometry(.075, .17, 4), c, head, s * .11, .2, -.02); return e; });
    [-1, 1].forEach(s => { sph(.04, '#35d46a', head, s * .075, .04, .17, 10, 8); sph(.018, dk, head, s * .075, .04, .205, 6, 5); });
    sph(.022, '#ff8fa3', head, 0, -.03, .205, 8, 6); mesh(new T.SphereGeometry(.085, 12, 8), cw, head, 0, -.08, .13).scale.set(1.1, .8, .9);
    const bl = mesh(new T.SphereGeometry(.05, 8, 6), cw, head, 0, .1, .17); bl.scale.set(.45, 1.5, .4);
    [-1, 1].forEach(s => [0, 1].forEach(k => { const w = box(.17, .007, .007, '#ffffff', head, s * .17, -.04 - k * .03, .17); w.rotation.z = s * (.1 - k * .25); w.castShadow = false; }));
    const legs = [mkLeg(bd, .045, .22, c, -.1, .22, .22), mkLeg(bd, .045, .22, c, .1, .22, .22), mkLeg(bd, .045, .22, c, -.1, .22, -.2), mkLeg(bd, .045, .22, c, .1, .22, -.2)];
    legs.forEach(l => sph(.055, cw, l, 0, -.2, .015, 8, 6));
    const tail = new T.Group(); tail.position.set(0, .4, -.3); bd.add(tail);
    [[0, .06, -.07], [0, .17, -.1], [0, .28, -.07]].forEach((p, i) => sph(.06 - i * .006, c, tail, p[0], p[1], p[2], 8, 6));
    const hm = new T.Group(); hm.visible = false; head.add(hm); mesh(new T.SphereGeometry(.23, 14, 8, 0, TAU, 0, Math.PI * .58), '#14161f', hm, 0, .03, -.01); box(.04, .02, .4, '#ffc21a', hm, 0, .26, 0);
    const wings = mkWings(bd, .5, .0, 1, '#ffffff', '#bfe6ff');
    return { g, bd, head, tail, legs, ears, hm, wings };
  }
  function makeDog() {
    const g = new T.Group(), bd = new T.Group(), c = '#e0a526', cl = '#f4c85a', dk = '#14213d'; g.add(bd);
    mesh(new T.SphereGeometry(.24, 14, 10), c, bd, 0, .68, .24).scale.set(.78, 1.05, 1.1);
    mesh(new T.SphereGeometry(.2, 14, 10), c, bd, 0, .62, -.1).scale.set(.7, .72, 1.9);
    mesh(new T.SphereGeometry(.17, 12, 8), c, bd, 0, .68, -.46).scale.set(.8, .85, 1.1);
    const neck = cyl(.085, .13, .42, c, bd, 0, .93, .44, 8); neck.rotation.x = .75;
    const head = new T.Group(); head.position.set(0, 1.08, .62); bd.add(head);
    mesh(new T.SphereGeometry(.13, 12, 10), c, head).scale.set(.85, .85, 1.2);
    const sn = cyl(.04, .065, .32, cl, head, 0, -.04, .22, 8); sn.rotation.x = Math.PI / 2 + .15; sph(.035, dk, head, 0, -.015, .39, 8, 6);
    [-1, 1].forEach(s => sph(.022, dk, head, s * .06, .05, .13, 8, 6));
    const ears = [-1, 1].map(s => { const e = mesh(new T.ConeGeometry(.05, .17, 4), cl, head, s * .1, .0, -.12); e.rotation.x = 1.9; e.rotation.z = s * .5; return e; });
    const col = mesh(new T.TorusGeometry(.12, .025, 6, 14), '#ff3b57', bd, 0, .92, .45); col.rotation.x = Math.PI / 2 - .75;
    const legsF = [mkLeg(bd, .04, .58, c, -.09, .6, .28), mkLeg(bd, .04, .58, c, .09, .6, .28)];
    const legsB = [mkLeg(bd, .045, .56, c, -.1, .6, -.5), mkLeg(bd, .045, .56, c, .1, .6, -.5)];
    const tail = new T.Group(); tail.position.set(0, .72, -.58); bd.add(tail);
    [[0, -.07, -.12], [0, -.2, -.22], [0, -.28, -.36], [0, -.26, -.5]].forEach((p, i) => { const s = sph(.04 - i * .004, i === 3 ? cl : c, tail, p[0], p[1], p[2], 6, 5); });
    const hm = new T.Group(); hm.visible = false; head.add(hm); mesh(new T.SphereGeometry(.17, 14, 8, 0, TAU, 0, Math.PI * .6), '#14161f', hm, 0, .035, -.02); box(.035, .02, .3, '#ffc21a', hm, 0, .17, 0);
    const wings = mkWings(bd, .98, .0, 1.5, '#ffffff', '#bfe6ff');
    return { g, bd, head, tail, legs: legsF.concat(legsB), legsF, legsB, ears, hm, wings };
  }
  const pets = [
    { id: 'gato', title: 'Shushu', mk: makeCat(), found: false, mode: 'idle', x: SHU.x - .6, z: SHU.z + .2, y: SHU.top, vx: 0, vz: 0, yaw: Math.PI, ph: 0, off: [-1.1, 1.7], base: 1, hop: 0 },
    { id: 'galgo', title: 'Mostaza', mk: makeDog(), found: false, mode: 'idle', x: MOS.x + Math.cos(MOS.a + .5) * 2.2, z: MOS.z + Math.sin(MOS.a + .5) * 2.2, y: MOS.top, vx: 0, vz: 0, yaw: Math.PI, ph: 0, off: [1.2, 2.6], base: .8, hop: 0 }
  ];
  pets.forEach(p => { scene.add(p.mk.g); p.mk.g.scale.setScalar(p.base); p.mk.g.position.set(p.x, p.y, p.z); p.mk.g.rotation.y = p.yaw; });
  const zzz = (() => { const t = ctex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(60, 700); x.fillText('z z Z', w / 2, h / 2); }); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false })); s.scale.set(1.5, .75, 1); s.renderOrder = 15; scene.add(s); return s; })();
  const foundPets = () => pets.filter(p => p.found).length;
