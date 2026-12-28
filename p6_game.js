  /* ================= modal, colección, evaluación ================= */
  const modal = $('#modal'), mBody = $('#mBody'), fadeEl = $('#fade'); let modalOpen = false, modalBack = null;
  function openModal(html, wire) {
    modalOpen = true; keys.up = keys.down = keys.left = keys.right = keys.run = 0; jv.x = jv.y = 0; mBody.innerHTML = html; modal.hidden = false; modalBack = document.activeElement;
    wire && wire(mBody); const f = mBody.querySelector('[data-focus]') || $('#mClose'); f.focus({ preventScroll: true }); mBody.parentNode.scrollTop = 0;
  }
  function closeModal() { if (!modalOpen) return; modalOpen = false; modal.hidden = true; mBody.innerHTML = ''; try { modalBack && modalBack.focus && modalBack.focus({ preventScroll: true }); } catch (e) {} cv.focus({ preventScroll: true }); }
  $('#mClose').addEventListener('click', closeModal);
  modal.addEventListener('pointerdown', e => { if (e.target === modal) closeModal(); });
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" fill="currentColor" stroke="#14213d" stroke-width="2" stroke-linejoin="round"/></svg>';
  let rated = false; try { rated = !!localStorage.getItem('isla-rating'); } catch (e) {}
  async function saveRating(stars, text) {
    const rec = { stars, text: String(text || '').slice(0, 400), t: Date.now(), secretos: foundPets(), commits: found, bytes };
    try { localStorage.setItem('isla-rating', JSON.stringify(rec)); } catch (e) {}
    try {
      const cl = window.claude; if (!cl || !cl.use) return 'local';
      const db = await cl.use('db'), us = await cl.use('user'); if (!db || !us) return 'local';
      const id = await us.id(); await db.doc('ratings/' + id).set(rec); return 'shared';
    } catch (e) { return 'local'; }
  }
  const ratingHTML = () => '<div class="rate"><p class="sub" style="margin-top:6px">Evalúa este portafolio</p><div class="stars" role="radiogroup" aria-label="Puntaje de 1 a 5 estrellas">' + [1, 2, 3, 4, 5].map(n => '<button type="button" role="radio" aria-checked="false" aria-label="' + n + (n === 1 ? ' estrella' : ' estrellas') + '" data-n="' + n + '">' + STAR + '</button>').join('') + '</div><label class="sr" for="rText">Comentario opcional</label><textarea id="rText" rows="3" maxlength="400" placeholder="Comentario (opcional)"></textarea><div class="mrow"><button class="btn pri" type="button" id="rSend" disabled>Enviar evaluación</button></div><p class="note" id="rNote" role="status"></p></div>';
  function wireRating(root) {
    const sb = [...root.querySelectorAll('.stars button')]; if (!sb.length) return; let n = 0;
    const paint = k => sb.forEach((b, i) => { b.classList.toggle('on', i < k); b.setAttribute('aria-checked', String(i + 1 === n)); });
    sb.forEach(b => { b.addEventListener('click', () => { n = +b.dataset.n; paint(n); $('#rSend', root).disabled = false; }); b.addEventListener('mouseenter', () => paint(+b.dataset.n)); b.addEventListener('mouseleave', () => paint(n)); });
    $('#rSend', root).addEventListener('click', async e => { const btn = e.currentTarget; btn.disabled = true; const r = await saveRating(n, $('#rText', root).value); rated = true; const box = root.querySelector('.rate'); box.innerHTML = '<p class="lede" style="margin:8px 0 0">¡Gracias por evaluar! ' + (r === 'shared' ? 'Tu evaluación llegó a mí.' : 'Se guardó en este navegador.') + '</p>'; toast('Gracias por tu evaluación'); });
  }
  const COMMITS = [
    ['feat(stack): PHP y PostgreSQL', 'Mi base de siempre: PHP, PostgreSQL y PL/pgSQL.'],
    ['feat(front): React como framework principal', 'La interfaz de mis proyectos recientes está hecha en React.'],
    ['chore(git): GitFlow en GitLab y GitHub', 'Trabajo con ramas, revisiones y versiones ordenadas.'],
    ['ops: Docker y Linux', 'Entornos reproducibles y servidores Linux.'],
    ['docs(cert): Angular y Spring Boot', 'Certificaciones de Udemy en ambos.'],
    ['feat(learn): Node.js y MongoDB', 'Lo que estoy aprendiendo ahora.'],
    ['feat(music): BBazz Musick', 'La música también es parte de mí, con identidad neón rojo.']
  ];
  function showCollection() {
    const li = commits.map((c, i) => c.got ? '<li class="got"><b>' + COMMITS[i][0] + '</b><span>' + COMMITS[i][1] + '</span></li>' : '<li><b>???</b><span>Perno escondido: en la isla o en el parkour</span></li>').join('');
    const row = (a, b, ok) => '<li class="' + (ok ? 'got' : '') + '"><b>' + a + '</b><span>' + b + '</span></li>';
    const sec = pets.map(p => row(p.found ? 'Secreto: ' + p.title : 'Secreto sin descubrir', p.found ? 'Te sigue a todas partes.' : (p.id === 'gato' ? 'Duerme lejos, al final de una ruta escondida del parkour.' : 'Espera al final de un salto larguísimo en moto.'), p.found)).join('');
    const suits = CHARS.filter(c => !c.secret || PROG.unl[c.id]).map(c => row('Personaje ' + c.name, PROG.unl[c.id] ? 'Desbloqueado.' : c.how + '.', !!PROG.unl[c.id])).join('');
    const nProj = PROJECTS.filter(k => PROG.visited[k]).length;
    openModal('<span class="tag">Colección</span><h2>Lo que llevas</h2><p>Las pernos guardan commits con datos de mi perfil. Las hojas de cuaderno suman puntos de exploración y en el escenario del Mundo Música puedes jugar a un juego de ritmo.</p><p class="sub">Pernos ' + found + ' / ' + TOTAL + '</p><ul class="clist">' + li + '</ul><p class="sub">Hojas ' + bytes + ' / ' + BYTES_TOTAL + ' · Proyectos ' + nProj + ' / ' + PROJECTS.length + '</p><ul class="clist">' + suits + sec + row('Pista flotante', pk.done ? 'Llegaste arriba.' : 'Sube por las plataformas del borde.', pk.done) + row('Valle BNIS', pk.valley ? 'Lo recorriste.' : 'Cruza el portal al final de la pista.', pk.valley) + (PROG.disc.chispa ? row('Chispa de Claude', 'Va contigo, sin hacer ruido.', true) : '') + '</ul><div class="mrow"><button class="btn pri" type="button" id="mOk" data-focus>Cerrar</button></div>' + (rated ? '' : ratingHTML()), r => { $('#mOk', r).addEventListener('click', closeModal); wireRating(r); });
  }
  const pk = { reached: false, done: false, valley: false };
  function foundPet(p) {
    p.found = true; p.mode = 'follow'; p.mk.g.rotation.set(0, p.yaw, 0); setPetMode(p, player.riding ? 'ride' : 'follow'); burst(V(p.x, p.y + 1, p.z), 30, 6); saveProg(); onPetFound(p);
    const n = foundPets(), both = n === 2;
    const msg = both ? '¡Equipo completo! Shushu y Mostaza ya van contigo. Prometo que se portan bien... casi siempre.' : (p.id === 'gato' ? '¡Shushu despertó de su siesta y se apuntó a la aventura! Dicen que alguien más anda por ahí, esperando su momento.' : '¡Mostaza llegó volando! Ya tienes copiloto. Falta alguien que sigue durmiendo en alguna parte...');
    whenFree(() => openModal('<span class="tag">Easter egg ' + n + ' de 2</span><h2>¡Encontraste a ' + p.title + '!</h2><p>' + msg + '</p><div class="mrow"><button class="btn pri" type="button" id="mOk" data-focus>Seguir jugando</button></div>' + (rated ? '' : ratingHTML()), r => { $('#mOk', r).addEventListener('click', closeModal); wireRating(r); }));
  }

  /* ================= mundos: viaje por portales ================= */
  const WREG = {}; let worldVisFn = null;
  function applyWorld() {
    const v1 = W === W1; w1Objs.forEach(o => { o.visible = v1; }); w2g.visible = W === W2; if (worldVisFn) worldVisFn();
    scene.fog.near = W.fog[0]; scene.fog.far = W.fog[1]; camera.far = v1 ? 500 : 900; camera.updateProjectionMatrix();
  }
  /* id: 'isla' | 'valle' | 'carrera' | ... (también 'w1' / 'w2'); home = portal de "volver a la isla" */
  function warpTo(id, home) {
    if (player.warp > 0 || quickOn) return; const key = id === 'w2' ? 'valle' : id === 'w1' ? 'isla' : id; if (!WREG[key]) return; if (id === 'w1' || id === 'w2') home = true; player.warp = 1; fadeEl.classList.add('on'); walk = null;
    setTimeout(() => {
      const from = W, to = WREG[key]; if (from.onLeave) from.onLeave(to); W = to; applyWorld();
      const a = home ? null : (to.arrive && to.arrive[from.id]), sp = to.spawn, x = a ? a.x : sp[0], z = a ? a.z : sp[2], y = a && a.y !== undefined ? a.y : to.ground(x, z), yaw = a ? a.yaw : (to.yaw === undefined ? Math.PI : to.yaw);
      player.x = x; player.z = z; player.y = y; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.gv = 0; player.safe = a ? { x, z, y, yaw } : null; player.yaw = yaw; bike.speed = 0; player.freeze = false;
      cam.yaw = a || to !== W1 && to !== W2 ? yaw + Math.PI : (to === W2 ? 0 : .45); if (to === W2) { pk.valley = true; if (!PROG.disc.valle) { PROG.disc.valle = true; saveProg(); refreshPlaces(); toast('Nuevo lugar en Lugares: Valle BNIS'); } }
      if (!bikeOK()) { Object.assign(bike, bike.home, { world: W1 }); } else if (player.riding) { bike.yaw = player.yaw; bike.world = to; } else { bike.world = to; bike.x = x + 3; bike.z = z + 1; bike.y = a && a.y !== undefined ? y : to.ground(bike.x, bike.z); bike.yaw = Math.PI * .75; }
      cam.px = player.x; cam.pz = player.z; cam.py = player.y; placeBike(); placePetsNear(); if (to.onEnter) to.onEnter(from);
      setTimeout(() => { fadeEl.classList.remove('on'); player.warp = 0; toast(to === W2 ? 'Valle BNIS, ahora una ciudad. Ojo con los abismos y los gruñones.' : to === W1 ? 'De vuelta en la isla' : (to.msg || ('Llegaste a ' + to.name))); }, 180);
    }, 450);
  }
  function respawn() {
    const s = player.safe || { x: W.spawn[0], z: W.spawn[2], y: W.ground(W.spawn[0], W.spawn[2]), yaw: player.yaw };
    player.x = s.x; player.z = s.z; player.y = s.y + .05; player.vx = player.vz = player.vy = 0; player.air = true; player.on = null; bike.speed = 0; player.yaw = s.yaw; if (player.riding) bike.yaw = s.yaw;
    if (!player.riding && Math.hypot(bike.x - MOS.x, bike.z - MOS.z) < MOS.r + 3) { bike.x = road[1][0] + uX * 3.2; bike.z = road[1][1] + uZ * 3.2; bike.y = TY; bike.yaw = Math.atan2(uX, uZ); placeBike(); }
    cam.yaw = s.yaw + Math.PI; cam.px = s.x; cam.pz = s.z; cam.py = s.y;
    burst(V(s.x, s.y + 1, s.z), 16, 5); toast(W === W1 && Math.abs(s.y - TY) < 1.5 ? 'De vuelta al centro de la pista' : 'Volviste al último punto seguro');
  }
