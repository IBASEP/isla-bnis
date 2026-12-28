  /* ================= RONDA E: minijuegos, reproductor, botones de suelo y detalles ================= */
  const camOv = { on: false, x: 0, z: 0, y: 0 };
  { const st = document.createElement('style'); st.textContent = [
    '#mgHud{position:fixed;z-index:11;top:calc(max(12px,env(safe-area-inset-top,0px)) + 62px);left:50%;transform:translateX(-50%);background:var(--paper);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:6px 16px;text-align:center;font:700 20px var(--display);color:var(--ink);pointer-events:none;max-width:min(94vw,560px)}#mgHud small{display:block;font:600 12px var(--body);color:var(--soft)}#mgHud[hidden]{display:none}',
    '#craneUI{position:fixed;z-index:12;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 12px;pointer-events:none}#craneUI[hidden]{display:none}#craneUI .btn{pointer-events:auto;min-height:50px;min-width:54px;padding:0 14px;font-size:16px;touch-action:none;user-select:none;-webkit-user-select:none}',
    'body.inCtl #jump,body.inCtl #joy,body.inCtl #btnJet,body.inCtl #btnDown,body.inCtl #prompt{display:none!important}',
    'body.inmw #stars,body.inmw #bytes,body.inmw #nchip,body.inmw #pchip,body.inmw #btnReset,body.inmw #help{display:none!important}',
    '#btnProj{display:none}body.inmw #btnProj{display:inline-flex;align-self:flex-start;text-align:left}',
    '#npChip{display:flex;align-items:center;gap:6px;max-width:100%}#npChip[hidden]{display:none}#npChip b{font:700 13px var(--display);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px}#npChip button{min-height:34px;min-width:36px;padding:0 8px;font-size:14px}',
    '@media (max-width:1180px){#craneKeys{display:none!important}}@media (max-width:640px){#npChip{flex-basis:100%}#craneUI .btn{min-height:46px;font-size:14px;padding:0 10px}}'
  ].join('\n'); document.head.appendChild(st); }
  const mgEl = document.createElement('div'); mgEl.id = 'mgHud'; mgEl.hidden = true; mgEl.innerHTML = '<b id="mgT"></b><small id="mgS"></small>'; document.body.appendChild(mgEl);
  const mgT = $('#mgT'), mgS = $('#mgS');
  const mgShow = (t, s) => { mgEl.hidden = false; if (mgT.textContent !== t) mgT.textContent = t; if (mgS.textContent !== (s || '')) mgS.textContent = s || ''; };
  const mgHide = () => { mgEl.hidden = true; };
  const rnd2 = mkRng2(20260909);

  /* ---------- botón fijo para ver los detalles del proyecto en cada mapa temático ---------- */
  const PROJ_OF = { musica: ['bbazz', 'Ver detalles del proyecto'], edps: ['edps', 'Ver detalles del proyecto'], url: ['url', 'Ver detalles del proyecto'], boveda: ['boveda', 'Ver detalles del proyecto'], historia: ['sobre', 'Ver mi perfil'] };
  const btnProj = document.createElement('button'); btnProj.id = 'btnProj'; btnProj.type = 'button'; btnProj.className = 'btn pri'; btnProj.textContent = 'ⓘ Ver detalles del proyecto'; document.querySelector('.hud.tl').appendChild(btnProj);
  btnProj.addEventListener('click', () => { const p = PROJ_OF[W.id]; if (p && !modalOpen) infoModal(p[0]); cv.focus({ preventScroll: true }); });

  /* =====================================================================
     GRÚA TORRE (Obra EDPs): escalera, cabina y pila de 10 ductos
     ===================================================================== */
  const CX = 24, CZ = -16, LADY = 39.4, SITE = { x: 20.5, z: -3 }, DH = 1.9, DR = 1.0, NDUCT = 14;
  const CRN = { act: false, mode: '', th: 0, tx: 14, hy: 18, carry: null, ducts: [], stack: [], done: !!lsGet('isla-crane-done', false), cool: 0, b: {}, wob: 0, win: 0, falls: 0, top: false, zoom: 1, pitch: .98, init: false, tip: 0 };
  const CRG = new T.Group(); WE.grp.add(CRG); CRG.visible = true;
  const HYT = 27, DESC = 13, ASC = 15; CRN.ph = 'idle'; CRN.hx = 0; CRN.hz = 0; CRN.mx = 0; CRN.mz = 0; CRN.tidy = 0;
  /* acopio de ductos: filas ordenadas sobre tarimas, pegado a la obra (como en una faena real) */
  const YARD = []; for (let c = 0; c < 2; c++) for (let r = 0; r < 7; r++) YARD.push({ x: 13.3 + c * 2.35, z: -14.2 + r * 2.2 });
  { const yg = new T.Group(); yg.position.set(0, 0, 0); WE.grp.add(yg); WE.yardG = yg; [0, 1].forEach(c => { box(2.7, .16, 16.2, '#a9794a', yg, 13.3 + c * 2.35, .08, -7.1).castShadow = false; for (let k = 0; k < 8; k++) box(2.7, .06, 1.5, '#8d6339', yg, 13.3 + c * 2.35, .19, -14.4 + k * 2.1 - 0.1).castShadow = false; });
    [-16.6, 2.3].forEach(z => [12, 16.6].forEach(x => cyl(.1, .12, 1.0, '#ffc21a', yg, x, .5, z, 6))); const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), b = box(L, .12, .08, '#ff7b2f', yg, (x0 + x1) / 2, .85, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); b.castShadow = false; }; fence(12, 2.3, 16.6, 2.3); fence(12, -16.6, 16.6, -16.6); fence(11.4, -16.6, 11.4, 2.3);
    const lb0 = pill('Acopio de ductos', '#ffc21a'); lb0.position.set(14.45, 3.6, 2.3); lb0.scale.set(4.4, 1.2, 1); yg.add(lb0); }
  /* zona de obra donde se apila */
  { const sg = new T.Group(); sg.position.set(SITE.x, .05, SITE.z); WE.grp.add(sg);
    sg.visible = false; box(5.4, .1, 5.4, '#2b2f3a', sg, 0, 0, 0).castShadow = false; for (let k = 0; k < 8; k++) box(.6, .12, 5.4, k % 2 ? '#ffd23f' : '#2b2f3a', sg, -2.4 + k * .69, .02, 0).castShadow = false;
    box(3.6, .14, 3.6, '#3d4354', sg, 0, .06, 0).castShadow = false; const rg = new T.Mesh(new T.TorusGeometry(2.2, .08, 6, 36), new T.MeshBasicMaterial({ color: '#ffd23f' })); rg.rotation.x = Math.PI / 2; rg.position.y = .16; sg.add(rg);
    const ol = new T.Mesh(new T.CylinderGeometry(DR + .15, DR + .15, DH * 10, 20, 1, true), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .08, side: T.DoubleSide, depthWrite: false })); ol.position.y = DH * 5; sg.add(ol);
    const tp = new T.Mesh(new T.RingGeometry(DR - .1, DR + .15, 28), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .55, side: T.DoubleSide })); tp.rotation.x = -Math.PI / 2; tp.position.y = DH * 10; sg.add(tp);
    const lb = pill('Obra · apila 10 ductos', '#ffd23f'); lb.position.set(0, 4.4, 0); lb.scale.set(4.2, 1.2, 1); sg.add(lb); }
  stand(WE, 28.5, 3.5, -.7, 6.4, 2.6, 4.4, '#ffc21a', '#14213d', 'GRÚA TORRE', '¿cuántos ductos eres capaz de apilar?');
  spotOf(WE, '__crane_up', CX, CZ + 2.5, 2.6, 'Subir por la escalera', () => craneStart(false, player.y)); WE.spots[WE.spots.length - 1].ok = () => player.y < LADY - 1.5 && !CRN.act;
  spotOf(WE, '__crane_down', CX, CZ + 3.0, 2.4, 'Bajar por la escalera', () => craneStart(true)); WE.spots[WE.spots.length - 1].ok = () => player.y > 37;
  spotOf(WE, '__crane_cab', CX - 2.1, CZ - 1.9, 2.4, 'Operar la grúa', () => tbAsk()); WE.spots[WE.spots.length - 1].ok = () => player.y > 37;
  /* aparatos de la grúa: carro, cable, electroimán, línea de plomada y anillo de aterrizaje */
  const trol = box(1.6, .7, 1.6, '#3a8bd8', CRG, 0, 39.2, 0), cableM = cyl(.05, .05, 1, '#333b4d', CRG, 0, 15, 0, 5), mag = new T.Group(); CRG.add(mag);
  cyl(.7, .7, .5, '#2a3350', mag, 0, 0, 0, 16); cyl(.9, .9, .12, '#ffc21a', mag, 0, -.28, 0, 16); cyl(.12, .12, .5, '#555d6e', mag, 0, .45, 0, 8);
  const plumb = new T.Mesh(new T.CylinderGeometry(.025, .025, 1, 5), new T.MeshBasicMaterial({ color: '#7ff0b8', transparent: true, opacity: .55 })); CRG.add(plumb);
  const landR = new T.Mesh(new T.TorusGeometry(DR, .06, 6, 28), new T.MeshBasicMaterial({ color: '#7ff0b8' })); landR.rotation.x = Math.PI / 2; CRG.add(landR);
  const rustCols = ['#a8461f', '#b5522a', '#9c3f1b'];
  function mkDuct(i) {
    const g = new T.Group(); CRG.add(g); const body = new T.Group(); g.add(body);
    const tube = new T.Mesh(new T.CylinderGeometry(DR, DR, DH, 20, 1, true), new T.MeshToonMaterial({ color: rustCols[i % 3], gradientMap: grad, side: T.DoubleSide })); tube.castShadow = true; body.add(tube);
    [-1, 1].forEach(s => { const r = mesh(new T.TorusGeometry(DR, .11, 8, 22), '#7a2d12', body, 0, s * (DH / 2 - .05), 0); r.rotation.x = Math.PI / 2; });
    [-.4, .4].forEach(y => { const r = mesh(new T.TorusGeometry(DR + .01, .05, 6, 22), '#8a3517', body, 0, y, 0); r.rotation.x = Math.PI / 2; });
    return { g, body, x: 0, z: 0, y: DR, st: 'ground', tilt: 1, vx: 0, vz: 0, vy: 0, yaw: i * 1.7 };
  }
  for (let i = 0; i < NDUCT; i++) CRN.ducts.push(mkDuct(i));
  /* los ductos se pueden pisar: acostados en el acopio (por arriba) o parados en la pila */
  CRN.ducts.forEach(d => WE.plats.push({ duct: true,
    get top() { return d.st === 'ground' ? d.y + DR : d.st === 'stack' ? d.y + DH / 2 : -1e4; },
    hit(x, z) { const dx = x - d.x, dz = z - d.z; if (d.st === 'stack') return dx * dx + dz * dz <= (DR - .08) * (DR - .08); if (d.st !== 'ground') return false; const c = Math.cos(d.yaw), s = Math.sin(d.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) <= DH / 2 && Math.abs(lz) <= .62; } }));
  const slotFree = (i, ex) => !CRN.ducts.some(d => d !== ex && d.st === 'ground' && Math.hypot(d.x - YARD[i].x, d.z - YARD[i].z) < 1.3);
  function ductHome(d, anim) { let k = CRN.ducts.indexOf(d); if (!slotFree(k, d)) { k = YARD.findIndex((s, i) => slotFree(i, d)); if (k < 0) k = 0; } d.x = YARD[k].x; d.z = YARD[k].z; d.y = DR; d.tilt = 1; d.yaw = 0; d.placed = false; d.st = 'ground'; if (anim) burst(V(d.x, 1, d.z), 8, 3); }
  const ductReach = d => { const r = Math.hypot(d.x - CX, d.z - CZ); return r >= 5 && r <= 23; };
  function scatterGround() { CRN.ducts.forEach(d => { if (d.st === 'ground' || d.st === 'ball' || d.st === 'fall') { if (!d.init) { d.init = true; ductHome(d); } } }); }
  CRN.ducts.forEach(d => { d.init = true; ductHome(d); ductSync(d); });
  const handUI = document.createElement('div'); handUI.id = 'craneUI'; handUI.hidden = true; document.body.appendChild(handUI);
  const keysUI = document.createElement('div'); keysUI.id = 'craneKeys'; keysUI.hidden = true; document.body.appendChild(keysUI);
  { const st = document.createElement('style'); st.textContent = '#craneKeys{position:fixed;z-index:11;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));background:var(--paper);border:3px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);padding:8px 12px;font:600 13px/1.5 var(--body);color:var(--ink);max-width:min(300px,46vw);pointer-events:none}#craneKeys[hidden]{display:none}#craneKeys b{display:inline-block;min-width:1.6em;text-align:center;background:var(--ink);color:#fff;border-radius:6px;padding:0 5px;margin-right:4px;font:700 12px var(--display)}#craneKeys h4{margin:0 0 4px;font:700 14px var(--display)}#craneUI .dpad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(2,50px);gap:6px}#craneUI .dpad .btn{min-width:0;padding:0}#craneUI .dpad [data-a=up]{grid-column:2;grid-row:1}#craneUI .dpad [data-a=left]{grid-column:1;grid-row:2}#craneUI .dpad [data-a=down]{grid-column:2;grid-row:2}#craneUI .dpad [data-a=right]{grid-column:3;grid-row:2}#craneUI .side{display:flex;flex-direction:column;gap:8px;justify-content:flex-end}#craneUI{align-items:flex-end;justify-content:space-between}@media (pointer:coarse){#craneKeys{display:none}}@media (max-width:640px){#craneKeys{display:none}}'; document.head.appendChild(st); }
  const KEYS_HTML = {
    climb: '<h4>Escalera de la grúa</h4><b>W</b>/<b>↑</b> subir · <b>S</b>/<b>↓</b> bajar · <b>Shift</b> más rápido<br>Arriba, <b>W</b> o <b>E</b> te deja en la plataforma<br><b>Espacio</b> te suelta saltando · <b>Esc</b> bajar de la escalera',
    op: '<h4>Panel de mando</h4><b>W</b><b>A</b><b>S</b><b>D</b> o flechas: mover el imán<br><b>Espacio</b>: agarrar / soltar el ducto<br><b>Esc</b>: salir de la cabina'
  };
  const CUI = {
    climb: '<span></span><div class="side" style="flex-direction:row;flex-wrap:wrap;justify-content:center"><button class="btn" data-a="up">▲ Subir escalera</button><button class="btn" data-a="down">▼ Bajar escalera</button><button class="btn pri" data-a="cab" hidden>Pasar a la plataforma (E)</button><button class="btn" data-a="jump">⤴ Saltar</button><button class="btn" data-a="exit">✖ Bajar de la escalera</button></div><span></span>',
    op: '<div class="dpad"><button class="btn" data-a="up" aria-label="Mover el imán hacia arriba">▲</button><button class="btn" data-a="left" aria-label="Mover a la izquierda">◀</button><button class="btn" data-a="down" aria-label="Mover hacia abajo">▼</button><button class="btn" data-a="right" aria-label="Mover a la derecha">▶</button></div><div class="side"><button class="btn pri" data-a="act" id="craneAct" style="min-width:150px">🧲 Agarrar</button><button class="btn" data-a="exit">✖ Salir de la cabina</button></div>'
  };
  function setCUI(m) { handUI.innerHTML = CUI[m]; handUI.hidden = false; keysUI.innerHTML = KEYS_HTML[m]; keysUI.dataset.m = m; keysUI.hidden = false; CRN.b = {}; }
  handUI.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); const a = b.dataset.a; if (a === 'cab') craneDeck(); else if (a === 'act') craneAct(); else if (a === 'jump') climbJump(); else if (a === 'exit') craneBack(); else { CRN.b[a] = true; } });
  const bUp = () => { CRN.b = {}; }; handUI.addEventListener('pointerup', bUp); handUI.addEventListener('pointercancel', bUp); handUI.addEventListener('pointerleave', bUp);
  const LAD = { x: CX, z: CZ + 1.5 }, DECKT = 39.45;
  function craneStart(fromTop, atY) {
    if (CRN.act || player.warp || modalOpen) return; if (player.riding) dismount();
    if (CRN.stack.length >= 10) { CRN.stack.forEach(d => ductHome(d, true)); CRN.stack = []; CRN.win = 0; CRN.wob = 0; }
    CRN.act = true; CRN.mode = 'climb'; CRN.cl = 0; player.ctl = true; player.x = LAD.x; player.z = LAD.z; player.y = atY !== undefined ? clamp(atY, WE.ground(LAD.x, LAD.z), LADY) : fromTop ? LADY : WE.ground(LAD.x, LAD.z); player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = Math.PI; walk = null;
    document.body.classList.add('inCtl'); setCUI('climb'); CRG.visible = true; scatterGround();
    toast(coarse ? 'Sube con ▲ por la escalera. ⤴ para soltarte' : 'Escalera: W/↑ sube, S/↓ baja, Shift más rápido, Espacio te suelta. Arriba, W te deja en la plataforma');
  }
  /* de la escalera a la plataforma: ahí se camina libre (pluma incluida) */
  function craneDeck() {
    if (CRN.mode !== 'climb' || !CRN.top) return;
    CRN.act = false; CRN.mode = ''; player.ctl = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false;
    player.x = CX; player.z = CZ + 3.1; player.y = DECKT; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = Math.PI;
    toastL(coarse ? 'Plataforma de la grúa: camina por la pluma. Junto al panel azul puedes operar la grúa' : 'Plataforma de la grúa: camina por la pluma. En el panel azul (E) operas la grúa; en la escalera (E) bajas', 6500);
  }
  function craneOpOld() {
    if (CRN.mode === 'op' || modalOpen || player.warp || W !== WE || player.y < 37) return;
    CRN.act = true; CRN.mode = 'op'; player.ctl = true; player.vx = player.vz = player.vy = 0; player.air = false; document.body.classList.add('inCtl'); hero.visible = false; camOv.on = true; CRN.zoom = cam.zoom; CRN.pitch = cam.pitch; cam.zoom = 1.2; cam.pitch = 1.1; CRN.th = WE.jib.rotation.y; CRN.hy = HYT; CRN.ph = 'idle'; CRN.tgt = null; scatterGround();
    CRN.tx = clamp(CRN.tx, 6, 22); CRN.hx = CX + CRN.tx * Math.cos(CRN.th); CRN.hz = CZ - CRN.tx * Math.sin(CRN.th); CRN.mx = CRN.hx; CRN.mz = CRN.hz; CRN.mvx = CRN.mvz = 0;
    camOv.x = CRN.hx; camOv.z = CRN.hz; camOv.y = 8; setCUI('op');
    WE.jib.userData.cable.visible = WE.jib.userData.load.visible = false; CRN.tip = 0;
    toastL(coarse ? 'Mueve el imán con las flechas y toca 🧲 para agarrar o soltar' : 'WASD o flechas mueven el imán · Espacio agarra y suelta · Esc vuelve a la plataforma', 7000);
  }
  function craneBack() { if (CRN.mode === 'tb') { tbFinish('quit'); return; } if (CRN.mode === 'tclimb') { tbClimbOff(false); return; } if (CRN.mode === 'op') { craneHideOp(); CRN.act = false; CRN.mode = ''; player.ctl = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false; player.y = DECKT; player.air = false; } else craneExit(); }
  function craneHideOp() { hero.visible = true; camOv.on = false; cam.zoom = CRN.zoom; cam.pitch = CRN.pitch; WE.jib.userData.cable.visible = WE.jib.userData.load.visible = true; if (CRN.carry) { const d = CRN.carry; d.st = 'fall'; d.vy = 0; d.vx = d.vz = 0; CRN.carry = null; } CRN.ph = 'idle'; }
  function craneExit(quiet) {
    if (!CRN.act) return; if (CRN.mode === 'tb') { tbAbort(); return; } if (CRN.mode === 'op') craneHideOp(); CRN.act = false; CRN.mode = ''; player.ctl = false; hero.visible = true; camOv.on = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false;
    player.x = CX; player.z = CZ + 3.2; player.y = WE.ground(CX, CZ + 3.2); player.vx = player.vz = 0; player.air = false; if (!CRN.done && !quiet) toast('Bajaste de la grúa');
  }
  /* un solo botón: baja el imán, agarra o suelta, y vuelve a subir solo */
  function craneAct() {
    if (CRN.mode === 'tb') { tbDrop(); return; }
    if (CRN.mode !== 'op' || CRN.ph !== 'idle' || CRN.cool > 0 || modalOpen) return;
    if (!CRN.carry) {
      let best = null, bd = 1.7; CRN.ducts.forEach(d => { if (d.st !== 'ground') return; const dd = Math.hypot(d.x - CRN.hx, d.z - CRN.hz); if (dd < bd) { bd = dd; best = d; } });
      if (!best) { toast('Centra el imán sobre un ducto: el anillo se pone verde. Luego pulsa de nuevo'); beep(160, .15); return; }
      CRN.tgt = best; CRN.ph = 'down'; CRN.hyT = 2.55; CRN.relBase = 0; if (window.S6) S6.cWinch(1.4, false);
    } else {
      const top = CRN.stack.length ? CRN.stack[CRN.stack.length - 1] : null, over = top ? Math.hypot(CRN.hx - top.x, CRN.hz - top.z) < 2.2 : Math.hypot(CRN.hx - SITE.x, CRN.hz - SITE.z) < 2.2;
      CRN.relBase = over ? DH * CRN.stack.length : 0; CRN.ph = 'rel'; CRN.hyT = CRN.relBase + .12 + DH + .3;
    }
  }
  const craneDrop = craneAct;
  { const ow = WE.onLeave; WE.onLeave = f => { craneExit(true); if (ow) ow(f); }; }
  addEventListener('keydown', e => {
    if (!CRN.act || modalOpen || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); craneBack(); }
    else if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (CRN.mode === 'climb') craneDeck(); else if (CRN.mode === 'tclimb') { if (CRN.top) tbClimbOff(true); } }
    else if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && (CRN.mode === 'op' || CRN.mode === 'tb')) craneAct(); else if (!e.repeat && (CRN.mode === 'climb' || CRN.mode === 'tclimb')) climbJump(); }
  }, true);
  /* soltarse de lo trepable saltando (escalera de la grúa y torre de ductos): sales despedido hacia afuera */
  function climbJump() {
    if (CRN.mode !== 'climb' && CRN.mode !== 'tclimb') return; const tw = CRN.mode === 'tclimb', ax = tw ? 1 : 0, az = tw ? 0 : 1;
    CRN.act = false; CRN.mode = ''; player.ctl = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false;
    player.x += ax * .9; player.z += az * .9; player.vx = ax * 3.4; player.vz = az * 3.4; player.on = null; player.air = true; player.jumps = 0; jump();
  }
  function ductSync(d) { d.g.position.set(d.x, d.y, d.z); d.g.rotation.y = d.yaw; d.body.rotation.z = d.tilt * Math.PI / 2; }
  function placeDuct(d) {
    d.st = 'stack'; d.vy = 0; d.tilt = 0; CRN.stack.push(d); const n = CRN.stack.length; d.y = DH * (n - 1) + DH / 2; if (window.S6) S6.thud(); else beep(200 + n * 38, .22); burst(V(d.x, d.y, d.z), 8, 3);
    let worst = 0; for (let k = 0; k < n - 1; k++) { let sx = 0, sz = 0, c = 0; for (let j = k + 1; j < n; j++) { sx += CRN.stack[j].x; sz += CRN.stack[j].z; c++; } worst = Math.max(worst, Math.hypot(sx / c - CRN.stack[k].x, sz / c - CRN.stack[k].z)); }
    CRN.wob = Math.max(CRN.wob, Math.min(1, worst / 1.0));
    if (worst > 1.0) { craneCollapse(); return; }
    if (worst > .55) toast('¡Se tambalea! Centra mejor el siguiente ducto');
    if (n >= 10) { CRN.win = 1.8; toast('¡10 ductos! Que no se caiga…'); } else toast('Ducto ' + n + ' de 10');
  }
  function craneCollapse() {
    toastL('¡Se cayó la torre! Los ductos quedaron esparcidos', 4200); CRN.falls++; CRN.win = 0; CRN.wob = 0;
    CRN.stack.forEach((d, i) => { const a = rnd2() * TAU, s = 3 + rnd2() * 4; d.st = 'ball'; d.vx = Math.cos(a) * s; d.vz = Math.sin(a) * s; d.vy = 5 + rnd2() * 4; d.placed = false; });
    CRN.stack = []; CRN.tidy = 4.2; beep(110, .5);
  }
  function craneWin() {
    CRN.done = true; lsSet('isla-crane-done', true); CRN.win = 0; burst(V(SITE.x, DH * 10, SITE.z), 60, 10); beep(523, .3); setTimeout(() => beep(659, .3), 150); setTimeout(() => beep(784, .5), 300);
    if (PROG.unl.obra) toastL('¡Torre de 10 ductos completa!', 5000); else unlockSuit('obra', 'Apilaste 10 ductos con la grúa gigante y la torre no se cayó. Ganaste el personaje Constructor.');
  }
  function craneTick(dt, t) {
    CRG.visible = true; tbTick(dt, t);
    if (!CRN.act && !modalOpen && !player.warp && !player.ctl && W === WE && player.y < 3 && !player.air && Math.abs(player.x - CX) < 1.1 && player.z - CZ > 1.5 && player.z - CZ < 2.6 && player.vz < -1.2) craneStart();
    /* ducto en cada estado */
    const sN = CRN.stack.length, top = sN ? CRN.stack[sN - 1] : null, topY = DH * sN;
    CRN.cool = Math.max(0, CRN.cool - dt); CRN.wob = Math.max(0, CRN.wob - dt * .25);
    let hx = CRN.hx, hz = CRN.hz;
    if (CRN.act && !modalOpen) {
      if (CRN.mode === 'climb') {
        const up = keys.up || CRN.b.up || jv.y < -.45, dn = keys.down || CRN.b.down || jv.y > .45, g0 = WE.ground(player.x, player.z), v = ((up ? 1 : 0) - (dn ? 1 : 0)) * 4.2 * (keys.run ? 2.2 : 1);
        player.y = clamp(player.y + v * dt, g0, LADY); CRN.cl += v * dt; player.air = false; player.vx = player.vz = 0; player.x = LAD.x; player.z = LAD.z; player.yaw = Math.PI;
        if (dn && player.y <= g0 + .01) { craneExit(); return; }
        CRN.top = player.y >= LADY - .02; const cb = handUI.querySelector('[data-a=cab]'); if (cb) cb.hidden = !CRN.top;
        if (CRN.top && up && CRN.topT > .25) { craneDeck(); return; } CRN.topT = CRN.top ? (CRN.topT || 0) + dt : 0;
        mgShow('Escalera de la grúa', CRN.top ? 'Llegaste arriba. W o E para pasar a la plataforma' : (coarse ? 'Usa ▲ y ▼' : 'W/↑ sube · S/↓ baja · Shift rápido · Espacio salta'));
      } else if (CRN.mode === 'op') {
        const mv = CRN.ph === 'idle';
        const ix = ((keys.right || CRN.b.right) ? 1 : 0) - ((keys.left || CRN.b.left) ? 1 : 0), iz = ((keys.down || CRN.b.down) ? 1 : 0) - ((keys.up || CRN.b.up) ? 1 : 0);
        { const l = Math.hypot(ix, iz) || 1, sp = CRN.carry ? 4.6 : 6.2, tvx = mv && (ix || iz) ? ix / l * sp : 0, tvz = mv && (ix || iz) ? iz / l * sp : 0, k = 1 - Math.exp(-dt * ((ix || iz) ? 3.2 : 4.5)); CRN.mvx = (CRN.mvx || 0) + (tvx - (CRN.mvx || 0)) * k; CRN.mvz = (CRN.mvz || 0) + (tvz - (CRN.mvz || 0)) * k; CRN.mx += CRN.mvx * dt; CRN.mz += CRN.mvz * dt; }
        { const rx = CRN.mx - CX, rz = CRN.mz - CZ, rr = Math.hypot(rx, rz); if (rr > 22.5) { CRN.mx = CX + rx / rr * 22.5; CRN.mz = CZ + rz / rr * 22.5; } else if (rr < 6) { const k = rr < .01 ? 0 : 6 / rr; CRN.mx = CX + (rr < .01 ? 6 : rx * k); CRN.mz = CZ + (rr < .01 ? 0 : rz * k); } }
        const tTh = Math.atan2(-(CRN.mz - CZ), CRN.mx - CX), tTx = Math.hypot(CRN.mx - CX, CRN.mz - CZ); let dth = tTh - CRN.th; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
        CRN.th += clamp(dth * Math.min(1, dt * 5), -1.1 * dt, 1.1 * dt); CRN.tx += clamp((tTx - CRN.tx) * Math.min(1, dt * 5), -7 * dt, 7 * dt); CRN.hx = CX + CRN.tx * Math.cos(CRN.th); CRN.hz = CZ - CRN.tx * Math.sin(CRN.th); hx = CRN.hx; hz = CRN.hz; WE.jib.rotation.y = CRN.th;
        if (CRN.ph === 'down' || CRN.ph === 'rel') {
          CRN.hy = Math.max(CRN.hyT, CRN.hy - DESC * dt);
          if (CRN.hy <= CRN.hyT + .001) {
            if (CRN.ph === 'down' && CRN.tgt) { const d = CRN.tgt; d.st = 'carried'; CRN.carry = d; CRN.tgt = null; if (window.S6) { S6.cGrab(); setTimeout(() => S6.cWinch(1.2, true), 220); } else beep(330, .12); toast('¡Agarrado! Llévalo sobre la zona amarilla y pulsa ' + (coarse ? 'Soltar' : 'Espacio')); }
            else if (CRN.ph === 'rel' && CRN.carry) { const d = CRN.carry; d.st = 'fall'; d.vy = 0; d.vx = d.vz = 0; CRN.carry = null; CRN.cool = .6; if (window.S6) S6.cRelease(); }
            CRN.ph = 'up';
          }
        } else if (CRN.ph === 'up') { CRN.hy = Math.min(HYT, CRN.hy + ASC * dt); if (CRN.hy >= HYT - .001) CRN.ph = 'idle'; }
        let dy = -cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 3.2);
        camOv.x += (hx - camOv.x) * Math.min(1, dt * 6); camOv.z += (hz - camOv.z) * Math.min(1, dt * 6); camOv.y += (clamp(CRN.hy * .4, 3, 10) - camOv.y) * Math.min(1, dt * 4);
        const ab = $('#craneAct'); if (ab) { const lab = CRN.carry ? '⏏ Soltar' : '🧲 Agarrar'; if (ab.textContent !== lab) ab.textContent = lab; ab.disabled = CRN.ph !== 'idle'; }
        const kAct = coarse ? 'el botón' : 'Espacio';
        mgShow('Grúa · torre ' + sN + ' / 10', CRN.ph === 'idle' ? (CRN.carry ? 'Centra el ducto sobre la torre (anillo verde) y pulsa ' + kAct + ' para soltarlo' : 'Mueve el imán hasta que el anillo quede verde sobre un ducto; luego pulsa ' + kAct) : (CRN.ph === 'up' ? 'Subiendo…' : 'Bajando…'));
      }
    }
    const opn = CRN.act && (CRN.mode === 'op' || CRN.mode === 'tb');
    mag.visible = trol.visible = cableM.visible = opn; plumb.visible = landR.visible = opn;
    if (opn && CRN.mode === 'op') {
      trol.position.set(hx, 39.15, hz); trol.rotation.y = CRN.th; mag.position.set(hx, CRN.hy, hz); const L = 39.1 - CRN.hy; cableM.scale.y = L; cableM.position.set(hx, CRN.hy + L / 2, hz);
      let ly = 0, ok = false;
      if (CRN.carry) { if (top) { const dT = Math.hypot(hx - top.x, hz - top.z); if (dT < 2.2) { ly = topY; ok = dT <= .9; } } else ok = Math.hypot(hx - SITE.x, hz - SITE.z) <= 2.2; }
      else ok = CRN.ducts.some(d => d.st === 'ground' && Math.hypot(d.x - hx, d.z - hz) < 1.7);
      plumb.visible = true; plumb.scale.y = Math.max(.01, CRN.hy - .3 - ly); plumb.position.set(hx, ly + (CRN.hy - .3 - ly) / 2, hz);
      landR.visible = true; landR.position.set(hx, ly + .12, hz); landR.material.color.set(ok ? '#7ff0b8' : '#ffb347'); plumb.material.color.set(ok ? '#7ff0b8' : '#ffb347');
    }
    /* movimiento de cada ducto */
    for (const d of CRN.ducts) {
      if (d.st === 'carried') { d.x = hx; d.z = hz; d.y = CRN.hy - .3 - DH / 2; d.tilt = Math.max(0, d.tilt - dt * 3); }
      else if (d.st === 'fall') {
        d.vy -= 32 * dt; const base0 = d.y - DH / 2; d.y += d.vy * dt; const base = d.y - DH / 2;
        let done = false;
        if (top) {
          const dT = Math.hypot(d.x - top.x, d.z - top.z);
          if (base0 >= topY - .02 && base <= topY + .02 && d.vy < 0) { if (dT <= .9) { d.x = d.x; placeDuct(d); done = true; } else if (dT < 2.1) { const k = dT || .01; d.st = 'ball'; d.vx = (d.x - top.x) / k * 3.4; d.vz = (d.z - top.z) / k * 3.4; d.vy = 3; d.y = topY + DH / 2 + .02; toast('Se resbaló: cayó descentrado'); beep(150, .2); done = true; } }
          else if (base < topY - .25 && dT < 2.0) { const k = 2.0 / Math.max(dT, .01); d.x = top.x + (d.x - top.x) * k; d.z = top.z + (d.z - top.z) * k; }
        }
        if (!done && base <= 0) {
          if (sN === 0 && Math.hypot(d.x - SITE.x, d.z - SITE.z) <= 2.2) { d.y = DH / 2; placeDuct(d); }
          else { d.st = 'ground'; d.y = DR; d.vy = 0; d.tilt = .3; beep(120, .16); if (!ductReach(d)) ductHome(d, true); }
        }
      } else if (d.st === 'ball') {
        d.x += d.vx * dt; d.z += d.vz * dt; d.vy -= 30 * dt; d.y += d.vy * dt; d.tilt = Math.min(1, d.tilt + dt * 3);
        const r = Math.hypot(d.x - CX, d.z - CZ); if (r > 23) { d.x = CX + (d.x - CX) * 23 / r; d.z = CZ + (d.z - CZ) * 23 / r; } else if (r < 6.5) { d.x = CX + (d.x - CX) * 6.5 / Math.max(r, .01); d.z = CZ + (d.z - CZ) * 6.5 / Math.max(r, .01); }
        if (d.y <= DR) { d.y = DR; if (d.vy < -4) d.vy *= -.25; else { d.vy = 0; d.vx = d.vz = 0; d.st = 'ground'; d.placed = true; } }
      } else if (d.st === 'ground') { d.tilt += (1 - d.tilt) * Math.min(1, dt * 8); d.y += (DR - d.y) * Math.min(1, dt * 10); }
      else if (d.st === 'stack') { const i = CRN.stack.indexOf(d), sw = Math.sin(t * 7 + i) * CRN.wob * .16 * (i / Math.max(1, CRN.stack.length)); ductSync(d); d.g.position.x += sw; continue; }
      ductSync(d);
    }
    if (CRN.tidy > 0) { CRN.tidy -= dt; if (CRN.tidy <= 0 && CRN.stack.length === 0) { let any = false; CRN.ducts.forEach(d => { if (d.st === 'ground' && !YARD.some(s => Math.hypot(s.x - d.x, s.z - d.z) < 1.3)) { ductHome(d, true); any = true; } }); if (any && CRN.act) toast('Los obreros reacomodaron los ductos en el acopio'); } }
    if (CRN.win > 0) { CRN.win -= dt; if (CRN.win <= 0 && CRN.stack.length >= 10) craneWin(); }
  }
  addTick(WE, (t, dt) => craneTick(dt, t));

  /* =====================================================================
     ACORTADOR: caza los 12 eslabones antes de que se acabe el tiempo
     ===================================================================== */
  const NL = 20, PEN = 4;
  const URG = { on: false, e: 0, ph: 0, pen: 0, got: 0, links: [], best: +lsGet('isla-url-best-ms', 0) || 0, cool: 0, knock: null, armed: true, dw: 0, items: [], hit: 0 };
  async function loadUrlBoard() { try { const r = await API.call('/enlaces.php'); URG.items = (r.items || []).slice(0, 10); } catch (e) { URG.items = lsGet('isla-url-local', []).slice(0, 10); } URG.draw && URG.draw(); return URG.items; }
  const fmtUT = ms => { const s = ms / 1000; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };
  { const ug = new T.Group(); WU.grp.add(ug); URG.g = ug;
    const hz = new T.Mesh(new T.RingGeometry(6.2, 7.4, 44), new T.MeshBasicMaterial({ color: '#ff3b57', transparent: true, opacity: .4, side: T.DoubleSide, depthWrite: false })); hz.rotation.x = -Math.PI / 2; hz.visible = false; WU.grp.add(hz); URG.hz = hz;
    for (let i = 0; i < NL; i++) { const lk = new T.Group(); lk.visible = false; ug.add(lk); const c1 = hsl(185 + i * 7, 90, 55), c2 = hsl(185 + i * 7, 90, 70); const t1 = mesh(new T.TorusGeometry(1.05, .3, 8, 18), basic(c1), lk, -.55, 0, 0), t2 = mesh(new T.TorusGeometry(1.05, .3, 8, 18), basic(c2), lk, .55, 0, 0); t2.rotation.x = Math.PI / 2; t1.castShadow = t2.castShadow = false; URG.links.push({ g: lk, x: 0, z: 0, y: 1.8, got: false }); }
    const bt = new T.Group(); bt.position.set(14, 0, 30); WU.grp.add(bt); const disc = cyl(2.5, 2.7, .3, '#2fd08a', bt, 0, .15, 0, 28); const lbl = ctex(256, 256, (x, w, h) => { x.fillStyle = '#2fd08a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(92, 62); x.lineTo(92, 160); x.lineTo(180, 111); x.closePath(); x.fill(); x.font = F(44, 700); x.textAlign = 'center'; x.fillText('JUGAR', 128, 212); });
    const top = new T.Mesh(new T.CircleGeometry(2.3, 28), new T.MeshBasicMaterial({ map: lbl })); top.rotation.x = -Math.PI / 2; top.position.y = .32; bt.add(top); URG.btn = bt;
    const lb = pill('Caza-enlaces · pisa para jugar', '#2fd08a'); lb.position.set(0, 4.2, 0); lb.scale.set(6.2, 1.4, 1); bt.add(lb);
    /* tablero de mejores tiempos */
    const bx = 33, bz = 30, bg = new T.Group(); bg.position.set(bx, 0, bz); bg.rotation.y = Math.atan2(-bx, -bz); WU.grp.add(bg);
    const cvB = document.createElement('canvas'); cvB.width = 800; cvB.height = 1000; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => cyl(.22, .26, 6, '#35435f', bg, s * 4.6, 3, -.1, 8)); box(10.2, 12.4, .5, '#14213d', bg, 0, 8.2, 0); const pnl = plane(9.4, 11.6, tex, bg, 0, 8.2, .28);
    URG.draw = () => { const x = cvB.getContext('2d'); x.fillStyle = '#14213d'; x.fillRect(0, 0, 800, 1000); x.fillStyle = '#2fd08a'; x.fillRect(0, 0, 800, 150); x.fillStyle = '#0f3d2a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(70, 700); x.fillText('CAZA-ENLACES', 400, 62); x.font = F(32, 600); x.fillText('los 10 mejores tiempos · ' + NL + ' eslabones', 400, 118);
      for (let i = 0; i < 10; i++) { const y = 168 + i * 82, it = URG.items[i]; x.fillStyle = i % 2 ? '#1b2a52' : '#223564'; x.fillRect(24, y, 752, 74); x.textAlign = 'left'; x.fillStyle = i < 3 ? ['#ffd23f', '#d9e1f2', '#ff9a4d'][i] : '#8fa0cc'; x.font = F(46, 700); x.fillText(String(i + 1).padStart(2, '0'), 48, y + 38); x.fillStyle = it ? '#ffffff' : '#5a679c'; x.font = F(42, 600); x.fillText(it ? String(it.name).slice(0, 16) : '· · ·', 140, y + (it && it.t ? 29 : 38)); if (it && it.t) { x.fillStyle = '#9fb0e8'; x.font = F(23, 500); x.fillText(fmtD(it.t), 142, y + 60); x.font = F(44, 600); } x.textAlign = 'right'; x.fillStyle = it ? '#7ff0b8' : '#4a5880'; x.fillText(it ? fmtUT(it.ms) : '--:--.--', 756, y + 38); }
      if (!URG.items.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = F(34, 600); x.fillText('Sé el primero en cortar el enlace', 400, 984); } tex.needsUpdate = true; };
    URG.draw(); const lb2 = pill('Mejores tiempos', '#2fd08a'); lb2.position.set(0, 15.6, 0); lb2.scale.set(6, 1.5, 1); bg.add(lb2); walkCol(WU, bx, bz, 1.2); loadUrlBoard(); }
  spotOf(WU, '__url_game', 14, 30, 3.6, 'Jugar: caza los 20 eslabones', () => urlStart());
  function urlStart() {
    if (modalOpen || player.warp || URG.on) return; URG.on = true; URG.armed = false; URG.e = 0; URG.ph = 0; URG.pen = 0; URG.got = 0; URG.cool = 0; URG.knock = null; WU.drawLong(0); URG.hz.visible = true;
    const pts = []; URG.links.forEach((l, i) => { let x = 0, z = 0; for (let tr = 0; tr < 60; tr++) { const a = Math.random() * TAU, r = 10 + Math.random() * 30; x = Math.cos(a) * r; z = Math.sin(a) * r * .9 + 6; if (Math.hypot(x - 14, z - 30) < 6) continue; if (pts.every(p => Math.hypot(p[0] - x, p[1] - z) > 6.5)) break; } pts.push([x, z]); l.x = x; l.z = z; l.y = 1.6 + (i % 3) * .7; l.got = false; l.g.visible = true; l.g.scale.setScalar(1); l.g.position.set(l.x, l.y, l.z); });
    toast('¡Corta el enlace! Junta los ' + NL + ' eslabones lo más rápido que puedas. Las tijeras suman +' + PEN + ' s y cada vez van más rápido');
  }
  function urlEnd(win, ms, quiet) {
    URG.on = false; URG.hz.visible = false; URG.links.forEach(l => { l.g.visible = false; }); WU.sc.position.set(0, 2.4, -12); WU.sc.rotation.y = 0; mgHide();
    if (win) { const pb = !URG.best || ms < URG.best; if (pb) { URG.best = ms; lsSet('isla-url-best-ms', ms); } WU.drawLong(NL); burst(V(player.x, player.y + 1.5, player.z), 40, 8); let nm = ''; try { nm = localStorage.getItem('isla-url-name') || ''; } catch (e) {}
      whenFree(() => openModal('<span class="tag">Minijuego</span><h2>¡Enlace acortado!</h2><p>Juntaste los ' + NL + ' eslabones en <b>' + fmtUT(ms) + '</b>' + (URG.pen ? ' (incluye +' + URG.pen + ' s por tijeretazos)' : ' sin ni un tijeretazo') + (pb ? ' · ¡nuevo récord!' : '. Tu mejor tiempo: ' + fmtUT(URG.best) + '.') + '</p><p>De 102 caracteres a 20: ahora cabe en un QR y en un mensaje.</p><label class="sr" for="ulName">Tu nombre</label><input id="ulName" class="inp" maxlength="24" placeholder="Tu nombre para el tablero" value="' + esc(nm) + '" autocomplete="off"><p class="sub" id="ulOut"></p><div class="mrow"><button class="btn pri" id="ulSave" type="button">Anotarme en el tablero</button><button class="btn" id="uAg" type="button">Jugar otra vez</button><button class="btn" id="uNo" type="button">Cerrar</button></div>', r => {
        $('#uNo', r).addEventListener('click', closeModal); $('#uAg', r).addEventListener('click', () => { closeModal(); setTimeout(() => { URG.armed = true; urlStart(); }, 80); });
        $('#ulSave', r).addEventListener('click', async e => { const name = $('#ulName', r).value.trim(); if (name.length < 2) { $('#ulOut', r).textContent = 'Escribe al menos 2 letras.'; return; } e.currentTarget.disabled = true; try { localStorage.setItem('isla-url-name', name); } catch (er) {}
          let ok = false; try { await API.call('/enlaces.php', { name: name.slice(0, 24), ms: Math.round(ms), web: '' }); ok = true; } catch (er) {} if (!ok) { const l = lsGet('isla-url-local', []); l.push({ name: name.slice(0, 24), ms: Math.round(ms), t: Date.now() }); l.sort((a, b) => a.ms - b.ms); lsSet('isla-url-local', l.slice(0, 10)); }
          $('#ulOut', r).textContent = 'Guardado. ¡Gracias por jugar!'; ['#ulName', '#ulSave'].forEach(q => { const e2 = $(q, r); if (e2) e2.style.display = 'none'; }); const lb = r.querySelector('label[for=ulName]'); if (lb) lb.style.display = 'none'; loadUrlBoard(); });
      }));
      unlockSuit('cortador', 'Cortaste el enlace de 102 caracteres juntando los ' + NL + ' eslabones.'); }
    else { WU.drawLong(0); if (!quiet) toastL('Algo salió mal. Vuelve a intentarlo', 3000); }
  }
  addTick(WU, (t, dt) => {
    const dd0 = Math.hypot(player.x - 14, player.z - 30);
    if (!URG.on) {
      if (dd0 > 4.6) URG.armed = true;
      if (modalOpen || player.warp || player.ctl) { URG.dw = 0; return; }
      if (URG.armed && !player.air && dd0 < 2.4) { URG.dw += dt; if (URG.dw > .4) { URG.dw = 0; urlStart(); } } else URG.dw = 0;
      if (dd0 < 15) mgShow('Caza-enlaces', URG.best ? 'Tu récord: ' + fmtUT(URG.best) + ' · pisa el disco verde JUGAR' : 'Pisa el disco verde JUGAR: junta ' + NL + ' eslabones y esquiva las tijeras'); else if (!URG.on && mgEl.hidden === false && mgT.textContent === 'Caza-enlaces') mgHide();
      return;
    }
    if (modalOpen) return;
    URG.e += dt; URG.ph += dt * (1 + .1 * URG.got); const sc = WU.sc, ph = URG.ph;
    sc.position.set(Math.sin(ph * .45) * 30, 2.4, -4 + Math.sin(ph * .31 + 1.2) * 24); sc.rotation.y = ph * .9; WU.blades.forEach(b => { b.rotation.y = b.userData.sd * (.04 + (Math.sin(URG.e * (7 + URG.got * .5)) * .5 + .5) * .62); }); URG.hz.position.set(sc.position.x, .16, sc.position.z); URG.hz.material.opacity = .3 + .15 * Math.sin(URG.e * 7);
    URG.cool = Math.max(0, URG.cool - dt);
    const dx = player.x - sc.position.x, dz = player.z - sc.position.z, dd = Math.hypot(dx, dz);
    if (dd < 6.6 && URG.cool <= 0 && !player.warp) { URG.pen += PEN; URG.cool = 1.8; URG.knock = { x: dx / (dd || 1), z: dz / (dd || 1), t: .3 }; toast('¡Tijeretazo! +' + PEN + ' s'); if (window.S6) S6.snip(); else beep(140, .25); burst(V(player.x, player.y + 1, player.z), 12, 5); }
    if (URG.knock) { const k = URG.knock; player.x += k.x * 34 * dt; player.z += k.z * 34 * dt; k.t -= dt; if (k.t <= 0) URG.knock = null; }
    URG.links.forEach((l, i) => { if (l.got) return; l.g.rotation.y = t * 1.6 + i; l.g.position.y = l.y + Math.sin(t * 2.2 + i) * .35;
      if (Math.hypot(player.x - l.x, player.z - l.z) < 2.3 && Math.abs(player.y + .9 - l.g.position.y) < 2.8) { l.got = true; l.g.visible = false; URG.got++; WU.drawLong(URG.got); beep(440 + URG.got * 40, .16); burst(V(l.x, l.g.position.y, l.z), 10, 4); if (URG.got % 5 === 0 && URG.got < NL) toast('¡' + URG.got + ' de ' + NL + '! Las tijeras van más rápido'); } });
    const tot = (URG.e + URG.pen) * 1000;
    mgShow('Caza-enlaces · ' + URG.got + ' / ' + NL, fmtUT(tot) + (URG.pen ? ' (+' + URG.pen + ' s)' : '') + (URG.best ? ' · récord ' + fmtUT(URG.best) : '') + ' · evita el círculo rojo');
    if (URG.got >= NL) urlEnd(true, tot);
  });
  { const ol = WU.onLeave; WU.onLeave = f => { if (URG.on) { URG.on = false; URG.hz.visible = false; URG.links.forEach(l => { l.g.visible = false; }); WU.sc.position.set(0, 2.4, -12); } mgHide(); URG.armed = true; if (ol) ol(f); }; }

  /* =====================================================================
     BÓVEDA: descifra la combinación (pisa las placas en el orden que se ilumina)
     ===================================================================== */
  const VP = [[-6.2, -12.2, '#ff3b57', 392], [6.2, -12.2, '#3aa0ff', 523], [-6.2, -22.6, '#ffd23f', 659], [6.2, -22.6, '#2fd08a', 784]];
  const VLT = { st: 'idle', seq: [], idx: 0, showI: -1, showT: 0, lives: 3, alarm: 0, open: !!lsGet('isla-vault', false), tries: 0, armed: true, dw: 0, lvl: 0, cd: 0, cdI: 0, items: [], best: +lsGet('isla-vault-best', 0) || 0, lit: [0, 0, 0, 0], inn: [false, false, false, false], pm: [], dim: [], bri: [] };
  { const g = WB.grp;
    VP.forEach((p, i) => { const pg = new T.Group(); pg.position.set(p[0], .02, p[1]); g.add(pg); const c = new T.Color(p[2]); VLT.dim[i] = c.clone().multiplyScalar(.42); VLT.bri[i] = c.clone().lerp(new T.Color('#ffffff'), .35); const m = new T.MeshBasicMaterial({ color: VLT.dim[i].clone() }); VLT.pm[i] = m; const d = new T.Mesh(new T.CylinderGeometry(2.7, 2.9, .3, 32), m); d.position.y = .15; pg.add(d); const rg = new T.Mesh(new T.TorusGeometry(2.7, .12, 6, 36), new T.MeshBasicMaterial({ color: '#14213d' })); rg.rotation.x = Math.PI / 2; rg.position.y = .32; pg.add(rg); });
    const ins = new T.Group(); ins.position.set(0, 0, -1.4); WB.vd.add(ins); const bg = new T.Mesh(new T.CircleGeometry(12.4, 36), new T.MeshBasicMaterial({ color: '#05090e' })); ins.add(bg);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const b = box(3.4, 1.1, 1.6, '#ffc21a', ins, (c - (3 - r) / 2) * 3.7, -9 + r * 1.2, .4); }
    const gl = new T.Mesh(new T.CircleGeometry(9, 30), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .16, depthWrite: false })); gl.position.z = .1; ins.add(gl);
    const bt = new T.Group(); bt.position.set(0, 0, -17.4); bt.scale.set(.62, 1, .62); g.add(bt); cyl(2.5, 2.7, .3, '#ffc21a', bt, 0, .15, 0, 28); const lbl = ctex(256, 256, (x, w, h) => { x.fillStyle = '#ffc21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#14213d'; x.fillRect(88, 92, 80, 66); x.lineWidth = 13; x.strokeStyle = '#14213d'; x.beginPath(); x.arc(128, 92, 28, Math.PI, 0); x.stroke(); x.fillStyle = '#ffc21a'; x.beginPath(); x.arc(128, 120, 8, 0, TAU); x.fill(); x.fillRect(125, 120, 6, 22); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(40, 700); x.fillText('INICIAR', 128, 196); });
    const tp = new T.Mesh(new T.CircleGeometry(2.3, 28), new T.MeshBasicMaterial({ map: lbl })); tp.rotation.x = -Math.PI / 2; tp.position.y = .32; bt.add(tp); const lb = pill('Pisa la placa dorada del centro', '#ffc21a'); lb.position.set(0, 6.6, 0); lb.scale.set(11.6, 2.3, 1); bt.add(lb); }
  spotOf(WB, '__vault_game', 0, -17.4, 2.6, 'Descifrar la combinación', () => vaultStart());
  function vaultLight(i) { VLT.lit[i] = 1; beep(VP[i][3], .28); }
  const VMAX = 100;
  const vRand = () => Math.floor(Math.random() * 4);
  function vaultStart() {
    if (modalOpen || player.warp) return; VLT.seq = [vRand(), vRand(), vRand()]; VLT.lives = 1; VLT.lvl = 0; VLT.tries++; vaultCount(3);
    toast('Una sola oportunidad: repite el orden de las placas sin fallar.');
  }
  function vaultCount(sec) { VLT.st = 'count'; VLT.cd = sec; VLT.cdI = Math.ceil(sec); VLT.showI = -1; }
  function vaultOpen() {
    VLT.open = true; lsSet('isla-vault', true); burst(V(player.x, player.y + 2, player.z), 50, 9); beep(523, .3); setTimeout(() => beep(659, .3), 160); setTimeout(() => beep(784, .5), 320);
    unlockSuit('cerrajero', 'Descifraste cinco combinaciones y la bóveda se abrió: adentro había oro… y una nota: «La mejor clave es la que no tienes que recordar». Ganaste el personaje Cerrajero. Puedes seguir jugando: el tablero premia a quien logra más combinaciones.');
    if (PROG.unl.cerrajero && !VLT.suitShown) { VLT.suitShown = 1; }
  }
  function vaultLevelUp() {
    VLT.lvl++; if (VLT.lvl > VLT.best) { VLT.best = VLT.lvl; lsSet('isla-vault-best', VLT.best); }
    if (VLT.lvl === 5 && !VLT.open) vaultOpen();
    if (VLT.lvl >= VMAX) { vaultEnd(true); return; }
    VLT.seq.push(vRand()); vaultCount(3); toast('¡Combinación ' + VLT.lvl + ' lograda!');
  }
  async function loadVaultBoard() { try { const r = await API.call('/boveda.php'); VLT.items = (r.items || []).slice(0, 10); } catch (e) { VLT.items = lsGet('isla-vault-local', []).slice(0, 10); } VLT.draw && VLT.draw(); return VLT.items; }
  function vaultEnd(master) {
    VLT.st = 'idle'; mgHide(); const n = VLT.lvl; VLT.armed = false; let nm = ''; try { nm = localStorage.getItem('isla-vault-name') || ''; } catch (e) {}
    if (master) { burst(V(player.x, player.y + 2, player.z), 60, 9); beep(784, .5); }
    whenFree(() => openModal('<span class="tag">Bóveda</span><h2>' + (master ? '¡Las ' + VMAX + ' combinaciones!' : 'La bóveda se bloqueó') + '</h2><p>Combinaciones logradas: <b>' + n + '</b>' + (n >= VLT.best && n > 0 ? ' · ¡tu mejor marca!' : (VLT.best ? ' · tu mejor marca: ' + VLT.best : '')) + '.</p>' + (n >= 1 ? '<label class="sr" for="vlName">Tu nombre</label><input id="vlName" class="inp" maxlength="24" placeholder="Tu nombre para el tablero" value="' + esc(nm) + '" autocomplete="off"><p class="sub" id="vlOut"></p><div class="mrow"><button class="btn pri" id="vlSave" type="button">Anotarme en el tablero</button><button class="btn" id="vlNo" type="button">Ahora no</button><button class="btn" id="vlAg" type="button">Reintentar</button></div>' : '<div class="mrow"><button class="btn pri" id="vlNo" type="button">Cerrar</button><button class="btn" id="vlAg" type="button">Reintentar</button></div>'), r => {
      $('#vlNo', r).addEventListener('click', closeModal); $('#vlAg', r).addEventListener('click', () => { closeModal(); setTimeout(() => { VLT.armed = true; vaultStart(); }, 80); });
      const sv = $('#vlSave', r); if (sv) sv.addEventListener('click', async e => { const name = $('#vlName', r).value.trim(); if (name.length < 2) { $('#vlOut', r).textContent = 'Escribe al menos 2 letras.'; return; } e.currentTarget.disabled = true; try { localStorage.setItem('isla-vault-name', name); } catch (er) {}
        let ok = false; try { await API.call('/boveda.php', { name: name.slice(0, 24), n, web: '' }); ok = true; } catch (er) {} if (!ok) { const l = lsGet('isla-vault-local', []); l.push({ name: name.slice(0, 24), n, t: Date.now() }); l.sort((a, b) => b.n - a.n); lsSet('isla-vault-local', l.slice(0, 10)); }
        $('#vlOut', r).textContent = 'Guardado. ¡Gracias por jugar!'; ['#vlName', '#vlSave'].forEach(q => { const e2 = $(q, r); if (e2) e2.style.display = 'none'; }); const lb = r.querySelector('label[for=vlName]'); if (lb) lb.style.display = 'none'; loadVaultBoard(); }); }));
  }
  function showVaultBoard() { loadVaultBoard().then(it => { openModal('<span class="tag">Bóveda</span><h2>Más combinaciones</h2>' + (it.length ? '<ol class="clist">' + it.slice(0, 10).map((r, i) => '<li class="got"><b>' + (i + 1) + '. ' + esc(r.name) + '</b><span>' + r.n + ' combinaciones' + (r.t ? ' <small>· ' + fmtD(r.t) + '</small>' : '') + '</span></li>').join('') + '</ol>' : '<p>Aún no hay marcas. ¡Sé el primero!</p>') + '<div class="mrow"><button class="btn pri" type="button" id="vbOk" data-focus>Cerrar</button></div>', r => { $('#vbOk', r).addEventListener('click', closeModal); }); }); }
  function vaultPress(i) {
    vaultLight(i); if (VLT.st !== 'input') return;
    if (i === VLT.seq[VLT.idx]) { VLT.idx++; if (VLT.idx >= VLT.seq.length) vaultLevelUp(); }
    else { VLT.lives = 0; VLT.alarm = .9; beep(110, .4); vaultEnd(false); }
  }
  /* tablero de récords de la bóveda */
  { const bx = -27, bz = 20, bg = new T.Group(); bg.position.set(bx, 0, bz); bg.rotation.y = Math.atan2(-bx, 16 - bz); WB.grp.add(bg);
    const cvB = document.createElement('canvas'); cvB.width = 800; cvB.height = 1000; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => cyl(.22, .26, 6, '#35435f', bg, s * 4.6, 3, -.1, 8)); box(10.2, 12.4, .5, '#0b1722', bg, 0, 8.2, 0); box(9.8, 12, .1, '#ffc21a', bg, 0, 8.2, .27); plane(9.4, 11.6, tex, bg, 0, 8.2, .34);
    VLT.draw = () => { const x = cvB.getContext('2d'); x.fillStyle = '#14213d'; x.fillRect(0, 0, 800, 1000); x.fillStyle = '#ffc21a'; x.fillRect(0, 0, 800, 150); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(70, 700); x.fillText('LA BÓVEDA', 400, 62); x.font = F(32, 600); x.fillText('más combinaciones descifradas', 400, 118);
      for (let i = 0; i < 10; i++) { const y = 168 + i * 82, it = VLT.items[i]; x.fillStyle = i % 2 ? '#1b2a52' : '#223564'; x.fillRect(24, y, 752, 74); x.textAlign = 'left'; x.fillStyle = i < 3 ? ['#ffd23f', '#d9e1f2', '#ff9a4d'][i] : '#8fa0cc'; x.font = F(46, 700); x.fillText(String(i + 1).padStart(2, '0'), 48, y + 38); x.fillStyle = it ? '#ffffff' : '#5a679c'; x.font = F(42, 600); x.fillText(it ? String(it.name).slice(0, 16) : '· · ·', 140, y + (it && it.t ? 29 : 38)); if (it && it.t) { x.fillStyle = '#9fb0e8'; x.font = F(23, 500); x.fillText(fmtD(it.t), 142, y + 60); x.font = F(44, 600); } x.textAlign = 'right'; x.fillStyle = it ? '#7ff0b8' : '#4a5880'; x.fillText(it ? it.n : '--', 756, y + 38); }
      if (!VLT.items.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = F(34, 600); x.fillText('Sé el primero en descifrar la bóveda', 400, 984); } tex.needsUpdate = true; };
    VLT.draw(); const lb = pill('Récords de la bóveda', '#ffc21a'); lb.position.set(0, 15.6, 0); lb.scale.set(6.2, 1.5, 1); bg.add(lb); walkCol(WB, bx, bz, 1.2); loadVaultBoard();
    spotOf(WB, '__vault_rank', bx, bz, 7, 'Ver récords', () => showVaultBoard()); }
  addTick(WB, (t, dt) => {
    VLT.pm.forEach((m, i) => { VLT.lit[i] = Math.max(0, VLT.lit[i] - dt * 2.2); m.color.copy(VLT.dim[i]).lerp(VLT.bri[i], VLT.lit[i]); });
    const tgt = VLT.open ? 24 : 0; WB.dsk.position.x += (tgt - WB.dsk.position.x) * Math.min(1, dt * 1.6); WB.dsk.position.z = -.6 + 3.4 * Math.min(1, Math.abs(WB.dsk.position.x) / 8);
    if (VLT.alarm > 0) { VLT.alarm -= dt; WB.lasers.forEach(l => { l.material.opacity = 1; l.material.color.set('#ff0000'); l.scale.y = l.scale.z = 3; }); } else WB.lasers.forEach(l => { l.material.color.set('#ff3b57'); l.scale.y = l.scale.z = 1; });
    if (modalOpen) return;
    { const d0 = Math.hypot(player.x - 0, player.z + 17.4); if (d0 > 4.8) VLT.armed = true;
      if (VLT.st !== 'idle') { if (!VLT.camS) VLT.camS = { p: cam.pitch, z: cam.zoom }; cam.pitch = 1.5; cam.zoom = camera.aspect < .8 ? 1.25 : 1.8; } else if (VLT.camS) { cam.pitch = VLT.camS.p; cam.zoom = VLT.camS.z; VLT.camS = null; }
      if (VLT.st === 'idle' && !player.warp && !player.ctl) { if (VLT.armed && !player.air && d0 < 1.7) { VLT.dw += dt; if (VLT.dw > .35) { VLT.dw = 0; VLT.armed = false; vaultStart(); } } else VLT.dw = 0; if (d0 < 22) mgShow('Bóveda', VLT.best ? 'Tu mejor marca: ' + VLT.best + ' combinaciones. Pisa la placa dorada del centro para jugar (hasta ' + VMAX + ')' : 'Pisa la placa dorada del centro: las 4 placas de colores se iluminan en orden y debes repetirlo pisándolas'); else if (mgT.textContent === 'Bóveda') mgHide(); } }
    VP.forEach((p, i) => { const inn = !player.air && player.y < .8 && Math.hypot(player.x - p[0], player.z - p[1]) < 2.7; if (inn && !VLT.inn[i]) vaultPress(i); VLT.inn[i] = inn; });
    if (VLT.st === 'count') { VLT.cd -= dt; const ci = Math.ceil(VLT.cd); if (ci !== VLT.cdI && ci >= 1) { VLT.cdI = ci; beep(330 + (4 - Math.min(4, ci)) * 90, .12); } if (VLT.cd <= 0) { VLT.st = 'show'; VLT.showI = -1; VLT.showT = .5; } else mgShow('Bóveda · combinación ' + (VLT.lvl + 1) + ' de ' + VMAX, 'Empieza en ' + Math.ceil(VLT.cd) + ' · ' + '♥'.repeat(VLT.lives)); }
    else if (VLT.st === 'show') { const gap = Math.max(.3, .75 - VLT.lvl * .012); VLT.showT -= dt; if (VLT.showT <= 0) { VLT.showI++; if (VLT.showI >= VLT.seq.length) { VLT.st = 'input'; VLT.idx = 0; } else { vaultLight(VLT.seq[VLT.showI]); VLT.showT = gap; } } mgShow('Bóveda · combinación ' + (VLT.lvl + 1) + ' de ' + VMAX, 'Memoriza el orden… ' + '♥'.repeat(VLT.lives)); }
    else if (VLT.st === 'input') mgShow('Bóveda · tu turno', 'Pisa las placas: ' + VLT.idx + ' de ' + VLT.seq.length + ' · ' + '♥'.repeat(VLT.lives));
  });
  { const ol = WB.onLeave; WB.onLeave = f => { VLT.st = 'idle'; if (VLT.camS) { cam.pitch = VLT.camS.p; cam.zoom = VLT.camS.z; VLT.camS = null; } mgHide(); if (ol) ol(f); }; }
  WB.dsk.position.x = VLT.open ? 24 : 0;

  /* =====================================================================
     REPRODUCTOR: botones de suelo, cartel con el nombre y chip siempre visible
     ===================================================================== */
  const MP = { i: 0, st: 'stop', list: null, sinks: [], busy: false };
  async function mpLoad() { if (MP.list) return MP.list; if (!AUD.tracks) { try { const r = await API.call('/musica.php'); AUD.tracks = r.items || []; AUD.err = ''; } catch (e) { AUD.tracks = null; AUD.err = apiDiag(e); } } if (!AUD.tracks) { if (Date.now() - (AUD.errT || 0) > 8000) { AUD.errT = Date.now(); try { toast('No pude cargar tus canciones: ' + AUD.err); } catch (e2) {} } return [{ title: 'Melodía demo BNIS', demo: true }]; } MP.list = AUD.tracks.length ? AUD.tracks : [{ title: 'Melodía demo BNIS', demo: true }]; return MP.list; }
  const mpTitle = () => MP.list ? MP.list[MP.i % MP.list.length].title : 'Música de BBazz';
  function mpUI() { MP.sinks.forEach(f => f()); const c = $('#npChip'); if (c) { c.hidden = MP.st === 'stop'; $('#npT').textContent = mpTitle(); $('[data-a=tg]', c).textContent = MP.st === 'play' ? '❚❚' : '▶'; } }
  async function mpPlay(i) {
    const list = await mpLoad(); const n = list.length; MP.i = ((i % n) + n) % n; audPlay(MP.i, list); MP.st = 'play';
    if (AUD.el && !AUD.el._mp) { AUD.el._mp = 1; AUD.el.addEventListener('ended', () => { if (MP.st === 'play') mpPlay(MP.i + 1); }); }
    mpUI(); toast('♪ ' + list[MP.i].title);
  }
  async function mpToggle() {
    const list = await mpLoad();
    if (MP.st === 'play') { if (list[MP.i].demo) audStop(); else { try { AUD.el.pause(); } catch (e) {} AUD.playing = -1; } MP.st = 'pause'; mpUI(); }
    else if (MP.st === 'pause') { if (list[MP.i].demo) { audPlay(MP.i, list); } else { try { AUD.el.play(); AUD.playing = MP.i; } catch (e) {} } MP.st = 'play'; mpUI(); }
    else mpPlay(MP.i);
  }
  const mpNext = () => mpPlay(MP.i + 1), mpPrev = () => mpPlay(MP.i - 1);
  { const c = document.createElement('div'); c.className = 'chip'; c.id = 'npChip'; c.hidden = true; c.innerHTML = '<button class="btn" data-a="pv" type="button" aria-label="Canción anterior">|◀</button><button class="btn" data-a="tg" type="button" aria-label="Pausa o play">▶</button><button class="btn" data-a="nx" type="button" aria-label="Canción siguiente">▶|</button><b id="npT">♪</b>';
    document.querySelector('.hud.tl').appendChild(c); c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; ({ pv: mpPrev, tg: mpToggle, nx: mpNext })[b.dataset.a](); cv.focus({ preventScroll: true }); }); }
  /* botones de suelo */
  const FBS = [];
  function iconTex(kind, bg) {
    return ctex(256, 256, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.strokeStyle = '#14213d'; x.lineWidth = 10; x.lineJoin = 'round';
      const tri = (cx, dir) => { x.beginPath(); x.moveTo(cx + dir * 48, 128); x.lineTo(cx - dir * 30, 68); x.lineTo(cx - dir * 30, 188); x.closePath(); x.fill(); x.stroke(); };
      if (kind === 'prev') { tri(110, -1); x.fillRect(158, 72, 22, 112); x.strokeRect(158, 72, 22, 112); x.fillRect(66, 72, 0, 0); }
      else if (kind === 'next') { tri(146, 1); x.fillRect(76, 72, 22, 112); x.strokeRect(76, 72, 22, 112); }
      else if (kind === 'pause') { x.fillRect(84, 66, 34, 124); x.strokeRect(84, 66, 34, 124); x.fillRect(138, 66, 34, 124); x.strokeRect(138, 66, 34, 124); }
      else tri(128, 1); });
  }
  function floorBtn(parent, world, x, y, z, r, kind, color, cb) {
    const g = new T.Group(); g.position.set(x, y, z); parent.add(g); const base = cyl(r, r * 1.05, .16, color, g, 0, .08, 0, 28); base.castShadow = false; const top = new T.Mesh(new T.CircleGeometry(r * .88, 28), new T.MeshBasicMaterial({ map: iconTex(kind, color) })); top.rotation.x = -Math.PI / 2; top.position.y = .18; g.add(top);
    const fb = { w: world, x, z, r, g, top, kind, color, cb, dwell: 0, fired: false, glow: 0 }; FBS.push(fb); return fb;
  }
  function nowSign(parent, x, z, yaw, w, h, y0, bg, fg) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g); [-1, 1].forEach(s => cyl(.14, .16, y0 + h / 2, '#35435f', g, s * (w / 2 - .3), (y0 + h / 2) / 2, 0, 8)); box(w + .4, h + .4, .3, '#14213d', g, 0, y0, 0);
    const tex = ctex(1024, Math.round(1024 * h / w), () => {}), cx = tex.image.getContext('2d'), cw = 1024, ch = tex.image.height;
    const draw = () => { cx.fillStyle = bg; cx.fillRect(0, 0, cw, ch); cx.fillStyle = fg; cx.textAlign = 'center'; cx.font = F(Math.round(ch * .17), 600); cx.fillText(MP.st === 'stop' ? 'MÚSICA DE BBAZZ' : MP.st === 'play' ? '♪ SUENA AHORA' : '❚❚ EN PAUSA', cw / 2, ch * .3);
      let t = mpTitle(), fs = Math.round(ch * .28); cx.font = F(fs, 700); while (cx.measureText(t).width > cw - 80 && fs > 24) { fs -= 4; cx.font = F(fs, 700); } cx.fillStyle = '#ffffff'; cx.fillText(t, cw / 2, ch * .66);
      cx.font = F(Math.round(ch * .13), 500); cx.fillStyle = fg; cx.fillText(MP.st === 'stop' ? 'Sube al escenario y pulsa E' : MP.list ? 'Pista ' + (MP.i + 1) + ' de ' + MP.list.length : '', cw / 2, ch * .9); tex.needsUpdate = true; };
    draw(); MP.sinks.push(draw); plane(w, h, tex, g, 0, y0, .17); plane(w, h, tex, g, 0, y0, -.17, 0, Math.PI); return g;
  }
  /* mundo música: botones de piso y cartel pegados a la rocola, bien visibles */
  { const g = WM.grp;
    nowSign(g, 0, 13.4, 0, 9.6, 3.2, 4.6, '#14213d', '#ffd23f'); }
  /* los iconos de play/pausa siguen el estado */
  MP.sinks.push(() => { [FBS.tg].forEach(fb => { if (!fb) return; fb.top.material.map = iconTex(MP.st === 'play' ? 'pause' : 'play', fb.color); fb.top.material.needsUpdate = true; }); });
  /* mapa musical: sin pistas de la rocola; las del panel */

  /* =====================================================================
     Actualización por cuadro: botones de suelo, placas del jetpack, HUD por mundo
     ===================================================================== */
  const padDw = [0, 0, 0, 0], padFire = [false, false, false, false]; let wasAir = false;
  function updR3(dt, t) {
    const inMW = W !== W1 && W !== W2; document.body.classList.toggle('inmw', inMW);
    const pj = PROJ_OF[W.id]; if (pj && btnProj.textContent.indexOf(pj[1]) < 0) btnProj.textContent = 'ⓘ ' + pj[1];
    const ok = !modalOpen && !player.warp && !player.sliding && !player.ctl;
    /* botones de suelo (música): hay que quedarse un instante encima */
    FBS.forEach(fb => {
      fb.glow = Math.max(0, fb.glow - dt * 2.5); fb.g.scale.setScalar(1 + fb.glow * .12);
      if (fb.w !== W || !fb.g.visible) { fb.dwell = 0; fb.fired = false; return; }
      const inn = ok && !player.air && Math.hypot(player.x - fb.x, player.z - fb.z) < fb.r + .05;
      if (inn) { fb.dwell += dt; if (!fb.fired && fb.dwell >= .25) { fb.fired = true; fb.glow = 1; burst(V(fb.x, .4, fb.z), 6, 3); fb.cb(); } } else { fb.dwell = 0; fb.fired = false; }
    });
    /* placas de colores del escenario: bastan pisarlas un momento o aterrizar encima (secreto del jetpack) */
    const air = player.air; const landed = wasAir && !air; wasAir = air;
    if (W === W1 && !player.riding && ok && typeof stage !== 'undefined') {
      let cur = -1, cd = .86; stage.pads.forEach((p, i) => { const d = Math.hypot(player.x - p.x, player.z - p.z); if (!air && d < cd) { cd = d; cur = i; } });
      stage.pads.forEach((p, i) => { const leave = Math.hypot(player.x - p.x, player.z - p.z) > 1.2 || air && !landed; if (cur === i) { padDw[i] += dt; if (!padFire[i] && padDw[i] >= .05) { padFire[i] = true; padPress(i); } } else if (leave) { padDw[i] = 0; padFire[i] = false; } });
    } else { padDw.fill(0); padFire.fill(false); }
  }
  /* al volver a una pista ya iniciada, los textos siguen al día */
  mpLoad().then(() => mpUI());
