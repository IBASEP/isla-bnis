    const SPEC = [
      /* azul «Tontín»: gordito, bizco, con la lengua afuera */
      { B: '#2aa9e8', Bd: '#1d8bc4', Bl: '#8fdcff', sc: 1.15, chase: 3.4, wander: 2.4, rad: 1, n: 26 },
      /* verde «Corredor»: pequeño y atlético con cinta roja; corre a toda velocidad */
      { B: '#3fd07f', Bd: '#25a35a', Bl: '#c4f7d6', sc: .9, chase: 10.5, wander: 5.6, rad: .8, n: 12 },
      /* rojo «Diablillo»: flaco y alto, con cuernos, cola y pezuñas; avanza a saltos */
      { B: '#ff5a4a', Bd: '#c8352a', Bl: '#ffb3a8', sc: 1.1, chase: 0, wander: 0, rad: .9, n: 10 },
      /* amarillo «Alfil»: figura de ajedrez, cara despreocupada; se mueve como las piezas (diagonal, recto, en L) */
      { B: '#fff04a', Bd: '#e8b800', Bl: '#fffbb0', sc: 1.05, chase: 8, wander: 5, rad: .85, n: 8 },
      /* morado «Archimago»: alto y anciano, barba blanca, capa y varita; se teletransporta */
      { B: '#9b5de5', Bd: '#6a35b8', Bl: '#e0c8ff', sc: 1.4, chase: 0, wander: 1.6, rad: 1, n: 8 }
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
    const cmat = (c, mat) => { if (c.m.material === mat) return; c.m.material = mat; c.limbs.forEach(l => { l.material = mat; }); };
    const cgold = c => { c.m.geometry = gGold; c.limbs.forEach(l => { l.visible = false; }); };
    const cnorm = c => { c.m.geometry = (c.dark ? GSETD : GSET[c.kind]).body; c.limbs.forEach(l => { l.visible = true; }); };
