  /* --- personaje (vestuarios intercambiables) --- */
  const player = { x: 0, z: 5.5, vx: 0, vz: 0, yaw: Math.PI, sp: 0, ph: 0, y: 0, vy: 0, air: false, jumps: 0, on: null, riding: false, warp: 0, gv: 0, safe: null, safeT: 0 };
  var CSC = 1, CHTEX = {}; const hero = new T.Group(); scene.add(hero);
  const body = new T.Group(); hero.add(body);
  const HM = c => new T.MeshToonMaterial({ color: c, gradientMap: grad });
  const mShirt = HM('#ff3b57'), mArm = HM('#ff3b57'), mPants = HM('#2d3a6b'), mShoe = HM('#fffaf0'), mHair = HM('#2a2230'), mSkin = HM('#f1c59b');
  const torso = mesh(new T.CylinderGeometry(.34, .42, .74, 18), mShirt, body, 0, .78, 0);
  const headM = sph(.37, mSkin, body, 0, 1.42, 0, 18, 14);
  /* peinado de Bastián: laterales y nuca rapados, copete texturizado hacia arriba y flequillo suave hacia adelante */
  const mFade = HM('#4b3f3f'), hair = new T.Group(), hairQ = new T.Group(); body.add(hair); hair.add(hairQ);
  mesh(new T.SphereGeometry(.392, 18, 10, 0, TAU, 0, Math.PI * .40), mHair, hair, 0, 1.43, -.03);
  mesh(new T.SphereGeometry(.382, 20, 8, Math.PI / 2 + .85, TAU - 1.7, Math.PI * .38, Math.PI * .22), mFade, hair, 0, 1.43, -.03);
  { const a = mesh(new T.SphereGeometry(.3, 14, 10), mHair, hairQ, 0, 1.77, .05); a.scale.set(1.12, .62, 1.05); a.rotation.x = -.12;
    const b = mesh(new T.SphereGeometry(.2, 12, 8), mHair, hairQ, 0, 1.69, .27); b.scale.set(1.55, .55, .8); b.rotation.x = .35;
    [-1, 1].forEach(sd => { const c = mesh(new T.SphereGeometry(.13, 10, 8), mHair, hairQ, sd * .2, 1.64, .22); c.scale.set(1, .65, 1.1); }); }
  const eyeM = [sph(.055, '#14213d', body, -.14, 1.4, .33, 8, 6), sph(.055, '#14213d', body, .14, 1.4, .33, 8, 6)];
  const mkLimb = (r, h, mat, x, y) => { const g = new T.Group(); g.position.set(x, y, 0); const geo = new T.CylinderGeometry(r, r, h, 8); geo.translate(0, -h / 2, 0); const m = new T.Mesh(geo, mat); m.castShadow = true; g.add(m); body.add(g); return g; };
  const armL = mkLimb(.085, .55, mArm, -.45, 1.08), armR = mkLimb(.085, .55, mArm, .45, 1.08);
  const legL = mkLimb(.11, .42, mPants, -.17, .44), legR = mkLimb(.11, .42, mPants, .17, .44);
  [legL, legR].forEach(l => { const s = new T.Mesh(new T.BoxGeometry(.24, .13, .34), mShoe); s.position.set(0, -.4, .05); s.castShadow = true; l.add(s); });
  const acc = {}, ext = {};
  const AG = k => { const g = new T.Group(); g.visible = false; body.add(g); acc[k] = g; return g; };
  const helmet = new T.Group(); helmet.visible = false; body.add(helmet);
  const MBK = HM('#15171f'), MJ = new T.MeshToonMaterial({ color: '#17181f', gradientMap: grad, side: T.DoubleSide });
  /* Deportista */
  { const g = AG('band'); const t = mesh(new T.TorusGeometry(.355, .045, 8, 22), '#ff3b3b', g, 0, 1.55, 0); t.rotation.x = Math.PI / 2; }
  { const g = AG('num'); const nt = ctex(320, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(236, 700); x.lineWidth = 10; x.strokeStyle = 'rgba(20,33,61,.55)'; x.strokeText('11', w / 2, h / 2 + 10); x.fillText('11', w / 2, h / 2 + 10); x.restore(); }); const tl = .66 / .385, nm = new T.Mesh(new T.CylinderGeometry(.357, .413, .5, 24, 1, true, -tl / 2, tl), new T.MeshBasicMaterial({ map: nt, transparent: true, side: T.FrontSide, depthWrite: false })); nm.position.set(0, .9, 0); g.add(nm); ext.shorts = [legL, legR].map(l => { const c = cyl(.13, .135, .24, '#14213d', l, 0, -.12, 0, 10); c.visible = false; return c; }); }
  /* Constructor */
  { const g = AG('vest'); const vr = y => .42 - (y - .41) / .74 * .08; cyl(vr(1.1) + .03, vr(.46) + .03, .64, '#ff8a1f', g, 0, .78, 0, 14); cyl(vr(.72) + .036, vr(.72) + .04, .08, '#e9eef7', g, 0, .66, 0, 14); cyl(vr(.94) + .036, vr(.94) + .04, .08, '#e9eef7', g, 0, .92, 0, 14); }
  { const g = AG('hardhatW'); mesh(new T.SphereGeometry(.43, 18, 10, 0, TAU, 0, Math.PI * .43), '#f6f8fb', g, 0, 1.42, -.02); cyl(.47, .47, .05, '#f6f8fb', g, 0, 1.52, .02, 22); cyl(.1, .1, .5, '#e3e8f0', g, 0, 1.78, -.02, 8).rotation.x = Math.PI / 2; }
  { const g = AG('hardhat'); mesh(new T.SphereGeometry(.43, 18, 10, 0, TAU, 0, Math.PI * .43), '#ffd21f', g, 0, 1.42, -.02); cyl(.47, .47, .05, '#ffd21f', g, 0, 1.52, .02, 22); const pc = new T.Group(); pc.position.set(.05, 1.93, .02); pc.rotation.set(1.32, 0, .22); g.add(pc);
    cyl(.06, .06, .62, '#ffc21a', pc, 0, 0, 0, 6); cyl(.062, .062, .09, '#c9ced8', pc, 0, -.33, 0, 10); cyl(.06, .06, .12, '#ff8fb3', pc, 0, -.42, 0, 10);
    mesh(new T.ConeGeometry(.06, .17, 6), '#e8c48a', pc, 0, .395, 0); mesh(new T.ConeGeometry(.026, .07, 6), '#1b1d24', pc, 0, .515, 0); }
  /* Administrativo: polo piqué (cuello + tapa de botones + mangas cortas) y pantalón cargo */
  { const g = AG('polo'); const t = mesh(new T.TorusGeometry(.33, .05, 8, 24), '#4a74c4', g, 0, 1.15, 0); t.rotation.x = Math.PI / 2;
    [-1, 1].forEach(sd => { const f = box(.17, .045, .13, '#4a74c4', g, sd * .1, 1.13, .33); f.rotation.set(.35, sd * -.5, sd * .22); });
    box(.07, .26, .03, '#e9eef7', g, 0, .99, .385).rotation.x = -.06; [1.07, .97, .87].forEach(y => sph(.017, '#9fb3d1', g, 0, y, .404, 6, 5)); }
  ext.sleevesP = [armL, armR].map(a => { const c = cyl(.108, .108, .26, '#1f3358', a, 0, -.13, 0, 10); c.visible = false; return c; });
  ext.cargoP = [legL, legR].map((l, i) => { const sd = i ? 1 : -1, c = new T.Group(); l.add(c); c.visible = false; box(.06, .17, .19, '#7aa5d1', c, sd * .12, -.2, .02); box(.065, .05, .2, '#6c97c4', c, sd * .122, -.13, .02); sph(.018, '#9fb3d1', c, sd * .155, -.13, .02, 6, 5); box(.225, .035, .225, '#6c97c4', c, 0, -.405, 0); return c; });
  /* Cerrajero: gorra plana, delantal burdeos y llave dorada en el pecho */
  { const g = AG('flatcap'); mesh(new T.SphereGeometry(.42, 18, 10, 0, TAU, 0, Math.PI * .42), '#3b3f4d', g, 0, 1.45, -.02); cyl(.46, .46, .06, '#2d303b', g, 0, 1.5, -.02, 22); const br = box(.5, .05, .24, '#2d303b', g, 0, 1.5, .42); br.rotation.x = .12; }
  { const g = AG('keyE'); const et = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.strokeStyle = '#ffd23f'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.arc(128, 76, 46, 0, 7); x.stroke(); x.beginPath(); x.moveTo(128, 122); x.lineTo(128, 226); x.stroke(); x.fillRect(128, 176, 52, 20); x.fillRect(128, 206, 36, 20); });
    const m = new T.Mesh(new T.PlaneGeometry(.34, .34), new T.MeshBasicMaterial({ map: et, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(0, .92, .4); g.add(m);
    box(.56, .66, .06, '#7a2438', g, 0, .74, .395).rotation.x = .02; [-1, 1].forEach(sd => { box(.07, .1, .05, '#5c1a2b', g, sd * .2, 1.07, .37); box(.07, .035, .7, '#5c1a2b', g, sd * .2, 1.165, .0); box(.07, .45, .04, '#5c1a2b', g, sd * .2, .94, -.35); }); box(.5, .09, .08, '#5c1a2b', g, 0, .44, .41); }
  /* Motoquero: casco integral negro, visera gris clara, chaqueta sin mangas abierta, guantes, botas */
  { const g = AG('fullhelmet'); mesh(new T.SphereGeometry(.47, 20, 14), '#15171f', g, 0, 1.42, -.02);
    const vz = new T.MeshToonMaterial({ color: '#c9d2de', gradientMap: grad, transparent: true, opacity: .93 }); mesh(new T.SphereGeometry(.485, 18, 10, -.85, 1.7, 1.0, .95), vz, g, 0, 1.42, -.02).rotation.y = Math.PI / 2 - .0;
    box(.34, .13, .2, '#15171f', g, 0, 1.13, .32); }
  { const g = AG('jacket'); const geo = new T.CylinderGeometry(.375, .455, .76, 20, 1, true, .62, TAU - 1.24); mesh(geo, MJ, g, 0, .78, 0);
    [-1, 1].forEach(sd => { const e = box(.05, .74, .05, '#2a2c38', g, sd * .262, .78, .372); e.rotation.y = sd * .62; e.castShadow = false; }); box(.7, .08, .6, '#17181f', g, 0, 1.13, -.02).castShadow = false; }
  ext.sleevesW = [armL, armR].map(a => { const c = cyl(.105, .105, .24, '#ffffff', a, 0, -.12, 0, 10); c.visible = false; return c; });
  ext.gloves = [armL, armR].map(a => { const c = new T.Group(); a.add(c); c.visible = false; cyl(.11, .1, .16, '#15171f', c, 0, -.47, 0, 10); sph(.115, '#15171f', c, 0, -.57, .02, 10, 8); return c; });
  ext.boots = [legL, legR].map(l => { const c = cyl(.14, .15, .3, '#3a2415', l, 0, -.28, 0, 10); c.visible = false; return c; });
  /* Motero full parche: chaqueta con el parche del club en la espalda (sin casco ni guantes) */
  /* parche del club: escudo dibujado (alas, moto y rayos), sin texto */
  function drawPatch(x, w, h) {
    x.clearRect(0, 0, w, h); const G = '#e0a824', G2 = '#f3cc55', D = '#0e1118';
    const shield = (k) => { x.beginPath(); x.moveTo(128 - 108 * k, 24 + (1 - k) * 60); x.quadraticCurveTo(128, 6 + (1 - k) * 60, 128 + 108 * k, 24 + (1 - k) * 60); x.lineTo(128 + 108 * k, 150); x.quadraticCurveTo(128 + 108 * k, 222 - (1 - k) * 40, 128, 258 - (1 - k) * 50); x.quadraticCurveTo(128 - 108 * k, 222 - (1 - k) * 40, 128 - 108 * k, 150); x.closePath(); };
    shield(1); x.fillStyle = D; x.fill(); x.lineJoin = 'round'; x.strokeStyle = G; x.lineWidth = 9; x.stroke();
    shield(.93); x.strokeStyle = G2; x.lineWidth = 2.5; x.stroke();
    x.save(); x.translate(0, -22);
    const feather = (ox, oy, len, ang, wd, col) => { x.save(); x.translate(ox, oy); x.rotate(ang); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .5, -wd, len, -wd * .15); x.quadraticCurveTo(len * .55, wd * .45, 0, 0); x.fill(); x.restore(); };
    [1, -1].forEach(s => { x.save(); x.translate(128, 0); x.scale(s, 1);
      for (let i = 0; i < 8; i++) feather(-14 - i * 6, 142 - i * 4.5, 34 + i * 3.6, Math.PI + .03 + i * .06, 13, i % 2 ? G : G2);
      for (let i = 0; i < 5; i++) feather(-16 - i * 8, 146 - i * 3, 30 + i * 3, Math.PI - .28 + i * .05, 10, i % 2 ? G2 : G);
      x.restore(); });
    /* moto */
    x.strokeStyle = G; x.fillStyle = G; x.lineCap = 'round'; x.lineJoin = 'round';
    [[90, 184], [166, 184]].forEach(([cx, cy]) => { x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); });
    x.lineWidth = 6; x.beginPath(); x.moveTo(90, 184); x.lineTo(112, 156); x.lineTo(138, 160); x.lineTo(166, 184); x.stroke();
    x.beginPath(); x.moveTo(150, 128); x.lineTo(160, 160); x.lineTo(166, 184); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(144, 126); x.lineTo(164, 124); x.stroke();
    x.beginPath(); x.ellipse(128, 146, 24, 10, -.12, 0, 7); x.fill(); x.fillRect(96, 140, 24, 7); x.fillRect(114, 160, 30, 18);
    x.lineWidth = 5; x.beginPath(); x.moveTo(112, 176); x.lineTo(78, 182); x.stroke();
    /* rayos */
    [1, -1].forEach(s => { x.save(); x.translate(128, 0); x.scale(s, 1); x.fillStyle = G2; x.beginPath(); x.moveTo(-74, 150); x.lineTo(-88, 182); x.lineTo(-78, 182); x.lineTo(-88, 216); x.lineTo(-58, 172); x.lineTo(-70, 172); x.lineTo(-62, 150); x.closePath(); x.fill(); x.restore(); });
    x.restore(); x.fillStyle = G2; [[128, 52, 9], [96, 62, 6], [160, 62, 6]].forEach(([cx, cy, r]) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); });
  }
  const patchTex = ctex(256, 270, drawPatch);
  { const g = AG('patch'); const rm = .42, tl = (.74 * 256 / 270) / rm, m = new T.Mesh(new T.CylinderGeometry(.382, .462, .74, 28, 1, true, Math.PI - tl / 2, tl), new T.MeshBasicMaterial({ map: patchTex, transparent: true, side: T.FrontSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(0, .78, 0); g.add(m); }
  /* Bandana negra con calavera blanca sobre la boca (Motero) */
  { const g = AG('bandana'); const sk = ctex(512, 240, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f4f4f4'; x.strokeStyle = '#f4f4f4';
      x.beginPath(); x.moveTo(256, 26); x.bezierCurveTo(226, 30, 214, 58, 224, 84); x.lineTo(256, 104); x.lineTo(288, 84); x.bezierCurveTo(298, 58, 286, 30, 256, 26); x.fill();
      x.fillStyle = '#0c0d12'; x.beginPath(); x.ellipse(240, 74, 9, 15, .3, 0, 7); x.fill(); x.beginPath(); x.ellipse(272, 74, 9, 15, -.3, 0, 7); x.fill(); x.beginPath(); x.moveTo(256, 84); x.lineTo(250, 100); x.lineTo(262, 100); x.closePath(); x.fill();
      x.fillStyle = '#f4f4f4'; x.lineWidth = 4; [[120, 108, 3], [392, 108, -3]].forEach(([cx, cy, d]) => { x.beginPath(); x.moveTo(cx, cy - 14); x.quadraticCurveTo(cx + d * 40, cy + 6, cx + d * 82, cy + 40); x.lineTo(cx + d * 70, cy + 62); x.quadraticCurveTo(cx + d * 28, cy + 36, cx, cy + 22); x.closePath(); x.fill(); });
      const row = (y0, hh, n, wd) => { const tw = wd / n; for (let i = 0; i < n; i++) { x.beginPath(); const rx = 256 - wd / 2 + i * tw + 3, rw = tw - 6, r = 7; x.moveTo(rx + r, y0); x.arcTo(rx + rw, y0, rx + rw, y0 + hh, r); x.arcTo(rx + rw, y0 + hh, rx, y0 + hh, r); x.arcTo(rx, y0 + hh, rx, y0, r); x.arcTo(rx, y0, rx + rw, y0, r); x.fill(); } };
      x.beginPath(); x.moveTo(150, 120); x.quadraticCurveTo(256, 108, 362, 120); x.lineTo(362, 128); x.lineTo(150, 128); x.closePath(); x.fill();
      row(130, 42, 8, 212); row(178, 40, 8, 212); });
    const bm = new T.MeshToonMaterial({ color: '#101117', gradientMap: grad, side: T.DoubleSide }); mesh(new T.SphereGeometry(.381, 28, 6, 0, TAU, 1.78, .78), bm, g, 0, 1.42, -.01);
    const th = 2.0, tl2 = 1.5; const fm = new T.Mesh(new T.SphereGeometry(.385, 28, 8, Math.PI / 2 - tl2 / 2 + .0, tl2, 1.8, .74), new T.MeshBasicMaterial({ map: sk, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); fm.position.set(0, 1.42, -.01); g.add(fm); fm.rotation.y = 0; }
  /* emblema de tijeras (Cortalinks) */
  { const g = AG('scissorsE'); const et = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = 16; x.beginPath(); x.moveTo(60, 200); x.lineTo(196, 56); x.moveTo(196, 200); x.lineTo(60, 56); x.stroke(); x.lineWidth = 14; x.beginPath(); x.arc(70, 212, 26, 0, 7); x.stroke(); x.beginPath(); x.arc(186, 212, 26, 0, 7); x.stroke(); x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill(); });
    const m = new T.Mesh(new T.PlaneGeometry(.34, .34), new T.MeshBasicMaterial({ map: et, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(0, .9, .4); g.add(m); }
  /* Ingeniero: cinturón con hebilla redonda */
  { const g = AG('belt'); const t = mesh(new T.TorusGeometry(.415, .05, 8, 24), '#16171d', g, 0, .5, 0); t.rotation.x = Math.PI / 2; const bk = cyl(.085, .085, .05, '#d7dbe4', g, 0, .5, .44, 18); bk.rotation.x = Math.PI / 2; cyl(.045, .045, .06, '#8e95a6', g, 0, .5, .445, 14).rotation.x = Math.PI / 2; }
  /* Músico: gorra al revés, audífonos grandes, cadena, pantalón holgado, zapatillas blanco y negro */
  { const g = AG('capback'); mesh(new T.SphereGeometry(.415, 18, 10, 0, TAU, 0, Math.PI * .5), '#15171f', g, 0, 1.47, -.02); const br = box(.5, .045, .3, '#15171f', g, 0, 1.52, -.5); br.rotation.x = -.12; cyl(.43, .43, .06, '#15171f', g, 0, 1.48, -.02, 18); }
  { const g = AG('bigphones'); const t = mesh(new T.TorusGeometry(.47, .055, 8, 22, Math.PI), '#15171f', g, 0, 1.4, 0); [-1, 1].forEach(sd => { const c = cyl(.19, .19, .15, '#15171f', g, sd * .47, 1.38, 0, 16); c.rotation.z = Math.PI / 2; const r = cyl(.13, .13, .17, '#2c303c', g, sd * .475, 1.38, 0, 14); r.rotation.z = Math.PI / 2; }); }
  { const g = AG('chain'); const N = 15; for (let k = 0; k < N; k++) { const u = (k / (N - 1)) * 2 - 1, x = u * .27, y = 1.13 - .3 * (1 - u * u), z = Math.sqrt(Math.max(.02, .415 * .415 - x * x)) + .02; const l = mesh(new T.TorusGeometry(.04, .014, 5, 10), '#c3c9d6', g, x, y, z); l.rotation.set(k % 2 ? Math.PI / 2 : 0, Math.atan2(x, z) * 1 + (k % 2 ? 0 : 0), 0); l.rotation.y += k % 2 ? Math.PI / 2 : 0; } }
  ext.sleevesR = [armL, armR].map(a => { const c = cyl(.105, .105, .22, '#e8283c', a, 0, -.11, 0, 10); c.visible = false; return c; });
  ext.baggy = [legL, legR].map(l => { const c = cyl(.18, .205, .5, '#3a66c9', l, 0, -.2, 0, 12); c.visible = false; return c; });
  ext.soles = [legL, legR].map(l => { const c = box(.27, .06, .39, '#15171f', l, 0, -.465, .05); c.visible = false; const d = box(.1, .1, .1, '#15171f', l, 0, -.4, .2); d.visible = false; c.userData.d = d; return c; });
  ext.solesD = [legL, legR].map(l => l.children[l.children.length - 1]);
  const stripeTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); x.fillStyle = '#e8283c'; x.fillRect(0, 0, 256, 8); x.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) x.fillRect(i * 21.33 + 9, 0, 3.4, 8); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 2; return t; })();
  const CHARS = [
    { id: 'depor', name: 'Deportista', sub: 'Camiseta, short y cinta', dot: '#19b8a6', shirt: '#19b8a6', arms: '#f1c59b', pants: '#f1c59b', shoes: '#ff6b3d', hair: '#2a2230', acc: ['band', 'shorts', 'num'], how: '' },
    { id: 'moto', name: 'Motoquero', sub: 'Casco integral, chaqueta y botas', dot: '#ffc21a', shirt: '#ffffff', arms: '#f1c59b', pants: '#4d6d8f', shoes: '#3a2415', hair: '#2a2230', acc: ['fullhelmet', 'jacket', 'sleevesW', 'gloves', 'boots'], how: 'Completa la pista del cielo de la isla (hasta el final)' },
    { id: 'ingeniero', name: 'Ingeniero', sub: 'Camisa rosa y cinturón', dot: '#f08fb0', shirt: '#f4b6c9', arms: '#f4b6c9', pants: '#1c1f2a', shoes: '#14161f', hair: '#4a3022', acc: ['belt'], how: 'Visita 2 proyectos (abre sus enlaces)' },
    { id: 'musico', name: 'Músico', sub: 'Polera a rayas, gorra y cadena', dot: '#e8283c', shirt: '#e8283c', stripes: true, arms: '#f1c59b', pants: '#3a66c9', shoes: '#ffffff', hair: '#2a2230', acc: ['capback', 'chain', 'sleevesR', 'baggy', 'soles'], how: 'Gana 100 puntos en una canción del escenario (Mundo Música)' },
    { id: 'motero', name: 'Motero full parche', sub: 'Chaqueta con el parche del club en la espalda', dot: '#e9b824', shirt: '#ffffff', arms: '#f1c59b', pants: '#4d6d8f', shoes: '#3a2415', hair: '#2a2230', acc: ['jacket', 'patch', 'sleevesW', 'boots', 'bandana'], how: 'Suma 3.500 puntos en trucos en el Motódromo y cruza la meta' },
    { id: 'cortador', name: 'Cortalinks', sub: 'Sudadera turquesa con tijeras y gorra', dot: '#18c7c7', shirt: '#14b3b8', arms: '#14b3b8', pants: '#1f2638', shoes: '#ffffff', hair: '#2a2230', acc: ['capback', 'scissorsE'], how: 'Gana el Caza-enlaces del Acortador (20 eslabones)' },
    { id: 'obra', name: 'Constructor', sub: 'Casco y chaleco reflectante', dot: '#ff8a1f', shirt: '#5b7fa8', arms: '#5b7fa8', pants: '#b99a63', shoes: '#6b4a2b', hair: '#3a2a20', acc: ['vest', 'hardhat'], how: 'Apila 20 ductos en pie con la grúa (mapa Obra EDPs)' },
    { id: 'admin', name: 'Administrativo', sub: 'Casco blanco, polo azul marino y pantalón cargo celeste', dot: '#1f3a6b', shirt: '#1f3358', arms: '#f1c59b', pants: '#8fb8e0', shoes: '#4a2c17', hair: '#3a2a20', acc: ['hardhatW', 'polo', 'sleevesP', 'cargoP'], how: 'Completa la obra de la isla (EDPs)' },
    { id: 'cerrajero', name: 'Cerrajero', sub: 'Gorra plana, delantal burdeos y llave dorada', dot: '#8a2a44', shirt: '#e9dcc6', arms: '#e9dcc6', pants: '#2c3140', shoes: '#1a1c24', hair: '#2a2230', acc: ['flatcap', 'keyE'], how: 'Descifra 5 combinaciones en la Bóveda' }
  ];
  let charIdx = 0;
  function refreshLook() {
    const c = CHARS[charIdx];
    Object.keys(acc).forEach(k => { acc[k].visible = c.acc.includes(k); });
    Object.keys(ext).forEach(k => ext[k].forEach(m => { m.visible = c.acc.includes(k === 'solesD' ? 'soles' : k); }));
    hair.visible = !c.acc.includes('hardhat') && !c.acc.includes('hardhatW') && !c.acc.includes('fullhelmet') && !c.bald; eyeM.forEach(m => { m.visible = !c.noEyes; }); headM.scale.set(c.hs ? c.hs[0] : 1, c.hs ? c.hs[1] : 1, c.hs ? c.hs[2] : 1); headM.position.y = 1.42 + (c.hs ? (c.hs[1] - 1) * .3 : 0); hairQ.visible = false; /* se quitó el mechón superior (segunda capa de pelo) */ helmet.visible = false;
  }
  function setChar(i, quiet) {
    try { if (!window.__allowAllChars && CHARS[i] && !PROG.unl[CHARS[i].id]) i = Math.max(0, CHARS.findIndex(q => PROG.unl[q.id])); } catch (e) {}
    charIdx = i; const c = CHARS[i];
    mSkin.color.set(c.skin || '#f1c59b'); CSC = c.scale || 1;
    if (c.stripes) { mShirt.map = stripeTex; mShirt.color.set('#ffffff'); } else if (CHTEX[c.id]) { mShirt.map = CHTEX[c.id]; mShirt.color.set('#ffffff'); } else { mShirt.map = null; mShirt.color.set(c.shirt); } mShirt.needsUpdate = true;
    mArm.color.set(c.arms); mPants.color.set(c.pants); mShoe.color.set(c.shoes); mHair.color.set(c.hair); mFade.color.set(c.hair).lerp(mSkin.color, .42);
    refreshLook(); try { localStorage.setItem('isla-char', c.id); } catch (e) {}
    if (!quiet) { burst(V(player.x, player.y + 1, player.z), 14, 4); toast('Ahora eres: ' + c.name); }
  }
