  const handUI = document.createElement('div'); handUI.id = 'craneUI'; handUI.hidden = true; document.body.appendChild(handUI);
  const keysUI = document.createElement('div'); keysUI.id = 'craneKeys'; keysUI.hidden = true; document.body.appendChild(keysUI);
  { const st = document.createElement('style'); st.textContent = '#craneKeys{position:fixed;z-index:11;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));background:var(--paper);border:3px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);padding:8px 12px;font:600 13px/1.5 var(--body);color:var(--ink);max-width:min(300px,46vw);pointer-events:none}#craneKeys[hidden]{display:none}#craneKeys b{display:inline-block;min-width:1.6em;text-align:center;background:var(--ink);color:#fff;border-radius:6px;padding:0 5px;margin-right:4px;font:700 12px var(--display)}#craneKeys h4{margin:0 0 4px;font:700 14px var(--display)}#craneUI .dpad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(2,50px);gap:6px}#craneUI .dpad .btn{min-width:0;padding:0}#craneUI .dpad [data-a=up]{grid-column:2;grid-row:1}#craneUI .dpad [data-a=left]{grid-column:1;grid-row:2}#craneUI .dpad [data-a=down]{grid-column:2;grid-row:2}#craneUI .dpad [data-a=right]{grid-column:3;grid-row:2}#craneUI .side{display:flex;flex-direction:column;gap:8px;justify-content:flex-end}#craneUI{align-items:flex-end;justify-content:space-between}@media (pointer:coarse){#craneKeys{display:none}}@media (max-width:640px){#craneKeys{display:none}}'; document.head.appendChild(st); }
  const KEYS_HTML = {
    climb: '<h4>Escalera de la grúa</h4><b>W</b>/<b>↑</b> subir · <b>S</b>/<b>↓</b> bajar<br><b>E</b> entrar a la cabina (arriba)<br><b>Esc</b> salir de la grúa',
    op: '<h4>Cabina de la grúa</h4><b>W</b><b>A</b><b>S</b><b>D</b> o flechas: mover el imán<br><b>Espacio</b>: agarrar / soltar el ducto<br><b>Esc</b>: salir de la cabina'
  };
  const CUI = {
    climb: '<span></span><div class="side" style="flex-direction:row;flex-wrap:wrap;justify-content:center"><button class="btn" data-a="up">▲ Subir escalera</button><button class="btn" data-a="down">▼ Bajar escalera</button><button class="btn pri" data-a="cab" hidden>Entrar a la cabina (E)</button><button class="btn" data-a="exit">✖ Salir de la grúa</button></div><span></span>',
    op: '<div class="dpad"><button class="btn" data-a="up" aria-label="Mover el imán hacia arriba">▲</button><button class="btn" data-a="left" aria-label="Mover a la izquierda">◀</button><button class="btn" data-a="down" aria-label="Mover hacia abajo">▼</button><button class="btn" data-a="right" aria-label="Mover a la derecha">▶</button></div><div class="side"><button class="btn pri" data-a="act" id="craneAct" style="min-width:150px">🧲 Agarrar</button><button class="btn" data-a="exit">✖ Salir de la cabina</button></div>'
  };
  function setCUI(m) { handUI.innerHTML = CUI[m]; handUI.hidden = false; keysUI.innerHTML = KEYS_HTML[m]; keysUI.hidden = false; CRN.b = {}; }
  handUI.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); const a = b.dataset.a; if (a === 'cab') craneOp(); else if (a === 'act') craneAct(); else if (a === 'exit') craneBack(); else { CRN.b[a] = true; } });
  const bUp = () => { CRN.b = {}; }; handUI.addEventListener('pointerup', bUp); handUI.addEventListener('pointercancel', bUp); handUI.addEventListener('pointerleave', bUp);
  function craneStart() {
    if (CRN.act || player.warp || modalOpen) return; if (player.riding) dismount();
    if (CRN.stack.length >= 10) { CRN.stack.forEach(d => ductHome(d, true)); CRN.stack = []; CRN.win = 0; CRN.wob = 0; }
    CRN.act = true; CRN.mode = 'climb'; player.ctl = true; player.x = CX; player.z = CZ + 1.45; player.y = WE.ground(CX, CZ + 1.45); player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = Math.PI; walk = null;
    document.body.classList.add('inCtl'); setCUI('climb'); CRG.visible = true; scatterGround();
    toast(coarse ? 'Sube por la escalera con ▲ Subir escalera' : 'Escalera: W/↑ sube, S/↓ baja. Arriba pulsa E para entrar a la cabina');
  }
  function craneOp() {
    if (CRN.mode !== 'climb' || !CRN.top) return; CRN.mode = 'op'; hero.visible = false; camOv.on = true; CRN.zoom = cam.zoom; CRN.pitch = cam.pitch; cam.zoom = 1.2; cam.pitch = 1.1; CRN.th = WE.jib.rotation.y; CRN.hy = HYT; CRN.ph = 'idle'; CRN.tgt = null;
    CRN.tx = clamp(CRN.tx, 6, 22); CRN.hx = CX + CRN.tx * Math.cos(CRN.th); CRN.hz = CZ - CRN.tx * Math.sin(CRN.th); CRN.mx = CRN.hx; CRN.mz = CRN.hz;
    camOv.x = CRN.hx; camOv.z = CRN.hz; camOv.y = 8; setCUI('op');
    WE.jib.userData.cable.visible = WE.jib.userData.load.visible = false; CRN.tip = 0;
    toastL(coarse ? 'Mueve el imán con las flechas y toca 🧲 para agarrar o soltar' : 'WASD o flechas mueven el imán · Espacio agarra y suelta · Esc sale de la cabina', 7000);
  }
  function craneBack() { if (CRN.mode === 'op') { craneHideOp(); CRN.mode = 'climb'; setCUI('climb'); } else craneExit(); }
  function craneHideOp() { hero.visible = true; camOv.on = false; cam.zoom = CRN.zoom; cam.pitch = CRN.pitch; WE.jib.userData.cable.visible = WE.jib.userData.load.visible = true; if (CRN.carry) { const d = CRN.carry; d.st = 'fall'; d.vy = 0; d.vx = d.vz = 0; CRN.carry = null; } CRN.ph = 'idle'; }
  function craneExit(quiet) {
    if (!CRN.act) return; if (CRN.mode === 'op') craneHideOp(); CRN.act = false; CRN.mode = ''; player.ctl = false; hero.visible = true; camOv.on = false; handUI.hidden = true; keysUI.hidden = true; mgHide(); document.body.classList.remove('inCtl'); CRN.b = {}; jumpHeld = false;
    player.x = CX; player.z = CZ + 3.2; player.y = WE.ground(CX, CZ + 3.2); player.vx = player.vz = 0; player.air = false; if (!CRN.done && !quiet) toast('Bajaste de la grúa');
  }
  /* un solo botón: baja el imán, agarra o suelta, y vuelve a subir solo */
  function craneAct() {
    if (CRN.mode !== 'op' || CRN.ph !== 'idle' || CRN.cool > 0 || modalOpen) return;
    if (!CRN.carry) {
      let best = null, bd = 1.7; CRN.ducts.forEach(d => { if (d.st !== 'ground') return; const dd = Math.hypot(d.x - CRN.hx, d.z - CRN.hz); if (dd < bd) { bd = dd; best = d; } });
      if (!best) { toast('Centra el imán sobre un ducto oxidado: el anillo se pone verde. Luego pulsa de nuevo'); beep(160, .15); return; }
      CRN.tgt = best; CRN.ph = 'down'; CRN.hyT = 2.55; CRN.relBase = 0;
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
    else if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (CRN.mode === 'climb') craneOp(); }
    else if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && CRN.mode === 'op') craneAct(); }
  }, true);
