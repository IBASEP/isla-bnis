  /* =====================================================================
     RONDA P5: contacto, islotes y grúa pisables, moto, ayuda de parkour,
     botón de terminar partida y portales concentrados en «Mi historia»
     ===================================================================== */
  /* ---------- contador de notas fuera (ya no hay notas coleccionables) ---------- */
  { const nc = document.getElementById('nchip'); if (nc && nc.parentNode) nc.parentNode.removeChild(nc); }

  /* ---------- islotes flotantes alrededor de la isla: ahora se pisan ---------- */
  const FLP = floaters.map(f => { const s = f.g.children[1] && f.g.children[1].geometry.parameters ? f.g.children[1].geometry.parameters.radiusTop : 2; const p = mkPlat({ x: f.g.position.x, z: f.g.position.z, r: s * .98, top: f.y0 + .15, safe: false }); p.fl = f; return p; });
  const flTick = t => FLP.forEach(p => { p.top = p.fl.g.position.y + .15; });

  /* ---------- grúa: el bloque de carga sube a la pluma y se puede pisar ---------- */
  const CRP = { k: 0 };
  { const jib = WE.jib, ld = jib.userData.load, cb = jib.userData.cable; ld.scale.set(1.45, 1, 1.45);
    const plat = { top: 39.1, crane: true, off: false, hit: (x, z) => { if (CRP.k < .85 || CRN.act) return false; const dx = x - 24, dz = z + 16, th = jib.rotation.y, lx = dx * Math.cos(th) - dz * Math.sin(th), lz = dx * Math.sin(th) + dz * Math.cos(th); return Math.abs(lx - 16) <= 1.5 && Math.abs(lz) <= 1.5; } };
    WE.plats.push(plat);
    WE.tick.push((t, dt) => {
      const up = W === WE && player.y > 20 && !CRN.act; CRP.k += ((up ? 1 : 0) - CRP.k) * Math.min(1, dt * 3);
      if (CRP.k > .002 && !CRN.act) { const tgt = -1.5; if (up) ld.position.y = ld.position.y + (tgt - ld.position.y) * Math.min(1, dt * 3); const topY = ld.position.y + .6, Lc = Math.max(.05, -.55 - topY); cb.position.y = (-.55 + topY) / 2; cb.scale.y = Lc / 12; plat.top = 40 + ld.position.y + .6; }
    }); }

  /* ---------- moto: si caes al vacío o la sueltas en el aire, no se queda flotando ---------- */
  { const _mount = mount; mount = function () { if (!player.riding && bike.world === W) { const s = support(bike.x, bike.z, bike.y + .3, .6); if ((bike.vy || 0) < -.5 || (s.y > NEG / 2 && s.y < bike.y - 1.2) || s.y <= NEG / 2) { if (typeof toast === 'function') toast('La moto todavía está cayendo: espera a que se apoye'); return; } } return _mount.apply(this, arguments); }; }

  /* ---------- botón «Terminar partida» ---------- */
  { const st = document.createElement('style'); st.textContent = '.hud.tl #btnContact{background:#4cc9f0;color:#14213d}.hud.tl #btnContact:hover{background:#8fe3fb}'; document.head.appendChild(st); }
  const mgEnd = document.createElement('button'); mgEnd.type = 'button'; mgEnd.id = 'mgEnd'; mgEnd.textContent = 'Terminar partida'; mgEnd.hidden = true; document.body.appendChild(mgEnd);
  { const st = document.createElement('style'); st.textContent = '#mgEnd{position:fixed;z-index:34;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));min-height:44px;padding:0 20px;border-radius:999px;border:3px solid #14213d;background:#ff5d73;color:#fff;font:700 16px var(--display,system-ui);box-shadow:0 4px 0 #14213d;cursor:pointer}#mgEnd:hover{background:#ff7c8e}#mgEnd[hidden]{display:none}@media (max-width:640px){#mgEnd{right:12px;bottom:calc(170px + env(safe-area-inset-bottom,0px));min-height:38px;font-size:14px;padding:0 14px}}'; document.head.appendChild(st); }
  const mgActive = () => { if (VLT.st === 'count' || VLT.st === 'show' || VLT.st === 'input') return 'vault'; if (URG.on) return 'urls'; if (CRN.act && CRN.mode === 'tb') return 'tower'; if (RH.on) return 'music'; if (RACE.state === 'run' || RACE.state === 'count') return 'race'; return ''; };
  mgEnd.addEventListener('click', () => {
    const a = mgActive(); if (!a) { mgEnd.hidden = true; return; }
    if (a === 'vault') { if (VLT.lvl >= 1) vaultEnd(false); else { VLT.st = 'idle'; VLT.armed = false; mgHide(); toast('Partida terminada'); setTimeout(() => { VLT.armed = true; }, 900); } }
    else if (a === 'urls') { urlEnd(false, 0, true); toast('Partida terminada'); }
    else if (a === 'tower') tbFinish('quit');
    else if (a === 'music') { if (RH.st === 'play') rhFinish(); else rhAbort(); }
    else if (a === 'race') { RACE.state = 'idle'; player.freeze = false; try { raceHud.hidden = true; cdown.hidden = true; ghost.visible = false; trickReset(); } catch (e) {} toast('Partida terminada'); }
    mgEnd.hidden = true; try { cv.focus({ preventScroll: true }); } catch (e) {}
  });
  setInterval(() => { const a = mgActive(); mgEnd.hidden = !a || modalOpen; }, 250);

  /* ---------- ayuda del parkour: tras 10 caídas se ofrece un camino alternativo ---------- */
  const PKH = { falls: +lsGet('isla-pk-falls', 0) || 0, asked: !!lsGet('isla-pk-asked', false), built: false, on: !!lsGet('isla-pk-help', false) };
  const pkBtn = document.createElement('button'); pkBtn.type = 'button'; pkBtn.id = 'pkHelpBtn'; pkBtn.textContent = '🪜 Ayuda del parkour'; pkBtn.hidden = true; document.body.appendChild(pkBtn);
  { const st = document.createElement('style'); st.textContent = '#pkHelpBtn{position:fixed;z-index:34;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));min-height:42px;padding:0 18px;border-radius:999px;border:3px solid #14213d;background:#ffd23f;color:#14213d;font:700 15px var(--display,system-ui);box-shadow:0 4px 0 #14213d;cursor:pointer}#pkHelpBtn[hidden]{display:none}@media (max-width:640px){#pkHelpBtn{right:12px;bottom:calc(170px + env(safe-area-inset-bottom,0px));font-size:13px}}'; document.head.appendChild(st); }
  function buildPkHelp() {
    if (PKH.built) return; PKH.built = true; const pads = PK.pads, pe = pads[PK.N - 1], TWO = Math.PI * 2, thp = [];
    pads.forEach((p, i) => { let a = Math.atan2(p.z, p.x); if (i > 0) while (a < thp[i - 1] - 1e-6) a += TWO; thp.push(a); });
    /* el camino acompaña la fila de plataformas principales, por fuera, subiendo a su ritmo, hasta la moto */
    const th0 = thp[0], thE = thp[PK.N - 1], TAIL = .22, FIN = .14, Rout = PK.R + 6.5, Rin = ISLG + 2.0, Rend = Math.hypot(pe.x, pe.z), y0 = .18, y1 = pe.top;
    const n = Math.ceil((thE - (th0 - TAIL)) * Rout / 3.2) + 1, PT = [];
    for (let i = 0; i < n; i++) { const a = th0 - TAIL + (thE - th0 + TAIL) * i / (n - 1), ta = clamp((a - (th0 - TAIL)) / TAIL, 0, 1), fb = clamp((thE - a) / FIN, 0, 1), sa = ta * ta * (3 - 2 * ta), sb = fb * fb * (3 - 2 * fb);
      const R2 = a < th0 ? Rin + (Rout - Rin) * sa : Rend + (Rout - Rend) * sb, top = a < th0 ? y0 + (pads[0].top - y0) * sa : pads[0].top + (y1 - pads[0].top) * (a - th0) / (thE - th0);
      PT.push({ x: Math.cos(a) * R2, z: Math.sin(a) * R2, top: i === n - 1 ? y1 : top }); }
    for (let i = 0; i < n; i++) {
      const q = PT[i], last = i === n - 1, g = new T.Group(); g.position.set(q.x, q.top, q.z); scene.add(g);
      if (last) { mesh(new T.CylinderGeometry(2.6, 2.4, .5, 18), '#ffd1e8', g, 0, -.25, 0); const rim = mesh(new T.TorusGeometry(2.45, .08, 6, 24), '#ffffff', g, 0, .01, 0); rim.rotation.x = Math.PI / 2; rim.castShadow = false; }
      else {
        const nx = PT[i + 1], dx = nx.x - q.x, dz = nx.z - q.z, dy = nx.top - q.top, Lh = Math.hypot(dx, dz), L = Lh + .5, psi = Math.atan2(dz, dx);
        g.rotation.y = -psi; const seg = new T.Group(); seg.position.set(Lh / 2, 0, 0); seg.rotation.z = Math.atan2(dy, Lh); g.add(seg);
        const dirt = i % 2 ? '#e9c46a' : '#f0d27e';
        mesh(new T.BoxGeometry(L, .44, 3.9), dirt, seg, 0, -.22, 0);
        [-1.82, 1.82].forEach(zz => mesh(new T.BoxGeometry(L, .2, .26), '#ffffff', seg, 0, .04, zz).castShadow = false);
        if (i % 3 === 1) mesh(new T.BoxGeometry(1.1, .05, .22), '#fff6c9', seg, 0, .02, 0).castShadow = false;
        /* barandas a ambos lados (menos en la entrada y en el tramo final hacia la moto) */
        const rails = i >= 3 && i < n - 3;
        if (rails) { [-1.86, 1.86].forEach(zz => { mesh(new T.BoxGeometry(L - .1, .08, .08), '#ffffff', seg, 0, 1.02, zz); mesh(new T.BoxGeometry(L - .1, .06, .06), '#ffffff', seg, 0, .56, zz);
            [-Lh / 2, Lh / 2].concat(Lh > 3.8 ? [0] : []).forEach(xx => mesh(new T.CylinderGeometry(.06, .06, 1.06, 8), '#ff8a3d', seg, xx, .5, zz)); }); }
        /* el pastelón entero es suelo: una plataforma inclinada por tramo (antes eran círculos con huecos entre ellos) */
        const ux = dx / Lh, uz = dz / Lh, top0 = q.top, sl = dy / Lh;
        const sp = mkPlat({ x: q.x + dx / 2, z: q.z + dz / 2, r: Lh / 2 + 1, top: top0, mesh: g, safe: true, hit: (px, pz) => { const rx = px - q.x, rz = pz - q.z, a = rx * ux + rz * uz, b = -rx * uz + rz * ux; if (a < -.25 || a > Lh + .25 || Math.abs(b) > 1.95) return false; sp.lh = top0 + sl * clamp(a, 0, Lh); return true; } });
        sp.hz = true; sp.lh = top0; sp.help = true;
        if (rails) { const yt = Math.max(q.top, nx.top) + 1.05, m = Math.max(2, Math.round(Lh / .7)); for (let k = 0; k <= m; k++) { const u = k / m, cx = q.x + dx * u, cz = q.z + dz * u; [-1, 1].forEach(sd => { W1.circles.push({ x: cx - uz * 1.88 * sd, z: cz + ux * 1.88 * sd, r: .26, yt, rail: 1 }); }); } }
      }
      w1Extra.push(g);
      if (last) { const pl = mkPlat({ x: q.x, z: q.z, r: 2.6, top: q.top, mesh: g, safe: true }); pl.help = true; }
    }
    PKH.on = true; lsSet('isla-pk-help', 1); pkBtn.hidden = true; toastL('¡Listo! Apareció un caminito amarillo que acompaña a las plataformas y sube directo hasta la moto.', 5200);
  }
  if (PKH.on) buildPkHelp();
  function pkAsk() {
    if (PKH.asked || PKH.on) return; PKH.asked = true; lsSet('isla-pk-asked', 1);
    whenFree(() => openModal('<span class="tag">Parkour</span><h2>¿Está muy difícil?</h2><p>¿El parkour no es lo tuyo? ¿Deseas una ayudita?</p><p class="sub">Si dices que sí, aparece un camino alternativo, de subida suave, que va a la par de las plataformas y te lleva hasta la moto.</p><div class="mrow"><button class="btn" type="button" id="pkNo">NO, yo puedo</button><button class="btn pri" type="button" id="pkYes" data-focus>SÍ, una ayudita</button></div>', r => {
      $('#pkYes', r).addEventListener('click', () => { closeModal(); buildPkHelp(); });
      $('#pkNo', r).addEventListener('click', () => { closeModal(); pkBtn.hidden = false; toast('Si cambias de idea, el botón «Ayuda del parkour» queda abajo'); });
    }));
  }
  pkBtn.addEventListener('click', () => { if (modalOpen) return; buildPkHelp(); });
  { const _rs = respawn; respawn = function () {
      if (W === W1 && !player.riding && player.safe && player.safe.y > .8 && player.safe.y < TY - 2 && !player.fromTrack) { PKH.falls++; lsSet('isla-pk-falls', PKH.falls); if (PKH.falls >= 10 && !PKH.asked && !PKH.on) setTimeout(pkAsk, 900); }
      return _rs.apply(this, arguments); }; }
  setInterval(() => { pkBtn.hidden = !(PKH.asked && !PKH.on && W === W1 && !modalOpen && !MGON); }, 400);

  /* ---------- portales: la isla lleva al Jardín Botánico; sus portales temáticos viven en la cúpula ---------- */
  { const lockMsg = () => domeLocked() ? 'Mira todos los proyectos (botón VER) para desbloquear el Jardín Botánico y los minijuegos' : '';
    let gateT = 0; const keep = [], gone = [];
    PORTALS.forEach(po => { if (po.w === W1 && po.to === 'historia') keep.push(po); else gone.push(po); });
    gone.forEach(po => { if (po.g.parent) po.g.parent.remove(po.g); const i = w1Extra.indexOf(po.g); if (i >= 0) w1Extra.splice(i, 1); });
    PORTALS.length = 0; keep.forEach(po => PORTALS.push(po)); keep.forEach(po => { po.gate = () => lockMsg(); });
    [portalA, portalB].forEach(po => { if (po.g.parent) po.g.parent.remove(po.g); po.x = po.z = 1e5; po.y = 1e5; po.g.visible = false; });
    /* final de la pista aérea: estacionamiento con Contrarreloj al centro y, un poco más atrás, volver a la isla y el Jardín Botánico */
    { const lp = road[road.length - 1], rx = -tdz, rz = tdx, P = (s0, u) => [lp[0] + tdx * s0 + rx * u, lp[1] + tdz * s0 + rz * u], th = Math.atan2(tdx, tdz);
      const inLot = (x, z) => { const dx = x - lp[0], dz = z - lp[1], s0 = dx * tdx + dz * tdz, u = dx * rx + dz * rz; return s0 > -3 && s0 < 21 && Math.abs(u) < 14; };
      const _rh = roadPlat.hit; roadPlat.hit = (x, z) => _rh(x, z) || (inLot(x, z) && (roadPlat.lh = TY, true));
      const c0 = P(9, 0), lg = new T.Group(); lg.position.set(c0[0], TY, c0[1]); lg.rotation.y = th; scene.add(lg); w1Extra.push(lg);
      box(28, .6, 24, '#3a4152', lg, 0, -.3, 0); box(28.6, .3, 24.6, '#dfe4ee', lg, 0, -.5, 0);
      [-1, 1].forEach(sd => { box(.18, .03, 10, '#ffffff', lg, sd * 14 - sd * .3, .02, 4).castShadow = false; });
      for (let i = -5; i <= 5; i++) { box(.14, .03, 4.2, '#ffffff', lg, i * 2.4, .02, -8.6).castShadow = false; box(.14, .03, 4.2, '#ffd23f', lg, i * 2.4, .02, 8.6).castShadow = false; }
      [[-13.4, -11.4], [13.4, -11.4], [-13.4, 11.4], [13.4, 11.4]].forEach(q => { cyl(.12, .15, 6, '#35435f', lg, q[0], 3, q[1], 8); sph(.45, '#fff2b0', lg, q[0], 6.2, q[1], 8, 6).castShadow = false; });
      { const ps = new T.Group(); ps.position.set(0, 0, -11.6); lg.add(ps); [-1, 1].forEach(sd => cyl(.1, .1, 3.2, '#35435f', ps, sd * 2.6, 1.6, 0, 6)); box(6, 1.5, .2, '#1f2a6e', ps, 0, 3.4, 0); plane(5.6, 1.2, signTex(1024, 220, '#1f2a6e', '#ffd23f', 'ESTACIONAMIENTO', 'final del circuito aéreo', '#ffffff'), ps, 0, 3.4, -.12, 0, Math.PI); }
      const pcr = mkPortal(W1, ...P(10, 0), 'carrera', 'Contrarreloj', '#2fd08a', '#d6ffe9', { y: TY, yaw: th });
      const pis = mkPortal(W1, ...P(6.2, -8.5), 'isla', 'Volver a la isla', '#ff8a3d', '#ffe58a', { y: TY, yaw: th, home: true });
      const pjb = mkPortal(W1, ...P(6.2, 8.5), 'historia', 'Jardín Botánico', '#ffb35c', '#fff3dc', { y: TY, yaw: th });
      pcr.gate = () => !bikeOK() ? 'Para el Contrarreloj necesitas la moto: junta los 7 pernos de la isla' : ''; pjb.gate = () => lockMsg();
      const back = { x: P(2, 0)[0], y: TY, z: P(2, 0)[1], yaw: th }; W1.arrive.valle = back; W1.arrive.carrera = back;
      CITY.LOT = { P, th, inLot };
      setInterval(() => { if (W === W1 && !player.warp && !PROG.disc.circuito && inLot(player.x, player.z) && Math.abs(player.y - TY) < 3) { PROG.disc.circuito = true; saveProg(); toast('¡Completaste el circuito aéreo! Contrarreloj desbloqueado'); } }, 500); }
    const BK = ['#ffb35c', '#fff3dc'];
    const bkp = (Wn, x, z, yaw) => { const po = mkPortal(Wn, x, z, 'historia', 'Volver al Jardín Botánico', BK[0], BK[1], { yaw }); return po; };
    /* detrás del punto de aparición y en el otro extremo de cada mapa */
    const behind = Wn => { const sp = Wn.spawn, y = Wn.yaw === undefined ? Math.PI : Wn.yaw; return [sp[0] - Math.sin(y) * 14, sp[2] - Math.cos(y) * 14, y]; };
    { const b = behind(W2); bkp(W2, 0, 16, Math.PI); bkp(W2, 30, -205, 0); }
    [WM, WE, WU, WB].forEach(Wn => { const b = behind(Wn); bkp(Wn, b[0], b[1], b[2]); bkp(Wn, 0, PZ, 0); });
    { const b = behind(WT); bkp(WT, b[0], b[1], b[2]); const pe = WT.pts[WT.pts.length - 1], de = WT.dirAt(WT.pts.length - 1); bkp(WT, pe[0], pe[1], de + Math.PI); }
    /* centro de mundos: cúpula de concreto blanco al final del Jardín Botánico (Contrarreloj queda en el estacionamiento de la pista) */
    const D = WH.dome, HUB = [[WM, 'Mundo Música', '#ff62b5', '#ffe0f0'], [WB, 'Bóveda', '#7aa7c7', '#e6f2ff'], [WU, 'Acortador de links', '#2aa8ff', '#eaffff'], [WE, 'Obra EDPs', '#ffa43a', '#ffe9c4'], [W2, 'Valle BNIS', '#8b7bff', '#1fe0ff'], [W1, 'Volver a la isla', '#ff8a3d', '#ffe58a', true]], RING = 14.5;
    HUB.forEach((h, i) => { const ang = (-85 + i * 34) * Math.PI / 180, x = D.x + RING * Math.sin(ang), z = D.z - RING * Math.cos(ang), yaw = Math.atan2(D.x - x, D.z - z), po = mkPortal(WH, x, z, h[0].id, h[1], h[2], h[3], { yaw, home: !!h[4] });
      po.gate = h[4] ? null : () => lockMsg();
      if (!h[4]) { WH.arrive = WH.arrive || {}; WH.arrive[h[0].id] = { x: D.x + (RING - 5) * Math.sin(ang), z: D.z - (RING - 5) * Math.cos(ang), yaw: Math.atan2(D.x - x, D.z - z) }; } });
    WH.arrive.isla = undefined;
    W1.arrive.historia = W1.arrive.historia;
    const portalGo = po => { if (po.gate) { const m = po.gate(); if (m) { const now = performance.now(); if (now - gateT > 3500) { gateT = now; toastL(m, 3800); } return; } } warpTo(po.to, po.home); };
    updPortals = function (t) {
      PORTALS.forEach((po, n) => { if (po.w !== W) return; po.disc.rotation.z = t * (n % 2 ? -.9 : .9); po.ring.rotation.z = t * .5; po.orbs.forEach((o, i) => { const a = t * 1.3 + i / po.orbs.length * TAU; o.position.set(Math.cos(a) * 2.9, Math.sin(a) * 2.9, Math.sin(t * 2 + i) * .3); });
        if (!player.warp && !modalOpen && RACE.state !== 'count' && (player.x - po.x) ** 2 + (player.z - po.z) ** 2 < 2.6 * 2.6 && Math.abs(player.y + 1 - po.y) < 4) portalGo(po); });
    };
    CITY.HUB = { O: [D.x, D.z], R: RING };
  }
  /* los islotes siguen su vaivén */
  { const _tick = typeof updWorlds === 'function' ? updWorlds : null; if (_tick) { updWorlds = function (dt, t) { if (W === W1) flTick(t); return _tick.apply(this, arguments); }; } }

  /* ---------- hojas: ninguna pegada a un commit (pernos) en el mismo punto ---------- */
  { const cm = commits.filter(c => c && c.m);
    W1.coins.forEach(c => { if (!cm.some(k => Math.hypot(k.x - c.x, k.z - c.z) < 2.6 && Math.abs((k.y + 1.4) - c.y) < 3)) return;
      let bi = 0, bd = 1e9; PK.pads.forEach((p, i) => { const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < bd) { bd = d; bi = i; } });
      const a = PK.pads[bi], b = PK.pads[Math.min(PK.pads.length - 1, bi + 1)]; if (a === b) return; c.x = (a.x + b.x) / 2; c.z = (a.z + b.z) / 2; c.y = (a.top + b.top) / 2 + 1.9; }); }
