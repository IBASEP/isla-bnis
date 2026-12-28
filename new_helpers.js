    /* ===== IA de calle: aggro a 2 cuadras, deambular por las calles y animación de miembros ===== */
    const AGGRO = 118;
    const cOpen = (x, z) => isOpen(x, z) || (gnd(x, z) === 0 && Math.abs(x) < H - 3 && Math.abs(z) < H - 3 && (Math.abs(x) < 21.5 && Math.abs(z) < 21.5 || CITY.PARKS.some(p => Math.abs(x - p.cx) < 17.5 && Math.abs(z - p.cz) < 17.5)));
    CITY.cOpen = cOpen;
    const nearI = v => { let bi = 0, bd = 1e9; for (let i = 0; i < SC.length; i++) { const dd = Math.abs(v - SC[i]); if (dd < bd) { bd = dd; bi = i; } } return bi; };
    const stepC = (c, vx, vz, spd, dt) => { const nx = c.x + vx * spd * dt, nz = c.z + vz * spd * dt; if (cOpen(nx, nz)) { c.x = nx; c.z = nz; return true; } if (Math.abs(vx) > .2 && cOpen(nx, c.z)) { c.x = nx; return true; } if (Math.abs(vz) > .2 && cOpen(c.x, nz)) { c.z = nz; return true; } return false; };
    const lineClear = (c, tx, tz) => { const dd = Math.hypot(tx - c.x, tz - c.z), n = Math.min(14, Math.ceil(dd / 4)); for (let i = 1; i <= n; i++) { if (!cOpen(c.x + (tx - c.x) * i / n, c.z + (tz - c.z) * i / n)) return false; } return true; };
    /* siguiente cruce de calles: al azar (deambular) o el que más acerca al objetivo (perseguir) */
    const pickWp = (c, tgt) => {
      const ix = nearI(c.x), iz = nearI(c.z); let best = null;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => {
        const jx = ix + q[0], jz = iz + q[1]; if (jx < 0 || jz < 0 || jx >= SC.length || jz >= SC.length) return; const x = SC[jx], z = SC[jz]; if (!isOpen(x, z)) return;
        let sc = cr() * .6; if (c.wd && q[0] === c.wd[0] && q[1] === c.wd[1]) sc += .8; if (c.wd && q[0] === -c.wd[0] && q[1] === -c.wd[1]) sc -= .9;
        if (tgt) sc = -Math.hypot(x - tgt[0], z - tgt[1]) + cr() * 3;
        if (!best || sc > best.sc) best = { x, z, sc, wd: q };
      });
      if (!best) { c.wx = c.x + (cr() - .5) * 20; c.wz = c.z + (cr() - .5) * 20; c.wd = null; return; }
      c.wx = best.x; c.wz = best.z; c.wd = best.wd;
    };
    const steer = (c, dt, aggro) => {
      c.lt = (c.lt || 0) - dt;
      if (aggro) {
        if (c.lt <= 0) { c.lt = .3 + cr() * .2; c.direct = lineClear(c, player.x, player.z); }
        if (c.direct) { const ex = player.x - c.x, ez = player.z - c.z, el = Math.hypot(ex, ez) || 1; return [ex / el, ez / el]; }
      }
      if (c.wx === null || c.wx === undefined || c.wag !== aggro || Math.hypot(c.wx - c.x, c.wz - c.z) < 4 || c.blk > .5) { pickWp(c, aggro ? [player.x, player.z] : null); c.blk = 0; c.wag = aggro; }
      const ex = c.wx - c.x, ez = c.wz - c.z, el = Math.hypot(ex, ez) || 1; return [ex / el, ez / el];
    };
    const animCre = (c, moving, spd, crouch) => {
      const L = c.limbs; if (!L.length) return; const s = Math.sin(c.wph), k = c.kind, aL = L[0], aR = L[1], lL = L[2], lR = L[3];
      let lean = 0, wob = 0;
      if (k === 0) { const a = moving ? 1 : .15; lL.rotation.x = s * .6 * a; lR.rotation.x = -s * .6 * a; aL.rotation.x = -s * .55 * a; aR.rotation.x = s * .55 * a; aL.rotation.z = -.25 - Math.abs(s) * .15 * a; aR.rotation.z = .25 + Math.abs(s) * .15 * a; wob = Math.sin(c.wph * .5) * (moving ? .12 : .05); }
      else if (k === 1) { const a = moving ? 1 : .1; lL.rotation.x = s * 1.25 * a; lR.rotation.x = -s * 1.25 * a; aL.rotation.x = -s * 1.35 * a - (moving ? .5 : 0); aR.rotation.x = s * 1.35 * a - (moving ? .5 : 0); aL.rotation.z = -.1; aR.rotation.z = .1; lean = moving ? .42 : 0; wob = moving ? Math.sin(c.wph * .5) * .05 : 0; }
      else if (k === 2) {
        if (c.air) { const up = c.vy > 0; aL.rotation.z = -2.5 + (up ? 0 : .3); aR.rotation.z = 2.5 - (up ? 0 : .3); aL.rotation.x = 0; aR.rotation.x = 0; lL.rotation.x = -.95; lR.rotation.x = .75; lean = up ? -.12 : .1; }
        else if (crouch) { aL.rotation.z = -.2; aR.rotation.z = .2; aL.rotation.x = .95; aR.rotation.x = .95; lL.rotation.x = -.5; lR.rotation.x = .5; lean = .2; }
        else { aL.rotation.z = -.25 + Math.sin(c.wph) * .12; aR.rotation.z = .25 - Math.sin(c.wph) * .12; aL.rotation.x = 0; aR.rotation.x = 0; lL.rotation.x = 0; lR.rotation.x = 0; }
      }
      else if (k === 3) { const a = moving ? 1 : .2; lL.rotation.x = s * .2 * a; lR.rotation.x = -s * .2 * a; aL.rotation.x = -s * .3 * a; aR.rotation.x = s * .3 * a; aL.rotation.z = -.3; aR.rotation.z = .3; wob = Math.sin(c.wph * .6) * .1 * a; lean = moving ? .08 : 0; }
      else { const a = moving ? 1 : .2; lL.rotation.x = s * .2 * a; lR.rotation.x = -s * .2 * a; aL.rotation.x = -s * .45 * a; aL.rotation.z = -.3; aR.rotation.x = -.35 + Math.sin(c.wph * .5) * .05; aR.rotation.z = .1; wob = Math.sin(c.wph * .4) * .035; }
      c.g.rotation.x = lean; c.g.rotation.z = wob;
    };
