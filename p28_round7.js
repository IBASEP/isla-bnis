  /* =====================================================================
     RONDA P7: lugares desde el Centro de mundos, bonus, poderes, etc.
     ===================================================================== */
  /* los mapas aparecen en «Lugares» desde que se llega a los portales (final de Mi historia) */
  setInterval(() => {
    if (W !== WH || player.warp) return;
    let near = false; PORTALS.forEach(po => { if (po.w === WH && po.to !== 'isla' && Math.hypot(po.x - player.x, po.z - player.z) < 24) near = true; });
    if (!near) return;
    let any = false;
    [WM, WB, WU, WE].forEach(Wn => { if (!PROG.disc['w:' + Wn.id]) { PROG.disc['w:' + Wn.id] = true; any = true; } });
    if (!PROG.disc.valle) { PROG.disc.valle = true; any = true; }
    if (any) { saveProg(); refreshPlaces(); toast('Nuevos lugares en el menú «Lugares»: los mapas de la cúpula del Jardín Botánico'); }
  }, 600);

  /* =====================================================================
     charcos, trampolines morados y los 3 BONUS (estilo Kid Klown de la SNES)
     ===================================================================== */
  {
    const C = CITY, cg = C.g, gnd = C.gnd, ST = C.ST, rnd = Math.random;
    const BON = (() => { try { return JSON.parse(localStorage.getItem('isla-bonus') || '{}'); } catch (e) { return {}; } })();
    const saveBon = () => { try { localStorage.setItem('isla-bonus', JSON.stringify(BON)); } catch (e) {} };
    C.BON = BON;
    /* ---------- 5 charcos repartidos por el valle (uno de ellos lleva al bonus 1) ---------- */
    const PUD = [{ x: 0, z: -6, r: 4.1, y: .9, fountain: true }];
    { const srt = (() => { let s = 20261212; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); let tries = 0;
      while (PUD.length < 5 && tries++ < 600) { const q = C.rndOpen(0); if (Math.hypot(q[0], q[1]) < 45 || PUD.some(p => Math.hypot(p.x - q[0], p.z - q[1]) < 70)) continue; if (!C.free(q[0], q[1], .05, 20)) continue; C.take(q[0], q[1], .05); PUD.push({ x: q[0], z: q[1], r: 2.7, y: .6 }); }
      const sp = PUD[2] || PUD[PUD.length - 1]; sp.special = true; }
    const puddleMat = new T.MeshBasicMaterial({ color: '#59c2f5', transparent: true, opacity: .85, depthWrite: false }), rimMat = new T.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: .9, depthWrite: false });
    PUD.forEach(p => {
      if (p.fountain) return;
      const g = new T.Group(); g.position.set(p.x, .06, p.z); cg.add(g); p.g = g;
      const d = new T.Mesh(new T.CircleGeometry(p.r, 30), puddleMat); d.rotation.x = -Math.PI / 2; g.add(d);
      const r1 = new T.Mesh(new T.RingGeometry(p.r * .92, p.r, 30), rimMat); r1.rotation.x = -Math.PI / 2; r1.position.y = .01; g.add(r1);
      p.rip = [0, 1].map(k => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .02; g.add(m); return m; });
    });
    C.PUD = PUD;
    /* secreto de la antena: 5 saltos seguidos sobre la luz roja del rascacielos más alto revelan en el GPS las hojas y los objetos de los bonus */
    C.radarX = C.radarX || []; C.radarX.push((dot, edge) => { if (!BON.gps) return; W2.coins.forEach(c => { if (!c.got) dot(c.x, c.z, '#ffffff', 2.2); });
      const sp = PUD.find(q => q.special); if (sp) edge(sp.x, sp.z, '#59c2f5'); const pp = PURP.find(q => q.special2); if (pp) edge(pp.x, pp.z, '#b04bff'); const bm = C.cre.find(q => q.bonus && q.state === 'on'); if (bm) edge(bm.x, bm.z, '#2b3d99'); });
    const EGGS = { n: 0, t: 0 };
    W2.tick.push((t, dt) => { if (BON.gps || !C.EGG || modalOpen || C.bonusOn) return; EGGS.t -= dt; if (EGGS.t <= 0) EGGS.n = 0;
      const eg = eggPrevAir && !player.air && !player.riding && (C.EGGS || [C.EGG]).find(E => Math.hypot(player.x - E.x, player.z - E.z) < .95 && player.y > E.y - .6 && player.y < E.y + 1.5); if (eg) { EGGS.n++; EGGS.t = 9; if (window.S6) S6.pick && S6.pick(); burst(V(eg.x, eg.y + .5, eg.z), 8 + EGGS.n * 4, 4);
        if (EGGS.n >= 5) { BON.gps = 1; saveBon(); try { suitFanfare(); } catch (e) {} burst(V(eg.x, eg.y + 1, eg.z), 50, 9); toastL('★ ¡Secreto descubierto! Tu GPS ahora muestra las hojas y los objetos de los bonus', 7000); } }
      eggPrevAir = player.air; });
    let eggPrevAir = false;
    /* ---------- 5 trampolines morados (uno lleva al bonus 2 si caes sobre él desde muy alto) ---------- */
    const PURP = [];
    { const cand = C.PADS.map((p, i) => ({ p, i })).filter(o => o.p.y === 0 && C.BLD.some(b => Math.abs(b.cx - o.p.tx) < .5 && Math.abs(b.cz - o.p.tz) < .5 && b.h >= 20)); let s = 777; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
      cand.sort(() => rr() - .5); const pick = []; cand.forEach(o => { if (pick.length < 5 && pick.every(q => Math.hypot(q.p.x - o.p.x, q.p.z - o.p.z) > 55)) pick.push(o); });
      pick.forEach((o, k) => { const p = o.p; p.purple = true; if (k === 1) p.special2 = true; PURP.push(p);
        const g = new T.Group(); g.position.set(p.x, p.y + .45, p.z); cg.add(g); const d = new T.Mesh(new T.CylinderGeometry(1.95, 1.95, .08, 28), new T.MeshBasicMaterial({ color: '#8a2cff' })); g.add(d);
        const rg = new T.Mesh(new T.TorusGeometry(1.95, .09, 6, 30), new T.MeshBasicMaterial({ color: '#e7c8ff' })); rg.rotation.x = Math.PI / 2; rg.position.y = .05; g.add(rg);
        const st = new T.Mesh(new T.ConeGeometry(.5, .06, 5), new T.MeshBasicMaterial({ color: '#ffe14a' })); st.position.y = .08; g.add(st); p.pg = g; }); }
    C.PURP = PURP;
    /* ---------- detección: caer dentro del charco / caer en el trampolín desde muy alto ---------- */
    let lastStand = 0, minVy = 0, lastPad = null; C.setStand = v => { lastStand = v; };
    const prev = { air: false, y: 0, vy: 0, x: 0, z: 0 }; let airMax = -1e9, bCd = 3;
    const inBonus = () => !!C.bonusOn;
    W2.tick.push((t, dt) => {
      PUD.forEach((p, i) => { if (!p.rip) return; p.rip.forEach((m, k) => { const u = ((t * .5 + k * .5 + i * .17) % 1); m.scale.setScalar(p.r * (.25 + u * .7)); m.material.opacity = .55 * (1 - u); }); });
      PURP.forEach((p, i) => { if (p.pg) { p.pg.children[2].rotation.y = t * 2; const k = 1 + Math.sin(t * 4 + i) * .04; p.pg.scale.set(k, 1, k); } });
      if (inBonus() || modalOpen) { prev.air = player.air; return; }
      bCd -= dt;
      if (player.air) airMax = Math.max(airMax, player.y); else if (!player.air) { if (!prev.air) airMax = -1e9; }
      /* aterrizaje en un charco */
      if (prev.air && !player.air && !player.riding && bCd <= 0) {
        for (const p of PUD) { if (Math.hypot(player.x - p.x, player.z - p.z) < p.r * .98 && player.y < p.y + .8) { if (p.special && airMax > .3) { splashPuddle(p, true); setTimeout(() => startBonus(1), 450); bCd = 5; } else if (airMax > .3) { splashPuddle(p, false); } break; } }
      }
      /* caída sobre el trampolín morado especial: desde más alto que un doble salto, sin haber rebotado antes en él mismo */
      if (!player.riding && player.vy > 20) { for (const p of C.PADS) { if (p.cd > .5 && Math.hypot(player.x - p.x, player.z - p.z) < 2.9 && Math.abs(player.y - p.y) < 2.2) {
        if (p.special2 && bCd <= 0 && minVy < -9 && lastPad !== p && airMax - p.y > 9) { airMax = -1e9; bCd = 5; lastPad = p; burst(V(p.x, p.y + 1, p.z), 30, 8); setTimeout(() => startBonus(2), 350); } else if (lastPad !== p) { lastPad = p; } break; } } }
      if (player.air && player.vy < 0) minVy = Math.min(minVy, player.vy); if (player.vy > 20) minVy = 0;
      if (!player.air) { airMax = -1e9; if (!prev.air) { lastStand = player.y; lastPad = null; } }
      prev.air = player.air; prev.y = player.y; prev.vy = player.vy; prev.x = player.x; prev.z = player.z;
    });
    function splashPuddle(p, big) { burst(V(player.x, player.y + .3, player.z), big ? 34 : 16, big ? 8 : 5); for (let k = 0; k < 8; k++) CITY.puff && CITY.puff(player.x + Math.cos(k) * 1.4, player.y, player.z + Math.sin(k) * 1.4, false, '#bfefff'); if (window.S6) { S6.splat && S6.splat(); S6.puff && S6.puff(); } if (!big) toast('¡Chap! 💦'); }
    CITY.dbgSplash = splashPuddle;

    /* ---------- motor de bonus en 3D: escena y renderizador propios, con los personajes originales ---------- */
    const wrap = document.createElement('div'); wrap.id = 'bonusWrap'; wrap.hidden = true; wrap.innerHTML = '<canvas id="bonusCv"></canvas><div id="bonusHud"></div><div id="bonusProg"><i></i></div><button type="button" id="bonusExit">Salir del bonus</button><div id="bonusMsg"></div><div id="bonusGlove">🥊</div>'; document.body.appendChild(wrap);
    { const st = document.createElement('style'); st.textContent = '#bonusWrap{position:fixed;inset:0;z-index:70;background:#05030f;opacity:0;transition:opacity .6s;touch-action:none;user-select:none;-webkit-user-select:none}#bonusWrap.on{opacity:1}#bonusWrap[hidden]{display:none}#bonusCv{position:absolute;inset:0;width:100%;height:100%;display:block}#bonusHud{position:absolute;left:0;right:0;top:max(10px,env(safe-area-inset-top,0px));text-align:center;font:800 clamp(15px,3.4vw,22px)/1.2 var(--display,system-ui);color:#fff;text-shadow:0 2px 0 #14213d,0 0 8px #000;pointer-events:none;padding:0 12px}#bonusHud small{display:block;font:600 clamp(12px,2.6vw,15px) system-ui;color:#ffe9a0}#bonusExit{position:absolute;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2;min-height:38px;padding:0 14px;border-radius:999px;border:3px solid #14213d;background:#fff8e7;color:#14213d;font:700 13px system-ui;cursor:pointer}#bonusMsg{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(90vw,520px);text-align:center;font:900 clamp(26px,6vw,46px)/1.1 var(--display,system-ui);color:#fff;text-shadow:0 3px 0 #14213d,0 0 14px #000;pointer-events:none}#bonusProg{position:absolute;right:10px;top:15%;height:70%;width:7px;border-radius:5px;background:rgba(0,0,0,.35);pointer-events:none}#bonusProg i{position:absolute;left:-4px;width:15px;height:15px;border-radius:50%;background:#ffd23f;border:2px solid #14213d;top:0}#bonusGlove{position:absolute;left:0;top:0;font-size:56px;line-height:1;pointer-events:none;display:none;transform:translate(-30%,-30%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))}#bonusWrap.m3{cursor:none}#bonusWrap.m3 #bonusGlove{display:block}#bonusWrap.m3 #bonusProg{display:none}#cv{transition:filter .6s}body.bonusBlur #cv{filter:blur(16px) saturate(1.6)}'; document.head.appendChild(st); }
    const bcv = wrap.querySelector('#bonusCv'), hudB = wrap.querySelector('#bonusHud'), msgB = wrap.querySelector('#bonusMsg'), glove = wrap.querySelector('#bonusGlove'), progI = wrap.querySelector('#bonusProg i');
    let B = null, raf = 0, lastT = 0, br = null;
    const bScene = new T.Scene(), bCam = new T.PerspectiveCamera(50, 1, .1, 800), bRay = new T.Raycaster();
    bScene.add(new T.HemisphereLight('#ffffff', '#8c93b8', .95)); { const sun = new T.DirectionalLight('#ffffff', .85); sun.position.set(7, 14, 16); bScene.add(sun); }
    let bRoot = null; const bPool = new T.Group(); bScene.add(bPool);
    const RS = seed => { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
    const TM = c => new T.MeshToonMaterial({ color: c, gradientMap: grad });
    const cvTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); return t; };
    function ensureBR() { if (br) return; br = new T.WebGLRenderer({ canvas: bcv, antialias: true }); br.outputEncoding = renderer.outputEncoding; br.toneMapping = renderer.toneMapping; br.toneMappingExposure = renderer.toneMappingExposure; }
    function sizeB() { if (!br) return; const dpr = Math.min(2, window.devicePixelRatio || 1); br.setPixelRatio(dpr); br.setSize(innerWidth, innerHeight, false); bCam.aspect = innerWidth / innerHeight; bCam.updateProjectionMatrix(); }
    addEventListener('resize', () => { if (C.bonusOn) sizeB(); });
    /* clon del personaje actual (con su aspecto y accesorios) */
    function cloneHero() {
      const path = o => { const p = []; while (o && o !== hero) { p.unshift(o.parent.children.indexOf(o)); o = o.parent; } return p; };
      const P = { body: path(body), aL: path(armL), aR: path(armR), lL: path(legL), lR: path(legR) };
      const g = hero.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; const at = p => p.reduce((o, i) => o.children[i], g);
      const o = { g, body: at(P.body), aL: at(P.aL), aR: at(P.aR), lL: at(P.lL), lR: at(P.lR) };
      o.body.rotation.set(0, 0, 0); [o.aL, o.aR, o.lL, o.lR].forEach(l => l.rotation.set(0, 0, 0)); return o;
    }
    function poseHero(h, t, up, lean) { h.aL.rotation.set(Math.sin(t * 9) * .25, 0, up ? -2.7 : -.5 + Math.sin(t * 7) * .2); h.aR.rotation.set(Math.sin(t * 9 + 2) * .25, 0, up ? 2.7 : .5 - Math.sin(t * 7) * .2); h.lL.rotation.set(Math.sin(t * 10) * .5, 0, -.18); h.lR.rotation.set(-Math.sin(t * 10) * .5, 0, .18); h.g.rotation.z = lean || 0; }
    const starGeo = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .46 : 1; i ? s.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 1 }); g.translate(0, 0, -.2); return g; })();
    const glowTex = cvTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    function mkStar(col, em, sc) { const m = new T.Mesh(starGeo, new T.MeshToonMaterial({ color: col, emissive: em, emissiveIntensity: .6, gradientMap: grad })); m.scale.setScalar(sc); return m; }
    /* --- generador del pozo (bonus 1: cae / bonus 2: sube) --- */
    function genShaft(up) {
      const r = RS((Date.now() & 0xffff) + 5), rows = [], GW = 360, G = up ? 200 : 184, RH = 130, N = 40, stars = []; let g = GW / 2;
      for (let i = 0; i < N; i++) { const y = 380 + i * RH; g = clamp(g + (r() - .5) * 150, G / 2 + 22, GW - G / 2 - 22); const obs = i % 2 === 0; rows.push({ y, g, obs, h: 66 + (r() < .3 ? 24 : 0), mv: up && obs && r() < .35 ? 1 : 0, ph: r() * 6 }); if (!obs) stars.push({ x: g, y: y, got: false, ph: r() * 6 }); }
      return { rows, stars: stars.slice(0, 20), GW, G, LEN: 380 + N * RH + 260 };
    }
    const SS = .05; /* unidades de juego del pozo -> metros */
    function buildShaft(up) {
      const sh = B.sh, root = new T.Group(); bRoot = root; bScene.add(root); const Y = y => (up ? y : -y) * SS, X = x => (x - 180) * SS, len = sh.LEN * SS;
      bScene.background = new T.Color(up ? '#59b7ff' : '#171445'); bScene.fog = up ? new T.Fog('#9bd6ff', 60, 170) : new T.Fog('#171445', 50, 150);
      /* pared del fondo */
      const bt = cvTex(256, 256, (x, w, h) => { x.fillStyle = up ? '#8fd0ff' : '#2a2370'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = up ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.06)'; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 20, 3 + Math.random() * 20); } }); bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(5, Math.ceil(len / 10));
      const back = new T.Mesh(new T.PlaneGeometry(60, len + 140), new T.MeshBasicMaterial({ map: bt })); back.position.set(0, up ? len / 2 : -len / 2, -5); root.add(back);
      /* muros laterales */
      const wm = TM(up ? '#6a62c9' : '#4a4590'); [-1, 1].forEach(sd => { const w = new T.Mesh(new T.BoxGeometry(5, len + 140, 6), wm); w.position.set(sd * (9.6 + 2.5), up ? len / 2 : -len / 2, 0); root.add(w); });
      const rock = TM(up ? '#5b4aa8' : '#5a5594'), spk = TM(up ? '#ffd23f' : '#e9edf8'), cloud = TM('#ffffff'); const anvD = TM('#2f3342'), anvM = TM('#454b5f'), anvL = TM('#6a7189');
      sh.rows.forEach(r => { if (!r.obs) return; const g = new T.Group(); g.position.y = Y(r.y); root.add(g); r.grp = g; const hh = r.h * SS, gl = X(r.g - sh.G / 2), gr = X(r.g + sh.G / 2);
        [[-1, -30, gl], [1, gr, 30]].forEach(([sd, x0, x1]) => {
          const vx0 = Math.max(x0, -9.7), vx1 = Math.min(x1, 9.7);
          if (up) {
            /* subida: yunques (no nubes) tapando el paso, uno al lado del otro hasta el muro */
            const wA = hh * 1.3, nA = Math.max(1, Math.ceil((vx1 - vx0) / wA)), wd = (vx1 - vx0) / nA;
            for (let k = 0; k < nA; k++) { const a = new T.Group(), cx = vx0 + (k + .5) * wd; a.position.set(cx, 0, 0); g.add(a);
              const bs = new T.Mesh(new T.BoxGeometry(wd * .78, hh * .2, 2.6), anvD); bs.position.y = -hh * .4; a.add(bs);
              const fo = new T.Mesh(new T.BoxGeometry(wd * .5, hh * .12, 2.2), anvD); fo.position.y = -hh * .26; a.add(fo);
              const wa = new T.Mesh(new T.BoxGeometry(wd * .3, hh * .3, 1.9), anvM); wa.position.y = -hh * .05; a.add(wa);
              const tp = new T.Mesh(new T.BoxGeometry(wd * .98, hh * .38, 3.0), anvL); tp.position.y = hh * .3; a.add(tp);
              const hn = new T.Mesh(new T.ConeGeometry(hh * .19, wd * .32, 10), anvL); hn.rotation.z = sd < 0 ? -Math.PI / 2 : Math.PI / 2; hn.position.set(sd < 0 ? wd * .5 + wd * .1 : -wd * .5 - wd * .1, hh * .33, 0); a.add(hn); }
          } else {
            const b = new T.Mesh(new T.BoxGeometry(x1 - x0, hh, 3.2), rock); b.position.set((x0 + x1) / 2, 0, 0); g.add(b);
            /* caída libre: púas grandes mirando hacia arriba, sobre cada bloque */
            const n = Math.max(2, Math.round((vx1 - vx0) / 1.6)); for (let k = 0; k < n; k++) { const c = new T.Mesh(new T.ConeGeometry(.72, 1.8, 7), spk); c.position.set(vx0 + (k + .5) * (vx1 - vx0) / n, hh / 2 + .9, 0); g.add(c); }
          } }); });
      /* estrellas */
      B.stl.forEach(s => { s.m = mkStar('#ffd23f', '#ffaa00', 1.15); s.m.position.set(X(s.x), Y(s.y), 0); root.add(s.m); });
      B.bigM = mkStar('#ffffff', '#ffffff', 3.2); B.bigM.position.set(X(B.big.x), Y(B.big.y), 0); root.add(B.bigM); { const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false })); gl.scale.set(15, 15, 1); gl.position.set(0, 0, -.6); B.bigM.add(gl); B.bigM.userData.gl = gl; }
      /* nubes / polvo decorativos */
      const cm = new T.MeshBasicMaterial({ color: up ? '#ffffff' : '#6d66c9', transparent: true, opacity: up ? .9 : .35, fog: !up });
      for (let i = 0; i < 70; i++) { const g = new T.Group(); const s = .8 + Math.random() * 1.6; for (let k = 0; k < 3; k++) { const m = new T.Mesh(new T.SphereGeometry(1.4 * s, 10, 8), cm); m.position.set(k * 1.5 * s - 1.5 * s, Math.random() * .6, Math.random() * .8); g.add(m); } g.position.set((Math.random() - .5) * 40, (up ? 1 : -1) * Math.random() * len, -4 - Math.random() * 3); root.add(g); }
      /* personaje */
      B.hero = cloneHero(); B.hero.g.scale.setScalar(1.5); root.add(B.hero.g); B.hero.g.rotation.order = 'YXZ';
      B.camY = Y(0); B.up = up;
    }
    function camShaft(dt) {
      const up = B.up, asp = innerWidth / innerHeight, dist = Math.max(17, 24 / (2 * Math.tan(25 * Math.PI / 180) * asp)) * 1.15, Yh = (up ? 1 : -1) * B.y * SS; const ty = Yh + (up ? 4.5 : -4.5) * Math.min(1.6, dist / 17);
      B.camY += (ty - B.camY) * Math.min(1, dt * 6); bCam.position.set(0, B.camY, dist); bCam.lookAt(0, B.camY, 0);
    }
    function startBonus(n) {
      if (C.bonusOn) return; C.bonusOn = n; if (player.riding) { try { dismount(); } catch (e) {} } try { C.endSup && C.endSup(true); } catch (e) {} try { if (JET.on) setJet(false, true); } catch (e) {}
      try { if (EQ && EQ.aim) EQ.aim = false; } catch (e) {}
      B = { n, t: 0, st: 'in', x: 180, y: 0, vx: 0, stars: 0, hit: 0, mt: 0, done: false, win: false, spin: 0, ally: 0, score: 0, time: 0, tx: null, intro: 1.9, act: false };
      modalOpen = true; keys.left = keys.right = keys.up = keys.down = 0; document.body.classList.add('bonusBlur'); if (window.S6) { S6.zap && S6.zap(); }
      msgB.textContent = ''; hudB.textContent = ''; wrap.classList.remove('m3');
      setTimeout(() => { if (!B || B.n !== n) return; ensureBR(); sizeB(); wrap.hidden = false; void wrap.offsetWidth; wrap.classList.add('on'); activate(); }, 520);
      lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loopB);
    }
    function activate() {
      const n = B.n; B.act = true;
      if (n === 1 || n === 2) { B.sh = genShaft(n === 2); B.stl = B.sh.stars; B.big = { x: B.sh.rows[B.sh.rows.length - 1].g, y: B.sh.LEN - 40 }; B.sp = (n === 1 ? 232 : 214) * 1.08; buildShaft(n === 2); camShaft(1); }
      else { initMole(); buildMole(); wrap.classList.add('m3'); }
      hudSet(); msgB.textContent = n === 3 ? '¡BONUS 3!' : n === 2 ? '¡BONUS 2!' : '¡BONUS 1!'; B.mt = 1.3; B.intro = 1.6;
    }
    C.getBRoot = () => bRoot;
    function hudSet() {
      if (!B) return; if (B.n === 3) hudB.innerHTML = 'BONUS 3 · Aplasta a los gruñones (no a tus amigos)<small>Golpeados ' + B.score + ' / 20 · Amigos golpeados ' + B.ally + ' / 3 · ' + Math.max(0, Math.ceil(B.time)) + ' s</small>';
      else hudB.innerHTML = 'BONUS ' + B.n + ' · ★ ' + B.stars + ' / 20<small>' + (B.n === 1 ? 'Cae esquivando las púas y llega a la estrella blanca gigante' : 'Sube esquivando los yunques hasta la estrella blanca gigante') + ' · ← → o arrastra</small>';
    }
    /* entrada: teclado, joystick o arrastre */
    let dragging = false;
    wrap.addEventListener('pointerdown', e => { if (!B || e.target.id === 'bonusExit') return; if (B.n === 3) { moleHit(e.clientX, e.clientY); } else { dragging = true; B.tx = e.clientX; } });
    wrap.addEventListener('pointermove', e => { if (!B) return; if (B.n === 3) { glove.style.left = e.clientX + 'px'; glove.style.top = e.clientY + 'px'; } else if (dragging) B.tx = e.clientX; });
    addEventListener('pointerup', () => { dragging = false; if (B) B.tx = null; });
    addEventListener('keydown', e => { if (!C.bonusOn) return; if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); endBonus(false, 'Saliste del bonus'); } }, true);
    wrap.querySelector('#bonusExit').addEventListener('click', () => endBonus(false, 'Saliste del bonus'));
    function loopB(now) {
      if (!C.bonusOn || !B) return; raf = requestAnimationFrame(loopB); const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; B.t += dt;
      if (B.mt > 0) { B.mt -= dt; if (B.mt <= 0) msgB.textContent = ''; }
      if (!B.act) return;
      if (B.intro > 0) B.intro -= dt; else stepB(dt);
      if (!B) return; animB(dt); if (br) br.render(bScene, bCam);
    }
    const key = () => ((keys.right || keys.d || 0) ? 1 : 0) - ((keys.left || keys.a || 0) ? 1 : 0) + (Math.abs(jv.x) > .2 ? jv.x : 0);
    function stepB(dt) {
      if (B.done) { B.end -= dt; if (B.end <= 0) finishBonus(); return; }
      if (B.n === 3) { stepMole(dt); return; }
      const sh = B.sh; let ax = clamp(key(), -1, 1);
      if (B.tx !== null && B.tx !== undefined) { const asp = innerWidth / innerHeight, dist = bCam.position.z, half = dist * Math.tan(25 * Math.PI / 180) * asp, wx = 180 + ((B.tx / innerWidth) * 2 - 1) * half / SS; ax = clamp((wx - B.x) / 30, -1, 1); }
      B.vx += (ax * 235 - B.vx) * Math.min(1, dt * 10); B.x = clamp(B.x + B.vx * dt, 18, 342); B.y += B.sp * dt;
      B.stl.forEach(s => { if (!s.got && Math.hypot(s.x - B.x, s.y - B.y) < 34) { s.got = true; s.pop = .25; B.stars++; if (window.S6) S6.pick && S6.pick(); hudSet(); } });
      sh.rows.forEach(r => { if (!r.obs) return; const gx = r.g + (r.mv ? Math.sin(B.t * 1.8 + r.ph) * 38 : 0), top = r.y - r.h / 2 - 8 - (B.up ? 0 : 34), bot = r.y + r.h / 2 + 8; if (B.y > top && B.y < bot) { if (B.x - 14 < gx - sh.G / 2 + 8 || B.x + 14 > gx + sh.G / 2 - 8) endBonus(false, B.up ? '¡Un yunque! No llegaste a la estrella' : '¡Las púas! No llegaste a la estrella'); } });
      if (!B.done && Math.hypot(B.big.x - B.x, B.big.y - B.y) < 52) { B.win = true; B.done = true; B.end = 1.6; msgB.textContent = '¡ESTRELLA GIGANTE!'; B.mt = 2; if (window.S6) S6.craft && S6.craft(); }
      if (!B.done && B.y > sh.LEN + 60) endBonus(false, 'Te pasaste la estrella');
    }
    /* animación y cámara por cuadro */
    function animB(dt) {
      if (B.n === 3) { animMole(dt); return; }
      const up = B.up, sh = B.sh, Y = y => (up ? y : -y) * SS, X = x => (x - 180) * SS;
      B.hero.g.position.set(X(B.x), Y(B.y), 0); B.hero.g.rotation.y = 0; poseHero(B.hero, B.t, true, -B.vx * .0016);
      sh.rows.forEach(r => { if (r.grp && r.mv) r.grp.position.x = Math.sin(B.t * 1.8 + r.ph) * 38 * SS; });
      B.stl.forEach(s => { if (s.got) { if (s.pop > 0) { s.pop -= dt; s.m.scale.setScalar(1.15 + (.25 - s.pop) * 6); s.m.position.z += dt * 12; if (s.pop <= 0) s.m.visible = false; } } else s.m.rotation.y = B.t * 2.2 + s.ph; });
      B.bigM.rotation.y = B.t * 1.4; B.bigM.scale.setScalar(3.2 * (1 + Math.sin(B.t * 5) * .05)); if (B.done && B.win) B.bigM.rotation.z += dt * 6;
      camShaft(dt); progI.style.top = 'calc(' + (up ? 1 - B.y / sh.LEN : B.y / sh.LEN) * 100 + '% - 7px)';
    }
    /* --- bonus 3: golpea al topo (con los gruñones, el personaje y las mascotas originales) --- */
    const MOLE = { cols: 4, rows: 3, dx: 4.6, dz: 4.2, R: 1.3 };
    function initMole() { if (entPool[5]) { entPool[5].forEach(e => { if (e.g.parent) e.g.parent.remove(e.g); }); delete entPool[5]; } B.time = 30; B.score = 0; B.ally = 0; B.holes = []; for (let r = 0; r < MOLE.rows; r++) for (let c = 0; c < MOLE.cols; c++) B.holes.push({ c, r, k: -1, t: 0, st: 'idle', cd: .5 + Math.random() * 1.2, hit: 0, ent: null, x: (c - (MOLE.cols - 1) / 2) * MOLE.dx, z: (r - (MOLE.rows - 1) / 2) * MOLE.dz }); }
    const KIDS = [{ n: 'Azul', ally: false }, { n: 'Verde', ally: false }, { n: 'Rojo', ally: false }, { n: 'Amarillo', ally: false }, { n: 'Morado', ally: false }, { n: 'Yo', ally: true, who: 'hero' }, { n: 'Mostaza', ally: true, who: 'dog' }, { n: 'Shushu', ally: true, who: 'cat' }, { n: 'Chispa', ally: true, who: 'spark' }];
    const labTex = cvTex(256, 64, (x, w, h) => { x.font = '800 40px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#14213d'; x.strokeText('AMIGO', w / 2, h / 2); x.fillStyle = '#7dffb0'; x.fillText('AMIGO', w / 2, h / 2); });
    const entPool = {};
    function getEnt(k) {
      const arr = entPool[k] || (entPool[k] = []), f = arr.find(e => !e.used); if (f) return f; const K = KIDS[k]; let e;
      if (!K.ally) { const c = C.mkCre(k, false, false); e = { g: c.g, c, kind: k }; c.g.visible = true; }
      else {
        const g = new T.Group(); e = { g, ally: true, kind: k };
        if (K.who === 'hero') { const h = cloneHero(); h.g.scale.setScalar(1.25); g.add(h.g); e.h = h; }
        else if (K.who === 'dog' || K.who === 'cat') { const p = pets.find(q => q.id === (K.who === 'dog' ? 'galgo' : 'gato')); const m = p.mk.g.clone(true); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.visible = true; m.scale.setScalar(K.who === 'dog' ? 2.3 : 2.8); g.add(m); }
        else { const s = SPK.clone(); s.visible = true; s.material = SPK.material.clone(); s.scale.setScalar(2.6); s.position.y = 1.3; g.add(s); e.spark = s; }
        const lb = new T.Sprite(new T.SpriteMaterial({ map: labTex, transparent: true, depthTest: false })); lb.scale.set(2.4, .6, 1); lb.position.y = K.who === 'spark' ? 3.1 : 3.6; lb.renderOrder = 5; g.add(lb);
      }
      e.g.visible = false; bPool.add(e.g); arr.push(e); return e;
    }
    function buildMole() {
      const root = new T.Group(); bRoot = root; bScene.add(root); bScene.background = new T.Color('#8fd8ff'); bScene.fog = new T.Fog('#b8e8ff', 55, 120);
      const sh = new T.Shape(); sh.moveTo(-70, -50); sh.lineTo(70, -50); sh.lineTo(70, 50); sh.lineTo(-70, 50); sh.closePath();
      B.holes.forEach(h => { const p = new T.Path(); p.absarc(h.x, -h.z, MOLE.R, 0, Math.PI * 2, true); sh.holes.push(p); });
      const gr = new T.Mesh(new T.ShapeGeometry(sh, 24), TM('#62c14c')); gr.rotation.x = -Math.PI / 2; root.add(gr);
      const tube = new T.MeshBasicMaterial({ color: '#3b2210', side: T.BackSide }), rim = TM('#8a5a2b');
      B.holes.forEach(h => { const t = new T.Mesh(new T.CylinderGeometry(MOLE.R, MOLE.R, 3.4, 20, 1, true), tube); t.position.set(h.x, -1.7, h.z); root.add(t); const bt = new T.Mesh(new T.CircleGeometry(MOLE.R, 20), new T.MeshBasicMaterial({ color: '#0a0503' })); bt.rotation.x = -Math.PI / 2; bt.position.set(h.x, -3.4, h.z); root.add(bt); const rm = new T.Mesh(new T.TorusGeometry(MOLE.R + .1, .2, 8, 24), rim); rm.rotation.x = Math.PI / 2; rm.position.set(h.x, .05, h.z); root.add(rm); });
      for (let i = 0; i < 26; i++) { const g = new T.Group(); const m = new T.Mesh(new T.ConeGeometry(.5 + Math.random() * .5, 1.8 + Math.random() * 1.4, 6), TM(['#3fa63a', '#4cbc42', '#2f8f33'][i % 3])); m.position.y = .9; g.add(m); const a = Math.random() * 6.28, r = 17 + Math.random() * 24; g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 6); root.add(g); }
      B.mk = 1;
    }
    function animMole(dt) {
      const asp = innerWidth / innerHeight, k = Math.max(.82, 21 / (26 * Math.tan(25 * Math.PI / 180) * 2 * asp)); bCam.position.set(0, 15.5 * k, 13.5 * k); bCam.lookAt(0, .4, .8);
      B.holes.forEach(h => { const e = h.ent; if (!e) return; let u = 0, sq = 1; if (h.st === 'up') u = Math.min(1, h.t / .16) * (h.life - h.t < .16 ? Math.max(0, (h.life - h.t) / .16) : 1); else if (h.st === 'hit') { u = Math.max(0, 1 - h.t / .3) * .55; sq = .62; }
        e.g.position.set(h.x, -3.1 * (1 - u) + (h.st === 'hit' ? 0 : 0), h.z); e.g.scale.set(1 + (1 - sq) * .5, sq, 1 + (1 - sq) * .5); e.g.visible = u > .02; e.g.rotation.y = Math.sin(B.t * 3 + h.c) * .15;
        if (e.c) { const c = e.c, w = B.t * 12 + h.c; c.limbs[0].rotation.set(-1.9 + Math.sin(w) * .5, 0, -.3); c.limbs[1].rotation.set(-1.9 - Math.sin(w) * .5, 0, .3); c.limbs[2].rotation.x = Math.sin(w) * .3; c.limbs[3].rotation.x = -Math.sin(w) * .3; }
        if (e.h) poseHero(e.h, B.t, true, 0); if (e.spark) e.spark.material.rotation = B.t * 3; });
    }
    function stepMole(dt) {
      B.time -= dt; hudSet();
      B.holes.forEach(h => { if (h.hit > 0) h.hit -= dt; const rel = () => { if (h.ent) { h.ent.used = false; h.ent.g.visible = false; h.ent = null; } };
        if (h.st === 'idle') { h.cd -= dt; if (h.cd <= 0) { const ally = Math.random() < .26; h.k = ally ? 5 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 5); h.ent = getEnt(h.k); h.ent.used = true; h.st = 'up'; h.t = 0; h.life = .95 + Math.random() * .9 - Math.min(.4, (30 - B.time) * .012); } }
        else if (h.st === 'up') { h.t += dt; if (h.t > h.life) { rel(); h.st = 'idle'; h.cd = .35 + Math.random() * 1.0; h.k = -1; } }
        else if (h.st === 'hit') { h.t += dt; if (h.t > .3) { rel(); h.st = 'idle'; h.cd = .5 + Math.random() * 1.0; h.k = -1; } } });
      if (!B.done && B.score >= 20) { B.win = true; B.done = true; B.end = 1.5; msgB.textContent = '¡20 golpes!'; B.mt = 2; if (window.S6) S6.craft && S6.craft(); }
      else if (!B.done && B.ally >= 3) endBonus(false, 'Golpeaste 3 veces a tus amigos');
      else if (!B.done && B.time <= 0) endBonus(false, 'Se acabó el tiempo');
    }
    function moleHit(px, py) {
      if (!B || B.n !== 3 || B.done || B.intro > 0 || !B.holes) return; glove.style.left = px + 'px'; glove.style.top = py + 'px'; glove.style.transform = 'translate(-30%,-30%) rotate(-35deg) scale(1.25)'; setTimeout(() => { glove.style.transform = 'translate(-30%,-30%)'; }, 110); if (window.S6) S6.thud && S6.thud();
      bRay.setFromCamera({ x: (px / innerWidth) * 2 - 1, y: -(py / innerHeight) * 2 + 1 }, bCam); let best = null, bd = 1e9;
      B.holes.forEach(h => { if (h.st !== 'up' || !h.ent) return; const hit = bRay.intersectObject(h.ent.g, true).filter(q => q.object.type !== 'Sprite')[0]; if (hit && hit.distance < bd) { bd = hit.distance; best = h; } });
      if (best) { const K = KIDS[best.k]; best.st = 'hit'; best.t = 0; if (K.ally) { B.ally++; if (window.S6) S6.ouch && S6.ouch(); msgB.textContent = '¡Ouch! Era ' + (K.who === 'hero' ? 'tú' : K.n); B.mt = .6; } else { B.score++; if (window.S6) S6.hit && S6.hit(); } hudSet(); }
    }
    C.dbgForce = (i, k) => { const h = B.holes[i]; if (h.ent) { h.ent.used = false; h.ent.g.visible = false; } h.k = k; h.ent = getEnt(k); h.ent.used = true; h.st = 'up'; h.t = 0; h.life = 99; };
    C.dbgHoles = () => B && B.holes ? B.holes.filter(h => h.st === 'up' && h.ent).map(h => { const v = new T.Vector3(h.x, 1.2, h.z).project(bCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, KIDS[h.k].ally ? 1 : 0]; }) : [];
    /* --- fin del bonus --- */
    function endBonus(win, why) { if (!C.bonusOn || !B || B.done) return; B.win = false; B.done = true; B.end = 1.1; B.why = why; if (!B.act) { B.act = true; } msgB.textContent = why || 'Bonus terminado'; B.mt = 2.2; if (window.S6) S6.ouch && S6.ouch(); }
    function finishBonus() {
      const n = C.bonusOn, win = B.win, stars = B.stars, why = B.why; C.bonusOn = 0; cancelAnimationFrame(raf); wrap.classList.remove('on'); msgB.textContent = '';
      setTimeout(() => { wrap.hidden = true; document.body.classList.remove('bonusBlur'); if (bRoot) { bScene.remove(bRoot); bRoot.traverse(o => { if (o.geometry && o.geometry !== starGeo) o.geometry.dispose && o.geometry.dispose(); }); bRoot = null; } Object.values(entPool).forEach(a => a.forEach(e => { e.used = false; e.g.visible = false; })); bScene.fog = null; }, 650); modalOpen = false;
      if (player.riding) { try { dismount(); } catch (e) {} }
      if (ST.cur) { C.endMission(false, '', true); toastL('La misión terminó porque entraste a un bonus', 3500); }
      C.tele(0, 6, Math.PI, 0, false); ST.inv = Math.max(ST.inv, 3);
      C.respDark && C.respDark();
      if (win) { const secs = n === 3 ? 30 : 20 + stars * 5; C.startSup(n === 1 ? 'inv' : n === 2 ? 'sky' : 'giant', secs); BON[n] = (BON[n] || 0) + 1; saveBon(); try { discMark('bon_' + n); } catch (e) {} toastL('★ ¡Bonus ' + n + ' superado! ' + (n === 3 ? '' : 'Estrellas: ' + stars + ' · ') + 'Superpoder: ' + secs + ' s', 5200); }
      else toastL((why || 'Bonus terminado') + ' · puedes volver a intentarlo cuando quieras' + (n === 3 ? ' (el gruñón oscuro vuelve a aparecer)' : ''), 5200);
      B = null; bCd = 4; airMax = -1e9;
    }
    /* los 5 gruñones azul oscuro reaparecen al terminar cualquier bonus */
    C.respDark = () => { C.cre.forEach(c => { if (c.dark) { c.state = 'dead'; c.rt = 0; c.g.visible = false; } }); };
    C.bonusStart = startBonus; C.startBonusDbg = startBonus; C.getB = () => B;
    /* completar los 3 bonus desbloquea el personaje Kid Klown */
    { const _ce = chkExtra; chkExtra = function () { _ce.apply(this, arguments); try { const D = PROG.disc || (PROG.disc = {}); if (!PROG.unl.kidklown && D.bon_1 && D.bon_2 && D.bon_3) unlockSuit('kidklown'); } catch (e) { console.error(e); } }; }
  }

  /* ---------- personaje Kid Klown (se desbloquea al superar los 3 bonus) ---------- */
  { const MT = c => new T.MeshToonMaterial({ color: c, gradientMap: grad }), V3 = (x, y, z) => new T.Vector3(x, y, z);
    { const g = AG('klHat'), cap = new T.Mesh(new T.SphereGeometry(.43, 20, 12, 0, TAU, 0, Math.PI * .55), MT('#e63946')); cap.position.set(0, 1.47, -.02); cap.castShadow = true; g.add(cap);
      const cone = new T.Mesh(new T.ConeGeometry(.27, .6, 14), MT('#e63946')); cone.position.set(0, 1.95, -.13); cone.rotation.x = -.4; g.add(cone); sph(.11, '#2b5fd9', g, 0, 2.27, -.3, 10, 8); }
    { const g = AG('klHair'); for (let i = 0; i < 11; i++) { const a = Math.PI * (.45 + i * .11), dir = V3(Math.sin(a), .35, Math.cos(a)).normalize(), m = new T.Mesh(new T.ConeGeometry(.1, .3 + (i % 3) * .05, 6), MT('#7a4a22')); m.position.set(Math.sin(a) * .4, 1.36 + (i % 2) * .08, Math.cos(a) * .4); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); g.add(m); } }
    { const g = AG('klNose'); sph(.1, '#e63946', g, 0, 1.38, .41, 10, 8); }
    { const g = AG('klCollar'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sph(.1, '#2b5fd9', g, Math.sin(a) * .3, 1.15, Math.cos(a) * .3, 8, 6); } for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; sph(.085, '#e8f0ff', g, Math.sin(a) * .33, 1.12, Math.cos(a) * .33, 8, 6); } }
    { const g = AG('klDia'); const d = box(.2, .2, .02, '#2b5fd9', g, 0, .93, .39); d.rotation.z = Math.PI / 4; }
    ext.klMit = [armL, armR].map(a => { const m = sph(.13, '#2b5fd9', a, 0, -.57, .02, 10, 8); m.visible = false; return m; });
    ext.klBoot = [legL, legR].map(l => { const c = new T.Group(); l.add(c); c.visible = false; sph(.14, '#2b5fd9', c, 0, -.4, .03, 10, 8); box(.26, .12, .34, '#2b5fd9', c, 0, -.43, .07); return c; });
    CHARS.push({ id: 'kidklown', name: 'Kid Klown', sub: 'Payaso acróbata de los bonus', dot: '#e63946', shirt: '#e63946', arms: '#e63946', pants: '#e63946', shoes: '#2b5fd9', skin: '#f1c59b', hair: '#7a4a22', bald: true, acc: ['klHat', 'klHair', 'klNose', 'klCollar', 'klDia', 'klMit', 'klBoot'], extra: true, secret: true, how: 'Personaje secreto: supera los 3 bonus del valle' });
    try { IDMAP.kidklown = 'arms'; } catch (e) {}
    Object.assign(SUIT_MSG, { kidklown: '¡Superaste los tres bonus del valle! Kid Klown se suma a tu equipo como un nuevo Personaje.' });
    try { buildCharMenu(); } catch (e) { console.error(e); } }
