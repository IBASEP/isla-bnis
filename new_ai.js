      const slow = ST.fx.time > 0, tm = slow ? 1 / 3 : 1, cdt = dt * tm;
      cre.forEach((c, i) => {
        if (c.state === 'off') return;
        if (c.state === 'dead') { if (!c.special) { c.rt -= dt; if (c.rt <= 0) { const p = rndOpen(60); placeCre(c, p[0], p[1]); } } return; }
        const K = SPEC[c.special ? 0 : c.kind], dx = player.x - c.x, dz = player.z - c.z, d = Math.hypot(dx, dz); c.g.scale.x = Math.min(1, c.g.scale.x + dt * 3); c.g.scale.y = c.g.scale.z = c.g.scale.x;
        cmat(c, slow ? creMatF : creMat);
        const aggro = !c.special && d < AGGRO && d > .5 && !player.warp && !CITY.noAggro;
        let sp = 0, moving = false, crouch = 0;
        if (c.special) {
          /* dorados: deambulan al azar */
          if (Math.hypot(c.tx - c.x, c.tz - c.z) < 1.2 || c.rt <= 0) { const a = cr() * TAU, r = 6 + cr() * 14; c.tx = c.x + Math.cos(a) * r; c.tz = c.z + Math.sin(a) * r; c.rt = 3 + cr() * 4; } c.rt -= cdt;
          const ex = c.tx - c.x, ez = c.tz - c.z, el = Math.hypot(ex, ez) || 1; sp = 2.6; if (stepC(c, ex / el, ez / el, sp, cdt)) { c.yaw = Math.atan2(ex, ez); moving = true; } else c.rt = 0;
        } else if (c.kind === 2) {
          /* rojo: salta en cada avance; si te ve a 2 cuadras, salta hacia ti; si no, salta por las calles */
          if (c.air) { c.vy -= 28 * cdt; c.h += c.vy * cdt; stepC(c, c.dx, c.dz, c.hs, cdt); if (c.h <= 0) { c.h = 0; c.air = false; c.cd = aggro ? .3 + cr() * .2 : .9 + cr() * .9; } moving = true; }
          else { c.cd -= cdt; crouch = c.cd < .22 ? 1 : 0; if (c.cd <= 0) { const v = steer(c, dt, aggro); c.dx = v[0]; c.dz = v[1]; c.hs = aggro ? 6.4 : 4.2; c.air = true; c.vy = aggro ? 10.4 : 8.4; c.h = .01; c.yaw = Math.atan2(c.dx, c.dz); } }
        } else if (c.kind === 3) {
          /* amarillo (alfil): movimientos de ajedrez encadenados, sin quedarse quieto: diagonal, recto o en L */
          if (!c.seg) { const v = steer(c, dt, aggro), base = Math.atan2(v[0], v[1]), u = 3.4, sg = cr() < .5 ? -1 : 1, r = cr(); c.seg = r < .34 ? { a: base + sg * Math.PI / 4, left: 2.4 * u } : r < .67 ? { a: base, left: 3 * u } : { a: base, left: 2 * u, next: { a: base + sg * Math.PI / 2, left: u } }; }
          sp = aggro ? 9 : 5.5; const adv = sp * cdt; if (!stepC(c, Math.sin(c.seg.a), Math.cos(c.seg.a), sp, cdt)) { c.seg.left = 0; c.blk += cdt; c.wx = null; } else { c.blk = 0; c.seg.left -= adv; } c.yaw = c.seg.a; moving = true;
          if (c.seg.left <= 0) c.seg = c.seg.next || null;
          if (aggro && window.S6 && d < 26 && Math.floor(t * 4) !== Math.floor((t - dt) * 4) && cr() < .3) S6.zap();
        } else {
          const v = steer(c, dt, aggro); sp = aggro ? K.chase : K.wander;
          if (c.kind === 4) {
            /* morado: camina lento y, cuando te ve, desaparece en humo y reaparece más cerca de ti */
            c.tp = (c.tp === undefined ? 1 + cr() * 2 : c.tp) - cdt; if (aggro) sp = 1.5;
            if (aggro && c.tp <= 0 && d > 6.5) { const ang = Math.atan2(c.z - player.z, c.x - player.x) + (cr() - .5) * 1.6, rr = Math.max(5, d * .5), tx = player.x + Math.cos(ang) * rr, tz = player.z + Math.sin(ang) * rr;
              if (cOpen(tx, tz) && !CH.some(q => tx > q.x0 - 2 && tx < q.x1 + 2 && tz > q.z0 - 2 && tz < q.z1 + 2)) { puff(c.x, c.y, c.z, false, '#e6d0ff'); c.x = tx; c.z = tz; c.wx = null; c.g.scale.setScalar(.2); puff(c.x, c.y, c.z, false, '#e6d0ff'); if (window.S6 && d < 40) S6.puff(); c.tp = 1.7 + cr() * 1.0; } else c.tp = .4; }
          }
          if (stepC(c, v[0], v[1], sp, cdt)) { c.yaw = Math.atan2(v[0], v[1]); moving = true; c.blk = 0; } else c.blk += cdt;
        }
        c.wph += cdt * (moving ? (c.kind === 1 ? 24 : c.kind === 0 ? 9 + sp : c.kind === 3 ? 12 : 6) : 3);
        animCre(c, moving, sp, crouch);
        const hh = c.h || 0, bob = c.kind === 2 || c.kind === 3 || c.special ? 0 : Math.abs(Math.sin(c.wph * (c.kind === 1 ? .5 : .5))) * (c.kind === 1 ? .22 : .1);
        c.g.position.set(c.x, c.y + hh + bob + (c.special ? Math.abs(Math.sin(t * 9 + c.ph)) * .1 : 0), c.z);
        c.g.rotation.y = c.yaw !== undefined ? c.yaw : 0;
