  /* ================= ronda D: contacto, menú móvil, trampolín de Mostaza, QR, jetpack ================= */

  let jumpHeld = false; const JET = { on: false, up: false, dn: false, has: false };

  /* --- contacto --- */
  /* CV publicado desde el panel (carpeta /cv) */
  let CVU = null; (async () => { try { const r = await API.call('/cv.php'); CVU = (r && r.url) || null; } catch (e) {} })();
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-cv]'); if (!a) return; e.preventDefault(); if (CVU) window.open(CVU, '_blank', 'noopener'); else toast('El CV estará disponible muy pronto. Mientras, escríbeme desde Contacto'); });
  function contactModal() {
    openModal('<span class="tag">Contacto</span><h2>Hablemos</h2><p>Cuéntame qué necesitas o qué idea tienes y te respondo yo mismo. Nombre y correo son obligatorios para poder responderte; el teléfono es opcional.</p>'
      + '<form id="cfF" novalidate>'
      + '<label class="sr" for="cfN">Tu nombre</label><input id="cfN" class="inp" maxlength="40" placeholder="Tu nombre *" autocomplete="name" required data-focus>'
      + '<label class="sr" for="cfE">Tu correo</label><input id="cfE" class="inp" type="email" maxlength="80" placeholder="Tu correo *" autocomplete="email" inputmode="email" required>'
      + '<label class="sr" for="cfT">Teléfono (opcional)</label><input id="cfT" class="inp" type="tel" maxlength="24" placeholder="Teléfono (opcional)" autocomplete="tel" inputmode="tel">'
      + '<label class="sr" for="cfM">Mensaje</label><textarea id="cfM" class="inp" rows="4" maxlength="600" placeholder="Tu mensaje *" required></textarea>'
      + '<input id="cfW" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
      + '<p class="note" id="cOut" role="status" style="margin:6px 0 0">Tu mensaje llega directo a mi bandeja. No comparto tus datos.</p>'
      + '<div class="mrow"><button class="btn pri" id="cfS" type="submit">Enviar mensaje</button><button class="btn" id="cfX" type="button">Cerrar</button></div></form>'
      + '<div class="mrow"><a class="btn" href="https://github.com/isbastian" target="_blank" rel="noopener">GitHub</a><a class="btn" href="https://www.linkedin.com/in/bastianis" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="#cv" data-cv>Descargar CV</a></div>', r => {
      const out = $('#cOut', r), f = $('#cfF', r); $('#cfX', r).addEventListener('click', closeModal);
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const name = $('#cfN', r).value.trim(), email = $('#cfE', r).value.trim(), phone = $('#cfT', r).value.trim(), msg = $('#cfM', r).value.trim();
        const bad = (m, id) => { out.textContent = m; out.style.color = '#c0243b'; try { $(id, r).focus(); } catch (er) {} };
        if (name.length < 2) return bad('Escribe tu nombre.', '#cfN');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad('Escribe un correo válido para poder responderte.', '#cfE');
        if (phone && !/^\+?[\d\s()\-]{6,24}$/.test(phone)) return bad('El teléfono solo puede llevar números, espacios, + y guiones (o déjalo vacío).', '#cfT');
        if (msg.length < 3) return bad('Escribe tu mensaje.', '#cfM');
        out.style.color = ''; $('#cfS', r).disabled = true; out.textContent = 'Enviando…';
        const rec = { name: name.slice(0, 40), email: email.slice(0, 80), phone: phone.slice(0, 24), msg: msg.slice(0, 600), web: $('#cfW', r).value, t: Date.now() };
        let ok = false; try { await API.call('/mensaje.php', rec); ok = true; } catch (er) {}
        if (!ok) { const l = lsGet('isla-mail-local', []); l.push(rec); lsSet('isla-mail-local', l.slice(-20)); }
        out.textContent = ok ? '¡Mensaje enviado! Gracias, te respondo pronto.' : 'No pude conectar con el servidor. Tu mensaje quedó guardado en este navegador (modo demostración).';
        if (ok) { f.reset(); toast('Mensaje enviado'); } $('#cfS', r).disabled = false; });
    });
  }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-contact]'); if (!a) return; e.preventDefault(); closeModal(); setTimeout(contactModal, 60); });
  $('#btnContact').addEventListener('click', () => { document.body.classList.remove('menu-open'); contactModal(); });
  $('#btnMail').addEventListener('click', () => { document.body.classList.remove('menu-open'); contactModal(); });

  /* --- QR real con las pistas --- */
  function showClue() {
    openModal('<span class="tag">Código QR</span><h2>Escanéame</h2><p>Apunta la cámara de tu celular a este código: ahí van las pistas de los secretos de la isla.</p><div style="display:grid;place-items:center;margin:6px 0 10px"><img id="qrImg" alt="Código QR con las pistas de los secretos" style="width:min(68vw,290px);height:auto;aspect-ratio:1;image-rendering:pixelated;border:4px solid var(--ink);border-radius:12px;background:#fff"></div><div class="mrow"><button class="btn pri" id="qOk" type="button" data-focus>Listo</button><button class="btn" id="qMore" type="button">No puedo escanear: ver una pista</button></div>', r => {
      $('#qrImg', r).src = qrCanvas(600).toDataURL('image/png');
      $('#qOk', r).addEventListener('click', closeModal); $('#qMore', r).addEventListener('click', () => { closeModal(); setTimeout(showClueText, 60); }); });
  }
  spotOf(WU, '__qr', 0, 16, 7, 'Escanear el QR', () => showClue()); WU.spots.unshift(WU.spots.pop());

  /* --- menú móvil (☰) --- */
  { const bm = $('#btnMenu'), tr = document.querySelector('.tr');
    const setM = on => { document.body.classList.toggle('menu-open', on); bm.setAttribute('aria-expanded', String(on)); };
    bm.addEventListener('click', () => { const on = !document.body.classList.contains('menu-open'); setM(on); if (on) { setPl(false); setCh(false); } });
    tr.addEventListener('click', e => { if (e.target.closest('.btn')) setTimeout(() => setM(false), 0); });
    cv.addEventListener('pointerdown', () => setM(false)); }

  /* --- trampolín de Mostaza --- */
  const FX2 = { spr: 0, assist: null };
  function updSpring(dt, t) {
    const vis = W === W1; SPR.g.visible = vis; if (!vis) return;
    SPR.top.position.y = .98 + (SPR.cool > 0 ? -.18 : Math.sin(t * 4) * .04); SPR.cool = Math.max(0, SPR.cool - dt);
    if (!player.sliding && !player.warp && !modalOpen && SPR.cool <= 0 && !player.air && Math.abs(player.y - MOS.top) < 1.2 && Math.hypot(player.x - SPR.x, player.z - SPR.z) < 1.3) {
      SPR.cool = 1.2; player.vy = 36; player.air = true; player.on = null; player.jc = 0; player.jumps = 1; FX2.assist = { x: SPR.tx, z: SPR.tz, t: 1.7 }; burst(V(SPR.x, MOS.top + .4, SPR.z), 16, 6); toast('¡Boing!');
    }
    if (FX2.assist) { const a = FX2.assist; a.t -= dt; const dx = a.x - player.x, dz = a.z - player.z, d = Math.hypot(dx, dz); if (a.t <= 0 || d < 1.2 || !player.air) FX2.assist = null; else { const st = Math.min(d, 9 * dt); player.x += dx / d * st; player.z += dz / d * st; } }
  }

  /* --- botones de colores del escenario: pulsarlos con E (secreto: la secuencia) --- */
  const PADN = ['rojo', 'azul', 'amarillo', 'verde'], PADF = [392, 523, 659, 784], SEQ = [3, 2, 0, 3, 2, 0, 1, 1];
  let padBuf = [], padT = 0, jctx = null;
  function beep(f, d) { try { jctx = jctx || new (window.AudioContext || window.webkitAudioContext)(); if (jctx.state === 'suspended' && !SNDM.on) jctx.resume(); const o = jctx.createOscillator(), g = jctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = .0001; o.connect(g); g.connect(jctx.destination); const n = jctx.currentTime; g.gain.exponentialRampToValueAtTime(.14, n + .015); g.gain.exponentialRampToValueAtTime(.0001, n + (d || .28)); o.start(n); o.stop(n + (d || .28) + .05); } catch (e) {} }
  function padNear() {
    if (W !== W1 || player.riding || player.air || player.y > .8 || modalOpen) return null;
    for (let i = 0; i < stage.pads.length; i++) { const p = stage.pads[i]; if (Math.hypot(player.x - p.x, player.z - p.z) < .74) return { id: '__pad' + i, label: 'Pulsar el botón ' + PADN[i] }; }
    return null;
  }
  function padPress(i) {
    const p = stage.pads[i]; if (!p) return; p.glow = 1; beep(PADF[i]); const w = V(p.x, 1.2, p.z); spawnNote(w.x, 1.2, w.z, p.c); burst(V(p.x, .5, p.z), 6, 3);
    const now = performance.now(); if (now - padT > 14000) padBuf = []; padT = now; padBuf.push(i); if (padBuf.length > SEQ.length) padBuf.shift();
    if (padBuf.length === SEQ.length && padBuf.every((v, k) => v === SEQ[k])) { padBuf = []; try { guitarStrum(); } catch (e) {} spawnJet(false); }
  }

  /* --- jetpack escondido --- */
  const JS = lsGet('isla-jet', {});
  const jp = (() => {
    const g = new T.Group(); g.visible = false; scene.add(g);
    cyl(.34, .34, 1.2, '#2a3350', g, -.34, .6, 0, 12); cyl(.34, .34, 1.2, '#2a3350', g, .34, .6, 0, 12);
    [-.34, .34].forEach(x => { cyl(.3, .3, .3, '#ff3b57', g, x, 1.3, 0, 12); cyl(.2, .26, .2, '#9aa4b5', g, x, -.05, 0, 10); });
    box(.8, .5, .3, '#ffd23f', g, 0, .75, .3);
    const halo = new T.Mesh(new T.SphereGeometry(1.5, 14, 10), new T.MeshBasicMaterial({ color: '#7fe9ff', transparent: true, opacity: .14, depthWrite: false, fog: false })); halo.position.y = .7; g.add(halo);
    return { g, halo };
  })();
  const jpx = (() => { mailbox.g.updateMatrixWorld(true); const v = mailbox.g.localToWorld(new T.Vector3(-.2, 0, -4.6)); return { x: v.x, z: v.z }; })();
  const pack = (() => {
    const g = new T.Group(); g.position.set(0, .92, -.34); g.visible = false; hero.add(g);
    [-.15, .15].forEach(x => { cyl(.12, .12, .56, '#cfd6e6', g, x, 0, 0, 10); cyl(.125, .125, .12, '#ff3b57', g, x, .3, 0, 10); cyl(.07, .1, .1, '#444b5c', g, x, -.32, 0, 8); });
    const fl = [-.15, .15].map(x => { const c = new T.Mesh(new T.ConeGeometry(.1, .6, 8), new T.MeshBasicMaterial({ color: '#ffb14a', transparent: true, opacity: .9, fog: false })); c.rotation.x = Math.PI; c.position.set(x, -.65, 0); g.add(c); return c; });
    return { g, fl };
  })();
  const jetBtn = $('#btnJet'), dnBtn = $('#btnDown');
  function spawnJet(quiet) {
    if (JS.sp) return; JS.sp = 1; lsSet('isla-jet', JS);
    jp.g.position.set(jpx.x, W1.ground(jpx.x, jpx.z) + 1.4, jpx.z); if (!quiet) burst(V(jpx.x, 1.4, jpx.z), 8, 2);
  }
  function setJet(on, quiet) {
    if (on && (!JET.has || W === WT || player.sliding)) return; JET.on = on; pack.g.visible = on; jetBtn.classList.toggle('on', on); dnBtn.hidden = !on || !coarse;
    if (!on) { JET.up = JET.dn = false; if (player.air && !player.riding) player.jumps = 1; } else { if (!quiet) toast(coarse ? 'Jetpack: sostén Salto para subir, ↓ para bajar' : 'Jetpack: Espacio sube, X baja, Q lo guarda'); burst(V(player.x, player.y + .8, player.z), 12, 3); }
    JS.on = on ? 1 : 0; lsSet('isla-jet', JS);
  }
  function pickJet() { JET.has = true; JS.has = 1; jp.g.visible = false; jetBtn.hidden = false; setJet(true); burst(V(jp.g.position.x, jp.g.position.y, jp.g.position.z), 22, 6); }
  if (JS.sp) { jp.g.position.set(jpx.x, W1.ground(jpx.x, jpx.z) + 1.4, jpx.z); }
  if (JS.has) { JET.has = true; jetBtn.hidden = false; }
  jetBtn.addEventListener('click', () => { if (JET.has) setJet(!JET.on); cv.focus({ preventScroll: true }); });
  dnBtn.addEventListener('pointerdown', e => { e.preventDefault(); JET.dn = true; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => dnBtn.addEventListener(n, () => { JET.dn = false; }));
  addEventListener('keydown', e => { if (e.repeat || modalOpen || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyQ' && JET.has) setJet(!JET.on); if (e.code === 'KeyX') JET.dn = true; });
  addEventListener('keyup', e => { if (e.code === 'KeyX') JET.dn = false; });

  /* --- actualización por cuadro de la ronda D --- */
  function updR2(dt, t) {
    updSpring(dt, t);
    /* notas del pool: las inactivas nunca se ven */
    notes.forEach(n => { if (n.life <= 0) n.s.visible = false; });
    /* jetpack: recogida, estado y llama */
    const inW1 = W === W1;
    if (JS.sp && !JET.has) { jp.g.visible = inW1; if (inW1) { jp.g.rotation.y = t * 1.4; jp.g.position.y = W1.ground(jpx.x, jpx.z) + 1.4 + Math.sin(t * 2.2) * .16; jp.halo.scale.setScalar(1 + Math.sin(t * 3) * .08);
      if (!player.warp && !modalOpen && !player.sliding && Math.hypot(player.x - jpx.x, player.z - jpx.z) < 1.7 && Math.abs(player.y - W1.ground(jpx.x, jpx.z)) < 3.4) pickJet(); } }
    if (JET.on && (W === WT || player.sliding)) setJet(false, true);
    if (JET.on) { const thr = (jumpHeld || JET.up) ? 1 : .35; pack.fl.forEach((c, i) => { c.scale.set(1, (.55 + Math.random() * .5) * (.5 + thr), 1); c.position.y = -.4 - .3 * c.scale.y; c.material.opacity = .6 + Math.random() * .3; });
      if (Math.random() < dt * 14) burst(V(player.x, player.y + .5, player.z), 1, 1.2); }
  }
  /* si el juego ya guardó el jetpack activo, retómalo al cargar */
  setTimeout(() => { if (JS.has && JS.on) setJet(true, true); }, 800);
