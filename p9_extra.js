  /* ================= progreso: trajes, moto bloqueada, notas, ranking y buzón ================= */
  const PROG = { unl: { depor: true }, visited: {}, went: {}, disc: {}, petsSaved: {} };
  try { const sv = JSON.parse(localStorage.getItem('isla-prog') || 'null'); if (sv) { Object.assign(PROG.unl, sv.unl || {}); Object.assign(PROG.visited, sv.visited || {}); Object.assign(PROG.went, sv.went || {}); Object.assign(PROG.disc, sv.disc || {}); PROG.petsSaved = sv.pets || {}; } } catch (e) {}
  function saveProg() { try { localStorage.setItem('isla-prog', JSON.stringify({ unl: PROG.unl, visited: PROG.visited, went: PROG.went, disc: PROG.disc, pets: Object.fromEntries(pets.map(p => [p.id, p.found])) })); } catch (e) {} }
  const toastL = (msg, ms) => { toast(msg); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms || 5200); };
  const WFQ = []; let wfIv = null; /* cola: los mensajes esperan a que se cierre el anterior, de a uno */
  const whenFree = fn => { if (!modalOpen && !WFQ.length) { fn(); return; } WFQ.push(fn); if (wfIv) return; wfIv = setInterval(() => { if (modalOpen) return; const f = WFQ.shift(); if (f) { try { f(); } catch (e) { console.error(e); } } if (!WFQ.length) { clearInterval(wfIv); wfIv = null; } }, 450); };
  const PROJECTS = ['bbazz', 'url', 'edps', 'boveda'];
  const domeLocked = () => !PROJECTS.every(k => PROG.visited[k]);
  let notesGot = 0, notesList = [];

  /* menú de personajes con candados */
  /* mensajes al ganar un traje o una moto */
  const SUIT_MSG = {
    moto: 'Una pista a más de treinta metros de altura: la gravedad quedó en "visto" y tú en la meta. Ahora eres de los que dicen "salgo en cinco minutos" y llegan en cuarenta, pero con estilo.',
    ingeniero: 'Saliste de la isla, abriste proyectos de verdad y volviste con cara de "esto se puede automatizar". Ya puedes responder "depende" sin que nadie te mire raro.',
    musico: 'Cuatro teclas, cero ensayos y cien puntos: el público (tus mascotas) está de pie. Si la crítica pregunta quién es el artista, ya sabes qué responder.',
    motero: 'Tres mil quinientos puntos en piruetas y ni un solo rasguño (los codos no cuentan). Ya se sabe quién manda en el Motódromo: tú, tu moto y tu pésima idea de intentar un giro más.',
    cortador: 'Acortaste ciento dos caracteres a veinte sin derramar una lágrima. Desde hoy ningún enlace largo está a salvo, y tu familia tampoco cuando mandes links.',
    obra: 'Apilaste ductos como si la gravedad fuera una sugerencia. Ahora la grúa te ve… y el jefe de obra también.',
    admin: 'La serenidad de quien ya mandó la orden de compra. Aquí sí aparece la factura, el despacho llega a tiempo y nadie pregunta quién pidió "los pernos esos".',
    cerrajero: 'Abriste la bóveda sin forzar nada, solo con memoria y nervios de acero. Y la certeza de que la mejor clave sigue siendo la que no tienes que recordar.'
  };
  const SKIN_T = { fz: 'Yamaha FZ 150cc', ninja: 'Kawasaki Ninja 650cc', bobber: 'Custom Bob Bobber 800cc' };
  const SKIN_MSG = {
    fz: 'Juntaste los 7 pernos: así se aprieta un proyecto. Ligera, ágil y fiel como el compañero de oficina que siempre llega; ahora sí puedes subir a la pista del cielo sin pedir permiso.',
    ninja: 'Recorriste todos los mapas temáticos y, por fin, el viaje tuvo carenado. Verde, rápida y con un motor que sube de vueltas más rápido que tus excusas: de "andar" pasas a "volar bajo".',
    bobber: 'Juntaste todas las hojas de cuaderno: la constancia pesa ochocientos centímetros cúbicos. Papa-papa grave, cromo y llanta gorda; no corre más que las otras, pero llega con mejor pinta.'
  };
  function buildCharMenu() {
    $('#chars').innerHTML = CHARS.map((c, i) => { const ok = !!PROG.unl[c.id]; return c.secret && !ok ? '' : '<button type="button" data-i="' + i + '"' + (ok ? '' : ' aria-disabled="true" style="opacity:.62"') + '><i style="background:' + (ok ? c.dot : '#b9bfcc') + '"></i><span>' + c.name + '<small>' + (ok ? c.sub : 'Bloqueado · ' + c.how) + '</small></span>' + (i === 0 ? '<kbd>C</kbd>' : ok ? '' : '<kbd>🔒</kbd>') + '</button>'; }).join('');
  }
  function unlockSuit(id, why) {
    if (PROG.unl[id]) return; PROG.unl[id] = true; saveProg(); buildCharMenu();
    const c = CHARS.find(c => c.id === id); burst(V(player.x, player.y + 1.2, player.z), 40, 7);
    try { suitFanfare(); } catch (e) {} toastL('★ ¡Personaje nuevo desbloqueado: ' + c.name + '!', 6000);
    setTimeout(() => whenFree(() => openModal('<span class="tag">Personaje nuevo</span><h2>' + c.name + '</h2><p>' + ((typeof SUIT_MSG !== 'undefined' && SUIT_MSG[id]) || why) + '</p><div class="mrow"><button class="btn pri" id="mWear" type="button">Ponérmelo</button><button class="btn" id="mLater" type="button">Después</button></div>', r => { const t0 = performance.now(), ok = () => performance.now() - t0 > 700; $('#mWear', r).addEventListener('click', () => { if (!ok()) return; closeModal(); setChar(CHARS.indexOf(c)); }); $('#mLater', r).addEventListener('click', () => { if (!ok()) return; closeModal(); }); })), 900);
  }

  /* moto: semitransparente hasta juntar los 7 pernos */
  const bikeGhostMats = [];
  function setBikeGhost(on) {
    const ms = []; bike.g.traverse(m => { if (m.isMesh && !m.userData.dp) ms.push(m); });
    ms.forEach(m => { if (on && !m.userData.om) { m.userData.om = m.material; const c = m.material.clone(); c.transparent = true; c.opacity = .42; c.depthWrite = false; m.material = c; m.castShadow = false; m.renderOrder = 2;
        const dp = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ colorWrite: false })); dp.userData.dp = 1; dp.renderOrder = 1; m.add(dp); m.userData.dpm = dp; }
      else if (!on && m.userData.om) { m.material = m.userData.om; m.userData.om = null; m.castShadow = true; m.renderOrder = 0; if (m.userData.dpm) { m.remove(m.userData.dpm); m.userData.dpm = null; } } });
  }
  const bikeLabel = pill('Bloqueada · junta los 7 pernos', '#8b7bff'); bikeLabel.position.set(0, 3.1, 0); bike.g.add(bikeLabel);
  const bikeOK = () => !!PROG.unl.bike;
  function lockedBikeMsg() { toastL('Debes recolectar los 7 commits (pernos) para desbloquear este objeto'); }
  function allNuts() {
    if (PROG.unl.bike) return; PROG.unl.bike = true; saveProg(); setBikeGhost(false); bikeLabel.visible = false; buildCharMenu(); burst(V(bike.x, bike.y + 1, bike.z), 50, 8);
    try { suitFanfare(); } catch (e) {}
    whenFree(() => openModal('<span class="tag">Moto nueva</span><h2>Yamaha FZ 150cc</h2><p>' + SKIN_MSG.fz + '</p><div class="mrow"><button class="btn pri" id="mWear" type="button" data-focus>¡A rodar!</button></div>', r => { $('#mWear', r).addEventListener('click', closeModal); }));
  }
  /* pernos (tornillos hexagonales, gris oscuro) */
  function mergeGeos(list) { const pos = [], nor = []; list.forEach(g0 => { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }); const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return o; }
  const boltGeo = (() => { const parts = []; const head = new T.CylinderGeometry(.34, .34, .24, 6); head.translate(0, .56, 0); parts.push(head);
    const washer = new T.CylinderGeometry(.4, .4, .06, 14); washer.translate(0, .4, 0); parts.push(washer);
    const shank = new T.CylinderGeometry(.15, .15, .86, 10); shank.translate(0, -.03, 0); parts.push(shank);
    for (let k = 0; k < 5; k++) { const r = new T.CylinderGeometry(.19, .19, .06, 10); r.translate(0, -.34 + k * .14, 0); parts.push(r); }
    const g = mergeGeos(parts); g.rotateZ(.55); g.rotateX(.35); return g; })();
  { const nm = new T.MeshToonMaterial({ color: '#6c727e', gradientMap: grad, emissive: '#15171d' });
    commits.forEach(c => { c.m.geometry = boltGeo; c.m.material = nm; c.m.scale.setScalar(1.25); c.y = 0; }); }
  /* progreso de proyectos y obra */
  function markVisited(id) { if (!PROJECTS.includes(id) || PROG.visited[id]) return; PROG.visited[id] = true; saveProg(); refreshLock(); const n = PROJECTS.filter(k => PROG.visited[k]).length; setProjN(); if (n >= PROJECTS.length) unlockMsgPending = true; else toast('Proyecto visto · ' + n + ' de ' + PROJECTS.length); }
  function onSiteDone() { unlockSuit('admin', 'Completaste la obra: la grúa apiló todos los bloques y se pagó la factura. Ganaste el personaje Administrativo.'); }

  /* ---------- notas musicales ---------- */
  const musicNoteTex = [['#ff3b57', 0], ['#8b7bff', 1], ['#19c9ee', 2]].map(([col, k]) => ctex(160, 160, (x, w, h) => { x.clearRect(0, 0, w, h);
    const gr = x.createRadialGradient(80, 80, 6, 80, 80, 78); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(255,240,170,.55)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#14213d'; x.lineWidth = 6; x.fillStyle = col;
    const head = (cx, cy) => { x.beginPath(); x.ellipse(cx, cy, 17, 13, -.4, 0, TAU); x.fill(); x.stroke(); };
    if (k === 1) { head(52, 112); head(104, 100); x.beginPath(); x.moveTo(66, 108); x.lineTo(66, 40); x.lineTo(118, 28); x.lineTo(118, 96); x.stroke(); x.beginPath(); x.moveTo(66, 40); x.lineTo(118, 28); x.lineTo(118, 50); x.lineTo(66, 62); x.closePath(); x.fill(); x.stroke(); }
    else { head(58, 116); x.beginPath(); x.moveTo(72, 112); x.lineTo(72, 34); x.stroke(); x.beginPath(); x.moveTo(72, 34); x.quadraticCurveTo(116, 42, 108, 80); x.quadraticCurveTo(100, 60, 72, 56); x.closePath(); x.fill(); x.stroke(); if (k === 2) { x.beginPath(); x.moveTo(72, 60); x.quadraticCurveTo(110, 68, 104, 100); x.quadraticCurveTo(96, 84, 72, 80); x.closePath(); x.fill(); x.stroke(); } }
    x.fillStyle = 'rgba(255,255,255,.65)'; x.beginPath(); x.ellipse(k === 1 ? 48 : 54, k === 1 ? 108 : 112, 5, 3, -.4, 0, TAU); x.fill(); }));
  function addNote(w, x, y, z) { const s = new T.Sprite(new T.SpriteMaterial({ map: musicNoteTex[notesList.length % 3], transparent: true, depthWrite: false, fog: false })); s.scale.set(2.1, 2.1, 1); s.position.set(x, y, z); s.renderOrder = 12; scene.add(s); notesList.push({ w, x, y, z, s, got: false, ph: notesList.length * 1.7 }); }
  /* las notas coleccionables ya no existen: el personaje Músico se gana en el minijuego del escenario */
  const NOTES_TOTAL = notesList.length;
  function setNotes() { const e = $('#notesN'); if (e) e.textContent = notesGot + ' / ' + NOTES_TOTAL; }
  setNotes();
  function updNotes(t) {
    notesList.forEach(n => { n.s.visible = !n.got && n.w === W; if (!n.s.visible) return; const yy = n.y + Math.sin(t * 2.2 + n.ph) * .22; n.s.position.y = yy; const k = 2.1 + Math.sin(t * 3 + n.ph) * .16; n.s.scale.set(k, k, 1);
      if ((player.x - n.x) ** 2 + (player.z - n.z) ** 2 < (player.riding ? 2.4 : 1.5) ** 2 && Math.abs(player.y + 1 - yy) < 2.4) { n.got = true; notesGot++; setNotes(); burst(V(n.x, yy, n.z), 14, 4); if (notesGot >= NOTES_TOTAL) { toast('¡Juntaste todas las notas!'); unlockSuit('musico', 'Juntaste todas las notas musicales de la isla y del valle. Ganaste el personaje Músico.'); } else toast('Nota ' + notesGot + ' de ' + NOTES_TOTAL); } });
  }

  /* ---------- servidor (ranking, buzón): se conecta con window.ISLA_API ---------- */
  /* explica por qué falló un envío al servidor (para no decir "demostración" cuando sí hay servidor) */
  const apiWhy = er => { if (!er || !er.status) return ''; const b = er.body && er.body.error; if (er.status === 429) return 'Enviaste muchos mensajes seguidos. Intenta de nuevo en un rato.'; if (b === 'tiempo') return 'El servidor no aceptó ese tiempo (fuera del rango permitido).'; if (b === 'nombre') return 'Escribe un nombre de al menos 2 letras.'; if (er.status >= 500) return 'El servidor tuvo un problema al guardar (' + apiDiag(er) + ').'; if (er.status === 404) return 'No encuentro ' + (er.path ? 'api' + er.path : 'el servidor') + ' en la web (falta subir ese archivo).'; return 'El servidor rechazó el envío (' + er.status + ').'; };
  const API = {
    base: String(window.ISLA_API || '').replace(/\/$/, ''),
    good: {}, last: null,
    /* otras carpetas donde puede estar la API (por si /api apunta a una copia vieja o incompleta) */
    alts() { const o = []; try { const d = location.pathname.replace(/[^/]*$/, '').replace(/\/$/, ''); [d + '/api', '/projects/portafolio/api'].forEach(u => { if (u !== API.base && o.indexOf(u) < 0) o.push(u); }); } catch (e) {} return o; },
    async call(path, body) {
      if (!API.base) throw new Error('sin-servidor');
      const key = String(path).split('?')[0], list = [API.base].concat(API.alts()); if (API.good[key]) { const i = list.indexOf(API.good[key]); if (i > 0) { list.splice(i, 1); list.unshift(API.good[key]); } }
      let lastEr = null;
      for (let i = 0; i < list.length; i++) {
        const b = list[i], more = i < list.length - 1;
        try {
          const r = await fetch(b + path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
          if (!r.ok) { const er = new Error('http-' + r.status); er.status = r.status; er.path = key; er.base = b; try { er.body = await r.json(); } catch (e2) {} lastEr = er; if (more && (r.status === 404 || r.status === 405 || r.status >= 500)) continue; API.last = er; throw er; }
          let j; try { j = await r.json(); } catch (e3) { const er = new Error('no-json'); er.status = 502; er.path = key; er.base = b; lastEr = er; if (more) continue; API.last = er; throw er; }
          API.good[key] = b; API.last = null; return j;
        } catch (e) { if (e && e.status) { if (!more || e.status < 500 && e.status !== 404 && e.status !== 405) { API.last = e; throw e; } lastEr = e; } else { lastEr = e; if (!more) { API.last = e; throw e; } } }
      }
      API.last = lastEr; throw lastEr;
    }
  };
  /* texto corto con el motivo del último fallo del servidor (para mostrarlo al jugador) */
  const apiDiag = er => { er = er || API.last; if (!er) return ''; if (er.message === 'sin-servidor') return 'esta versión no está conectada al servidor'; if (!er.status) return 'sin conexión con el servidor'; return 'el servidor respondió ' + er.status + ' en ' + (er.path || '?').replace(/^\//, 'api/'); };
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let rankItems = [], rankLoaded = 0;
  async function loadRank() { rankLoaded = Date.now(); try { const r = await API.call('/ranking.php'); rankItems = (r.items || []).filter(i => i.ms > 0).sort((a, b) => a.ms - b.ms).slice(0, 10); } catch (e) { rankItems = lsGet('isla-rank-local', []).filter(i => i.ms > 0).sort((a, b) => a.ms - b.ms).slice(0, 10); } drawBoard(); return rankItems; }
  function fmtLT(ms) { const s = ms / 1000; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); }
  const fmtD = ts => { try { return ts ? new Date(ts).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/\./g, '') : ''; } catch (e) { return ''; } };
  const fmtDate = ts => { try { return new Date(ts).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }).replace('.', ''); } catch (e) { return ''; } };
  /* tablero físico */
  const SPOTS = [];
  function pickSpot(a0, radii) { for (let a = a0, tr = 0; tr < 160; a += .2, tr++) { for (const r of radii) { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (freeSpot(x, z, 7) && !circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 3.6) && !SPOTS.some(s => Math.hypot(s.x - x, s.z - z) < 11) && Math.hypot(x - pkSign.x, z - pkSign.z) > 9) return [x, z]; } } return [Math.cos(a0) * radii[0], Math.sin(a0) * radii[0]]; }
  const board = (() => {
    const [bx, bz] = pickSpot(PK.th0 + Math.PI * .72, [32, 31, 30, 33]), g = new T.Group(); g.position.set(bx, 0, bz); g.rotation.y = Math.atan2(-bx, -bz); scene.add(g);
    const cvB = document.createElement('canvas'); cvB.width = 760; cvB.height = 1040; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => { cyl(.2, .24, 6.0, '#35435f', g, s * 3.55, 3.0, -.1, 10); });
    box(7.4, 9.0, .45, '#14213d', g, 0, 7.0, 0); box(6.9, 8.5, .1, '#ffc21a', g, 0, 7.0, .27);
    const pn = new T.Mesh(new T.PlaneGeometry(6.4, 8.76), new T.MeshBasicMaterial({ map: tex })); pn.position.set(0, 7.0, .34); g.add(pn);
    const lb = pill('Ranking de recolectores', '#ffc21a'); lb.position.set(0, 12.4, 0); lb.scale.set(5.6, 1.6, 1); g.add(lb);
    circles.push({ x: bx, z: bz, r: 1.1 }); SPOTS.push({ id: '__rank', x: bx, z: bz, r: 7.5, label: 'Ver ranking' });
    return { g, cv: cvB, tex, x: bx, z: bz };
  })();
  function drawBoard() {
    const c = board.cv, x = c.getContext('2d'), w = c.width; x.fillStyle = '#16204a'; x.fillRect(0, 0, w, c.height);
    x.fillStyle = '#ffc21a'; x.fillRect(0, 0, w, 130); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 64px Fredoka, Figtree, sans-serif'; x.fillText('RECOLECTORES', w / 2, 56); x.font = '600 26px Figtree, sans-serif'; x.fillText('los 10 mejores tiempos juntando las ' + BYTES_TOTAL + ' hojas', w / 2, 102);
    for (let i = 0; i < 10; i++) { const y = 140 + i * 86; x.fillStyle = i % 2 ? '#1d2a5e' : '#233372'; x.fillRect(22, y, w - 44, 78); const it = rankItems[i]; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 40px Fredoka, Figtree, sans-serif'; x.fillStyle = it ? '#ffd23f' : '#5a679c'; x.fillText(String(i + 1).padStart(2, '0'), 40, y + 40); x.font = '600 38px Figtree, sans-serif'; x.fillStyle = it ? '#ffffff' : '#5a679c'; x.fillText(it ? String(it.name).slice(0, 20) : '· · ·', 100, y + (it && it.t ? 30 : 40)); if (it && it.t) { x.font = '500 22px Figtree, sans-serif'; x.fillStyle = '#9fb0e8'; x.fillText(fmtD(it.t), 102, y + 62); x.font = '600 38px Figtree, sans-serif'; } if (it) { x.textAlign = 'right'; x.fillStyle = '#7ff0b8'; x.fillText(fmtLT(it.ms), w - 40, y + 40); } }
    if (!rankItems.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '600 28px Figtree, sans-serif'; x.fillText('Sé el primero: junta las ' + BYTES_TOTAL + ' hojas lo más rápido que puedas', w / 2, 1012); }
    board.tex.needsUpdate = true;
  }
  drawBoard(); loadRank();
  function showRanking() {
    loadRank().then(() => { const rows = rankItems.length ? rankItems.map((it, i) => '<li class="got"><b>' + (i + 1) + '. ' + esc(it.name) + '</b><span>' + fmtLT(it.ms) + (it.t ? ' <small>· ' + fmtD(it.t) + '</small>' : '') + '</span></li>').join('') : '<li><b>Aún no hay nadie</b><span>Junta las ' + BYTES_TOTAL + ' hojas de cuaderno de la isla y el valle para aparecer aquí.</span></li>'; if (modalOpen) closeModal(); openModal('<span class="tag">Ranking</span><h2>Recolectores</h2><p>Los 10 mejores tiempos juntando las ' + BYTES_TOTAL + ' hojas (el reloj corre desde la primera hoja). Yo reviso cada nombre antes de publicarlo.</p><ul class="clist">' + rows + '</ul>' + (API.base ? '' : '<p class="sub">Vista de demostración: el tablero se conecta al servidor al publicarlo en isbastian.com.</p>') + '<div class="mrow"><button class="btn pri" type="button" id="mOk" data-focus>Cerrar</button></div>', r => $('#mOk', r).addEventListener('click', closeModal)); });
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* hojas de cuaderno completas */
  function showRankForm() {
    
    openModal('<span class="tag">' + BYTES_TOTAL + ' de ' + BYTES_TOTAL + '</span><h2>¡Juntaste todas las hojas!</h2><p>Tu tiempo: <b>' + fmtLT(LT.ms) + '</b>. Escribe tu nombre para aparecer en el ranking de recolectores. Yo lo reviso antes de publicarlo.</p><label class="sr" for="rkName">Tu nombre</label><input id="rkName" class="inp" maxlength="24" placeholder="Tu nombre o apodo" autocomplete="off" data-focus><label class="sr" for="rkMsg">Mensaje opcional</label><textarea id="rkMsg" class="inp" rows="2" maxlength="140" placeholder="Un saludo opcional para mí"></textarea><div class="mrow"><button class="btn pri" type="button" id="rkSend">Anotarme</button><button class="btn" type="button" id="rkNo">Ahora no</button></div><p class="sub" id="rkOut" aria-live="polite"></p>', r => {
      $('#rkNo', r).addEventListener('click', closeModal);
      $('#rkSend', r).addEventListener('click', async e => { const name = $('#rkName', r).value.trim(); if (name.length < 2) { $('#rkOut', r).textContent = 'Escribe al menos 2 letras.'; return; } e.currentTarget.disabled = true; const rec = { name: name.slice(0, 24), msg: $('#rkMsg', r).value.trim().slice(0, 140), ms: Math.round(LT.ms), t: Date.now() };
        let ok = false, why = ''; try { await API.call('/ranking.php', rec); ok = true; } catch (er) { why = apiWhy(er); }
        if (why) { $('#rkOut', r).textContent = why; $('#rkSend', r).disabled = false; return; }
        lsSet('isla-rank-sent', true); if (!ok) { const l = lsGet('isla-rank-local', []); l.unshift({ name: rec.name, ms: rec.ms, t: rec.t }); lsSet('isla-rank-local', l.slice(0, 40)); }
        $('#rkOut', r).textContent = ok ? '¡Listo! Tu nombre aparecerá en el tablero cuando yo lo apruebe.' : 'Guardado en este navegador (demostración). Con el servidor conectado quedará pendiente de aprobación.'; toast('Gracias por jugar'); ['#rkName', '#rkMsg', '#rkSend', '#rkNo'].forEach(q => { const e2 = $(q, r); if (e2) e2.style.display = 'none'; }); const lb = r.querySelector('label[for=rkName]'); if (lb) lb.style.display = 'none'; setTimeout(() => { loadRank(); }, 600); });
    });
  }
  function onPagesDone() { whenFree(showRankForm); }
  /* buzón */
  const mailbox = (() => {
    const [mx, mz] = pickSpot(-Math.PI / 2 + .12, [30, 29, 31, 28]), g = new T.Group(); g.position.set(mx, 0, mz); g.rotation.y = Math.atan2(-mx, -mz); scene.add(g);
    /* estación de correos: casita, techo, gran buzón, rampa y farol */
    mesh(new T.CylinderGeometry(3.4, 3.6, .3, 20), '#ffe9a8', g, 0, .1, 0).castShadow = false;
    box(4.4, 2.6, 3.0, '#fff3d6', g, -.2, 1.6, -.6); const roof = mesh(flat(new T.ConeGeometry(3.7, 1.5, 4)), '#e63946', g, -.2, 3.65, -.6); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .8);
    box(.9, 1.6, .1, '#14213d', g, -1.2, 1.1, .92); box(1.5, 1.0, .1, '#a8e6ff', g, 1.0, 1.7, .92); box(1.7, .12, .4, '#14213d', g, 1.0, 1.1, 1.05);
    [-1, 1].forEach(s => cyl(.07, .07, 1.7, '#35435f', g, -.2 + s * 1.15, 4.1, -.6, 8)); box(3.7, 1.1, .16, '#14213d', g, -.2, 5.15, -.6); plane(3.5, .9, signTex(512, 130, '#e63946', '#ffffff', 'CORREOS', null, '#ffffff'), g, -.2, 5.15, -.5);
    /* buzón grande */
    cyl(.2, .26, 1.6, '#35435f', g, 2.5, .8, 1.6, 8); box(2.0, 1.5, 1.2, '#e63946', g, 2.5, 2.35, 1.6); const rf = cyl(.6, .6, 2.0, '#e63946', g, 2.5, 3.1, 1.6, 16); rf.rotation.z = Math.PI / 2;
    box(1.3, .14, .08, '#14213d', g, 2.5, 2.7, 2.22); plane(1.4, .5, signTex(256, 90, 'rgba(0,0,0,0)', '#ffffff', 'CARTAS', null, null), g, 2.5, 2.0, 2.23);
    const fl = box(.16, .8, .06, '#ffd23f', g, 3.55, 2.6, 1.6); fl.rotation.z = -.4; box(.5, .3, .06, '#ffd23f', g, 3.75, 2.95, 1.6);
    cyl(.07, .1, 3.6, '#35435f', g, -2.6, 1.8, 1.8, 8); const bulb = new T.Mesh(new T.SphereGeometry(.32, 12, 10), lampBulbMat); bulb.position.set(-2.6, 3.8, 1.8); g.add(bulb);
    const lb = pill('Mi buzón', '#ffd166'); lb.position.set(0, 7.2, 0); lb.scale.set(4.6, 1.3, 1); g.add(lb);
    circles.push({ x: mx + Math.cos(g.rotation.y) * -.2, z: mz - Math.sin(g.rotation.y) * -.2, r: 2.4 });
    /* círculo para pararse (como en los proyectos): delante de la casita, a un costado del buzón grande */
    const ry = g.rotation.y, lx = .9, lz = 5.0, sx = mx + lx * Math.cos(ry) + lz * Math.sin(ry), sz = mz - lx * Math.sin(ry) + lz * Math.cos(ry);
    { const ring = new T.Mesh(new T.RingGeometry(.95, 1.4, 40), new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: .9, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(sx, .12, sz); scene.add(ring);
      const dsc = new T.Mesh(new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false })); dsc.rotation.x = -Math.PI / 2; dsc.position.set(sx, .11, sz); scene.add(dsc); }
    SPOTS.push({ id: '__mail', x: sx, z: sz, r: 2.0, label: 'Dejar un mensaje' });
    return { g, x: mx, z: mz };
  })();
  function showMailbox() {
    openModal('<span class="tag">Buzón</span><h2>Déjame un mensaje</h2><p>Puede ser un saludo, una idea o una oportunidad. Lo leo después.</p><label class="sr" for="mbName">Tu nombre</label><input id="mbName" class="inp" maxlength="40" placeholder="Tu nombre (opcional)" autocomplete="off"><label class="sr" for="mbMail">Contacto</label><input id="mbMail" class="inp" maxlength="80" placeholder="Correo o red para responderte (opcional)" autocomplete="off"><label class="sr" for="mbMsg">Mensaje</label><textarea id="mbMsg" class="inp" rows="4" maxlength="600" placeholder="Escribe tu mensaje" data-focus></textarea><div class="mrow"><button class="btn pri" type="button" id="mbSend">Enviar al buzón</button><button class="btn" type="button" id="mbNo">Cancelar</button></div><p class="sub" id="mbOut" aria-live="polite"></p>', r => {
      $('#mbNo', r).addEventListener('click', closeModal);
      $('#mbSend', r).addEventListener('click', async e => { const msg = $('#mbMsg', r).value.trim(); if (msg.length < 3) { $('#mbOut', r).textContent = 'Escribe un mensaje.'; return; } e.currentTarget.disabled = true; const rec = { name: $('#mbName', r).value.trim().slice(0, 40), contact: $('#mbMail', r).value.trim().slice(0, 80), msg: msg.slice(0, 600), t: Date.now() };
        let ok = false; try { await API.call('/mensaje.php', rec); ok = true; } catch (er) {}
        if (!ok) { const l = lsGet('isla-mail-local', []); l.push(rec); lsSet('isla-mail-local', l.slice(-20)); }
        $('#mbOut', r).textContent = ok ? '¡Mensaje enviado al buzón! Gracias.' : 'Guardado en este navegador (demostración). Con el servidor conectado llegará a mi buzón.'; toast('Mensaje en el buzón'); });
    });
  }
  /* ---------- Lugares con teletransporte ---------- */
  function refreshPlaces() { const b = $('#places [data-id="pista"]'); if (b) b.hidden = !PROG.disc.pista; const bv = $('#places [data-id="valle"]'); if (bv) bv.hidden = !PROG.disc.valle; if (typeof worldPlaces === 'function') worldPlaces(); }
  function tpPlace(id) {
    if (player.warp > 0 || quickOn) return;
    if (id.startsWith('w:')) { if (id === 'w:carrera' && !PROG.disc.circuito && !PROG.disc['w:carrera']) { toastL('Contrarreloj: completa el circuito aéreo en moto hasta el estacionamiento del final'); return; } if (domeLocked()) { toastL('Mira todos los proyectos (botón VER) para desbloquear los minijuegos'); return; } if (WREG[id.slice(2)] && W !== WREG[id.slice(2)]) warpTo(id.slice(2), true); return; }
    if (['parkour', 'pista', 'valle'].includes(id) && domeLocked()) { toastL('Mira todos los proyectos (botón VER) para desbloquear los minijuegos'); return; }
    if (id === 'valle') { if (!PROG.disc.valle) { toastL('Todavía no conoces el valle: llega una vez a la cúpula del Jardín Botánico (Centro de mundos)'); return; } if (W !== W2) warpTo('valle', true); return; }
    player.warp = 1; fadeEl.classList.add('on'); walk = null; if (typeof closePanel === 'function') closePanel();
    setTimeout(() => {
      if (W !== W1) { if (W.onLeave) W.onLeave(W1); W = W1; applyWorld(); player.freeze = false; bike.world = W1; }
      let x = 0, z = 5.5, y = 0, yaw = Math.PI, zid = null;
      if (id === 'plaza') { x = 0; z = 5.5; yaw = Math.PI; }
      else if (id === 'pista') { x = S0.x + uX * 5; z = S0.z + uZ * 5; y = TY; yaw = Math.atan2(uX, uZ); }
      else if (id === 'parkour') { const p0 = PK.pads[0]; x = Math.cos(p0.th) * (ISLC - 3.7); z = Math.sin(p0.th) * (ISLC - 3.7); yaw = Math.atan2(p0.x - x, p0.z - z); }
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
  function updateExtras(dt, t) { updNotes(t); bike.g.visible = bike.world === W; const g = !bikeOK(); if (g !== bikeLabel.visible) { bikeLabel.visible = g; } bikeLabel.visible = g && W === W1 && Math.hypot(player.x - bike.x, player.z - bike.z) < 60; }
  if (!bikeOK()) setBikeGhost(true); else bikeLabel.visible = false;
  /* ---------- contador de visitantes (solo con servidor conectado) ---------- */
  (async function visitCounter() {
    if (!API.base) return;
    let tok = ''; try { tok = localStorage.getItem('isla-vid') || ''; } catch (e) {}
    if (!/^[a-f0-9]{32}$/.test(tok)) { tok = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('isla-vid', tok); } catch (e) {} }
    let r = null; try { r = JSON.parse(sessionStorage.getItem('isla-vis') || 'null'); } catch (e) {}
    if (!r) { try { r = await API.call('/visita.php', { token: tok }); try { sessionStorage.setItem('isla-vis', JSON.stringify(r)); } catch (e) {} } catch (e) { return; } }
    if (!r || !r.n) return; const el = $('#visit'); if (!el) return;
    el.textContent = 'Eres el visitante número ' + Number(r.n).toLocaleString('es-CL') + ' recorriendo la Isla de BNIS'; el.hidden = false;
  })();
