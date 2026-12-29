  /* ================= Valle BNIS → Ciudad estilo Carmageddon (Ronda P) ================= */
  const CITY = {};
  W2.city = CITY;
  {
    const H = 220, SC = [-210, -150, -90, -30, 30, 90, 150, 210], CRN_ = mkRng(20261211), cr = () => CRN_();
    const rint = (a, b) => a + Math.floor(cr() * (b - a + 1)), pickA = a => a[Math.floor(cr() * a.length)];
    const AB_Y = -42;
    /* --- se oculta el valle viejo (mismo mundo, mismos portales y hojas) --- */
    { const keep = new Set([W2.cm, portalB.g]); PORTALS.forEach(p => { if (p.w === W2) keep.add(p.g); });
      w2g.children.slice().forEach(o => { if (!keep.has(o)) o.visible = false; });
      W2.circles.length = 0; W2.plats.length = 0; W2.perch.length = 0;
      [fau.dr, fau.bf, fau.ow, fau.bd, fau.ff].forEach(arr => { if (!arr) return; for (let i = arr.length - 1; i >= 0; i--) { const f = arr[i]; if (f && (f.w === W2 || (f.o && f.o.w === W2))) { if (f.g) f.g.visible = false; arr.splice(i, 1); } } }); }
    const cg = new T.Group(); w2g.add(cg); CITY.g = cg;
    /* --- colectores de geometría --- */
    const mkG = () => ({ p: [], n: [], c: [], u: [] }), col3 = new T.Color();
    const pushV = (G, p, n, c, u) => { G.p.push(p[0], p[1], p[2]); G.n.push(n[0], n[1], n[2]); G.c.push(c.r, c.g, c.b); G.u.push(u[0], u[1]); };
    const quad = (G, a, b, c, d, col, ua, ub, uc, ud) => {
      col3.set(col); const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
      const z = [0, 0]; ua = ua || z; ub = ub || z; uc = uc || z; ud = ud || z;
      pushV(G, a, n, col3, ua); pushV(G, b, n, col3, ub); pushV(G, c, n, col3, uc); pushV(G, a, n, col3, ua); pushV(G, c, n, col3, uc); pushV(G, d, n, col3, ud);
    };
    const PLAIN = [.05, .92];
    const triO = (G, a, b, c, col, nx, ny, nz) => { const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (n[0] * nx + n[1] * ny + n[2] * nz < 0) { const t = b; b = c; c = t; } col3.set(col); const e3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e4 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let m = [e3[1] * e4[2] - e3[2] * e4[1], e3[2] * e4[0] - e3[0] * e4[2], e3[0] * e4[1] - e3[1] * e4[0]]; const l = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / l, m[1] / l, m[2] / l]; pushV(G, a, m, col3, PLAIN); pushV(G, b, m, col3, PLAIN); pushV(G, c, m, col3, PLAIN); };
    const gTop = (G, x0, x1, z0, z1, y, col) => quad(G, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, PLAIN, PLAIN, PLAIN, PLAIN);
    const gBot = (G, x0, x1, z0, z1, y, col) => quad(G, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], col, PLAIN, PLAIN, PLAIN, PLAIN);
    const gWall = (G, xa, za, xb, zb, y0, y1, col, uo, win) => {
      const len = Math.hypot(xb - xa, zb - za), u0 = (uo || 0), u1 = u0 + len / 32, v0 = y0 / 8, v1 = y1 / 8;
      win === false ? quad(G, [xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za], col, PLAIN, PLAIN, PLAIN, PLAIN) : quad(G, [xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za], col, [u0, v0], [u1, v0], [u1, v1], [u0, v1]);
    };
    const gBox = (G, x0, x1, y0, y1, z0, z1, col, uo, roofCol, win) => {
      gWall(G, x1, z1, x1, z0, y0, y1, col, uo, win); gWall(G, x0, z0, x0, z1, y0, y1, col, uo, win); gWall(G, x0, z1, x1, z1, y0, y1, col, uo, win); gWall(G, x1, z0, x0, z0, y0, y1, col, uo, win);
      gTop(G, x0, x1, z0, z1, y1, roofCol || col); gBot(G, x0, x1, z0, z1, y0, col);
    };
    const toGeo = G => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(G.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(G.u, 2)); return g; };
    const GR = mkG(), BL = mkG(), GL = mkG();
    /* --- texturas de ventanas --- */
    const winTex = ctex(512, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const ox = c * 128, oy = r * 128; x.fillStyle = '#dfe3ea'; x.fillRect(ox + 18, oy + 22, 92, 78); const gr = x.createLinearGradient(ox, oy + 28, ox + 100, oy + 92); gr.addColorStop(0, '#5a7fb0'); gr.addColorStop(.5, '#22345a'); gr.addColorStop(1, '#3b5a8c'); x.fillStyle = gr; x.fillRect(ox + 24, oy + 28, 80, 66); x.fillStyle = '#c6ccd8'; x.fillRect(ox + 62, oy + 28, 4, 66); x.fillRect(ox + 24, oy + 59, 80, 3); }
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, 26, 24); });
    const litTex = ctex(512, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const rr3 = mkRng(77);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { if (rr3() > .55) continue; const ox = c * 128, oy = r * 128; x.fillStyle = rr3() > .5 ? '#ffd98a' : '#bfe3ff'; x.fillRect(ox + 24, oy + 28, 80, 66); } });
    [winTex, litTex].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
    const blMat = new T.MeshToonMaterial({ map: winTex, vertexColors: true, gradientMap: grad, emissive: '#ffffff', emissiveMap: litTex, emissiveIntensity: 0 });
    CITY.blMat = blMat;
    /* --- tablero de la ciudad: calles, lotes, abismos y rampas --- */
    const CH = [], RMP = [], WALLS = [], BLD = [], PADS = [], ROOFS = [], PARKS = [];
    CITY.CH = CH; CITY.BLD = BLD; CITY.PADS = PADS; CITY.ROOFS = ROOFS; CITY.RMP = RMP;
    const addChasm = (axis, a0, b0, hw) => {
      /* axis 'x': el abismo corre a lo largo de x; b0 = centro en z; ancho total 2*hw */
      const c = { axis, a0, b0, hw, lo: a0 + 14, hi: a0 + 25 };
      if (axis === 'x') { c.x0 = c.lo; c.x1 = c.hi; c.z0 = b0 - hw; c.z1 = b0 + hw; } else { c.z0 = c.lo; c.z1 = c.hi; c.x0 = b0 - hw; c.x1 = b0 + hw; }
      CH.push(c);
      /* rampa A: sube hacia el abismo; rampa B: espejo */
      [[a0 + 2, a0 + 14, 1], [a0 + 37, a0 + 25, -1]].forEach(rm => {
        const lo = Math.min(rm[0], rm[1]), hi = Math.max(rm[0], rm[1]), r = { axis, lo, hi, from: rm[0], to: rm[1], h: 5 };
        if (axis === 'x') { r.x0 = lo; r.x1 = hi; r.z0 = b0 - hw; r.z1 = b0 + hw; } else { r.z0 = lo; r.z1 = hi; r.x0 = b0 - hw; r.x1 = b0 + hw; }
        RMP.push(r);
      });
      return c;
    };
    const gnd = (x, z) => {
      if (x < -H || x > H || z < -H || z > H) return NEG;
      for (let i = 0; i < CH.length; i++) { const c = CH[i]; if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) return NEG; }
      let h = 0;
      for (let i = 0; i < RMP.length; i++) { const r = RMP[i]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) { const p = r.axis === 'x' ? x : z, u = (p - r.from) / (r.to - r.from); if (u >= 0 && u <= 1) h = Math.max(h, u * r.h); } }
      return h;
    };
    W2.ground = gnd; CITY.gnd = gnd;
    /* abismos: 6 en calles + 3 en lotes de trucos */
    const stSeg = (axis, line, k) => { /* tramo k (0..6) de la calle `line` (centro) */ const s0 = SC[k] + 10; return { a0: s0, b0: line }; };
    [['x', -90, 4], ['x', 90, 1], ['z', -150, 3], ['z', 150, 4], ['z', -90, 0], ['x', 150, 3]].forEach(q => { const s = stSeg(q[0], q[1], q[2]); addChasm(q[0], s.a0, s.b0, 10); });
    const STUNT = [[120, -120, 'x'], [-60, 0, 'z'], [-120, 120, 'x']];
    STUNT.forEach(s => { const cx = s[0], cz = s[1]; s[2] === 'x' ? addChasm('x', cx - 20, cz, 8) : addChasm('z', cz - 20, cx, 8); });
    const isStuntLot = (cx, cz) => STUNT.some(s => s[0] === cx && s[1] === cz);
    /* --- suelo: calles, cruces, veredas --- */
    const ASPH = '#3a3f4e', ASPH2 = '#444a5a', SIDE = '#c9c2b4', SIDE2 = '#b9b2a4', LOTC = '#d6d0c2';
    const chasmIn = (x0, x1, z0, z1) => CH.filter(c => c.x1 > x0 && c.x0 < x1 && c.z1 > z0 && c.z0 < z1);
    const groundRect = (x0, x1, z0, z1, col, y) => { /* recorta los abismos */
      let parts = [[x0, x1, z0, z1]]; chasmIn(x0, x1, z0, z1).forEach(c => { const np = []; parts.forEach(p => { if (c.x1 <= p[0] || c.x0 >= p[1] || c.z1 <= p[2] || c.z0 >= p[3]) { np.push(p); return; }
        if (c.x0 > p[0]) np.push([p[0], c.x0, p[2], p[3]]); if (c.x1 < p[1]) np.push([c.x1, p[1], p[2], p[3]]);
        const xa = Math.max(p[0], c.x0), xb = Math.min(p[1], c.x1); if (c.z0 > p[2]) np.push([xa, xb, p[2], c.z0]); if (c.z1 < p[3]) np.push([xa, xb, c.z1, p[3]]); }); parts = np; });
      parts.forEach(p => { if (p[1] - p[0] > .01 && p[3] - p[2] > .01) gTop(GR, p[0], p[1], p[2], p[3], y || 0, col); });
    };
    /* asfalto: todo el cuadrado, lotes encima (a +.02) */
    groundRect(-H, H, -H, H, ASPH, 0);
    SC.forEach((sx, i) => SC.forEach((sz, j) => { /* cruces más claros */ groundRect(sx - 10, sx + 10, sz - 10, sz + 10, ASPH2, .015); }));
    /* líneas de calle discontinuas */
    SC.forEach(s => { for (let a = -H + 4; a < H - 6; a += 8) { SC.forEach(o => { if (Math.abs(a - o) < 12) return; [[a, s, 'x'], [s, a, 'z']].forEach(q => { const x = q[0], z = q[1]; const x0 = q[2] === 'x' ? x : x - .18, x1 = q[2] === 'x' ? x + 4 : x + .18, z0 = q[2] === 'x' ? z - .18 : z, z1 = q[2] === 'x' ? z + .18 : z + 4; if (gnd(x0, z0) > NEG / 2 && gnd(x1, z1) > NEG / 2 && gnd((x0 + x1) / 2, (z0 + z1) / 2) < .01) gTop(GR, x0, x1, z0, z1, .03, '#f1d36a'); }); }); } });
    /* lotes */
    const BC = [-180, -120, -60, 0, 60, 120, 180];
    BC.forEach((cx, bi) => BC.forEach((cz, bj) => { const stunt = isStuntLot(cx, cz);
      if (stunt) { /* lote de trucos: el abismo lo corta por dentro */ groundRect(cx - 20, cx + 20, cz - 20, cz + 20, '#3a3f4e', .01); groundRect(cx - 20, cx + 20, cz - 20, cz + 20, SIDE2, .02); }
      else { gTop(GR, cx - 20, cx + 20, cz - 20, cz + 20, .02, SIDE); gTop(GR, cx - 17, cx + 17, cz - 17, cz + 17, .03, LOTC); } }));
    /* --- calles con identidad: bordillo de color por calle y carteles con su nombre --- */
    const STC = ['#ff5a5a', '#ff9a3d', '#ffd23f', '#4cd07a', '#2fd0c8', '#4c9aff', '#8b7bff', '#ff7ac8'];
    const STX = ['Av. Roja', 'Av. Naranja', 'Av. Amarilla', 'Av. Verde', 'Av. Turquesa', 'Av. Azul', 'Av. Violeta', 'Av. Rosa'];
    const STZ = ['Pje. Roble', 'Pje. Alerce', 'Pje. Copihue', 'Pje. Canelo', 'Pje. Pehuén', 'Pje. Quila', 'Pje. Coigüe', 'Pje. Araucaria'];
    CITY.STX = STX; CITY.STZ = STZ; CITY.STC = STC;
    { const clean = (x0, x1, z0, z1) => !CH.some(c => c.x1 > x0 - .5 && c.x0 < x1 + .5 && c.z1 > z0 - .5 && c.z0 < z1 + .5) && !RMP.some(r => r.x1 > x0 - .5 && r.x0 < x1 + .5 && r.z1 > z0 - .5 && r.z0 < z1 + .5);
      const edges = [-H].concat(...SC.map(v => [v - 10, v + 10])).concat([H]); /* tramos libres entre cruces */
      const segs = []; for (let i = 0; i < edges.length; i += 2) segs.push([edges[i], edges[i + 1]]);
      SC.forEach((line, j) => segs.forEach(sg => { for (let a = sg[0]; a < sg[1] - .01; a += 8) { const b = Math.min(a + 8, sg[1]);
        [-1, 1].forEach(sd => { const lo = line + sd * 9.3 - .3, hi = line + sd * 9.3 + .3;
          if (clean(a, b, lo, hi)) gTop(GR, a, b, lo, hi, .035, STC[j]);
          if (clean(lo, hi, a, b)) gTop(GR, lo, hi, a, b, .035, STC[7 - j]); }); } }));
      /* cebras en algunos cruces (sobre la calle que corre en z, al sur de cada cruce) */
      SC.forEach((sx, i) => SC.forEach((sz, j) => { if ((i * 3 + j) % 3) return; if (!clean(sx - 9, sx + 9, sz + 10.5, sz + 13.2)) return; for (let k = -4; k <= 4; k++) gTop(GR, sx + k * 2 - .45, sx + k * 2 + .45, sz + 10.6, sz + 13.1, .04, '#f4f1e8'); }));
    }
    { const SA = ctex(1024, 1024, (x, w, h) => { x.fillStyle = '#14213d'; x.fillRect(0, 0, w, h);
        for (let r = 0; r < 16; r++) { const col = r < 8 ? STC[r] : STC[7 - (r - 8)], nm = r < 8 ? STX[r] : STZ[r - 8], ox = 0, oy = r * 64; x.fillStyle = col; x.fillRect(ox + 6, oy + 6, 1012, 52); x.fillStyle = '#14213d'; x.font = '700 40px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nm, 512, oy + 33); } });
      const SG = mkG(), uvr = r => [1 - (r + 1) / 16 + .004, 1 - r / 16 - .004], BW = 5.4, BY0 = 5.0, BY1 = 6.1;
      const blade = (x0, x1, z0, z1, r, axis) => { const [v0, v1] = uvr(r);
        if (axis === 'x') { /* tablilla que se extiende en x, mira ±z */ const z = z0;
          quad(SG, [x0, BY0, z], [x1, BY0, z], [x1, BY1, z], [x0, BY1, z], '#ffffff', [0, v0], [1, v0], [1, v1], [0, v1]);
          quad(SG, [x1, BY0, z], [x0, BY0, z], [x0, BY1, z], [x1, BY1, z], '#ffffff', [0, v0], [1, v0], [1, v1], [0, v1]); }
        else { const xx = x0;
          quad(SG, [xx, BY0, z1], [xx, BY0, z0], [xx, BY1, z0], [xx, BY1, z1], '#ffffff', [0, v0], [1, v0], [1, v1], [0, v1]);
          quad(SG, [xx, BY0, z0], [xx, BY0, z1], [xx, BY1, z1], [xx, BY1, z0], '#ffffff', [0, v0], [1, v0], [1, v1], [0, v1]); } };
      SC.forEach((sx, i) => SC.forEach((sz, j) => { const px = sx + 11.2, pz = sz - 11.2;
        gBox(BL, px - .09, px + .09, 0, 6.3, pz - .09, pz + .09, '#4a5368', 0, '#4a5368', false); W2.circles.push({ x: px, z: pz, r: .28 });
        blade(px - BW, px, pz, pz, 8 + i, 'x'); /* calle que corre en z (x = SC[i]) */
        blade(px, px, pz, pz + BW, j, 'z'); })); /* calle que corre en x (z = SC[j]) */
      const sm2 = new T.Mesh(toGeo(SG), new T.MeshBasicMaterial({ map: SA })); cg.add(sm2); CITY.sigM = sm2; }
    /* --- plazas y parques --- */
    const MAP = ['MMTMPMM', 'MPMMMSM', 'TMMPMMT', 'MMSCMMM', 'PMMMTMP', 'MSMMMPM', 'MMTMMMM'];
    /* MAP[bj][bi]: fila = z, columna = x */
    /* --- edificios --- */
    const TINTS = ['#e8d9c6', '#c9d7e8', '#e8c9d4', '#d4e8c9', '#f2e2a8', '#b9c6dd', '#e0b9a8', '#cfcfdc', '#f0c9a0', '#a9c9c0'];
    const GLASS = ['#8fb4d9', '#6e8fb8', '#9ad0cf', '#7f9cc9', '#a0b7d6'];
    /* cuatro barrios con paleta propia: azul (NO), arena (NE), verde (SO), rosa (SE) */
    const DT = [['#c9d7e8', '#b9c6dd', '#cfcfdc', '#dfe8f2', '#a9bcd6'], ['#f2e2a8', '#f0c9a0', '#e8d9c6', '#e0b9a8', '#f6d9a0'], ['#d4e8c9', '#a9c9c0', '#c7e6b8', '#e8f0c9', '#b8dcc0'], ['#e8c9d4', '#e0b9d8', '#f0c9e0', '#d8b9e8', '#f4d0dc']];
    const GLD = [['#8fb4d9', '#7f9cc9'], ['#e0b27a', '#d9a066'], ['#7fc4a6', '#9ad0cf'], ['#c79ad9', '#b58ad0']];
    const dist = (cx, cz) => (cx < 0 ? 0 : 1) + (cz < 0 ? 0 : 2), tintFor = (cx, cz) => pickA(DT[dist(cx, cz)]);
    const addBld = (o) => { /* o: {x0,x1,z0,z1,h,y0,tint,enter,door,tower} */
      const y0 = o.y0 || 0, h = o.h, uo = cr() * 3, tint = o.tint || pickA(TINTS), roof = o.roof || '#8a8f9c';
      const rec = { x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, h, y0, enter: !!o.enter };
      rec.cx = (o.x0 + o.x1) / 2; rec.cz = (o.z0 + o.z1) / 2; rec.id = BLD.length; BLD.push(rec);
      if (!o.enter) {
        gBox(BL, o.x0, o.x1, y0, h, o.z0, o.z1, tint, uo, roof);
        WALLS.push({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, top: h });
      } else {
        const t = .8, d = o.door || '+z', dw = 5.2, dh = 4.6, hh = h - .6;
        const sl = (a0, a1, b0, b1, ylo, yhi) => gBox(BL, a0, a1, ylo, yhi, b0, b1, tint, uo, roof);
        const ws = (a0, a1, b0, b1) => WALLS.push({ x0: a0, x1: a1, z0: b0, z1: b1, top: h });
        const sides = { '+z': [o.x0, o.x1, o.z1 - t, o.z1], '-z': [o.x0, o.x1, o.z0, o.z0 + t], '+x': [o.x1 - t, o.x1, o.z0, o.z1], '-x': [o.x0, o.x0 + t, o.z0, o.z1] };
        Object.keys(sides).forEach(k => { const s = sides[k];
          if (k !== d) { sl(s[0], s[1], s[2], s[3], 0, hh); ws(s[0], s[1], s[2], s[3]); return; }
          if (k === '+z' || k === '-z') { const m = (s[0] + s[1]) / 2; sl(s[0], m - dw / 2, s[2], s[3], 0, hh); sl(m + dw / 2, s[1], s[2], s[3], 0, hh); sl(m - dw / 2, m + dw / 2, s[2], s[3], dh, hh); ws(s[0], m - dw / 2, s[2], s[3]); ws(m + dw / 2, s[1], s[2], s[3]); }
          else { const m = (s[2] + s[3]) / 2; sl(s[0], s[1], s[2], m - dw / 2, 0, hh); sl(s[0], s[1], m + dw / 2, s[3], 0, hh); sl(s[0], s[1], m - dw / 2, m + dw / 2, dh, hh); ws(s[0], s[1], s[2], m - dw / 2); ws(s[0], s[1], m + dw / 2, s[3]); } });
        gBox(BL, o.x0, o.x1, hh, h, o.z0, o.z1, tint, uo, roof);
        /* interior: piso, lámpara, mostrador */
        gTop(GR, o.x0 + t, o.x1 - t, o.z0 + t, o.z1 - t, .05, '#e9e1cf');
        const cxx = rec.cx, czz = rec.cz; gBox(GL, cxx - 2.5, cxx + 2.5, hh - .12, hh - .02, czz - .6, czz + .6, '#fff4cf', 0, '#fff4cf', false);
        const back = d === '+z' ? [0, -1] : d === '-z' ? [0, 1] : d === '+x' ? [-1, 0] : [1, 0], bx = cxx + back[0] * ((o.x1 - o.x0) / 2 - 2.6), bz = czz + back[1] * ((o.z1 - o.z0) / 2 - 2.6);
        const ax = Math.abs(back[0]) ? .8 : 3.2, az = Math.abs(back[1]) ? .8 : 3.2; gBox(BL, bx - ax, bx + ax, .05, 1.1, bz - az, bz + az, '#8a5a36', 0, '#c18a55', false); furn(bx - ax, bx + ax, 1.1, bz - az, bz + az);
        gBox(BL, cxx - 4.6, cxx - 3.6, .05, .7, czz - 1, czz + 1, '#3fb27f', 0, '#4fd596', false); furn(cxx - 4.6, cxx - 3.6, .7, czz - 1, czz + 1);
        rec.door = d; rec.inner = { x0: o.x0 + t, x1: o.x1 - t, z0: o.z0 + t, z1: o.z1 - t };
      }
      W2.plats.push({ top: h, hit: (x, z) => x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1, safe: true, r: 1, x: rec.cx, z: rec.cz });
      if (h >= 8) ROOFS.push({ x: rec.cx, z: rec.cz, top: h, bld: rec, w: o.x1 - o.x0, d: o.z1 - o.z0 });
      return rec;
    };
    const addPad = (x, z, y, vy, tx, tz) => { PADS.push({ x, z, y, vy, cd: 0, tx, tz }); };
    const furn = (x0, x1, y1, z0, z1) => { WALLS.push({ x0, x1, z0, z1, top: y1 }); W2.plats.push({ top: y1, hit: (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1, safe: false, r: 1, x: (x0 + x1) / 2, z: (z0 + z1) / 2 }); };
    const roofProps = (rec, h) => { /* aire acondicionado o tanque: sólidos, se pueden pisar */
      const w = rec.x1 - rec.x0, d = rec.z1 - rec.z0, r = cr(); rec.props = [];
      if (w < 6 || d < 6) return;
      const pb = (x0, x1, y0, y1, z0, z1, c, rc) => { gBox(BL, x0, x1, y0, y1, z0, z1, c, 0, rc, false); furn(x0, x1, y1, z0, z1); rec.props.push({ x0, x1, z0, z1 }); };
      if (r < .5) pb(rec.cx - 2, rec.cx, h, h + 1.6, rec.cz - 1.5, rec.cz + 1.5, '#9aa3b4', '#b7bfce');
      else if (r < .8) { pb(rec.cx + 1, rec.cx + 3, h, h + 1.2, rec.cz + 1, rec.cz + 3, '#8a5a36', '#b07b4a'); pb(rec.cx + .6, rec.cx + 3.4, h + 1.2, h + 3.4, rec.cz + .6, rec.cz + 3.4, '#a9743f', '#c58d57'); }
    };
    const SIGNS = []; CITY.SIGNS = SIGNS;
    MAP.forEach((row, bj) => row.split('').forEach((ty, bi) => {
      const cx = BC[bi], cz = BC[bj];
      if (ty === 'C') { return; }
      if (ty === 'P') { PARKS.push({ cx, cz }); return; }
      if (ty === 'S') { return; }
      if (ty === 'T') { /* rascacielos escalonado con lobby en el podio */
        const top = pickA([62, 72, 84, 100]), pw = 17, mw = 11.5, tw = 7, gl = pickA(GLD[dist(cx, cz)]), roofC = '#5d6477';
        const pod = addBld({ x0: cx - pw, x1: cx + pw, z0: cz - pw, z1: cz + pw, h: 12, tint: tintFor(cx, cz), enter: true, door: pickA(['+z', '-z', '+x', '-x']), roof: roofC });
        const t2 = addBld({ x0: cx - mw, x1: cx + mw, z0: cz - mw, z1: cz + mw, h: 36, y0: 12, tint: gl, roof: roofC });
        const t3 = addBld({ x0: cx - tw, x1: cx + tw, z0: cz - tw, z1: cz + tw, h: top, y0: 36, tint: gl, roof: roofC });
        /* los pisos intermedios son sólidos desde 0: colisión ya cubre desde el suelo */
        gBox(BL, cx - .35, cx + .35, top, top + 12, cz - .35, cz + .35, '#c9ced8', 0, '#c9ced8', false); WALLS.push({ x0: cx - .35, x1: cx + .35, z0: cz - .35, z1: cz + .35, top: top + 12 }); gBox(GL, cx - .5, cx + .5, top + 12, top + 13, cz - .5, cz + .5, '#ff4a4a', 0, '#ff4a4a', false); furn(cx - .6, cx + .6, top + 13, cz - .6, cz + .6); (CITY.EGGS = CITY.EGGS || []).push({ x: cx, z: cz, top, y: top + 13 }); if (!CITY.EGG || top > CITY.EGG.top) CITY.EGG = { x: cx, z: cz, top, y: top + 13 };
        CITY.TOWERS = CITY.TOWERS || []; CITY.TOWERS.push({ x: cx, z: cz, top });
        /* pads en cadena: calle -> podio -> nivel 2 -> azotea */
        const side = pod.door === '+z' ? '-z' : pod.door === '-z' ? '+z' : '+z'; const sx_ = side === '+z' ? 1 : -1;
        addPad(cx + 6, cz + sx_ * (pw + 3.2), 0, Math.sqrt(56 * 15.5), cx, cz);
        addPad(cx - 6, cz + sx_ * (mw + 3), 12, Math.sqrt(56 * 27.5), cx, cz);
        addPad(cx + 3, cz + sx_ * (tw + 2.6), 36, Math.sqrt(56 * ((top - 36) + 3.5)), cx, cz);
        ROOFS.forEach(r => { if (r.bld === t3) r.tower = true; });
        { const tw0 = CITY.TOWERS[CITY.TOWERS.length - 1]; tw0.pad0 = [cx + 6, cz + sx_ * (pw + 3.2)]; tw0.sz = sx_; }
        return;
      }
      /* manzana mixta: 4 lotes de ~14 */
      for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 2; ix++) {
        const w = pickA([12, 12, 14]), d = pickA([12, 14, 14]), ox = (ix ? 1 : -1) * 10.4, oz = (iy ? 1 : -1) * 10.4, enter = cr() < .42, h = enter ? 9 : rint(11, 34);
        const x0 = cx + ox - w / 2, x1 = cx + ox + w / 2, z0 = cz + oz - d / 2, z1 = cz + oz + d / 2;
                const doorSide = cr() < .5 ? (iy ? '+z' : '-z') : (ix ? '+x' : '-x');
        const rec = addBld({ x0, x1, z0, z1, h, enter, door: doorSide, tint: tintFor(cx, cz), roof: pickA(['#8a8f9c', '#7c8392', '#9a8f84']) });
        if (!enter) roofProps(rec, h);
        /* pad hacia la azotea (en la vereda exterior) */
        if (cr() < .8) { const px = ix ? x1 + 3.2 : x0 - 3.2, pz = rec.cz; addPad(px, pz, 0, Math.sqrt(56 * (h + 2.8)), rec.cx, rec.cz); }
      }
    }));
    CITY.PARKS = PARKS;
    /* --- bordes de la ciudad --- */
    [[-H - 1, H + 1, -H - 1, -H + .4], [-H - 1, H + 1, H - .4, H + 1], [-H - 1, -H + .4, -H - 1, H + 1], [H - .4, H + 1, -H - 1, H + 1]].forEach(q => { gBox(BL, q[0], q[1], 0, 2.2, q[2], q[3], '#b8b2a6', 0, '#cfc9bd', false); });
    /* --- abismos: paredes y fondo --- */
    CH.forEach(c => { const col = '#1c1830', col2 = '#2a2244';
      gWall(GR, c.x0, c.z1, c.x1, c.z1, AB_Y, 0, col, 0, false); gWall(GR, c.x1, c.z0, c.x0, c.z0, AB_Y, 0, col, 0, false);
      gWall(GR, c.x1, c.z1, c.x1, c.z0, AB_Y, 0, col2, 0, false); gWall(GR, c.x0, c.z0, c.x0, c.z1, AB_Y, 0, col2, 0, false);
      /* las paredes miran hacia adentro del abismo: se dibujan por ambos lados */
      gWall(GR, c.x1, c.z1, c.x0, c.z1, AB_Y, 0, col, 0, false); gWall(GR, c.x0, c.z0, c.x1, c.z0, AB_Y, 0, col, 0, false);
      gWall(GR, c.x1, c.z0, c.x1, c.z1, AB_Y, 0, col2, 0, false); gWall(GR, c.x0, c.z1, c.x0, c.z0, AB_Y, 0, col2, 0, false);
      gTop(GL, c.x0, c.x1, c.z0, c.z1, AB_Y + .1, '#5a1fb0');
      /* cantos de las rampas: cara vertical hasta el fondo + franjas de advertencia */
      RMP.forEach(r => { if (r.axis !== c.axis) return; const edge = r.from > r.to ? r.lo : r.hi, hit = r.axis === 'x' ? (Math.abs(edge - c.x0) < .1 || Math.abs(edge - c.x1) < .1) && r.z0 === c.z0 : (Math.abs(edge - c.z0) < .1 || Math.abs(edge - c.z1) < .1) && r.x0 === c.x0; if (!hit) return;
        if (r.axis === 'x') { const xe = edge; const f = (xe === c.x0) ? 1 : -1; /* cara que mira al abismo */ f > 0 ? gWall(GR, xe, r.z1, xe, r.z0, AB_Y, r.h, '#2a2244', 0, false) : gWall(GR, xe, r.z0, xe, r.z1, AB_Y, r.h, '#2a2244', 0, false); }
        else { const ze = edge; const f = (ze === c.z0) ? 1 : -1; f > 0 ? gWall(GR, r.x0, ze, r.x1, ze, AB_Y, r.h, '#2a2244', 0, false) : gWall(GR, r.x1, ze, r.x0, ze, AB_Y, r.h, '#2a2244', 0, false); } }); });
    /* rampas (superficie inclinada + costados) */
    RMP.forEach(r => { const y0 = 0, y1 = r.h, rc = '#ff8a3d', rs = '#c96a2c';
      if (r.axis === 'x') { const xs = r.from, xe = r.to;
        triO(GR, [xs, y0, r.z1], [xe, y1, r.z1], [xe, y1, r.z0], rc, 0, 1, 0); triO(GR, [xs, y0, r.z1], [xe, y1, r.z0], [xs, y0, r.z0], rc, 0, 1, 0);
        [[r.z0, -1], [r.z1, 1]].forEach(q => triO(GR, [xs, y0, q[0]], [xe, y0, q[0]], [xe, y1, q[0]], rs, 0, 0, q[1]));
      } else { const zs = r.from, ze = r.to;
        triO(GR, [r.x0, y0, zs], [r.x1, y0, zs], [r.x1, y1, ze], rc, 0, 1, 0); triO(GR, [r.x0, y0, zs], [r.x1, y1, ze], [r.x0, y1, ze], rc, 0, 1, 0);
        [[r.x0, -1], [r.x1, 1]].forEach(q => triO(GR, [q[0], y0, zs], [q[0], y0, ze], [q[0], y1, ze], rs, q[1], 0, 0)); }
      /* franjas blancas en la rampa */
      const nSt = 5; for (let k = 1; k <= nSt; k++) { const u = k / (nSt + 1), yy = y0 + (y1 - y0) * u + .03; if (r.axis === 'x') { const xx = r.from + (r.to - r.from) * u; gTop(GR, xx - .3, xx + .3, r.z0 + .5, r.z1 - .5, yy, '#ffffff'); } else { const zz = r.from + (r.to - r.from) * u; gTop(GR, r.x0 + .5, r.x1 - .5, zz - .3, zz + .3, yy, '#ffffff'); } } });
    /* --- mallas finales --- */
    const gm = new T.Mesh(toGeo(GR), vcMat); gm.receiveShadow = true; cg.add(gm); CITY.gm = gm;
    const bm = new T.Mesh(toGeo(BL), blMat); bm.castShadow = true; bm.receiveShadow = true; cg.add(bm); CITY.bm = bm;
    const lm = new T.Mesh(toGeo(GL), new T.MeshBasicMaterial({ vertexColors: true })); cg.add(lm);
    /* fondo del vacío */
    { const m = new T.Mesh(new T.PlaneGeometry(1800, 1800), new T.MeshBasicMaterial({ color: '#0c0820' })); m.rotation.x = -Math.PI / 2; m.position.y = AB_Y - 2; cg.add(m); }
    CITY.WALLS = WALLS; CITY.H = H; CITY.SC = SC; CITY.BC = BC; CITY.MAP = MAP; CITY.AB_Y = AB_Y; CITY.rint = rint; CITY.cr = cr; CITY.pickA = pickA; CITY.TINTS = TINTS;
  }
  /* ---- ciudad: ambientación, colisiones, portales, hojas, pads ---- */
  {
    const H = CITY.H, SC = CITY.SC, BC = CITY.BC, cg = CITY.g, gnd = CITY.gnd, WALLS = CITY.WALLS, PADS = CITY.PADS, CH = CITY.CH, ROOFS = CITY.ROOFS, cr = CITY.cr, rint = CITY.rint, pickA = CITY.pickA;
    W2.fog = [210, 760]; W2.bound = 340; W2.fallY = -40; W2.spawn = [0, 0, 2]; W2.yaw = Math.PI; W2.spots = []; W2.tick = []; W2.arrive = W2.arrive || {};
    W2.clampFn = pl => {
      const L = H - .7; pl.x = clamp(pl.x, -L, L); pl.z = clamp(pl.z, -L, L);
      const pr = pl.riding ? .75 : .42, y = pl.y;
      for (let i = 0; i < WALLS.length; i++) {
        const w = WALLS[i]; if (y >= w.top - .35) continue;
        if (pl.x < w.x0 - pr || pl.x > w.x1 + pr || pl.z < w.z0 - pr || pl.z > w.z1 + pr) continue;
        const cx = clamp(pl.x, w.x0, w.x1), cz = clamp(pl.z, w.z0, w.z1), dx = pl.x - cx, dz = pl.z - cz, d2 = dx * dx + dz * dz;
        if (d2 > 1e-8) { if (d2 < pr * pr) { const d = Math.sqrt(d2); pl.x = cx + dx / d * pr; pl.z = cz + dz / d * pr; if (pl.riding) bike.speed *= .85; } }
        else { const l = pl.x - w.x0, r = w.x1 - pl.x, t = pl.z - w.z0, b = w.z1 - pl.z, m = Math.min(l, r, t, b); if (m === l) pl.x = w.x0 - pr; else if (m === r) pl.x = w.x1 + pr; else if (m === t) pl.z = w.z0 - pr; else pl.z = w.z1 + pr; }
      }
    };
    /* la cámara no atraviesa los edificios */
    { let cf = 1; W2.camFix = (tx, ty, tz) => { const c = camera.position, dx = c.x - tx, dy = c.y - ty, dz = c.z - tz; let best = 1;
        for (let s = 1; s <= 18 && best === 1; s++) { const k = s / 18, x = tx + dx * k, y = ty + dy * k, z = tz + dz * k; if (y < 0) { best = Math.max(.1, (s - 1) / 18); break; }
          for (let i = 0; i < WALLS.length; i++) { const w = WALLS[i]; if (y < w.top && x > w.x0 - .5 && x < w.x1 + .5 && z > w.z0 - .5 && z < w.z1 + .5) { const px = player.x, pz = player.z; if (px > w.x0 - .3 && px < w.x1 + .3 && pz > w.z0 - .3 && pz < w.z1 + .3) continue; best = Math.max(.12, (s - 1.5) / 18); break; } } }
        cf = best < cf ? best : cf + (best - cf) * .06; c.set(tx + dx * cf, ty + dy * cf, tz + dz * cf); }; }
    /* portales detrás de donde apareces */
    portalB.x = 0; portalB.z = 16; portalB.y = 2.7; portalB.gy = 0; portalB.g.position.set(0, 2.7, 16); portalB.g.rotation.y = Math.PI;
    PORTALS.forEach(po => { if (po.w !== W2) return; const left = po.to === 'isla'; po.x = left ? -7.5 : 7.5; po.z = 16; po.y = 2.7; po.g.position.set(po.x, 2.7, 16); po.g.rotation.y = Math.PI; });
    W2.arrive.musica = { x: 7.5, z: 9, yaw: Math.PI };
    /* plaza central */
    { const g = new T.Group(); cg.add(g);
      cyl(5.2, 5.6, .7, '#c9c2b4', g, 0, .35, -6, 32); cyl(4.4, 4.4, .72, '#4cc9f0', g, 0, .36, -6, 32); cyl(.7, .9, 3, '#d8d2c4', g, 0, 1.5, -6, 16); sph(1.1, '#9ee7ff', g, 0, 3.3, -6, 14, 10);
      W2.circles.push({ x: 0, z: -6, r: 5.7 });
      const tm = new T.Group(); tm.position.set(11, 0, -8); tm.rotation.y = -.5; g.add(tm);
      box(5.4, 3.2, 1.6, '#1f2a6e', tm, 0, 1.6, 0); const scr = signTex(1024, 512, '#0d1b3f', '#ffd23f', 'CENTRAL', 'de misiones · pulsa E', '#2fd08a'); plane(5, 2.6, scr, tm, 0, 1.9, .82);
      box(5.8, .4, 2, '#35435f', tm, 0, 3.4, 0); W2.circles.push({ x: 11, z: -8, r: 2.6 });
      W2.spots.push({ id: '__city_ms', x: 11, z: -8, r: 6, label: 'Central de misiones', fn: () => CITY.openMissions && CITY.openMissions() });
      const big = signTex(1536, 384, '#1f2a6e', '#ffd23f', 'CIUDAD BNIS', 'poné la moto a fondo · cuidado con los abismos', '#ff8a3d'); [-1, 1].forEach(sd => { cyl(.25, .3, 8, '#35435f', g, sd * 9.5, 4, -16, 10); W2.circles.push({ x: sd * 9.5, z: -16, r: .4 }); }); box(21, 4, .5, '#1f2a6e', g, 0, 9.2, -16); plane(20, 3.6, big, g, 0, 9.2, -15.7); plane(20, 3.6, big, g, 0, 9.2, -16.3, 0, Math.PI); }
    /* parques con árboles */
    { const tc = []; CITY.PARKS.forEach(p => { const m = new T.Mesh(new T.PlaneGeometry(34, 34), M('#6fcf6a')); m.rotation.x = -Math.PI / 2; m.position.set(p.cx, .07, p.cz); m.receiveShadow = true; cg.add(m);
        for (let i = 0; i < 12; i++) { const x = p.cx + (cr() - .5) * 30, z = p.cz + (cr() - .5) * 30; tc.push([x, z, .8 + cr() * .8]); }
        const pd = new T.Group(); pd.position.set(p.cx, 0, p.cz); cg.add(pd); cyl(3.2, 3.4, .5, '#c9c2b4', pd, 0, .3, 0, 24); cyl(2.6, 2.6, .52, '#4cc9f0', pd, 0, .31, 0, 24); W2.circles.push({ x: p.cx, z: p.cz, r: 3.5 }); });
      [[-12, 12], [12, 12], [-14, -14], [14, -14]].forEach(q => tc.push([q[0], q[1], 1]));
      const n = tc.length, tI = new T.InstancedMesh(new T.CylinderGeometry(.22, .3, 1.8, 6), M('#8a5a36'), n), cI = new T.InstancedMesh(flat(new T.ConeGeometry(1.5, 3.4, 7)), new T.MeshToonMaterial({ gradientMap: grad }), n), d = new T.Object3D(), gc = ['#2fbf71', '#27a862', '#3fd07f', '#58c25a'];
      tc.forEach((q, i) => { d.position.set(q[0], .9 * q[2], q[1]); d.scale.setScalar(q[2]); d.updateMatrix(); tI.setMatrixAt(i, d.matrix); d.position.set(q[0], 3 * q[2], q[1]); d.updateMatrix(); cI.setMatrixAt(i, d.matrix); cI.setColorAt(i, new T.Color(pickA(gc))); W2.circles.push({ x: q[0], z: q[1], r: .5 * q[2] }); });
      [tI, cI].forEach(m => { m.castShadow = true; m.frustumCulled = false; cg.add(m); }); }
    /* faroles */
    { const pts = []; SC.forEach((sx, i) => SC.forEach((sz, j) => { if ((i + j) % 2) return; [[11.5, 11.5], [-11.5, -11.5]].forEach(o => pts.push([sx + o[0], sz + o[1]])); }));
      const pI = new T.InstancedMesh(new T.CylinderGeometry(.12, .16, 7, 6), M('#4a5368'), pts.length), hI = new T.InstancedMesh(new T.SphereGeometry(.55, 8, 6), new T.MeshBasicMaterial({ color: '#fff0b8' }), pts.length), d = new T.Object3D();
      pts.forEach((q, i) => { W2.circles.push({ x: q[0], z: q[1], r: .3 }); d.position.set(q[0], 3.5, q[1]); d.updateMatrix(); pI.setMatrixAt(i, d.matrix); d.position.set(q[0], 7.2, q[1]); d.updateMatrix(); hI.setMatrixAt(i, d.matrix); }); [pI, hI].forEach(m => { m.frustumCulled = false; cg.add(m); }); }
    /* carteles de habilidades (puntos de interés) */
    CITY.LM = [];
    SKILLS.forEach((s, k) => {
      const line = SC[1 + (k % 6)], side = k % 2 ? 1 : -1; let x = -170 + k * 36 + (k % 3) * 6; for (let t = 0; t < 12; t++) { if (SC.some(sx => Math.abs(x - sx) < 18) || CH.some(c => c.axis === 'x' && Math.abs(line - c.b0) < 11 && x > c.a0 - 4 && x < c.a0 + 41)) x += 7; else break; }
      const z = line + side * 11.4, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? Math.PI : 0; cg.add(g);
      [-2.7, 2.7].forEach(px => cyl(.14, .16, 4.4, '#8a5a36', g, px, 2.2, 0, 8)); box(6.4, 2.4, .25, '#fffaf0', g, 0, 4.3, 0);
      const tx = signTex(1024, 384, PAL[k % PAL.length], '#14213d', s[0], s[1], '#14213d'); plane(6.2, 2.3, tx, g, 0, 4.3, .14); plane(6.2, 2.3, tx, g, 0, 4.3, -.14, 0, Math.PI);
      W2.circles.push({ x: x - 2.7, z, r: .35 }, { x: x + 2.7, z, r: .35 }); CITY.LM.push({ x, z, k, name: s[0] });
    });
    /* nubes altas */
    for (let i = 0; i < 12; i++) { const a = cr() * TAU, r = 30 + cr() * 220; cloud(Math.cos(a) * r, 150 + cr() * 60, Math.sin(a) * r, 3 + cr() * 3); w2g.add(clouds[clouds.length - 1].g); }
    /* turbo en avenidas */
    boosts2.length = 0;
    for (let i = 0; i < 26; i++) { const line = pickA(SC), horiz = cr() < .5, a = -H + 25 + cr() * (2 * H - 50), x = horiz ? a : line, z = horiz ? line : a; if (gnd(x, z) !== 0 || SC.some(s => Math.abs((horiz ? x : z) - s) < 13)) continue; if (CH.some(c => x > c.x0 - 18 && x < c.x1 + 18 && z > c.z0 - 18 && z < c.z1 + 18)) continue; boosts2.push({ x, z }); }
    boosts2.forEach(b => { const m = new T.Mesh(new T.CircleGeometry(2.2, 20), new T.MeshBasicMaterial({ color: '#1fe0ff', transparent: true, opacity: .8 })); m.rotation.x = -Math.PI / 2; m.position.set(b.x, .1, b.z); cg.add(m); });
    /* pads de salto */
    { const n = PADS.length, rI = new T.InstancedMesh(new T.CylinderGeometry(1.45, 1.55, .3, 28), new T.MeshBasicMaterial({ color: '#3fd0ff' }), n),
        /* trampolín: base oscura con resortes, borde con rayas y tela celeste; encima, flecha doble que sube y baja */
        bI = new T.InstancedMesh(new T.CylinderGeometry(1.8, 1.9, .34, 28), new T.MeshBasicMaterial({ color: '#2b2f6b' }), n), tI = new T.InstancedMesh(new T.TorusGeometry(1.7, .17, 8, 28), new T.MeshBasicMaterial({ color: '#ffd23f' }), n), sI = new T.InstancedMesh(new T.TorusGeometry(.95, .07, 6, 18), new T.MeshBasicMaterial({ color: '#ffffff' }), n),
        chev = (() => { const g1 = new T.BoxGeometry(.3, 1.0, .22), g2 = g1.clone(); g1.rotateZ(-.85); g1.translate(-.36, .0, 0); g2.rotateZ(.85); g2.translate(.36, 0, 0); g1.scale(1, 1, 1.6); g2.scale(1, 1, 1.6); const P = [], N = [], I0 = []; [g1, g2].forEach(g => { const gi = g.toNonIndexed(); const pa = gi.attributes.position, na = gi.attributes.normal; for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })(),
        aI = new T.InstancedMesh(chev, new T.MeshBasicMaterial({ color: '#fff7a8' }), n), d = new T.Object3D(); CITY.padI = [rI, aI];
      PADS.forEach((p, i) => { d.position.set(p.x, p.y + .31, p.z); d.updateMatrix(); rI.setMatrixAt(i, d.matrix); d.position.set(p.x, p.y + .17, p.z); d.updateMatrix(); bI.setMatrixAt(i, d.matrix); d.position.set(p.x, p.y + .36, p.z); d.rotation.x = Math.PI / 2; d.updateMatrix(); tI.setMatrixAt(i, d.matrix); d.position.set(p.x, p.y + .47, p.z); d.updateMatrix(); sI.setMatrixAt(i, d.matrix); d.rotation.set(0, 0, 0); });
      [rI, bI, tI, sI, aI].forEach(m => { m.frustumCulled = false; cg.add(m); }); CITY.padD = d; }
    /* hojas del valle: se reparten por la ciudad; nunca pegadas entre sí ni a powerups, ni dentro de bloques */
    { const cs = W2.coins, occ = CITY.occ = []; let k = 0;
      const blocked = (x, z, y) => WALLS.some(w => x > w.x0 - 1.4 && x < w.x1 + 1.4 && z > w.z0 - 1.4 && z < w.z1 + 1.4 && y < w.top + .9) || W2.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.4) || PADS.some(p => Math.hypot(x - p.x, z - p.z) < 3.8 && Math.abs(y - p.y) < 4) || (Math.abs(x) < 5 && Math.abs(z - 16) < 6) || (Math.abs(x - 30) < 6 && Math.abs(z + 200) < 8);
      CITY.free = (x, z, y, d) => !blocked(x, z, y) && !occ.some(o => Math.abs(o[2] - y) < 6 && Math.hypot(o[0] - x, o[1] - z) < (d || 7));
      CITY.take = (x, z, y) => { occ.push([x, z, y]); };
      CITY.roofSpot = (rec, top, d) => { const w = rec.x1 - rec.x0, dd = rec.z1 - rec.z0, c = []; for (let fx = -1; fx <= 1; fx++) for (let fz = -1; fz <= 1; fz++) if (fx || fz) c.push([rec.cx + fx * (w / 2 - 2.2), rec.cz + fz * (dd / 2 - 2.2)]); c.sort(() => cr() - .5); return c.find(p => CITY.free(p[0], p[1], top + 1.4, d)) || null; };
      CH.forEach(c => { if (k < cs.length) { const mx = (c.x0 + c.x1) / 2, mz = (c.z0 + c.z1) / 2; cs[k].x = mx; cs[k].z = mz; cs[k].y = 7.4; occ.push([mx, mz, 7.4]); k++; } });
      const rf = ROOFS.filter(r => !r.tower && r.top >= 9 && r.top < 40).sort(() => cr() - .5); let rn = 0;
      for (let i = 0; i < rf.length && k < cs.length && rn < 10; i++) { const sp = CITY.roofSpot(rf[i].bld, rf[i].top, 7); if (!sp) continue; cs[k].x = sp[0]; cs[k].z = sp[1]; cs[k].y = rf[i].top + 1.4; occ.push([sp[0], sp[1], cs[k].y]); k++; rn++; }
      let tries = 0; while (k < cs.length && tries++ < 1500) { const horiz = cr() < .5, line = pickA(SC), a = -H + 15 + cr() * (2 * H - 30), x = horiz ? a : line, z = horiz ? line : a; if (gnd(x, z) !== 0 || SC.some(s => Math.abs((horiz ? x : z) - s) < 12)) continue; if (!CITY.free(x, z, 1.4, 12)) continue; cs[k].x = x; cs[k].z = z; cs[k].y = 1.4; occ.push([x, z, 1.4]); k++; } }
    /* ventanas encendidas de noche */
    W2.tick.push(t => { CITY.blMat.emissiveIntensity = clamp(curTod.lamp * 2.2, 0, 1) * .95; const d = CITY.padD; CITY.padI[1].count = PADS.length; PADS.forEach((p, i) => { const k = 1 + .08 * Math.sin(t * 5 + i); d.position.set(p.x, p.y + 1.1 + .35 * Math.abs(Math.sin(t * 3 + i)), p.z); d.scale.set(k * 1.5, k * 1.5, k * 1.5); d.rotation.set(0, t * 2.2 + i, 0); d.updateMatrix(); CITY.padI[1].setMatrixAt(i, d.matrix); }); d.scale.set(1, 1, 1); d.rotation.set(0, 0, 0); CITY.padI[1].instanceMatrix.needsUpdate = true; });
  }
