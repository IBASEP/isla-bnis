  /* ---- ciudad: gruñones, powerups, misiones, HUD ---- */
  {
    const H = CITY.H, SC = CITY.SC, gnd = CITY.gnd, WALLS = CITY.WALLS, PADS = CITY.PADS, CH = CITY.CH, ROOFS = CITY.ROOFS, BLD = CITY.BLD, cr = CITY.cr, rint = CITY.rint, pickA = CITY.pickA, cg = CITY.g;
    const ST = { score: 0, kills: 0, fx: {}, cur: null, done: {}, total: 0, kt: [], hudOn: false, hp: 100, inv: 0 }; CITY.ST = ST;
    try { const q = JSON.parse(localStorage.getItem('isla-city') || '{}'); ST.done = q.done || {}; ST.total = q.total || 0; } catch (e) {}
    const saveCity = () => { try { localStorage.setItem('isla-city', JSON.stringify({ done: ST.done, total: ST.total })); } catch (e) {} };
    /* ===== utilidades ===== */
    const nearL = (v, d) => { for (let i = 0; i < SC.length; i++) if (Math.abs(v - SC[i]) < d) return true; return false; };
    const isOpen = (x, z) => { if (Math.abs(x) > H - 3 || Math.abs(z) > H - 3) return false; if (gnd(x, z) !== 0) return false; if (nearL(x, 9) || nearL(z, 9)) return true; if (Math.abs(x) < 19 && Math.abs(z) < 19) return true; return CITY.PARKS.some(p => Math.abs(x - p.cx) < 16 && Math.abs(z - p.cz) < 16); };
    const rndOpen = (minD) => { for (let t = 0; t < 80; t++) { const horiz = cr() < .5, line = pickA(SC), a = -H + 12 + cr() * (2 * H - 24), x = horiz ? a : line + (cr() - .5) * 12, z = horiz ? line + (cr() - .5) * 12 : a; if (!isOpen(x, z)) continue; if (CH.some(c => x > c.x0 - 20 && x < c.x1 + 20 && z > c.z0 - 20 && z < c.z1 + 20)) continue; if (minD && Math.hypot(x - player.x, z - player.z) < minD) continue; return [x, z]; } return [0, 30]; };
    const FXD = { time: ['⏱', '#ffd23f', '+25 s de tiempo', 0], freeze: ['❄️', '#7fe3ff', 'Gruñones congelados', 10], shield: ['🛡️', '#ff6b9a', 'Escudo: no te hacen daño y los pisas con un toque', 10], turbo: ['🚀', '#ff8a3d', '¡TURBO BESTIA! Velocidad x1,5', 9], bounce: ['🦘', '#8bf06a', 'Rebote: saltas al aterrizar', 12], boom: ['💥', '#ff4a4a', '¡Explosión de humo!', 0], x2: ['✨', '#c58bff', 'Puntos dobles', 14], heal: ['❤️', '#ff5d73', 'Vida recuperada', 0] };
    const FXK = Object.keys(FXD), fxOn = () => FXK.some(k => (ST.fx[k] || 0) > 0);
    /* ===== gruñones (diseño propio) ===== */
    const mxo = new T.Object3D(), mxF = (x, y, z, sx, sy, sz, rx, ry, rz) => { mxo.position.set(x, y, z); mxo.scale.set(sx || 1, sy || 1, sz || 1); mxo.rotation.set(rx || 0, ry || 0, rz || 0); mxo.updateMatrix(); return mxo.matrix.clone(); };
    const merge = parts => { const P = [], N = [], C = [], c3 = new T.Color(); parts.forEach(pt => { const g = (pt.g.index ? pt.g.toNonIndexed() : pt.g.clone()); g.applyMatrix4(pt.m); const pa = g.attributes.position, na = g.attributes.normal; c3.set(pt.c); for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); C.push(c3.r, c3.g, c3.b); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
    const creGeo = gold => {
      const B = gold ? '#ffcf2a' : '#2aa9e8', Bd = gold ? '#e0a800' : '#1d8bc4', Bl = gold ? '#fff0a0' : '#8fdcff', S = new T.SphereGeometry(1, 14, 10), Cy = new T.CylinderGeometry(1, 1, 1, 8), Bx = new T.BoxGeometry(1, 1, 1), Co = new T.ConeGeometry(1, 1, 6), P = [];
      P.push({ g: S, m: mxF(0, .85, 0, .52, .68, .5), c: B }, { g: S, m: mxF(0, .78, .36, .34, .4, .2), c: Bl });
      [-1, 1].forEach(sd => {
        P.push({ g: S, m: mxF(sd * .2, 1.22, .4, .15, .19, .1), c: '#ffffff' }, { g: S, m: mxF(sd * .2, 1.2, .5, .07, .08, .05), c: '#14213d' });
        P.push({ g: Bx, m: mxF(sd * .23, 1.45, .46, .36, .075, .08, 0, 0, sd * .5), c: '#12213e' });
        P.push({ g: Cy, m: mxF(sd * .6, 1.0, .08, .08, .26, .08, 0, 0, -sd * .85), c: B }, { g: S, m: mxF(sd * .8, 1.3, .12, .14, .14, .14), c: Bd });
        P.push({ g: Cy, m: mxF(sd * .2, .2, 0, .12, .2, .12), c: Bd }, { g: Bx, m: mxF(sd * .2, .05, .09, .24, .1, .36), c: '#12213e' });
        P.push({ g: Co, m: mxF(sd * .5, 1.35, 0, .13, .4, .13, 0, 0, -sd * 1.2), c: Bl });
        P.push({ g: Bx, m: mxF(sd * .09, 1.0, .5, .06, .08, .03), c: '#ffffff' });
      });
      P.push({ g: Bx, m: mxF(0, .96, .5, .34, .13, .05), c: '#350a1a' }); return merge(P);
    };
    const creMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad }), creMatF = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, color: '#9fe8ff', emissive: '#4cc9f0', emissiveIntensity: .5 });
    const gN = creGeo(false), gG = creGeo(true), cre = [], NC = 46, NS = 8;
    for (let i = 0; i < NC + NS; i++) {
      const sp = i >= NC, g = new T.Group(), m = new T.Mesh(sp ? gG : gN, creMat); m.castShadow = true; m.scale.setScalar(1.15); g.add(m); g.visible = false; cg.add(g);
      cre.push({ g, m, special: sp, state: 'off', x: 0, y: 0, z: 0, tx: 0, tz: 0, vx: 0, vz: 0, ph: cr() * 7, rt: 0, gold: false, roof: false, still: false });
    }
    const placeCre = (c, x, z, y) => { c.x = x; c.z = z; c.y = y === undefined ? 0 : y; c.state = 'on'; c.g.visible = true; c.g.scale.setScalar(1); c.tx = x; c.tz = z; c.rt = 0; c.m.material = creMat; c.frozen = 0; };
    cre.forEach(c => { if (!c.special) { const p = rndOpen(30); placeCre(c, p[0], p[1]); } });
    /* humo */
    const puffs = []; for (let i = 0; i < 12; i++) { const g = new T.Group(); g.visible = false; cg.add(g); const sp = []; for (let k = 0; k < 8; k++) { const m = new T.Mesh(new T.IcosahedronGeometry(.5, 1), new T.MeshBasicMaterial({ color: k % 3 ? '#eeeef6' : '#c9cbd8', transparent: true, opacity: 1, depthWrite: false })); g.add(m); sp.push({ m, a: k / 8 * TAU + cr(), u: .6 + cr() * .7, h: cr() * .8 }); } const fl = new T.Mesh(new T.SphereGeometry(.6, 10, 8), new T.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 1, depthWrite: false })); g.add(fl); puffs.push({ g, sp, fl, t: -1 }); }
    const puff = (x, y, z, gold) => { const p = puffs.find(q => q.t < 0) || puffs[0]; p.t = 0; p.g.visible = true; p.g.position.set(x, y + .7, z); p.fl.material.color.set(gold ? '#fff2a0' : '#bfefff'); burst(V(x, y + 1, z), 10, 5); };
    const popCre = (c, how) => {
      if (c.state !== 'on') return; c.state = 'dead'; c.g.visible = false; puff(c.x, c.y, c.z, c.gold); beep(c.gold ? 880 : 520 + rint(0, 120), .12);
      const mult = (ST.fx.x2 > 0 ? 2 : 1), pts = (c.gold ? 50 : 10) * mult; ST.score += pts; ST.kills++; c.rt = c.special ? 0 : 12 + cr() * 8;
      onKill(c);
    };
    CITY.popCre = popCre; CITY.cre = cre;
    /* ===== vida y combate ===== */
    const dieCity = () => { ST.hp = 100; ST.inv = 3; if (player.riding) dismount(); if (ST.cur) endMission(false, 'te quedaste sin vida'); player.x = 0; player.z = 2; player.y = 0; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; FXK.forEach(k => { ST.fx[k] = 0; }); toastL('¡Los gruñones te derrotaron! Reapareces en la plaza con la vida llena.', 4500); };
    const hurt = (c) => {
      if (ST.inv > 0 || ST.fx.shield > 0 || player.warp) return; ST.hp -= 20; ST.inv = 1.4; beep(150, .25); burst(V(player.x, player.y + 1.2, player.z), 10, 4);
      const dx = player.x - c.x, dz = player.z - c.z, d = Math.hypot(dx, dz) || 1, was = player.riding;
      if (was) dismount();
      player.vx = dx / d * 9; player.vz = dz / d * 9; player.vy = 7; player.air = true; player.on = null; player.jc = 0;
      if (ST.hp <= 0) dieCity(); else toast((was ? '¡Te tiraron de la moto! ' : '¡Ay! ') + 'Vida: ' + ST.hp + ' / 100');
    };
    /* ===== powerups ===== */
    const pows = [], PK = FXK.slice();
    const powTex = {}; PK.forEach(k => { powTex[k] = ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = FXD[k][1]; x.beginPath(); x.arc(64, 64, 56, 0, TAU); x.fill(); x.lineWidth = 7; x.strokeStyle = '#ffffff'; x.stroke(); x.font = '64px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#14213d'; x.fillText(FXD[k][0], 64, 70); }); });
    const mkPow = (x, y, z, kind) => { const g = new T.Group(); g.position.set(x, y, z); cg.add(g); const sp = new T.Sprite(new T.SpriteMaterial({ map: powTex[kind], transparent: true })); sp.scale.set(2.6, 2.6, 1); sp.position.y = .2; g.add(sp); const ring = new T.Mesh(new T.TorusGeometry(1.5, .1, 8, 24), new T.MeshBasicMaterial({ color: FXD[kind][1] })); ring.rotation.x = Math.PI / 2; ring.position.y = -.4; g.add(ring); pows.push({ g, ring, x, y, z, kind, t: 0, on: true }); };
    for (let i = 0; i < 22; i++) { const p = rndOpen(0); mkPow(p[0], 1.9, p[1], PK[i % PK.length]); }
    { const rf = ROOFS.filter(r => r.top >= 9 && r.top < 40 && !r.tower).sort(() => cr() - .5); for (let i = 0; i < 6 && i < rf.length; i++) mkPow(rf[i].x + 2, rf[i].top + 1.9, rf[i].z + 2, PK[(i * 3 + 1) % PK.length]); }
    const addFx = k => {
      const d = FXD[k][3]; toast(FXD[k][0] + ' ' + FXD[k][2]); beep(740, .16); setTimeout(() => beep(990, .12), 90);
      if (k === 'time') { if (ST.cur) ST.cur.time += 25; ST.score += 20; }
      else if (k === 'heal') { ST.hp = 100; }
      else if (k === 'boom') { cre.forEach((c, i) => { if (c.state === 'on' && Math.hypot(c.x - player.x, c.z - player.z) < 55) setTimeout(() => popCre(c, 'boom'), 40 + (i % 12) * 55); }); }
      else ST.fx[k] = d;
      onPow(k);
    };
    /* ===== misiones ===== */
    const RING1 = [[30, 30], [90, 30], [90, -30], [90, -90], [30, -90], [-30, -90], [-30, -30], [-90, -30], [-90, 30], [0, 0]];
    const RING2 = [[210, -210], [210, 0], [210, 210], [0, 210], [-210, 210], [-210, 0], [-210, -210], [0, -210]];
    const MIS = [
      { n: 'Limpieza total', k: 'kill', g: 25, t: 150, p: 500, d: 'Elimina 25 gruñones antes de que se acabe el tiempo.' },
      { n: 'Relámpago', k: 'kill', g: 8, t: 45, p: 300, d: 'Elimina 8 gruñones en 45 segundos.' },
      { n: 'Racha furiosa', k: 'streak', g: 6, t: 120, p: 450, d: 'Encadena 6 gruñones, con menos de 3 s entre cada uno.' },
      { n: 'Los dorados', k: 'gold', g: 5, t: 120, p: 600, d: 'Cinco gruñones dorados andan sueltos: míralos en el radar y elimínalos.' },
      { n: 'Carrera urbana', k: 'cp', pts: RING1, t: 120, p: 500, d: 'Pasa por los 10 checkpoints en orden. Hay un salto de abismo en el camino.' },
      { n: 'Vuelta al perímetro', k: 'cp', pts: RING2, t: 150, p: 600, d: 'Rodea la ciudad por las avenidas exteriores: 8 checkpoints.' },
      { n: 'Cazapowerups', k: 'pow', g: 5, t: 90, p: 350, d: 'Recoge 5 powerups.' },
      { n: 'Cazahojas', k: 'coin', g: 10, t: 110, p: 400, d: 'Junta 10 hojas de cuaderno: algunas están sobre abismos y azoteas.' },
      { n: 'Turista de interiores', k: 'enter', g: 5, t: 120, p: 400, d: 'Entra a 5 edificios distintos.' },
      { n: 'Rey de la azotea', k: 'height', g: 60, t: 180, p: 800, d: 'Llega a la azotea de un rascacielos (más de 60 m). Usa los pads verdes.' },
      { n: 'Salto de fe', k: 'cross', g: 1, t: 90, p: 400, d: 'Cruza un abismo saltando desde la rampa naranja.' },
      { n: 'Triple abismo', k: 'cross', g: 3, t: 220, p: 700, d: 'Cruza 3 abismos distintos.' },
      { n: 'Turbo sostenido', k: 'speed', g: 6, v: 26, t: 90, p: 450, d: 'Mantén más de 26 m/s en la moto durante 6 segundos en total.' },
      { n: 'Aire libre', k: 'air', g: 2.1, t: 120, p: 500, d: 'Haz un salto de más de 2 segundos en el aire.' },
      { n: 'Sin bajarse', k: 'kill', g: 12, t: 100, f: 'bike', nd: true, p: 550, d: 'Elimina 12 gruñones sin bajarte de la moto.' },
      { n: 'A pie, sin moto', k: 'kill', g: 8, t: 120, f: 'foot', p: 450, d: 'Elimina 8 gruñones a pie, saltando sobre su cabeza.' },
      { n: 'Efecto en cadena', k: 'kill', g: 10, t: 150, f: 'fx', p: 600, d: 'Elimina 10 gruñones mientras tienes un powerup activo.' },
      { n: 'Cazarrascacielos', k: 'roof', g: 5, t: 150, p: 700, d: 'Cinco gruñones se subieron a las azoteas. Bájalos.' },
      { n: 'Ruta tecnológica', k: 'lm', g: 6, t: 150, p: 500, d: 'Visita 6 carteles de habilidades repartidos por la ciudad.' },
      { n: 'Gran Carmageddon', k: 'kill', g: 60, t: 240, p: 1200, d: 'La misión final: elimina 60 gruñones en 4 minutos.' }
    ];
    CITY.MIS = MIS;
    const beacon = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 60, 20, 1, true), new T.MeshBasicMaterial({ color: '#2fffa0', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })); beacon.visible = false; cg.add(beacon);
    const spawnSp = (list, gold, roof) => { let i = 0; cre.forEach(c => { if (!c.special) return; c.state = 'off'; c.g.visible = false; }); cre.filter(c => c.special).forEach(c => { if (i >= list.length) return; const q = list[i++]; placeCre(c, q[0], q[1], q[2] || 0); c.gold = !!gold; c.roof = !!roof; c.still = !!roof; c.special = true; c.rt = 0; c.m.geometry = gold ? gG : gN; }); };
    const clearSp = () => cre.forEach(c => { if (c.special) { c.state = 'off'; c.g.visible = false; c.gold = c.roof = c.still = false; } });
    const hudEl = document.createElement('div'); hudEl.id = 'cityHud'; hudEl.hidden = true;
    hudEl.innerHTML = '<div class="chT"><b id="chM">Ciudad BNIS</b><span id="chC"></span></div><div id="chP"></div><div class="chBar"><i id="chB"></i></div><div class="chHp"><span>Vida</span><div><i id="chHp"></i></div></div><canvas id="chMap" width="150" height="150"></canvas><div id="chFx"></div><div class="chR"><span>Puntos <b id="chS">0</b></span><span>Gruñones <b id="chK">0</b></span></div><button type="button" id="chBtn" class="btn pri">Misiones</button>';
    document.body.appendChild(hudEl);
    const css = document.createElement('style'); css.textContent = '#cityHud{position:fixed;right:10px;top:64px;width:176px;z-index:30;background:rgba(14,18,44,.82);color:#fff;border:2px solid #14213d;border-radius:14px;padding:8px 9px;font:600 12px/1.25 system-ui,sans-serif;pointer-events:auto;backdrop-filter:blur(4px)}#cityHud[hidden]{display:none}#cityHud .chT{display:flex;justify-content:space-between;gap:6px;font-size:13px}#cityHud .chT span{color:#ffd23f;font-variant-numeric:tabular-nums}#chP{margin:3px 0;color:#cfe3ff;min-height:15px}#cityHud .chBar{height:5px;border-radius:3px;background:#27315e;overflow:hidden;margin-bottom:5px}#cityHud .chHp{display:flex;align-items:center;gap:6px;margin:2px 0 4px}#cityHud .chHp div{flex:1;height:9px;background:#3a1f2c;border-radius:5px;overflow:hidden;border:1px solid #14213d}#chHp{display:block;height:100%;width:100%;background:#ff5d73;transition:width .15s}#chB{display:block;height:100%;width:0;background:#2fd08a;transition:width .2s}#chMap{display:block;width:150px;height:150px;border-radius:10px;background:#0a0f24;margin:4px auto}#chFx{display:flex;flex-wrap:wrap;gap:3px;min-height:4px}#chFx span{background:#2a3470;border-radius:8px;padding:1px 6px;font-size:11px}#cityHud .chR{display:flex;justify-content:space-between;margin:4px 0}#cityHud .chR b{color:#ffd23f}#chBtn{width:100%;min-height:34px;font-size:13px;margin-top:2px}@media (max-width:640px){#cityHud{width:132px;top:104px;padding:6px}#chMap{width:112px;height:112px}}';
    document.head.appendChild(css);
    const hudShow = on => { hudEl.hidden = !on; ST.hudOn = on; };
    const setP = (txt, frac) => { $('#chP').textContent = txt; $('#chB').style.width = Math.round(clamp(frac, 0, 1) * 100) + '%'; };
    const fmtT = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
    function endMission(ok, why) {
      const m = ST.cur; if (!m) return; const def = m.def; ST.cur = null; beacon.visible = false; clearSp();
      if (ok) { try { discMark('mg_city'); } catch (e) {} ST.score += def.p; ST.total += def.p; ST.done[m.i + 1] = 1; saveCity(); beep(660, .15); setTimeout(() => beep(880, .15), 120); setTimeout(() => beep(1180, .2), 250); const nd = Object.keys(ST.done).length; toastL('¡Misión cumplida! ' + def.n + ' · +' + def.p + ' puntos' + (nd === 20 ? ' · ¡Completaste las 20 misiones!' : ' (' + nd + '/20)'), 6000); }
      else toastL('Misión fallida: ' + def.n + (why ? ' · ' + why : ''), 5000);
      $('#chM').textContent = 'Ciudad BNIS'; $('#chC').textContent = ''; setP('Sin misión activa', 0);
    }
    function startMission(i) {
      if (ST.cur) endMission(false, 'abandonada'); const def = MIS[i], m = { i, def, time: def.t, p: 0, set: new Set(), cpi: 0, acc: 0, kt: 0, cbase: W2.coins.filter(c => c.got).length };
      ST.cur = m; ST.kt = []; CITY.crossSet.clear();
      if (def.k === 'gold') spawnSp(Array.from({ length: def.g }, () => rndOpen(40)), true, false);
      if (def.k === 'roof') { const rf = ROOFS.filter(r => r.top >= 9 && r.top < 40 && !r.tower).sort(() => cr() - .5).slice(0, def.g); spawnSp(rf.map(r => [r.x + (cr() - .5) * 3, r.z + (cr() - .5) * 3, r.top]), false, true); }
      if (def.k === 'cp') { beacon.visible = true; }
      $('#chM').textContent = (i + 1) + '. ' + def.n; toastL('Misión ' + (i + 1) + ': ' + def.n + ' — ' + def.d, 7000); hudShow(true);
    }
    CITY.startMission = startMission; CITY.endMission = endMission;
    function onKill(c) {
      const m = ST.cur; if (!m) return; const d = m.def, now = performance.now() / 1000;
      if (d.k === 'kill') { const f = d.f; if (f === 'bike' && !player.riding) return; if (f === 'foot' && player.riding) return; if (f === 'fx' && !fxOn()) return; m.p++; }
      else if (d.k === 'streak') { m.p = (now - m.kt < 3.2 && m.p > 0) ? m.p + 1 : 1; m.kt = now; }
      else if (d.k === 'gold') { if (c.gold && c.special) m.p++; }
      else if (d.k === 'roof') { if (c.roof) m.p++; }
    }
    function onPow() { const m = ST.cur; if (m && m.def.k === 'pow') m.p++; }
    function missionTick(dt) {
      const m = ST.cur; if (!m) return; const d = m.def; m.time -= dt;
      if (d.nd && !player.riding) { endMission(false, 'te bajaste de la moto'); return; }
      let cur = m.p, goal = d.g || 1, txt = '';
      if (d.k === 'kill' || d.k === 'streak' || d.k === 'gold' || d.k === 'roof' || d.k === 'pow') txt = (d.k === 'pow' ? 'Powerups ' : d.k === 'streak' ? 'Racha ' : 'Eliminados ') + m.p + ' / ' + goal;
      else if (d.k === 'cp') { goal = d.pts.length; const q = d.pts[m.cpi]; beacon.position.set(q[0], gnd(q[0], q[1]) + 30, q[1]); beacon.visible = true; if (Math.hypot(player.x - q[0], player.z - q[1]) < 8 && player.y < 14) { m.cpi++; beep(880, .1); if (m.cpi >= goal) { endMission(true); return; } } cur = m.cpi; txt = 'Checkpoint ' + cur + ' / ' + goal; }
      else if (d.k === 'coin') { cur = W2.coins.filter(c => c.got).length - m.cbase; txt = 'Hojas ' + cur + ' / ' + goal; }
      else if (d.k === 'enter') { cur = m.set.size; txt = 'Edificios ' + cur + ' / ' + goal; }
      else if (d.k === 'height') { cur = Math.max(0, player.y); txt = 'Altura ' + Math.round(cur) + ' / ' + goal + ' m'; if (!player.air && player.y >= goal) { endMission(true); return; } }
      else if (d.k === 'cross') { cur = CITY.crossSet.size; m.p = cur; txt = 'Abismos cruzados ' + Math.min(cur, goal) + ' / ' + goal; }
      else if (d.k === 'speed') { if (player.riding && Math.abs(bike.speed) >= d.v) m.acc += dt; cur = m.acc; txt = 'Velocidad sostenida ' + m.acc.toFixed(1) + ' / ' + goal + ' s'; }
      else if (d.k === 'air') { cur = Math.max(m.best || 0, CITY.airT); m.best = cur; txt = 'Aire ' + cur.toFixed(1) + ' / ' + goal + ' s'; }
      else if (d.k === 'lm') { cur = m.set.size; txt = 'Carteles ' + cur + ' / ' + goal; }
      if (d.k === 'cross' || d.k === 'enter' || d.k === 'lm' || d.k === 'coin') m.p = cur;
      $('#chC').textContent = fmtT(m.time); setP(txt, cur / goal);
      if (d.k !== 'cp' && d.k !== 'height' && cur >= goal) { endMission(true); return; }
      if (m.time <= 0) endMission(false, 'se acabó el tiempo');
    }
    CITY.crossSet = new Set(); CITY.airT = 0;
    CITY.openMissions = () => {
      const rows = MIS.map((q, i) => '<button type="button" class="mrow2" data-i="' + i + '"><b>' + (i + 1) + '. ' + q.n + (ST.done[i + 1] ? ' ✔' : '') + '</b><small>' + q.d + ' · ' + q.t + ' s · ' + q.p + ' pts</small></button>').join('');
      const leg = FXK.filter(k => k !== 'boom' || 1).map(k => FXD[k][0] + ' ' + FXD[k][2]).join(' · ');
      openModal('<span class="tag">Ciudad BNIS</span><h2>Central de misiones</h2><p>Los gruñones son unas criaturas azules y furiosas que se pasean por la ciudad. Si los embistes con la moto acelerando (más de 6 m/s) o saltas sobre su cabeza, hacen puf, sin sangre y sin drama. Si te tocan, te quitan vida; si estás quieto en la moto, te botan de ella. Tienes 100 de vida (el powerup ❤️ la recarga). Completadas: ' + Object.keys(ST.done).length + ' / 20 · Puntos totales: ' + ST.total + '</p><div class="mlist2">' + rows + '</div><p style="font-size:13px">Powerups: ' + leg + '. Los pads verdes te catapultan a las azoteas.</p><div class="mrow"><button class="btn" type="button" id="cmStop">Abandonar misión</button><button class="btn pri" type="button" id="cmOk" data-focus>Cerrar</button></div>', r => {
        r.querySelectorAll('.mrow2').forEach(b => b.addEventListener('click', () => { closeModal(); startMission(+b.dataset.i); }));
        $('#cmOk', r).addEventListener('click', closeModal); $('#cmStop', r).addEventListener('click', () => { closeModal(); if (ST.cur) endMission(false, 'abandonada'); });
      });
    };
    { const c2 = document.createElement('style'); c2.textContent = '.mlist2{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;margin:8px 0}.mrow2{text-align:left;border:2px solid #14213d;background:#fff;border-radius:12px;padding:7px 10px;cursor:pointer;font:inherit;color:#14213d}.mrow2 small{display:block;font-size:12px;color:#44506e;margin-top:2px}.mrow2:hover,.mrow2:focus-visible{background:#eaf3ff}'; document.head.appendChild(c2); }
    $('#chBtn').addEventListener('click', () => CITY.openMissions());
    W2.onEnter = () => { ST.hp = 100; ST.inv = 2.5; hudShow(true); };
    W2.onLeave = () => { bike.mega = false; hero.visible = true; if (ST.cur) { const d = ST.cur.def; ST.cur = null; beacon.visible = false; clearSp(); toastL('Misión cancelada: saliste de la ciudad'); } hudShow(false); };
    /* ===== mapa ===== */
    const base = document.createElement('canvas'); base.width = base.height = 2 * H; { const x = base.getContext('2d'); x.fillStyle = '#2d3242'; x.fillRect(0, 0, 2 * H, 2 * H); x.fillStyle = '#586079'; CITY.BC.forEach(cx => CITY.BC.forEach(cz => x.fillRect(cx + H - 20, cz + H - 20, 40, 40))); x.fillStyle = '#4cae62'; CITY.PARKS.forEach(p => x.fillRect(p.cx + H - 17, p.cz + H - 17, 34, 34)); BLD.forEach(b => { x.fillStyle = b.h > 40 ? '#e7e9f4' : b.enter ? '#e8c26b' : '#9aa1b8'; x.fillRect(b.x0 + H, b.z0 + H, b.x1 - b.x0, b.z1 - b.z0); }); x.fillStyle = '#05030f'; CH.forEach(c => x.fillRect(c.x0 + H, c.z0 + H, c.x1 - c.x0, c.z1 - c.z0)); x.fillStyle = '#ff8a3d'; CITY.RMP.forEach(r => x.fillRect(r.x0 + H, r.z0 + H, r.x1 - r.x0, r.z1 - r.z0)); x.fillStyle = '#ffd23f'; x.fillRect(H - 3, H - 3, 6, 6); }
    const mapC = $('#chMap'), mx = mapC.getContext('2d'); let mapT = 0;
    const drawMap = () => {
      const R = 75, px = clamp(player.x + H, R, 2 * H - R), pz = clamp(player.z + H, R, 2 * H - R); mx.clearRect(0, 0, 150, 150); mx.drawImage(base, px - R, pz - R, 2 * R, 2 * R, 0, 0, 150, 150);
      const toS = (x, z) => [x + H - (px - R), z + H - (pz - R)], dot = (x, z, c, r) => { const s = toS(x, z); if (s[0] < 2 || s[1] < 2 || s[0] > 148 || s[1] > 148) return; mx.fillStyle = c; mx.beginPath(); mx.arc(s[0], s[1], r, 0, TAU); mx.fill(); };
      cre.forEach(c => { if (c.state === 'on') dot(c.x, c.z, c.gold ? '#ffd23f' : '#ff4a4a', c.gold ? 3.4 : 2); }); pows.forEach(p => { if (p.on) dot(p.x, p.z, '#4cf1ff', 2.2); });
      const m = ST.cur; if (m && m.def.k === 'cp') { const q = m.def.pts[m.cpi]; const s = toS(q[0], q[1]); mx.strokeStyle = '#2fffa0'; mx.lineWidth = 2; mx.beginPath(); mx.arc(clamp(s[0], 6, 144), clamp(s[1], 6, 144), 5, 0, TAU); mx.stroke(); }
      PORTALS.forEach(p => { if (p.w === W2) dot(p.x, p.z, '#b58bff', 3); }); const s = toS(player.x, player.z); mx.save(); mx.translate(s[0], s[1]); mx.rotate(Math.atan2(Math.sin(player.yaw), Math.cos(player.yaw)) * -1 + Math.PI); mx.fillStyle = '#ffffff'; mx.strokeStyle = '#14213d'; mx.lineWidth = 1.5; mx.beginPath(); mx.moveTo(0, -6); mx.lineTo(4.5, 5); mx.lineTo(0, 2.5); mx.lineTo(-4.5, 5); mx.closePath(); mx.fill(); mx.stroke(); mx.restore();
    };
    /* ===== bucle de la ciudad ===== */
    let prevAir = false, airS = 0, ptimer = 0;
    const inside = (b, x, z) => b.inner && x > b.inner.x0 && x < b.inner.x1 && z > b.inner.z0 && z < b.inner.z1 && player.y < b.h - 1.2;
    W2.tick.push((t, dt) => {
      if (!ST.hudOn) hudShow(true);
      if (modalOpen) { drawMap(); return; }
      if (!CRN.act) hero.visible = !(ST.inv > 0 && !(ST.fx.shield > 0) && Math.floor(t * 14) % 2 === 0 && !player.riding);
      /* efectos */
      FXK.forEach(k => { if (ST.fx[k] > 0) ST.fx[k] -= dt; });
      if (ST.fx.turbo > 0) { if (player.riding) bike.boost = Math.max(bike.boost || 0, .6); if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) burst(V(player.x - Math.sin(player.yaw) * 1.2, player.y + .5, player.z - Math.cos(player.yaw) * 1.2), 3, 3); }
      /* tiempo en el aire */
      const air = player.air && !JET.on; if (air) airS += dt; else { if (prevAir && ST.fx.bounce > 0 && airS > .3) { player.air = true; player.on = null; player.vy = 17; player.jc = 0; burst(V(player.x, player.y + .2, player.z), 8, 3); } airS = 0; } prevAir = air; CITY.airT = airS;
      /* pads de salto */
      PADS.forEach(p => { p.cd -= dt; if (p.cd > 0) return; if ((player.x - p.x) ** 2 + (player.z - p.z) ** 2 < 2.6 * 2.6 && Math.abs(player.y - p.y) < 1.4 && !JET.on) { p.cd = .8; player.air = true; player.on = null; player.vy = p.vy; player.jc = 0; player.jumps = 0; burst(V(p.x, p.y + .3, p.z), 10, 4); beep(520, .09); setTimeout(() => beep(780, .09), 70); } });
      /* cruce de abismos */
      CH.forEach((c, i) => { const over = player.x > c.x0 && player.x < c.x1 && player.z > c.z0 && player.z < c.z1; if (over && player.y > -3) c.pend = true; else if (c.pend) { if (!player.air && player.y > -2) { CITY.crossSet.add(i); toast('¡Abismo cruzado!'); c.pend = false; } else if (player.y < -8) c.pend = false; } });
      /* interiores y carteles */
      const m = ST.cur; BLD.forEach(b => { if (b.enter && Math.abs(player.x - b.cx) < 12 && Math.abs(player.z - b.cz) < 12 && inside(b, player.x, player.z)) { if (!b.seen) { b.seen = true; } if (m && m.def.k === 'enter' && !m.set.has(b.id)) { m.set.add(b.id); beep(700, .08); toast('Edificio ' + m.set.size + ' / ' + m.def.g); } } });
      if (m && m.def.k === 'lm') CITY.LM.forEach(l => { if (!m.set.has(l.k) && Math.hypot(player.x - l.x, player.z - l.z) < 9 && player.y < 8) { m.set.add(l.k); beep(700, .08); toast(l.name + ' · ' + m.set.size + ' / ' + m.def.g); } });
      /* powerups */
      pows.forEach((p, i) => { if (!p.on) { p.t -= dt; if (p.t <= 0) { p.on = true; p.g.visible = true; } return; } p.g.position.y = p.y + Math.sin(t * 2.4 + i) * .25; p.ring.rotation.z = t * 2; if (Math.abs(player.y + .9 - p.y) < 3 && (player.x - p.x) ** 2 + (player.z - p.z) ** 2 < (player.riding ? 2.6 : 2) ** 2) { p.on = false; p.g.visible = false; p.t = 40; addFx(p.kind); } });
      /* gruñones */
      const spd = Math.hypot(player.vx || 0, player.vz || 0), frz = ST.fx.freeze > 0; ST.inv = Math.max(0, ST.inv - dt); bike.mega = ST.fx.turbo > 0;
      cre.forEach((c, i) => {
        if (c.state === 'off') return;
        if (c.state === 'dead') { if (!c.special) { c.rt -= dt; if (c.rt <= 0) { const p = rndOpen(35); placeCre(c, p[0], p[1]); c.g.scale.setScalar(.01); } } return; }
        const dx = player.x - c.x, dz = player.z - c.z, d = Math.hypot(dx, dz); c.g.scale.x = Math.min(1, c.g.scale.x + dt * 3); c.g.scale.y = c.g.scale.z = c.g.scale.x;
        if (frz || c.frozen > 0) { if (c.m.material !== creMatF) c.m.material = creMatF; } else if (c.m.material !== creMat) c.m.material = creMat;
        let sp = 0, vx = 0, vz = 0;
        if (!frz && !c.still) {
          if (d < 17 && d > .5 && Math.abs(player.y - c.y) < 4 && !c.special) { sp = 3.3; vx = dx / d; vz = dz / d; }
          else { if (Math.hypot(c.tx - c.x, c.tz - c.z) < 1.2 || c.rt <= 0) { const a = cr() * TAU, r = 6 + cr() * 14; c.tx = c.x + Math.cos(a) * r; c.tz = c.z + Math.sin(a) * r; c.rt = 3 + cr() * 4; } c.rt -= dt; const ex = c.tx - c.x, ez = c.tz - c.z, el = Math.hypot(ex, ez) || 1; sp = 1.6; vx = ex / el; vz = ez / el; }
          const nx = c.x + vx * sp * dt, nz = c.z + vz * sp * dt; if (sp > 0) { if (isOpen(nx, nz)) { c.x = nx; c.z = nz; c.yaw = Math.atan2(vx, vz); } else { c.rt = 0; } }
        } else if (!frz && c.still) { c.yaw = Math.atan2(dx, dz); }
        c.g.position.set(c.x, c.y + Math.abs(Math.sin(t * (sp > 0 ? 9 : 5) + c.ph)) * (sp > 0 ? .12 : .05), c.z);
        const fume = d < 22 || sp === 0; c.g.rotation.y = c.yaw !== undefined ? c.yaw : 0; c.m.rotation.z = frz ? 0 : Math.sin(t * 15 + c.ph) * (fume ? .12 : .04); c.m.rotation.x = frz ? 0 : Math.sin(t * 11 + c.ph) * .05;
        /* choque */
        { const dy = player.y - c.y, rd = player.riding ? 1.6 : 1.0;
          if (Math.abs(dy) < 2.6 && !player.warp) {
            if (player.air && player.vy < -2 && dy > .8 && d < 1.3) { player.vy = 12; player.jc = 0; player.air = true; player.on = null; popCre(c, 'stomp'); }
            else if (frz || ST.fx.shield > 0) { if (d < rd + .3 && Math.abs(dy) < 1.9) popCre(c, 'touch'); }
            else if (player.riding && bike.speed >= 6 && d < 1.9 && Math.abs(dy) < 1.9) popCre(c, 'ram');
            else if (d < rd && Math.abs(dy) < 1.7) hurt(c);
          } }
      });
      /* humo */
      puffs.forEach(p => { if (p.t < 0) return; p.t += dt; const k = p.t / .85; if (k >= 1) { p.t = -1; p.g.visible = false; return; } p.sp.forEach(s => { const r = s.u * k * 2.4; s.m.position.set(Math.cos(s.a) * r, s.h * 1.2 + k * 1.6, Math.sin(s.a) * r); s.m.scale.setScalar(.5 + k * 1.5); s.m.material.opacity = 1 - k; }); p.fl.scale.setScalar(.6 + k * 2.6); p.fl.material.opacity = Math.max(0, .9 - k * 3); });
      /* interfaz */
      ptimer -= dt; if (ptimer <= 0) { ptimer = .066; drawMap(); $('#chHp').style.width = Math.max(0, ST.hp) + '%'; $('#chHp').style.background = ST.hp > 60 ? '#2fd08a' : ST.hp > 30 ? '#ffc21a' : '#ff5d73'; $('#chS').textContent = ST.score; $('#chK').textContent = ST.kills; $('#chFx').innerHTML = FXK.filter(k => ST.fx[k] > 0).map(k => '<span>' + FXD[k][0] + ' ' + Math.ceil(ST.fx[k]) + '</span>').join(''); }
      missionTick(dt);
      if (!ST.cur) { $('#chC').textContent = ''; }
    });
  }
