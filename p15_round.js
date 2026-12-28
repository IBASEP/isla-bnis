  /* =====================================================================
     RONDA G: pausa, animaciones de inactividad de la chispa, motos de recompensa
     (Custom Bob Bobber 800cc y Kawasaki Ninja 650 verde) con selector
     ===================================================================== */

  /* ---------- chispa: animaciones cuando te quedas quieto (suelo, plataforma, moto) ---------- */
  const CI = { k: '' };
  const cEase = u => u * u * (3 - 2 * u);
  function chispaIdle(t, dt) {
    const jet = JET.on, ride = player.riding && !jet, ti = (ride ? IDL.hb : IDL.gt) - 15;
    if (ti < 0 || (player.air && !jet) || player.warp || player.ctl) return null;
    const px = player.x, py = player.y, pz = player.z, fx = Math.sin(player.yaw), fz = Math.cos(player.yaw), rx = -Math.cos(player.yaw), rz = Math.sin(player.yaw);
    const once = (key, fn) => { if (CI.k !== key) { CI.k = key; try { chSnd(key.charAt(0)); } catch (e) {} fn(); } };
    if (jet) {
      /* flotando con el jetpack: ocho alrededor del pecho, sube sobre la cabeza girando, rizo en el aire y se calienta junto a la turbina */
      const u = ti % 11, n = Math.floor(ti / 11), a = t * 1.5;
      if (u < 4) return { x: px + rx * Math.sin(a) * 1.4 + fx * Math.sin(a * 2) * .9, y: py + 1.3 + Math.cos(a) * .4, z: pz + rz * Math.sin(a) * 1.4 + fz * Math.sin(a * 2) * .9, s: 1, r: t * 3, o: .85, k: 7 };
      if (u < 6.6) { const q = cEase(Math.min(1, (u - 4) / .9)); once('j' + n, () => burst(V(px, py + 3, pz), 10, 3)); return { x: px + Math.cos(t * 2.4) * .35 * q, y: py + 1.6 + 1.5 * q + Math.sin(t * 7) * .06, z: pz + Math.sin(t * 2.4) * .35 * q, s: 1.05 + .3 * q + .1 * Math.sin(t * 10), r: t * 8, o: .95, k: 9 }; }
      if (u < 8.8) { const g = (u - 6.6) / 2.2 * Math.PI * 2; return { x: px + fx * (1.6 + Math.sin(g) * 1.1), y: py + 1.5 - Math.cos(g) * 1.1 + 1.1, z: pz + fz * (1.6 + Math.sin(g) * 1.1), s: 1.25, r: g * 2, o: .95, k: 12 }; }
      const q = cEase(Math.min(1, (u - 8.8) / 1.0)); return { x: px - fx * .5 * q + rx * .45 * q, y: py + 1.4 + Math.sin(t * 9) * .04, z: pz - fz * .5 * q + rz * .45 * q, s: .72 + .06 * Math.sin(t * 8), r: Math.sin(t * 1.4) * .2, o: .45 + .25 * Math.sin(t * 11), k: 8 };
    }
    if (ride) {
      /* sobre el manubrio: mira a los lados, vibra con el motor y salta cuando aceleras en vacío */
      const by = bike.yaw, sx = Math.sin(by), sz = Math.cos(by), qx = -Math.cos(by), qz = Math.sin(by), cyc = 9, u = ti % cyc, n = Math.floor(ti / cyc);
      let lat = 0, jit = .012, s = 1, h = 1.62, rot = Math.sin(t * 2.2) * .3, op = .5 + .3 * Math.sin(t * 3);
      if (u > 3 && u < 6) lat = Math.sin((u - 3) / 3 * Math.PI * 2) * .36;
      if (u > 6 && u < 8.2) { jit = .05; s = 1.3; h += .1 + .06 * Math.sin(t * 40); rot += Math.sin(t * 55) * .3; op = .9; once('b' + n, () => burst(V(px + sx * .95, py + h, pz + sz * .95), 8, 3)); }
      const j = Math.sin(t * 47) * jit, j2 = Math.sin(t * 53 + 1) * jit;
      return { x: px + sx * .95 + qx * (lat + j), y: py + h + j2, z: pz + sz * .95 + qz * (lat + j), s, r: rot, o: op, k: 7 };
    }
    const gy = W.ground(px, pz), plat = player.on || (gy > NEG / 2 && py - gy > .6);
    if (plat) {
      /* en una plataforma: se sienta al borde y balancea las "piernas"; de vez en cuando da un salto y mira al cielo */
      const u = ti % 10, n = Math.floor(ti / 10); let y = py + .42 + Math.sin(t * 2) * .03, s = .9, rot = Math.sin(t * 1.9) * .6, op = .55;
      const lat = 1.0, along = .15;
      if (u > 6 && u < 7.4) { const q = (u - 6) / 1.4; y += Math.sin(q * Math.PI) * 1.3; rot = q * Math.PI * 4; s = .9 + .25 * Math.sin(q * Math.PI); once('p' + n, () => burst(V(px + rx * lat, py + .5, pz + rz * lat), 7, 2.4)); }
      else if (u >= 7.4) { const q = cEase(Math.min(1, (u - 7.4) / 1.2)) * (u > 9.2 ? Math.max(0, (10 - u) / .8) : 1); y += 1.9 * q; s = .9 + .35 * q + .12 * Math.sin(t * 9) * q; op = .6 + .4 * q; rot = t * 1.5; }
      return { x: px + rx * lat + fx * along, y, z: pz + rz * lat + fz * along, s, r: rot, o: op, k: 6 };
    }
    /* en el suelo: espiral hacia arriba, un rizo vertical, aterriza junto a tus pies a descansar y rebota de vuelta */
    const cyc = 12, u = ti % cyc, n = Math.floor(ti / cyc);
    if (u < 3) { const q = cEase(u / 3), r = 1.1 + .9 * Math.sin(u / 3 * Math.PI), a = t * 3.2; return { x: px + Math.cos(a) * r, y: py + 2.5 + 2.2 * q + Math.sin(t * 6) * .1, z: pz + Math.sin(a) * r, s: 1 + .3 * q, r: t * 4, o: .9, k: 6 }; }
    if (u < 5.2) { const q = (u - 3) / 2.2, a = q * Math.PI * 2; return { x: px + fx * (1.7 + Math.sin(a) * 1.0), y: py + 3.2 - Math.cos(a) * 1.0 + (1 - Math.cos(a)) * 0, z: pz + fz * (1.7 + Math.sin(a) * 1.0), s: 1.25, r: a * 1.5, o: .9, k: 12 }; }
    if (u < 7.2) { const q = cEase((u - 5.2) / 2), hs = Math.sin(q * Math.PI) * .25; return { x: px + fx * 1.0 * (1 - q) + rx * .95 * q, y: py + 3.2 * (1 - q) + (.38 + hs) * q, z: pz + fz * 1.0 * (1 - q) + rz * .95 * q, s: 1.1 - .3 * q, r: t * 2 * (1 - q), o: .8 - .45 * q, k: 8 }; }
    if (u < 10.4) { once('g' + n, () => burst(V(px + rx * .95, py + .3, pz + rz * .95), 6, 1.6)); const br = Math.sin(t * 2.2); return { x: px + rx * .95, y: py + .36 + br * .03, z: pz + rz * .95, s: .78 + .08 * br, r: Math.sin(t * .9) * .15, o: .32 + .08 * br, k: 8 }; }
    const q = (u - 10.4) / 1.6; return { x: px + rx * .95 * (1 - q), y: py + .38 + Math.sin(q * Math.PI) * 2.8, z: pz + rz * .95 * (1 - q), s: .8 + .45 * Math.sin(q * Math.PI), r: q * Math.PI * 3, o: .6 + .3 * q, k: 7 };
  }

  /* ---------- pausa: detiene movimiento, cronómetros, música y sonido ---------- */
  const PAUSE = { on: false, mus: false };
  { const st = document.createElement('style'); st.textContent = '#pauseOv{position:fixed;inset:0;z-index:55;display:grid;place-items:center;padding:16px;background:rgba(20,33,61,.38)}#pauseOv[hidden]{display:none}#pauseOv .pb{background:var(--paper,#fff8e7);color:var(--ink,#14213d);border:3px solid var(--ink,#14213d);border-radius:22px;box-shadow:0 6px 0 var(--ink,#14213d);padding:20px 24px;text-align:center;max-width:min(380px,100%)}#pauseOv h2{margin:0 0 6px;font-size:28px}#pauseOv p{margin:0 0 14px;line-height:1.4}#btnPause{position:fixed;z-index:9;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(52px + env(safe-area-inset-bottom,0px));font:800 17px var(--body);color:var(--ink,#14213d);background:#ffc21a;border:3px solid var(--ink,#14213d);border-radius:999px;padding:9px 22px;cursor:pointer;box-shadow:0 3px 0 var(--ink,#14213d)}#btnPause:hover,#btnPause:focus-visible{background:#ffd23f}#btnPause[aria-pressed="true"]{background:#2fd08a}@media (pointer:coarse){#btnPause{bottom:calc(196px + env(safe-area-inset-bottom,0px));font-size:16px;padding:8px 18px}}body.panel-open #btnPause{display:none}'; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = '#places kbd{display:none}#places,#chars{max-height:calc(100dvh - 235px);overflow-y:auto;overscroll-behavior:contain;align-content:start}#places button,#chars button{flex:none}'; document.head.appendChild(st); }
  const pauseOv = document.createElement('div'); pauseOv.id = 'pauseOv'; pauseOv.hidden = true; pauseOv.setAttribute('role', 'dialog'); pauseOv.setAttribute('aria-label', 'Pausa');
  pauseOv.innerHTML = '<div class="pb"><h2>En pausa</h2><p>Los cronómetros y el juego están detenidos. Puedes irte tranquilo.</p><button class="btn pri" id="pzGo" type="button">Continuar</button><p style="margin:10px 0 0;font-size:13px;opacity:.75">Tecla Esc (o P) para pausar o continuar</p></div>';
  document.body.appendChild(pauseOv);
  const btnPause = document.createElement('button'); btnPause.className = 'btn'; btnPause.id = 'btnPause'; btnPause.type = 'button'; btnPause.setAttribute('aria-pressed', 'false'); btnPause.textContent = 'Pausa';
  document.body.appendChild(btnPause);
  function setUserPause(on) {
    if (on === PAUSE.on || quickOn || (on && player.warp)) return; PAUSE.on = on;
    pauseOv.hidden = !on; btnPause.setAttribute('aria-pressed', String(on)); btnPause.textContent = on ? 'Seguir' : 'Pausa';
    if (on) {
      try { if (jctx && jctx.state === 'running') jctx.suspend(); } catch (e) {}
      try { if (AUD.ctx && AUD.ctx.state === 'running') AUD.ctx.suspend(); } catch (e) {}
      PAUSE.mus = !!(AUD.el && !AUD.el.paused); if (PAUSE.mus) try { AUD.el.pause(); } catch (e) {}
      engine.setPaused(true); try { $('#pzGo').focus({ preventScroll: true }); } catch (e) {}
    } else {
      engine.setPaused(false);
      try { if (jctx && jctx.state === 'suspended') jctx.resume(); } catch (e) {}
      try { if (AUD.ctx && AUD.ctx.state === 'suspended') AUD.ctx.resume(); } catch (e) {}
      if (PAUSE.mus) try { AUD.el.play(); } catch (e) {} PAUSE.mus = false; try { cv.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  btnPause.addEventListener('click', () => setUserPause(!PAUSE.on));
  $('#pzGo', pauseOv).addEventListener('click', () => setUserPause(false));
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return; if (e.code === 'KeyP' && !modalOpen) { setUserPause(!PAUSE.on); e.preventDefault(); } else if (e.code === 'Escape') { if (PAUSE.on) setUserPause(false); else if (!modalOpen && !curPanel && pl.hidden && !SHOW.on && !CRN.act && !player.warp && !document.querySelector('#sndPanel:not([hidden])')) { setUserPause(true); e.preventDefault(); } } });
  addEventListener('resize', () => { if (paused) setTimeout(() => { try { renderer.render(scene, camera); } catch (e) {} }, 80); });
  addEventListener('blur', () => { /* al perder el foco no se pausa solo: el navegador ya frena la pestaña oculta */ });

  /* ---------- motos de recompensa ---------- */
  /* turbo (Shift) por moto: nt/tt = velocidad normal/turbo, k/kt = qué tan rápido arranca. En el Motódromo todas usan los de la FZ para que el ranking sea justo. */
  const BPAR = { fz: { nt: 21, tt: 31, k: 1.5, kt: 1.5 }, ninja: { nt: 21, tt: 38, k: 1.5, kt: 2.4 }, bobber: { nt: 21, tt: 50, k: 1.5, kt: .93 } };
  const SKS = {
    fz: { name: 'FZ150 amarilla', sub: 'La de siempre: monocilíndrica, ágil y ruidosa.', dot: '#ffd21f' },
    bobber: { name: 'Custom Bob Bobber 800cc', sub: 'Bicilíndrica en V, llanta trasera gorda, asiento de cuero y tubos cromados.', dot: '#8a2b12', how: 'Junta todas las hojas de cuaderno de la isla y el valle' },
    ninja: { name: 'Kawasaki Ninja 650 verde', sub: 'Bicilíndrica paralela con carenado completo: sube de vueltas muy rápido.', dot: '#58d11c', how: 'Visita todos los mapas temáticos' }
  };
  /* postura del piloto por moto: la = inclinación del torso, lx = muslos, sp = apertura de piernas (a horcajadas) */
  const LPOSE = { fz: { la: .42, lx: -.97, sp: .22 }, ninja: { la: .52, lx: -.9, sp: .36 }, bobber: { la: .3, lx: -1.08, sp: .34 } };
  const MAPS6 = ['musica', 'edps', 'url', 'boveda', 'historia', 'carrera'];
  const mapsSeen = () => MAPS6.filter(k => PROG.disc['map_' + k]).length;
  const CH = '#e8edf7', CHROME = M(CH), BLKm = M(BLK), GRN = '#58d11c', BOBC = '#23242b', TANKB = '#8a2b12';
  const gL = { bobber: new T.Group(), ninja: new T.Group() }, gS = { bobber: new T.Group(), ninja: new T.Group() };
  Object.keys(gL).forEach(k => { bike.L.add(gL[k]); bike.steer.add(gS[k]); gL[k].visible = gS[k].visible = false; });
  { /* --- Bobber --- */
    const B = gL.bobber, S = gS.bobber, lens = new T.MeshToonMaterial({ color: '#fff4d0', gradientMap: grad, emissive: '#ffe9a0' });
    [[.19, .6, .2, -.55], [.19, .58, -.12, .55]].forEach(([x, y, z, r]) => { const c = cyc2(.085, .1, .3, CH, B, 0, y, z, 12); c.rotation.x = r; for (let i = 0; i < 4; i++) { const f = cyc2(.115, .115, .025, '#1b1c22', B, 0, y, z, 12); f.rotation.x = r; f.translateY(-.08 + i * .06); } });
    box(.38, .08, .5, '#6b3f1d', B, 0, .9, -.62); box(.3, .02, .44, '#8a5a2b', B, 0, .945, -.62);
    box(.24, .03, .72, '#17181d', B, 0, .8, -.8); box(.24, .03, .3, '#17181d', B, 0, .7, -1.13).rotation.x = .55;
    [-1, 1].forEach(s => { const p = cyc2(.055, .065, 1.1, CH, B, s * .26, .34, -.62, 10); p.rotation.x = Math.PI / 2 - .04; cyc2(.062, .062, .06, '#17181d', B, s * .26, .335, -1.16, 10).rotation.x = Math.PI / 2; cyc2(.07, .07, .12, CH, B, s * .26, .35, -.18, 10).rotation.x = Math.PI / 2; });
    [-1, 1].forEach(s => plane(.5, .13, signTex(256, 64, 'rgba(0,0,0,0)', '#f3d9a0', 'BOBBER 800'), B, s * .178, .9, .22, 0, s * Math.PI / 2));
    const hh = cyc2(.14, .14, .12, CH, S, 0, .12, .2, 16); hh.rotation.x = Math.PI / 2; const hl2 = cyc2(.105, .105, .03, '#fff4d0', S, 0, .12, .27, 16); hl2.rotation.x = Math.PI / 2; hl2.material = lens;
    box(.08, .1, .1, '#17181d', S, 0, .03, .08);
    [-1, 1].forEach(s => { [bike.rw, bike.fw].forEach(w => { const r = new T.TorusGeometry(.262, .02, 6, 24); r.rotateY(Math.PI / 2); const m = mesh(r, '#f3f0e6', w, s * .075, 0, 0); m.userData.bobRing = 1; m.visible = false; }); });
  }
  { /* --- Ninja 650: carenado angosto y puntiudo, faros finos, vientre verde y negro --- */
    const B = gL.ninja, S = gS.ninja;
    const glass = new T.MeshToonMaterial({ color: '#a9e0ff', gradientMap: grad, transparent: true, opacity: .5, side: T.DoubleSide }), lens = new T.MeshToonMaterial({ color: '#f2fbff', gradientMap: grad, emissive: '#fff0b0' });
    const loft = (secs, col, par) => { /* secciones rectangulares {z, w, y0, y1} unidas en un casco cerrado */
      const R = s2 => [[-s2.w, s2.y0, s2.z], [s2.w, s2.y0, s2.z], [s2.w, s2.y1, s2.z], [-s2.w, s2.y1, s2.z]], pos = [], rg = secs.map(R), qd = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      for (let i2 = 0; i2 < rg.length - 1; i2++) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; qd(rg[i2][k], rg[i2][k2], rg[i2 + 1][k2], rg[i2 + 1][k]); }
      qd(...rg[0]); qd(...rg[rg.length - 1].slice().reverse());
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshToonMaterial({ color: col, gradientMap: grad, side: T.DoubleSide })); m.castShadow = true; par.add(m); return m; };
    /* nariz del carenado (gira con el manubrio) */
    loft([{ z: -.06, w: .19, y0: -.1, y1: .32 }, { z: .12, w: .18, y0: -.15, y1: .27 }, { z: .32, w: .12, y0: -.17, y1: .12 }, { z: .5, w: .06, y0: -.16, y1: -.02 }, { z: .6, w: .02, y0: -.14, y1: -.07 }], GRN, S);
    loft([{ z: .12, w: .12, y0: -.19, y1: -.14 }, { z: .5, w: .05, y0: -.18, y1: -.14 }], '#14161d', S);
    [-1, 1].forEach(sd => { const l = box(.17, .065, .05, lens, S, sd * .08, .03, .335); l.rotation.set(0, sd * .55, sd * -.3); box(.12, .025, .03, '#14161d', S, sd * .085, .075, .325).rotation.set(0, sd * .55, sd * -.3); });
    box(.05, .06, .05, '#14161d', S, 0, -.02, .46);
    const ws = new T.Mesh(new T.PlaneGeometry(.3, .27), glass); ws.position.set(0, .45, .0); ws.rotation.x = -.95; S.add(ws);
    [-1, 1].forEach(sd => { box(.02, .1, .02, '#14161d', S, sd * .25, .24, .06); box(.1, .055, .025, GRN, S, sd * .27, .3, .06).rotation.y = sd * .3; });
    /* vientre y flancos (fijos al chasis) */
    loft([{ z: .34, w: .13, y0: .3, y1: .5 }, { z: .12, w: .2, y0: .21, y1: .62 }, { z: -.18, w: .2, y0: .21, y1: .56 }, { z: -.42, w: .1, y0: .27, y1: .42 }], GRN, B);
    loft([{ z: .26, w: .12, y0: .15, y1: .27 }, { z: -.05, w: .16, y0: .15, y1: .24 }, { z: -.36, w: .1, y0: .19, y1: .27 }], '#14161d', B);
    [-1, 1].forEach(sd => { plane(.5, .12, signTex(256, 60, 'rgba(0,0,0,0)', '#ffffff', 'NINJA 650'), B, sd * .207, .43, -.04, 0, sd * Math.PI / 2); box(.03, .05, .7, GRN, B, sd * .14, .52, -.62).rotation.x = .05; });
    box(.2, .06, .34, GRN, B, 0, .3, -.5);
  }
  function cyc2(rt, rb, h, c, p, x, y, z, seg) { return cyl(rt, rb, h, c, p, x, y, z, seg); }
  const yelMs = []; bike.L.traverse(m => { if (m.isMesh && (m.userData.om || m.material) === M(YEL)) yelMs.push(m); });
  function applySkinOld(id) {
    if (!SKS[id]) id = 'fz'; BSKIN = id; PROG.disc.skin = id; saveProg();
    const col = id === 'ninja' ? GRN : id === 'bobber' ? BOBC : YEL;
    yelMs.forEach(m => { const nm = m.userData.tank && id === 'bobber' ? M(TANKB) : M(col); if (m.userData.om) m.userData.om = nm; else m.material = nm; });
    bike.g.traverse(m => { const f = m.userData && m.userData.fz; if (f) m.visible = id === 'fz' || (id === 'ninja' && (f === 1 || f === 3)); if (m.userData && m.userData.bobRing) m.visible = id === 'bobber'; });
    ['bobber', 'ninja'].forEach(k => { gL[k].visible = gS[k].visible = id === k; });
    bike.rw.scale.x = id === 'bobber' ? 1.9 : 1;
  }
  function unlockSkin(id, quiet) {
    if (PROG.unl[id]) return; PROG.unl[id] = true; saveProg(); refreshBikeBtn();
    if (quiet) return;
    try { suitFanfare(); } catch (e) {} const sk = SKS[id]; toastL('★ ¡Moto nueva desbloqueada: ' + sk.name + '!', 6000);
    setTimeout(() => whenFree(() => openModal('<span class="tag">Moto nueva</span><h2>' + SKIN_T[id] + '</h2><p>' + SKIN_MSG[id] + '</p><p>Puedes cambiar de moto cuando quieras con el botón <b>Moto</b> del menú.</p><div class="mrow"><button class="btn pri" id="mUse" type="button" data-focus>Usarla ahora</button><button class="btn" id="mLater" type="button">Después</button></div>', r => { $('#mLater', r).addEventListener('click', closeModal); $('#mUse', r).addEventListener('click', () => { applySkin(id); closeModal(); toast('Moto lista: ' + sk.name); }); })), 700);
  }
  const btnBike = document.createElement('button'); btnBike.className = 'btn'; btnBike.id = 'btnBike'; btnBike.type = 'button'; btnBike.textContent = 'Moto'; btnBike.hidden = true;
  { const qb = $('#btnQuick'); qb.parentNode.insertBefore(btnBike, qb); }
  function refreshBikeBtn() { btnBike.hidden = !(bikeOK() && (PROG.unl.bobber || PROG.unl.ninja)); }
  function bikeMenu() {
    const cur = PROG.disc.skin || 'fz';
    const row = id => { const s = SKS[id], ok = id === 'fz' ? bikeOK() : !!PROG.unl[id]; return '<button type="button" class="skrow" data-sk="' + id + '"' + (ok ? '' : ' aria-disabled="true"') + ' style="' + (ok ? '' : 'opacity:.62;') + 'display:flex;gap:12px;align-items:center;width:100%;text-align:left;margin:8px 0;padding:10px 12px;border:3px solid var(--ink);border-radius:16px;background:' + (cur === id ? '#ffe58a' : 'var(--paper)') + ';font:inherit;color:inherit;cursor:pointer"><i style="flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--ink);background:' + (ok ? s.dot : '#b9bfcc') + '"></i><span><b>' + esc(s.name) + '</b>' + (cur === id && ok ? ' · en uso' : '') + '<br><small>' + (ok ? esc(s.sub) : 'Bloqueada: ' + esc(s.how.toLowerCase()) + (id === 'ninja' ? ' (' + mapsSeen() + ' de ' + MAPS6.length + ')' : '') + '.') + '</small></span></button>'; };
    openModal('<span class="tag">Garaje</span><h2>Elige tu moto</h2><p>Cambia de moto cuando quieras; el color y el sonido del motor cambian con ella.</p>' + row('fz') + row('bobber') + row('ninja') + '<div class="mrow"><button class="btn" id="gClose" type="button" data-focus>Cerrar</button></div>', r => {
      $('#gClose', r).addEventListener('click', closeModal);
      r.querySelectorAll('.skrow').forEach(b => b.addEventListener('click', () => { const id = b.dataset.sk; if (id !== 'fz' && !PROG.unl[id]) { toastL('Moto bloqueada: ' + SKS[id].how.toLowerCase() + '.', 4200); return; } applySkin(id); closeModal(); toast('Moto lista: ' + SKS[id].name); try { engineRev(0); } catch (e) {} }));
    });
  }
  btnBike.addEventListener('click', bikeMenu);
  /* mapas temáticos visitados */
  function trackMap() {
    const id = W && W.id; if (!MAPS6.includes(id) || PROG.disc['map_' + id]) return;
    PROG.disc['map_' + id] = true; saveProg(); const n = mapsSeen();
    if (n >= MAPS6.length) unlockSkin('ninja'); else toast('Mapas temáticos: ' + n + ' de ' + MAPS6.length);
  }
  /* ---------- hojas, pernos y notas: ahora sobreviven al recargar la página ---------- */
  const CK = 'isla-coll';
  function collSave() {
    if (window.__rst) return;
    try { const g = a => a.map((c, i) => c.got ? i : -1).filter(i => i >= 0);
      localStorage.setItem(CK, JSON.stringify({ h1: g(W1.coins), h2: g(W2.coins), nuts: g(commits), notes: g(notesList), lt: { t: Math.round(LT.t * 10) / 10, ms: LT.ms, on: LT.on } })); } catch (e) {}
  }
  try {
    const sv = JSON.parse(localStorage.getItem(CK) || 'null');
    if (sv) {
      [[W1, sv.h1], [W2, sv.h2]].forEach(([w, ix]) => (ix || []).forEach(i => { const c = w.coins[i]; if (c && !c.got) { c.got = true; c.s = 0; bytes++; } }));
      const lt = sv.lt || {}; LT.t = +lt.t || 0; LT.ms = +lt.ms || 0; LT.on = !!lt.on && bytes > 0 && bytes < BYTES_TOTAL;
      (sv.nuts || []).forEach(i => { const c = commits[i]; if (c && !c.got) { c.got = true; scene.remove(c.m); scene.remove(c.rg); found++; } });
      $('#starN').textContent = found + ' / ' + TOTAL;
      (sv.notes || []).forEach(i => { const n = notesList[i]; if (n && !n.got) { n.got = true; notesGot++; } });
      setNotes(); setBytes();
    }
  } catch (e) {}
  { let ck = ''; setInterval(() => { const k = bytes + '|' + found + '|' + notesGot + '|' + LT.on + '|' + (LT.on ? Math.floor(LT.t / 5) : ''); if (k !== ck) { ck = k; collSave(); } }, 1500);
    addEventListener('pagehide', collSave); document.addEventListener('visibilitychange', () => { if (document.hidden) collSave(); }); }
  if (bytes >= BYTES_TOTAL && BYTES_TOTAL > 0) unlockSkin('bobber', true);
  if (mapsSeen() >= MAPS6.length) PROG.unl.ninja = true;
  if (bikeOK()) applySkin(PROG.unl[PROG.disc.skin] || PROG.disc.skin === 'fz' ? PROG.disc.skin : 'fz');
  refreshBikeBtn();
