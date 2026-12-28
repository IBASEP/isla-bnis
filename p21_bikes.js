  /* =====================================================================
     RONDA N: las 3 motos rehechas (naked amarilla, bobber negra y cobre, deportiva verde)
     Se modelan solo con formas propias y calcomanías genéricas (sin logos ni marcas).
     ===================================================================== */
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  function tubeP(par, a, b, r, col, seg) { const A = V3(a[0], a[1], a[2]), B = V3(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length(); const m = cyl(r, r, L, col, par, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, seg || 8); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; }
  const rotB = (w, h, d, c, p, x, y, z, rx, ry, rz) => { const m = box(w, h, d, c, p, x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
  const blob = (r, c, p, x, y, z, sx, sy, sz, rx) => { const m = sph(r, c, p, x, y, z, 8, 6); m.scale.set(sx, sy, sz); if (rx) m.rotation.x = rx; return m; };
  const poly = (par, pts, r, col, seg) => { for (let i = 0; i < pts.length - 1; i++) tubeP(par, pts[i], pts[i + 1], r, col, seg); pts.slice(1, -1).forEach(p => sph(r * 1.02, col, par, p[0], p[1], p[2], 8, 6)); };
  const decal = (w, h, txt, fg, par, x, y, z, ry) => plane(w, h, signTex(256, Math.round(256 * h / w), 'rgba(0,0,0,0)', fg, txt), par, x, y, z, 0, ry);
  var NB = { fz: { L: new T.Group(), S: new T.Group() }, bobber: { L: new T.Group(), S: new T.Group() }, ninja: { L: new T.Group(), S: new T.Group() } };
  /* el chasis viejo queda oculto (las ruedas se conservan) */
  { const skip = new Set([bike.rw, bike.fw]); Object.keys(gL).forEach(k => { skip.add(gL[k]); skip.add(gS[k]); });
    const walk = o => { o.children.forEach(ch => { if (skip.has(ch)) return; if (ch.isMesh) ch.visible = false; if (ch.children.length) walk(ch); }); }; walk(bike.L); }
  Object.keys(NB).forEach(k => { bike.L.add(NB[k].L); bike.steer.add(NB[k].S); NB[k].L.visible = NB[k].S.visible = false; });
  const SILV = '#c9d0dc', DKG = '#2a2e3a', BLK2 = '#14161d', RED = '#ff2b3b', COPPER = '#c8742a';

  /* ---------- discos de freno (según la moto) ---------- */
  var discs = {};
  [['rw', bike.rw], ['fw', bike.fw]].forEach(([n, w]) => ['fz', 'bobber', 'ninja'].forEach(k => {
    const g = new T.Group(); g.visible = false; w.add(g); const dc = cyl(.2, .2, .02, SILV, g, k === 'ninja' ? -.07 : .07, 0, 0, 20); dc.rotation.z = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, h = cyl(.022, .022, .03, DKG, g, k === 'ninja' ? -.07 : .07, Math.cos(a) * .13, Math.sin(a) * .13, 6); h.rotation.z = Math.PI / 2; }
    (discs[k] = discs[k] || []).push(g); }));


  function kstand(B, col) { const g = new T.Group(); B.add(g); tubeP(g, [.2, .45, -.12], [.38, .08, -.2], .024, col, 6); box(.1, .02, .12, col, g, .38, .06, -.2); return g; }
  var STANDS = [];
  /* =================== FZ: naked amarilla =================== */
  { const B = NB.fz.L, S = NB.fz.S, Y = '#ffd21f', Y2 = '#f2b800';
    /* motor y chasis */
    box(.3, .27, .42, DKG, B, 0, .43, .02); rotB(.22, .22, .24, BLK2, B, 0, .63, .12, -.5); rotB(.22, .18, .2, SILV, B, 0, .64, -.06, .4);
    [-1, 1].forEach(s => { const cv = cyl(.1, .1, .04, SILV, B, s * .17, .42, .04, 14); cv.rotation.z = Math.PI / 2; const bt = cyl(.03, .03, .05, DKG, B, s * .18, .42, .04, 6); bt.rotation.z = Math.PI / 2; });
    poly(B, [[.1, 1.0, .52], [.1, .82, .12], [.1, .62, -.2]], .028, BLK2); poly(B, [[-.1, 1.0, .52], [-.1, .82, .12], [-.1, .62, -.2]], .028, BLK2);
    tubeP(B, [.1, .62, -.2], [.1, .78, -.9], .026, BLK2); tubeP(B, [-.1, .62, -.2], [-.1, .78, -.9], .026, BLK2);
    box(.2, .08, .2, DKG, B, 0, .26, .06);
    /* depósito amarillo con aletas y rejillas */
    const tank = blob(.3, Y, B, 0, .93, .2, .58, .5, 1.12); box(.2, .045, .26, BLK2, B, 0, 1.12, .2).rotation.x = -.05; cyl(.055, .055, .03, '#9aa3b4', B, 0, 1.15, .13, 8);
    [-1, 1].forEach(s => { rotB(.07, .3, .52, Y, B, s * .185, .82, .34, .2, 0, s * -.22); rotB(.05, .17, .3, Y2, B, s * .19, .72, .6, -.35, 0, s * -.15);
      for (let i = 0; i < 3; i++) rotB(.012, .03, .17, BLK2, B, s * .225, .88 - i * .075, .42 - i * .025, .12, 0, s * -.22);
      const lg = cyl(.055, .055, .015, '#1b1d24', B, s * .232, .8, .08, 14); lg.rotation.z = Math.PI / 2; sph(.018, '#e9edf5', B, s * .242, .8, .08, 6, 5); });
    /* asiento y cola */
    rotB(.3, .09, .5, BLK2, B, 0, .84, -.1, -.02); rotB(.26, .1, .34, BLK2, B, 0, .92, -.58, .1); rotB(.27, .1, .38, Y, B, 0, .98, -.9, -.34);
    [-1, 1].forEach(s => rotB(.06, .12, .44, Y, B, s * .15, .92, -.74, -.12, 0, s * .12));
    rotB(.17, .05, .05, RED, B, 0, 1.01, -1.1, -.34); rotB(.2, .025, .26, BLK2, B, 0, .66, -1.02, .42); [-1, 1].forEach(s => sph(.03, '#ff9a2a', B, s * .15, .84, -1.08, 6, 5));
    /* brazo oscilante, amortiguador, cadena */
    tubeP(B, [.13, .39, -.72], [.13, .5, -.02], .035, DKG); tubeP(B, [-.13, .39, -.72], [-.13, .5, -.02], .035, DKG); const shk = tubeP(B, [0, .82, -.52], [0, .5, -.3], .028, RED); box(.1, .06, .06, DKG, B, 0, .5, -.3);
    tubeP(B, [-.17, .56, .0], [-.17, .45, -.72], .01, BLK2, 4); tubeP(B, [-.17, .34, .0], [-.17, .31, -.72], .01, BLK2, 4);
    /* escape plateado */
    poly(B, [[.13, .3, .16], [.18, .31, -.08], [.2, .34, -.45]], .04, SILV); cyl(.08, .09, .66, SILV, B, .2, .36, -.78, 12).rotation.x = Math.PI / 2; cyl(.07, .07, .03, BLK2, B, .2, .36, -1.13, 10).rotation.x = Math.PI / 2;
    /* pedalines y pata de cabra */
    [-1, 1].forEach(s => { box(.07, .035, .2, BLK2, B, s * .26, .38, -.08); box(.07, .035, .17, BLK2, B, s * .24, .52, -.62); }); STANDS.push(kstand(B, BLK2));
    /* tren delantero (gira con el manubrio) */
    [-1, 1].forEach(s => { tubeP(S, [s * .11, .04, -.04], [s * .11, -.57, .06], .036, SILV); tubeP(S, [s * .11, -.32, -.01], [s * .11, -.57, .06], .05, BLK2); box(.02, .12, .03, DKG, S, s * .11, .1, -.02); });
    box(.28, .05, .1, DKG, S, 0, .05, -.03); box(.14, .045, .54, Y, S, 0, -.14, .1).rotation.x = .04; box(.12, .03, .1, Y, S, 0, -.12, .4).rotation.x = .3;
    const hb = cyl(.022, .022, .8, BLK2, S, 0, .12, -.06, 8); hb.rotation.z = Math.PI / 2; rotB(.07, .08, .03, BLK2, S, 0, .2, -.14, .3);
    [-1, 1].forEach(s => { const gr = cyl(.034, .034, .15, BLK2, S, s * .39, .12, -.06, 8); gr.rotation.z = Math.PI / 2; tubeP(S, [s * .3, .12, -.02], [s * .3, .12, .12], .012, BLK2, 5); box(.06, .035, .1, BLK2, S, s * .32, .15, .1);
      /* espejo: varilla y cabeza romboidal */ tubeP(S, [s * .35, .16, -.08], [s * .46, .4, -.14], .012, BLK2, 5); rotB(.15, .1, .02, BLK2, S, s * .5, .45, -.15, -.2, s * -.3, s * .3); });
    /* faro: cúpula negra, lente gris con "ojos" LED y mejillas amarillas */
    const lens = new T.MeshToonMaterial({ color: '#dfe4ee', gradientMap: grad, emissive: '#c6d4ff', emissiveIntensity: .35 });
    rotB(.3, .17, .2, BLK2, S, 0, .24, .13, .35); rotB(.28, .15, .1, lens, S, 0, .1, .27, .25); rotB(.3, .06, .12, BLK2, S, 0, .17, .33, .25);
    [-1, 1].forEach(s => { rotB(.11, .028, .02, '#ffffff', S, s * .07, .115, .325, .25, 0, s * -.35); rotB(.05, .2, .22, Y, S, s * .2, .13, .2, 0, s * -.3); });
    rotB(.12, .1, .02, '#6c7aa0', S, 0, .36, .02, -.9); }

  /* =================== Bobber: negra con cobre =================== */
  { const B = NB.bobber.L, S = NB.bobber.S, BK = '#1a1b21', CU = COPPER, CH = '#e8edf7';
    /* chasis, motor V-twin con aletas y filtro cobre */
    box(.3, .26, .4, BK, B, 0, .43, -.02);
    [[.55, .17], [-.5, -.15]].forEach(([r, z]) => { const cy = new T.Group(); cy.position.set(0, .52, z); cy.rotation.x = r; B.add(cy); for (let i = 0; i < 5; i++) cyl(.115 - i * .004, .115 - i * .004, .022, i % 2 ? '#dfe4ee' : '#aeb7c6', cy, 0, .05 + i * .055, 0, 12); cyl(.075, .075, .36, '#8d95a6', cy, 0, .15, 0, 10); box(.17, .08, .17, '#dfe4ee', cy, 0, .33, 0); box(.05, .06, .05, BK, cy, 0, .4, 0); });
    const ac = cyl(.14, .14, .09, CU, B, -.18, .72, -.01, 16); ac.rotation.z = Math.PI / 2; const ac2 = cyl(.07, .07, .1, '#e8edf7', B, -.235, .72, -.01, 10); ac2.rotation.z = Math.PI / 2;
    const cs = cyl(.12, .12, .05, '#aeb7c6', B, .17, .42, -.02, 14); cs.rotation.z = Math.PI / 2; box(.34, .1, .24, BK, B, 0, .3, -.02);
    /* tubos de cobre: cuadro y escapes */
    poly(B, [[.15, .96, .42], [.15, .62, .3], [.15, .42, .22], [.15, .34, -.1]], .03, CU); poly(B, [[-.15, .96, .42], [-.15, .62, .3], [-.15, .42, .22], [-.15, .34, -.1]], .03, CU);
    poly(B, [[.11, .62, .2], [.2, .46, .28], [.22, .36, .12], [.23, .33, -.3]], .035, CU); poly(B, [[.11, .6, -.15], [.19, .42, -.2], [.23, .33, -.28]], .035, CU);
    cyl(.062, .07, 1.0, BK, B, .25, .32, -.8, 12).rotation.x = Math.PI / 2; cyl(.064, .064, .035, CH, B, .25, .32, -1.31, 10).rotation.x = Math.PI / 2;
    tubeP(B, [0, 1.0, .5], [0, .78, -.1], .036, BK); tubeP(B, [0, .78, -.1], [0, .72, -.65], .036, BK); [-1, 1].forEach(s => { tubeP(B, [s * .13, .74, -.62], [s * .13, .4, -.72], .03, BK); tubeP(B, [s * .13, .4, -.72], [s * .13, .36, -.05], .035, BK); });
    /* depósito negro con calcomanía cobre */
    blob(.3, BK, B, 0, .99, .22, .62, .5, 1.05); cyl(.05, .05, .03, CH, B, 0, 1.2, .1, 8); [-1, 1].forEach(s => { decal(.46, .13, 'BOBBER 800', '#e08a3a', B, s * .19, .98, .24, s * Math.PI / 2); sph(.03, CH, B, s * .1, 1.08, .36, 6, 5); });
    /* asiento de cuero, guardabarros y luz */
    rotB(.34, .07, .44, '#7a4a22', B, 0, .87, -.36, .06); rotB(.28, .02, .38, '#9a6532', B, 0, .915, -.36, .06); tubeP(B, [-.13, .83, -.18], [-.13, .74, -.2], .012, '#cfd6e2', 5); tubeP(B, [.13, .83, -.18], [.13, .74, -.2], .012, '#cfd6e2', 5);
    rotB(.28, .03, .62, BK, B, 0, .8, -.86, .12); rotB(.28, .03, .26, BK, B, 0, .68, -1.2, .55); sph(.04, RED, B, 0, .72, -1.3, 6, 5);
    [-1, 1].forEach(s => { box(.08, .035, .24, BK, B, s * .27, .36, -.02); box(.14, .035, .22, BK, B, s * .27, .6, -.5); }); STANDS.push(kstand(B, BK));
    /* tren delantero: horquilla larga, manubrio alto y faro redondo */
    [-1, 1].forEach(s => { tubeP(S, [s * .11, .04, -.06], [s * .11, -.57, .06], .036, BK); tubeP(S, [s * .11, -.2, -.03], [s * .11, -.57, .06], .052, CH); tubeP(S, [s * .09, .02, -.02], [s * .09, -.2, -.03], .06, BK); });
    box(.3, .06, .1, BK, S, 0, .06, -.04); rotB(.2, .03, .5, BK, S, 0, -.15, .08, .02);
    poly(S, [[.1, .09, -.06], [.2, .36, -.1], [.32, .66, -.12], [.42, .7, -.04]], .02, BK, 6); poly(S, [[-.1, .09, -.06], [-.2, .36, -.1], [-.32, .66, -.12], [-.42, .7, -.04]], .02, BK, 6);
    [-1, 1].forEach(s => { const g = cyl(.034, .034, .16, BK, S, s * .46, .7, -.03, 8); g.rotation.z = Math.PI / 2; tubeP(S, [s * .36, .67, -.1], [s * .36, .67, .08], .011, CH, 4); sph(.026, CH, S, s * .36, .67, .09, 6, 5); });
    const hr = cyl(.14, .14, .12, CH, S, 0, .12, .26, 18); hr.rotation.x = Math.PI / 2; const hl = cyl(.105, .105, .03, '#fff4d0', S, 0, .12, .335, 16); hl.rotation.x = Math.PI / 2; hl.material = new T.MeshToonMaterial({ color: '#fff4d0', gradientMap: grad, emissive: '#ffe9a0' });
    box(.08, .1, .1, BK, S, 0, .03, .09); [-1, 1].forEach(s => tubeP(S, [s * .1, .06, -.02], [s * .12, .12, .2], .018, BK, 5)); }

  /* =================== Ninja: deportiva verde (carenado completo) =================== */
  function hull(pts, col, par, mat) {
    const n = pts.length, P = pts.map(p => V3(p[0], p[1], p[2])), pos = [], eps = 1e-5;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = P[i], b = P[j], c = P[k], nrm = b.clone().sub(a).cross(c.clone().sub(a)); if (nrm.lengthSq() < 1e-10) continue; nrm.normalize();
      let pl = 0, mi = 0; for (let m = 0; m < n; m++) { if (m === i || m === j || m === k) continue; const d = nrm.dot(P[m].clone().sub(a)); if (d > eps) pl++; else if (d < -eps) mi++; }
      if (pl && mi) continue; /* hay puntos a ambos lados: no es una cara */
      const o = pl ? [a, c, b] : [a, b, c]; /* orientada hacia afuera */
      o.forEach(v => pos.push(v.x, v.y, v.z));
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, mat || M(col)); m.castShadow = true; par.add(m); return m;
  }
  const mir = (pts, s) => pts.map(p => [p[0] * s, p[1], p[2]]);
  { const B = NB.ninja.L, S = NB.ninja.S, GR = '#6fe21f', GD = '#4fbf17', DK = '#2b2d35', DG = '#3b3e49', SI = '#aab0bc', WH = '#f4f6fb', BLU = '#24459a';
    /* motor y vientre oscuro */
    hull([[.17, .62, .3], [-.17, .62, .3], [.17, .62, -.42], [-.17, .62, -.42], [.15, .24, .3], [-.15, .24, .3], [.15, .24, -.4], [-.15, .24, -.4]], DK, B);
    [-1, 1].forEach(s => { const cv = cyl(.11, .11, .06, DG, B, s * .2, .42, -.1, 8); cv.rotation.z = Math.PI / 2; const sp = cyl(.08, .08, .05, SI, B, s * .2, .36, -.34, 8); sp.rotation.z = Math.PI / 2; });
    cyl(.06, .06, .06, DG, B, .21, .55, .12, 6).rotation.z = Math.PI / 2;
    /* carenados laterales verdes + franja blanca y triángulo azul */
    [-1, 1].forEach(s => {
      hull([[s * .27, .94, .4], [s * .3, .8, .02], [s * .27, .46, .5], [s * .25, .4, .0], [s * .12, 1.0, .46], [s * .12, .88, -.04], [s * .12, .5, .52], [s * .12, .42, -.02]], GR, B);
      hull([[s * .26, .45, .5], [s * .24, .38, .04], [s * .13, .4, .5], [s * .13, .34, .0], [s * .2, .52, .44]], DG, B); /* quilla oscura */
      const w = plane(.4, .17, signTex(256, 109, WH, '#0e1a33', 'Ninja'), B, s * .312, .78, .22, 0, s * Math.PI / 2);
      const bl = hull([[s * .306, .6, .3], [s * .306, .6, .12], [s * .306, .5, .24]], BLU, B);
      /* cola verde con franja blanca/azul */
      hull([[s * .19, .88, -.5], [s * .2, .84, -1.1], [s * .17, 1.02, -1.04], [s * .08, 1.0, -.52], [s * .08, .86, -1.12], [s * .19, .8, -.56]], GR, B);
      rotB(.01, .06, .3, WH, B, s * .205, .93, -.94, -.1); rotB(.01, .05, .22, BLU, B, s * .205, .88, -.99, -.1);
    });
    /* tanque verde con tapa octagonal */
    hull([[.14, 1.16, .3], [-.14, 1.16, .3], [.12, 1.14, -.24], [-.12, 1.14, -.24], [.23, 1.0, .34], [-.23, 1.0, .34], [.21, .98, -.28], [-.21, .98, -.28], [.16, .86, .3], [-.16, .86, .3], [.14, .84, -.3], [-.14, .84, -.3]], GR, B);
    cyl(.055, .055, .035, DK, B, 0, 1.18, .18, 8);
    /* asiento del piloto y del pasajero, ambos negros */
    hull([[.17, .86, .0], [-.17, .86, .0], [.17, .88, -.6], [-.17, .88, -.6], [.13, .97, -.05], [-.13, .97, -.05], [.14, .96, -.55], [-.14, .96, -.55]], DK, B);
    hull([[.13, .9, -.62], [-.13, .9, -.62], [.14, .94, -1.1], [-.14, .94, -1.1], [.1, 1.04, -.72], [-.1, 1.04, -.72], [.1, 1.05, -1.06], [-.1, 1.05, -1.06]], DK, B);
    /* luz trasera sobre soporte negro */
    box(.1, .06, .16, DK, B, 0, .86, -1.2); rotB(.14, .07, .04, '#e5202e', B, 0, .86, -1.3, 0, 0, 0);
    /* brazo oscilante plateado en cuña, amortiguador y escape */
    [-1, 1].forEach(s => { hull([[s * .14, .5, .02], [s * .1, .5, .02], [s * .14, .3, -.7], [s * .1, .3, -.7], [s * .14, .4, .0], [s * .1, .4, .0], [s * .14, .44, -.72], [s * .1, .44, -.72]], SI, B); box(.07, .035, .2, DK, B, s * .26, .38, -.08); box(.07, .035, .17, DK, B, s * .24, .54, -.64); });
    tubeP(B, [0, .8, -.5], [0, .5, -.34], .03, '#e8c53a'); tubeP(B, [-.17, .52, .0], [-.17, .42, -.72], .01, DK, 4);
    cyl(.075, .095, .5, SI, B, -.2, .34, -.82, 8).rotation.x = Math.PI / 2; cyl(.07, .07, .03, DK, B, -.2, .34, -1.1, 8).rotation.x = Math.PI / 2;
    STANDS.push(kstand(B, DK));
    /* ---- parte delantera (gira con el manubrio) ---- */
    [-1, 1].forEach(s => { tubeP(S, [s * .11, .0, -.04], [s * .11, -.57, .06], .036, DK); tubeP(S, [s * .11, -.3, -.01], [s * .11, -.57, .06], .05, SI); });
    box(.3, .05, .1, DK, S, 0, .03, -.04);
    /* guardabarros delantero verde, tipo ala */
    hull([[.14, -.1, -.2], [-.14, -.1, -.2], [.14, -.1, .3], [-.14, -.1, .3], [.12, -.24, -.24], [-.12, -.24, -.24], [.12, -.26, .4], [-.12, -.26, .4]], GR, S);
    /* nariz: cono verde superior + cara oscura inferior con faro en cuña */
    hull([[.22, .3, -.14], [-.22, .3, -.14], [.15, .22, .28], [-.15, .22, .28], [0, .14, .46], [.24, .04, -.1], [-.24, .04, -.1], [.14, .04, .34], [-.14, .04, .34], [0, .02, .44]], GR, S);
    hull([[.2, .06, -.08], [-.2, .06, -.08], [.12, .07, .36], [-.12, .07, .36], [0, .06, .43], [.17, -.08, -.04], [-.17, -.08, -.04], [.1, -.09, .3], [-.1, -.09, .3], [0, -.09, .36]], DK, S);
    const lens = new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, emissive: '#d8e6ff', emissiveIntensity: .8 });
    [-1, 1].forEach(s => { hull([[s * .02, .16, .41], [s * .17, .15, .3], [s * .14, .09, .31], [s * .03, .08, .42], [s * .02, .15, .44], [s * .15, .14, .32]], '#fff', S, lens); });
    /* parabrisas azulado */
    hull([[.2, .3, .12], [-.2, .3, .12], [.19, .31, .1], [-.19, .31, .1], [.13, .56, -.1], [-.13, .56, -.1], [.12, .57, -.09], [-.12, .57, -.09]], '#9db7e6', S, new T.MeshToonMaterial({ color: '#9fb9e8', gradientMap: grad, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false }));
    /* semimanubrios con puños y retrovisores negros */
    [-1, 1].forEach(s => { tubeP(S, [s * .1, .06, -.04], [s * .3, .1, -.06], .02, DK, 6); const g = cyl(.034, .034, .15, DK, S, s * .38, .1, -.07, 8); g.rotation.z = Math.PI / 2; box(.06, .05, .08, DK, S, s * .24, .12, -.06);
      tubeP(S, [s * .2, .3, -.04], [s * .32, .5, -.1], .014, DK, 5); rotB(.15, .1, .03, DK, S, s * .38, .55, -.12, -.15, s * -.3, s * .3); });
    box(.12, .06, .1, DG, S, 0, .34, -.05); }

  /* ---------- aplicar el aspecto ---------- */
  var HANDP = { fz: [.38, .12, -.06], ninja: [.36, .08, -.08], bobber: [.4, .7, -.04] };
  function applySkin(id) {
    if (!SKS[id]) id = 'fz'; BSKIN = id; PROG.disc.skin = id; saveProg();
    if (typeof NB === 'undefined' || !NB.ninja || !discs.ninja || !discs.ninja.length) return; /* aún no se construyó la moto nueva: se aplica al final de la carga */
    Object.keys(NB).forEach(k => { NB[k].L.visible = NB[k].S.visible = id === k; });
    ['bobber', 'ninja'].forEach(k => { gL[k].visible = gS[k].visible = false; });
    bike.g.traverse(m => { if (m.userData && m.userData.bobRing) m.visible = false; });
    Object.keys(discs).forEach(k => discs[k].forEach(g => { g.visible = k === id; }));
    bike.rw.scale.x = id === 'bobber' ? 1.9 : 1; bike.fw.scale.x = id === 'bobber' ? 1.35 : 1;
  }
  try { applySkin(BSKIN || 'fz'); } catch (e) { console.error('skin', e); }
  /* la pata solo está puesta cuando la moto está estacionada */
  { const _ue = updateExtras; updateExtras = function (dt, t) { const on = !player.riding; STANDS.forEach(g => { g.visible = on; }); return _ue.apply(this, arguments); }; }
  try { if (!PROG.unl.bike) setBikeGhost(true); } catch (e) {}
