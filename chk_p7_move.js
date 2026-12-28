(function(){
  /* sistema de movimiento */
  function movePlayer(dt) {
    const on = !modalOpen && !player.warp, kx = on ? keys.right - keys.left + jv.x : 0, kz = on ? keys.up - keys.down - jv.y : 0, ml = Math.hypot(kx, kz), B = bike;
    if (player.on && player.on.mv) { player.x += player.on.dx; player.z += player.on.dz; }
    if (player.riding) {
      walk = null; const thr = clamp(kz, -1, 1), st = clamp(kx, -1, 1), top = (keys.run || B.boost > 0) ? 31 : 21;
      B.boost = Math.max(0, B.boost - dt);
      if (thr > .08) B.speed += (top * thr - B.speed) * Math.min(1, dt * 1.5);
      else if (thr < -.08) B.speed = B.speed > 0 ? Math.max(0, B.speed - 34 * dt) : Math.max(-6, B.speed - 8 * dt);
      else B.speed *= Math.exp(-dt * .9);
      if (B.speed > top) B.speed += (top - B.speed) * Math.min(1, dt * 3);
      const sg = B.speed >= 0 ? 1 : -1, ts = (2.5 - Math.min(Math.abs(B.speed), 26) / 26 * 1.3) * clamp(Math.abs(B.speed) / 2.5, 0, 1);
      B.yaw -= st * ts * dt * sg; B.st += (st - B.st) * Math.min(1, dt * 8);
      player.vx = Math.sin(B.yaw) * B.speed; player.vz = Math.cos(B.yaw) * B.speed; player.yaw = B.yaw;
    } else {
      let tvx = 0, tvz = 0, spd = 0;
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      if (ml > .08) { walk = null; const s = Math.min(1, ml); tvx = (rx * kx + fx * kz) / ml * s; tvz = (rz * kx + fz * kz) / ml * s; spd = (keys.run || ml > 1.25 || Math.hypot(jv.x, jv.y) > .93) ? 10.6 : 6.6; }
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
    if (W === W1) { if (!player.air && player.y < .06) { const rl = Math.hypot(player.x, player.z); if (rl > 28.6) { player.x *= 28.6 / rl; player.z *= 28.6 / rl; } } }
    else { const rl = Math.hypot(player.x, player.z); if (rl > W.bound) { player.x *= W.bound / rl; player.z *= W.bound / rl; if (player.riding) B.speed *= .8; } }
    /* vertical */
    let landed = 0;
    if (!player.air) {
      const s = support(player.x, player.z, player.y, W.cont ? 3 : .45);
      if (s.y > NEG / 2 && s.y >= player.y - (W.cont ? .55 : .32)) { player.gv = (s.y - player.y) / Math.max(dt, .001); player.y = s.y; player.on = s.p; }
      else { player.air = true; player.on = null; player.vy = player.riding ? clamp(player.gv, 0, 13) : 0; }
    }
    if (player.air) {
      const y0 = player.y; player.vy -= 28 * dt; const y1 = y0 + player.vy * dt;
      if (player.vy <= 0 || W.cont) { const l = landing(player.x, player.z, y0, y1); if (l.y > NEG / 2) { landed = -player.vy; player.y = l.y; player.on = l.p; player.air = false; player.vy = 0; player.jumps = 0; player.gv = 0; } else player.y = y1; } else player.y = y1;
      if (landed > 7) burst(V(player.x, player.y + .1, player.z), 5, 2);
    }
    if (W === W1) { if (player.on === roadPlat || player.on === SPUR.plat || player.on === mosPlat) player.fromTrack = true; else if (!player.air) player.fromTrack = false; }
    if ((W === W1 && player.fromTrack && player.y < TY - 5) || player.y < W.fallY) { player.fromTrack = false; respawn(); }
    else if (!player.air && player.on === roadPlat) { player.safeT += dt; if (player.safeT > .3 && roadPlat.lh <= TY + .05) { player.safeT = 0; if (roadSample(player.x, player.z) !== null) player.safe = { x: rs.cx, z: rs.cz, y: rs.lh, yaw: rs.yaw }; } }
    else if (!player.air && (!player.on || player.on.safe)) { player.safeT += dt; if (player.safeT > .6) { player.safeT = 0; player.safe = { x: player.x, z: player.z, y: player.y, yaw: player.yaw }; } } else if (player.air) player.safeT = 0;
    player.sp = Math.hypot(player.vx, player.vz);
    if (!player.riding && player.sp > .4) { const ty = Math.atan2(player.vx, player.vz); let dy = ty - player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); player.yaw += dy * (1 - Math.exp(-dt * 14)); moved += dt; }
    if (player.riding && Math.abs(B.speed) > 1) moved += dt;
    player.ph += player.sp * dt * 1.7;
  }
  function animHero(t) {
    const B = bike;
    if (player.riding) {
      const lean = -B.st * .32 * Math.min(1, Math.abs(B.speed) / 14);
      bike.x = player.x; bike.z = player.z; bike.y = player.y; bike.yaw = player.yaw; placeBike(); B.L.rotation.z = lean; B.steer.rotation.y = -B.st * .35;
      B.fw.rotation.x += B.speed * .016 / .46; B.rw.rotation.x += B.speed * .016 / .46;
      const HS = .88, la = .42, lr = lean * .9;
      body.position.set(0, .44 * (1 - Math.cos(la)), -.44 * Math.sin(la)); body.rotation.x = la; body.rotation.z = lr;
      legL.rotation.x = legR.rotation.x = -.55 - la; legL.scale.y = legR.scale.y = 1.2; armL.rotation.x = armR.rotation.x = -(1.38 + la); armL.scale.y = armR.scale.y = 1.25;
      const sx = Math.sin(player.yaw) * -.16, sz = Math.cos(player.yaw) * -.16;
      hero.scale.setScalar(HS); hero.position.set(player.x + sx, player.y + 1.14 - .44 * HS, player.z + sz); hero.rotation.y = player.yaw; return;
    }
    hero.scale.setScalar(1); body.rotation.x = 0; legL.scale.y = legR.scale.y = armL.scale.y = armR.scale.y = 1; body.position.x = 0; body.position.z = 0;
    if (B.world === W) { B.L.rotation.z = 0; B.g.visible = true; } else B.g.visible = false;
    const a = Math.min(1, player.sp / 5), s = Math.sin(player.ph * 2.4);
    if (player.air) { const up = player.vy > 0 ? 1 : .4; legL.rotation.x = -.7 * up; legR.rotation.x = .5; armL.rotation.x = armR.rotation.x = -2.4 * up; body.position.y = 0; body.rotation.z = 0; }
    else { legL.rotation.x = s * .9 * a; legR.rotation.x = -s * .9 * a; armL.rotation.x = -s * .8 * a; armR.rotation.x = s * .8 * a; body.position.y = Math.abs(s) * .09 * a + Math.sin(t * 2) * .012 * (1 - a); body.rotation.z = Math.sin(player.ph * 2.4) * .05 * a; }
    hero.position.set(player.x, player.y, player.z); hero.rotation.y = player.yaw;
  }
  let lastDragT = -1e9;
  function updateCam(dt) {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 6), fz = curPanel && W === W1 ? zones[curPanel] : null;
    cam.f += ((fz ? 1 : 0) - cam.f) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
    cam.py += (player.y - cam.py) * (reduce ? 1 : 1 - Math.exp(-dt * 5));
    if (player.riding && Math.abs(bike.speed) > 2 && performance.now() - lastDragT > 1400) { const tg = bike.yaw + Math.PI; const dd = Math.atan2(Math.sin(tg - cam.yaw), Math.cos(tg - cam.yaw)); cam.yaw += dd * (1 - Math.exp(-dt * 1.8)); }
    let tx = player.x, tz = player.z;
    const small = innerWidth <= 720;
    if (fz) { tx += (fz.x - player.x) * .4 * cam.f; tz += (fz.z - player.z) * .4 * cam.f; if (!small) { tx += Math.cos(cam.yaw) * 3.4 * cam.f; tz -= Math.sin(cam.yaw) * 3.4 * cam.f; } else { tx += Math.sin(cam.yaw) * 5.5 * cam.f; tz += Math.cos(cam.yaw) * 5.5 * cam.f; } }
    cam.px += (tx - cam.px) * k; cam.pz += (tz - cam.pz) * k;
    const sp0 = player.riding ? 1 + Math.min(.3, Math.abs(bike.speed) / 90) : 1;
    const asp = camera.aspect, d = (asp < .8 ? 25 : asp < 1.2 ? 20 : 17) * cam.zoom * sp0 * (1 + .22 * cam.f) * (small ? 1 + .15 * cam.f : 1), pt = cam.pitch + .08 * cam.f, cp = Math.cos(pt), sp = Math.sin(pt), ly = cam.py + 1.1 + 2.2 * cam.f;
    camera.position.set(cam.px + Math.sin(cam.yaw) * cp * d, ly + sp * d, cam.pz + Math.cos(cam.yaw) * cp * d);
    camera.lookAt(cam.px, ly, cam.pz);
  }
})
