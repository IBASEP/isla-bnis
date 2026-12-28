  /* ================= actualización del juego (mascotas, portales, secretos, prompt) ================= */
  const hintsDone = {}; let idleT = 0;
  function updateGame(dt, t) {
    updCoins(t, dt); updateExtras(dt, t);
    const B = bike, inW1 = W === W1;
    idleT = (player.sp < .3 && (!player.air || (JET.on && Math.abs(player.vy) < 2.4)) && (!player.riding || JET.on) && !player.sliding && !modalOpen && !player.warp) ? idleT + dt : 0;
    const idle10 = idleT > 10 && !player.sliding;
    /* mascotas */
    pets.forEach((p, i) => {
      const k = p.mk, vis = p.found || inW1; k.g.visible = vis; if (!vis) return;
      if (p.mode !== 'follow') { k.wings.g.visible = false; p.fly = false; p.up = 0; p.wg = 0; }
      if (p.mode === 'idle') {
        k.g.position.set(p.x, p.y, p.z); k.g.rotation.y = p.yaw;
        if (p.id === 'gato') { k.bd.scale.set(1, .85, 1); k.head.rotation.x = .5; k.tail.rotation.y = Math.sin(t * 1.6) * .3; k.legs.forEach(l => { l.rotation.x = -1.2; }); }
        else { k.tail.rotation.x = Math.sin(t * 5) * .3; k.head.rotation.y = Math.sin(t * .8) * .4; k.legs.forEach(l => { l.rotation.x = 0; }); }
        if (inW1 && !p.found && Math.hypot(player.x - p.x, player.z - p.z) < 2.1 && Math.abs(player.y - p.y) < 2.4 && !modalOpen) foundPet(p);
        return;
      }
      if (p.mode === 'ride') {
        if (p.id === 'gato') { k.bd.scale.set(1, 1, 1); k.head.rotation.x = 0; k.tail.rotation.y = Math.sin(t * 3) * .35; k.legs.forEach(l => { l.rotation.x = -.2; }); }
        else { k.bd.rotation.x = -.62; k.legsF.forEach(l => { l.rotation.x = .1; }); k.legsB.forEach(l => { l.rotation.x = -1.35; }); k.tail.rotation.x = Math.sin(t * 6) * .35; }
        return;
      }
      if (player.sliding) { const q = slidePos(Math.max(0, SL.s - 1.7 - i * 1.5)); p.x = q[0]; p.z = q[2]; p.y = q[1]; p.yaw = q[3]; p.vx = p.vz = 0; p.fly = false; p.up = 0; k.bd.scale.set(1, .85, 1); k.head.rotation.x = .2; k.legs.forEach(l => { l.rotation.x = -1.3; }); k.tail.rotation.y = Math.sin(t * 6) * .4; k.g.position.set(p.x, p.y + .02, p.z); k.g.rotation.set(0, p.yaw, 0); return; }
      /* seguir: caminan en suelo firme; sobre plataformas o en el aire vuelan con alas */
      k.bd.scale.set(1, 1, 1); k.head.rotation.x = 0;
      const pgr = W.ground(player.x, player.z), elev = pgr < -3 ? 99 : player.y - pgr;
      if (elev > .9) p.up = Math.min(2, (p.up || 0) + dt); else if (elev < .45) p.up = Math.max(0, (p.up || 0) - dt * 2);
      if (JET.on) { p.up = 2; if (!p.fly) { p.fly = true; p.vy = 0; burst(V(p.x, p.y + .6, p.z), 8, 3); } }
      if (!p.fly && p.up > .7) { p.fly = true; p.vy = 0; burst(V(p.x, p.y + .6, p.z), 8, 3); } else if (p.fly && p.up < .2) { p.fly = false; p.vy = 0; }
      const fx = Math.sin(player.yaw), fz = Math.cos(player.yaw), rx = -Math.cos(player.yaw), rz = Math.sin(player.yaw);
      let tx = player.x - fx * p.off[1] + rx * p.off[0], tz = player.z - fz * p.off[1] + rz * p.off[0]; const circ = idle10 && p.fly, sit = idle10 && !p.fly && p.up < .2;
      if (circ) { const ang = t * 2.1 + (i ? Math.PI : 0); tx = player.x + Math.cos(ang) * 2.7; tz = player.z + Math.sin(ang) * 2.7; }
      else if (sit) { const sd = i ? 1 : -1; tx = player.x + rx * sd * 1.9 + fx * .9; tz = player.z + rz * sd * 1.9 + fz * .9; }
      if (!sit) k.head.rotation.y = 0;
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), dp = Math.hypot(player.x - p.x, player.z - p.z);
      if (dp > 26 || p.y < W.fallY + 4) { if (elev > .9) { p.fly = true; p.up = 2; } p.x = tx; p.z = tz; p.y = player.y + (p.fly ? 1.2 : 0); p.vx = p.vz = 0; burst(V(p.x, p.y + .6, p.z), 6, 3); }
      const want = d < .6 ? 0 : Math.min(d * (p.fly ? 3.8 : 3.4), p.fly ? 17 : 12), kk = 1 - Math.exp(-dt * 8);
      p.vx += ((d > 0 ? dx / d : 0) * want - p.vx) * kk; p.vz += ((d > 0 ? dz / d : 0) * want - p.vz) * kk; p.x += p.vx * dt; p.z += p.vz * dt;
      if (!p.fly) {
        for (const c of W.circles) { if (c.yt !== undefined) continue; const ex = p.x - c.x, ez = p.z - c.z, m = c.r + .3, d2 = ex * ex + ez * ez; if (d2 < m * m && d2 > 1e-6) { const dd = Math.sqrt(d2); p.x = c.x + ex / dd * m; p.z = c.z + ez / dd * m; } }
        if (W === W1 && p.y < .3) { const rl = Math.hypot(p.x, p.z); if (rl > ISLC) { p.x *= ISLC / rl; p.z *= ISLC / rl; } }
      }
      const sp = Math.hypot(p.vx, p.vz);
      if (sp > .5) { let dy = Math.atan2(p.vx, p.vz) - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * (1 - Math.exp(-dt * 12)); } else { let dy = Math.atan2(player.x - p.x, player.z - p.z) - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * (1 - Math.exp(-dt * 4)); }
      if (p.fly) {
        const ty = player.y + (JET.on ? 1.9 : 1.1) + (circ ? .9 + Math.sin(t * 2.4 + i * 3) * .55 : Math.sin(t * 3 + i * 2) * .18); p.y += (ty - p.y) * (1 - Math.exp(-dt * 3.5)); p.vy = 0;
        const gy = W.ground(p.x, p.z); if (gy > NEG / 2 && p.y < gy) p.y = gy;
      } else {
        const s = support(p.x, p.z, p.y, .5);
        if (s.y > NEG / 2 && s.y >= p.y - .3) { p.y = s.y; p.vy = 0; } else { p.vy = (p.vy || 0) - 28 * dt; p.y += p.vy * dt; const l = landing(p.x, p.z, p.y - p.vy * dt, p.y); if (l.y > NEG / 2) { p.y = l.y; p.vy = 0; } }
      }
      p.ph += sp * dt * 1.6; const sw = Math.sin(p.ph * 2.6) * Math.min(1, sp / 3) * (p.id === 'gato' ? .8 : .9);
      if (p.fly) {
        const fl = Math.sin(t * 17 + i) * .7 + .35; k.wings.L.rotation.z = -fl; k.wings.R.rotation.z = fl;
        const tuck = p.id === 'gato' ? .9 : 1.1; k.legs.forEach((l, n) => { l.rotation.x = (n < (p.id === 'gato' ? 2 : 2) ? 0.5 : -0.9) * (p.id === 'gato' ? 1 : 1) * (tuck > 0 ? 1 : 1); });
        k.bd.rotation.x = -Math.min(.35, sp * .03); k.bd.position.y = 0; k.tail.rotation.y = Math.sin(t * 3) * .3;
        if (p.id === 'galgo') { k.tail.rotation.x = Math.sin(t * 6) * .25; }
      } else {
        if (p.id === 'gato') { k.legs[0].rotation.x = sw; k.legs[3].rotation.x = sw; k.legs[1].rotation.x = -sw; k.legs[2].rotation.x = -sw; k.tail.rotation.y = Math.sin(t * 2.2) * .35; k.bd.rotation.x = 0; }
        else { k.legs[0].rotation.x = sw; k.legs[3].rotation.x = sw; k.legs[1].rotation.x = -sw; k.legs[2].rotation.x = -sw; k.tail.rotation.x = Math.sin(t * 6) * .25; k.bd.rotation.x = 0; k.bd.position.y = Math.abs(sw) * .04; }
      }
      p.wg = (p.wg || 0) + ((p.fly ? 1 : 0) - (p.wg || 0)) * (1 - Math.exp(-dt * 9)); k.wings.g.visible = p.wg > .03; k.wings.g.scale.setScalar(Math.max(.01, p.wg));
      let hop = 0, spin = 0;
      if (sit && sp < .6 && !p.fly) {
        /* en el suelo, quieto 10 s: se sientan a tu lado; el perro hace piruetas y la gata se acicala */
        if (p.id === 'gato') { k.bd.scale.set(1, .82, 1); k.legs.forEach(l => { l.rotation.x = -1.05; }); const gr = Math.sin(t * 1.3 + 1) > .3; k.head.rotation.x = gr ? .75 + Math.sin(t * 9) * .12 : .15 + Math.sin(t * 1.4) * .08; k.tail.rotation.y = Math.sin(t * 2.4) * .6; }
        else { k.bd.rotation.x = -.62; k.legsF.forEach(l => { l.rotation.x = .1; }); k.legsB.forEach(l => { l.rotation.x = -1.35; }); k.tail.rotation.x = Math.sin(t * 9) * .45; k.head.rotation.y = Math.sin(t * 1.2) * .5; const cy = (t * .3 + .4) % 1; if (cy < .14) { const u = cy / .14; hop = Math.sin(u * Math.PI) * .55; spin = u * TAU; } }
      }
      k.g.position.set(p.x, p.y + hop, p.z); k.g.rotation.y = p.yaw + spin;
    });
    const cat = pets[0]; zzz.visible = inW1 && !cat.found && Math.hypot(player.x - cat.x, player.z - cat.z) < 16; zzz.position.set(cat.x, cat.y + 1.15 + Math.sin(t * 2) * .08, cat.z);
    /* moto aparcada */
    if (!player.riding) { B.g.visible = B.world === W; if (B.g.visible) { placeBike(); B.L.rotation.z = 0; } }
    /* pista, checkpoints, turbo */
    if (inW1) {
      if (pk.reached && !player.air && !player.on && player.y < 1 && Math.hypot(player.x, player.z) < ISLC) { pk.reached = false; cpFlags.forEach(c => { c.on = false; c.flag.material = M('#ff3b57'); }); toast('Parkour reiniciado: los checkpoints vuelven a estar activos'); }
      cpFlags.forEach(c => { if (!c.on && player.on && player.on.cp === c) { c.on = true; c.flag.material = M('#2fd08a'); pk.lastCp = { x: c.x === undefined ? player.on.x : player.on.x, z: player.on.z, y: player.on.top, yaw: padYaw(player.on) === null ? player.yaw : padYaw(player.on) }; toast('Checkpoint'); burst(V(player.x, player.y + 1, player.z), 10, 4); } });
      if (!pk.reached && player.on && player.on === roadPlat) { pk.reached = true; pk.done = true; toast('¡Llegaste a la pista flotante! La moto te espera.'); burst(V(player.x, player.y + 1, player.z), 40, 8); }
      if (player.riding && !player.air) boosts.forEach(b => { if ((player.x - b.x) ** 2 + (player.z - b.z) ** 2 < 3.4 * 3.4) { if (B.boost < .5) burst(V(b.x, TY + .5, b.z), 6, 4); B.boost = 1.4; } });
    }
    if (inW1) { const pa = portalA; if ((player.x - pa.x) ** 2 + (player.z - pa.z) ** 2 < 2.6 * 2.6 && Math.abs(player.y + 1 - pa.y) < 4 && !player.warp) warpTo('valle'); }
    else if (W === W2) {
      if (player.riding && !player.air) boosts2.forEach(b => { if ((player.x - b.x) ** 2 + (player.z - b.z) ** 2 < 3 * 3) B.boost = 1.4; });
      const pb = portalB; if ((player.x - pb.x) ** 2 + (player.z - pb.z) ** 2 < 2.6 * 2.6 && Math.abs(player.y + 1 - pb.y) < 4 && !player.warp) warpTo('isla', true);
    }
    if (typeof updPortals === 'function') updPortals(t);
    [portalA, portalB].forEach((po, n) => { po.disc.rotation.z = t * (n ? -.9 : .9); po.ring.rotation.z = t * .5; po.orbs.forEach((o, i) => { const a = t * 1.3 + i / po.orbs.length * TAU; o.position.set(Math.cos(a) * 2.9, Math.sin(a) * 2.9, Math.sin(t * 2 + i) * .3); }); });
    /* sol sigue al jugador (sombras nítidas en cualquier lugar) */
    sun.target.position.set(player.x, player.y, player.z); sun.position.copy(curTod.sp).add(sun.target.position);
    /* indicaciones de la moto cerca del jugador */
    if (!hintsDone.bike && inW1 && !player.riding && Math.hypot(player.x - B.x, player.z - B.z) < 6 && Math.abs(player.y - B.y) < 3) { hintsDone.bike = 1; if (bikeOK()) toast('Una FZ150 amarilla. Acércate y pulsa E.'); else lockedBikeMsg(); }
  }
