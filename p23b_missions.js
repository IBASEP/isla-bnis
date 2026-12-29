  /* ---- ciudad: gruñones de 3 tipos, powerups, misiones variadas, HUD ---- */
  {
    const H = CITY.H, SC = CITY.SC, gnd = CITY.gnd, WALLS = CITY.WALLS, PADS = CITY.PADS, CH = CITY.CH, ROOFS = CITY.ROOFS, BLD = CITY.BLD, cr = CITY.cr, rint = CITY.rint, pickA = CITY.pickA, cg = CITY.g;
    const ST = { score: 0, kills: 0, fx: {}, cur: null, done: {}, total: 0, kt: [], hudOn: false, hp: 100, inv: 0, chute: false }; CITY.ST = ST;
    try { const q = JSON.parse(localStorage.getItem('isla-city2') || '{}'), q0 = JSON.parse(localStorage.getItem('isla-city') || '{}'); ST.done = q.done || {}; ST.total = q.total || q0.total || 0; } catch (e) {}
    const saveCity = () => { try { localStorage.setItem('isla-city2', JSON.stringify({ done: ST.done, total: ST.total })); } catch (e) {} };
    /* ===== utilidades ===== */
    const nearL = (v, d) => { for (let i = 0; i < SC.length; i++) if (Math.abs(v - SC[i]) < d) return true; return false; };
    const isOpen = (x, z) => { if (Math.abs(x) > H - 3 || Math.abs(z) > H - 3) return false; if (gnd(x, z) !== 0) return false; if (nearL(x, 9) || nearL(z, 9)) return true; if (Math.abs(x) < 19 && Math.abs(z) < 19) return true; return CITY.PARKS.some(p => Math.abs(x - p.cx) < 16 && Math.abs(z - p.cz) < 16); };
    const rndOpen = (minD) => { for (let t = 0; t < 80; t++) { const horiz = cr() < .5, line = pickA(SC), a = -H + 12 + cr() * (2 * H - 24), x = horiz ? a : line + (cr() - .5) * 12, z = horiz ? line + (cr() - .5) * 12 : a; if (!isOpen(x, z)) continue; if (CH.some(c => x > c.x0 - 20 && x < c.x1 + 20 && z > c.z0 - 20 && z < c.z1 + 20)) continue; if (minD && Math.hypot(x - player.x, z - player.z) < minD) continue; return [x, z]; } return [0, 30]; };
    /* todo el valle es habitable salvo la plaza: se bloquea solo lo sólido (paredes, muebles, árboles) */
    const wallAt = (x, z) => { for (let i = 0; i < WALLS.length; i++) { const w = WALLS[i]; if (w.top > .6 && x > w.x0 - .4 && x < w.x1 + .4 && z > w.z0 - .4 && z < w.z1 + .4) return true; } const cc = W2.circles; for (let i = 0; i < cc.length; i++) { const q = cc[i]; if ((x - q.x) * (x - q.x) + (z - q.z) * (z - q.z) < (q.r + .45) * (q.r + .45)) return true; } return false; };
    const HUTS = BLD.filter(b => b.enter && b.inner);
    const hutAt = (x, z) => { for (let i = 0; i < HUTS.length; i++) { const b = HUTS[i], q = b.inner; if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return b; } return null; };
    const hutSpot = () => { for (let t = 0; t < 14 && HUTS.length; t++) { const b = HUTS[Math.floor(cr() * HUTS.length)], q = b.inner, x = q.x0 + 1.8 + cr() * (q.x1 - q.x0 - 3.6), z = q.z0 + 1.8 + cr() * (q.z1 - q.z0 - 3.6); if (!wallAt(x, z) && !(Math.abs(x) < 23 && Math.abs(z) < 23)) return [x, z]; } return null; };
    const spotFor = (minD) => (HUTS.length && cr() < .14 && hutSpot()) || rndOpen(minD);
    const FXD = { time: ['⏱', '#ffd23f', 'Tiempo lento: los gruñones se mueven 3 veces más lento', 20], shield: ['🛡️', '#ff6b9a', 'Escudo: no te hacen daño y los derrotas con un toque', 20], turbo: ['🚀', '#ff8a3d', '¡TURBO BESTIA! Velocidad x3', 20], bounce: ['🦘', '#8bf06a', '¡Súper salto! Cada salto es 3 veces más alto', 20], boom: ['💥', '#ff4a4a', 'Explosión en mano: detónala cuando quieras (tecla B) o estalla sola a los 20 s', 20], x2: ['✨', '#c58bff', 'Puntos dobles', 20], jet: ['🎒', '#7fe9ff', 'Jetpack por 20 s: Espacio sube, X baja', 20], heal: ['❤️', '#ff5d73', 'Vida recuperada', 0] };
    const FXK = Object.keys(FXD), fxOn = () => FXK.some(k => (ST.fx[k] || 0) > 0);
    const fadeFlash = () => { try { fadeEl.classList.add('on'); setTimeout(() => fadeEl.classList.remove('on'), 260); } catch (e) {} };
    /* ===== gruñones: tres tipos de la misma especie ===== */
    const mxo = new T.Object3D(), mxF = (x, y, z, sx, sy, sz, rx, ry, rz) => { mxo.position.set(x, y, z); mxo.scale.set(sx || 1, sy || 1, sz || 1); mxo.rotation.set(rx || 0, ry || 0, rz || 0); mxo.updateMatrix(); return mxo.matrix.clone(); };
    const merge = parts => { const P = [], N = [], C = [], c3 = new T.Color(); parts.forEach(pt => { const g = (pt.g.index ? pt.g.toNonIndexed() : pt.g.clone()); g.applyMatrix4(pt.m); const pa = g.attributes.position, na = g.attributes.normal; c3.set(pt.c); for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); C.push(c3.r, c3.g, c3.b); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
    const SPEC = [
      /* azul «Tontín»: gordito, bizco, con la lengua afuera */
      { B: '#2aa9e8', Bd: '#1d8bc4', Bl: '#8fdcff', sc: 1.15, chase: 3.4, wander: 2.4, rad: 1, n: 26 },
      /* verde «Corredor»: pequeño y atlético con cinta roja; corre a toda velocidad */
      { B: '#3fd07f', Bd: '#25a35a', Bl: '#c4f7d6', sc: .9, chase: 9.45, wander: 5.04, rad: .8, n: 12 },
      /* rojo «Diablillo»: flaco y alto, con cuernos, cola y pezuñas; avanza a saltos */
      { B: '#ff5a4a', Bd: '#c8352a', Bl: '#ffb3a8', sc: 1.1, chase: 0, wander: 0, rad: .9, n: 10 },
      /* amarillo «Alfil»: figura de ajedrez, cara despreocupada; se mueve como las piezas (diagonal, recto, en L) */
      { B: '#fff04a', Bd: '#e8b800', Bl: '#fffbb0', sc: 1.05, chase: 8, wander: 5, rad: .85, n: 8 },
      /* morado «Archimago»: alto y anciano, barba blanca, capa y varita; se teletransporta */
      { B: '#9b5de5', Bd: '#6a35b8', Bl: '#e0c8ff', sc: 1.4, chase: 0, wander: 1.6, rad: 1, n: 8 },
      /* negro «Travieso»: flaquito, cejas de pillo, sonrisa chueca; corre 1,5 veces lo que el azul y rebota en los trampolines (sube a los edificios) */
      { B: '#1b1c24', Bd: '#0b0c11', Bl: '#5a5e74', sc: 1.1, chase: 5.1, wander: 3.6, rad: .9, n: 8 }
    ];
    const GOLD = { B: '#ffcf2a', Bd: '#e0a800', Bl: '#fff0a0', sc: 1.15 };
    const DARKB = { B: '#17508a', Bd: '#0e3560', Bl: '#4f93d0' };
    const gS = new T.SphereGeometry(1, 14, 10), gCy = new T.CylinderGeometry(1, 1, 1, 10), gBx = new T.BoxGeometry(1, 1, 1), gCo = new T.ConeGeometry(1, 1, 8), gCt = new T.CylinderGeometry(.32, 1, 1, 12), gTo = new T.TorusGeometry(1, .22, 6, 16);
    /* piezas de cada gruñón: cuerpo y cuatro miembros (con pivote en hombro/cadera) para poder animarlos */
    const creParts = (kind, pal) => {
      const B = pal.B, Bd = pal.Bd, Bl = pal.Bl, S = gS, Cy = gCy, Bx = gBx, Co = gCo, body = [], aL = [], aR = [], lL = [], lR = [], BK = '#14213d', WH = '#ffffff';
      const A = [aL, aR], Lg = [lL, lR], piv = { a: [[0, 0, 0], [0, 0, 0]], l: [[0, 0, 0], [0, 0, 0]] };
      const arm = (i, sx, sy, sz, len, r, hr, hc, hand) => { const sd = i ? 1 : -1; piv.a[i] = [sd * sx, sy, sz]; A[i].push({ g: Cy, m: mxF(sd * sx, sy - len / 2, sz, r, len / 2, r), c: B }, { g: S, m: mxF(sd * sx, sy - len, sz, hr, hr, hr), c: hc || Bd }); if (hand) hand(sd, A[i]); };
      const leg = (i, lx, hy, r, foot) => { const sd = i ? 1 : -1; piv.l[i] = [sd * lx, hy, 0]; Lg[i].push({ g: Cy, m: mxF(sd * lx, hy / 2, 0, r, hy / 2, r), c: Bd }); if (foot) foot(sd, Lg[i]); else Lg[i].push({ g: Bx, m: mxF(sd * lx, .05, .09, .24, .1, .36), c: '#12213e' }); };
      if (kind === 0) {
        /* AZUL: gordito y tontín (ojos bizcos y desparejos, lengua afuera, dientes de conejo) */
        body.push({ g: S, m: mxF(0, .85, 0, .54, .68, .52), c: B }, { g: S, m: mxF(0, .76, .36, .36, .4, .2), c: Bl });
        body.push({ g: S, m: mxF(-.21, 1.25, .4, .2, .2, .12), c: WH }, { g: S, m: mxF(.23, 1.17, .42, .11, .11, .09), c: WH });
        body.push({ g: S, m: mxF(-.1, 1.22, .5, .08, .08, .06), c: BK }, { g: S, m: mxF(.17, 1.16, .5, .055, .055, .05), c: BK });
        body.push({ g: Bx, m: mxF(-.22, 1.52, .44, .34, .07, .07, 0, 0, .35), c: '#12213e' }, { g: Bx, m: mxF(.23, 1.36, .46, .22, .06, .07, 0, 0, -.25), c: '#12213e' });
        body.push({ g: S, m: mxF(.04, .93, .47, .2, .13, .06), c: '#350a1a' }, { g: S, m: mxF(.1, .8, .5, .09, .15, .05), c: '#ff7aa8' }, { g: Bx, m: mxF(-.0, .99, .5, .075, .11, .03), c: WH }, { g: Bx, m: mxF(.09, .99, .5, .075, .11, .03), c: WH });
        body.push({ g: Co, m: mxF(.05, 1.62, 0, .09, .3, .09, 0, 0, -.5), c: Bd });
        [-1, 1].forEach(sd => body.push({ g: Co, m: mxF(sd * .5, 1.35, 0, .13, .4, .13, 0, 0, -sd * 1.2), c: Bl }));
        arm(0, .55, 1.0, .05, .55, .09, .14, Bd); arm(1, .55, 1.0, .05, .55, .09, .14, Bd);
        leg(0, .2, .35, .12); leg(1, .2, .35, .12);
      } else if (kind === 1) {
        /* VERDE: lean, determinado, cinta roja con cola al viento */
        body.push({ g: S, m: mxF(0, .82, 0, .4, .62, .38), c: B }, { g: S, m: mxF(0, .74, .27, .26, .36, .15), c: Bl });
        [-1, 1].forEach(sd => {
          body.push({ g: S, m: mxF(sd * .15, 1.18, .3, .11, .11, .08), c: WH }, { g: S, m: mxF(sd * .15, 1.17, .38, .055, .06, .04), c: BK });
          body.push({ g: Bx, m: mxF(sd * .16, 1.34, .33, .2, .05, .05, 0, 0, sd * .45), c: '#12213e' });
          body.push({ g: Co, m: mxF(sd * .36, 1.32, 0, .09, .55, .09, 0, 0, -sd * .6), c: Bl });
        });
        body.push({ g: gTo, m: mxF(0, 1.33, 0, .25, .25, .23, Math.PI / 2, 0, 0), c: '#ff3b57' }, { g: Bx, m: mxF(-.07, 1.33, -.34, .08, .07, .42, 0, .35, 0), c: '#ff3b57' }, { g: Bx, m: mxF(.1, 1.29, -.42, .08, .07, .4, 0, -.3, 0), c: '#d92a45' });
        body.push({ g: Bx, m: mxF(0, .96, .33, .22, .06, .03), c: '#350a1a' }, { g: Bx, m: mxF(-.13, .99, .32, .05, .05, .03, 0, 0, .8), c: '#350a1a' }, { g: Bx, m: mxF(.13, .99, .32, .05, .05, .03, 0, 0, -.8), c: '#350a1a' });
        arm(0, .42, .98, 0, .52, .075, .1, B); arm(1, .42, .98, 0, .52, .075, .1, B);
        leg(0, .17, .4, .1); leg(1, .17, .4, .1);
      } else if (kind === 2) {
        /* ROJO: demonio flaco, ojos rasgados, colmillos, cuernos curvos, cola con punta */
        body.push({ g: S, m: mxF(0, 1.0, 0, .29, .82, .26), c: B }, { g: S, m: mxF(0, .9, .2, .16, .5, .09), c: Bl });
        for (let k = 0; k < 3; k++) body.push({ g: Bx, m: mxF(0, .85 + k * .2, .27, .22 - k * .02, .03, .02), c: Bd });
        [-1, 1].forEach(sd => {
          body.push({ g: S, m: mxF(sd * .12, 1.56, .2, .1, .055, .06, 0, 0, sd * -.4), c: '#ffe83a' }, { g: Bx, m: mxF(sd * .12, 1.56, .26, .02, .08, .02), c: BK });
          body.push({ g: Bx, m: mxF(sd * .12, 1.68, .22, .2, .04, .05, 0, 0, sd * .55), c: '#3b0a0a' });
          body.push({ g: Co, m: mxF(sd * .17, 1.95, 0, .07, .46, .07, 0, 0, -sd * .3), c: '#fff0b0' }, { g: Co, m: mxF(sd * .3, 2.14, 0, .05, .22, .05, 0, 0, -sd * 1.0), c: '#fff0b0' });
          body.push({ g: Co, m: mxF(sd * .3, 1.55, 0, .07, .38, .07, 0, 0, -sd * 1.4), c: Bd });
        });
        body.push({ g: Bx, m: mxF(0, 1.4, .24, .2, .07, .04), c: '#350a1a' }); [-.07, .0, .07].forEach(x => body.push({ g: Co, m: mxF(x, 1.37, .26, .025, .07, .02, Math.PI), c: WH }));
        body.push({ g: Cy, m: mxF(0, .55, -.3, .035, .6, .035, .9, 0, 0), c: Bd }, { g: Co, m: mxF(0, .17, -.5, .12, .22, .03, 0, 0, 0), c: '#8f1d14' }, { g: Co, m: mxF(0, .25, -.55, .12, .26, .03, 0, 0, 0), c: '#8f1d14' });
        arm(0, .3, 1.55, 0, .9, .045, .07, Bd, (sd, L) => [-1, 0, 1].forEach(k => L.push({ g: Co, m: mxF(sd * .3 + k * .035, 1.55 - .98, 0, .02, .1, .02), c: '#350a1a' })));
        arm(1, .3, 1.55, 0, .9, .045, .07, Bd, (sd, L) => [-1, 0, 1].forEach(k => L.push({ g: Co, m: mxF(sd * .3 + k * .035, 1.55 - .98, 0, .02, .1, .02), c: '#350a1a' })));
        leg(0, .13, .88, .055, (sd, L) => L.push({ g: Co, m: mxF(sd * .13, .08, .06, .09, .2, .12, Math.PI / 2 + .0, 0, 0), c: '#350a1a' }));
        leg(1, .13, .88, .055, (sd, L) => L.push({ g: Co, m: mxF(sd * .13, .08, .06, .09, .2, .12, Math.PI / 2 + .0, 0, 0), c: '#350a1a' }));
      } else if (kind === 3) {
        /* AMARILLO: alfil de ajedrez, mitra con hendidura, cara de despreocupado */
        body.push({ g: gCy, m: mxF(0, .1, 0, .56, .2, .56), c: Bd }, { g: gCt, m: mxF(0, .68, 0, .5, 1.0, .5), c: B }, { g: gCy, m: mxF(0, 1.2, 0, .3, .07, .3), c: Bd }, { g: gTo, m: mxF(0, 1.19, 0, .3, .3, .3, Math.PI / 2, 0, 0), c: '#ffd23f' });
        body.push({ g: S, m: mxF(0, 1.52, 0, .3, .42, .3), c: B }, { g: S, m: mxF(0, 1.98, 0, .1, .1, .1), c: Bd });
        body.push({ g: Bx, m: mxF(.05, 1.72, .17, .42, .045, .3, 0, 0, -.65), c: '#c99a00' });
        [-1, 1].forEach(sd => {
          body.push({ g: S, m: mxF(sd * .12, 1.52, .24, .085, .085, .07), c: WH }, { g: S, m: mxF(sd * .12, 1.51, .3, .035, .04, .03), c: BK }, { g: S, m: mxF(sd * .12, 1.56, .25, .1, .06, .08), c: B });
          body.push({ g: S, m: mxF(sd * .21, 1.4, .22, .07, .045, .04), c: '#ff9a3d' });
        });
        body.push({ g: Bx, m: mxF(-.12, 1.66, .26, .15, .03, .04, 0, 0, .0), c: '#9a7a00' }, { g: Bx, m: mxF(.12, 1.7, .26, .16, .03, .04, 0, 0, -.45), c: '#9a7a00' });
        body.push({ g: Bx, m: mxF(0, 1.35, .29, .15, .028, .03), c: '#350a1a' }, { g: Bx, m: mxF(-.085, 1.37, .28, .035, .035, .03, 0, 0, .8), c: '#350a1a' }, { g: Bx, m: mxF(.085, 1.37, .28, .035, .035, .03, 0, 0, -.8), c: '#350a1a' });
        arm(0, .36, 1.0, .1, .4, .06, .09, B); arm(1, .36, 1.0, .1, .4, .06, .09, B);
        leg(0, .22, .12, .07, (sd, L) => L.push({ g: Bx, m: mxF(sd * .22, .035, .1, .2, .07, .28), c: '#12213e' })); leg(1, .22, .12, .07, (sd, L) => L.push({ g: Bx, m: mxF(sd * .22, .035, .1, .2, .07, .28), c: '#12213e' }));
      } else if (kind === 5) {
        /* NEGRO: travieso (cejas de pillo, pupilas hacia el lado, sonrisa chueca con dientes, orejas puntudas, colita) */
        const OR = '#ff7a2f';
        body.push({ g: S, m: mxF(0, .84, 0, .46, .66, .43), c: B }, { g: S, m: mxF(0, .74, .3, .3, .38, .16), c: Bd });
        [-1, 1].forEach(sd => {
          body.push({ g: S, m: mxF(sd * .17, 1.2, .37, .15, .135, .1), c: WH }, { g: S, m: mxF(sd * .17 + .055, 1.19, .46, .06, .075, .05), c: BK });
          body.push({ g: Bx, m: mxF(sd * .18, 1.42, .41, .28, .065, .06, 0, 0, sd * .5), c: OR });
          body.push({ g: Co, m: mxF(sd * .47, 1.42, 0, .13, .46, .1, 0, 0, -sd * .75), c: B });
        });
        body.push({ g: S, m: mxF(.02, .96, .4, .27, .1, .08, 0, 0, .18), c: '#2a0a14' });
        [-.12, -.04, .04, .12].forEach((x, i) => body.push({ g: Bx, m: mxF(x, 1.01 - i * .004, .47, .055, .06, .03, 0, 0, .18), c: WH }));
        body.push({ g: Co, m: mxF(.03, 1.64, .02, .08, .32, .08, .3, 0, .35), c: B });
        body.push({ g: Cy, m: mxF(0, .5, -.48, .045, .3, .045, -1.0, 0, 0), c: B }, { g: Co, m: mxF(0, .22, -.8, .11, .22, .06, -1.0, 0, 0), c: OR });
        arm(0, .5, 1.0, .05, .5, .075, .12, Bd, null); arm(1, .5, 1.0, .05, .5, .075, .12, Bd, null);
        leg(0, .19, .35, .1, (sd, L) => L.push({ g: Bx, m: mxF(sd * .19, .05, .1, .22, .1, .36), c: OR })); leg(1, .19, .35, .1, (sd, L) => L.push({ g: Bx, m: mxF(sd * .19, .05, .1, .22, .1, .36), c: OR }));
      } else {
        /* MORADO: anciano mago, túnica, barba blanca, capa, sombrero y báculo */
        body.push({ g: gCt, m: mxF(0, .64, 0, .64, 1.25, .6), c: '#7a3fd1' }, { g: gCy, m: mxF(0, .05, 0, .66, .1, .62), c: '#ffd23f' }, { g: gCy, m: mxF(0, 1.02, 0, .33, .07, .31), c: '#ffd23f' });
        body.push({ g: Bx, m: mxF(0, .95, -.3, .96, 1.05, .09, .12, 0, 0), c: '#4b1d99' }, { g: Bx, m: mxF(0, .45, -.36, .98, .09, .1, .12, 0, 0), c: '#ffd23f' }, { g: S, m: mxF(0, 1.15, -.04, .48, .22, .36), c: '#4b1d99' });
        body.push({ g: S, m: mxF(0, 1.52, 0, .3, .34, .3), c: B });
        body.push({ g: Co, m: mxF(0, 1.02, .22, .27, .95, .13, Math.PI, 0, 0), c: '#f6f6ff' }, { g: S, m: mxF(0, 1.34, .24, .2, .12, .1), c: '#f6f6ff' }, { g: S, m: mxF(-.1, 1.4, .28, .1, .055, .06, 0, 0, .3), c: '#f6f6ff' }, { g: S, m: mxF(.1, 1.4, .28, .1, .055, .06, 0, 0, -.3), c: '#f6f6ff' });
        [-1, 1].forEach(sd => {
          body.push({ g: S, m: mxF(sd * .105, 1.56, .27, .055, .055, .045), c: WH }, { g: S, m: mxF(sd * .105, 1.56, .31, .024, .026, .02), c: BK });
          body.push({ g: Bx, m: mxF(sd * .115, 1.65, .28, .17, .07, .07, 0, 0, sd * .35), c: '#f6f6ff' });
          body.push({ g: Co, m: mxF(sd * .31, 1.55, 0, .07, .3, .07, 0, 0, -sd * 1.35), c: Bl });
        });
        body.push({ g: S, m: mxF(0, 1.5, .31, .065, .08, .08), c: Bd });
        body.push({ g: gCy, m: mxF(0, 1.78, 0, .52, .05, .52), c: '#3b1a78' }, { g: Co, m: mxF(0, 2.32, 0, .38, 1.0, .38), c: '#4b1d99' }, { g: gCy, m: mxF(0, 1.84, 0, .4, .08, .4), c: '#ffd23f' }, { g: S, m: mxF(.08, 2.1, .3, .05, .05, .04), c: '#ffd23f' }, { g: S, m: mxF(-.1, 2.35, .22, .04, .04, .04), c: '#ffd23f' });
        arm(0, .5, 1.0, .05, .5, .07, .1, Bl);
        arm(1, .5, 1.0, .05, .5, .07, .1, Bl, (sd, L) => { L.push({ g: Cy, m: mxF(sd * .5, .95, .3, .035, 1.9, .035), c: '#8a5a2b' }, { g: S, m: mxF(sd * .5, 1.98, .3, .12, .12, .12), c: '#8ff3ff' }, { g: gTo, m: mxF(sd * .5, 1.9, .3, .12, .12, .12, Math.PI / 2, 0, 0), c: '#ffd23f' }); });
        leg(0, .2, .1, .07, (sd, L) => L.push({ g: Bx, m: mxF(sd * .2, .04, .12, .22, .08, .3), c: '#2c1160' })); leg(1, .2, .1, .07, (sd, L) => L.push({ g: Bx, m: mxF(sd * .2, .04, .12, .22, .08, .3), c: '#2c1160' }));
      }
      return { body, aL, aR, lL, lR, piv };
    };
    const merge2 = (parts, o) => { const g = merge(parts); if (o) g.translate(-o[0], -o[1], -o[2]); return g; };
    const creGeoSet = pal => { const q = creParts(pal.kind, pal); return { body: merge2(q.body), aL: merge2(q.aL, q.piv.a[0]), aR: merge2(q.aR, q.piv.a[1]), lL: merge2(q.lL, q.piv.l[0]), lR: merge2(q.lR, q.piv.l[1]), piv: q.piv, full: merge(q.body.concat(q.aL, q.aR, q.lL, q.lR)) }; };
    const creMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad }), creMatF = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, color: '#9fe8ff', emissive: '#4cc9f0', emissiveIntensity: .5 });
    const GSET = SPEC.map((sp, k) => creGeoSet(Object.assign({ kind: k }, sp))), GSETD = creGeoSet(Object.assign({ kind: 0 }, DARKB));
    const GEO = GSET.map(q => q.full);
    const gGold = merge(creParts(0, GOLD).body.concat(...['aL', 'aR', 'lL', 'lR'].map(k => creParts(0, GOLD)[k])));
    const cre = [], NS = 8, NC = SPEC.reduce((a, s) => a + s.n, 0);
    { SPEC.forEach((sp, ki) => { for (let n = 0; n < sp.n; n++) cre.push(mkCre(ki, false, ki === 0 && n < 5)); }); for (let i = 0; i < NS; i++) cre.push(mkCre(0, true)); }
    function mkCre(kind, sp, dark) {
      const g = new T.Group(), set = dark ? GSETD : GSET[kind], sc = sp ? 1.15 : SPEC[kind].sc, m = new T.Mesh(sp ? gGold : set.body, creMat); m.castShadow = true; m.scale.setScalar(sc); g.add(m); g.rotation.order = 'YXZ';
      const limbs = []; if (!sp) [['aL', set.piv.a[0]], ['aR', set.piv.a[1]], ['lL', set.piv.l[0]], ['lR', set.piv.l[1]]].forEach(([k, pv]) => { const l = new T.Mesh(set[k], creMat); l.castShadow = true; l.scale.setScalar(sc); l.position.set(pv[0] * sc, pv[1] * sc, pv[2] * sc); g.add(l); limbs.push(l); });
      g.visible = false; cg.add(g);
      return { g, m, limbs, kind, special: sp, dark: !!dark, state: 'off', x: 0, y: 0, z: 0, tx: 0, tz: 0, ph: cr() * 7, wph: cr() * 7, rt: 0, gold: false, h: 0, vy: 0, air: false, cd: cr(), dm: 0, frozen: 0, yaw: 0, blk: 0, wd: null };
    }
    CITY.mkCre = mkCre;
    { const dk = cre.filter(c => c.dark); if (dk.length) dk[Math.floor(Math.random() * dk.length)].bonus = true; }
    const cmat = (c, mat) => { if (c.m.material === mat) return; c.m.material = mat; c.limbs.forEach(l => { l.material = mat; }); };
    const cgold = c => { c.m.geometry = gGold; c.limbs.forEach(l => { l.visible = false; }); };
    const cnorm = c => { c.m.geometry = (c.dark ? GSETD : GSET[c.kind]).body; c.limbs.forEach(l => { l.visible = true; }); };
    const placeCre = (c, x, z, y) => { c.x = x; c.z = z; c.y = y === undefined ? 0 : y; c.state = 'on'; c.roof = null; c.tgt = null; c.padGo = null; c.g.visible = true; c.g.scale.setScalar(.01); c.tx = x; c.tz = z; c.rt = 0; cmat(c, creMat); c.frozen = 0; c.wx = null; c.seg = null; if (!c.special && !c.gold) cnorm(c); c.h = 0; c.air = false; c.cd = .2 + cr(); };
    cre.forEach(c => { if (!c.special) { const p = spotFor(30); placeCre(c, p[0], p[1]); c.g.scale.setScalar(1); } });
    CITY.ensure = () => { cre.forEach(c => { if (!c.special && c.state === 'dead') { const p = spotFor(30); placeCre(c, p[0], p[1]); } }); };
    /* humo */
    const puffs = []; for (let i = 0; i < 12; i++) { const g = new T.Group(); g.visible = false; cg.add(g); const sp = []; for (let k = 0; k < 8; k++) { const m = new T.Mesh(new T.IcosahedronGeometry(.5, 1), new T.MeshBasicMaterial({ color: k % 3 ? '#eeeef6' : '#c9cbd8', transparent: true, opacity: 1, depthWrite: false })); g.add(m); sp.push({ m, a: k / 8 * TAU + cr(), u: .6 + cr() * .7, h: cr() * .8 }); } const fl = new T.Mesh(new T.SphereGeometry(.6, 10, 8), new T.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 1, depthWrite: false })); g.add(fl); puffs.push({ g, sp, fl, t: -1 }); }
    const puff = (x, y, z, gold, col) => { const p = puffs.find(q => q.t < 0) || puffs[0]; p.t = 0; p.g.visible = true; p.g.position.set(x, y + .7, z); p.fl.material.color.set(col || (gold ? '#fff2a0' : '#bfefff')); burst(V(x, y + 1, z), 10, 5); };
    const popCre = (c, how) => {
      if (c.state !== 'on') return; c.state = 'dead'; c.g.visible = false; puff(c.x, c.y + (c.h || 0), c.z, c.gold, c.kind === 1 ? '#c4ffd6' : c.kind === 2 ? '#ffd0c8' : c.kind === 3 ? '#fff6a8' : c.kind === 4 ? '#e6d0ff' : c.kind === 5 ? '#c3c6dc' : null); beep(c.gold ? 880 : 520 + rint(0, 120), .12);
      const mult = (ST.fx.x2 > 0 ? 2 : 1), pts = (c.gold ? 50 : 10 + c.kind * 5) * mult; ST.score += pts; ST.kills++; c.rt = c.special ? 0 : 12 + cr() * 8;
      onKill(c);
      if (c.dark && c.bonus && how === 'stomp' && CITY.bonusStart && !CITY.bonusOn) setTimeout(() => CITY.bonusStart(3), 280);
    };
    CITY.popCre = popCre; CITY.cre = cre; CITY.SPEC = SPEC; CITY.GEO = GEO; CITY.creMat = creMat; CITY.puff = puff; CITY.rndOpen = rndOpen; CITY.isOpen = isOpen;
    /* ===== vida y combate ===== */
    const dieCity = () => { ST.hp = 100; ST.inv = 3; if (player.riding) dismount(); if (ST.cur) endMission(false, 'te quedaste sin vida'); stopChute(); player.x = 0; player.z = 2; player.y = 0; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; FXK.forEach(k => { ST.fx[k] = 0; }); boomShow(false); endSup(true); toastL('¡Los gruñones te derrotaron! Reapareces en la plaza con la vida llena.', 4500); };
    const hurt = (c) => {
      if (ST.inv > 0 || ST.fx.shield > 0 || (ST.sup && ST.sup.t > 0) || player.warp) return; ST.hp -= [10, 12, 15, 12, 15, 14][c.kind] || 12; ST.inv = 1.6; beep(150, .25); burst(V(player.x, player.y + 1.2, player.z), 10, 4);
      const dx = player.x - c.x, dz = player.z - c.z, d = Math.hypot(dx, dz) || 1, was = player.riding;
      if (was) dismount();
      player.vx = dx / d * 9; player.vz = dz / d * 9; player.vy = 7; player.air = true; player.on = null; player.jc = 0;
      if (ST.hp <= 0) dieCity(); else toast((was ? '¡Te tiraron de la moto! ' : '¡Ay! ') + 'Vida: ' + ST.hp + ' / 100');
    };
    /* ===== powerups ===== */
    const pows = [], PK = FXK.slice();
    const powTex = {}; PK.forEach(k => { powTex[k] = ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = FXD[k][1]; x.beginPath(); x.arc(64, 64, 56, 0, TAU); x.fill(); x.lineWidth = 7; x.strokeStyle = '#ffffff'; x.stroke(); x.font = '64px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#14213d'; x.fillText(FXD[k][0], 64, 70); }); });
    const mkPow = (x, y, z, kind) => { const g = new T.Group(); g.position.set(x, y, z); cg.add(g); const sp = new T.Sprite(new T.SpriteMaterial({ map: powTex[kind], transparent: true })); sp.scale.set(2.6, 2.6, 1); sp.position.y = .2; g.add(sp); const ring = new T.Mesh(new T.TorusGeometry(1.5, .1, 8, 24), new T.MeshBasicMaterial({ color: FXD[kind][1] })); ring.rotation.x = Math.PI / 2; ring.position.y = -.4; g.add(ring); pows.push({ g, ring, sp, x, y, z, kind, t: 0, on: true }); return pows[pows.length - 1]; };
    /* oleadas: cada 20 s los powerups desaparecen (parpadean los últimos 3 s) y reaparece la misma cantidad en otros lugares */
    const NPS = 22, NPR = 6; let powWave = 20, powSeq = 0;
    const roofPool = () => ROOFS.filter(r => r.top >= 9 && r.top < 40 && !r.tower);
    const placePow = (p, roof) => {
      if (p.occ) { const ix = CITY.occ.indexOf(p.occ); if (ix >= 0) CITY.occ.splice(ix, 1); p.occ = null; }
      let pos = null;
      if (roof) { const rf = roofPool().sort(() => cr() - .5); for (let i = 0; i < rf.length && !pos; i++) { const sp = CITY.roofSpot(rf[i].bld, rf[i].top, 16); if (sp) pos = [sp[0], rf[i].top + 1.9, sp[1], rf[i].top + 1.4]; } }
      if (!pos) { let q, t = 0; do { q = rndOpen(0); t++; } while (t < 120 && !CITY.free(q[0], q[1], 1.5, 16)); pos = [q[0], 1.9, q[1], 1.5]; }
      p.x = pos[0]; p.y = pos[1]; p.z = pos[2]; p.occ = [pos[0], pos[2], pos[3]]; CITY.occ.push(p.occ); p.roof = !!roof;
      p.kind = PK[(powSeq++ * 3 + Math.floor(cr() * PK.length)) % PK.length]; if (p.kind === 'jet' && (JET.has && !ST.jetTemp)) p.kind = 'time'; p.sp.material.map = powTex[p.kind]; p.ring.material.color.set(FXD[p.kind][1]); p.on = true; p.g.visible = true; p.g.position.set(p.x, p.y, p.z);
    };
    for (let i = 0; i < NPS + NPR; i++) { const p = mkPow(0, 1.9, 0, PK[i % PK.length]); placePow(p, i >= NPS); }
    CITY.powWaveIn = () => powWave;
    const nextWave = () => { powWave = 20; pows.forEach((p, i) => placePow(p, i >= NPS)); };
    const addFx = k => {
      const d = FXD[k][3]; toast(FXD[k][0] + ' ' + FXD[k][2]); beep(740, .16); setTimeout(() => beep(990, .12), 90); if (window.S6) S6.pick();
      if (k === 'jet') { if (JET.has && !ST.jetTemp) { ST.fx.jet = 0; toast('Ya tienes el jetpack'); return; } ST.jetTemp = true; JET.has = true; try { document.getElementById('btnJet').hidden = false; setJet(true, true); } catch (e) {} }
      if (k === 'heal') { ST.hp = 100; }
      else { ST.fx[k] = d; ST.last = k; }
      if (k === 'boom') boomShow(true);
      onPow(k);
    };
    /* explosión en mano: círculo rojo en el suelo con el radio del estallido, cuenta atrás y detonación a voluntad */
    const BOOM_R = 30;
    const boomRing = new T.Mesh(new T.RingGeometry(BOOM_R - 1.1, BOOM_R, 72), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false })); boomRing.rotation.x = -Math.PI / 2; boomRing.visible = false; cg.add(boomRing);
    const boomDisc = new T.Mesh(new T.CircleGeometry(BOOM_R - 1.1, 48), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false })); boomDisc.rotation.x = -Math.PI / 2; boomDisc.visible = false; cg.add(boomDisc);
    const boomBtn = document.createElement('button'); boomBtn.type = 'button'; boomBtn.id = 'boomBtn'; boomBtn.hidden = true; document.body.appendChild(boomBtn);
    function boomShow(on) { boomRing.visible = boomDisc.visible = on; boomBtn.hidden = !on; }
    function boomBlast(auto) {
      if (!(ST.fx.boom > 0)) return; ST.fx.boom = 0; boomShow(false); let n = 0;
      cre.forEach((c, i) => { if (c.state === 'on' && Math.hypot(c.x - player.x, c.z - player.z) < BOOM_R) { n++; setTimeout(() => popCre(c, 'boom'), 30 + (i % 14) * 45); } });
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = 4 + k * 1.9; setTimeout(() => puff(player.x + Math.cos(a) * r, player.y, player.z + Math.sin(a) * r, false, '#ffb089'), k * 35); }
      burst(V(player.x, player.y + 1, player.z), 40, 9); if (window.S6) { S6.thud && S6.thud(); setTimeout(() => S6.splat && S6.splat(), 60); } else beep(90, .4);
      toastL(auto ? '💥 ¡La explosión estalló sola! Derrotaste a ' + n + ' gruñones' : '💥 ¡BOOM! Derrotaste a ' + n + ' gruñones', 3800);
    }
    CITY.boomBlast = boomBlast;
    boomBtn.addEventListener('click', () => boomBlast(false)); boomBtn.addEventListener('touchstart', e => { e.preventDefault(); boomBlast(false); }, { passive: false });
    addEventListener('keydown', e => { if (e.code === 'KeyB' && !e.repeat && !modalOpen && W === W2 && !(e.target && e.target.closest && e.target.closest('input,select,textarea'))) boomBlast(false); });
    /* brillo del personaje según el poder activo */
    const auraM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending }), aura = new T.Mesh(new T.SphereGeometry(1.5, 20, 14), auraM); aura.visible = false; cg.add(aura);
    const auraCol = () => { if (ST.sup && ST.sup.t > 0) return ST.sup.col; let best = null, bt = 0; FXK.forEach(k => { if (k !== 'heal' && ST.fx[k] > 0) { const tt = ST.fx[k]; if (!best || (ST.last === k)) { best = k; bt = tt; } } }); return best ? FXD[best][1] : null; };
    /* superpoderes de los bonus: invencibilidad, súper salto y gigante */
    const SUPD = { inv: ['INVENCIBLE', '#ffe14a'], sky: ['SÚPER SALTO', '#4dd2ff'], giant: ['GIGANTE', '#ff7ad9'] };
    function startSup(id, secs) {
      endSup(true); ST.sup = { id, t: secs, tot: secs, name: SUPD[id][0], col: SUPD[id][1] };
      
      toastL('★ ¡SUPERPODER: ' + SUPD[id][0] + '! Dura ' + Math.round(secs) + ' s', 4200); if (window.S6) S6.pick();
    }
    function endSup(silent) {
      if (!ST.sup) return; ST.sup = null; if (!silent) toastL('El superpoder terminó', 2600);
    }
    CITY.startSup = startSup; CITY.endSup = endSup;
    /* mini sismo al caer con el súper salto: derrota a los gruñones cercanos */
    function quake() {
      let n = 0; cre.forEach((c, i) => { if (c.state === 'on' && Math.hypot(c.x - player.x, c.z - player.z) < 24) { n++; setTimeout(() => popCre(c, 'quake'), 40 + (i % 10) * 40); } });
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; puff(player.x + Math.cos(a) * 5, player.y, player.z + Math.sin(a) * 5, false, '#d9c9a8'); }
      burst(V(player.x, player.y + .3, player.z), 30, 8); if (window.S6) { S6.thud && S6.thud(); } CITY.shake = .5; if (n) toast('¡Mini sismo! Derrotaste a ' + n + ' gruñones');
    }
    CITY.quake = quake;
    /* ===== objetos de misión: cajas, barriles, letras, paracaídas, blancos ===== */
    const beam = (col, h, r) => { const m = new T.Mesh(new T.CylinderGeometry(r || .35, r || .35, h || 40, 10, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false })); m.visible = false; cg.add(m); return m; };
    const brk = []; for (let i = 0; i < 14; i++) { const g = new T.Group(); g.visible = false; cg.add(g); const cr1 = new T.Group(); const bx0 = new T.Mesh(new T.BoxGeometry(1.5, 1.5, 1.5), M('#c18a55')); bx0.position.y = .75; bx0.castShadow = true; cr1.add(bx0); [-1, 1].forEach(s => { const b = new T.Mesh(new T.BoxGeometry(1.56, .16, 1.56), M('#7a4f2a')); b.position.y = .75 + s * .5; cr1.add(b); }); g.add(cr1); const br1 = new T.Group(); const cy0 = new T.Mesh(new T.CylinderGeometry(.62, .62, 1.5, 12), M('#e63946')); cy0.position.y = .75; cy0.castShadow = true; br1.add(cy0); [-1, 1].forEach(s => { const b = new T.Mesh(new T.CylinderGeometry(.65, .65, .14, 12), M('#ffd23f')); b.position.y = .75 + s * .42; br1.add(b); }); g.add(br1); const bm = beam('#ffb35c', 24, .5); brk.push({ g, cr1, br1, bm, x: 0, y: 0, z: 0, on: false }); }
    const ltx = ['B', 'N', 'I', 'S'].map((ch, i) => ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = ['#ff5a5a', '#ffd23f', '#4cd07a', '#4c9aff'][i]; x.beginPath(); x.arc(64, 64, 58, 0, TAU); x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#14213d'; x.font = '700 78px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); }));
    const lets = ltx.map((tx, i) => { const g = new T.Group(); g.visible = false; cg.add(g); const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true })); sp.scale.set(3.2, 3.2, 1); g.add(sp); const bm = beam(['#ff5a5a', '#ffd23f', '#4cd07a', '#4c9aff'][i], 30, .45); return { g, bm, i, x: 0, z: 0, on: false }; });
    /* paquete (entrega) y paracaídas */
    const pkgG = new T.Group(); pkgG.visible = false; cg.add(pkgG); { const b = new T.Mesh(new T.BoxGeometry(1.3, 1.1, 1.3), M('#c18a55')); b.position.y = .55; pkgG.add(b); const r1 = new T.Mesh(new T.BoxGeometry(1.34, 1.14, .22), M('#e63946')); r1.position.y = .55; pkgG.add(r1); }
    const packG = new T.Group(); packG.visible = false; cg.add(packG); { const b = new T.Mesh(new T.BoxGeometry(1.1, 1.5, .6), M('#ff8a3d')); b.position.y = .85; packG.add(b); const s1 = new T.Mesh(new T.BoxGeometry(1.15, .25, .65), M('#ffffff')); s1.position.y = 1.0; packG.add(s1); const ring = new T.Mesh(new T.TorusGeometry(1.3, .08, 8, 24), new T.MeshBasicMaterial({ color: '#ff8a3d' })); ring.rotation.x = Math.PI / 2; ring.position.y = .2; packG.add(ring); packG.userData.beam = beam('#ff8a3d', 30, .5); }
    const canopy = new T.Group(); canopy.visible = false; cg.add(canopy); { const dome = new T.Mesh(new T.SphereGeometry(2.3, 18, 8, 0, TAU, 0, Math.PI / 2), new T.MeshToonMaterial({ color: '#ff8a3d', gradientMap: grad, side: T.DoubleSide })); dome.scale.set(1, .62, 1); dome.position.y = 4.0; canopy.add(dome); for (let k = 0; k < 4; k++) { const st = new T.Mesh(new T.SphereGeometry(2.33, 18, 8, k * Math.PI / 2, Math.PI / 4, 0, Math.PI / 2), new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, side: T.DoubleSide })); st.scale.set(1, .62, 1); st.position.y = 4.0; canopy.add(st); }
      const pts = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; pts.push(new T.Vector3(Math.cos(a) * 2.2, 4.0, Math.sin(a) * 2.2), new T.Vector3(0, 1.9, 0)); } canopy.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#ffffff' }))); }
    const tgtG = new T.Group(); tgtG.visible = false; cg.add(tgtG); let tgtRing, tgtBeam; { tgtRing = new T.Mesh(new T.RingGeometry(.62, 1, 40), new T.MeshBasicMaterial({ color: '#ff3b57', side: T.DoubleSide, transparent: true, opacity: .85 })); tgtRing.rotation.x = -Math.PI / 2; tgtRing.position.y = .12; tgtG.add(tgtRing); const r2 = new T.Mesh(new T.RingGeometry(.28, .5, 40), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, transparent: true, opacity: .85 })); r2.rotation.x = -Math.PI / 2; r2.position.y = .13; tgtG.add(r2); const c0 = new T.Mesh(new T.CircleGeometry(.12, 20), new T.MeshBasicMaterial({ color: '#ff3b57', side: T.DoubleSide })); c0.rotation.x = -Math.PI / 2; c0.position.y = .14; tgtG.add(c0); tgtBeam = beam('#ff3b57', 70, .6); }
    function stopChute() { ST.chute = false; canopy.visible = false; }
    function clearObjs() { if (CITY.tomStop) CITY.tomStop(); brk.forEach(b => { b.on = false; b.g.visible = false; b.bm.visible = false; }); lets.forEach(l => { l.on = false; l.g.visible = false; l.bm.visible = false; }); pkgG.visible = false; packG.visible = false; packG.userData.beam.visible = false; tgtG.visible = false; tgtBeam.visible = false; stopChute(); beacon.visible = false; beacon2.visible = false; }
    const putBrk = (i, x, y, z, kind) => { const b = brk[i]; b.x = x; b.y = y; b.z = z; b.on = true; b.kind = kind; b.g.visible = true; b.g.position.set(x, y, z); b.cr1.visible = kind === 'crate'; b.br1.visible = kind === 'barrel'; b.bm.visible = true; b.bm.position.set(x, y + 12, z); };
    const gotoM = (i) => { const q = MIS[i]; startMission(i); return q; };
    /* ===== misiones ===== */
    const P_ = (i, j) => [SC[i], SC[j]], RING1 = [[30, 30], [90, 30], [90, -30], [90, -90], [30, -90], [-30, -90], [-30, -30], [-90, -30], [-90, 30], [0, 0]];
    const RING2 = [[210, -210], [210, 0], [210, 210], [0, 210], [-210, 210], [-210, 0], [-210, -210], [0, -210]];
    const plen = (pts, s) => { let L = 0, px = s[0], pz = s[1]; pts.forEach(q => { L += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; }); return L; };
    const tight = (pts, s, v, k) => Math.ceil(plen(pts, s) / v + k);
    const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
    const CAT = ['Gruñones', 'Conducción', 'Acrobacias', 'Exploración', 'Destrucción', 'Paracaídas', 'Puntería'];
    const circ = (id, n, d, pts, s0, t, p, extra) => Object.assign({ id, c: 1, n, d, k: 'cp', pts, t, p, bike: true, st: [s0[0], s0[1], yawTo(s0, pts[0])] }, extra || {});
    const MIS = [
      { id: 'relampago', c: 0, n: 'Relámpago', k: 'kill', g: 8, t: 45, p: 300, d: 'Derrota a 8 gruñones en 45 segundos. Apareces en una zona con muchos.' },
      { id: 'limpieza', c: 0, n: 'Limpieza total', k: 'kill', g: 25, t: 150, p: 500, d: 'Derrota a 25 gruñones antes de que se acabe el tiempo.' },
      { id: 'racha', c: 0, n: 'Racha furiosa', k: 'streak', g: 6, t: 120, p: 450, d: 'Encadena 6 gruñones, con menos de 3 segundos entre cada uno.' },
      { id: 'dorados', c: 0, n: 'Los dorados', k: 'gold', g: 5, t: 120, p: 600, d: 'Cinco gruñones dorados andan sueltos: búscalos en el radar y derrótalos.' },
      { id: 'verdes', c: 0, n: 'Cazaverdes', k: 'kill', kind: 1, g: 6, t: 130, p: 550, d: 'Los verdes son pequeños y corren a toda velocidad con su cinta roja. Derrota a 6 de ellos (usa la moto).' },
      { id: 'rojos', c: 0, n: 'Diablillos rojos', k: 'kill', kind: 2, g: 5, t: 140, p: 600, d: 'Los rojos, flacos y con cuernos, te persiguen a saltos. Pisa su cabeza al caer o embístelos: derrota a 5.' },
      { id: 'amarillos', c: 0, n: 'Alfiles amarillos', k: 'kill', kind: 3, g: 6, t: 130, p: 650, d: 'Los amarillos se mueven como piezas de ajedrez (diagonal, recto o en L) y no se detienen nunca. Derrota a 6 de ellos.' },
      { id: 'morados', c: 0, n: 'Magos morados', k: 'kill', kind: 4, g: 5, t: 140, p: 700, d: 'Los morados son magos ancianos que se teletransportan en una nube de humo y aparecen cerca de ti. Derrota a 5 de ellos.' },
      { id: 'carmageddon', c: 0, n: 'Gran Carmageddon', k: 'kill', g: 60, t: 240, p: 1200, d: 'La misión final de la zona: derrota a 60 gruñones en 4 minutos.' },
      circ('manzana', 'Vuelta a la manzana', 'Da la vuelta completa a la manzana central pasando por las 4 balizas. El tiempo es justísimo: usa turbo (Shift) en las rectas.', [[-30, 30], [-30, -30], [30, -30], [30, 30]], [30, 30], 0, 450, {}),
      circ('centro', 'Circuito del centro', 'Un circuito de 6 balizas por el centro de la ciudad, contra reloj justo.', [[90, 30], [90, -30], [30, -30], [-30, -30], [-30, 30], [30, 30]], [30, 30], 0, 550, {}),
      circ('urbana', 'Carrera urbana', 'Pasa por las 10 balizas en orden. Hay un salto de abismo en el camino.', RING1, [-6, 30], 120, 500, {}),
      circ('perimetro', 'Vuelta al perímetro', 'Rodea la ciudad por las avenidas exteriores: 8 balizas.', RING2, [150, -210], 150, 600, {}),
      circ('avenida', 'Avenida a fondo', 'Cruza la ciudad de lado a lado por la Av. Amarilla, de punta a punta, sin soltar el acelerador.', [[-100, 30], [0, 30], [100, 30], [200, 30]], [-205, 30], 0, 500, { t: 0 }),
      { id: 'entrega', c: 1, n: 'Entrega urgente', k: 'cp', pts: [[-150, -30], [150, 90]], lab: ['Recoge el paquete (punto A)', 'Entrega el paquete (punto B)'], t: 0, p: 650, bike: true, st: [-165, -30, Math.PI / 2], d: 'Recoge el paquete en el punto A y llévalo al punto B al otro lado de la ciudad. ¡Corre!' },
      { id: 'turbo', c: 1, n: 'Turbo sostenido', k: 'speed', g: 6, v: 26, t: 90, p: 450, bike: true, d: 'Mantén más de 26 m/s en la moto durante 6 segundos en total.', st: [-205, -30, Math.PI / 2] },
      { id: 'fe', c: 2, n: 'Salto de fe', k: 'cross', g: 1, t: 90, p: 400, bike: true, d: 'Cruza un abismo saltando desde la rampa naranja.' },
      { id: 'triple', c: 2, n: 'Triple abismo', k: 'cross', g: 3, t: 220, p: 700, bike: true, d: 'Cruza 3 abismos distintos.' },
      { id: 'aire', c: 2, n: 'Aire libre', k: 'air', g: 2.1, t: 120, p: 500, bike: true, d: 'Haz un salto de más de 2 segundos en el aire (rampa naranja o pad verde).' },
      { id: 'azoteas', c: 2, n: 'Saltos entre azoteas', k: 'cpy', t: 170, p: 800, d: 'Usa los pads verdes (rampas) para subir a 3 azoteas marcadas y termina en la de un rascacielos.' },
      { id: 'rey', c: 2, n: 'Rey de la azotea', k: 'height', g: 60, t: 180, p: 800, d: 'Llega a la azotea de un rascacielos (más de 60 m). Usa los pads verdes.' },
      { id: 'interiores', c: 3, n: 'Turista de interiores', k: 'enter', g: 5, t: 120, p: 400, d: 'Entra a 5 edificios distintos (los de puerta abierta).' },
      { id: 'carteles', c: 3, n: 'Ruta tecnológica', k: 'lm', g: 6, t: 150, p: 500, d: 'Visita 6 carteles de habilidades repartidos por la ciudad.' },
      { id: 'hojas', c: 3, n: 'Cazahojas', k: 'coin', g: 10, t: 110, p: 400, d: 'Junta 10 hojas de cuaderno: algunas están sobre abismos y azoteas.' },
      { id: 'powerups', c: 3, n: 'Cazapowerups', k: 'pow', g: 5, t: 90, p: 350, d: 'Recoge 5 powerups.' },
      { id: 'letras', c: 3, n: 'Letras BNIS', k: 'letters', g: 4, t: 100, p: 600, d: 'Junta las 4 letras B-N-I-S flotando por la ciudad, en el orden que quieras.' },
      { id: 'cajas', c: 4, n: 'Rompe cajas', k: 'smash', g: 10, t: 100, p: 500, kinds: 'crate', d: 'Rompe 10 cajas repartidas por la ciudad: embístelas con la moto, córrelas o salta sobre ellas.' },
      { id: 'barriles', c: 4, n: 'Demolición en las azoteas', k: 'smash', g: 8, t: 150, p: 700, kinds: 'barrel', d: 'Rompe 8 barriles rojos que quedaron en las azoteas. Sube por los pads verdes.' },
      { id: 'chute1', c: 5, n: 'Salto en paracaídas', k: 'chute', tw: 0, r: 9, t: 170, p: 900, d: 'Sube a la azotea del rascacielos, toma el paracaídas, lánzate y aterriza dentro del blanco rojo.' },
      { id: 'tomates', c: 6, n: 'Lluvia de tomates', k: 'tomato', g: 24, t: 75, p: 900, st: [0, -36, 0], d: 'Desde la vereda, lanza tomates (tecla X o botón 🍅) a los gruñones que cruzan la calle: azul 1 punto, verde y rojo 2, amarillo y morado 3. Cada uno se mueve distinto. Junta 24 puntos en 75 segundos.' },
      { id: 'chute2', c: 5, n: 'Paracaidista de precisión', k: 'chute', tw: 1, r: 5.5, t: 220, p: 1100, d: 'Desde el rascacielos más alto: aterriza dentro del blanco pequeño, mucho más lejos.' }
    ];
    CITY.MIS = MIS; CITY.pows = pows;
    MIS.forEach(q => { if (q.k === 'cp' && !q.t) { const s0 = q.st, v = q.id === 'avenida' ? 24 : q.id === 'entrega' ? 19 : 17, kk = q.id === 'avenida' ? 3 : q.id === 'entrega' ? 9 : 3; q.t = tight(q.pts, s0, v, kk); } });
    const doneN = () => MIS.filter(q => ST.done[q.id]).length;
    const beacon = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 60, 20, 1, true), new T.MeshBasicMaterial({ color: '#2fffa0', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })); beacon.visible = false; cg.add(beacon);
    const beacon2 = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 40, 16, 1, true), new T.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false })); beacon2.visible = false; cg.add(beacon2);
    const ring3 = new T.Mesh(new T.RingGeometry(6.6, 8, 36), new T.MeshBasicMaterial({ color: '#2fffa0', side: T.DoubleSide, transparent: true, opacity: .7 })); ring3.rotation.x = -Math.PI / 2; ring3.visible = false; cg.add(ring3);
    const spawnSp = (list) => { let i = 0; cre.forEach(c => { if (!c.special) return; c.state = 'off'; c.g.visible = false; }); cre.filter(c => c.special).forEach(c => { if (i >= list.length) return; const q = list[i++]; placeCre(c, q[0], q[1], 0); c.g.scale.setScalar(1); c.gold = true; c.rt = 0; c.m.geometry = gGold; }); };
    const clearSp = () => cre.forEach(c => { if (c.special) { c.state = 'off'; c.g.visible = false; c.gold = false; } });
    /* ===== HUD: mapa y puntos (derecha), vida (abajo), cartel de misión (arriba) ===== */
    const hudEl = document.createElement('div'); hudEl.id = 'cityHud'; hudEl.hidden = true;
    hudEl.innerHTML = '<div id="chFx"></div><div class="chR"><span>Puntos <b id="chS">0</b></span><span>Gruñones <b id="chK">0</b></span></div><div class="chBtns"><button type="button" id="chBtn" class="btn pri">Misiones</button><button type="button" id="chHome" class="btn" title="Volver a la plaza central (tecla H)">🏠 Plaza</button></div>';
    document.body.appendChild(hudEl);
    const rdEl = document.createElement('div'); rdEl.id = 'chRadar'; rdEl.hidden = true; rdEl.innerHTML = '<canvas id="chMap" width="172" height="172"></canvas>'; document.body.appendChild(rdEl);
    const hpEl = document.createElement('div'); hpEl.id = 'cityHp'; hpEl.hidden = true; hpEl.innerHTML = '<span>❤</span><div><i id="chHp"></i></div><b id="chHpN">100</b>'; document.body.appendChild(hpEl);
    const mbEl = document.createElement('div'); mbEl.id = 'mBanner'; mbEl.hidden = true; mbEl.innerHTML = '<div class="mbN" id="mbN"></div><div class="mbO" id="mbO"></div><div class="mbR"><span class="mbT" id="mbT"></span><span class="mbC" id="mbC"></span><span class="mbA" id="mbA">▲</span><span class="mbD" id="mbD"></span></div><div class="mbBar"><i id="mbB"></i></div>'; document.body.appendChild(mbEl);
    const spEl = document.createElement('div'); spEl.id = 'mSplash'; spEl.hidden = true; document.body.appendChild(spEl);
    const css = document.createElement('style'); css.textContent = [
      '#cityHud{position:fixed;right:10px;top:64px;width:176px;z-index:30;background:rgba(14,18,44,.82);color:#fff;border:2px solid #14213d;border-radius:14px;padding:8px 9px;font:600 12px/1.25 system-ui,sans-serif;pointer-events:auto;backdrop-filter:blur(4px)}#cityHud[hidden]{display:none}',
      '#chRadar{position:fixed;left:140px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:172px;height:172px;border-radius:50%;z-index:30;background:#0a0f24;border:4px solid #14213d;box-shadow:0 0 0 3px #fff,0 5px 12px rgba(0,0,0,.45);overflow:hidden;pointer-events:none}#chRadar[hidden]{display:none}#chMap{display:block;width:100%;height:100%}#chFx{display:flex;flex-wrap:wrap;gap:3px;min-height:4px}#chFx span{background:#2a3470;border-radius:8px;padding:1px 6px;font-size:11px}',
      '#cityHud .chR{display:flex;justify-content:space-between;margin:4px 0}#cityHud .chR b{color:#ffd23f}#cityHud .chBtns{display:grid;grid-template-columns:1fr 1fr;gap:6px}#cityHud .chBtns .btn{min-height:34px;font-size:12px;padding:0 6px}',
      '#cityHp{position:fixed;z-index:31;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top,0px)) + 2px);width:min(40vw,270px);display:flex;align-items:center;gap:8px;background:rgba(14,18,44,.86);border:3px solid #14213d;border-radius:999px;padding:5px 12px;color:#fff;font:700 14px system-ui,sans-serif;pointer-events:none;box-shadow:0 3px 0 #0007}#cityHp[hidden]{display:none}#cityHp div{flex:1;height:12px;background:#3a1f2c;border-radius:7px;overflow:hidden;border:1px solid #000}#chHp{display:block;height:100%;width:100%;background:#2fd08a;transition:width .15s}#cityHp b{min-width:2.4em;text-align:right}',
      '#mBanner{position:fixed;z-index:32;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top,0px)) + 58px);width:min(92vw,500px);box-sizing:border-box;background:#14213d;color:#fff;border:4px solid #ffd23f;border-radius:20px;box-shadow:0 6px 0 #0008;padding:8px 16px 10px;text-align:center;pointer-events:none;font-family:var(--display,system-ui)}#mBanner[hidden]{display:none}',
      '#mBanner .mbN{font:700 clamp(18px,3.4vw,24px)/1.1 var(--display,system-ui);color:#ffd23f}#mBanner .mbO{font:600 clamp(13px,2.4vw,16px)/1.25 system-ui,sans-serif;color:#dbe6ff;margin:3px 0 4px}',
      '#mBanner .mbR{display:flex;align-items:center;justify-content:center;gap:16px}#mBanner .mbT{font:700 clamp(30px,6vw,44px)/1 var(--display,system-ui);color:#fff;font-variant-numeric:tabular-nums}#mBanner .mbT.low{color:#ff5d73;animation:mbp .5s infinite alternate}#mBanner .mbC{white-space:nowrap;font:700 clamp(22px,4.4vw,32px)/1 var(--display,system-ui);color:#2fd08a}#mBanner .mbA{display:inline-block;font-size:28px;color:#ffd23f;transition:transform .08s}#mBanner .mbD{font:700 15px system-ui,sans-serif;color:#b9c6e6;min-width:3.6em;text-align:left}',
      '@keyframes mbp{to{transform:scale(1.1)}}#mBanner .mbBar{height:7px;border-radius:4px;background:#27315e;overflow:hidden;margin-top:6px}#mbB{display:block;height:100%;width:0;background:#2fd08a;transition:width .2s}',
      '#mSplash{position:fixed;z-index:40;left:50%;top:34%;transform:translate(-50%,-50%);width:min(90vw,560px);text-align:center;pointer-events:none;background:rgba(14,18,44,.92);border:5px solid #ffd23f;border-radius:26px;padding:16px 20px 18px;color:#fff;animation:msp 4.2s ease forwards;box-shadow:0 8px 0 #0009}#mSplash[hidden]{display:none}',
      '#mSplash small{display:block;font:700 15px system-ui,sans-serif;letter-spacing:.14em;color:#ffd23f}#mSplash h3{margin:4px 0 6px;font:700 clamp(28px,6vw,44px)/1.05 var(--display,system-ui)}#mSplash p{margin:0 0 6px;font:600 clamp(15px,3vw,19px)/1.3 system-ui,sans-serif;color:#dbe6ff}#mSplash b{display:inline-block;margin-top:4px;font:700 clamp(22px,4.4vw,30px) var(--display,system-ui);color:#2fd08a}',
      '@keyframes msp{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}10%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}16%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}',
      'body.plOpen #cityHud,body.plOpen #mBanner,body.plOpen #cityHp,body.plOpen #chRadar{display:none}',
      '@media (max-width:640px){#cityHud{width:132px;top:104px;padding:6px}#chRadar{left:50%;margin-left:-62px;width:124px;height:124px;bottom:calc(12px + env(safe-area-inset-bottom,0px))}#cityHud .chBtns{grid-template-columns:1fr}#mBanner{top:calc(max(12px,env(safe-area-inset-top,0px)) + 128px);left:10px;transform:none;width:calc(100vw - 162px);padding:6px 10px 8px}#mBanner .mbN{font-size:16px}#mBanner .mbT{font-size:28px}#mBanner .mbC{font-size:20px}#mBanner .mbO{display:none}#cityHp{top:calc(max(12px,env(safe-area-inset-top,0px)) + 90px);left:10px;transform:none;width:min(54vw,230px);padding:3px 8px;font-size:12px}}'
    ].join('\n'); document.head.appendChild(css);
    const nEl = document.createElement('div'); nEl.id = 'chNorth'; nEl.textContent = 'N'; nEl.hidden = true; document.body.appendChild(nEl);
    { const c3 = document.createElement('style'); c3.textContent = '#chNorth{position:fixed;z-index:31;transform:translate(-50%,-50%);font:900 22px/1 system-ui,sans-serif;color:#000;pointer-events:none;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 5px #fff,1px 1px 0 #fff,-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff}#chNorth[hidden]{display:none}@media (max-width:640px){#chNorth{font-size:18px}}#boomBtn{position:fixed;z-index:35;left:50%;transform:translateX(-50%);bottom:calc(100px + env(safe-area-inset-bottom,0px));min-height:46px;padding:0 20px;border-radius:999px;border:3px solid #14213d;background:#ff4a4a;color:#fff;font:800 16px var(--display,system-ui);box-shadow:0 4px 0 #14213d;cursor:pointer}#boomBtn[hidden]{display:none}@media (max-width:640px){#boomBtn{bottom:calc(168px + env(safe-area-inset-bottom,0px))}}#chFx .pw{background:#1c2656;color:#9fb3ff}'; document.head.appendChild(c3); }
    const hudShow = on => { hudEl.hidden = !on; rdEl.hidden = !on; if (!on) nEl.hidden = true; hpEl.hidden = !on; ST.hudOn = on; if (!on) { mbEl.hidden = true; } };
    let splashT = 0; const splash = (tag, title, desc, extra) => { spEl.innerHTML = '<small>' + tag + '</small><h3>' + title + '</h3><p>' + desc + '</p>' + (extra ? '<b>' + extra + '</b>' : ''); spEl.hidden = false; spEl.style.animation = 'none'; void spEl.offsetWidth; spEl.style.animation = ''; clearTimeout(splashT); splashT = setTimeout(() => { spEl.hidden = true; }, 4300); };
    const fmtT = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
    const setB = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; };
    /* teletransporte estratégico al comenzar una misión */
    function tele(x, z, yaw, y, ride) {
      if (ride && !player.riding && bikeOK()) { bike.x = x; bike.z = z; bike.y = y === undefined ? gnd(x, z) : y; bike.yaw = yaw; bike.world = W; player.x = x; player.z = z; player.y = bike.y; mount(); }
      const gy = y === undefined ? gnd(x, z) : y; player.x = x; player.z = z; player.y = gy; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = yaw; player.jc = 0;
      if (player.riding) { bike.speed = 0; bike.yaw = yaw; bike.x = x; bike.z = z; bike.y = gy; } else if (ride) { bike.x = x + Math.cos(yaw) * 2; bike.z = z - Math.sin(yaw) * 2; bike.y = gy; bike.world = W; }
      cam.yaw = yaw + Math.PI; cam.px = x; cam.pz = z; cam.py = gy; player.safe = { x, z, y: gy, yaw }; fadeFlash(); burst(V(x, gy + 1, z), 14, 4);
    }
    CITY.tele = tele; const goHome = () => { if (modalOpen || player.warp) return; stopChute(); tele(0, 6, Math.PI, 0, false); toast('De vuelta en la plaza central'); };
    CITY.goHome = goHome;
    /* hoja de ruta de cada tipo de misión */
    const towerOf = k => { const T0 = CITY.TOWERS || []; return T0.slice().sort((a, b) => a.top - b.top)[k] || T0[0]; };
    const padOfBld = rec => PADS.find(p => p.y === 0 && Math.abs(p.tx - rec.cx) < .1 && Math.abs(p.tz - rec.cz) < .1);
    function planRoofs() {
      const pool = ROOFS.filter(r => !r.tower && r.top >= 11 && r.top < 36 && padOfBld(r.bld) && Math.hypot(r.x, r.z) < 150), chain = []; let cx = 0, cz = 0;
      pool.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
      let cur = pool[Math.floor(cr() * Math.min(5, pool.length))];
      while (cur && chain.length < 3) { chain.push(cur); const nx = pool.filter(r => !chain.includes(r) && Math.hypot(r.x - cur.x, r.z - cur.z) > 35 && Math.hypot(r.x - cur.x, r.z - cur.z) < 110).sort((a, b) => Math.hypot(a.x - cur.x, a.z - cur.z) - Math.hypot(b.x - cur.x, b.z - cur.z)); cur = nx[0]; }
      const twr = ROOFS.filter(r => r.tower).sort((a, b) => Math.hypot(a.x - chain[chain.length - 1].x, a.z - chain[chain.length - 1].z) - Math.hypot(b.x - chain[chain.length - 1].x, b.z - chain[chain.length - 1].z))[0];
      const out = chain.map(r => { const sp = CITY.roofSpot(r.bld, r.top, 1) || [r.x, r.z]; return [sp[0], sp[1], r.top, 6]; });
      if (twr) out.push([twr.x - 3.2, twr.z - 3.2, twr.top, 6]);
      return { pts: out, first: chain[0] };
    }
    function startPad(rec) { const p = padOfBld(rec); if (!p) return [rec.cx, rec.cz + 20, 0]; const dx = p.x - rec.cx, dz = p.z - rec.cz, d = Math.hypot(dx, dz) || 1; return [p.x + dx / d * 6, p.z + dz / d * 6, Math.atan2(-dx / d, -dz / d)]; }
    function densest() { let best = null, bs = -1; for (let i = 0; i < 40; i++) { const p = rndOpen(0); let n = 0; cre.forEach(c => { if (c.state === 'on' && Math.hypot(c.x - p[0], c.z - p[1]) < 35) n++; }); if (n > bs) { bs = n; best = p; } } return [best[0], best[1], cr() * TAU]; }
    function startMission(i) {
      const def = MIS[i]; if (def.bike && !bikeOK()) { toastL('Esta misión necesita la moto: junta primero los 7 pernos de la isla.', 4800); return; }
      if (ST.cur) endMission(false, '', true);
      const m = { i, def, time: def.t, p: 0, set: new Set(), cpi: 0, acc: 0, kt: 0, cbase: W2.coins.filter(c => c.got).length, pts: def.pts || null, lab: def.lab || null, ph: 0, tries: 0 };
      ST.cur = m; ST.kt = []; CITY.crossSet.clear(); clearObjs(); CITY.ensure();
      let s0 = def.st, ride = !!def.bike, goal = def.g || (def.pts ? def.pts.length : 1), obj = def.d;
      if (def.k === 'kill' || def.k === 'streak') { s0 = [0, 6, Math.PI]; ride = player.riding && bikeOK() || !!def.bike; }
      if (def.k === 'gold') { spawnSp(Array.from({ length: def.g }, () => rndOpen(40))); s0 = [0, 8, Math.PI]; ride = player.riding; }
      if (def.k === 'cp') { beacon.visible = true; beacon.material.color.set('#2fffa0'); goal = def.pts.length; }
      if (def.k === 'cross' || def.k === 'air') { const r = CITY.RMP.find(q => q.from < q.to) || CITY.RMP[0]; if (r.axis === 'x') s0 = [r.lo - 14, (r.z0 + r.z1) / 2, Math.PI / 2]; else s0 = [(r.x0 + r.x1) / 2, r.lo - 14, 0]; }
      if (def.k === 'cpy') { const pl = planRoofs(); m.pts = pl.pts; goal = pl.pts.length; s0 = [0, 6, Math.PI]; m.farAt = [pl.pts[0][0], pl.pts[0][1]]; ride = false; beacon.visible = true; }
      if (def.k === 'height') { const tw = towerOf(1); s0 = [0, 6, Math.PI]; m.farAt = [tw.x, tw.z]; ride = false; }
      if (def.k === 'enter' || def.k === 'lm' || def.k === 'coin' || def.k === 'pow') { s0 = [0, 8, Math.PI]; ride = player.riding && bikeOK(); }
      if (def.k === 'letters') {
        const spots = []; let tries = 0; while (spots.length < 4 && tries++ < 300) { const p = rndOpen(0); if (spots.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 55) && Math.hypot(p[0], p[1]) > 30 && CITY.free(p[0], p[1], 2.2, 5)) spots.push(p); }
        while (spots.length < 4) spots.push(rndOpen(0)); lets.forEach((l, k) => { l.x = spots[k][0]; l.z = spots[k][1]; l.on = true; l.g.visible = true; l.g.position.set(l.x, 2.6, l.z); l.bm.visible = true; l.bm.position.set(l.x, 15, l.z); }); m.got = [0, 0, 0, 0]; s0 = [0, 8, Math.PI]; ride = player.riding && bikeOK();
      }
      if (def.k === 'smash') {
        const n = def.g + 2; let k = 0;
        if (def.kinds === 'crate') { let tries = 0; const sp = []; while (sp.length < n && tries++ < 300) { const p = rndOpen(0); if (sp.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 28) && CITY.free(p[0], p[1], 1.4, 3)) sp.push(p); } sp.forEach(p => { putBrk(k++, p[0], 0, p[1], 'crate'); }); s0 = [0, 8, Math.PI]; ride = player.riding && bikeOK(); }
        else { const rf = ROOFS.filter(r => !r.tower && r.top >= 9 && r.top < 36 && padOfBld(r.bld)).sort(() => cr() - .5); rf.forEach(r => { if (k >= n) return; const sp = CITY.roofSpot(r.bld, r.top, 3); if (sp) putBrk(k++, sp[0], r.top, sp[1], 'barrel'); }); const f0 = ROOFS.find(r => padOfBld(r.bld) && r.bld === (() => { const b0 = brk[0]; return BLD.find(b => b0 && b0.x > b.x0 && b0.x < b.x1 && b0.z > b.z0 && b0.z < b.z1); })()); s0 = [0, 6, Math.PI]; m.farAt = f0 ? [f0.x, f0.z] : null; ride = false; }
        m.nb = k; goal = def.g;
      }
      if (def.k === 'chute') {
        const T0 = CITY.TOWERS.slice().sort((a, b) => a.top - b.top), tower = def.tw ? T0[T0.length - 1] : T0[Math.min(1, T0.length - 1)];
        const cand = []; [[def.tw ? 150 : 120, def.tw ? 215 : 170], [def.tw ? 120 : 95, def.tw ? 260 : 220], [60, 300]].forEach(rg => { if (!cand.length) SC.forEach(a => SC.forEach(b => { const d0 = Math.hypot(a - tower.x, b - tower.z); if (d0 > rg[0] && d0 < rg[1] && gnd(a, b) === 0) cand.push([a, b]); })); });
        const tg = cand.length ? cand[Math.floor(cr() * cand.length)] : [SC[0], SC[0]]; m.tower = tower; m.tg = tg; m.R = def.r; m.packAt = [tower.x - 3.4, tower.z - 3.4, tower.top];
        packG.visible = true; packG.position.set(m.packAt[0], m.packAt[2], m.packAt[1]); packG.userData.beam.visible = true; packG.userData.beam.position.set(m.packAt[0], m.packAt[2] + 12, m.packAt[1]);
        tgtG.visible = true; tgtG.position.set(tg[0], .02, tg[1]); tgtG.scale.set(m.R, 1, m.R); tgtBeam.visible = true; tgtBeam.position.set(tg[0], 35, tg[1]); tgtBeam.scale.set(1, 1, 1);
        s0 = [0, 6, Math.PI]; m.farAt = [tower.x, tower.z]; ride = false; goal = 1; m.ph = 0;
      }
      if (!s0) s0 = [0, 8, Math.PI];
      if (def.k === 'cp' && def.pts.length && def.lab) { pkgG.visible = true; }
      if (def.k === 'tomato' && player.riding) dismount();
      tele(s0[0], s0[1], s0[2], s0[3], ride);
      if (m.farAt) m.time += Math.ceil(Math.hypot(m.farAt[0] - s0[0], m.farAt[1] - s0[1]) / 7);
      m.pre = true; m.obj = obj; openPreview(m);
    }
    /* vista previa: un mapa con la plaza, el círculo rojo, el edificio o las balizas; la misión empieza al cerrarla */
    function openPreview(m) {
      const def = m.def, i = m.i; let lab = '';
      openModal('<span class="tag">Misión ' + (i + 1) + ' de ' + MIS.length + '</span><h2>' + def.n + '</h2><p>' + def.d + '</p><canvas id="mpv" width="440" height="440" style="width:min(100%,430px);border-radius:14px;border:3px solid #14213d;display:block;margin:6px auto"></canvas><p class="sub" id="mpLab"></p><div class="mrow"><button class="btn" type="button" id="mpNo">Cancelar</button><button class="btn pri" type="button" id="mpGo" data-focus>¡Empezar! (empiezas en la plaza)</button></div>', r => {
        const cv2 = $('#mpv', r), x = cv2.getContext('2d'); x.drawImage(base, 0, 0, 440, 440);
        const P = (px, pz) => [px + H, pz + H], mk = (px, pz, col, rad, txt, sq) => { const q = P(px, pz); x.lineWidth = 3; x.strokeStyle = '#fff'; x.fillStyle = col; x.beginPath(); if (sq) x.rect(q[0] - rad, q[1] - rad, rad * 2, rad * 2); else x.arc(q[0], q[1], rad, 0, TAU); x.fill(); x.stroke(); if (txt) { x.fillStyle = '#fff'; x.strokeStyle = '#14213d'; x.lineWidth = 3; x.font = '700 13px system-ui,sans-serif'; x.textAlign = 'center'; x.strokeText(txt, q[0], q[1] - rad - 5); x.fillText(txt, q[0], q[1] - rad - 5); } };
        const parts = [];
        if (def.k === 'chute') { mk(m.packAt[0], m.packAt[1], '#ff8a3d', 9, 'Edificio', true); mk(m.tg[0], m.tg[1], '#ff2a4a', Math.max(8, m.R * 1.6), 'Círculo rojo'); x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([6, 6]); x.beginPath(); const a1 = P(m.packAt[0], m.packAt[1]), b1 = P(m.tg[0], m.tg[1]); x.moveTo(a1[0], a1[1]); x.lineTo(b1[0], b1[1]); x.stroke(); x.setLineDash([]); lab = 'Sube al edificio naranja, toma el paracaídas, salta y aterriza dentro del círculo rojo.'; }
        else if (def.k === 'height') { const tw = towerOf(1); mk(tw.x, tw.z, '#ff8a3d', 9, 'Rascacielos', true); lab = 'Llega a la azotea del rascacielos marcado.'; }
        else if (def.k === 'cp' || def.k === 'cpy') { let pr = null; m.pts.forEach((q, k) => { const a1 = P(q[0], q[1]); if (pr) { x.strokeStyle = 'rgba(47,255,160,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(pr[0], pr[1]); x.lineTo(a1[0], a1[1]); x.stroke(); } pr = a1; }); m.pts.forEach((q, k) => mk(q[0], q[1], def.k === 'cpy' ? '#ff8a3d' : '#2fd08a', 8, String(k + 1), def.k === 'cpy')); lab = def.k === 'cpy' ? 'Visita las azoteas en orden (1, 2, 3…).' : 'Pasa por las balizas en orden (1, 2, 3…).'; }
        else if (def.k === 'smash') { brk.forEach(b => { if (b.on) mk(b.x, b.z, '#ff8a3d', 6, '', b.kind === 'barrel'); }); lab = def.kinds === 'barrel' ? 'Los cuadrados naranjos son los barriles (en azoteas).' : 'Los puntos naranjos son las cajas.'; }
        else if (def.k === 'letters') { lets.forEach((l, k) => { if (l.on) mk(l.x, l.z, '#ffffff', 8, 'BNIS'[k]); }); lab = 'Las letras flotan en estos lugares.'; }
        else if (def.k === 'cross' || def.k === 'air') { lab = 'Empiezas junto a la rampa naranja.'; }
        else if (def.k === 'tomato') { lab = 'Los gruñones cruzan la calle frente a ti.'; }
        else if (def.k === 'kill' || def.k === 'streak' || def.k === 'gold') { lab = 'Los gruñones andan por toda la ciudad: si te ven a unas dos cuadras, vienen hacia ti.'; }
        mk(0, 6, '#4cc9f0', 8, 'Plaza (inicio)'); if (def.k === 'cp' && m.pts && def.st) mk(def.st[0], def.st[1], '#ffd23f', 7, 'Salida');
        const L = $('#mpLab', r); L.textContent = lab;
        $('#mpGo', r).addEventListener('click', () => { if (window.S6) S6.sel(); closeModal(); }); $('#mpNo', r).addEventListener('click', () => { closeModal(); if (ST.cur === m) endMission(false, '', true); });
      });
    }
    function beginMission(m) {
      const def = m.def, i = m.i; m.pre = false;
      if (def.k === 'tomato' && CITY.tomStart) CITY.tomStart(m);
      ST.inv = Math.max(ST.inv, 4);
      setB('mbN', 'MISIÓN ' + (i + 1) + ' · ' + def.n); setB('mbO', m.obj); mbEl.hidden = false; hudShow(true); mbEl.hidden = false;
      splash('MISIÓN ' + (i + 1) + ' DE ' + MIS.length, def.n, def.d, 'Tiempo: ' + fmtT(m.time));
      beep(520, .1); setTimeout(() => beep(780, .14), 110);
    }
    CITY.startMission = startMission;
    function endMission(ok, why, silent) {
      const m = ST.cur; if (!m) return; const def = m.def; ST.cur = null; clearSp(); clearObjs(); mbEl.hidden = true; ring3.visible = false;
      if (ok) { try { discMark('mg_city'); } catch (e) {} ST.score += def.p; ST.total += def.p; ST.done[def.id] = 1; saveCity(); beep(660, .15); setTimeout(() => beep(880, .15), 120); setTimeout(() => beep(1180, .2), 250); const nd = doneN(); toastL('¡Misión cumplida! ' + def.n + ' · +' + def.p + ' puntos' + (nd === MIS.length ? ' · ¡Completaste las ' + MIS.length + ' misiones!' : ' (' + nd + '/' + MIS.length + ')'), 6000); splash('¡MISIÓN CUMPLIDA!', def.n, '+' + def.p + ' puntos', fmtT(def.t - m.time) + ' de ' + fmtT(def.t)); }
      else if (!silent) toastL('Misión fallida: ' + def.n + (why ? ' · ' + why : ''), 5000);
    }
    CITY.endMission = endMission;
    function onKill(c) {
      const m = ST.cur; if (!m) return; const d = m.def, now = performance.now() / 1000;
      if (d.k === 'kill') { if (d.kind !== undefined && (c.kind !== d.kind || c.gold)) return; m.p++; }
      else if (d.k === 'streak') { m.p = (now - m.kt < 3.2 && m.p > 0) ? m.p + 1 : 1; m.kt = now; }
      else if (d.k === 'gold') { if (c.gold && c.special) m.p++; }
    }
    function onPow() { const m = ST.cur; if (m && m.def.k === 'pow') m.p++; }
    function nearestTarget(m) {
      const d = m.def; let q = null;
      if (d.k === 'cp' || d.k === 'cpy') q = m.pts[m.cpi]; else if (d.k === 'letters') { let b = 1e9; lets.forEach(l => { if (l.on) { const dd = Math.hypot(l.x - player.x, l.z - player.z); if (dd < b) { b = dd; q = [l.x, l.z]; } } }); }
      else if (d.k === 'smash') { let b = 1e9; brk.forEach(k => { if (k.on) { const dd = Math.hypot(k.x - player.x, k.z - player.z); if (dd < b) { b = dd; q = [k.x, k.z]; } } }); }
      else if (d.k === 'chute') q = m.ph === 0 ? m.packAt : m.tg; else if (d.k === 'height') { const tw = towerOf(1); q = [tw.x, tw.z]; }
      else if (d.k === 'gold') { let b = 1e9; cre.forEach(c => { if (c.state === 'on' && c.gold) { const dd = Math.hypot(c.x - player.x, c.z - player.z); if (dd < b) { b = dd; q = [c.x, c.z]; } } }); }
      return q;
    }
    function missionTick(dt) {
      const m = ST.cur; if (!m) return; if (m.pre) { beginMission(m); } const d = m.def; m.time -= dt;
      if (d.nd && !player.riding) { endMission(false, 'te bajaste de la moto'); return; }
      let cur = m.p, goal = d.g || 1, txt = '';
      if (d.k === 'kill' || d.k === 'streak' || d.k === 'gold') txt = (d.k === 'streak' ? 'Racha ' : 'Derrotados ') + m.p + ' / ' + goal;
      else if (d.k === 'pow') txt = 'Powerups ' + m.p + ' / ' + goal;
      else if (d.k === 'tomato') txt = 'Puntos de tomate ' + m.p + ' / ' + goal;
      else if (d.k === 'cp' || d.k === 'cpy') {
        goal = m.pts.length; const q = m.pts[m.cpi], q2 = m.pts[m.cpi + 1], gy = q[2] !== undefined ? q[2] : gnd(q[0], q[1]);
        beacon.position.set(q[0], gy + 30, q[1]); beacon.visible = true; ring3.visible = true; ring3.position.set(q[0], gy + .15, q[1]); ring3.rotation.z += dt; const pulse = 1 + Math.sin(performance.now() / 150) * .08; ring3.scale.set(pulse, pulse, 1);
        if (q2) { beacon2.visible = true; beacon2.position.set(q2[0], (q2[2] !== undefined ? q2[2] : gnd(q2[0], q2[1])) + 20, q2[1]); } else beacon2.visible = false;
        const rr = q[3] || 8, okY = q[2] !== undefined ? (player.y > q[2] - 2 && player.y < q[2] + 6) : player.y < 14;
        if (m.lab) { beacon.material.color.set(m.cpi === 0 ? '#ffd23f' : '#ff5a8a'); pkgG.visible = true; pkgG.position.set(q[0], gy, q[1]); pkgG.rotation.y += dt; }
        if (Math.hypot(player.x - q[0], player.z - q[1]) < rr && okY) { m.cpi++; beep(880, .1); if (m.lab && m.cpi < goal) toast('📦 ¡Paquete recogido! Llévalo al punto B'); if (m.cpi >= goal) { endMission(true); return; } }
        cur = m.cpi; txt = (m.lab ? m.lab[Math.min(m.cpi, m.lab.length - 1)] : (d.k === 'cpy' ? 'Azotea ' : 'Baliza ') + Math.min(cur + 1, goal) + ' / ' + goal);
      }
      else if (d.k === 'coin') { cur = W2.coins.filter(c => c.got).length - m.cbase; txt = 'Hojas ' + cur + ' / ' + goal; }
      else if (d.k === 'enter') { cur = m.set.size; txt = 'Edificios ' + cur + ' / ' + goal; }
      else if (d.k === 'height') { cur = Math.max(0, player.y); txt = 'Altura ' + Math.round(cur) + ' / ' + goal + ' m'; if (!player.air && player.y >= goal) { endMission(true); return; } }
      else if (d.k === 'cross') { cur = CITY.crossSet.size; m.p = cur; txt = 'Abismos cruzados ' + Math.min(cur, goal) + ' / ' + goal; }
      else if (d.k === 'speed') { if (player.riding && Math.abs(bike.speed) >= d.v) m.acc += dt; cur = m.acc; txt = 'Velocidad sostenida ' + m.acc.toFixed(1) + ' / ' + goal + ' s'; }
      else if (d.k === 'air') { cur = Math.max(m.best || 0, CITY.airT); m.best = cur; txt = 'Aire ' + cur.toFixed(1) + ' / ' + goal + ' s'; }
      else if (d.k === 'lm') { cur = m.set.size; txt = 'Carteles ' + cur + ' / ' + goal; }
      else if (d.k === 'letters') { lets.forEach(l => { if (l.on) { l.g.position.y = 2.6 + Math.sin(performance.now() / 300 + l.i) * .4; if (Math.hypot(player.x - l.x, player.z - l.z) < 3.4 && Math.abs(player.y + 1 - 2.6) < 4) { l.on = false; l.g.visible = false; l.bm.visible = false; m.got[l.i] = 1; m.p++; beep(800 + m.p * 120, .12); toast('Letra ' + 'BNIS'[l.i] + ' · ' + m.p + ' / 4'); } } }); cur = m.p; txt = 'Letras ' + ['B', 'N', 'I', 'S'].map((c, k) => m.got[k] ? c : '·').join(' ') + '  ' + m.p + ' / 4'; }
      else if (d.k === 'smash') {
        brk.forEach(b => { if (!b.on) return; b.g.rotation.y += dt * .5; const dx = player.x - b.x, dz = player.z - b.z, dd = Math.hypot(dx, dz), ay = player.y - b.y, sp = Math.hypot(player.vx || 0, player.vz || 0);
          const hit = dd < 1.9 && Math.abs(ay) < 2.2 && ((player.riding && Math.abs(bike.speed) >= 3) || (!player.riding && sp > 4.5) || (player.air && player.vy < -1 && ay > .5 && dd < 1.7));
          if (hit) { b.on = false; b.g.visible = false; b.bm.visible = false; puff(b.x, b.y, b.z, false, b.kind === 'barrel' ? '#ff9a8a' : '#ffd9a0'); beep(300 + Math.random() * 120, .12); m.p++; ST.score += 5; if (player.air && player.vy < 0) { player.vy = 9; player.jc = 0; } } });
        cur = m.p; goal = d.g; txt = (d.kinds === 'barrel' ? 'Barriles ' : 'Cajas ') + m.p + ' / ' + goal; if (!brk.some(b => b.on) && m.p < goal) { endMission(false, 'se acabaron los objetos'); return; }
      }
      else if (d.k === 'chute') {
        goal = 1; tgtRing.material.opacity = .6 + Math.sin(performance.now() / 200) * .25;
        if (m.ph === 0) { txt = 'Sube a la azotea y toma el paracaídas 🪂'; packG.rotation.y += dt * 1.4; if (Math.hypot(player.x - m.packAt[0], player.z - m.packAt[1]) < 3 && Math.abs(player.y - m.packAt[2]) < 3.5) { m.ph = 1; packG.visible = false; packG.userData.beam.visible = false; if (player.riding) dismount(); ST.chute = true; toastL('🪂 ¡Paracaídas listo! Corre al borde y salta. Dirígete al blanco rojo.', 5000); beep(660, .15); } }
        else { const dd = Math.hypot(player.x - m.tg[0], player.z - m.tg[1]); txt = 'Aterriza en el blanco · distancia ' + Math.round(dd) + ' m'; cur = 0; }
      }
      if (['cross', 'enter', 'lm', 'coin', 'letters'].includes(d.k)) m.p = cur;
      /* cartel */
      setB('mbT', fmtT(m.time)); $('#mbT').classList.toggle('low', m.time < 10); setB('mbC', d.k === 'chute' ? '' : (d.k === 'height' ? Math.round(cur) + ' m' : Math.min(Math.round(cur * 10) / 10, goal) + ' / ' + goal)); setB('mbO', txt);
      $('#mbB').style.width = Math.round(clamp(d.k === 'chute' ? (m.ph ? .5 : 0) : cur / goal, 0, 1) * 100) + '%';
      const tg = nearestTarget(m); if (tg) { const dx = tg[0] - player.x, dz = tg[1] - player.z, fw = [-Math.sin(cam.yaw), -Math.cos(cam.yaw)], rt = [Math.cos(cam.yaw), -Math.sin(cam.yaw)], a = Math.atan2(dx * rt[0] + dz * rt[1], dx * fw[0] + dz * fw[1]); $('#mbA').style.transform = 'rotate(' + Math.round(a * 180 / Math.PI) + 'deg)'; setB('mbD', Math.round(Math.hypot(dx, dz)) + ' m'); $('#mbA').style.visibility = 'visible'; } else { $('#mbA').style.visibility = 'hidden'; setB('mbD', ''); }
      if (d.k !== 'cp' && d.k !== 'cpy' && d.k !== 'height' && d.k !== 'chute' && cur >= goal) { endMission(true); return; }
      if (m.time <= 0) endMission(false, 'se acabó el tiempo');
    }
    CITY.crossSet = new Set(); CITY.airT = 0;
    CITY.openMissions = () => {
      let rows = ''; CAT.forEach((cn, ci) => { rows += '<h3 class="mcat">' + cn + '</h3><div class="mlist2">' + MIS.map((q, i) => q.c === ci ? '<button type="button" class="mrow2" data-i="' + i + '"><b>' + (i + 1) + '. ' + q.n + (ST.done[q.id] ? ' ✔' : '') + (q.bike ? ' 🏍' : '') + '</b><small>' + q.d + ' · ' + q.t + ' s · ' + q.p + ' pts</small></button>' : '').join('') + '</div>'; });
      openModal('<span class="tag">Ciudad BNIS</span><h2>Central de misiones</h2><p>Al elegir una misión ves en un mapa dónde están el círculo rojo, el edificio o las balizas; después empiezas desde la plaza central y arriba aparece el cartel con el objetivo, el tiempo y el avance. Los gruñones respawnean con el tiempo. Hay cinco tipos: azules (tontines, lentos), verdes (corren), rojos (diablillos que saltan), amarillos (alfiles que se mueven como en el ajedrez) y morados (magos que se teletransportan). Si te ven a unas dos cuadras, vienen por ti. Si te tocan, te quitan vida; si estás quieto en la moto, te botan. 🏍 = necesita la moto. Completadas: ' + doneN() + ' / ' + MIS.length + ' · Puntos totales: ' + ST.total + '</p>' + rows + '<div class="mrow"><button class="btn" type="button" id="cmStop">Abandonar misión</button><button class="btn pri" type="button" id="cmOk" data-focus>Cerrar</button></div>', r => {
        r.querySelectorAll('.mrow2').forEach(b => b.addEventListener('click', () => { if (window.S6) S6.sel(); closeModal(); startMission(+b.dataset.i); }));
        $('#cmOk', r).addEventListener('click', closeModal); $('#cmStop', r).addEventListener('click', () => { closeModal(); if (ST.cur) endMission(false, 'abandonada'); });
      });
    };
    { const c2 = document.createElement('style'); c2.textContent = '.mlist2{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;margin:6px 0 10px}.mcat{margin:10px 0 2px;font:700 15px var(--display,system-ui);color:#14213d;border-bottom:3px solid #ffd23f;padding-bottom:2px}.mrow2{text-align:left;border:2px solid #14213d;background:#fff;border-radius:12px;padding:7px 10px;cursor:pointer;font:inherit;color:#14213d}.mrow2 small{display:block;font-size:12px;color:#44506e;margin-top:2px}.mrow2:hover,.mrow2:focus-visible{background:#eaf3ff}'; document.head.appendChild(c2); }
    $('#chBtn').addEventListener('click', () => CITY.openMissions()); $('#chHome').addEventListener('click', goHome);
    addEventListener('keydown', e => { if (W !== W2 || e.repeat || modalOpen || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyH' && !(e.target && e.target.closest && e.target.closest('input,select,textarea'))) goHome(); });
    W2.onEnter = () => { ST.hp = 100; ST.inv = 2.5; hudShow(true); };
    W2.onLeave = () => { bike.mega = false; hero.visible = true; boomShow(false); endSup(true); if (ST.jetTemp) { ST.jetTemp = false; ST.fx.jet = 0; JET.has = !!(JS && JS.has); try { setJet(false, true); if (!JET.has) document.getElementById('btnJet').hidden = true; JS.on = 0; } catch (e) {} } window.SPM = { spd: 1, jmp: 1 }; if (ST.cur) { ST.cur = null; clearSp(); clearObjs(); toastL('Misión cancelada: saliste de la ciudad'); } stopChute(); hudShow(false); };
    /* ===== punto de misiones bien visible (suelo, luces, baliza) ===== */
    { const g = new T.Group(); g.position.set(11, 0, -8); cg.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(7.4, 7.4, .12, 40), new T.MeshBasicMaterial({ color: '#14213d' })); base.position.y = .1; g.add(base);
      const disc = new T.Mesh(new T.CylinderGeometry(6.6, 6.6, .14, 40), new T.MeshBasicMaterial({ color: '#ffc21a' })); disc.position.y = .13; g.add(disc);
      const inner = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, .16, 40), new T.MeshBasicMaterial({ color: '#1f2a6e' })); inner.position.y = .15; g.add(inner);
      const chev = new T.Group(); g.add(chev); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, m2 = new T.Mesh(new T.BoxGeometry(.5, .06, 1.6), new T.MeshBasicMaterial({ color: k % 2 ? '#ffffff' : '#ffd23f' })); m2.position.set(Math.cos(a) * 6.0, .24, Math.sin(a) * 6.0); m2.rotation.y = -a; chev.add(m2); }
      const bm = new T.Mesh(new T.CylinderGeometry(4.5, 4.5, 55, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .18, side: T.DoubleSide, depthWrite: false })); bm.position.y = 27; g.add(bm);
      const pr = new T.Mesh(new T.TorusGeometry(5.0, .22, 8, 40), new T.MeshBasicMaterial({ color: '#ffffff' })); pr.rotation.x = Math.PI / 2; pr.position.y = .5; g.add(pr);
      const lb = pill('★ MISIONES ★', '#ffc21a'); lb.position.set(0, 12, 0); lb.scale.set(8, 2.2, 1); g.add(lb);
      W2.tick.push((t) => { chev.rotation.y = t * .6; const k = 1 + Math.sin(t * 3) * .07; pr.scale.set(k, k, k); bm.material.opacity = .14 + Math.sin(t * 2) * .05; }); }
    /* ===== mapa ===== */
    const base = document.createElement('canvas'); base.width = base.height = 2 * H; { const x = base.getContext('2d'); x.fillStyle = '#2d3242'; x.fillRect(0, 0, 2 * H, 2 * H); x.fillStyle = '#586079'; CITY.BC.forEach(cx => CITY.BC.forEach(cz => x.fillRect(cx + H - 20, cz + H - 20, 40, 40))); x.fillStyle = '#4cae62'; CITY.PARKS.forEach(p => x.fillRect(p.cx + H - 17, p.cz + H - 17, 34, 34)); BLD.forEach(b => { x.fillStyle = b.h > 40 ? '#e7e9f4' : b.enter ? '#e8c26b' : '#9aa1b8'; x.fillRect(b.x0 + H, b.z0 + H, b.x1 - b.x0, b.z1 - b.z0); }); x.fillStyle = '#05030f'; CH.forEach(c => x.fillRect(c.x0 + H, c.z0 + H, c.x1 - c.x0, c.z1 - c.z0)); x.fillStyle = '#ff8a3d'; CITY.RMP.forEach(r => x.fillRect(r.x0 + H, r.z0 + H, r.x1 - r.x0, r.z1 - r.z0)); x.fillStyle = '#ffd23f'; x.fillRect(H - 3, H - 3, 6, 6); }
    const mapC = $('#chMap'), mx = mapC.getContext('2d');
    const KCOL = ['#4cc9f0', '#3fd07f', '#ff5a4a', '#ffd84a', '#b46bff', '#ff7a2f'];
    const drawMap = () => {
      const N0 = 172, C0 = N0 / 2, RR = C0 - 4, sc = 1.5, al = cam.yaw, ca = Math.cos(al), sa = Math.sin(al);
      mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, N0, N0); mx.fillStyle = '#05070f'; mx.fillRect(0, 0, N0, N0);
      mx.save(); mx.translate(C0, C0); mx.rotate(al); mx.scale(sc, sc); mx.translate(-(player.x + H), -(player.z + H)); mx.drawImage(base, 0, 0); mx.restore();
      const toS = (x, z) => { const dx = x - player.x, dz = z - player.z; return [C0 + sc * (dx * ca - dz * sa), C0 + sc * (dx * sa + dz * ca)]; };
      const dot = (x, z, c, r) => { const s = toS(x, z); if (Math.hypot(s[0] - C0, s[1] - C0) > RR - r) return; mx.fillStyle = c; mx.beginPath(); mx.arc(s[0], s[1], r, 0, TAU); mx.fill(); };
      const edge = (x, z, c) => { const s = toS(x, z); let dx = s[0] - C0, dy = s[1] - C0; const d = Math.hypot(dx, dy), m = RR - 8; if (d > m) { dx *= m / d; dy *= m / d; } mx.strokeStyle = c; mx.lineWidth = 2.2; mx.beginPath(); mx.arc(C0 + dx, C0 + dy, 5, 0, TAU); mx.stroke(); mx.fillStyle = c; mx.beginPath(); mx.arc(C0 + dx, C0 + dy, 1.6, 0, TAU); mx.fill(); };
      CITY.radarX && CITY.radarX.forEach(f => f(dot, edge));
      cre.forEach(c => { if (c.state === 'on') dot(c.x, c.z, c.gold ? '#ffd23f' : KCOL[c.kind] || '#4cc9f0', c.gold ? 3.6 : 2.4); }); pows.forEach(p => { if (p.on) dot(p.x, p.z, '#ffffff', 2); });
      edge(11, -8, '#ffd23f'); const m = ST.cur;
      if (m) { const d = m.def; if (d.k === 'cp' || d.k === 'cpy') { const q = m.pts[m.cpi]; edge(q[0], q[1], '#2fffa0'); } brk.forEach(b => { if (b.on) dot(b.x, b.z, '#ff9a3d', 2.8); }); lets.forEach(l => { if (l.on) dot(l.x, l.z, '#ffffff', 3.4); }); if (d.k === 'chute') { if (m.ph === 0) edge(m.packAt[0], m.packAt[1], '#ff8a3d'); else edge(m.tg[0], m.tg[1], '#ff3b57'); } }
      PORTALS.forEach(p => { if (p.w === W2) dot(p.x, p.z, '#b58bff', 3.2); });
      /* flecha del jugador (en el centro) y letra N que gira con la cámara, como en los GTA clásicos */
      mx.save(); mx.translate(C0, C0); mx.rotate(Math.PI - player.yaw + cam.yaw); mx.fillStyle = '#ffffff'; mx.strokeStyle = '#14213d'; mx.lineWidth = 1.6; mx.beginPath(); mx.moveTo(0, -7); mx.lineTo(5.5, 6); mx.lineTo(0, 3); mx.lineTo(-5.5, 6); mx.closePath(); mx.fill(); mx.stroke(); mx.restore();
      { const rr = rdEl.getBoundingClientRect(), R2 = rr.width / 2 + 14, cx = rr.left + rr.width / 2, cy = rr.top + rr.height / 2; nEl.style.left = (cx + R2 * Math.sin(al)) + 'px'; nEl.style.top = (cy - R2 * Math.cos(al)) + 'px'; nEl.hidden = rdEl.hidden || document.body.classList.contains('plOpen'); }
    };
    /* ===== mapa grande: clic en el GPS pausa el juego y muestra toda la ciudad ===== */
    { const bm = document.createElement('div'); bm.id = 'bigMap'; bm.hidden = true; bm.setAttribute('role', 'dialog'); bm.setAttribute('aria-label', 'Mapa de la ciudad');
      bm.innerHTML = '<div class="bmBox"><h2>Mapa de la ciudad</h2><canvas id="bmCv"></canvas><div class="bmLeg" id="bmLeg"></div><button class="btn pri" id="bmX" type="button">Cerrar y seguir jugando</button></div>'; document.body.appendChild(bm);
      { const st = document.createElement('style'); st.textContent = '#chRadar{pointer-events:auto;cursor:pointer}#bigMap{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(10,15,36,.82);padding:10px}#bigMap[hidden]{display:none}#bigMap .bmBox{background:var(--paper,#fff8e7);color:var(--ink,#14213d);border:3px solid var(--ink,#14213d);border-radius:20px;box-shadow:0 6px 0 var(--ink,#14213d);padding:10px 14px 12px;text-align:center;max-width:100%}#bigMap h2{margin:0 0 6px;font-size:19px}#bmCv{display:block;margin:0 auto;border-radius:12px;border:3px solid #14213d;background:#05070f;max-width:100%}#bigMap .bmLeg{display:flex;flex-wrap:wrap;gap:3px 12px;justify-content:center;font:700 12px system-ui,sans-serif;margin:8px 0}#bigMap .bmLeg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}'; document.head.appendChild(st); }
      const bcv = bm.querySelector('#bmCv'), bx = bcv.getContext('2d'), leg = bm.querySelector('#bmLeg');
      const drawBig = () => {
        const S = Math.max(240, Math.floor(Math.min(innerWidth - 44, innerHeight - 190, 900))), dp = Math.min(2, window.devicePixelRatio || 1); bcv.width = bcv.height = Math.round(S * dp); bcv.style.width = bcv.style.height = S + 'px';
        const k = S / (2 * H), u = k / 1.5; bx.setTransform(dp, 0, 0, dp, 0, 0); bx.clearRect(0, 0, S, S); bx.drawImage(base, 0, 0, S, S);
        const toB = (x, z) => [(x + H) * k, (z + H) * k];
        const dot = (x, z, c, r) => { const s = toB(x, z); bx.fillStyle = c; bx.strokeStyle = '#05070f'; bx.lineWidth = 1.4; bx.beginPath(); bx.arc(s[0], s[1], Math.max(3, r * u * 1.15), 0, TAU); bx.fill(); bx.stroke(); };
        const edge = (x, z, c) => { const s = toB(x, z), rr = Math.max(5, 5.5 * u); bx.strokeStyle = c; bx.lineWidth = 2.6; bx.beginPath(); bx.arc(s[0], s[1], rr, 0, TAU); bx.stroke(); bx.fillStyle = c; bx.beginPath(); bx.arc(s[0], s[1], rr * .36, 0, TAU); bx.fill(); };
        CITY.radarX && CITY.radarX.forEach(f => f(dot, edge));
        cre.forEach(c => { if (c.state === 'on') dot(c.x, c.z, c.gold ? '#ffd23f' : KCOL[c.kind] || '#4cc9f0', c.gold ? 3.6 : 2.4); }); pows.forEach(q => { if (q.on) dot(q.x, q.z, '#ffffff', 2); });
        edge(11, -8, '#ffd23f'); const m = ST.cur;
        if (m) { const d = m.def; if (d.k === 'cp' || d.k === 'cpy') { const q = m.pts[m.cpi]; edge(q[0], q[1], '#2fffa0'); } brk.forEach(b => { if (b.on) dot(b.x, b.z, '#ff9a3d', 2.8); }); lets.forEach(l => { if (l.on) dot(l.x, l.z, '#ffffff', 3.4); }); if (d.k === 'chute') { if (m.ph === 0) edge(m.packAt[0], m.packAt[1], '#ff8a3d'); else edge(m.tg[0], m.tg[1], '#ff3b57'); } }
        PORTALS.forEach(q => { if (q.w === W2) dot(q.x, q.z, '#b58bff', 3.2); });
        { const s = toB(player.x, player.z); bx.save(); bx.translate(s[0], s[1]); bx.rotate(Math.PI - player.yaw); const a = Math.max(1, u * 1.2); bx.fillStyle = '#ffffff'; bx.strokeStyle = '#14213d'; bx.lineWidth = 2; bx.beginPath(); bx.moveTo(0, -8 * a); bx.lineTo(6 * a, 7 * a); bx.lineTo(0, 3.5 * a); bx.lineTo(-6 * a, 7 * a); bx.closePath(); bx.fill(); bx.stroke(); bx.restore(); }
        bx.fillStyle = '#ffffff'; bx.strokeStyle = '#14213d'; bx.lineWidth = 3; bx.font = '800 15px system-ui,sans-serif'; bx.textAlign = 'center'; bx.strokeText('N ↑', S / 2, 18); bx.fillText('N ↑', S / 2, 18);
        const L = [['#ffffff', 'Tú (flecha)'], ['#4cc9f0', 'Gruñones'], ['#ffd23f', 'Misiones / dorados'], ['#b58bff', 'Portales']]; if (CITY.BON && CITY.BON.gps) L.push(['#59c2f5', 'Bonus 1'], ['#b04bff', 'Bonus 2'], ['#2b3d99', 'Bonus 3 (gruñón oscuro)'], ['#ff9bd6', 'Piezas de la porotera']);
        leg.innerHTML = L.map(q => '<span><i style="background:' + q[0] + ';border:1px solid #14213d"></i>' + q[1] + '</span>').join('');
      };
      const openBig = () => { if (!bm.hidden || !ST.hudOn || modalOpen || PAUSE.on || player.warp) return; setUserPause(true); if (!PAUSE.on) return; pauseOv.hidden = true; bm.hidden = false; drawBig(); try { bm.querySelector('#bmX').focus({ preventScroll: true }); } catch (e) {} };
      const closeBig = () => { if (bm.hidden) return; bm.hidden = true; if (PAUSE.on) setUserPause(false); };
      rdEl.addEventListener('click', e => { e.stopPropagation(); openBig(); }); rdEl.title = 'Mapa grande'; bm.querySelector('#bmX').addEventListener('click', closeBig);
      bm.addEventListener('click', e => { if (e.target === bm) closeBig(); });
      addEventListener('resize', () => { if (!bm.hidden) drawBig(); });
      setInterval(() => { if (!bm.hidden && !PAUSE.on) bm.hidden = true; }, 150);
      CITY.openBigMap = openBig; CITY.closeBigMap = closeBig; }
    /* ===== IA de calle: aggro a 2 cuadras, deambular por las calles y animación de miembros ===== */
    const AGGRO = 118;
    const inPlaza = (x, z) => Math.abs(x) < 23 && Math.abs(z) < 23;
    CITY.inPlaza = inPlaza;
    CITY.hutAt = hutAt;
    const cOpen = (x, z) => !inPlaza(x, z) && gnd(x, z) >= 0 && Math.abs(x) < H - 3 && Math.abs(z) < H - 3 && !wallAt(x, z);
    CITY.cOpen = cOpen;
    const nearI = v => { let bi = 0, bd = 1e9; for (let i = 0; i < SC.length; i++) { const dd = Math.abs(v - SC[i]); if (dd < bd) { bd = dd; bi = i; } } return bi; };
    const stepC = (c, vx, vz, spd, dt) => { const nx = c.x + vx * spd * dt, nz = c.z + vz * spd * dt; if (cOpen(nx, nz)) { c.x = nx; c.z = nz; return true; } if (Math.abs(vx) > .2 && cOpen(nx, c.z)) { c.x = nx; return true; } if (Math.abs(vz) > .2 && cOpen(c.x, nz)) { c.z = nz; return true; } return false; };
    const lineClear = (c, tx, tz) => { const dd = Math.hypot(tx - c.x, tz - c.z), n = Math.min(14, Math.ceil(dd / 4)); for (let i = 1; i <= n; i++) { if (!cOpen(c.x + (tx - c.x) * i / n, c.z + (tz - c.z) * i / n)) return false; } return true; };
    /* siguiente cruce de calles: al azar (deambular) o el que más acerca al objetivo (perseguir) */
    const pickWp = (c, tgt) => {
      const ix = nearI(c.x), iz = nearI(c.z); let best = null;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => {
        const jx = ix + q[0], jz = iz + q[1]; if (jx < 0 || jz < 0 || jx >= SC.length || jz >= SC.length) return; const x = SC[jx], z = SC[jz]; if (!isOpen(x, z)) return;
        let sc = cr() * .6; if (c.wd && q[0] === c.wd[0] && q[1] === c.wd[1]) sc += .8; if (c.wd && q[0] === -c.wd[0] && q[1] === -c.wd[1]) sc -= .9;
        if (tgt) sc = -Math.hypot(x - tgt[0], z - tgt[1]) + cr() * 3;
        if (!best || sc > best.sc) best = { x, z, sc, wd: q };
      });
      if (!best) { c.wx = c.x + (cr() - .5) * 20; c.wz = c.z + (cr() - .5) * 20; c.wd = null; return; }
      c.wx = best.x; c.wz = best.z; c.wd = best.wd;
    };
    const steer = (c, dt, aggro) => {
      c.lt = (c.lt || 0) - dt;
      { const hb = hutAt(c.x, c.z); if (hb) { c.hutT = (c.hutT || 0) + dt; if (aggro && lineClear(c, player.x, player.z)) { const ex = player.x - c.x, ez = player.z - c.z, el = Math.hypot(ex, ez) || 1; return [ex / el, ez / el]; }
        const dd = hb.door, q = hb.inner, ix = dd === '+x' ? q.x1 - 2.4 : dd === '-x' ? q.x0 + 2.4 : hb.cx, iz = dd === '+z' ? q.z1 - 2.4 : dd === '-z' ? q.z0 + 2.4 : hb.cz, ox = dd === '+x' ? hb.x1 + 3 : dd === '-x' ? hb.x0 - 3 : hb.cx, oz = dd === '+z' ? hb.z1 + 3 : dd === '-z' ? hb.z0 - 3 : hb.cz;
        if (c.hutT > 9) { c.hutT = 0; c.x = ox; c.z = oz; return [0, 0]; }
        const near = Math.hypot(c.x - ix, c.z - iz) < 2.3 || c.hutOut, tx = near ? ox : ix, tz = near ? oz : iz, ex = tx - c.x, ez = tz - c.z, el = Math.hypot(ex, ez) || 1; if (near) c.hutOut = true; c.blk = 0; return [ex / el, ez / el]; } else { c.hutT = 0; c.hutOut = false; } }
      if (aggro) {
        if (c.lt <= 0) { c.lt = .3 + cr() * .2; c.direct = lineClear(c, player.x, player.z); }
        if (c.direct) { const ex = player.x - c.x, ez = player.z - c.z, el = Math.hypot(ex, ez) || 1; if (c.off === undefined) c.off = (cr() - .5) * 1.7; const ro = c.off * Math.min(1, Math.max(0, (el - 4) / 14)), co = Math.cos(ro), so = Math.sin(ro); return [(ex * co - ez * so) / el, (ex * so + ez * co) / el]; }
      }
      if (c.wx === null || c.wx === undefined || c.wag !== aggro || Math.hypot(c.wx - c.x, c.wz - c.z) < 4 || c.blk > .5) { pickWp(c, aggro ? [player.x, player.z] : null); c.blk = 0; c.wag = aggro; }
      const ex = c.wx - c.x, ez = c.wz - c.z, el = Math.hypot(ex, ez) || 1; return [ex / el, ez / el];
    };
    const animCre = (c, moving, spd, crouch) => {
      const L = c.limbs; if (!L.length) return; const s = Math.sin(c.wph), k = c.kind, aL = L[0], aR = L[1], lL = L[2], lR = L[3];
      let lean = 0, wob = 0;
      if (k === 0) { const a = moving ? 1 : .15; lL.rotation.x = s * .6 * a; lR.rotation.x = -s * .6 * a; aL.rotation.x = -s * .55 * a; aR.rotation.x = s * .55 * a; aL.rotation.z = -.25 - Math.abs(s) * .15 * a; aR.rotation.z = .25 + Math.abs(s) * .15 * a; wob = Math.sin(c.wph * .5) * (moving ? .12 : .05); }
      else if (k === 1) { const a = moving ? 1 : .1; lL.rotation.x = s * 1.25 * a; lR.rotation.x = -s * 1.25 * a; aL.rotation.x = -s * 1.35 * a - (moving ? .5 : 0); aR.rotation.x = s * 1.35 * a - (moving ? .5 : 0); aL.rotation.z = -.1; aR.rotation.z = .1; lean = moving ? .42 : 0; wob = moving ? Math.sin(c.wph * .5) * .05 : 0; }
      else if (k === 2) {
        if (c.air) { const up = c.vy > 0; aL.rotation.z = -2.5 + (up ? 0 : .3); aR.rotation.z = 2.5 - (up ? 0 : .3); aL.rotation.x = 0; aR.rotation.x = 0; lL.rotation.x = -.95; lR.rotation.x = .75; lean = up ? -.12 : .1; }
        else if (crouch) { aL.rotation.z = -.2; aR.rotation.z = .2; aL.rotation.x = .95; aR.rotation.x = .95; lL.rotation.x = -.5; lR.rotation.x = .5; lean = .2; }
        else { aL.rotation.z = -.25 + Math.sin(c.wph) * .12; aR.rotation.z = .25 - Math.sin(c.wph) * .12; aL.rotation.x = 0; aR.rotation.x = 0; lL.rotation.x = 0; lR.rotation.x = 0; }
      }
      else if (k === 3) { const a = moving ? 1 : .2; lL.rotation.x = s * .2 * a; lR.rotation.x = -s * .2 * a; aL.rotation.x = -s * .3 * a; aR.rotation.x = s * .3 * a; aL.rotation.z = -.3; aR.rotation.z = .3; wob = Math.sin(c.wph * .6) * .1 * a; lean = moving ? .08 : 0; }
      else if (k === 5) { if (c.air) { aL.rotation.z = -2.2; aR.rotation.z = 2.2; aL.rotation.x = aR.rotation.x = 0; lL.rotation.x = -.7; lR.rotation.x = .7; lean = c.vy > 0 ? -.1 : .12; } else { const a = moving ? 1 : .2; lL.rotation.x = s * .95 * a; lR.rotation.x = -s * .95 * a; aL.rotation.x = -s * 1.05 * a; aR.rotation.x = s * 1.05 * a; aL.rotation.z = -.2; aR.rotation.z = .2; lean = moving ? .3 : 0; wob = moving ? Math.sin(c.wph * .5) * .08 : .03 * Math.sin(c.wph * .8); } }
      else { const a = moving ? 1 : .2; lL.rotation.x = s * .2 * a; lR.rotation.x = -s * .2 * a; aL.rotation.x = -s * .45 * a; aL.rotation.z = -.3; aR.rotation.x = -.35 + Math.sin(c.wph * .5) * .05; aR.rotation.z = .1; wob = Math.sin(c.wph * .4) * .035; }
      c.g.rotation.x = lean; c.g.rotation.z = wob;
    };
    /* ===== bucle de la ciudad ===== */
    let prevAir = false, airS = 0, ptimer = 0;
    const inside = (b, x, z) => b.inner && x > b.inner.x0 && x < b.inner.x1 && z > b.inner.z0 && z < b.inner.z1 && player.y < b.h - 1.2;
    W2.tick.push((t, dt) => {
      if (!ST.hudOn) hudShow(true);
      if (modalOpen) { drawMap(); return; }
      if (!CRN.act) hero.visible = !(ST.inv > 0 && !(ST.fx.shield > 0) && Math.floor(t * 14) % 2 === 0 && !player.riding);
      if (ST.jetTemp && !(ST.fx.jet > 0)) { ST.jetTemp = false; JET.has = !!(JS && JS.has); try { setJet(false, true); if (!JET.has) document.getElementById('btnJet').hidden = true; JS.on = 0; } catch (e) {} toast('Se acabó el jetpack'); }
      { const b0 = ST.fx.boom; FXK.forEach(k => { if (ST.fx[k] > 0) ST.fx[k] -= dt; }); if (b0 > 0 && ST.fx.boom <= 0) { ST.fx.boom = 1e-4; boomBlast(true); } }
      if (ST.sup) { ST.sup.t -= dt; if (ST.sup.t <= 0) endSup(false); }
      { const gs = ST.sup && ST.sup.t > 0 ? ST.sup.id : null; window.GK = (window.GK || 1) + ((gs === 'giant' ? 5 : 1) - (window.GK || 1)) * Math.min(1, dt * 3); if (Math.abs(window.GK - 1) < .005) window.GK = 1; window.SPM = window.SPM || { spd: 1, jmp: 1 }; SPM.spd = gs === 'inv' || gs === 'sky' ? 3 : gs === 'giant' ? 2 : ST.fx.turbo > 0 ? 3 : 1; SPM.jmp = gs === 'sky' || ST.fx.bounce > 0 ? Math.sqrt(3) : 1; }
      { const ac = auraCol(); if (ac && !CRN.act && !(ST.sup && ST.sup.t > 0 && ST.sup.id === 'giant')) { aura.visible = true; auraM.color.set(ac); const sz = (ST.sup && ST.sup.t > 0 && ST.sup.id === 'giant') ? 5 : 1; aura.scale.setScalar(sz * (1 + Math.sin(t * 6) * .06)); aura.position.set(player.x, player.y + .95 * sz, player.z); auraM.opacity = .26 + Math.sin(t * 5) * .08; } else aura.visible = false; }
      if (ST.fx.boom > 0) { boomRing.position.set(player.x, (player.air ? gnd(player.x, player.z) : player.y) + .14, player.z); boomDisc.position.copy(boomRing.position); boomDisc.position.y -= .02; const fast = ST.fx.boom < 5; boomRing.material.opacity = fast ? .35 + .5 * (Math.floor(t * 8) % 2) : .8; boomBtn.textContent = '💥 DETONAR · ' + Math.ceil(ST.fx.boom) + ' s'; }
      if (ST.fx.turbo > 0) { if (player.riding) bike.boost = Math.max(bike.boost || 0, .6); if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) burst(V(player.x - Math.sin(player.yaw) * 1.2, player.y + .5, player.z - Math.cos(player.yaw) * 1.2), 3, 3); }
      /* paracaídas */
      if (ST.chute) {
        if (player.air && !JET.on) { if (player.vy < -4.2) player.vy = -4.2; canopy.visible = true; canopy.position.set(player.x, player.y, player.z); canopy.rotation.y = player.yaw; canopy.scale.setScalar(1); }
        else { canopy.visible = false; const mm = ST.cur; if (player.y < 3 && !player.air) { ST.chute = false; if (mm && mm.def.k === 'chute') { const dd = Math.hypot(player.x - mm.tg[0], player.z - mm.tg[1]); if (dd <= mm.R) { endMission(true); return; } else { mm.ph = 0; mm.tries++; packG.visible = true; packG.userData.beam.visible = true; toastL('Aterrizaste a ' + Math.round(dd) + ' m del centro: fuera del blanco. Vuelve a subir por el paracaídas.', 5000); } } } }
      } else canopy.visible = false;
      const air = player.air && !JET.on; if (air) airS += dt; else { if (prevAir && ST.sup && ST.sup.t > 0 && ST.sup.id === 'sky' && airS > .45) quake(); airS = 0; } prevAir = air; CITY.airT = airS;
      PADS.forEach(p => { p.cd -= dt; if (p.cd > 0) return; if ((player.x - p.x) ** 2 + (player.z - p.z) ** 2 < 2.6 * 2.6 && Math.abs(player.y - p.y) < 1.4 && !JET.on) { p.cd = .8; player.air = true; player.on = null; player.vy = p.vy; player.jc = 0; player.jumps = 0; burst(V(p.x, p.y + .3, p.z), 10, 4); if (window.S6) S6.boing(); else beep(520, .09); } });
      CH.forEach((c, i) => { const over = player.x > c.x0 && player.x < c.x1 && player.z > c.z0 && player.z < c.z1; if (over && player.y > -3) c.pend = true; else if (c.pend) { if (!player.air && player.y > -2) { CITY.crossSet.add(i); toast('¡Abismo cruzado!'); c.pend = false; } else if (player.y < -8) c.pend = false; } });
      const m = ST.cur; BLD.forEach(b => { if (b.enter && Math.abs(player.x - b.cx) < 12 && Math.abs(player.z - b.cz) < 12 && inside(b, player.x, player.z)) { if (!b.seen) { b.seen = true; } if (m && m.def.k === 'enter' && !m.set.has(b.id)) { m.set.add(b.id); beep(700, .08); toast('Edificio ' + m.set.size + ' / ' + m.def.g); } } });
      if (m && m.def.k === 'lm') CITY.LM.forEach(l => { if (!m.set.has(l.k) && Math.hypot(player.x - l.x, player.z - l.z) < 9 && player.y < 8) { m.set.add(l.k); beep(700, .08); toast(l.name + ' · ' + m.set.size + ' / ' + m.def.g); } });
      powWave -= dt; if (powWave <= 0) nextWave();
      pows.forEach((p, i) => { if (!p.on) return; const blink = powWave < 3 && Math.floor(t * 7) % 2 === 0; p.g.visible = !blink; p.g.position.y = p.y + Math.sin(t * 2.4 + i) * .25; p.ring.rotation.z = t * 2; const szm = ST.sup && ST.sup.t > 0 && ST.sup.id === 'giant' ? 4 : 1; if (Math.abs(player.y + .9 - p.y) < 3 * szm && (player.x - p.x) ** 2 + (player.z - p.z) ** 2 < ((player.riding ? 2.6 : 2) * szm) ** 2) { p.on = false; p.g.visible = false; addFx(p.kind); } });
      /* gruñones */
      ST.inv = Math.max(0, ST.inv - dt);
      const slow = ST.fx.time > 0, tm = slow ? 1 / 3 : 1, cdt = dt * tm;
      /* separación: los gruñones en el suelo no se amontonan (se empujan hasta guardar distancia) */
      { const gr = cre.filter(c => c.state === 'on' && !c.air && !c.roof && !c.fall && !c.still && !c.tgt && !c.special && !hutAt(c.x, c.z));
        for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) { const a = gr[i], b = gr[j], dx2 = b.x - a.x, dz2 = b.z - a.z; if (dx2 > 4 || dx2 < -4 || dz2 > 4 || dz2 < -4) continue; const dd = Math.hypot(dx2, dz2), mn = (SPEC[a.kind].rad + SPEC[b.kind].rad) * 1.6; if (dd >= mn) continue; const ux = dd > .01 ? dx2 / dd : cr() - .5, uz = dd > .01 ? dz2 / dd : cr() - .5, ps = Math.min(.5, (mn - dd) * .35 + .02) * Math.min(1, dt * 60);
          if (cOpen(a.x - ux * ps, a.z - uz * ps)) { a.x -= ux * ps; a.z -= uz * ps; } if (cOpen(b.x + ux * ps, b.z + uz * ps)) { b.x += ux * ps; b.z += uz * ps; } } }
      cre.forEach((c, i) => {
        if (c.state === 'off') return;
        if (c.state === 'dead') { if (!c.special) { c.rt -= dt; if (c.rt <= 0) { const p = spotFor(60); placeCre(c, p[0], p[1]); } } return; }
        if (!c.special && inPlaza(c.x, c.z)) { const p = rndOpen(60); placeCre(c, p[0], p[1]); c.g.scale.setScalar(1); return; }
        const K = SPEC[c.special ? 0 : c.kind], dx = player.x - c.x, dz = player.z - c.z, d = Math.hypot(dx, dz); c.g.scale.x = Math.min(1, c.g.scale.x + dt * 3); c.g.scale.y = c.g.scale.z = c.g.scale.x;
        cmat(c, slow ? creMatF : creMat);
        if (c.still) { c.g.position.set(c.x, c.y + (c.h || 0), c.z); c.g.rotation.y = c.yaw || 0; return; }
        const aggro = !c.special && d < AGGRO && d > .5 && !player.warp && !CITY.noAggro;
        let sp = 0, moving = false, crouch = 0;
        /* rampas y abismos: los gruñones suben por las rampas naranjas y, al llegar arriba, se lanzan al abismo (o se devuelven) */
        if (c.fall) { const F = c.fall; F.t += cdt; F.vy -= 26 * cdt; const fk = F.t < .5 ? 1 : .2; c.x += F.vx * cdt * fk; c.z += F.vz * cdt * fk; c.y += F.vy * cdt; c.g.rotation.x += cdt * 5; c.g.rotation.z += cdt * 3.5; c.g.position.set(c.x, c.y, c.z);
          if (c.y < -36 || F.t > 3) { c.fall = null; c.g.rotation.set(0, 0, 0); c.h = 0; c.y = 0; popCre(c, 'abyss'); if (window.S6 && d < 60) S6.miss && S6.miss(); if (d < 70 && !CITY.abyssMsg) { CITY.abyssMsg = 1; toastL('¡Un gruñón cayó al abismo!', 2200); setTimeout(() => { CITY.abyssMsg = 0; }, 8000); } } return; }
        if (!c.special && !c.air && !c.roof && !c.tgt) {
          const gy = gnd(c.x, c.z); c.y = gy > 0 ? gy : 0; c.rampCd = (c.rampCd || 0) - cdt;
          if (gy >= 3.6 && c.rampCd <= 0) { const fx = Math.sin(c.yaw || 0), fz = Math.cos(c.yaw || 0), ax = c.x + fx * 1.5, az = c.z + fz * 1.5;
            if (CH.some(h => ax > h.x0 && ax < h.x1 && az > h.z0 && az < h.z1)) { c.rampCd = 3.5; const want = aggro && dx * fx + dz * fz > 0 ? .7 : .22;
              if (cr() < want) { c.fall = { vx: fx * 5.5, vz: fz * 5.5, vy: 4, t: 0 }; }
              else { c.x -= fx * 1.1; c.z -= fz * 1.1; c.yaw += Math.PI; c.wx = null; c.padGo = null; c.seg = null; } } }
        }
        if (c.special) {
          /* dorados: deambulan al azar */
          if (Math.hypot(c.tx - c.x, c.tz - c.z) < 1.2 || c.rt <= 0) { const a = cr() * TAU, r = 6 + cr() * 14; c.tx = c.x + Math.cos(a) * r; c.tz = c.z + Math.sin(a) * r; c.rt = 3 + cr() * 4; } c.rt -= cdt;
          const ex = c.tx - c.x, ez = c.tz - c.z, el = Math.hypot(ex, ez) || 1; sp = 2.6; if (stepC(c, ex / el, ez / el, sp, cdt)) { c.yaw = Math.atan2(ex, ez); moving = true; } else c.rt = 0;
        } else if (c.kind === 2) {
          /* rojo: salta en cada avance; si te ve a 2 cuadras, salta hacia ti; si no, salta por las calles */
          if (c.air) { c.vy -= 28 * cdt; c.h += c.vy * cdt; stepC(c, c.dx, c.dz, c.hs, cdt); if (c.h <= 0) { c.h = 0; c.air = false; c.cd = aggro ? .3 + cr() * .2 : .9 + cr() * .9; } moving = true; }
          else { c.cd -= cdt; crouch = c.cd < .22 ? 1 : 0; if (c.cd <= 0) { const v = steer(c, dt, aggro); c.dx = v[0]; c.dz = v[1]; c.hs = aggro ? 6.4 : 4.2; c.air = true; c.vy = aggro ? 10.4 : 8.4; c.h = .01; c.yaw = Math.atan2(c.dx, c.dz); } }
        } else if (c.kind === 3) {
          /* amarillo (alfil): movimientos de ajedrez encadenados, sin quedarse quieto: diagonal, recto o en L */
          if (!c.seg) { const v = steer(c, dt, aggro), base = Math.atan2(v[0], v[1]), u = 3.4, sg = cr() < .5 ? -1 : 1, r = cr(); c.seg = r < .34 ? { a: base + sg * Math.PI / 4, left: 2.4 * u } : r < .67 ? { a: base, left: 3 * u } : { a: base, left: 2 * u, next: { a: base + sg * Math.PI / 2, left: u } }; }
          sp = aggro ? 9 : 5.5; const adv = sp * cdt; if (!stepC(c, Math.sin(c.seg.a), Math.cos(c.seg.a), sp, cdt)) { c.seg.left = 0; c.blk += cdt; c.wx = null; } else { c.blk = 0; c.seg.left -= adv; } c.yaw = c.seg.a; moving = true;
          if (c.seg.left <= 0) c.seg = c.seg.next || null;
          if (aggro && window.S6 && d < 26 && Math.floor(t * 4) !== Math.floor((t - dt) * 4) && cr() < .3) S6.zap();
        } else if (c.kind === 5) {
          /* negro travieso: 1,5 veces más rápido que el azul; rebota en los trampolines y se sube a los edificios */
          const GR = 28;
          const launch = (p) => { const r = ROOFS.find(q => Math.abs(q.bld.cx - p.tx) < .15 && Math.abs(q.bld.cz - p.tz) < .15); c.air = true; c.h = .01; c.vy = p.vy; c.roof = null; c.padcd = 1.5; c.padGo = null; c.tgt = null;
            if (r && p.vy * p.vy >= 2 * GR * (r.top - c.y) + 4) { const sp = CITY.roofSpot(r.bld, r.top, 3); c.tgt = { x: sp ? sp[0] : r.bld.cx, z: sp ? sp[1] : r.bld.cz, top: r.top }; }
            else { const a = cr() * TAU; c.dx = Math.cos(a); c.dz = Math.sin(a); c.hs = 3.5; }
            puff(c.x, c.y, c.z, false, '#c3c6dc'); if (window.S6 && d < 40) S6.boing(); };
          const padHit = () => { c.padcd = (c.padcd || 0) - cdt; if (c.padcd > 0) return false; for (let i = 0; i < PADS.length; i++) { const p = PADS[i]; if ((c.x - p.x) * (c.x - p.x) + (c.z - p.z) * (c.z - p.z) < 4 && Math.abs(c.y - p.y) < 1.4) { if (cr() < .7) { launch(p); return true; } c.padcd = 1.2; } } return false; };
          if (c.air) {
            c.vy -= GR * cdt; c.h += c.vy * cdt; const alt = c.y + c.h; let mvx = 0, mvz = 0;
            if (c.tgt) { if (alt >= c.tgt.top - .25 || c.vy < 0) { const tt = (c.vy + Math.sqrt(Math.max(0, c.vy * c.vy + 2 * GR * (alt - c.tgt.top)))) / GR, ex = c.tgt.x - c.x, ez = c.tgt.z - c.z, el = Math.hypot(ex, ez), hs = Math.min(13, el / Math.max(.25, tt)); if (el > .3) { mvx = ex / el * hs; mvz = ez / el * hs; } } }
            else { mvx = (c.dx || 0) * (c.hs || 0); mvz = (c.dz || 0) * (c.hs || 0); }
            c.x += mvx * cdt; c.z += mvz * cdt; if (mvx || mvz) c.yaw = Math.atan2(mvx, mvz); moving = true; sp = 5;
            if (c.vy < 0) { let ok = false;
              for (let i = 0; i < ROOFS.length; i++) { const r = ROOFS[i], b = r.bld; if (c.x > b.x0 + .3 && c.x < b.x1 - .3 && c.z > b.z0 + .3 && c.z < b.z1 - .3 && alt <= r.top + .05 && alt > r.top - 1.4) { c.roof = b; c.y = r.top; c.h = 0; c.air = false; c.tgt = null; c.rcd = 2.5 + cr() * 3; c.rtx = null; ok = true; puff(c.x, c.y, c.z, false, '#c3c6dc'); break; } }
              if (!ok && alt <= 0) { c.y = 0; c.h = 0; c.air = false; c.roof = null; c.tgt = null; c.padcd = 1.5; if (!cOpen(c.x, c.z)) { const p = rndOpen(0); c.x = p[0]; c.z = p[1]; } } }
          } else if (c.roof) {
            const b = c.roof; c.rcd -= cdt; sp = aggro ? K.chase * .7 : K.wander;
            /* no campear: tras unos segundos en la azotea se dirige al borde más cercano y se lanza hacia afuera */
            c.rt = (c.rt || 0) + cdt; if (!c.rtL) c.rtL = 5 + cr() * 4;
            if (c.rt > c.rtL) { const e4 = [[c.x - b.x0, -1, 0], [b.x1 - c.x, 1, 0], [c.z - b.z0, 0, -1], [b.z1 - c.z, 0, 1]].sort((u, w) => u[0] - w[0])[0]; c.rtx = e4[1] ? (e4[1] < 0 ? b.x0 + .9 : b.x1 - .9) : c.x; c.rtz = e4[2] ? (e4[2] < 0 ? b.z0 + .9 : b.z1 - .9) : c.z;
              if (e4[0] < 1.5) { c.air = true; c.h = .01; c.vy = 4.5; c.dx = e4[1]; c.dz = e4[2]; c.hs = 7.5; c.tgt = null; c.roof = null; c.rtx = null; c.rt = 0; c.rtL = 0; c.rcd = 3; } }
            if (c.rtx == null || Math.hypot(c.rtx - c.x, c.rtz - c.z) < 1) { c.rtx = b.x0 + 1.3 + cr() * (b.x1 - b.x0 - 2.6); c.rtz = b.z0 + 1.3 + cr() * (b.z1 - b.z0 - 2.6); }
            const ex = c.rtx - c.x, ez = c.rtz - c.z, el = Math.hypot(ex, ez) || 1; c.x = clamp(c.x + ex / el * sp * cdt, b.x0 + .9, b.x1 - .9); c.z = clamp(c.z + ez / el * sp * cdt, b.z0 + .9, b.z1 - .9); c.yaw = Math.atan2(ex, ez); moving = true;
            if (!padHit() && c.rcd <= 0 && (d < 70 || cr() < .3)) { c.rcd = 3 + cr() * 4; if (cr() < .75) { const a = aggro ? Math.atan2(dx, dz) : cr() * TAU; c.air = true; c.h = .01; c.vy = 3 + cr() * 3; c.dx = Math.sin(a); c.dz = Math.cos(a); c.hs = 6 + cr() * 2; c.tgt = null; c.roof = null; c.rtx = null; } }
          } else {
            let v = steer(c, dt, aggro); sp = aggro ? K.chase : K.wander;
            if (aggro && player.y > 5) { let bp = null, bd = 1e9; PADS.forEach(p => { if (p.y !== 0) return; const dd = Math.hypot(p.x - player.x, p.z - player.z); if (dd < bd && dd < 34) { bd = dd; bp = p; } }); if (bp) c.padGo = bp; }
            else if (!aggro) { c.pdt = (c.pdt || 0) - cdt; if (c.pdt <= 0) { c.pdt = 5 + cr() * 6; if (cr() < .55) { let bp = null, bd = 1e9; PADS.forEach(p => { const dd = Math.hypot(p.x - c.x, p.z - c.z); if (p.y === 0 && dd < bd && dd < 50) { bd = dd; bp = p; } }); c.padGo = bp; } } }
            if (c.padGo) { const ex = c.padGo.x - c.x, ez = c.padGo.z - c.z, el = Math.hypot(ex, ez); if (el < 1.1) c.padGo = null; else v = [ex / el, ez / el]; }
            if (stepC(c, v[0], v[1], sp, cdt)) { c.yaw = Math.atan2(v[0], v[1]); moving = true; c.blk = 0; } else { c.blk += cdt; if (c.blk > 1.5) c.padGo = null; }
            padHit();
          }
        } else {
          const v = steer(c, dt, aggro); sp = aggro ? K.chase : K.wander;
          if (c.kind === 4) {
            /* morado: camina lento y, cuando te ve, desaparece en humo y reaparece más cerca de ti */
            c.tp = (c.tp === undefined ? 1 + cr() * 2 : c.tp) - cdt; if (aggro) sp = 1.5;
            if (aggro && c.tp <= 0 && d > 6.5) { const ang = Math.atan2(c.z - player.z, c.x - player.x) + (cr() - .5) * 1.6, rr = Math.max(5, d * .5), tx = player.x + Math.cos(ang) * rr, tz = player.z + Math.sin(ang) * rr;
              if (cOpen(tx, tz) && !CH.some(q => tx > q.x0 - 2 && tx < q.x1 + 2 && tz > q.z0 - 2 && tz < q.z1 + 2)) { puff(c.x, c.y, c.z, false, '#e6d0ff'); c.x = tx; c.z = tz; c.wx = null; c.g.scale.setScalar(.2); puff(c.x, c.y, c.z, false, '#e6d0ff'); if (window.S6 && d < 40) S6.puff(); c.tp = 1.7 + cr() * 1.0; } else c.tp = .4; }
          }
          if (stepC(c, v[0], v[1], sp, cdt)) { c.yaw = Math.atan2(v[0], v[1]); moving = true; c.blk = 0; } else c.blk += cdt;
        }
        c.wph += cdt * (moving ? (c.kind === 1 ? 24 : c.kind === 0 ? 9 + sp : c.kind === 3 ? 12 : c.kind === 5 ? 16 : 6) : 3);
        animCre(c, moving, sp, crouch);
        const hh = c.h || 0, bob = c.kind === 2 || c.kind === 3 || c.special ? 0 : Math.abs(Math.sin(c.wph * (c.kind === 1 ? .5 : .5))) * (c.kind === 1 ? .22 : .1);
        c.g.position.set(c.x, c.y + hh + bob + (c.special ? Math.abs(Math.sin(t * 9 + c.ph)) * .1 : 0), c.z);
        c.g.rotation.y = c.yaw !== undefined ? c.yaw : 0;
        /* choque */
        { const szm = ST.sup && ST.sup.t > 0 && ST.sup.id === 'giant' ? 5 : 1, cy = c.y + hh, dy = player.y - cy, rd = (player.riding ? 1.6 : 1.0) * (c.special ? 1 : Math.max(.82, K.rad)) * szm;
          if (Math.abs(dy) < 2.6 * szm && !player.warp) {
            if (player.air && player.vy < -2 && dy > .8 && d < 1.3 * Math.max(.85, K.rad) * szm) { player.vy = 12; player.jc = 0; player.air = true; player.on = null; popCre(c, 'stomp'); }
            else if (ST.fx.shield > 0 || (ST.sup && ST.sup.t > 0)) { if (d < rd + .3 && Math.abs(dy) < 1.9 * szm + 1) popCre(c, 'touch'); }
            else if (player.riding && bike.speed >= 6 && d < 1.9 && Math.abs(dy) < 1.9) popCre(c, 'ram');
            else if (d < rd && Math.abs(dy) < 1.7) hurt(c);
          } }
      });
      puffs.forEach(p => { if (p.t < 0) return; p.t += dt; const k = p.t / .85; if (k >= 1) { p.t = -1; p.g.visible = false; return; } p.sp.forEach(s => { const r = s.u * k * 2.4; s.m.position.set(Math.cos(s.a) * r, s.h * 1.2 + k * 1.6, Math.sin(s.a) * r); s.m.scale.setScalar(.5 + k * 1.5); s.m.material.opacity = 1 - k; }); p.fl.scale.setScalar(.6 + k * 2.6); p.fl.material.opacity = Math.max(0, .9 - k * 3); });
      ptimer -= dt; if (ptimer <= 0) { ptimer = .066; drawMap(); $('#chHp').style.width = Math.max(0, ST.hp) + '%'; $('#chHp').style.background = ST.hp > 60 ? '#2fd08a' : ST.hp > 30 ? '#ffc21a' : '#ff5d73'; setB('chHpN', String(Math.max(0, ST.hp))); setB('chS', String(ST.score)); setB('chK', String(ST.kills)); $('#chFx').innerHTML = (ST.sup && ST.sup.t > 0 ? '<span style="background:' + ST.sup.col + ';color:#14213d">★ ' + ST.sup.name + ' ' + Math.ceil(ST.sup.t) + ' s</span>' : '') + FXK.filter(k => ST.fx[k] > 0 && k !== 'heal').map(k => '<span>' + FXD[k][0] + ' ' + Math.ceil(ST.fx[k]) + '</span>').join('') + '<span class="pw">⏳ powerups ' + Math.ceil(powWave) + ' s</span>'; }
      missionTick(dt);
    });
  }
