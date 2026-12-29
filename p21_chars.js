  /* =====================================================================
     RONDA N: 3 personajes nuevos, animaciones de inactividad por personaje y desbloqueos
     ===================================================================== */
  /* ---------- helpers ---------- */
  const bx = (w, h, d, c, p, x, y, z, rx, ry, rz) => { const m = box(w, h, d, c, p, x, y, z); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
  const BM = c => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false });
  const PRPS = [];
  const PG = (parent, x, y, z) => { const g = new T.Group(); g.visible = false; g.position.set(x || 0, y || 0, z || 0); parent.add(g); PRPS.push(g); return g; };
  const rn21 = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  /* ---------- texturas ---------- */
  CHTEX.casstiko = ctex(256, 128, (x, w, h) => {
    x.fillStyle = '#f3efdf'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const px = rn21() * w, py = rn21() * h, a = rn21() * Math.PI, s = 9 + rn21() * 9; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = ['#2e9e4f', '#1f7a3e', '#58c26c', '#16623a'][i % 4]; x.beginPath(); x.ellipse(0, 0, s, s * .38, 0, 0, 7); x.fill(); x.strokeStyle = '#f3efdf'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.stroke(); x.restore(); }
  });
  const sharkTex = ctex(128, 64, (x, w, h) => {
    x.fillStyle = '#2f63d6'; x.fillRect(0, 0, w, h);
    [[22, 18, 1], [86, 18, -1], [54, 46, 1], [118, 46, -1], [-10, 46, -1]].forEach(([px, py, f]) => { x.save(); x.translate(px, py); x.scale(f, 1); x.fillStyle = '#c3d7ff'; x.beginPath(); x.ellipse(0, 0, 15, 5.5, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-3, -4); x.lineTo(2, -13); x.lineTo(6, -4); x.fill(); x.beginPath(); x.moveTo(-13, 0); x.lineTo(-22, -8); x.lineTo(-20, 7); x.fill(); x.fillStyle = '#2f63d6'; x.beginPath(); x.arc(9, -1, 1.2, 0, 7); x.fill(); x.restore(); });
  });
  sharkTex.wrapS = sharkTex.wrapT = T.RepeatWrapping; sharkTex.repeat.set(2, 1);

  /* ---------- accesorios: Alienígena ---------- */
  { const g = AG('alienEyes');
    [-1, 1].forEach(s => { const e = sph(.13, '#0b0d14', g, s * .17, 1.5, .28, 12, 10); e.scale.set(.8, 1.35, .45); e.rotation.z = s * -.45; sph(.03, '#ffffff', g, s * .15, 1.58, .37, 6, 5); });
    [-1, 1].forEach(s => sph(.014, '#2f6b22', g, s * .03, 1.33, .38, 5, 4));
    const m = cyl(.1, .1, .01, '#2f6b22', g, 0, 1.26, .36, 10); m.scale.set(1, 1, .4); m.rotation.x = Math.PI / 2; }

  /* ---------- accesorios: Deadpool ---------- */
  { const g = AG('dpEyes'); [-1, 1].forEach(s => { const b = sph(.15, '#0a0a0c', g, s * .15, 1.44, .3, 12, 10); b.scale.set(.9, 1.25, .45); b.rotation.z = s * -.45; const w = sph(.1, '#ffffff', g, s * .145, 1.44, .335, 12, 10); w.scale.set(.85, 1.2, .35); w.rotation.z = s * -.45; }); }
  { const g = AG('dpGear');
    const th = new T.CylinderGeometry(.352, .432, .72, 18, 1, true, -Math.PI / 2 - .6, 1.2), th2 = new T.CylinderGeometry(.352, .432, .72, 18, 1, true, Math.PI / 2 - .6, 1.2), bm = new T.MeshToonMaterial({ color: '#16171c', gradientMap: grad, side: T.DoubleSide });
    [th, th2].forEach(gm => { const m = new T.Mesh(gm, bm); m.position.y = .78; g.add(m); });
    const bt = cyl(.425, .43, .09, '#16171c', g, 0, .44, 0, 18); bx(.1, .08, .02, '#c8a24a', g, 0, .44, .435);
    [-1, 1].forEach(s => { bx(.1, .12, .08, '#2a2b33', g, s * .3, .42, .28, 0, s * -.5, 0); });
    /* delante: una sola correa en diagonal; atrás: las dos katanas en X (vaina negra con empuñadura sobre los hombros) */
    const st = bx(.07, .95, .02, '#16171c', g, 0, .86, .37, 0, 0, .5); st.rotation.x = -.12;
    const kb1 = bx(.075, 1.0, .05, '#16171c', g, 0, .86, -.37, 0, 0, .5); kb1.rotation.x = .1; const kb2 = bx(.075, 1.0, .05, '#16171c', g, 0, .86, -.37, 0, 0, -.5); kb2.rotation.x = .1;
    [-1, 1].forEach(s => { bx(.09, .035, .06, '#c8a24a', g, s * .2, 1.28, -.37, 0, 0, s * -.5); });
    [-1, 1].forEach(s => { const h = cyl(.025, .025, .34, '#16171c', g, s * .24, 1.48, -.36, 6); h.rotation.set(0, 0, s * -.35); cyl(.04, .04, .02, '#c8a24a', g, s * .19, 1.31, -.36, 8).rotation.z = s * -.35; }); }
  ext.bootsB = [legL, legR].map(l => { const c = cyl(.14, .15, .3, '#16171c', l, 0, -.28, 0, 10); c.visible = false; return c; });

  /* ---------- accesorios: Casstiko ---------- */
  { const g = AG('bowlHair'), HC = '#e7c46c', HD = '#cfa94a';
    const cap = new T.Mesh(new T.SphereGeometry(.405, 22, 14, 0, TAU, 0, Math.PI * .6), new T.MeshToonMaterial({ color: HC, gradientMap: grad })); cap.position.set(0, 1.43, -.03); cap.castShadow = true; g.add(cap);
    bx(.62, .13, .1, HC, g, 0, 1.6, .33, -.35, 0, .1); bx(.3, .12, .09, HD, g, .2, 1.56, .37, -.2, 0, -.25); bx(.34, .12, .09, HC, g, -.2, 1.57, .36, -.25, 0, .3);
    [-1, 1].forEach(sd => { bx(.07, .3, .34, HC, g, sd * .385, 1.36, .0); bx(.1, .17, .1, HD, g, sd * .37, 1.22, .08); });
    bx(.64, .3, .1, HC, g, 0, 1.3, -.37); }
  { const g = AG('surfTxt'); const tx = ctex(256, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '800 74px system-ui, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#fff6d8'; x.strokeText('SURF', w / 2, h / 2); x.fillStyle = '#1b6d4a'; x.fillText('SURF', w / 2, h / 2); });
    const pm = new T.Mesh(new T.PlaneGeometry(.36, .135), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); pm.position.set(0, .93, .385); g.add(pm);
    const sl = [armL, armR].map(a => { const c = cyl(.105, .105, .2, '#f3efdf', a, 0, -.1, 0, 10); c.visible = false; return c; }); ext.surfSl = sl; }
  ext.sharkSh = [legL, legR].map(l => { const m = new T.MeshToonMaterial({ map: sharkTex, gradientMap: grad }); const c = new T.Mesh(new T.CylinderGeometry(.13, .15, .3, 12), m); c.position.y = -.1; c.castShadow = true; c.visible = false; l.add(c); return c; });
  /* la polera del Casstiko es la misma del torso: se agrega un faldón corto (camiseta) */

  /* ---------- Motero full parche: chaqueta negra con 3 parches, bandana de calavera y cejas ---------- */
  { /* parche grande de la espalda: la foto sin texto */
    const cv = patchTex.image, im = new Image(); im.onload = () => { const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, (cv.height - 209) / 2, 256, 209); patchTex.needsUpdate = true; }; im.src = PATCH_B64;
    /* parche del pecho "B'Bazz" y parche curvo "ÁNGEL DE LA MUERTE" */
    const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const bbz = ctex(256, 96, (x, w, h) => { x.clearRect(0, 0, w, h); rr(x, 6, 6, w - 12, h - 12, 18); x.fillStyle = '#e6c21d'; x.fill(); rr(x, 14, 14, w - 28, h - 28, 12); x.fillStyle = '#0d0e12'; x.fill(); x.font = 'italic 800 56px system-ui, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText("B'Bazz", w / 2, h / 2 + 3); });
    const rock = ctex(512, 112, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.beginPath(); x.moveTo(8, 36); x.quadraticCurveTo(w / 2, -22, w - 8, 36); x.lineTo(w - 22, h - 8); x.quadraticCurveTo(w / 2, 44, 22, h - 8); x.closePath(); x.fillStyle = '#e6c21d'; x.fill(); x.restore();
      x.save(); x.beginPath(); x.moveTo(24, 40); x.quadraticCurveTo(w / 2, -6, w - 24, 40); x.lineTo(w - 36, h - 22); x.quadraticCurveTo(w / 2, 36, 36, h - 22); x.closePath(); x.fillStyle = '#0d0e12'; x.fill(); x.restore();
      const t = 'ÁNGEL DE LA MUERTE', n = t.length; x.font = '800 36px system-ui, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f1f1f1';
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, a = (u - .5) * 1.0, px = w / 2 + Math.sin(a) * 214, py = 100 - Math.cos(a) * 54 + (1 - Math.cos(a)) * 8; x.save(); x.translate(px, py - 6); x.rotate(a); x.fillText(t[i], 0, 0); x.restore(); } });
    const gp = AG('patchF'), flat = (tx, w, h, th, y, r0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); const rad = r0 + .012; m.position.set(Math.sin(th) * rad, y, Math.cos(th) * rad); m.rotation.y = th; gp.add(m); return m; };
    flat(bbz, .21, .078, .9, .98, .385); flat(rock, .36, .08, -1.34, .56, .44);
    /* detalle del chaleco de mezclilla: bolsillo con botón plateado */
    const gv = AG('vestDet'); [[.9, .98]].forEach(([th, y]) => { const r0 = .39, px = Math.sin(th) * r0, pz = Math.cos(th) * r0; const pk = box(.17, .1, .02, '#1c1e27', gv, px, y + .02, pz + .0); pk.rotation.y = th; pk.position.set(Math.sin(th) * (r0 - .005), y + .075, Math.cos(th) * (r0 - .005)); const bt = cyl(.014, .014, .012, '#c4c8d2', gv, Math.sin(th) * (r0 + .01), y + .055, Math.cos(th) * (r0 + .01), 8); bt.rotation.set(Math.PI / 2, 0, 0); });
    /* cejas: enojadas, escépticas y serias */
    const gb = AG('brows'); const bm = new T.MeshToonMaterial({ color: '#17141b', gradientMap: grad });
    [[-1, -.42, 1.508, .12, .0], [1, .26, 1.53, .13, .07]].forEach(([sd, rz, y, w, dz]) => { const b = new T.Mesh(new T.BoxGeometry(w * 1.45, .04, .035), bm); b.position.set(sd * .135, y, .328 + dz * 0); b.rotation.set(-.3, sd * -.28, sd * rz * 1); gb.add(b); });
    const mo = CHARS.find(c => c.id === 'motero'); if (mo) mo.acc.push('patchF', 'vestDet', 'brows');
  }
  /* bandana de calavera: dibujo más grande y claro */
  { const sk2 = ctex(512, 240, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.fillStyle = '#f4f4f4'; x.strokeStyle = '#f4f4f4'; x.lineCap = 'round'; x.lineJoin = 'round';
      /* mandíbula y pómulos */
      x.lineWidth = 12; x.beginPath(); x.moveTo(76, 34); x.bezierCurveTo(70, 120, 120, 205, 206, 226); x.stroke(); x.beginPath(); x.moveTo(436, 34); x.bezierCurveTo(442, 120, 392, 205, 306, 226); x.stroke();
      x.lineWidth = 14; x.beginPath(); x.moveTo(196, 62); x.quadraticCurveTo(160, 36, 112, 40); x.stroke(); x.beginPath(); x.moveTo(316, 62); x.quadraticCurveTo(352, 36, 400, 40); x.stroke();
      /* nariz */
      x.beginPath(); x.moveTo(256, 14); x.bezierCurveTo(232, 24, 218, 56, 230, 92); x.lineTo(256, 80); x.lineTo(282, 92); x.bezierCurveTo(294, 56, 280, 24, 256, 14); x.fill();
      x.fillStyle = '#0c0d12'; x.beginPath(); x.moveTo(256, 40); x.lineTo(240, 78); x.quadraticCurveTo(256, 70, 272, 78); x.closePath(); x.fill();
      /* dientes: fila superior e inferior */
      x.fillStyle = '#f4f4f4'; const row = (y0, hh, n, x0, wd) => { const tw = wd / n; for (let i = 0; i < n; i++) { const rx = x0 + i * tw + 3, rw = tw - 6, r = 8; x.beginPath(); x.moveTo(rx + r, y0); x.arcTo(rx + rw, y0, rx + rw, y0 + hh, r); x.arcTo(rx + rw, y0 + hh, rx, y0 + hh, r); x.arcTo(rx, y0 + hh, rx, y0, r); x.arcTo(rx, y0, rx + rw, y0, r); x.closePath(); x.fill(); } };
      x.fillRect(130, 108, 252, 10); row(116, 50, 7, 130, 252); row(172, 44, 7, 146, 220); });
    const gb2 = acc.bandana, fmm = gb2.children[gb2.children.length - 1]; if (fmm && fmm.material && fmm.material.map) { fmm.material.map = sk2; fmm.material.needsUpdate = true; }
    /* el dibujo definitivo sale de la foto de referencia (calavera de bandana): se pinta encima en cuanto carga */
    { const cvs = sk2.image, imS = new Image(); imS.onload = () => { const x = cvs.getContext('2d'); x.clearRect(0, 0, cvs.width, cvs.height); x.drawImage(imS, 0, 0, cvs.width, cvs.height); sk2.needsUpdate = true; }; imS.src = SKULL_B64; } }
  /* ---------- datos de los 3 personajes ---------- */
  CHARS.push(
    { id: 'alien', name: 'Alienígena', sub: 'De otro mundo, con ojos enormes', dot: '#7bd24a', shirt: '#7bd24a', arms: '#6fc43f', pants: '#5eaf36', shoes: '#4a9a2c', skin: '#86d956', hair: '#2a2230', bald: true, noEyes: true, hs: [1.02, 1.3, 1.02], acc: ['alienEyes'], extra: true, how: 'Revisa todos los letreros de «Mi historia»' },
    { id: 'deadpool', name: 'Deadpool', sub: 'Traje rojo y negro, katanas y mucha actitud', dot: '#c4161c', shirt: '#c4161c', arms: '#c4161c', pants: '#c4161c', shoes: '#16171c', skin: '#c4161c', hair: '#2a2230', bald: true, noEyes: true, acc: ['dpEyes', 'dpGear', 'gloves', 'bootsB'], extra: true, how: 'Guarda tu nombre en los 6 rankings (en música basta con 1 canción)' },
    { id: 'casstiko', name: 'Casstiko', sub: 'Gamer, livestreamer y bueno pa\' la pelota', dot: '#2e9e4f', shirt: '#f3efdf', arms: '#f0b87a', pants: '#f0b87a', shoes: '#f4f4f4', skin: '#f0b87a', hair: '#e7c46c', scale: .667, acc: ['surfTxt', 'surfSl', 'sharkSh', 'bowlHair'], extra: true, secret: true, how: 'Personaje secreto: termina una partida de cada minijuego, una canción y una misión de la ciudad' }
  );
  Object.assign(SUIT_MSG, {
    alien: '¡Revisaste todos los letreros de mi historia! Wow! Tú debes ser de otro mundo.. es por eso que te mereces el personaje de alienígena.',
    deadpool: '¡Apareces en todos los rankings! Tienes permiso para romper la cuarta pared. ¡Máximo esfuerzo!',
    casstiko: '¡Terminaste una partida en cada minijuego, una canción y una misión de la ciudad! Casstiko se suma a tu equipo.'
  });
  try { buildCharMenu(); } catch (e) { console.error(e); }

  /* ---------- desbloqueos ---------- */
  function chkExtra() {
    try {
      const D = PROG.disc || (PROG.disc = {});
      if (!PROG.unl.alien && HIST.map((h, i) => 'hist_h' + i).concat(['hist_perfil', 'hist_comp']).every(k => D[k])) unlockSuit('alien');
      if (!PROG.unl.deadpool && ['hojas', 'carrera', 'acortador', 'boveda', 'torre', 'musica'].every(k => D['rk_' + k])) unlockSuit('deadpool');
      if (!PROG.unl.casstiko && ['race', 'music', 'tower', 'url', 'vault', 'city'].every(k => D['mg_' + k])) unlockSuit('casstiko');
    } catch (e) { console.error('chkExtra', e); }
  }
  setTimeout(() => { try { chkExtra(); } catch (e) {} }, 4000);
  function discMark(k) { const D = PROG.disc || (PROG.disc = {}); if (D[k]) return; D[k] = true; saveProg(); chkExtra(); }
  { const RK = { '/ranking.php': 'hojas', '/carrera.php': 'carrera', '/enlaces.php': 'acortador', '/boveda.php': 'boveda', '/torre.php': 'torre', '/musica_pts.php': 'musica' }, _call = API.call;
    API.call = function (path, body) { const p = _call.apply(this, arguments); try { const k = RK[String(path).split('?')[0]]; if (k && body && typeof body === 'object' && p && p.then) p.then(() => discMark('rk_' + k), () => {}); } catch (e) {} return p; }; }
  { const _om = openModal; openModal = function (html) { try { if (typeof html === 'string') { if (html.indexOf('Retrato de') > -1 && html.indexOf('Mi historia') > -1) discMark('hist_perfil'); else if (html.indexOf('<span class="tag">Competencias</span>') === 0) discMark('hist_comp'); else HIST.forEach((h, i) => { if (html.indexOf('<span class="tag">' + h.tag + '</span>') === 0) discMark('hist_h' + i); }); } } catch (e) {} return _om.apply(this, arguments); }; }
  { const f1 = finishRace; finishRace = function () { discMark('mg_race'); return f1.apply(this, arguments); };
    const f2 = urlEnd; urlEnd = function () { discMark('mg_url'); return f2.apply(this, arguments); };
    const f3 = rhFinish; rhFinish = function () { discMark('mg_music'); return f3.apply(this, arguments); };
    const f4 = tbFinish; tbFinish = function () { if (TB.n >= 1) discMark('mg_tower'); return f4.apply(this, arguments); };
    const f5 = vaultEnd; vaultEnd = function () { discMark('mg_vault'); return f5.apply(this, arguments); }; }

  /* =====================================================================
     Animaciones de inactividad (en el suelo)
     ===================================================================== */
  const IDMAP = { depor: 'push', moto: 'read', ingeniero: 'laptop', musico: 'break', motero: 'arms', cortador: 'snip', obra: 'lunch', admin: 'phone', cerrajero: 'keys', alien: 'glow', deadpool: 'dp', casstiko: 'ball' };
  const IDM = {};
  const sm = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const sitPose = (e, lx, lz) => { body.position.y += -.3 * e; bl(legL.rotation, 'x', -1.36, e); bl(legR.rotation, 'x', -1.3, e); bl(legL.rotation, 'z', -lz, e); bl(legR.rotation, 'z', lz, e); legL.scale.y = legR.scale.y = 1 + .22 * e; };

  /* --- props --- */
  const P = {};
  /* notebook */
  P.lap = PG(hero, 0, 0, 0); { const g = P.lap; bx(.5, .03, .34, '#3a3f4d', g, 0, 0, 0); bx(.44, .004, .22, '#1c1f28', g, 0, .018, -.02); const lid = new T.Group(); lid.position.set(0, .015, .17); lid.rotation.x = -.35; g.add(lid); P.lid = lid;
    bx(.5, .32, .02, '#4a5062', lid, 0, .16, 0); const scr = new T.Mesh(new T.PlaneGeometry(.45, .27), new T.MeshBasicMaterial({ map: ctex(256, 160, (x, w, h) => { x.fillStyle = '#0f1722'; x.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { x.fillStyle = ['#6ee7a8', '#7cc4ff', '#ffd27a', '#e48bff'][i % 4]; x.fillRect(14 + (i % 3) * 18, 12 + i * 14, 40 + (i * 37) % 120, 6); } }) })); scr.rotation.y = Math.PI; scr.position.set(0, .16, -.012); lid.add(scr); }
  /* lonchera, sándwich y bebida negra */
  P.lunch = PG(hero, 0, 0, 0); { const g = P.lunch; bx(.42, .13, .26, '#d83a3a', g, 0, .07, .62); bx(.44, .04, .28, '#b02a2a', g, 0, .15, .62); const la = new T.Group(); la.position.set(0, .15, .76); g.add(la); P.lunchLid = la; bx(.42, .03, .26, '#d83a3a', la, 0, .015, -.13); bx(.12, .04, .03, '#9aa3b4', la, 0, .02, -.27); bx(.2, .04, .14, '#ffd23f', g, -.35, .02, .55); }
  P.sand = PG(armR, 0, -.58, .03); { const g = P.sand; bx(.2, .05, .16, '#e6b96a', g, 0, 0, 0); bx(.2, .025, .16, '#6dbb4a', g, 0, .037, 0); bx(.2, .03, .15, '#e9788c', g, 0, .065, 0); bx(.2, .05, .16, '#e6b96a', g, 0, .1, 0); }
  P.can = PG(armL, 0, -.58, .03); { const g = P.can; cyl(.052, .052, .15, '#15161b', g, 0, .075, 0, 12); cyl(.054, .054, .015, '#b9c0cd', g, 0, .157, 0, 12); cyl(.053, .053, .03, '#c9a24a', g, 0, .075, 0, 12); }
  /* celular */
  P.phone = PG(armR, 0, -.58, .02); bx(.07, .13, .015, '#14161c', P.phone, 0, .05, 0); bx(.058, .11, .004, '#6fb6ff', P.phone, 0, .05, .009);
  /* llaves */
  P.keys = PG(hero, 0, 0, 0); { const g = P.keys, ring = mesh(new T.TorusGeometry(.12, .013, 6, 18), M('#cfd6e2'), g, 0, 0, 0); P.keysSw = new T.Group(); g.add(P.keysSw);
    for (let i = 0; i < 14; i++) { const kk = new T.Group(); const a = i / 14 * Math.PI * 2; kk.position.set(Math.cos(a) * .12, Math.sin(a) * .12, 0); kk.rotation.z = a - Math.PI / 2; P.keysSw.add(kk); const col = ['#e9c25a', '#cfd6e2', '#c98a3a', '#b9c0cd'][i % 4]; const hd = cyl(.04, .04, .012, col, kk, 0, -.03, 0, 10); hd.rotation.x = Math.PI / 2; bx(.016, .13, .008, col, kk, 0, -.1, 0); bx(.04, .02, .008, col, kk, .02, -.15, 0); } g.add(P.keysSw); P.keysSw.add(ring.clone()); ring.visible = false; }
  /* tijeras y eslabones */
  P.snip = PG(hero, 0, 0, 0); { const g = P.snip; P.sc = [-1, 1].map(s => { const b = new T.Group(); b.position.set(.3, 1.0, .85); g.add(b); bx(.025, .015, .34, '#d7dde8', b, 0, 0, .19); const hd = mesh(new T.TorusGeometry(.05, .014, 6, 12), M('#ff5a2a'), b, 0, 0, -.1); hd.rotation.x = Math.PI / 2; hd.position.x = s * .01; return b; });
    P.lnk = []; for (let i = 0; i < 9; i++) { const l = new T.Group(); g.add(l); const t = mesh(new T.TorusGeometry(.045, .012, 5, 10), M(['#14b3b8', '#ffd23f', '#ff5a7a'][i % 3]), l, 0, 0, 0); P.lnk.push(l); } P.chain = bx(.55, .03, .03, '#14b3b8', g, -.1, 1.0, .85); }
  /* pelota y tetris */
  P.ball = PG(hero, 0, 0, 0); { const g = P.ball; const b = sph(.16, '#ffffff', g, 0, 0, 0, 12, 10); P.ballM = b; for (let i = 0; i < 6; i++) { const a = [0, 1.2, 2.4, 3.6, 4.8, 6][i], p = [0, 0, 0, 0, 0, 0]; const dx = Math.cos(a) * (i < 5 ? .12 : 0), dy = i < 5 ? .05 : .15, dz = Math.sin(a) * (i < 5 ? .12 : 0); const pt = sph(.045, '#14161c', g, dx, dy * (i < 5 ? 1 : 1), dz, 6, 5); pt.scale.y = .5; } }
  P.tet = PG(hero, 0, 0, 0); { const g = P.tet; bx(.46, .05, .3, '#f5c518', g, 0, .03, 0); bx(.1, .04, .08, '#1b1d24', g, -.17, .058, 0); bx(.1, .04, .08, '#1b1d24', g, .17, .058, 0); P.tetCv = document.createElement('canvas'); P.tetCv.width = 80; P.tetCv.height = 56; P.tetTx = new T.CanvasTexture(P.tetCv); const sc = new T.Mesh(new T.PlaneGeometry(.26, .2), new T.MeshBasicMaterial({ map: P.tetTx })); sc.rotation.x = -Math.PI / 2; sc.position.set(0, .06, 0); g.add(sc);
    P.tetG = []; for (let i = 0; i < 10; i++) P.tetG.push(new Array(14).fill(0)); P.tetT = 0; P.tetP = null; }
  /* katana */
  P.sword = PG(armR, 0, -.55, 0); { const g = P.sword; const sw = new T.Group(); g.add(sw); P.sw = sw; cyl(.022, .022, .22, '#16171c', sw, .0, 0, .0, 6).rotation.z = Math.PI / 2; bx(.5, .025, .06, '#e7ecf4', sw, .35, 0, 0); bx(.04, .08, .05, '#c8a24a', sw, .1, 0, 0); }
  /* luces del alienígena */
  P.alien = []; { const mk = (parent, fn) => { const m = new T.Mesh(new T.SphereGeometry(.04, 6, 5), BM('#ffffff')); fn(m); m.visible = false; parent.add(m); m.userData.t = rn21() * 3.6; P.alien.push(m); };
    for (let i = 0; i < 34; i++) mk(body, m => { const y = .42 + rn21() * .72, r = .34 + .08 * (1.15 - y) / .74 + .01, a = rn21() * Math.PI * 2; m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); });
    for (let i = 0; i < 20; i++) mk(body, m => { const a = rn21() * Math.PI * 2, b = (rn21() - .35) * Math.PI * .9; m.position.set(Math.sin(a) * Math.cos(b) * .38, 1.51 + Math.sin(b) * .48, Math.cos(a) * Math.cos(b) * .38); });
    [armL, armR, legL, legR].forEach((l, k) => { for (let i = 0; i < 9; i++) mk(l, m => { const a = rn21() * Math.PI * 2, r = k < 2 ? .09 : .12, y = -.05 - rn21() * (k < 2 ? .45 : .35); m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); }); }); }
  const ALMATS = [mShirt, mArm, mPants, mShoe, mSkin];

  function idmReset() {
    body.rotation.order = 'XYZ'; body.rotation.y = 0; body.rotation.z = 0; armL.rotation.y = armR.rotation.y = legL.rotation.y = legR.rotation.y = 0; body.scale.set(1, 1, 1); body.position.x = 0; body.position.z = 0;
    ALMATS.forEach(m => { m.emissive.set('#000000'); m.emissiveIntensity = 1; }); P.alien.forEach(m => { m.visible = false; });
  }
  function idmHide() { PRPS.forEach(g => { g.visible = false; }); }

  /* --- 1. Deportista: flexiones --- */
  IDM.push = (e, dt, t) => {
    const a = Math.PI / 2 * e, cyc = HI.rt * 3.4, d = (1 - Math.cos(cyc)) / 2, s = 1 - .42 * d * e;
    body.rotation.x = a; armL.rotation.x = armR.rotation.x = -a; armL.scale.y = armR.scale.y = s; armL.rotation.z = -.08 * e; armR.rotation.z = .08 * e;
    const ph = Math.max(0, .55 * s - 1.08 * Math.cos(a)); body.position.y = ph + .02; body.position.z = -.44 * Math.sin(a);
    legL.scale.y = legR.scale.y = 1 + .25 * e; const ph2 = Math.acos(clamp(ph / (.5 * 1.25), 0, 1)) * e; legL.rotation.x = legR.rotation.x = -a + ph2; legL.rotation.z = legR.rotation.z = 0;
    body.rotation.x += Math.sin(cyc) * .02 * e;
    if (HI.rt > 1 && Math.floor(cyc / (Math.PI * 2)) !== HI.c1) { HI.c1 = Math.floor(cyc / (Math.PI * 2)); }
  };

  /* --- 3. Ingeniero: saca el notebook y trabaja --- */
  IDM.laptop = (e, dt, t) => {
    sitPose(e, .3, .3); const k = sm(.2, 1.4, HI.rt); P.lap.visible = k > .02;
    body.rotation.x += .32 * e; const pk = 1 - k; P.lap.position.set(.38 * pk, .5 + .2 * pk * (1 - pk) + .1 * pk, .78 * k + .05 * pk); P.lap.scale.setScalar(.15 + .85 * k); P.lid.rotation.x = .3 - (1 - sm(1.2, 2.2, HI.rt)) * 1.87;
    const ty = Math.sin(t * 17) * .07, tz = Math.sin(t * 13 + 1) * .07;
    bl(armL.rotation, 'x', -1.25 + ty * k, e); bl(armR.rotation, 'x', -1.25 + tz * k, e); bl(armL.rotation, 'z', .12, e); bl(armR.rotation, 'z', -.12, e);
    if (HI.rt < 1.2) { bl(armR.rotation, 'x', .4 * (1 - k) + (-1.25) * k, e); bl(armR.rotation, 'z', -.5 * (1 - k), e); }
    body.rotation.x += Math.sin(t * 1.1) * .01 * e;
  };

  /* --- 4. Músico: toprock + headspin --- */
  IDM.break = (e, dt, t) => {
    const T0 = HI.rt % 14, inv = sm(5, 5.9, T0) * (1 - sm(11.2, 12.1, T0)); body.rotation.order = 'YXZ';
    const top = (1 - sm(4.6, 5.2, T0)) + sm(12.2, 12.4, T0) * 0, bounce = Math.abs(Math.sin(t * 6.5));
    if (T0 < 5.2 || T0 > 12.1) {
      const w = T0 > 12.1 ? sm(12.1, 12.6, T0) : 1;
      body.position.y += bounce * .09 * e * top; body.rotation.y = Math.sin(t * 3.25) * .55 * e * top; body.rotation.z = Math.sin(t * 3.25) * .09 * e * top;
      legL.rotation.x = Math.sin(t * 6.5) * .6 * e * top; legR.rotation.x = -Math.sin(t * 6.5) * .6 * e * top; legL.rotation.z = Math.max(0, Math.sin(t * 3.25)) * .45 * e * top; legR.rotation.z = -Math.max(0, -Math.sin(t * 3.25)) * .45 * e * top;
      armL.rotation.x = -.9 * e * top + Math.sin(t * 6.5) * .7 * e * top; armR.rotation.x = -.9 * e * top - Math.sin(t * 6.5) * .7 * e * top; armL.rotation.z = .35 * e * top; armR.rotation.z = -.35 * e * top;
      if (T0 > 12.1) { const f = sm(12.4, 13, T0); armR.rotation.x = -2.9 * f; armR.rotation.z = -.2 * f; armL.rotation.x = .2 * f; }
    }
    if (inv > .001) {
      const spin = HI.rt * 11 * e, spinK = sm(6.1, 6.6, T0) * (1 - sm(10.6, 11.2, T0)); const ang = (T0 > 6 ? (T0 - 6) : 0) * 11 * spinK;
      body.rotation.x = Math.PI * inv; body.rotation.y = ang * e; body.position.y = (1.84 + Math.sin(Math.PI * inv) * .55) * inv * e + body.position.y * (1 - inv);
      const op = .85 * spinK; legL.rotation.x = legR.rotation.x = 0; legL.rotation.z = -op - .15 * inv; legR.rotation.z = op + .15 * inv; armL.rotation.x = armR.rotation.x = 0; armL.rotation.z = -.6 * inv; armR.rotation.z = .6 * inv;
      if (spinK > .5 && Math.random() < dt * 14) puff(player.x + (Math.random() - .5) * .8, player.y + .08, player.z + (Math.random() - .5) * .8, (Math.random() - .5) * 2, (Math.random() - .5) * 2);
    }
  };

  /* --- 5. Motero full parche: brazos cruzados --- */
  const AIM = (dx, dy, dz) => { const q = new T.Quaternion().setFromUnitVectors(V3(0, -1, 0), V3(dx, dy, dz).normalize()); return new T.Euler().setFromQuaternion(q, 'XYZ'); };
  const AIM_L = AIM(.6, -.25, .75), AIM_R = AIM(-.6, -.1, .84);
  const aim = (arm, E, e) => { bl(arm.rotation, 'x', E.x, e); bl(arm.rotation, 'y', E.y, e); bl(arm.rotation, 'z', E.z, e); };
  IDM.arms = (e, dt, t) => {
    aim(armL, AIM_L, e); aim(armR, AIM_R, e);
    const tap = Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * .35) > -.2 ? 1 : 0); legR.rotation.x += (-.12 * tap - legR.rotation.x) * e; legL.rotation.z += (.08 - legL.rotation.z) * e;
    body.rotation.y = Math.sin(t * .5) * .22 * e * (Math.sin(t * .23) > 0 ? 1 : .35); body.rotation.x += Math.sin(t * 1.3) * .012 * e; body.position.y += Math.sin(t * 1.3) * .006 * e;
  };

  /* --- 6. Cortalinks: tijeras cortando eslabones --- */
  IDM.snip = (e, dt, t) => {
    P.snip.visible = true; const rt = HI.rt; bl(armR.rotation, 'x', -1.45, e); bl(armR.rotation, 'z', -.2, e); bl(armL.rotation, 'x', -1.35, e); bl(armL.rotation, 'z', .25, e);
    const op = (Math.sin(rt * 9) + 1) / 2 * .5; P.sc[0].rotation.y = op; P.sc[1].rotation.y = -op; P.sc.forEach(b => b.position.set(.3, 1.0, .85));
    P.chain.visible = true; const per = .9;
    P.lnk.forEach((l, i) => { const lt = (rt - i * per) % (P.lnk.length * per); if (lt < 0) { l.visible = false; return; } l.visible = lt < 1.6; const u = Math.min(lt, 1.4); l.position.set(.1 - i * .035 + Math.sin(i) * .05, 1.0 - .5 * 9.8 * u * u * .5, .85 + Math.sin(i * 2) * .05); l.rotation.set(u * 3, u * 2, i); });
    body.rotation.x += Math.sin(t * 9) * .008 * e;
  };

  /* --- 7. Constructor: almuerzo sentado --- */
  IDM.lunch = (e, dt, t) => {
    sitPose(e, .25, .3); P.lunch.visible = true; const rt = HI.rt, k = sm(.3, 1.2, rt); P.lunch.scale.setScalar(.2 + .8 * k); P.lunchLid.rotation.x = -(1.3 * sm(.9, 1.5, rt)) + 0;
    const cyc = (rt - 2) % 9, bite = cyc > 0 && cyc < 4.5, sip = cyc >= 4.5; P.sand.visible = rt > 1.5; P.can.visible = rt > 1.5;
    const eat = bite ? Math.sin(clamp(cyc / 4.5, 0, 1) * Math.PI * 3) : 0, se = easeP(clamp(Math.max(0, eat) * 1.2, 0, 1)), sipK = sip ? Math.sin(clamp((cyc - 4.5) / 4.5, 0, 1) * Math.PI) : 0;
    bl(armR.rotation, 'x', -.9 - .9 * se * k, e); bl(armR.rotation, 'z', -.3 * se, e); bl(armL.rotation, 'x', -.9 - .8 * easeP(sipK), e); bl(armL.rotation, 'z', .3 * easeP(sipK), e);
    P.sand.scale.set(1 - .12 * Math.floor(((rt - 2) % 18) / 4.5), 1, 1); body.rotation.x += (.1 + .08 * se + Math.sin(t * 1.1) * .012) * e;
    P.can.rotation.x = -.5 * easeP(sipK);
  };

  /* --- 8. Administrativo: llamada importante --- */
  const PHL = ['Sí, sí… queda aprobado.', 'Perfecto, te lo mando hoy mismo.', 'Eso lo cerramos el lunes, sin falta.', 'Tengo otra llamada, te llamo de vuelta.', 'No, no… la factura ya salió.'];
  IDM.phone = (e, dt, t) => {
    const rt = HI.rt, k = sm(.2, 1.2, rt); P.phone.visible = rt > .5; const mv = Math.sin(rt * .55), vx = Math.cos(rt * .55);
    body.position.x = mv * .5 * e; body.rotation.y = clamp(vx * 3, -1, 1) * .8 * e; const stp = Math.abs(vx) * e; legL.rotation.x = Math.sin(rt * 6) * .5 * stp; legR.rotation.x = -Math.sin(rt * 6) * .5 * stp; body.position.y += Math.abs(Math.sin(rt * 6)) * .03 * stp;
    bl(armR.rotation, 'x', -2.55 * k, e); bl(armR.rotation, 'z', -.35 * k, e);
    const g = Math.sin(rt * 3.1) * .5 + Math.sin(rt * 1.7) * .3; bl(armL.rotation, 'x', -.9 + g * .6, e); bl(armL.rotation, 'z', .35 + Math.max(0, g) * .3, e);
    const n = Math.floor(rt / 6.5); if (rt > 1.5 && HI.c1 !== n) { HI.c1 = n; toastL(PHL[n % PHL.length], 2600); }
    body.rotation.x += .04 * e + Math.sin(rt * 3) * .01 * e;
  };

  /* --- 9. Cerrajero: llavero con muchas llaves --- */
  IDM.keys = (e, dt, t) => {
    const rt = HI.rt, k = sm(.2, 1.1, rt); P.keys.visible = rt > .4; const c = rt % 7, toss = clamp((c - 4) / 1.4, 0, 1), up = Math.sin(toss * Math.PI);
    bl(armR.rotation, 'x', -1.2 - 1.0 * up, e); bl(armR.rotation, 'z', -.25, e); bl(armL.rotation, 'x', -.2 - .2 * up, e);
    const hy = 1.0 + .55 * Math.sin(toss * Math.PI) * 1.9 * (toss > 0 && toss < 1 ? 1 : 0), hxz = .4;
    if (c < 4) { P.keys.position.set(.4, .75 + Math.sin(t * 5) * .03, .5); P.keysSw.rotation.set(0, 0, t * 14); P.keys.rotation.set(0, 0, 0); }
    else { const u = clamp((c - 4) / 1.4, 0, 1); P.keys.position.set(.4, .8 + 1.5 * Math.sin(u * Math.PI), .5); P.keysSw.rotation.set(0, 0, t * 14); P.keys.rotation.set(u * 8, 0, 0); }
    if (c < 4.05 && c > 3.95 && !HI.kj) { HI.kj = 1; } if (c > 5.5) HI.kj = 0;
    P.keys.scale.setScalar(.25 + .75 * k); body.rotation.x += Math.sin(t * 1.4) * .01 * e;
  };

  /* --- 10. Alienígena: luces blancas que lo cubren --- */
  IDM.glow = (e, dt, t) => {
    const c = HI.rt % 10, hover = .12 * Math.sin(Math.PI * clamp(c / 9, 0, 1)); body.position.y += hover * e; body.rotation.y = Math.sin(t * .8) * .3 * e;
    bl(armL.rotation, 'z', .45, e); bl(armR.rotation, 'z', -.45, e); bl(armL.rotation, 'x', -.1, e); bl(armR.rotation, 'x', -.1, e);
    P.alien.forEach(m => { const u = clamp((c - m.userData.t) / .35, 0, 1) * (1 - sm(8.2, 9.3, c)); m.visible = u > .01; m.scale.setScalar(Math.max(.01, u) * (1 + .3 * Math.sin(t * 9 + m.userData.t * 7))); m.material.opacity = u; });
    const gl = sm(3.8, 5.3, c) * (1 - sm(7.5, 9.3, c)) * (.85 + .15 * Math.sin(t * 12)) * e; ALMATS.forEach(m => { m.emissive.set('#ffffff'); m.emissiveIntensity = gl; });
  };

  /* --- 11. Deadpool: katana, pistolitas y baile --- */
  IDM.dp = (e, dt, t) => {
    const c = HI.rt % 12, n = Math.floor(HI.rt / 12); body.rotation.order = 'YXZ';
    if (c < 4.6) {
      P.sword.visible = true; const dr = sm(0, .7, c); bl(armR.rotation, 'x', -1.7 * dr + .6 * (1 - dr), e); bl(armR.rotation, 'z', -.25, e); P.sw.rotation.y = c * 17; P.sword.scale.setScalar(.3 + .7 * dr); bl(armL.rotation, 'z', .8, e); bl(armL.rotation, 'x', -.2, e);
      legL.rotation.z = -.25 * e; legR.rotation.z = .25 * e; body.rotation.y = Math.sin(c * 4) * .25 * e; if (c < .1 && HI.c1 !== n) { HI.c1 = n; toastL('¡Máximo esfuerzo!', 2300); }
    } else if (c < 9) {
      const u = c - 4.6, rec = Math.max(0, Math.sin(u * 7)); const sh = (u % 0.9) < .15 ? 1 : 0;
      bl(armL.rotation, 'x', -1.5 - .35 * rec, e); bl(armR.rotation, 'x', -1.5 + .35 * rec, e); bl(armL.rotation, 'z', .22, e); bl(armR.rotation, 'z', -.22, e); body.rotation.y = Math.sin(u * 2) * .6 * e; body.rotation.x += -.05 * rec * e;
      legL.rotation.z = -.2 * e; legR.rotation.z = .2 * e; if (sh && !HI.dpS) { HI.dpS = 1; burst(V(player.x + Math.sin(player.yaw) * .8, player.y + 1.2, player.z + Math.cos(player.yaw) * .8), 6, 3); if (u < .2) toastL('¡Pum, pum!', 1600); } if (!sh) HI.dpS = 0;
    } else {
      const u = c - 9; body.position.y += Math.abs(Math.sin(u * 6)) * .08 * e; body.rotation.y = Math.sin(u * 3) * .7 * e; body.rotation.z = Math.sin(u * 3) * .1 * e;
      armL.rotation.x = (-2.8 * (Math.sin(u * 6) > 0 ? 1 : .1)) * e; armR.rotation.x = (-2.8 * (Math.sin(u * 6) > 0 ? .1 : 1)) * e; armL.rotation.z = .3 * e; armR.rotation.z = -.3 * e; legL.rotation.x = Math.sin(u * 6) * .5 * e; legR.rotation.x = -Math.sin(u * 6) * .5 * e;
    }
  };

  /* --- 12. Casstiko: dominar la pelota --- */
  const CONT = [.3, .3, .62, .3, .3, .62, .3, 1.9];
  IDM.ball = (e, dt, t) => {
    P.ball.visible = true; const per = .85, tt = HI.rt / per, n = Math.floor(tt), u = tt - n, c0 = CONT[n % 8], c1 = CONT[(n + 1) % 8], A = c1 > 1 ? .55 : (c0 > 1 ? .35 : .85);
    const y = c0 + (c1 - c0) * u + A * 4 * u * (1 - u) + (c0 > 1 && u < .3 ? 0 : 0), z = .42 + .05 * Math.sin(tt * 2), x = ((n % 2) ? .1 : -.1) * (1 - 2 * u) * .6 + (c0 > 1 ? 0 : 0);
    const k = sm(0, .6, HI.rt), bk = k < 1 ? (1 - k) : 0; P.ball.position.set(x * k, y * k + (.3 * bk), z * k + .35 * bk); P.ballM.rotation.x = tt * 5; P.ballM.rotation.z = tt * 3;
    const near = (a, w) => Math.max(0, 1 - Math.abs(a) / w); const uc = Math.min(u, 1 - u), kn = near(uc, .16) * k;
    const isH = c0 > 1.5 ? 1 : 0, isK = c0 > .5 && c0 < 1 ? 1 : 0, isF = !isH && !isK ? 1 : 0, ln = (n % 2) ? legR : legL, lo = (n % 2) ? legL : legR;
    ln.rotation.x += (-(isF ? .8 : 1.35) * kn * (isH ? 0 : 1) - ln.rotation.x) * e; lo.rotation.x += ((.1) - lo.rotation.x) * e; body.rotation.x += (-.14 * kn * isH + .04) * e;
    armL.rotation.z = .5 * e + Math.sin(tt * 3) * .1 * e; armR.rotation.z = -.5 * e - Math.sin(tt * 3) * .1 * e; armL.rotation.x = -.15 * e; armR.rotation.x = -.15 * e;
    body.position.y += Math.abs(Math.sin(tt * Math.PI)) * .03 * e;
  };

  /* --- 13. Casstiko en plataformas: Tetris de guata --- */
  IDM.tetris = (e, dt, t) => {
    /* boca abajo, cabeza arriba mirando la consola que sostiene con las dos manos frente a la cara, piernas dobladas hacia arriba */
    const rt = HI.rt, k = sm(.2, 1.1, rt), a = .95 * e; body.rotation.x = a; body.position.set(0, .22 * e, -.44 * Math.sin(a) * e); P.tet.visible = rt > .3;
    const ps = Math.max(0, 1 - k); P.tet.position.set(0, .5 + .35 * ps, 1.06 - .1 * ps); P.tet.rotation.set(-.45 + Math.sin(t * 1.7) * .02, 0, 0);
    const aw = -1.92 - .04 * Math.sin(t * 2.3); armL.rotation.x = armR.rotation.x = aw * e; armL.rotation.z = -.2 * e; armR.rotation.z = .2 * e;
    const kick = Math.sin(t * 3.2) * .3; legL.rotation.x = (2.35 - a + kick) * e; legR.rotation.x = (2.35 - a - kick) * e; legL.rotation.z = -.1 * e; legR.rotation.z = .1 * e; legL.scale.y = legR.scale.y = 1;
    P.tetT -= dt; if (P.tetT <= 0) { P.tetT = .3; tetStep(); }
  };
  function tetStep() {
    const G = P.tetG, W = 10, H = 14; if (!P.tetP) { P.tetP = { x: Math.floor(rn21() * (W - 1)), y: 0, c: 1 + Math.floor(rn21() * 5), w: 1 + Math.floor(rn21() * 3) }; }
    const p = P.tetP; let land = false; for (let i = 0; i < p.w; i++) { if (p.y + 1 >= H || G[p.x + i][p.y + 1]) land = true; }
    if (p.x + p.w > W) p.x = W - p.w; if (land) { for (let i = 0; i < p.w; i++) G[p.x + i][p.y] = p.c; P.tetP = null; if (G.some(c => c[1])) for (let i = 0; i < W; i++) G[i].fill(0); } else p.y++;
    const x = P.tetCv.getContext('2d'); x.fillStyle = '#9bbc0f'; x.fillRect(0, 0, 80, 56); x.fillStyle = '#0f380f'; const cw = 4;
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (G[i][j]) x.fillRect(20 + i * cw, 0 + j * cw, cw - 1, cw - 1);
    if (P.tetP) for (let i = 0; i < P.tetP.w; i++) x.fillRect(20 + (P.tetP.x + i) * cw, P.tetP.y * cw, cw - 1, cw - 1);
    x.strokeStyle = '#0f380f'; x.strokeRect(19, 0, W * cw + 1, 56); P.tetTx.needsUpdate = true;
  }

  /* mensajes en cola: si ya hay un modal abierto, el nuevo espera (salvo que lo abra un botón del propio modal) */
  let MCLK = 0; modal.addEventListener('click', () => { MCLK = performance.now(); }, true);
  { const _oq = openModal; openModal = function (html, wire) {
      if (modalOpen) { let inside = performance.now() - MCLK < 3000; try { const ev = window.event; if (ev && ev.target && ev.target.nodeType && modal.contains(ev.target)) inside = true; } catch (e) {}
        if (!inside) { whenFree(() => openModal(html, wire)); return; } }
      return _oq.apply(this, arguments); }; }

  /* RRUM en moto: tecla R (además de Ctrl) y botón en pantallas táctiles */
  { const fire = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ControlLeft', key: 'Control', bubbles: true }));
    addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !player.riding) return; if (e.target && e.target.closest && e.target.closest('input,select,textarea')) return; fire(); }, true);
    const rb = document.createElement('button'); rb.id = 'rrumBtn'; rb.type = 'button'; rb.textContent = 'RRUM'; rb.setAttribute('aria-label', 'Hacer rrum');
    rb.style.cssText = 'position:fixed;z-index:9;display:none;right:max(30px,env(safe-area-inset-right,0px));bottom:calc(138px + env(safe-area-inset-bottom,0px));width:62px;height:62px;border-radius:50%;background:#ffc21a;border:3px solid #14213d;box-shadow:0 4px 0 #14213d;font:700 13px/1 system-ui,sans-serif;color:#14213d;touch-action:none';
    rb.addEventListener('pointerdown', e => { e.preventDefault(); fire(); }); document.body.appendChild(rb);
    const _ue2 = updateExtras; updateExtras = function () { rb.style.display = (coarse && player.riding && !modalOpen && !player.ctl) ? 'block' : 'none'; return _ue2.apply(this, arguments); }; }
