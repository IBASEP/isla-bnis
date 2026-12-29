  /* =====================================================================
     RONDA P6: proyectiles (tomates y porotos), misión «Lluvia de tomates», 5 piezas del valle y porotera casera (tecla 1)
     ===================================================================== */
  {
    const C = CITY, SPEC = C.SPEC, GEO = C.GEO, creMat = C.creMat, cg = C.g, gnd = C.gnd, rnd = Math.random;
    const mat = (c, o) => new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o || {}));
    const inW2 = () => W === W2;
    const PO = (() => { const q = lsGet('isla-poro', null); return q && q.g ? q : { g: [0, 0, 0, 0, 0], c: 0 }; })(); C.PO = PO;
    const savePO = () => lsSet('isla-poro', { g: PO.g, c: PO.c });
    const EQ = { on: false, cd: 0, rec: 0, arm: 0, fireHeld: false };
    C.EQ = EQ;
    /* ---------- salpicaduras ---------- */
    const spl = []; { const gS = new T.SphereGeometry(.1, 6, 5); for (let i = 0; i < 48; i++) { const m = new T.Mesh(gS, new T.MeshBasicMaterial({ color: '#ff3b30' })); m.visible = false; cg.add(m); spl.push({ m, on: false, vx: 0, vy: 0, vz: 0, t: 0 }); } }
    let splI = 0;
    function splash(x, y, z, n, col, sp) {
      for (let i = 0; i < n; i++) { const p = spl[splI++ % spl.length]; p.on = true; p.t = .7 + rnd() * .4; p.m.visible = true; p.m.material.color.set(col || '#ff3b30'); p.m.position.set(x, y, z); const a = rnd() * TAU, u = (.3 + rnd()) * (sp || 4); p.vx = Math.cos(a) * u; p.vz = Math.sin(a) * u; p.vy = 2 + rnd() * 4 * (sp ? sp / 4 : 1); p.m.scale.setScalar(.6 + rnd() * .8); }
    }
    /* ---------- proyectiles ---------- */
    const gTom = new T.SphereGeometry(.26, 12, 9), gStem = new T.ConeGeometry(.1, .12, 5), gBean = new T.SphereGeometry(.11, 8, 6);
    const mTom = mat('#ff3b30'), mStem = mat('#2fa84f'), mBean = mat('#9a5a2d');
    const prj = []; CITY.prj = prj; for (let i = 0; i < 20; i++) { const g = new T.Group(), a = new T.Mesh(gTom, mTom), b = new T.Mesh(gStem, mStem), c2 = new T.Mesh(gBean, mBean); b.position.y = .26; c2.scale.set(1, .85, 1.35); g.add(a, b, c2); g.visible = false; cg.add(g); prj.push({ g, a, b, c2, on: false, kind: 'tomato', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grav: 12, life: 0 }); }
    C.TG = [];   /* blancos del juego de tomates (los rellena la misión) */
    const lane = { z0: -36, px: 0 };
    const inBld = (x, y, z) => { const B = C.BLD; for (let i = 0; i < B.length; i++) { const b = B[i]; if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.h) return true; } return false; };
    function hand() { const f = [-Math.sin(cam.yaw), -Math.cos(cam.yaw)]; return { f, x: player.x + f[0] * .55, y: player.y + 1.45, z: player.z + f[1] * .55 }; }
    /* elige el mejor blanco dentro de un cono frente a la cámara (ayuda de puntería) */
    function pickTarget(cone, range) {
      const h = hand(), cands = []; let best = null, ba = cone;
      if (C.ST.cur && C.ST.cur.def.k === 'tomato') C.TG.forEach(t => { if (t.st === 'on') cands.push({ x: t.x, y: t.y + t.h + t.sc * .9, z: t.z, vx: t.vx, vz: t.vz, r: t.sc }); });
      else C.cre.forEach(c => { if (c.state === 'on') { const K = SPEC[c.special ? 0 : c.kind]; cands.push({ x: c.x, y: c.y + (c.h || 0) + K.sc * .9, z: c.z, vx: 0, vz: 0, r: K.sc, c }); } });
      cands.forEach(q => { const dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz); if (d < 1.5 || d > range) return; const a = Math.abs(Math.atan2(dx * h.f[1] - dz * h.f[0], dx * h.f[0] + dz * h.f[1])); if (a < ba) { ba = a; best = q; } });
      return best;
    }
    function shoot(kind) {
      const h = hand(), speed = kind === 'tomato' ? 21 : 36, grav = kind === 'tomato' ? 12 : 6, q = pickTarget(kind === 'tomato' ? .62 : (EQ.aim ? .13 : .3), kind === 'tomato' ? 70 : 70);
      let vx, vy, vz;
      if (q) { let tx = q.x, tz = q.z, T0 = Math.hypot(tx - h.x, tz - h.z) / speed + .05; for (let k = 0; k < 2; k++) { tx = q.x + q.vx * T0; tz = q.z + q.vz * T0; T0 = Math.hypot(tx - h.x, tz - h.z, q.y - h.y) / speed + .03; } vx = (tx - h.x) / T0; vz = (tz - h.z) / T0; vy = (q.y - h.y + .5 * grav * T0 * T0) / T0; }
      else { const el = EQ.aim && kind !== 'tomato' ? clamp((.3 - cam.pitch) * 1.0, -.5, .5) : 0; vx = h.f[0] * speed * Math.cos(el); vz = h.f[1] * speed * Math.cos(el); vy = speed * Math.sin(el) + 3.5; }
      const p = prj.find(o => !o.on); if (!p) return false;
      p.on = true; p.kind = kind; p.x = h.x; p.y = h.y; p.z = h.z; p.vx = vx; p.vy = vy; p.vz = vz; p.grav = grav; p.life = 3; p.g.visible = true; p.a.visible = p.b.visible = kind === 'tomato'; p.c2.visible = kind === 'bean'; p.g.position.set(p.x, p.y, p.z);
      player.yaw = Math.atan2(h.f[0], h.f[1]); EQ.rec = .28; EQ.arm = kind === 'tomato' ? 1 : 0;
      if (window.S6) { kind === 'tomato' ? S6.throw() : S6.shot(); }
      return true;
    }
    function hitTarget(p, tg) {
      const K = SPEC[tg.k]; tg.st = 'hit'; tg.ht = .9; tg.m.material = tg.mHit; splash(tg.x, tg.y + tg.h + .9, tg.z, 16, '#ff3b30', 5); if (window.S6) { S6.splat(); S6.ouch(); }
      const m = C.ST.cur; if (m && m.def.k === 'tomato') { m.p += tg.pts; toast('+' + tg.pts + (tg.pts > 1 ? ' puntos' : ' punto')); }
      C.ST.score += tg.pts * 5;
    }
    W2.tick.push((t, dt) => {
      spl.forEach(p => { if (!p.on) return; p.t -= dt; p.vy -= 14 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; if (p.m.position.y < .05) { p.m.position.y = .05; p.vx *= .5; p.vz *= .5; p.vy = 0; } if (p.t <= 0) { p.on = false; p.m.visible = false; } p.m.scale.multiplyScalar(p.t < .25 ? .9 : 1); });
      prj.forEach(p => {
        if (!p.on) return; p.life -= dt; p.vy -= p.grav * dt; const ox = p.x, oy = p.y, oz = p.z; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.g.position.set(p.x, p.y, p.z); p.g.rotation.x += dt * 9; p.g.rotation.z += dt * 5;
        let end = p.life <= 0;
        if (p.kind === 'tomato') {
          C.TG.forEach(tg => { if (end || tg.st !== 'on') return; if (Math.hypot(p.x - tg.x, p.y - (tg.y + tg.h + tg.sc * .9), p.z - tg.z) < .8 * tg.sc + .3) { hitTarget(p, tg); end = true; } });
        } else {
          C.cre.forEach(c => { if (end || c.state !== 'on') return; const K = SPEC[c.special ? 0 : c.kind]; if (Math.hypot(p.x - c.x, p.y - (c.y + (c.h || 0) + K.sc * .9), p.z - c.z) < K.rad * .5 + .5) { C.popCre(c, 'bean'); if (window.S6) S6.hit(); splash(c.x, c.y + 1, c.z, 6, '#9a5a2d', 3); end = true; } });
        }
        const gy = gnd(p.x, p.z); if (!end && (p.y < (gy || 0) + .1 || inBld(p.x, p.y, p.z))) { end = true; if (p.kind === 'tomato') { splash(p.x, Math.max(.2, p.y), p.z, 8, '#ff3b30', 3.5); if (window.S6 && Math.hypot(p.x - player.x, p.z - player.z) < 45) S6.splat(); } else { splash(p.x, Math.max(.2, p.y), p.z, 3, '#9a5a2d', 2); if (window.S6) S6.miss(); } }
        if (end) { p.on = false; p.g.visible = false; }
      });
      EQ.cd -= dt; EQ.rec = Math.max(0, EQ.rec - dt);
      if (EQ.fireHeld) tryFire();
    });
    function canFire() { return inW2() && !modalOpen && !player.warp && !paused && (EQ.on || (C.ST.cur && C.ST.cur.def.k === 'tomato')); }
    function tryFire() {
      if (EQ.cd > 0 || !canFire()) return; const tom = C.ST.cur && C.ST.cur.def.k === 'tomato';
      if (shoot(tom ? 'tomato' : 'bean')) EQ.cd = tom ? .36 : .42;
    }
    C.tryFire = tryFire;

    /* ---------- misión: lluvia de tomates (cinco gruñones, cinco formas de moverse) ---------- */
    const tgPts = [1, 2, 2, 3, 3], tgZ = [-24, -27.5, -25.5, -26, -26];
    const mHitBase = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, color: '#ff9a8a', emissive: '#c0281e', emissiveIntensity: .55 });
    const tgG = new T.Group(); tgG.visible = false; cg.add(tgG);
    for (let k = 0; k < 5; k++) { const g = new T.Group(), m = new T.Mesh(GEO[k], creMat); m.castShadow = true; g.add(m); tgG.add(g); const tg = { g, m, k, mHit: mHitBase, sc: SPEC[k].sc, pts: tgPts[k], st: 'off', x: 0, y: 0, z: tgZ[k], h: 0, vx: 0, vz: 0, dir: 1, ht: 0, ph: rnd() * 7, zt: 0, zr: false, tp: 1 }; C.TG.push(tg); m.scale.setScalar(tg.sc); }
    const tri = u => Math.abs(((u % 1) + 1) % 1 * 2 - 1) * 2 - 1;
    function tgSpawn(tg, first) { tg.st = 'on'; tg.m.material = creMat; tg.dir = rnd() < .5 ? -1 : 1; tg.x = first ? -26 + tg.k * 13 : tg.dir * -33; tg.z = tgZ[tg.k]; tg.h = 0; tg.g.scale.setScalar(first ? 1 : .05); tg.g.visible = true; tg.tp = 1 + rnd(); }
    C.tomStart = m => { cam.pitch = .45; tgG.visible = true; C.TG.forEach(tg => tgSpawn(tg, true)); if (EQ.on) setEquip(false, true); try { setJet(false, true); } catch (e) {} toastL('Apunta con la cámara y lanza con X (o el botón 🍅). Cada gruñón vale distinto: ¡los de arriba, más!', 6000); };
    C.tomStop = () => { tgG.visible = false; C.TG.forEach(tg => { tg.st = 'off'; }); };
    W2.tick.push((t, dt) => {
      const m = C.ST.cur; if (!m || m.def.k !== 'tomato') return;
      C.TG.forEach(tg => {
        const px = tg.x, pz = tg.z;
        if (tg.st === 'hit') { tg.ht -= dt; tg.g.scale.y = Math.max(.35, tg.g.scale.y - dt * 3); tg.m.rotation.z = Math.sin(t * 40) * .2; if (tg.ht <= 0) tgSpawn(tg, false); }
        else if (tg.st === 'on') {
          tg.g.scale.x = Math.min(1, tg.g.scale.x + dt * 2.5); tg.g.scale.y = tg.g.scale.z = tg.g.scale.x; tg.m.rotation.z = Math.sin(t * 9 + tg.ph) * .08;
          if (tg.k === 0) { tg.x += tg.dir * 2.6 * dt; tg.h = Math.abs(Math.sin(t * 5 + tg.ph)) * .1; }
          else if (tg.k === 1) { tg.x += tg.dir * 6.4 * dt; tg.h = Math.abs(Math.sin(t * 12 + tg.ph)) * .15; if (rnd() < .25 * dt) tg.dir *= -1; }
          else if (tg.k === 2) { tg.hp = ((tg.hp || 0) + dt) % 1.15; const u = tg.hp / .8; if (u < 1) { tg.h = 2.3 * 4 * u * (1 - u); tg.x += tg.dir * 3.8 * dt; } else tg.h = 0; }
          else if (tg.k === 3) { tg.zt -= dt; if (tg.zt <= 0) { tg.zr = !tg.zr; tg.zt = tg.zr ? .5 + rnd() * .3 : .8 + rnd(); } tg.x += tg.dir * (tg.zr ? 9.5 : 1.4) * dt; tg.z = tgZ[3] + 2.4 * tri(t * 1.7 + tg.ph); tg.h = Math.abs(Math.sin(t * 14)) * .1; }
          else { tg.tp -= dt; tg.h = .05 + Math.sin(t * 4 + tg.ph) * .06; if (tg.tp <= 0) { C.puff(tg.x, 0, tg.z, false, '#e6d0ff'); let nx = tg.x; for (let k = 0; k < 8 && Math.abs(nx - tg.x) < 12; k++) nx = -30 + rnd() * 60; tg.x = nx; tg.g.scale.setScalar(.2); C.puff(tg.x, 0, tg.z, false, '#e6d0ff'); if (window.S6) S6.puff(); tg.tp = 1.5 + rnd() * .9; } }
          if (tg.x > 34) { tg.x = 34; tg.dir = -1; } else if (tg.x < -34) { tg.x = -34; tg.dir = 1; }
        }
        tg.vx = (tg.x - px) / Math.max(dt, .001); tg.vz = (tg.z - pz) / Math.max(dt, .001); if (Math.abs(tg.vx) > 14) tg.vx = 0; if (Math.abs(tg.vz) > 14) tg.vz = 0;
        tg.y = gnd(tg.x, tg.z) || 0; tg.g.position.set(tg.x, tg.y + tg.h, tg.z); tg.g.rotation.y = tg.k === 4 ? Math.PI : (tg.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      });
    });
    C.radarX = C.radarX || [];
    C.radarX.push((dot, edge) => { const m = C.ST.cur; if (m && m.def.k === 'tomato') C.TG.forEach(tg => { if (tg.st === 'on') dot(tg.x, tg.z, ['#4cc9f0', '#3fd07f', '#ff5a4a', '#fff04a', '#b46bff'][tg.k], 3); }); });

    /* ---------- cinco piezas repartidas por el valle ---------- */
    const NAMES = ['Botella plástica', 'Globo desinflado', 'Paquete de porotos', 'Tijeras', 'Carrete de pita'], EMO = ['🍾', '🎈', '🫘', '✂️', '🧵'];
    const itemG = new T.Group(); cg.add(itemG);
    function mkItem(k) {
      const g = new T.Group(), add = (geo, c, x, y, z, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(x, y || 0, z || 0); g.add(m); return m; };
      if (k === 0) { add(new T.CylinderGeometry(.22, .22, .6, 14), '#8fd3ff', 0, 0, 0, { transparent: true, opacity: .78 }); add(new T.CylinderGeometry(.09, .22, .18, 14), '#8fd3ff', 0, .39, 0, { transparent: true, opacity: .78 }); add(new T.CylinderGeometry(.09, .09, .14, 10), '#8fd3ff', 0, .55, 0, { transparent: true, opacity: .78 }); add(new T.CylinderGeometry(.11, .11, .07, 10), '#e8374a', 0, .65, 0); add(new T.CylinderGeometry(.225, .225, .2, 14), '#3aa66a', 0, 0, 0); g.rotation.z = .25; }
      else if (k === 1) { /* globo desinflado: una tira flácida y arrugada con la boquilla */ const b = add(new T.SphereGeometry(.3, 14, 8), '#ff8a3d', -.04, 0, 0); b.scale.set(1.25, .1, .55); b.rotation.z = .12; const b2 = add(new T.SphereGeometry(.2, 10, 6), '#f07a2c', -.28, .02, .08); b2.scale.set(1.2, .12, .7); b2.rotation.y = .5; const nz = add(new T.CylinderGeometry(.07, .09, .16, 10), '#d9631a', .42, .01, 0); nz.rotation.z = Math.PI / 2; const rg = add(new T.TorusGeometry(.075, .028, 6, 12), '#ffb066', .52, .01, 0); rg.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { const r2 = add(new T.BoxGeometry(.02, .02, .3), '#d9631a', -.2 + i * .22, .05, .02); r2.rotation.y = .25 * (i - 1); } g.rotation.z = .2; g.rotation.x = .25; }
      else if (k === 2) { add(new T.BoxGeometry(.46, .62, .2), '#c98f4a', 0, 0, 0); add(new T.BoxGeometry(.5, .1, .24), '#b87a35', 0, .33, 0); add(new T.BoxGeometry(.34, .28, .02), '#fff3d6', 0, 0, .11); add(new T.BoxGeometry(.46, .07, .21), '#e0243f', 0, -.22, 0); for (let i = 0; i < 5; i++) add(new T.SphereGeometry(.035, 6, 5), '#7a3d1d', -.1 + i * .05, (i % 2) * .06 - .02, .125); g.rotation.y = .5; }
      else if (k === 3) { const b1 = add(new T.BoxGeometry(.07, .64, .02), '#d3d8e2', .06, .2, 0), b2 = add(new T.BoxGeometry(.07, .64, .02), '#b7bdca', -.06, .2, .01); b1.rotation.z = -.16; b2.rotation.z = .16; [-1, 1].forEach(s => { const h = add(new T.TorusGeometry(.12, .035, 6, 14), '#e0243f', s * .16, -.22, 0); h.rotation.z = s * .2; }); add(new T.SphereGeometry(.05, 8, 6), '#444c60', 0, .0, .02); }
      else { add(new T.CylinderGeometry(.3, .3, .04, 16), '#b8844b', 0, .24, 0); add(new T.CylinderGeometry(.3, .3, .04, 16), '#b8844b', 0, -.24, 0); add(new T.CylinderGeometry(.2, .2, .44, 14), '#f1e2b8', 0, 0, 0); for (let i = 0; i < 3; i++) add(new T.CylinderGeometry(.205, .205, .05, 14), '#d8c690', 0, -.14 + i * .14, 0); const tail = add(new T.BoxGeometry(.5, .02, .02), '#f1e2b8', .38, -.24, 0); tail.rotation.z = -.3; g.rotation.x = .35; }
      return g;
    }
    const items = []; for (let k = 0; k < 5; k++) { const g = new T.Group(), body = mkItem(k); g.add(body); const halo = new T.Mesh(new T.TorusGeometry(.8, .06, 6, 24), new T.MeshBasicMaterial({ color: '#ff9bd6' })); halo.rotation.x = Math.PI / 2; halo.position.y = -1.78; g.add(halo); const bm = new T.Mesh(new T.CylinderGeometry(.5, .5, 26, 14, 1, true), new T.MeshBasicMaterial({ color: '#ff9bd6', transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false })); bm.position.y = 10.1; g.add(bm); body.scale.setScalar(1.35); itemG.add(g); items.push({ k, g, body, halo, bm, x: 0, z: 0, on: false }); }
    function placeItems() {
      const used = []; items.forEach(it => {
        if (PO.g[it.k]) { it.on = false; it.g.visible = false; return; }
        let p = null; for (let tr = 0; tr < 400 && !p; tr++) { const q = C.rndOpen(0); if (Math.hypot(q[0], q[1]) < 45) continue; if (used.some(u => Math.hypot(u[0] - q[0], u[1] - q[1]) < 70)) continue; if (!C.free(q[0], q[1], 1.5, 16)) continue; p = q; }
        p = p || C.rndOpen(0); used.push(p); C.take(p[0], p[1], 1.5); it.x = p[0]; it.z = p[1]; it.on = true; it.g.visible = true;
      });
    }
    C.items = items; C.placeItems = placeItems; placeItems();
    const chEl = document.createElement('div'); chEl.id = 'chPoro'; { const hud = document.getElementById('cityHud'), bt = hud && hud.querySelector('.chBtns'); if (hud && bt) hud.insertBefore(chEl, bt); else document.body.appendChild(chEl); }
    function drawChip() { if (PO.c) { chEl.innerHTML = '<b>Porotera casera</b> lista · tecla <kbd>1</kbd>'; } else { chEl.innerHTML = '<b>Piezas</b> ' + EMO.map((e, k) => '<span class="' + (PO.g[k] ? 'ok' : '') + '" title="' + NAMES[k] + '">' + e + '</span>').join('') + ' <i>' + PO.g.filter(Boolean).length + '/5</i>'; } }
    drawChip();
    W2.tick.push((t, dt) => {
      
      items.forEach((it, i) => {
        if (!it.on) return; it.g.position.set(it.x, 1.9 + Math.sin(t * 2.2 + i) * .22, it.z); it.body.rotation.y = t * 1.3; it.halo.rotation.z = t;
        if (Math.abs(player.y + .9 - 1.9) < 3.6 && Math.hypot(player.x - it.x, player.z - it.z) < 2.6) collect(it);
      });
    });
    function collect(it) {
      it.on = false; it.g.visible = false; PO.g[it.k] = 1; savePO(); if (window.S6) S6.pick(); burst(V(it.x, 2, it.z), 14, 5); drawChip();
      const n = PO.g.filter(Boolean).length;
      if (n < 5) toastL(EMO[it.k] + ' ' + NAMES[it.k] + ' · piezas ' + n + ' / 5', 3500);
      else craft();
    }
    function craft() {
      PO.c = 1; savePO(); drawChip(); drawHot(); setTimeout(() => { if (window.S6) S6.craft(); }, 150);
      whenFree(() => openModal('<span class="tag">¡Objeto nuevo!</span><h2>🏹 Porotera casera</h2><p>Con las tijeras cortaste el cuello de la botella, estiraste el globo sobre la boca y lo amarraste con la pita. ¡Quedó una porotera con un paquete entero de porotos!</p><p>Equípala o guárdala con la tecla <b>1</b> (o el botón del costado). Con el <b>clic derecho</b> apuntas (como en un juego de disparos en tercera persona) y con el <b>clic izquierdo</b> disparas; en el celular usa el botón 🫘. Cada poroto derrota a un gruñón.</p><div class="mrow"><button class="btn pri" type="button" data-focus id="poOk">¡A cazar gruñones!</button></div>', r => { $('#poOk', r).addEventListener('click', () => { closeModal(); setEquip(true); }); }));
    }
    C.radarX.push((dot, edge) => { items.forEach(it => { if (it.on) { edge(it.x, it.z, '#ff9bd6'); } }); });

    /* ---------- arma equipada: la botella la sostiene la mano izquierda (apuntando al frente) y el globo la derecha ---------- */
    const holdRoot = new T.Group(); holdRoot.position.set(0, 1.0, 0); holdRoot.visible = false; armL.parent.add(holdRoot);
    const hBal = new T.Group(), hKnot = new T.Mesh(new T.SphereGeometry(.035, 8, 6), mat('#ff8a3d')), hBeans = [];
    { const glass = new T.MeshToonMaterial({ color: '#8fd3ff', transparent: true, opacity: .7, side: T.DoubleSide, gradientMap: grad });
      /* botella completa: base redondeada, cuerpo, hombro, cuello con aro y tapa (de atrás hacia adelante sobre el eje z) */
      { const pr = [[0, 0], [.055, .004], [.092, .022], [.1, .06], [.1, .38], [.094, .44], [.075, .5], [.052, .56], [.045, .6], [.045, .66], [.0, .66]].map(q => new T.Vector2(q[0], q[1]));
        const bo = new T.Mesh(new T.LatheGeometry(pr, 18), glass); bo.rotation.x = Math.PI / 2; bo.position.set(.03, 0, .38); holdRoot.add(bo);
        const ring = new T.Mesh(new T.CylinderGeometry(.058, .058, .016, 14), glass); ring.rotation.x = Math.PI / 2; ring.position.set(.03, 0, .38 + .62); holdRoot.add(ring); }
      const cap = new T.Mesh(new T.CylinderGeometry(.052, .052, .05, 12), mat('#e8374a')); cap.rotation.x = Math.PI / 2; cap.position.set(.03, 0, .38 + .685); holdRoot.add(cap);
      const lab = new T.Mesh(new T.CylinderGeometry(.103, .103, .1, 14, 1, true), new T.MeshToonMaterial({ color: '#3aa66a', gradientMap: grad, side: T.DoubleSide })); lab.rotation.x = Math.PI / 2; lab.position.set(.03, 0, .6); holdRoot.add(lab);
      for (let i = 0; i < 4; i++) { const b = new T.Mesh(gBean, mBean); b.scale.setScalar(.55); b.position.set(.03 + (i % 2 - .5) * .06, -.05 + (i > 1 ? .05 : 0), .52 + (i % 3) * .05); holdRoot.add(b); hBeans.push(b); }
      /* globo estirado sobre la boca de la botella (parte trasera) */
      const cup = new T.Mesh(new T.SphereGeometry(.115, 12, 9, 0, TAU, 0, Math.PI * .62), mat('#ff8a3d', { side: T.DoubleSide })); cup.rotation.x = -Math.PI / 2; cup.position.set(.03, 0, .38); hBal.add(cup);
      hBal.add(hKnot); hKnot.position.set(.03, 0, .3); holdRoot.add(hBal); }
    const PULL = { v: 0 };
    function setPull(v) { PULL.v = v; hBal.scale.z = 1 + v * 1.6; hKnot.position.z = .3 - v * .16 + (1 - v) * 0; hBal.children[0].scale.set(1 - v * .22, 1 - v * .22, 1); }
    function setEquip(on, quiet) {
      if (on && !PO.c) return; on = !!on; if (EQ.on === on) return; EQ.on = on; holdRoot.visible = on; if (!on) { EQ.aim = false; } if (on) { try { if (JET.on) setJet(false, true); } catch (e) {} }
      if (!quiet) { if (window.S6) (on ? S6.equip : S6.unequip)(); toast(on ? 'Porotera equipada · clic derecho apunta, clic izquierdo dispara' : 'Porotera guardada'); }
      drawHot(); layoutFire();
    }
    C.setEquip = setEquip;
    const tomOn = () => !!(C.ST.cur && C.ST.cur.def.k === 'tomato');
    const POSVG = '<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true"><g transform="rotate(-28 28 28)"><ellipse cx="9" cy="28" rx="7" ry="9" fill="#ff8a3d" stroke="#14213d" stroke-width="2.4"/><circle cx="3.5" cy="28" r="2.6" fill="#ff8a3d" stroke="#14213d" stroke-width="2"/><rect x="12" y="18" width="24" height="20" rx="4" fill="#bfe7ff" stroke="#14213d" stroke-width="2.6"/><rect x="21" y="18" width="7" height="20" fill="#3aa66a" stroke="#14213d" stroke-width="1.6"/><path d="M36 21 L47 25 L47 31 L36 35 Z" fill="#bfe7ff" stroke="#14213d" stroke-width="2.6" stroke-linejoin="round"/><rect x="47" y="24.5" width="4" height="7" rx="1" fill="#e8374a" stroke="#14213d" stroke-width="2"/><ellipse cx="17" cy="26" rx="2.2" ry="1.6" fill="#9a5a2d"/><ellipse cx="17" cy="31.5" rx="2.2" ry="1.6" fill="#9a5a2d"/><ellipse cx="31" cy="28.5" rx="2.2" ry="1.6" fill="#9a5a2d"/></g></svg>';
    const BEANSVG = '<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M8 24 C4 14 14 6 24 8 C34 10 36 22 28 30 C22 36 12 34 8 24 Z" fill="#b8723a" stroke="#14213d" stroke-width="2.6"/><path d="M16 16 C20 14 24 16 25 20" fill="none" stroke="#7a4420" stroke-width="2.2" stroke-linecap="round"/></svg>';
    const hotEl = document.createElement('button'); hotEl.id = 'hotbar'; hotEl.type = 'button'; hotEl.hidden = true; hotEl.setAttribute('aria-label', 'Porotera casera (tecla 1)'); hotEl.innerHTML = '<kbd>1</kbd>' + POSVG; document.body.appendChild(hotEl);
    function drawHot() { hotEl.classList.toggle('on', EQ.on); hotEl.hidden = !(PO.c && inW2()); }
    hotEl.addEventListener('click', () => { if (!modalOpen) setEquip(!EQ.on); });
    const coarseP = matchMedia('(pointer:coarse)').matches;
    const fireBtn = document.createElement('button'); fireBtn.id = 'fireBtn'; fireBtn.type = 'button'; fireBtn.hidden = true; fireBtn.setAttribute('aria-label', 'Disparar'); fireBtn.innerHTML = BEANSVG; document.body.appendChild(fireBtn);
    fireBtn.addEventListener('pointerdown', e => { e.preventDefault(); EQ.fireHeld = true; tryFire(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => fireBtn.addEventListener(ev, () => { EQ.fireHeld = false; }));
    const xh = document.createElement('div'); xh.id = 'xhair'; xh.hidden = true; xh.innerHTML = '<i></i>'; document.body.appendChild(xh);
    /* el botón de disparo solo se ve en pantallas táctiles (en el computador se dispara con clic izquierdo) */
    function layoutFire() { const v = inW2() && !modalOpen; const need = v && (EQ.on || tomOn()); fireBtn.hidden = !(need && (coarseP || tomOn())); xh.hidden = !(v && (EQ.aim || tomOn() || (EQ.on && coarseP))); if (tomOn()) fireBtn.innerHTML = '🍅'; else if (fireBtn.dataset.k !== 'b') { fireBtn.innerHTML = BEANSVG; } fireBtn.dataset.k = tomOn() ? 't' : 'b'; }
    { const st = document.createElement('style'); st.textContent = [
      '#chPoro{display:flex;flex-wrap:wrap;align-items:center;gap:1px 3px;margin:4px 0;font:700 12px system-ui,sans-serif}#chPoro span{opacity:.3;filter:grayscale(1)}#chPoro span.ok{opacity:1;filter:none}#chPoro i{font-style:normal;color:#ffd23f;margin-left:auto}#chPoro kbd{background:#ffd23f;color:#14213d;border-radius:5px;padding:0 5px;font:800 12px system-ui}',
      /* escritorio: la barra queda a la izquierda del botón del jetpack (derecha 18px, abajo 76px) */
      '#hotbar{position:fixed;right:calc(max(18px,env(safe-area-inset-right,0px)) + 62px);bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:31;width:54px;height:54px;border-radius:14px;border:3px solid #14213d;background:#fff8e7;box-shadow:0 4px 0 #14213d;cursor:pointer;padding:0;display:grid;place-items:center}#hotbar[hidden]{display:none}#hotbar kbd{position:absolute;left:4px;top:1px;font:800 12px system-ui;color:#14213d}#hotbar.on{background:#ffd23f;box-shadow:0 0 0 3px #fff,0 0 0 6px #ff8a3d}#hotbar svg{margin-top:2px}',
      '#fireBtn{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:31;width:64px;height:64px;border-radius:50%;border:3px solid #14213d;background:#ff5a4a;box-shadow:0 4px 0 #14213d;font-size:30px;padding:0;cursor:pointer;touch-action:none;display:grid;place-items:center}#fireBtn[hidden]{display:none}#fireBtn:active{transform:translateY(3px);box-shadow:0 1px 0 #14213d}',
      '#xhair{position:fixed;left:50%;top:44%;width:30px;height:30px;margin:-15px 0 0 -15px;z-index:28;pointer-events:none;border:3px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 0 2px rgba(20,33,61,.7)}#xhair[hidden]{display:none}#xhair i{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff3b30}',
      /* táctil: encima del botón del jetpack, sin pisar los botones de salto ni de bajar */
      '@media (pointer:coarse){#hotbar{right:calc(max(18px,env(safe-area-inset-right,0px)) + 98px);bottom:calc(120px + env(safe-area-inset-bottom,0px));width:58px;height:58px}#fireBtn{right:max(18px,env(safe-area-inset-right,0px));bottom:calc(178px + env(safe-area-inset-bottom,0px))}}',
      'body.plOpen #hotbar,body.plOpen #fireBtn,body.plOpen #xhair{display:none}',
      'body.aimOn canvas{cursor:crosshair}'
    ].join('\n'); document.head.appendChild(st); }
    setInterval(() => { hotEl.hidden = !(PO.c && inW2()); if (!inW2() && EQ.on) setEquip(false, true); hotEl.classList.toggle('on', EQ.on); layoutFire(); }, 200);
    /* teclas: 1 = equipar/guardar, X = disparar */
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        if (!inW2() || modalOpen) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
        if (!PO.c) { toast('Aún no tienes la porotera: junta las 5 piezas del valle (' + PO.g.filter(Boolean).length + ' / 5)'); return; }
        if (tomOn()) { toast('En esta misión lanzas tomates'); return; } setEquip(!EQ.on);
      } else if (e.code === 'KeyQ' && EQ.on && !modalOpen) { setEquip(false, true); }
      else if (e.code === 'KeyX' && canFire() && !JET.on) { e.preventDefault(); EQ.fireHeld = true; tryFire(); }
    }, true);
    addEventListener('keyup', e => { if (e.code === 'KeyX') EQ.fireHeld = false; });
    /* ratón estilo RE4: botón derecho apunta (cámara al hombro y mira), botón izquierdo dispara */
    EQ.aim = false;
    cv.addEventListener('contextmenu', e => { if (inW2() && (EQ.on || tomOn())) e.preventDefault(); });
    cv.addEventListener('pointerdown', e => {
      if (!inW2() || modalOpen || !(EQ.on || tomOn())) return;
      if (e.button === 2) { e.preventDefault(); EQ.aim = true; EQ.aimId = e.pointerId; EQ.pz = cam.zoom; EQ.pp = cam.pitch; cam.pitch = Math.min(cam.pitch, .42); try { cv.setPointerCapture(e.pointerId); } catch (er) {} document.body.classList.add('aimOn'); layoutFire(); if (window.S6) S6.tick && S6.tick(); }
      else if (e.button === 0 && EQ.aim) { e.stopImmediatePropagation(); e.preventDefault(); EQ.fireHeld = true; EQ.lmb = e.pointerId; tryFire(); }
      else if (e.button === 0) { EQ.down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; }
    }, true);
    /* con el botón derecho apretado el navegador NO emite pointerdown/mousedown para el izquierdo: solo un pointermove con buttons=3. Se detecta el flanco aquí */
    cv.addEventListener('pointermove', e => { if (EQ.aim && EQ.on) { const l = !!(e.buttons & 1); if (l && !EQ.lpm) { EQ.lpm = true; EQ.fireHeld = true; tryFire(); } else if (!l && EQ.lpm) { EQ.lpm = false; EQ.fireHeld = false; } } }, true);
    cv.addEventListener('pointermove', e => { if (EQ.aim && EQ.aimId === e.pointerId && (e.buttons & 2)) { cam.yaw -= (e.movementX || 0) * .0055; cam.pitch = clamp(cam.pitch + (e.movementY || 0) * .0035, .08, 1.1); } }, true);
    cv.addEventListener('pointerup', e => {
      if (e.button === 2 && EQ.aim) { EQ.aim = false; EQ.lpm = false; EQ.fireHeld = false; document.body.classList.remove('aimOn'); cam.zoom = EQ.pz || 1; if (EQ.pp) cam.pitch = EQ.pp; layoutFire(); }
      else if (e.button === 0) { if (EQ.lmb === e.pointerId) { EQ.fireHeld = false; EQ.lmb = null; }
        const d = EQ.down; EQ.down = null; if (d && d.id === e.pointerId && inW2() && !modalOpen && (EQ.on) && !EQ.aim && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 && performance.now() - d.t < 450) { tryFire(); setTimeout(() => { walk = null; }, 0); } }
    }, true);
    window.addEventListener('blur', () => { if (EQ.aim) { EQ.aim = false; document.body.classList.remove('aimOn'); } EQ.fireHeld = false; });
    /* animación con la porotera: apuntar, pose de reposo y secuencia de inactividad */
    const IDLE = { t: 0, pitch: 0, yaw: 0, pull: 0, bonk: 0, shot: false, hit: false, on: false }; CITY.IDLE = IDLE;
    const ib = new T.Mesh(gBean, mBean); ib.scale.setScalar(1.25); ib.visible = false; cg.add(ib); CITY.ib = ib;
    const ease = x => x * x * (3 - 2 * x), seg2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
    W2.tick.push((t, dt) => {
      if (EQ.aim && EQ.on) cam.zoom += (.62 - cam.zoom) * Math.min(1, dt * 8);
      if (!(EQ.on && inW2()) || tomOn()) { IDLE.t = 0; IDLE.on = false; IDLE.pitch = IDLE.yaw = IDLE.pull = IDLE.bonk = 0; ib.visible = false; return; }
      const moving = Math.hypot(player.vx || 0, player.vz || 0) > .5 || player.air || EQ.aim || (EQ.rec > 0 && performance.now() > (IDLE.recUntil || 0)) || EQ.fireHeld || player.riding;
      if (moving || modalOpen || paused) { if (!IDLE.on || moving) { IDLE.t = 0; IDLE.on = false; ib.visible = false; IDLE.pitch = IDLE.yaw = IDLE.pull = IDLE.bonk = 0; IDLE.shot = IDLE.hit = false; } return; }
      IDLE.t += dt; if (IDLE.t < 2.2) return; IDLE.on = true; try { idleT = 0; } catch (e) {}
      const k = IDLE.t - 2.2, L = 9.2; if (k > L) { IDLE.t = 1.2; IDLE.shot = IDLE.hit = false; IDLE.bonk = 0; return; }
      /* 0-1.3 mira a la izquierda, 1.3-2.6 a la derecha, 2.6-3.3 sube al cielo, 3.3-4.0 tensa el globo, 4.0 dispara, 4.5-5.9 baja la guardia, ~6.1 le cae en la cabeza */
      let yaw = 0, pitch = 0, pull = 0;
      if (k < 2.6) { yaw = k < 1.3 ? -.85 * ease(seg2(k, 0, .5)) : -.85 + 1.7 * ease(seg2(k, 1.3, 1.75)); pull = .15; }
      else if (k < 4.0) { yaw = .85 * (1 - ease(seg2(k, 2.6, 3.1))); pitch = -1.1 * ease(seg2(k, 2.6, 3.3)); pull = .15 + .75 * ease(seg2(k, 3.3, 4.0)); }
      else if (k < 4.6) { pitch = -1.1; pull = 0; }
      else { pitch = -1.1 + 1.25 * ease(seg2(k, 4.6, 5.9)); pull = 0; }
      if (k >= 4.0 && !IDLE.shot) { IDLE.shot = true; EQ.rec = .28; IDLE.recUntil = performance.now() + 400; if (window.S6) S6.shot(); const f = [Math.sin(player.yaw), Math.cos(player.yaw)]; IDLE.bx = player.x + f[0] * .35; IDLE.bz = player.z + f[1] * .35; IDLE.by = player.y + 2.3; IDLE.bt = 0; ib.visible = true; }
      if (IDLE.shot && !IDLE.hit) { IDLE.bt += dt; const vy = 13, g = 14, T2 = IDLE.bt, hy = IDLE.by + vy * T2 - .5 * g * T2 * T2, ax = IDLE.bx + (player.x - IDLE.bx) * clamp(T2 / 2.05, 0, 1), az = IDLE.bz + (player.z - IDLE.bz) * clamp(T2 / 2.05, 0, 1); ib.position.set(ax, hy, az); ib.rotation.x += dt * 8;
        if (T2 > .4 && hy <= player.y + 1.95 && vy - g * T2 < 0) { IDLE.hit = true; ib.visible = false; IDLE.bonk = 1.7; burst(V(player.x, player.y + 2.1, player.z), 10, 3); splash(player.x, player.y + 2, player.z, 5, '#9a5a2d', 2); if (window.S6) { S6.hit && S6.hit(); setTimeout(() => S6.ouch && S6.ouch(), 90); } } }
      if (IDLE.bonk > 0) { IDLE.bonk -= dt; pitch = .15; yaw = 0; pull = 0; if (IDLE.bonk <= 0) IDLE.bonk = 0; }
      IDLE.yaw = yaw; IDLE.pitch = pitch; IDLE.pull = pull;
    });
    /* pose de los brazos: sostiene la porotera con las dos manos o lanza el tomate */
    { const _rp = rrumPose; rrumPose = function (dt, t) {
        _rp.apply(this, arguments);
        if (!inW2() || player.riding) return;
        if (tomOn()) { const rec = EQ.rec / .28; armL.rotation.x = -2.9 + (1 - rec) * 2.1 * (rec > 0 ? 1 : 0); if (!rec) armL.rotation.x = -.6 + Math.sin(t * 4) * .05; return; }
        if (!EQ.on) return;
        let pitch = 0, pull = .12, yawOff = 0, faceY = null;
        if (EQ.aim) { faceY = Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw)); pull = .62; }
        else if (IDLE.on) { pitch = IDLE.pitch; yawOff = IDLE.yaw; pull = IDLE.pull; }
        const rec = EQ.rec > 0 ? EQ.rec / .28 : 0; if (rec > 0) pull = 0;
        if (EQ.aim) pitch = -((.3 - cam.pitch) * 1.0);
        pitch = clamp(pitch, -1.25, .5);
        holdRoot.rotation.set(pitch, 0, 0); setPull(pull + (rec > 0 ? 0 : Math.sin(t * 2.2) * .02));
        const kick = rec * .08; holdRoot.position.z = -kick;
        armR.rotation.set(-1.41 + pitch * .95 + kick, 0, -.61); armL.rotation.set(-1.30 + pitch * .9 + pull * .28, 0, .93 - pull * .2);
        if (IDLE.on && IDLE.bonk > 0) { const b = IDLE.bonk; armL.rotation.set(-2.7 + Math.sin(t * 22) * .12, 0, .5); armR.rotation.set(-.4, 0, -.2); holdRoot.rotation.set(.45, 0, 0); body.rotation.z = Math.sin(t * 26) * .08 * Math.min(1, b); }
        if (faceY !== null) hero.rotation.y = faceY; else if (yawOff) hero.rotation.y = player.yaw + yawOff;
      }; }
  }
