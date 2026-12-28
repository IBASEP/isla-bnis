  /* ================= moto FZ150 ================= */
  const YEL = '#ffd21f', BLK = '#15171f', GRY = '#3a3f4d', SIL = '#c3cad8';
  function mkWheel(parent, y, z) {
    const w = new T.Group(); w.position.set(0, y, z); parent.add(w);
    const tire = new T.TorusGeometry(.3, .09, 8, 22); tire.rotateY(Math.PI / 2); mesh(tire, '#14161d', w);
    const rim = new T.CylinderGeometry(.25, .25, .11, 18); rim.rotateZ(Math.PI / 2); mesh(rim, '#7d8699', w);
    const hub = new T.CylinderGeometry(.14, .14, .13, 12); hub.rotateZ(Math.PI / 2); mesh(hub, '#2a2e3a', w);
    for (let i = 0; i < 5; i++) { const s = box(.06, .48, .03, '#a9b1c2', w); s.rotation.x = i * Math.PI / 5; }
    return w;
  }
  const fzTag = (o, k) => { o.userData.fz = k || 1; return o; };
  const bike = (() => {
    const g = new T.Group(), L = new T.Group(); g.add(L); scene.add(g); L.scale.setScalar(1.25);
    const rw = mkWheel(L, .38, -.72);
    /* chasis negro y motor */
    box(.1, .08, .9, BLK, L, 0, .46, -.3); box(.07, .36, .07, BLK, L, 0, .62, .26).rotation.x = -.35;
    box(.3, .3, .46, GRY, L, 0, .46, .06); box(.24, .12, .3, SIL, L, 0, .66, .06); box(.2, .2, .22, '#2a2e3a', L, 0, .3, .06);
    [-1, 1].forEach(s => { box(.05, .3, .34, SIL, L, s * .18, .58, .3).rotation.z = s * .12; });
    /* estanque amarillo + aletas laterales */
    const tank = mesh(new T.SphereGeometry(.3, 14, 10), YEL, L, 0, .88, .22); tank.userData.tank = 1; tank.scale.set(.58, .5, 1.1);
    [-1, 1].forEach(s => { const sh = fzTag(box(.05, .26, .5, YEL, L, s * .165, .83, .3), 5); sh.rotation.set(.18, 0, s * -.2); const ex2 = fzTag(box(.04, .16, .3, YEL, L, s * .17, .72, .5), 5); ex2.rotation.set(-.35, 0, s * -.15); });
    /* asiento: piloto bajo, pasajero alto, cola amarilla */
    box(.3, .1, .5, BLK, L, 0, .8, -.14); const pil = box(.24, .12, .34, BLK, L, 0, .87, -.6); pil.rotation.x = -.12;
    const tail = fzTag(box(.24, .12, .4, YEL, L, 0, .9, -.9)); tail.rotation.x = -.38; box(.16, .06, .04, '#ff2b3b', L, 0, .97, -1.08); box(.2, .03, .24, BLK, L, 0, .62, -.98).rotation.x = .3;
    const ex = cyl(.065, .08, .8, SIL, L, .2, .38, -.58, 10); ex.rotation.x = Math.PI / 2 - .12; cyl(.067, .067, .07, BLK, L, .2, .41, -1.0, 10).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => { box(.06, .04, .22, BLK, L, s * .24, .36, -.14); });
    const shock = cyl(.03, .03, .4, '#ff2b3b', L, 0, .64, -.46, 8); shock.rotation.x = .45;
    [-1, 1].forEach(s => fzTag(plane(.56, .16, signTex(256, 72, 'rgba(0,0,0,0)', '#14213d', 'FZ150'), L, s * .172, .9, .2, 0, s * Math.PI / 2), 2));
    /* dirección y tren delantero */
    const steer = new T.Group(); steer.position.set(0, .95, .62); L.add(steer);
    [-1, 1].forEach(s => { const f = cyl(.04, .04, .62, SIL, steer, s * .11, -.28, .03, 8); f.rotation.x = -.105; cyl(.05, .05, .24, '#2a2e3a', steer, s * .11, .0, .0, 8); });
    const fw = mkWheel(steer, -.57, .06);
    const fen = fzTag(box(.14, .045, .56, YEL, steer, 0, -.12, .08), 3); fen.rotation.x = .04;
    const hb = cyl(.022, .022, .74, BLK, steer, 0, .1, -.05, 8); hb.rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { const gr = cyl(.034, .034, .16, BLK, steer, s * .38, .1, -.05, 8); gr.rotation.z = Math.PI / 2; cyl(.012, .012, .2, BLK, steer, s * .3, .2, -.05, 6); box(.1, .07, .02, '#8fb4d9', steer, s * .3, .3, -.05); });
    /* faro angular: lente clara + visera oscura + mejillas amarillas */
    const lens = new T.MeshToonMaterial({ color: '#eaf6ff', gradientMap: grad, emissive: '#ffe9a0' });
    const hl = fzTag(box(.3, .13, .16, lens, steer, 0, .1, .27), 4); hl.rotation.x = .25;
    fzTag(box(.34, .09, .14, BLK, steer, 0, .21, .24), 4).rotation.x = .5; fzTag(box(.28, .05, .1, BLK, steer, 0, .04, .26), 4);
    [-1, 1].forEach(s => { fzTag(box(.05, .2, .22, YEL, steer, s * .19, .12, .22), 4).rotation.y = s * -.25; });
    fzTag(box(.2, .16, .12, '#2a2e3a', steer, 0, .12, .12), 4);
    return { g, L, steer, fw, rw, x: padL.x, z: padL.z, y: TY, yaw: Math.atan2(uX, uZ), speed: 0, st: 0, boost: 0, world: W1 };
  })();
  bike.x = road[1][0] + uX * 3.2; bike.z = road[1][1] + uZ * 3.2; bike.y = TY;
  bike.home = { x: bike.x, z: bike.z, y: bike.y, yaw: bike.yaw };
  function placeBike() { bike.g.position.set(bike.x, bike.y, bike.z); bike.g.rotation.y = bike.yaw; }
  placeBike();
  const seatAnchor = new T.Group(); seatAnchor.position.set(0, .94, -.7); bike.L.add(seatAnchor);
  const shoulder = new T.Group(); shoulder.position.set(0, 1.78, -.02); body.add(shoulder);

  function setPetMode(p, mode) {
    const k = p.mk; p.mode = mode;
    k.hm.visible = mode === 'ride';
    if (k.ears) k.ears.forEach(e => { e.visible = mode !== 'ride' || p.id === 'galgo'; });
    if (p.id === 'gato') { if (mode === 'ride') { shoulder.add(k.g); k.g.position.set(0, 0, 0); k.g.rotation.set(0, 0, 0); k.g.scale.setScalar(.6); k.bd.rotation.x = 0; } else { scene.add(k.g); k.g.scale.setScalar(p.base); } }
    else { if (mode === 'ride') { seatAnchor.add(k.g); k.g.position.set(0, .02, .1); k.g.rotation.set(0, 0, 0); k.g.scale.setScalar(.6); } else { scene.add(k.g); k.g.scale.setScalar(p.base); k.bd.rotation.x = 0; } }
  }
  function placePetsNear() {
    pets.forEach((p, i) => { if (!p.found) return; const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw), rx = -Math.cos(player.yaw), rz = Math.sin(player.yaw); p.x = player.x - fx * p.off[1] + rx * p.off[0]; p.z = player.z - fz * p.off[1] + rz * p.off[0]; p.y = player.y; p.vx = p.vz = 0; });
  }
  function mount() {
    if (player.riding) return; if (!bikeOK()) { lockedBikeMsg(); return; } player.riding = true; player.x = bike.x; player.z = bike.z; player.y = bike.y; player.yaw = bike.yaw; player.vx = player.vz = 0; player.air = false; player.on = null; walk = null;
    bike.world = W; bike.speed = 0; player.safe = { x: bike.x, z: bike.z, y: bike.y, yaw: bike.yaw }; refreshLook(); pets.forEach(p => { if (p.found) setPetMode(p, 'ride'); }); burst(V(player.x, player.y + 1, player.z), 12, 4);
    toast(coarse ? 'En moto: joystick acelera y gira, botón Salto, botón RRUM y Bajar' : 'En moto: W acelera, A/D gira, S frena, Shift turbo, Espacio salta, R o Ctrl hace rrum, F baja');
    helpGone = true; $('#help').classList.add('gone');
  }
  function dismount() {
    if (!player.riding) return; const rx = -Math.cos(bike.yaw), rz = Math.sin(bike.yaw);
    player.riding = false; player.vx = player.vz = 0; bike.speed = 0; bike.x = player.x; bike.z = player.z; bike.y = player.y; bike.world = W;
    { const bx0 = bike.x, bz0 = bike.z, by0 = bike.y; let done = false; /* se baja al lado donde haya piso a la misma altura (no al vacío) */
      for (const [dx, dz, d] of [[rx, rz, 1.5], [-rx, -rz, 1.5], [rx, rz, .9], [-rx, -rz, .9], [0, 0, 0]]) { const sx = bx0 + dx * d, sz = bz0 + dz * d, s = support(sx, sz, by0, 1.2); if (s.y > NEG / 2 && s.y > by0 - .9) { player.x = sx; player.z = sz; player.y = Math.max(by0, s.y); done = true; break; } }
      if (!done) { player.x = bx0; player.z = bz0; } }
    refreshLook(); body.rotation.z = 0; pets.forEach(p => { if (p.found) setPetMode(p, 'follow'); }); placePetsNear();
  }
