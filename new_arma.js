    /* ---------- arma equipada: la botella la sostiene la mano izquierda (apuntando al frente) y el globo la derecha ---------- */
    const holdRoot = new T.Group(); holdRoot.position.set(0, 1.0, 0); holdRoot.visible = false; armL.parent.add(holdRoot);
    const hBal = new T.Group(), hKnot = new T.Mesh(new T.SphereGeometry(.035, 8, 6), mat('#ff8a3d')), hBeans = [];
    { const glass = new T.MeshToonMaterial({ color: '#8fd3ff', transparent: true, opacity: .7, side: T.DoubleSide, gradientMap: grad });
      const bo = new T.Mesh(new T.CylinderGeometry(.1, .1, .34, 14, 1, true), glass); bo.rotation.x = Math.PI / 2; bo.position.set(.03, 0, .55); holdRoot.add(bo);
      const ne = new T.Mesh(new T.CylinderGeometry(.045, .1, .15, 12, 1, true), glass); ne.rotation.x = Math.PI / 2; ne.position.set(.03, 0, .79); holdRoot.add(ne);
      const cap = new T.Mesh(new T.CylinderGeometry(.052, .052, .04, 10), mat('#e8374a')); cap.rotation.x = Math.PI / 2; cap.position.set(.03, 0, .885); holdRoot.add(cap);
      const lab = new T.Mesh(new T.CylinderGeometry(.103, .103, .1, 14, 1, true), new T.MeshToonMaterial({ color: '#3aa66a', gradientMap: grad, side: T.DoubleSide })); lab.rotation.x = Math.PI / 2; lab.position.set(.03, 0, .52); holdRoot.add(lab);
      for (let i = 0; i < 4; i++) { const b = new T.Mesh(gBean, mBean); b.scale.setScalar(.55); b.position.set(.03 + (i % 2 - .5) * .06, -.05 + (i > 1 ? .05 : 0), .5 + (i % 3) * .05); holdRoot.add(b); hBeans.push(b); }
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
      if (e.button === 2) { e.preventDefault(); EQ.aim = true; EQ.aimId = e.pointerId; EQ.pz = cam.zoom; EQ.pp = cam.pitch; try { cv.setPointerCapture(e.pointerId); } catch (er) {} document.body.classList.add('aimOn'); layoutFire(); if (window.S6) S6.tick && S6.tick(); }
      else if (e.button === 0 && EQ.aim) { e.stopImmediatePropagation(); e.preventDefault(); EQ.fireHeld = true; EQ.lmb = e.pointerId; tryFire(); }
      else if (e.button === 0) { EQ.down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; }
    }, true);
    cv.addEventListener('pointermove', e => { if (EQ.aim && EQ.aimId === e.pointerId && (e.buttons & 2)) { cam.yaw -= (e.movementX || 0) * .0055; cam.pitch = clamp(cam.pitch + (e.movementY || 0) * .0035, .08, 1.1); } }, true);
    cv.addEventListener('pointerup', e => {
      if (e.button === 2 && EQ.aim) { EQ.aim = false; document.body.classList.remove('aimOn'); cam.zoom = EQ.pz || 1; layoutFire(); }
      else if (e.button === 0) { if (EQ.lmb === e.pointerId) { EQ.fireHeld = false; EQ.lmb = null; }
        const d = EQ.down; EQ.down = null; if (d && d.id === e.pointerId && inW2() && !modalOpen && (EQ.on) && !EQ.aim && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 && performance.now() - d.t < 450) { tryFire(); setTimeout(() => { walk = null; }, 0); } }
    }, true);
    window.addEventListener('blur', () => { if (EQ.aim) { EQ.aim = false; document.body.classList.remove('aimOn'); } EQ.fireHeld = false; });
    /* animación con la porotera: apuntar, pose de reposo y secuencia de inactividad */
    const IDLE = { t: 0, pitch: 0, yaw: 0, pull: 0, bonk: 0, shot: false, hit: false, on: false };
    const ib = new T.Mesh(gBean, mBean); ib.scale.setScalar(1.25); ib.visible = false; cg.add(ib);
    const ease = x => x * x * (3 - 2 * x), seg2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
    W2.tick.push((t, dt) => {
      if (!(EQ.on && inW2()) || tomOn()) { IDLE.t = 0; IDLE.on = false; IDLE.pitch = IDLE.yaw = IDLE.pull = IDLE.bonk = 0; ib.visible = false; return; }
      const moving = Math.hypot(player.vx || 0, player.vz || 0) > .5 || player.air || EQ.aim || EQ.rec > 0 || EQ.fireHeld || player.riding;
      if (moving || modalOpen || paused) { if (!IDLE.on || moving) { IDLE.t = 0; IDLE.on = false; ib.visible = false; IDLE.pitch = IDLE.yaw = IDLE.pull = IDLE.bonk = 0; IDLE.shot = IDLE.hit = false; } return; }
      IDLE.t += dt; if (IDLE.t < 2.2) return; IDLE.on = true; try { idleT = 0; } catch (e) {}
      const k = IDLE.t - 2.2, L = 9.2; if (k > L) { IDLE.t = 1.2; IDLE.shot = IDLE.hit = false; IDLE.bonk = 0; return; }
      /* 0-1.3 mira a la izquierda, 1.3-2.6 a la derecha, 2.6-3.3 sube al cielo, 3.3-4.0 tensa el globo, 4.0 dispara, 4.5-5.9 baja la guardia, ~6.1 le cae en la cabeza */
      let yaw = 0, pitch = 0, pull = 0;
      if (k < 2.6) { yaw = k < 1.3 ? -.85 * ease(seg2(k, 0, .5)) : -.85 + 1.7 * ease(seg2(k, 1.3, 1.75)); pull = .15; }
      else if (k < 4.0) { yaw = .85 * (1 - ease(seg2(k, 2.6, 3.1))); pitch = -1.1 * ease(seg2(k, 2.6, 3.3)); pull = .15 + .75 * ease(seg2(k, 3.3, 4.0)); }
      else if (k < 4.6) { pitch = -1.1; pull = 0; }
      else { pitch = -1.1 + 1.25 * ease(seg2(k, 4.6, 5.9)); pull = 0; }
      if (k >= 4.0 && !IDLE.shot) { IDLE.shot = true; EQ.rec = .28; if (window.S6) S6.shot(); const f = [Math.sin(player.yaw), Math.cos(player.yaw)]; IDLE.bx = player.x + f[0] * .35; IDLE.bz = player.z + f[1] * .35; IDLE.by = player.y + 2.3; IDLE.bt = 0; ib.visible = true; }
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
        if (EQ.aim) { faceY = Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw)); pitch = clamp((.3 - cam.pitch) * 1.1, -.5, .6) * -1 * -1; pitch = -clamp((.3 - cam.pitch) * 1.0, -.5, .5) * -1; pull = .62; }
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
