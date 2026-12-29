  /* sistema de movimiento */
  function movePlayer(dt) {
    const on = !modalOpen && !player.warp && !player.freeze, kx = on ? keys.right - keys.left + jv.x : 0, kz = on ? keys.up - keys.down - jv.y : 0, ml = Math.hypot(kx, kz), B = bike;
    if (!player.air && player.on && player.on.mv) { player.x += player.on.dx; player.z += player.on.dz; }
    if (!player.air && player.on && player.on.rot && player.on.dang) { const o = player.on, ox = player.x - o.x, oz = player.z - o.z, c = Math.cos(o.dang), s2 = Math.sin(o.dang); player.x = o.x + ox * c - oz * s2; player.z = o.z + ox * s2 + oz * c; }
    if (player.sliding || player.ctl) return;
    if (player.riding && !JET.on) {
      walk = null; const thr = clamp(kz, -1, 1), st = clamp(kx, -1, 1), turbo = keys.run || B.boost > 0, BP = (W.id === 'carrera' ? BPAR.fz : BPAR[BSKIN]) || BPAR.fz, top = (turbo ? BP.tt : BP.nt) * (window.SPM ? SPM.spd : 1), kk = (turbo ? BP.kt : BP.k) * (B.mega ? 1.8 : 1);
      B.boost = Math.max(0, B.boost - dt);
      if (thr > .08) B.speed += (top * thr - B.speed) * Math.min(1, dt * kk);
      else if (thr < -.08) B.speed = B.speed > 0 ? Math.max(0, B.speed - 34 * dt) : Math.max(-6, B.speed - 8 * dt);
      else B.speed *= Math.exp(-dt * .9);
      if (B.speed > top) B.speed += (top - B.speed) * Math.min(1, dt * 3);
      const sg = B.speed >= 0 ? 1 : -1, ts = (2.5 - Math.min(Math.abs(B.speed), 26) / 26 * 1.3) * clamp(Math.abs(B.speed) / 2.5, 0, 1);
      B.yaw -= st * ts * dt * sg; B.st += (st - B.st) * Math.min(1, dt * 8);
      player.vx = Math.sin(B.yaw) * B.speed; player.vz = Math.cos(B.yaw) * B.speed; player.yaw = B.yaw;
    } else {
      let tvx = 0, tvz = 0, spd = 0;
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      if (ml > .08) { walk = null; const s = Math.min(1, ml); tvx = (rx * kx + fx * kz) / ml * s; tvz = (rz * kx + fz * kz) / ml * s; spd = (keys.run || Math.hypot(jv.x, jv.y) > .93) ? 12.4 : 7.2; if (JET.on) spd *= 1.12; if (window.SPM) spd *= SPM.spd; }
      else if (walk) {
        const dx = walk.x - player.x, dz = walk.z - player.z, d = Math.hypot(dx, dz); walk.age += dt; walk.ck += dt;
        if (walk.ck > .7) { if (Math.hypot(player.x - walk.lx, player.z - walk.lz) < .25) walk = null; else { walk.lx = player.x; walk.lz = player.z; walk.ck = 0; } }
        if (walk && d < walk.tol) { const z = walk.zone; walk = null; if (z) interact(z); }
        else if (walk) { tvx = dx / d; tvz = dz / d; spd = d > 12 ? 9 : 7; }
      }
      const k = 1 - Math.exp(-dt * (player.air ? 5 : 11)); player.vx += (tvx * spd - player.vx) * k; player.vz += (tvz * spd - player.vz) * k;
    }
    player.x += player.vx * dt; player.z += player.vz * dt;
    let hit = false; const pr = player.riding ? .75 : .42;
    for (const c of W.circles) { if (c.yt !== undefined && player.y >= c.yt - .35) continue; const dx = player.x - c.x, dz = player.z - c.z, m = c.r + pr, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2); player.x = c.x + dx / d * m; player.z = c.z + dz / d * m; hit = true; } }
    if (hit && player.riding) B.speed *= Math.exp(-dt * 7);
    /* choque con las plataformas del parkour: de lado y por debajo */
    if (W === W1 && player.y > -2) {
      const hy = player.riding ? 1.75 : 1.6; let bumped = false;
      for (const p of W1.plats) {
        if (!p.col || p.off || p.hz) continue; const tp = p.top;
        if (player.y >= tp - .08 || player.y + hy <= tp - .62) continue;
        const c = p.col(player.x, player.z, pr); if (!c) continue;
        if (c.inside) { if (player.air && player.vy > 0) { player.y = tp - .62 - hy; player.vy = 0; } continue; }
        player.x = c.nx; player.z = c.nz; bumped = true;
      }
      if (bumped && player.riding) B.speed *= Math.exp(-dt * 5);
    }
    if (JET.on && W === W1) { const rl = Math.hypot(player.x, player.z); if (rl > 400) { player.x *= 400 / rl; player.z *= 400 / rl; } }
    if (W === W1) { const rl = Math.hypot(player.x, player.z), lim = domeLocked() ? ISLC - .3 : ISLC; if (rl > lim && ((!player.air && player.y < .06) || domeLocked())) { player.x *= lim / rl; player.z *= lim / rl; } }
    else { if (W.clampFn) W.clampFn(player); const rl = Math.hypot(player.x, player.z); if (rl > W.bound) { player.x *= W.bound / rl; player.z *= W.bound / rl; if (player.riding) B.speed *= .8; } }
    /* vertical */
    let landed = 0;
    if (JET.on && on && (jumpHeld || JET.up) && !player.air) { player.air = true; player.on = null; player.vy = 5; player.jumps = 0; }
    if (!player.air) {
      const s = support(player.x, player.z, player.y, W.cont ? 3 : .45);
      if (s.y > NEG / 2 && s.y >= player.y - (W.cont ? .55 : .32)) { player.gv = (s.y - player.y) / Math.max(dt, .001); player.y = s.y; player.on = s.p; }
      else { player.air = true; player.on = null; player.vy = player.riding ? clamp(player.gv, 0, 13) : 0; player.coy = .14; }
    }
    if (player.air) {
      const y0 = player.y;
      if (JET.on) { const up = on && (jumpHeld || JET.up), dn = on && JET.dn; player.vy += ((up ? 9 : dn ? -10 : -1.7) - player.vy) * (1 - Math.exp(-dt * 5)); if (y0 > 130 && player.vy > 0) player.vy = 0; player.jumps = 0; }
      else player.vy -= (player.riding || player.vy > 0 && (jumpHeld || !player.jc) ? 28 : 40) * dt;
      player.jg = Math.max(0, (player.jg || 0) - dt); player.coy = Math.max(0, (player.coy || 0) - dt); player.jbuf = Math.max(0, (player.jbuf || 0) - dt);
      if (!JET.on && !player.riding && player.jc && !jumpHeld && player.vy > 4.6) player.vy = 4.6;
      const y1 = y0 + player.vy * dt;
      if ((player.vy <= 0 || W.cont) && !(player.jg > 0 && player.vy > 0)) { const l = landing(player.x, player.z, y0, y1); if (l.y > NEG / 2) { landed = -player.vy; player.y = l.y; player.on = l.p; player.air = false; player.vy = 0; player.jumps = 0; player.gv = 0; player.flipT = 0; player.jc = 0; player.bj = 0; player.coy = 0; if (player.jbuf > 0 && player.riding) { player.jbuf = 0; jump(); } } else player.y = y1; } else player.y = y1;
      if (landed > 7) burst(V(player.x, player.y + .1, player.z), 5, 2);
    }
    if (W === W1) { if (player.on === roadPlat || player.on === SPUR.plat || player.on === mosPlat || player.on === RET.plat) player.fromTrack = true; else if (!player.air) player.fromTrack = false; }
    if ((W === W1 && !JET.on && player.fromTrack && player.y < TY - 8 && Math.hypot(player.x, player.z) > ISLG - .5 && Math.hypot(player.x - MOS.x, player.z - MOS.z) > MOS.r + 7) || player.y < W.fallY) { player.fromTrack = false; respawn(); }
    else if (!player.air && player.on === roadPlat) { player.safeT += dt; if (player.safeT > .3 && roadPlat.lh <= TY + .05) { player.safeT = 0; if (roadSample(player.x, player.z) !== null) player.safe = { x: rs.cx, z: rs.cz, y: rs.lh, yaw: rs.yaw }; } }
    else if (!player.air && (!player.on || player.on.safe)) { player.safeT += dt; if (player.safeT > .6) { player.safeT = 0; player.safe = { x: player.x, z: player.z, y: player.y, yaw: padYaw(player.on) === null ? player.yaw : padYaw(player.on) }; } } else if (player.air) player.safeT = 0;
    player.sp = Math.hypot(player.vx, player.vz);
    player.flipT = Math.max(0, (player.flipT || 0) - dt);
    if (player.riding && JET.on) { bike.yaw = player.yaw; bike.speed = player.sp; bike.st *= .9; }
    if ((!player.riding || JET.on) && player.sp > .4) { const ty = Math.atan2(player.vx, player.vz); let dy = ty - player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); player.yaw += dy * (1 - Math.exp(-dt * 14)); moved += dt; }
    if (player.riding && Math.abs(B.speed) > 1) moved += dt;
    player.ph += player.sp * dt * 1.7;
  }
  function animHero(t) {
    const B = bike;
    if (player.riding) {
      const lean = -B.st * .32 * Math.min(1, Math.abs(B.speed) / 14);
      bike.x = player.x; bike.z = player.z; bike.y = player.y; bike.yaw = player.yaw; placeBike(); B.L.rotation.z = lean; B.steer.rotation.y = -B.st * .35;
      B.fw.rotation.x += B.speed * .016 / .46; B.rw.rotation.x += B.speed * .016 / .46;
      const HS = .88 * (CSC < 1 ? .85 : 1), LPp = LPOSE[BSKIN] || LPOSE.fz, la = LPp.la, lr = lean * .9;
      body.position.set(0, .44 * (1 - Math.cos(la)), -.44 * Math.sin(la)); body.rotation.x = la; body.rotation.z = lr;
      legL.rotation.x = legR.rotation.x = LPp.lx; legL.rotation.z = -LPp.sp; legR.rotation.z = LPp.sp; legL.scale.y = legR.scale.y = 1.2; armL.rotation.x = armR.rotation.x = -(1.38 + la); armL.scale.y = armR.scale.y = 1.25;
      const sx = Math.sin(player.yaw) * -.16, sz = Math.cos(player.yaw) * -.16;
      hero.scale.setScalar(HS); hero.position.set(player.x + sx, player.y + 1.14 - .44 * HS, player.z + sz); hero.rotation.y = player.yaw; return;
    }
    if (player.sliding) { const q = slidePos(SL.s); body.position.set(0, -.3, 0); body.rotation.x = -.12; body.rotation.z = 0; legL.rotation.x = legR.rotation.x = -1.45; legL.scale.y = legR.scale.y = armL.scale.y = armR.scale.y = 1; armL.rotation.x = armR.rotation.x = -.9 + Math.sin(t * 7) * .2; hero.scale.setScalar(CSC); hero.position.set(player.x, player.y, player.z); hero.rotation.y = player.yaw; return; }
    hero.scale.setScalar(CSC * (window.GK || 1)); body.rotation.x = 0; legL.scale.y = legR.scale.y = armL.scale.y = armR.scale.y = 1; body.position.x = 0; body.position.z = 0;
    if (B.world === W) { B.L.rotation.z = 0; B.g.visible = true; } else B.g.visible = false;
    const a = Math.min(1, player.sp / 5), s = Math.sin(player.ph * 2.4), rn = clamp((player.sp - 8.4) / 2.6, 0, 1);
    if (player.air) {
      if (JET.on) { const la = .3 + Math.min(.3, player.sp * .022); body.rotation.x = la; body.position.set(0, .44 * (1 - Math.cos(la)), -.44 * Math.sin(la)); legL.rotation.x = .45; legR.rotation.x = .12; armL.rotation.x = -.55; armR.rotation.x = -.35; body.rotation.z = 0; }
      else if (player.flipT > 0) { const ang = (1 - player.flipT / .55) * TAU; body.rotation.x = ang; body.position.set(0, .95 * (1 - Math.cos(ang)), -.95 * Math.sin(ang)); legL.rotation.x = legR.rotation.x = -1.35; armL.rotation.x = armR.rotation.x = -1.3; body.rotation.z = 0; }
      else { const up = player.vy > 0; legL.rotation.x = up ? -1.15 : -.45; legR.rotation.x = up ? .65 : .35; armL.rotation.x = up ? -3.0 : -1.0; armR.rotation.x = up ? .35 : -.5; body.position.y = 0; body.rotation.z = up ? .08 : 0; body.rotation.x = up ? .05 : 0; }
    }
    else { const st = .9 + .3 * rn, sw = s * .8 * a, la = .42 * rn; legL.rotation.x = s * st * a; legR.rotation.x = -s * st * a; armL.rotation.x = sw * (1 - rn) + 1.45 * rn; armR.rotation.x = -sw * (1 - rn) + 1.45 * rn; body.rotation.x = la; body.position.z = -.44 * Math.sin(la); body.position.y = Math.abs(s) * .09 * a + Math.sin(t * 2) * .012 * (1 - a) + .44 * (1 - Math.cos(la)); body.rotation.z = Math.sin(player.ph * 2.4) * .05 * a * (1 - rn); }
    hero.position.set(player.x, player.y, player.z); hero.rotation.y = player.yaw;
  }
  let lastDragT = -1e9;
  function updateCam(dt) {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 6), fz = curPanel && W === W1 ? zones[curPanel] : null;
    cam.f += ((fz ? 1 : 0) - cam.f) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
    cam.py += ((camOv.on ? camOv.y : player.y) - cam.py) * (reduce ? 1 : 1 - Math.exp(-dt * 5));
    if (player.riding && Math.abs(bike.speed) > 2 && performance.now() - lastDragT > 1400) { const tg = bike.yaw + Math.PI; const dd = Math.atan2(Math.sin(tg - cam.yaw), Math.cos(tg - cam.yaw)); cam.yaw += dd * (1 - Math.exp(-dt * 1.8)); }
    let tx = camOv.on ? camOv.x : player.x, tz = camOv.on ? camOv.z : player.z;
    const small = innerWidth <= 720;
    if (fz) { tx += (fz.x - player.x) * .4 * cam.f; tz += (fz.z - player.z) * .4 * cam.f; if (!small) { tx += Math.cos(cam.yaw) * 3.4 * cam.f; tz -= Math.sin(cam.yaw) * 3.4 * cam.f; } else { tx += Math.sin(cam.yaw) * 5.5 * cam.f; tz += Math.cos(cam.yaw) * 5.5 * cam.f; } }
    cam.px += (tx - cam.px) * k; cam.pz += (tz - cam.pz) * k;
    const sp0 = (player.riding ? 1 + Math.min(.3, Math.abs(bike.speed) / 90) : 1) * (1 + ((window.GK || 1) - 1) * .3);
    const asp = camera.aspect, d = (asp < .8 ? 25 : asp < 1.2 ? 20 : 17) * cam.zoom * sp0 * (1 + .22 * cam.f) * (small ? 1 + .15 * cam.f : 1), pt = cam.pitch + .08 * cam.f, cp = Math.cos(pt), sp = Math.sin(pt), ly = cam.py + 1.1 + 2.2 * cam.f + ((window.GK || 1) - 1) * .5;
    camera.position.set(cam.px + Math.sin(cam.yaw) * cp * d, ly + sp * d, cam.pz + Math.cos(cam.yaw) * cp * d);
    if (W.camFix) W.camFix(cam.px, ly, cam.pz);
    camera.lookAt(cam.px, ly, cam.pz);
  }

  function padYaw(pl) { if (pl && pl.idx !== undefined && PK.pads[pl.idx + 1]) { const n = PK.pads[pl.idx + 1]; return Math.atan2(n.x - pl.x, n.z - pl.z); } return null; }
