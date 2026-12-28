  /* =====================================================================
     RONDA M: TORRE DE DUCTOS (estilo Tower Bloxx) en la grúa de la Obra EDPs
     - al operar la grúa la cámara pasa a un plano lateral 2.5D mirando la fachada del edificio
     - el ducto cuelga del gancho y oscila; Espacio lo suelta; hasta 250 ductos; 3 vidas
     - 20 ductos en pie = personaje Constructor; el edificio crece hasta la altura de la torre; la torre queda y se trepa
     ===================================================================== */
  const TBX = 9.7, TBZ = -10, TBMAX = 250, TBGB = WE.ground(TBX, TBZ) || 0;
  const TB = { on: false, n: 0, d: [], pool: [], lives: 3, ph: 0, hang: null, cool: 0, wob: 0, won: false, lift: 0, hy: 8, endT: 0, best: +lsGet('isla-tower-best', 0) || 0, items: [], falls: [], perf: 0, drops: 0, cir: null, ends: null, top: false };
  const tbTopY = () => TBGB + TB.n * DH;
  /* ---------- ductos (verticales, como el tubo rojo pegado a la fachada) ---------- */
  const tbGeo = { tube: new T.CylinderGeometry(DR, DR, DH, 18, 1, true), ring: new T.TorusGeometry(DR, .1, 6, 18) };
  const tbMat = rustCols.map(c => new T.MeshToonMaterial({ color: c, gradientMap: grad, side: T.DoubleSide })), tbRing = new T.MeshToonMaterial({ color: '#7a2d12', gradientMap: grad });
  function tbMk() {
    const g = new T.Group(); g.visible = false; WE.grp.add(g); const i = TB.pool.length;
    const tube = new T.Mesh(tbGeo.tube, tbMat[i % 3]); tube.castShadow = true; g.add(tube);
    [-1, 1].forEach(s => { const r = new T.Mesh(tbGeo.ring, tbRing); r.rotation.x = Math.PI / 2; r.position.y = s * (DH / 2 - .05); g.add(r); });
    const d = { g, st: 'off', x: TBX, y: 0, z: TBZ, vx: 0, vy: 0, vz: 0, sp: 0, t: 0, on: false }; TB.pool.push(d);
    WE.plats.push({ tb: true, get top() { return d.on ? d.y + DH / 2 : -1e4; }, hit(x, z) { return d.on && (x - d.x) * (x - d.x) + (z - d.z) * (z - d.z) <= (DR - .08) * (DR - .08); } });
    return d;
  }
  const tbGet = () => { let d = TB.pool.find(p => p.st === 'off'); if (!d) d = tbMk(); d.st = 'hang'; d.on = false; d.g.visible = true; d.g.rotation.set(0, Math.random() * 6, 0); d.sp = 0; d.vx = d.vy = d.vz = 0; return d; };
  const tbSync = d => { d.g.position.set(d.x, d.y, d.z); };
  /* ---------- el edificio crece hasta la altura de la torre ---------- */
  const TBF0 = 16.85, TBSL = 5.9; TB.slabs = []; TB.cols = [];
  { const g = WE.grp; [[-7, -15], [7, -15], [-7, -1], [7, -1], [0, -15], [-7, -8], [7, -8]].forEach(p => { const b = box(.9, 1, .9, '#b8bec9', g, p[0], 17, p[1]); b.visible = false; TB.cols.push(b); }); }
  function tbBuild(H) {
    const ext = H - (TBF0 - .35); TB.cols.forEach(c => { c.visible = ext > .6; c.scale.y = Math.max(.01, ext); c.position.y = (TBF0 - .35) + ext / 2; });
    const nl = H > TBF0 + 1 ? Math.floor((H - TBF0) / TBSL) : 0;
    for (let j = 0; j < nl; j++) tbFloor(j).g.visible = true;
    for (let j = nl; j < TB.fl.length; j++) if (TB.fl[j]) TB.fl[j].g.visible = false;
  }
  /* cada piso que crece con la torre es pisable, con hueco de escalera, escalera de hormigón desde el piso de abajo y barandas */
  TB.fl = [];
  function tbFloor(j) {
    if (TB.fl[j]) return TB.fl[j];
    const top = TBF0 + TBSL * (j + 1), base = top - TBSL, g = new T.Group(); WE.grp.add(g);
    const even = j % 2 === 0, xc = even ? 3.2 : -3.2, NS = 17, SH = TBSL / NS, SD = .6, dir = even ? 1 : -1, z0 = even ? -15.9 : -1.6;
    const za = Math.min(z0, z0 + dir * SD * NS) - .2, zb = Math.max(z0, z0 + dir * SD * NS) + .2, hx0 = xc - 1.15, hx1 = xc + 1.15;
    const F = { g, top }; TB.fl[j] = F;
    const bx = (x0, x1, z0b, z1b) => { if (x1 - x0 > .01 && z1b - z0b > .01) { const b = box(x1 - x0, .7, z1b - z0b, '#9ba2b0', g, (x0 + x1) / 2, top - .35, (z0b + z1b) / 2); b.castShadow = true; } };
    bx(-8.5, hx0, -16.5, .5); bx(hx1, 8.5, -16.5, .5); bx(hx0, hx1, -16.5, za); bx(hx0, hx1, zb, .5);
    WE.plats.push({ get top() { return g.visible ? top : -1e4; }, hit: (x, z) => g.visible && x >= -8.5 && x <= 8.5 && z >= -16.5 && z <= .5 && !(x > hx0 && x < hx1 && z > za && z < zb), floor: true });
    for (let k = 0; k < NS; k++) {
      const st = base + SH * (k + 1), sa = z0 + dir * SD * k, sb = z0 + dir * SD * (k + 1), lo = Math.min(sa, sb), hi = Math.max(sa, sb);
      box(2, st - (base - .02), SD, k % 2 ? '#a8aebb' : '#b7bcc8', g, xc, (st + base - .02) / 2, (lo + hi) / 2);
      WE.plats.push({ get top() { return g.visible ? st : -1e4; }, hit: (x, z) => g.visible && Math.abs(x - xc) <= 1 && z >= lo && z <= hi, step: true });
    }
    [-1, 1].forEach(sd => { const run = SD * NS, rise = TBSL, rl = box(.07, .07, Math.hypot(run, rise), '#ffc21a', g, xc + sd * 1.0, base + rise / 2 + 1.0, z0 + dir * run / 2); rl.rotation.x = Math.atan2(rise, run) * (dir > 0 ? -1 : 1); rl.castShadow = false; });
    const rail = (x0, z0b, x1, z1b) => { const L = Math.hypot(x1 - x0, z1b - z0b), b = box(L, .09, .09, '#ff7b2f', g, (x0 + x1) / 2, top + 1.0, (z0b + z1b) / 2); b.rotation.y = -Math.atan2(z1b - z0b, x1 - x0); b.castShadow = false; for (let u = 0; u <= L; u += 2.8) box(.09, 1.0, .09, '#ffc21a', g, x0 + (x1 - x0) * u / L, top + .5, z0b + (z1b - z0b) * u / L).castShadow = false; };
    rail(-8.4, -16.4, 8.4, -16.4); rail(-8.4, -16.4, -8.4, .4); rail(8.4, -16.4, 8.4, .4); rail(-8.4, .4, 8.4, .4);
    return F;
  }
  /* ---------- ayudas visuales: ancla amarilla en el suelo, tablero de récords, mástil que sube ---------- */
  { const ring = new T.Mesh(new T.RingGeometry(DR + .2, DR + .5, 34), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .7, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(TBX, TBGB + .08, TBZ); WE.grp.add(ring);
    const lb = pill('Torre de ductos · opera la grúa', '#ffd23f'); lb.position.set(TBX + 3.2, TBGB + 5.4, TBZ); lb.scale.set(5.2, 1.3, 1); WE.grp.add(lb); TB.lbl = lb;
    const mast = box(1.6, 1, 1.6, '#ffc21a', WE.jib.parent, 0, 40, 0); mast.visible = false; TB.mast = mast; }
  async function tbLoadBoard() { try { const r = await API.call('/torre.php'); TB.items = (r.items || []).slice(0, 10); } catch (e) { TB.items = lsGet('isla-tower-local', []).slice(0, 10); } TB.draw && TB.draw(); return TB.items; }
  { const bx = 36, bz = -26, bg = new T.Group(); bg.position.set(bx, 0, bz); bg.rotation.y = Math.atan2(-bx, -bz); WE.grp.add(bg);
    const cvB = document.createElement('canvas'); cvB.width = 800; cvB.height = 1000; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => cyl(.22, .26, 6, '#35435f', bg, s * 4.6, 3, -.1, 8)); box(10.2, 12.4, .5, '#14213d', bg, 0, 8.2, 0); plane(9.4, 11.6, tex, bg, 0, 8.2, .28);
    TB.draw = () => { const x = cvB.getContext('2d'); x.fillStyle = '#14213d'; x.fillRect(0, 0, 800, 1000); x.fillStyle = '#ffc21a'; x.fillRect(0, 0, 800, 150); x.fillStyle = '#3a2a00'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(70, 700); x.fillText('TORRE DE DUCTOS', 400, 62); x.font = F(32, 600); x.fillText('las 10 torres más altas · máx. ' + TBMAX, 400, 118);
      for (let i = 0; i < 10; i++) { const y = 168 + i * 82, it = TB.items[i]; x.fillStyle = i % 2 ? '#1b2a52' : '#223564'; x.fillRect(24, y, 752, 74); x.textAlign = 'left'; x.fillStyle = i < 3 ? ['#ffd23f', '#d9e1f2', '#ff9a4d'][i] : '#8fa0cc'; x.font = F(46, 700); x.fillText(String(i + 1).padStart(2, '0'), 48, y + 38); x.fillStyle = it ? '#ffffff' : '#5a679c'; x.font = F(42, 600); x.fillText(it ? String(it.name).slice(0, 16) : '· · ·', 140, y + (it && it.t ? 29 : 38));
        if (it && it.t) { x.fillStyle = '#8fa0cc'; x.font = F(24, 600); x.fillText(new Date(it.t).toLocaleDateString('es-CL'), 140, y + 58); } x.textAlign = 'right'; x.fillStyle = it ? '#ffc21a' : '#5a679c'; x.font = F(46, 700); x.fillText(it ? it.n + ' 🧱' : '', 760, y + 38); }
      if (!TB.items.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = F(34, 600); x.fillText('Sé el primero en levantar la torre', 400, 984); } tex.needsUpdate = true; };
    TB.draw(); const lb2 = pill('Torres más altas', '#ffc21a'); lb2.position.set(0, 15.6, 0); lb2.scale.set(6, 1.5, 1); bg.add(lb2); walkCol(WE, bx, bz, 1.2); tbLoadBoard(); }
  /* ---------- entrar y salir del juego ---------- */
  function tbClear() { TB.pool.forEach(d => { d.st = 'off'; d.on = false; d.g.visible = false; }); TB.n = 0; TB.d = []; TB.hang = null; TB.falls = []; if (TB.cir) { const i = WE.circles.indexOf(TB.cir); if (i >= 0) WE.circles.splice(i, 1); TB.cir = null; } tbBuild(0); }
  function tbAsk() {
    if (CRN.mode === 'tb' || modalOpen || player.warp || W !== WE || player.y < 37) return;
    if (TB.n > 0) openModal('<span class="tag">Torre de ductos</span><h2>Ya hay una torre de ' + TB.n + ' ductos</h2><p>Si juegas de nuevo, los obreros desarman esta torre y el edificio vuelve a su altura. Tu récord queda guardado.</p><div class="mrow"><button class="btn pri" id="tbGo" type="button">Desarmar y jugar</button><button class="btn" id="tbNo" type="button" data-focus>Mejor no</button></div>', r => { $('#tbNo', r).addEventListener('click', closeModal); $('#tbGo', r).addEventListener('click', () => { closeModal(); setTimeout(tbBegin, 60); }); });
    else tbBegin();
  }
  function tbBegin() {
    if (CRN.mode === 'tb' || modalOpen || player.warp || W !== WE) return; tbClear();
    TB.on = true; TB.lives = 3; TB.ph = 0; TB.cool = .4; TB.wob = 0; TB.won = false; TB.perf = 0; TB.endT = 0; TB.hy = 6.8; TB.lift = 0;
    CRN.act = true; CRN.mode = 'tb'; player.ctl = true; player.vx = player.vz = player.vy = 0; player.air = false; document.body.classList.add('inCtl'); hero.visible = false; camOv.on = true; CRN.zoom = cam.zoom; CRN.pitch = cam.pitch; cam.zoom = 1.3; cam.pitch = .07; CRN.th = WE.jib.rotation.y;
    camOv.x = TBX; camOv.z = TBZ; camOv.y = TBGB + .4; WE.jib.userData.cable.visible = WE.jib.userData.load.visible = false; setCUI('tb'); CRN.ph = 'idle'; WE.yardG.visible = false; TB.lbl.visible = false; CRN.ducts.forEach(d => { d.g.visible = false; });
    toastL(coarse ? 'Toca ⏏ Soltar cuando el ducto esté sobre la torre. Tienes 3 vidas' : 'Espacio suelta el ducto sobre la torre · 3 vidas · Esc termina', 6500);
  }
  function tbLeave() {
    TB.on = false; WE.yardG.visible = true; TB.lbl.visible = true; CRN.ducts.forEach(d => { d.g.visible = true; }); hero.visible = true; camOv.on = false; cam.zoom = CRN.zoom; cam.pitch = CRN.pitch; WE.jib.userData.cable.visible = WE.jib.userData.load.visible = true; WE.jib.position.y = 40; TB.mast.visible = false;
    CRN.act = false; CRN.mode = ''; player.ctl = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false; CRN.ph = 'idle';
    TB.d.forEach(d => { d.st = 'stack'; }); if (TB.hang) { TB.hang.st = 'off'; TB.hang.g.visible = false; TB.hang = null; }
    TB.falls.forEach(d => { d.st = 'off'; d.g.visible = false; }); TB.falls = [];
    player.y = DECKT; player.air = false; tbBuild(tbTopY() - TBGB);
    if (TB.n > 0) { TB.cir = TB.cir || { x: TBX, z: TBZ, r: DR + .2, yt: 0 }; TB.cir.yt = tbTopY(); if (WE.circles.indexOf(TB.cir) < 0) WE.circles.push(TB.cir); }
  }
  function tbFinish(why) {
    if (CRN.mode !== 'tb') return; const n = TB.n, win = TB.won, rec = n > TB.best; if (rec) { TB.best = n; lsSet('isla-tower-best', n); } tbLeave(); burst(V(TBX, tbTopY(), TBZ), 30, 8);
    if (n < 1) { toast('Sin ductos no hay torre. ¡Inténtalo de nuevo!'); return; }
    const msg = why === 'max' ? '¡Llegaste al máximo de ' + TBMAX + ' ductos!' : why === 'over' ? 'Se acabaron las vidas.' : 'Terminaste la torre.';
    whenFree(() => openModal('<span class="tag">Torre de ductos</span><h2>¡Torre de ' + n + ' ductos!</h2><p>' + msg + ' El edificio quedó de la misma altura' + (rec ? ' · ¡nuevo récord personal!' : '. Tu mejor torre: ' + TB.best + '.') + '</p><p>Los ductos quedan en su lugar: puedes trepar por la torre desde abajo (E).</p><label class="sr" for="tbName">Tu nombre</label><input id="tbName" class="inp" maxlength="24" placeholder="Tu nombre para el tablero" value="' + esc(lsGet('isla-tower-name', '')) + '" autocomplete="off"><div class="mrow"><button class="btn pri" type="button" id="tbSave">Anotarme en el tablero</button><button class="btn" type="button" id="tbCl">Cerrar</button></div><p class="soft" id="tbOut"></p>', r => {
      $('#tbCl', r).addEventListener('click', closeModal);
      $('#tbSave', r).addEventListener('click', async e => { const name = $('#tbName', r).value.trim(); if (name.length < 2) { $('#tbOut', r).textContent = 'Escribe al menos 2 letras.'; return; } e.currentTarget.disabled = true; lsSet('isla-tower-name', name);
        let ok = false, why2 = ''; try { await API.call('/torre.php', { name: name.slice(0, 24), n, web: '' }); ok = true; } catch (er) { why2 = apiWhy(er); }
        if (why2) { $('#tbOut', r).textContent = why2; $('#tbSave', r).disabled = false; return; }
        if (!ok) { const l = lsGet('isla-tower-local', []); l.push({ name: name.slice(0, 24), n, t: Date.now() }); l.sort((a, b) => b.n - a.n); lsSet('isla-tower-local', l.slice(0, 10)); }
        $('#tbOut', r).textContent = ok ? 'Guardado. ¡Gracias por jugar!' : 'Guardado en este navegador (aún no hay conexión con el servidor).'; ['#tbName', '#tbSave'].forEach(q => { const e2 = $(q, r); if (e2) e2.style.display = 'none'; }); const lb = r.querySelector('label[for=tbName]'); if (lb) lb.style.display = 'none'; tbLoadBoard(); });
    }));
    if (win && !PROG.unl.obra) unlockSuit('obra', 'Apilaste 20 ductos sin que la torre se cayera.');
  }
  function tbAbort() { if (CRN.mode === 'tb') { const n = TB.n; tbLeave(); if (n > 0) { if (n > TB.best) { TB.best = n; lsSet('isla-tower-best', n); } } } }
  /* ---------- soltar el ducto ---------- */
  function tbDrop() {
    if (CRN.mode !== 'tb' || !TB.hang || TB.cool > 0 || modalOpen || TB.endT > 0) return;
    const d = TB.hang; TB.hang = null; d.st = 'fall'; d.vy = 0; d.y = TB.hy - .3 - DH / 2; TB.cool = .55; TB.drops++; if (window.S6) S6.cRelease(); else beep(240, .08);
  }
  function tbPlace(d, u0) {
    d.st = 'stack'; d.on = true; d.vy = 0; d.y = TBGB + TB.n * DH + DH / 2; TB.d.push(d); TB.n = TB.d.length; const n = TB.n; d.x = TBX; d.g.rotation.set(0, d.g.rotation.y, 0);
    burst(V(d.x, d.y - DH / 2, d.z), 8, 3); if (window.S6) S6.thud(); else beep(200 + Math.min(n, 60) * 12, .16);
    const o = Math.abs(d.z - u0); if (o < .18) { TB.perf++; toast('¡Perfecto! ' + (TB.perf > 1 ? 'x' + TB.perf : '')); beep(660 + Math.min(TB.perf, 8) * 60, .12); } else TB.perf = 0;
    /* estabilidad: el centro de masa de lo que hay encima debe caer sobre cada ducto de abajo */
    let worstK = -1, worst = 0; for (let k = 0; k < n - 1; k++) { let sz = 0; for (let j = k + 1; j < n; j++) sz += TB.d[j].z; const dev = Math.abs(sz / (n - 1 - k) - TB.d[k].z); if (dev > worst) worst = dev; if (dev > DR * .98 && worstK < 0) worstK = k; }
    TB.wob = Math.max(TB.wob, Math.min(1, worst / (DR * .98)));
    if (worstK >= 0) { tbFall(worstK + 1); return; }
    if (worst > DR * .6) toast('¡Se tambalea! Centra el siguiente ducto');
    if (n === 20 && !TB.won) { TB.won = true; toastL('★ ¡20 ductos en pie! Ya ganaste el personaje Constructor (te lo entrego al terminar)', 6000); beep(523, .2); setTimeout(() => beep(784, .3), 160); }
    else if (n % 10 === 0) { toast('¡' + n + ' ductos!'); beep(587, .16); }
    tbBuild(tbTopY() - TBGB);
    if (n >= TBMAX) { TB.endT = 1.6; TB.endWhy = 'max'; }
  }
  /* los ductos desde la posición k hacia arriba se caen de la torre */
  function tbFall(k) {
    const dir = (() => { let sz = 0, c = 0; for (let j = k; j < TB.n; j++) { sz += TB.d[j].z; c++; } return (sz / c - TB.d[k - 1].z) >= 0 ? 1 : -1; })();
    const gone = TB.d.splice(k); TB.n = TB.d.length; gone.forEach((d, i) => { d.st = 'ball'; d.on = false; d.vz = dir * (2.5 + Math.random() * 3.5); d.vx = (Math.random() - .3) * 5; d.vy = 2 + Math.random() * 4; d.sp = (Math.random() - .5) * 8; d.t = 0; TB.falls.push(d); });
    TB.lives = 0; TB.wob = 0; TB.perf = 0; toastL('¡Se derrumbó la torre! Perdiste: se acabó la partida', 3600); beep(110, .45); tbBuild(tbTopY() - TBGB);
    TB.endT = 1.9; TB.endWhy = 'over';
  }
  function tbMiss(d, side) {
    d.st = 'ball'; d.on = false; d.vz = side * (3 + Math.random() * 1.5); d.vx = (Math.random() - .5) * 2; d.vy = 3; d.sp = side * 5; d.t = 0; TB.falls.push(d);
    TB.lives--; TB.perf = 0; toastL('Se cayó el ducto. ' + (TB.lives > 0 ? 'Te quedan ' + TB.lives + ' vidas' : 'Sin vidas'), 2800); beep(140, .3);
    if (TB.lives <= 0) { TB.endT = 1.6; TB.endWhy = 'over'; }
  }
  /* ---------- reloj del juego ---------- */
  function tbTick(dt, t) {
    if (CRN.act && CRN.mode === 'tclimb') return tbClimbTick(dt, t);
    if (!TB.on || CRN.mode !== 'tb') return;
    if (modalOpen) return;
    const topY = tbTopY(), n = TB.n, amp = Math.min(5.4, 3.0 + n * .1), om = Math.min(3.1, 1.5 + n * .035);
    TB.cool = Math.max(0, TB.cool - dt); TB.wob = Math.max(0, TB.wob - dt * .2);
    if (TB.endT > 0) { TB.endT -= dt; if (TB.endT <= 0) { tbFinish(TB.endWhy); return; } }
    if (!TB.hang && !TB.endT && TB.cool <= 0 && TB.lives > 0 && n < TBMAX) { TB.hang = tbGet(); TB.hang.st = 'hang'; }
    TB.ph += dt * om; const u = TB.endT > 0 ? 0 : Math.sin(TB.ph) * amp, hxT = TBX, hzT = TBZ + u;
    /* altura del gancho; la grúa sube con la torre */
    TB.hy += (topY + 6.8 - TB.hy) * Math.min(1, dt * 3); const liftT = Math.max(0, TB.hy + 3.4 - 39.1); TB.lift += (liftT - TB.lift) * Math.min(1, dt * 4);
    /* pluma y carro siguen al gancho */
    const tTh = Math.atan2(-(hzT - CZ), hxT - CX), tTx = Math.hypot(hxT - CX, hzT - CZ); CRN.th = tTh; CRN.tx = tTx; CRN.hx = CX + tTx * Math.cos(tTh); CRN.hz = CZ - tTx * Math.sin(tTh); const hx = CRN.hx, hz = CRN.hz; CRN.hy = TB.hy; WE.jib.rotation.y = tTh; WE.jib.position.y = 40 + TB.lift;
    TB.mast.visible = TB.lift > .05; TB.mast.scale.y = TB.lift + 1.2; TB.mast.position.y = 39 + (TB.lift + 1.2) / 2;
    trol.position.set(hx, 39.15 + TB.lift, hz); trol.rotation.y = tTh; mag.position.set(hx, TB.hy, hz); const L = 39.1 + TB.lift - TB.hy; cableM.scale.y = Math.max(.01, L); cableM.position.set(hx, TB.hy + L / 2, hz);
    /* línea de plomada y anillo de aterrizaje sobre la torre */
    const uTop = n ? TB.d[n - 1].z : TBZ, off = Math.abs(hz - uTop), okc = off < .3 ? '#7ff0b8' : off < .9 ? '#ffe066' : '#ff8a5c';
    plumb.scale.y = Math.max(.01, TB.hy - .3 - topY); plumb.position.set(hx, topY + (TB.hy - .3 - topY) / 2, hz); landR.position.set(hx, topY + .12, hz); landR.material.color.set(okc); plumb.material.color.set(okc);
    if (TB.hang) { const d = TB.hang; d.x = hx; d.z = hz; d.y = TB.hy - .3 - DH / 2; d.g.rotation.z = Math.cos(TB.ph) * .05 * (u / Math.max(amp, 1)); tbSync(d); }
    /* ducto que cae */
    for (const d of TB.pool) {
      if (d.st === 'fall') {
        const base0 = d.y - DH / 2; d.vy -= 34 * dt; d.y += d.vy * dt; const base = d.y - DH / 2; tbSync(d);
        if (base0 >= topY - .02 && base <= topY + .02 && d.vy < 0) { const o = d.z - uTop; if (Math.abs(o) <= DR * .98 + .0001) { tbPlace(d, uTop); } else tbMiss(d, o >= 0 ? 1 : -1); }
        else if (base <= TBGB) { tbMiss(d, 1); }
      } else if (d.st === 'ball') {
        d.t += dt; d.z += d.vz * dt; d.x += d.vx * dt; d.vy -= 32 * dt; d.y += d.vy * dt; d.g.rotation.z += d.sp * dt; if (d.y < TBGB + DR) { d.y = TBGB + DR; if (d.vy < -3) d.vy *= -.25; else { d.vy = 0; d.vz *= .86; d.vx *= .86; d.sp *= .8; } }
        tbSync(d); if (d.t > 2.4) { burst(V(d.x, d.y, d.z), 8, 3); d.st = 'off'; d.g.visible = false; const i = TB.falls.indexOf(d); if (i >= 0) TB.falls.splice(i, 1); }
      }
    }
    /* balanceo de la torre */
    for (let i = 0; i < TB.d.length; i++) { const d = TB.d[i]; d.g.position.set(d.x, d.y, d.z + Math.sin(t * 7 + i * .4) * TB.wob * .12 * (i / Math.max(1, TB.d.length))); }
    /* cámara 2.5D: plano lateral sobre la fachada */
    let dy = Math.PI / 2 - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 3.2);
    camOv.x += (TBX - camOv.x) * Math.min(1, dt * 6); camOv.z += (TBZ - camOv.z) * Math.min(1, dt * 6); camOv.y += (topY + .4 - camOv.y) * Math.min(1, dt * 3.2);
    const ab = $('#craneAct'); if (ab) { ab.disabled = !TB.hang || TB.cool > 0 || TB.endT > 0; }
    mgShow('Torre · ' + n + ' ductos', '♥'.repeat(Math.max(0, TB.lives)) + '♡'.repeat(Math.max(0, 3 - TB.lives)) + ' · ducto caído −1 vida · torre derrumbada = pierdes · ' + (coarse ? 'toca ⏏ Soltar' : 'Espacio suelta') + (TB.best ? ' · récord ' + TB.best : '') + (TB.won ? ' · ★ Constructor' : ' · 20 = personaje'));
  }
  /* ---------- trepar la torre terminada ---------- */
  const tbCx = TBX + DR + .45;
  function tbClimbStart(fromTop, atY) {
    if (CRN.act || player.warp || modalOpen || TB.on || TB.n < 1) return; if (player.riding) dismount();
    CRN.act = true; CRN.mode = 'tclimb'; CRN.cl = 0; player.ctl = true; player.x = tbCx; player.z = TB.d[0].z; player.y = atY !== undefined ? clamp(atY, TBGB, tbTopY()) : fromTop ? tbTopY() : TBGB; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = -Math.PI / 2; walk = null;
    document.body.classList.add('inCtl'); setCUI('climb'); toast(coarse ? 'Sube con ▲ por la torre. ⤴ para soltarte' : 'W/↑ sube, S/↓ baja, Shift más rápido, Espacio te suelta. Arriba, W o E te deja sobre el último ducto');
  }
  function tbClimbOff(top) {
    CRN.act = false; CRN.mode = ''; player.ctl = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null;
    if (top) { const d = TB.d[TB.n - 1]; player.x = d.x; player.z = d.z; player.y = tbTopY() + .05; toastL('Estás sobre el último ducto. Para bajar, usa E aquí mismo', 4500); } else { player.x = tbCx + .8; player.y = TBGB; }
  }
  function tbClimbTick(dt) {
    const up = keys.up || CRN.b.up || jv.y < -.45, dn = keys.down || CRN.b.down || jv.y > .45, v = ((up ? 1 : 0) - (dn ? 1 : 0)) * 4.2 * (keys.run ? 2.2 : 1), top = tbTopY();
    if (TB.n < 1) { tbClimbOff(false); return; } const d0 = TB.d[Math.min(TB.d.length - 1, Math.max(0, Math.floor((player.y - TBGB) / DH)))] || TB.d[0];
    player.y = clamp(player.y + v * dt, TBGB, top); CRN.cl += v * dt; player.air = false; player.vx = player.vz = 0; player.x = tbCx; player.z = d0.z; player.yaw = -Math.PI / 2;
    if (dn && player.y <= TBGB + .01) { tbClimbOff(false); return; }
    CRN.top = player.y >= top - .02; const cb = handUI.querySelector('[data-a=cab]'); if (cb) { cb.hidden = !CRN.top; cb.textContent = 'Subir a la torre (E)'; }
    if (CRN.top && up && CRN.topT > .25) { tbClimbOff(true); return; } CRN.topT = CRN.top ? (CRN.topT || 0) + dt : 0;
    mgShow('Torre de ' + TB.n + ' ductos', CRN.top ? 'Llegaste arriba. W o E para pararte sobre el último ducto' : (coarse ? 'Usa ▲ y ▼' : 'W/↑ sube · S/↓ baja · Shift rápido · Espacio salta'));
  }
  CUI.tb = '<span style="flex:1 1 auto"></span><div class="side"><button class="btn pri" data-a="act" id="craneAct" style="min-width:170px;min-height:62px;font-size:20px">⏏ Soltar ducto</button><button class="btn" data-a="exit">✖ Terminar la torre</button></div>';
  KEYS_HTML.tb = '<h4>Torre de ductos</h4><b>Espacio</b>: soltar el ducto sobre la torre<br>Anillo verde = bien centrado; si se ladea, la torre se tambalea<br>20 ductos en pie = personaje Constructor<br><b>Esc</b>: terminar la torre';
  spotOf(WE, '__tower_up', TBX + 1.2, TBZ, 4.2, 'Trepar la torre', () => tbClimbStart(false, player.y)); WE.spots[WE.spots.length - 1].ok = () => TB.n > 0 && !TB.on && player.y < tbTopY() - .8 && !CRN.act;
  spotOf(WE, '__tower_down', TBX, TBZ, 2.6, 'Bajar por la torre', () => tbClimbStart(true)); WE.spots[WE.spots.length - 1].ok = () => TB.n > 0 && !TB.on && player.y > TBGB + 2 && Math.abs(player.y - tbTopY()) < 1.2 && !CRN.act;
  { const ow = WE.onLeave; WE.onLeave = f => { tbAbort(); if (ow) ow(f); }; }
