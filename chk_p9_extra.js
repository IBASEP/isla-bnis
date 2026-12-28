(function(){
  /* ================= progreso: trajes, moto bloqueada, notas, ranking y buzón ================= */
  const PROG = { unl: { depor: true }, visited: {}, petsSaved: {} };
  try { const sv = JSON.parse(localStorage.getItem('isla-prog') || 'null'); if (sv) { Object.assign(PROG.unl, sv.unl || {}); Object.assign(PROG.visited, sv.visited || {}); PROG.petsSaved = sv.pets || {}; } } catch (e) {}
  function saveProg() { try { localStorage.setItem('isla-prog', JSON.stringify({ unl: PROG.unl, visited: PROG.visited, pets: Object.fromEntries(pets.map(p => [p.id, p.found])) })); } catch (e) {} }
  const toastL = (msg, ms) => { toast(msg); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms || 5200); };
  const whenFree = fn => { if (!modalOpen) { fn(); return; } const iv = setInterval(() => { if (!modalOpen) { clearInterval(iv); fn(); } }, 600); };
  const PROJECTS = ['bbazz', 'url', 'edps', 'boveda'];
  let notesGot = 0, notesList = [];

  /* menú de personajes con candados */
  function buildCharMenu() {
    $('#chars').innerHTML = CHARS.map((c, i) => { const ok = !!PROG.unl[c.id]; return '<button type="button" data-i="' + i + '"' + (ok ? '' : ' aria-disabled="true" style="opacity:.62"') + '><i style="background:' + (ok ? c.dot : '#b9bfcc') + '"></i><span>' + c.name + '<small>' + (ok ? c.sub : 'Bloqueado · ' + c.how) + '</small></span>' + (i === 0 ? '<kbd>C</kbd>' : ok ? '' : '<kbd>🔒</kbd>') + '</button>'; }).join('');
  }
  function unlockSuit(id, why) {
    if (PROG.unl[id]) return; PROG.unl[id] = true; saveProg(); buildCharMenu();
    const c = CHARS.find(c => c.id === id); burst(V(player.x, player.y + 1.2, player.z), 40, 7);
    whenFree(() => openModal('<span class="tag">Traje nuevo</span><h2>' + c.name + '</h2><p>' + why + '</p><div class="mrow"><button class="btn pri" id="mWear" type="button" data-focus>Ponérmelo</button><button class="btn" id="mLater" type="button">Después</button></div>', r => { $('#mWear', r).addEventListener('click', () => { closeModal(); setChar(CHARS.indexOf(c)); }); $('#mLater', r).addEventListener('click', closeModal); }));
  }

  /* moto: semitransparente hasta juntar las 7 tuercas */
  const bikeGhostMats = [];
  function setBikeGhost(on) {
    bike.g.traverse(m => { if (!m.isMesh) return; if (on && !m.userData.om) { m.userData.om = m.material; const c = m.material.clone(); c.transparent = true; c.opacity = .3; c.depthWrite = false; m.material = c; m.castShadow = false; } else if (!on && m.userData.om) { m.material = m.userData.om; m.userData.om = null; m.castShadow = true; } });
  }
  const bikeLabel = pill('Bloqueada · junta las 7 tuercas', '#8b7bff'); bikeLabel.position.set(0, 3.1, 0); bike.g.add(bikeLabel);
  const bikeOK = () => !!PROG.unl.bike;
  function lockedBikeMsg() { toastL('Debes recolectar los 7 commits (tuercas) para desbloquear este objeto'); }
  function allNuts() {
    if (PROG.unl.bike) return; PROG.unl.bike = true; PROG.unl.moto = true; saveProg(); setBikeGhost(false); bikeLabel.visible = false; buildCharMenu(); burst(V(bike.x, bike.y + 1, bike.z), 50, 8);
    const c = CHARS.find(c => c.id === 'moto'); whenFree(() => openModal('<span class="tag">Desbloqueado</span><h2>Moto FZ150 y traje Motoquero</h2><p>Juntaste las 7 tuercas. La FZ150 amarilla ya es tuya y ganaste el traje de Motoquero.</p><div class="mrow"><button class="btn pri" id="mWear" type="button" data-focus>Ponérmelo</button><button class="btn" id="mLater" type="button">Después</button></div>', r => { $('#mWear', r).addEventListener('click', () => { closeModal(); setChar(CHARS.indexOf(c)); }); $('#mLater', r).addEventListener('click', closeModal); }));
  }
  /* tuercas en vez de gemas */
  { const sh = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6, x = Math.cos(a) * .5, y = Math.sin(a) * .5; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath(); const hole = new T.Path(); hole.absarc(0, 0, .22, 0, TAU, true); sh.holes.push(hole);
    const ng = new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 }); ng.translate(0, 0, -.15); ng.rotateX(1.05);
    const nm = new T.MeshToonMaterial({ color: '#c3cbd8', gradientMap: grad, emissive: '#2a3550' });
    commits.forEach(c => { c.m.geometry = ng; c.m.material = nm; c.m.scale.setScalar(1.15); }); }

  /* progreso de proyectos y obra */
  function markVisited(id) { if (!PROJECTS.includes(id) || PROG.visited[id]) return; PROG.visited[id] = true; saveProg(); const n = PROJECTS.filter(k => PROG.visited[k]).length; if (n >= PROJECTS.length) unlockSuit('ingeniero', 'Recorriste los 4 proyectos de la isla. Ganaste el traje de Ingeniero: camisa rosa, pantalón negro y cinturón con hebilla.'); else toast('Proyecto visitado · ' + n + ' de ' + PROJECTS.length); }
  function onSiteDone() { unlockSuit('obra', 'Completaste la obra: la grúa apiló todos los bloques y se pagó la factura. Ganaste el traje de Constructor.'); }

  /* ---------- notas musicales ---------- */
  const noteTex = ['♪', '♫', '♬'].map((g, i) => ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '700 104px Fredoka, Figtree, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#14213d'; x.strokeText(g, w / 2, h / 2 + 6); x.fillStyle = ['#ff3b57', '#8b7bff', '#1fe0ff'][i]; x.fillText(g, w / 2, h / 2 + 6); }));
  function addNote(w, x, y, z) { const s = new T.Sprite(new T.SpriteMaterial({ map: noteTex[notesList.length % 3], transparent: true, depthWrite: false, fog: false })); s.scale.set(1.5, 1.5, 1); s.position.set(x, y, z); s.renderOrder = 12; scene.add(s); notesList.push({ w, x, y, z, s, got: false, ph: notesList.length * 1.7 }); }
  { const ground = []; for (let a = .35, tr = 0; ground.length < 4 && tr < 900; a += 2.399, tr++) { const r = 8 + (tr * 5.3) % 17, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!freeSpot(x, z, 6) || circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.6) || ground.some(q => Math.hypot(q[0] - x, q[1] - z) < 9)) continue; ground.push([x, z]); }
    ground.forEach(q => addNote(W1, q[0], 1.5, q[1]));
    [1, 5, 8, 13, 16, 23].forEach(i => { const p = PK.pads[i]; addNote(W1, p.x, p.top + 1.7, p.z); });
    const rd2 = road2.length; [14, 44, 74, 104, 134, 164, 194, 224, 254, 284].forEach((i, k) => { const a = road2[i], b = road2[Math.min(i + 1, rd2 - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, sd = k % 2 ? 1 : -1, x = a[0] - dz / l * 7 * sd, z = a[1] + dx / l * 7 * sd; addNote(W2, x, W2.ground(x, z) + 1.7, z); }); }
  const NOTES_TOTAL = notesList.length;
  function setNotes() { $('#notesN').textContent = notesGot + ' / ' + NOTES_TOTAL; }
  setNotes();
  function updNotes(t) {
    notesList.forEach(n => { n.s.visible = !n.got && n.w === W; if (!n.s.visible) return; const yy = n.y + Math.sin(t * 2.2 + n.ph) * .22; n.s.position.y = yy; const k = 1.5 + Math.sin(t * 3 + n.ph) * .12; n.s.scale.set(k, k, 1);
      if ((player.x - n.x) ** 2 + (player.z - n.z) ** 2 < (player.riding ? 2.4 : 1.5) ** 2 && Math.abs(player.y + 1 - yy) < 2.4) { n.got = true; notesGot++; setNotes(); burst(V(n.x, yy, n.z), 14, 4); if (notesGot >= NOTES_TOTAL) { toast('¡Juntaste todas las notas!'); unlockSuit('musico', 'Juntaste todas las notas musicales de la isla y del valle. Ganaste el traje de Músico: polera a rayas, gorra al revés, audífonos y cadena.'); } else toast('Nota ' + notesGot + ' de ' + NOTES_TOTAL); } });
  }

  /* ---------- servidor (ranking, buzón): se conecta con window.ISLA_API ---------- */
  const API = {
    base: String(window.ISLA_API || '').replace(/\/$/, ''),
    async call(path, body) { if (!API.base) throw new Error('sin-servidor'); const r = await fetch(API.base + path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined }); if (!r.ok) throw new Error('http-' + r.status); return r.json(); }
  };
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let rankItems = [], rankLoaded = 0;
  async function loadRank() { rankLoaded = Date.now(); try { const r = await API.call('/ranking.php'); rankItems = (r.items || []).slice(0, 20); } catch (e) { rankItems = lsGet('isla-rank-local', []).slice(0, 20); } drawBoard(); return rankItems; }
  const fmtDate = ts => { try { return new Date(ts).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }).replace('.', ''); } catch (e) { return ''; } };
  /* tablero físico */
  const SPOTS = [];
  function pickSpot(a0) { for (let a = a0, tr = 0; tr < 120; a += .22, tr++) { for (const r of [18, 16, 20, 14, 22]) { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (freeSpot(x, z, 7) && !circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 3.2) && !SPOTS.some(s => Math.hypot(s.x - x, s.z - z) < 9)) return [x, z]; } } return [Math.cos(a0) * 15, Math.sin(a0) * 15]; }
  const board = (() => {
    const [bx, bz] = pickSpot(.5), g = new T.Group(); g.position.set(bx, 0, bz); g.rotation.y = Math.atan2(-bx, -bz); scene.add(g);
    const cvB = document.createElement('canvas'); cvB.width = 1024; cvB.height = 1100; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => { cyl(.22, .26, 6.2, '#35435f', g, s * 4.9, 3.1, -.1, 10); });
    box(10.6, 9.6, .5, '#14213d', g, 0, 7.4, 0); box(10.0, 9.0, .1, '#ffc21a', g, 0, 7.4, .3);
    const pn = new T.Mesh(new T.PlaneGeometry(9.4, 8.4), new T.MeshBasicMaterial({ map: tex })); pn.position.set(0, 7.4, .37); g.add(pn);
    const lb = pill('Ranking de recolectores', '#ffc21a'); lb.position.set(0, 13.2, 0); lb.scale.set(6.2, 1.75, 1); g.add(lb);
    circles.push({ x: bx, z: bz, r: 1.2 }); SPOTS.push({ id: '__rank', x: bx, z: bz, r: 7.5, label: 'Ver ranking' });
    return { g, cv: cvB, tex, x: bx, z: bz };
  })();
  function drawBoard() {
    const c = board.cv, x = c.getContext('2d'), w = c.width, h = c.height; x.fillStyle = '#16204a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffc21a'; x.fillRect(0, 0, w, 150); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 74px Fredoka, Figtree, sans-serif'; x.fillText('RECOLECTORES', w / 2, 66); x.font = '600 32px Figtree, sans-serif'; x.fillText('las 100 hojas · del más reciente al más antiguo', w / 2, 118);
    for (let i = 0; i < 20; i++) { const y = 160 + i * 46; x.fillStyle = i % 2 ? '#1d2a5e' : '#233372'; x.fillRect(30, y, w - 60, 42); const it = rankItems[i]; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 30px Fredoka, Figtree, sans-serif'; x.fillStyle = it ? '#ffd23f' : '#5a679c'; x.fillText(String(i + 1).padStart(2, '0'), 52, y + 22); x.font = '600 30px Figtree, sans-serif'; x.fillStyle = it ? '#ffffff' : '#5a679c'; x.fillText(it ? String(it.name).slice(0, 24) : '· · ·', 128, y + 22); if (it) { x.textAlign = 'right'; x.fillStyle = '#9fb0ff'; x.fillText(fmtDate(it.t), w - 52, y + 22); } }
    if (!rankItems.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '600 34px Figtree, sans-serif'; x.fillText('Sé el primero: junta las 100 hojas', w / 2, 1062); }
    board.tex.needsUpdate = true;
  }
  drawBoard(); loadRank();
  function showRanking() {
    loadRank().then(() => { const rows = rankItems.length ? rankItems.map((it, i) => '<li class="got"><b>' + (i + 1) + '. ' + esc(it.name) + '</b><span>' + fmtDate(it.t) + '</span></li>').join('') : '<li><b>Aún no hay nadie</b><span>Junta las 100 hojas de cuaderno de la isla y el valle para aparecer aquí.</span></li>'; if (modalOpen) closeModal(); openModal('<span class="tag">Ranking</span><h2>Recolectores</h2><p>Quienes juntaron las 100 hojas, del más reciente al más antiguo. Bastián revisa cada nombre antes de publicarlo.</p><ul class="clist">' + rows + '</ul>' + (API.base ? '' : '<p class="sub">Vista de demostración: el tablero se conecta al servidor al publicarlo en isbastian.com.</p>') + '<div class="mrow"><button class="btn pri" type="button" id="mOk" data-focus>Cerrar</button></div>', r => $('#mOk', r).addEventListener('click', closeModal)); });
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* hojas de cuaderno completas */
  function showRankForm() {
    if (lsGet('isla-rank-sent', false)) { toast('Ya estás en la lista de recolectores'); return; }
    openModal('<span class="tag">100 de 100</span><h2>¡Juntaste todas las hojas!</h2><p>Escribe tu nombre para aparecer en el ranking de recolectores de la isla. Bastián lo revisa antes de publicarlo.</p><label class="sr" for="rkName">Tu nombre</label><input id="rkName" class="inp" maxlength="24" placeholder="Tu nombre o apodo" autocomplete="off" data-focus><label class="sr" for="rkMsg">Mensaje opcional</label><textarea id="rkMsg" class="inp" rows="2" maxlength="140" placeholder="Un saludo opcional para Bastián"></textarea><div class="mrow"><button class="btn pri" type="button" id="rkSend">Anotarme</button><button class="btn" type="button" id="rkNo">Ahora no</button></div><p class="sub" id="rkOut" aria-live="polite"></p>', r => {
      $('#rkNo', r).addEventListener('click', closeModal);
      $('#rkSend', r).addEventListener('click', async e => { const name = $('#rkName', r).value.trim(); if (name.length < 2) { $('#rkOut', r).textContent = 'Escribe al menos 2 letras.'; return; } e.currentTarget.disabled = true; const rec = { name: name.slice(0, 24), msg: $('#rkMsg', r).value.trim().slice(0, 140), t: Date.now() };
        let ok = false; try { await API.call('/ranking.php', rec); ok = true; } catch (er) {}
        lsSet('isla-rank-sent', true); if (!ok) { const l = lsGet('isla-rank-local', []); l.unshift({ name: rec.name, t: rec.t }); lsSet('isla-rank-local', l.slice(0, 20)); }
        $('#rkOut', r).textContent = ok ? '¡Listo! Tu nombre aparecerá en el tablero cuando Bastián lo apruebe.' : 'Guardado en este navegador (demostración). Con el servidor conectado quedará pendiente de aprobación.'; toast('Gracias por jugar'); setTimeout(() => { loadRank(); }, 600); });
    });
  }
  function onPagesDone() { whenFree(showRankForm); }
  /* buzón */
  const mailbox = (() => {
    const [mx, mz] = pickSpot(2.3), g = new T.Group(); g.position.set(mx, 0, mz); g.rotation.y = Math.atan2(-mx, -mz); scene.add(g);
    cyl(.14, .18, 1.5, '#35435f', g, 0, .75, 0, 8); const bd = box(1.2, 1.0, .8, '#e63946', g, 0, 1.9, 0); const rf = cyl(.4, .4, 1.2, '#e63946', g, 0, 2.4, 0, 14); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 1, 1);
    box(.8, .1, .05, '#14213d', g, 0, 2.05, .42); const fl = box(.12, .5, .05, '#ffd23f', g, .66, 2.1, 0); fl.rotation.z = -.4; plane(.9, .3, signTex(256, 80, 'rgba(0,0,0,0)', '#ffffff', 'CORREO', null, null), g, 0, 1.6, .405);
    const lb = pill('Buzón para Bastián', '#ffd166'); lb.position.set(0, 4.2, 0); g.add(lb); circles.push({ x: mx, z: mz, r: .8 }); SPOTS.push({ id: '__mail', x: mx, z: mz, r: 3.6, label: 'Dejar un mensaje' });
    return { g, x: mx, z: mz };
  })();
  function showMailbox() {
    openModal('<span class="tag">Buzón</span><h2>Déjame un mensaje</h2><p>Puede ser un saludo, una idea o una oportunidad. Lo leo después.</p><label class="sr" for="mbName">Tu nombre</label><input id="mbName" class="inp" maxlength="40" placeholder="Tu nombre (opcional)" autocomplete="off"><label class="sr" for="mbMail">Contacto</label><input id="mbMail" class="inp" maxlength="80" placeholder="Correo o red para responderte (opcional)" autocomplete="off"><label class="sr" for="mbMsg">Mensaje</label><textarea id="mbMsg" class="inp" rows="4" maxlength="600" placeholder="Escribe tu mensaje" data-focus></textarea><div class="mrow"><button class="btn pri" type="button" id="mbSend">Enviar al buzón</button><button class="btn" type="button" id="mbNo">Cancelar</button></div><p class="sub" id="mbOut" aria-live="polite"></p>', r => {
      $('#mbNo', r).addEventListener('click', closeModal);
      $('#mbSend', r).addEventListener('click', async e => { const msg = $('#mbMsg', r).value.trim(); if (msg.length < 3) { $('#mbOut', r).textContent = 'Escribe un mensaje.'; return; } e.currentTarget.disabled = true; const rec = { name: $('#mbName', r).value.trim().slice(0, 40), contact: $('#mbMail', r).value.trim().slice(0, 80), msg: msg.slice(0, 600), t: Date.now() };
        let ok = false; try { await API.call('/mensaje.php', rec); ok = true; } catch (er) {}
        if (!ok) { const l = lsGet('isla-mail-local', []); l.push(rec); lsSet('isla-mail-local', l.slice(-20)); }
        $('#mbOut', r).textContent = ok ? '¡Mensaje enviado al buzón! Gracias.' : 'Guardado en este navegador (demostración). Con el servidor conectado llegará al buzón de Bastián.'; toast('Mensaje en el buzón'); });
    });
  }
  /* ---------- Lugares con teletransporte ---------- */
  function tpPlace(id) {
    if (player.warp > 0 || quickOn) return;
    if (id === 'valle') { if (W !== W2) warpTo('w2'); return; }
    player.warp = 1; fadeEl.classList.add('on'); walk = null; if (typeof closePanel === 'function') closePanel();
    setTimeout(() => {
      if (W !== W1) { W = W1; applyWorld(); }
      let x = 0, z = 5.5, y = 0, yaw = Math.PI, zid = null;
      if (id === 'plaza') { x = 0; z = 5.5; yaw = Math.PI; }
      else if (id === 'pista') { x = S0.x + uX * 5; z = S0.z + uZ * 5; y = TY; yaw = Math.atan2(uX, uZ); }
      else if (id === 'parkour') { const p0 = PK.pads[0]; x = Math.cos(p0.th) * 25.4; z = Math.sin(p0.th) * 25.4; yaw = Math.atan2(p0.x - x, p0.z - z); }
      else if (id === '__rank' || id === '__mail') { const o = id === '__rank' ? board : mailbox, k = 5; x = o.x * (1 - k / Math.hypot(o.x, o.z)); z = o.z * (1 - k / Math.hypot(o.x, o.z)); yaw = Math.atan2(o.x - x, o.z - z); zid = id; }
      else { const zo = zones[id]; x = zo.ax; z = zo.az; yaw = Math.atan2(zo.x - zo.ax, zo.z - zo.az); zid = id; }
      player.x = x; player.z = z; player.y = y; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.gv = 0; player.yaw = yaw; player.safe = { x, z, y, yaw };
      if (player.riding) { bike.x = x; bike.z = z; bike.y = y; bike.yaw = yaw; bike.speed = 0; }
      else if (bikeOK() && id !== 'pista') { const sx = Math.cos(yaw) * 2.4, sz = -Math.sin(yaw) * 2.4; bike.world = W1; bike.x = x + sx; bike.z = z + sz; bike.y = y; bike.yaw = yaw + .6; }
      cam.yaw = yaw + Math.PI; cam.px = x; cam.pz = z; cam.py = y; placeBike(); placePetsNear();
      setTimeout(() => { fadeEl.classList.remove('on'); player.warp = 0; if (zid && zid.startsWith('__')) { zid === '__rank' ? showRanking() : showMailbox(); } else if (zid) interact(zid); }, 220);
    }, 420);
  }
  /* mascotas guardadas */
  pets.forEach(p => { if (PROG.petsSaved[p.id] && !p.found) { p.found = true; p.mode = 'follow'; setPetMode(p, 'follow'); } });
  buildCharMenu();
  /* actualización por cuadro */
  function updateExtras(dt, t) { updNotes(t); const g = !bikeOK(); if (g !== bikeLabel.visible) { bikeLabel.visible = g; } bikeLabel.visible = g && W === W1 && Math.hypot(player.x - bike.x, player.z - bike.z) < 60; }
  if (!bikeOK()) setBikeGhost(true); else bikeLabel.visible = false;
})
