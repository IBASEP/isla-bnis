  /* ================= REALISMO · paso 1: relieve de crestas, rocas, árboles y cordillera ================= */
  /* 1 unidad = 1 metro. Todo por código: sin modelos ni imágenes descargadas. */
  const RL = {};
  (() => {
    const P = new Uint8Array(512);
    { let s = 20261228; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); const a = []; for (let i = 0; i < 256; i++) a.push(i); for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
    const gr = (h, x, y) => { h &= 7; return h === 0 ? x + y : h === 1 ? x - y : h === 2 ? -x + y : h === 3 ? -x - y : h === 4 ? x * 1.4 : h === 5 ? -x * 1.4 : h === 6 ? y * 1.4 : -y * 1.4; };
    RL.pn = (x, y) => {
      const xf0 = Math.floor(x), yf0 = Math.floor(y), xf = x - xf0, yf = y - yf0, X = xf0 & 255, Y = yf0 & 255;
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      const aa = P[P[X] + Y], ab = P[P[X] + Y + 1], ba = P[P[X + 1] + Y], bb = P[P[X + 1] + Y + 1];
      const l1 = gr(aa, xf, yf) + (gr(ba, xf - 1, yf) - gr(aa, xf, yf)) * u, l2 = gr(ab, xf, yf - 1) + (gr(bb, xf - 1, yf - 1) - gr(ab, xf, yf - 1)) * u;
      return (l1 + (l2 - l1) * v) * .8;
    };
    /* crestas multifractales: |ruido| invertido, cada octava pesada por la anterior; coordenadas deformadas por otro ruido */
    RL.ridge = (x, z, f, oct, warp, gain) => {
      const wf = f * .55, w = (warp === undefined ? .6 : warp) / f;
      const qx = x + w * RL.pn(x * wf + 11.1, z * wf + 3.7), qz = z + w * RL.pn(x * wf - 5.2, z * wf + 19.4);
      const gn = gain === undefined ? .5 : gain; let sum = 0, amp = .5, nrm = 0, fr = f, wt = 1;
      for (let i = 0; i < oct; i++) {
        let n = 1 - Math.abs(RL.pn(qx * fr + i * 17.3, qz * fr - i * 9.1)); n *= n; n *= wt; wt = n * 2; if (wt > 1) wt = 1;
        sum += n * amp; nrm += amp; fr *= 2.03; amp *= gn;
      }
      return sum / nrm;
    };
    RL.fbm = (x, z, f, oct) => { let s = 0, a = .5, fr = f; for (let i = 0; i < oct; i++) { s += RL.pn(x * fr + i * 5.7, z * fr - i * 3.1) * a; fr *= 2.02; a *= .5; } return s; };
  })();
  const sm01 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- relieve del borde de la isla (misma función para la malla y para la física) ---------- */
  const RFLAT = 32.4;
  function rimMask(x, z) { let d = Math.atan2(z, x) - PK.th0; d = Math.atan2(Math.sin(d), Math.cos(d)); return clamp((Math.abs(d) - .28) / .4, 0, 1); }
  function hIsl(x, z) {
    const r = Math.hypot(x, z); if (r <= RFLAT) return 0;
    const m = rimMask(x, z); if (m <= 0) return 0;
    const t = sm01(RFLAT, RFLAT + 4.2, r), n = RL.ridge(x, z, 1 / 12, 8, .5, .3);
    return t * m * (.12 + 3.6 * n * n) * (1 + .3 * sm01(35, ISLG, r));
  }
  W1.ground = (x, z) => { const r2 = x * x + z * z; return r2 < ISLG * ISLG ? (r2 < RFLAT * RFLAT ? 0 : hIsl(x, z)) : NEG; };

  /* ---------- utilidades de geometría ---------- */
  function weld(g) {
    const p = g.attributes.position, map = new Map(), pos = [], idx = [];
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 1e4) + '_' + Math.round(p.getY(i) * 1e4) + '_' + Math.round(p.getZ(i) * 1e4); let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o;
  }
  function GBuild() {
    const P = [], N = [], C = [], U = [], I = [];
    return {
      add(g, col, fn) {
        g.computeVertexNormals(); const p = g.attributes.position, nn = g.attributes.normal, o = P.length / 3;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = nn.getX(i), ny = nn.getY(i), nz = nn.getZ(i); P.push(x, y, z); N.push(nx, ny, nz); const c = fn ? fn(x, y, z, nx, ny, nz) : col; C.push(c.r, c.g, c.b); U.push(.03, .03); }
        if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); else for (let i = 0; i < p.count; i++) I.push(o + i);
      },
      /* tarjeta de follaje: centro, ejes u (ancho) y v (alto), medio ancho/alto, rect de atlas, normal por vértice y color */
      card(cx, cy, cz, ux, uy, uz, vx, vy, vz, hw, hh, rc, nfn, cfn) {
        const o = P.length / 3, S = 512, u0 = (rc[0] + 2) / S, u1 = (rc[0] + rc[2] - 2) / S, v0 = 1 - (rc[1] + rc[3] - 2) / S, v1 = 1 - (rc[1] + 2) / S;
        [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]].forEach(q => {
          const x = cx + ux * hw * q[0] + vx * hh * q[1], y = cy + uy * hw * q[0] + vy * hh * q[1], z = cz + uz * hw * q[0] + vz * hh * q[1], n = nfn(x, y, z), c = cfn(x, y, z);
          P.push(x, y, z); N.push(n[0], n[1], n[2]); C.push(c.r, c.g, c.b); U.push(q[2], q[3]);
        });
        I.push(o, o + 1, o + 2, o, o + 2, o + 3);
      },
      build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; }
    };
  }
  const tcol = (h, s, l) => new T.Color().setHSL(h, s, l);

  /* ---------- cuerpo de isla: tapa con relieve + roca colgante (una sola malla, sin costuras) ---------- */
  function bodyGeo(R, D, o) {
    o = o || {}; const NS = o.ns || 288, relief = o.relief, sd = o.seed || 0, top = o.top || [];
    const pos = [], col = [], uvs = [], idx = []; let rings = 0;
    const gc = new T.Color(), cc = new T.Color();
    const pushRing = (fn) => { for (let i = 0; i <= NS; i++) { const th = (i / NS) * TAU; const v = fn(th, i); pos.push(v[0], v[1], v[2]); col.push(v[3].r, v[3].g, v[3].b); uvs.push(v[4], v[5]); } rings++; };
    /* tapa (anillos de r) */
    const rr = o.rings || [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, RFLAT * R / ISLG];
    if (relief) { for (let r = RFLAT + .3; r < R - .01; r += .3) rr.push(r); } else { const l0 = rr[rr.length - 1]; for (let t = 1; t < 4; t++) rr.push(l0 + (R - l0) * t / 4); }
    rr.push(R);
    const grass = (x, z, h, slope) => {
      const n = RL.fbm(x + sd * 31, z, .09, 4) * .5 + .5, m = RL.fbm(x * 1.9, z * 1.9 + sd, .35, 3) * .5 + .5;
      gc.setHSL(.245 + .03 * (n - .5), .5 + .12 * m, .3 + .08 * n + .04 * m);
      if (slope > .55) { cc.setHSL(.09, .09, .42 + .12 * m); gc.lerp(cc, clamp((slope - .5) * 2.2, 0, 1)); }
      if (h > 1.9) { cc.setHSL(.08, .05, .52 + .12 * m); gc.lerp(cc, clamp((h - 1.9) * .6, 0, .75)); }
      return gc.clone();
    };
    for (let k = 0; k < rr.length; k++) {
      const r = rr[k];
      pushRing((th) => {
        const x = Math.cos(th) * r, z = Math.sin(th) * r, h = relief ? relief(x, z) : 0;
        let sl = 0; if (relief && r > RFLAT - 1) { const e = .6, dx = (relief(x + e, z) - relief(x - e, z)) / (2 * e), dz = (relief(x, z + e) - relief(x, z - e)) / (2 * e); sl = Math.hypot(dx, dz); }
        return [x, h, z, grass(x, z, h, sl), x / 6, z / 6];
      });
    }
    /* borde y cara inferior: cada anillo baja y se estrecha; crestas verticales con ruido deformado */
    const NU = o.nu || 58, edgeY = th => (relief ? relief(Math.cos(th) * R, Math.sin(th) * R) : 0);
    for (let j = 1; j <= NU; j++) {
      const u = Math.pow(j / NU, 1.35);
      pushRing((th) => {
        const e0 = edgeY(th), cs = Math.cos(th), sn = Math.sin(th);
        const y = e0 * (1 - clamp(u * 9, 0, 1)) - D * Math.pow(u, 1.12) + (u < .04 ? -.35 * Math.sin(u / .04 * Math.PI) : 0);
        const A = R * .68, nz = RL.ridge(cs * A + sd * 41 + y * .035, sn * A - y * .05 + sd * 17, 1 / 9, 8, .75);
        const sp = (nz - .3) * 1.5, wgt = clamp(u * 5, 0, 1);
        let rad = R * Math.pow(1 - u, .72) * (1 + .5 * sp * wgt) + (u < .05 ? .25 * Math.sin(u / .05 * Math.PI) : 0);
        if (rad < .05) rad = .05;
        const x = cs * rad, z = sn * rad;
        /* color: tierra arriba, roca violácea/gris abajo, vetas por altura */
        const band = RL.pn(y * .55 + sd, rad * .08) * .5 + .5, bw = clamp(-y / 3.2, 0, 1);
        cc.setHSL(.075 + .02 * band, .34 - .22 * bw, .24 + .07 * band + .05 * nz);
        gc.setHSL(.72, .09, .32 + .16 * nz + .05 * band); cc.lerp(gc, bw);
        return [x, y, z, cc.clone(), th * R * .16, y / 5];
      });
    }
    const W_ = NS + 1;
    for (let k = 0; k < rings - 1; k++) for (let i = 0; i < NS; i++) { const a = k * W_ + i, b = a + 1, c = a + W_, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    /* normales sin costura en el cierre del anillo */
    const nn = g.attributes.normal; for (let k = 0; k < rings; k++) { const a = k * W_, b = a + NS; const x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
    g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  /* textura de grano para el suelo/roca (generada en canvas, sin imágenes) */
  function grainTex(seed, contrast) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = RL.pn(i * .08 + seed, j * .08) * .5 + RL.pn(i * .25 + seed, j * .25) * .3 + RL.pn(i * .9, j * .9 + seed) * .22 + (Math.random() - .5) * .22;
      const v = clamp(.8 + n * contrast * .6, 0, 1) * 255, k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const gTex = grainTex(3, .75);
  const islMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .96, metalness: 0, map: gTex, bumpMap: gTex, bumpScale: .55 });
  const rockMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, map: gTex, bumpMap: gTex, bumpScale: 1.6 });

  const RG = new T.Group(); scene.add(RG); w1Objs.push(RG);   // todo lo nuevo de la isla principal
  const isleGeo = bodyGeo(ISLG, 30, { relief: hIsl, ns: 300, seed: 1 });
  const isleMesh = new T.Mesh(isleGeo, islMat); isleMesh.castShadow = true; isleMesh.receiveShadow = true; RG.add(isleMesh);
  island.children.forEach((c, i) => { if (i < 3 || (c.geometry && (c.geometry.type === 'CircleGeometry' || c.geometry.type === 'DodecahedronGeometry'))) c.visible = false; });

  /* ---------- roca real: icosfera soldada y desplazada con crestas, base aplanada, musgo arriba ---------- */
  function rockGeo(seed, sx, sy, sz) {
    const g = weld(new T.IcosahedronGeometry(1, 4)), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const q = RL.ridge(x * 1.2 + seed * 7.1, z * 1.2 + y * .9 - seed * 3.3, 1, 6, .5), b = RL.pn(x * 4 + seed, y * 4 + z * 2.5) * .05;
      const d = .62 + .62 * q + b; x *= d * sx; y *= d * sy; z *= d * sz;
      if (y < -.32 * sy) y = -.32 * sy + (y + .32 * sy) * .12;
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals(); const nm = g.attributes.normal, c = new T.Color(), m = new T.Color('#4d6a2c');
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = RL.pn(x * 3 + seed, z * 3) * .5 + .5;
      c.setHSL(.075 + .03 * t, .07 + .05 * t, .34 + .15 * t + .06 * RL.pn(y * 6, x * 6 + seed));
      const up = nm.getY(i); if (up > .62) c.lerp(m, clamp((up - .62) * 2.4, 0, .7) * (.5 + .5 * t));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
  }
  const RGEO = [rockGeo(1, 1.15, .85, 1), rockGeo(2, 1, .7, 1.25), rockGeo(3, .95, 1.1, .85), rockGeo(4, 1.3, .6, 1.05), rockGeo(5, .9, .9, 1.2), rockGeo(6, 1.1, .75, .9)];
  const rockSpots = [[], [], [], [], [], []];
  const dmy = new T.Object3D();
  const fz = (x, z) => W1.ground(x, z);
  const nearZone = (x, z, pad) => zoneList.some(zo => Math.hypot(x - zo.x, z - zo.z) < pad || Math.hypot(x - zo.ax, z - zo.az) < pad);
  const entAng = (x, z) => { let d = Math.atan2(z, x) - PK.th0; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  const slopeAt = (x, z) => { const e = .5; return Math.hypot((hIsl(x + e, z) - hIsl(x - e, z)) / (2 * e), (hIsl(x, z + e) - hIsl(x, z - e)) / (2 * e)); };
  /* roca grande en el borde (a veces con collider), medianas y guijarros por la isla */
  for (let i = 0, n = 0; i < 900 && n < 70; i++) {
    const a = rnd() * TAU, r = 33.4 + rnd() * 4.6, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (entAng(x, z) < .5 || nearZone(x, z, 3.5)) continue;
    const s = .7 + Math.pow(rnd(), 2.2) * 2.6; rockSpots[(rnd() * 6) | 0].push([x, fz(x, z) - s * .12, z, s, rnd() * TAU, s > 1.2]); n++;
  }
  for (let i = 0, n = 0; i < 1500 && n < 70; i++) {
    const a = rnd() * TAU, r = 3 + rnd() * 29, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!freeSpot(x, z, 3.6) && r < 26) continue; if (r >= 26 && nearZone(x, z, 3)) continue; if (r > RFLAT - 1 && entAng(x, z) < .5) continue;
    const s = .22 + Math.pow(rnd(), 2.6) * 1.1; rockSpots[(rnd() * 6) | 0].push([x, fz(x, z) - s * .1, z, s, rnd() * TAU, s > .95]); n++;
  }
  rockSpots.forEach((L, k) => {
    if (!L.length) return; const im = new T.InstancedMesh(RGEO[k], rockMat, L.length); im.castShadow = true; im.receiveShadow = true;
    L.forEach((q, i) => { dmy.position.set(q[0], q[1], q[2]); dmy.rotation.set((rnd() - .5) * .35, q[4], (rnd() - .5) * .35); dmy.scale.set(q[3] * (.85 + rnd() * .3), q[3] * (.7 + rnd() * .45), q[3] * (.85 + rnd() * .3)); dmy.updateMatrix(); im.setMatrixAt(i, dmy.matrix); if (q[5]) circles.push({ x: q[0], z: q[2], r: q[3] * .78 }); });
    RG.add(im);
  });

  /* ---------- árboles reales: tronco que se afina, ramas irregulares, follaje en masas con ruido ---------- */
  function tubeGeo(pts, r0, r1, sides) {
    const n = pts.length, pos = [], idx = [];
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], t = new T.Vector3().subVectors(b, a).normalize();
      const up = Math.abs(t.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), u = new T.Vector3().crossVectors(t, up).normalize(), v = new T.Vector3().crossVectors(t, u);
      const r = r0 + (r1 - r0) * (k / (n - 1)), p = pts[k];
      for (let i = 0; i < sides; i++) { const th = (i / sides) * TAU, rr = r * (1 + .1 * RL.pn(k * 1.7 + i * 2.3 + p.x * 5, p.y * 7)); pos.push(p.x + (u.x * Math.cos(th) + v.x * Math.sin(th)) * rr, p.y + (u.y * Math.cos(th) + v.y * Math.sin(th)) * rr, p.z + (u.z * Math.cos(th) + v.z * Math.sin(th)) * rr); }
    }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < sides; i++) { const a = k * sides + i, b = k * sides + (i + 1) % sides, c = a + sides, d = b + sides; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }
  function blobGeo(cx, cy, cz, rx, ry, rz, seed, det) {
    const g = new T.SphereGeometry(1, 16, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = 1 + (RL.pn(x * 2.4 + seed, y * 2.4 + z * 1.7) * .3 + RL.pn(x * 7 + seed, z * 7 + y * 5) * .2 + RL.pn(x * 15 + seed, z * 15 + y * 11) * .08) * det; p.setXYZ(i, cx + x * rx * d, cy + y * ry * d, cz + z * rz * d); }
    return g;
  }
  const barkC = tcol(.07, .3, .2), barkD = tcol(.07, .25, .13);
  /* atlas de follaje dibujado por código: A = racimo de hojas, B = rama de abeto, C = pastilla blanca opaca (troncos) */
  const LEAFTEX = (() => {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.clearRect(0, 0, S, S);
    x.fillStyle = '#fff'; x.fillRect(0, S - 32, 32, 32);
    let sd = 4242; const r = () => ((sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296);
    const gray = v => { const k = Math.round(clamp(v, 0, 1) * 255); return 'rgb(' + k + ',' + k + ',' + k + ')'; };
    for (let i = 0; i < 150; i++) {   /* A */
      const a = r() * TAU, rr = Math.pow(r(), .6) * 112, cx = 128 + Math.cos(a) * rr, cy = 128 + Math.sin(a) * rr, rot = a + (r() - .5) * 1.6, lw = 8 + r() * 7, lh = 17 + r() * 14, sh = .45 + .55 * (1 - rr / 112) * (.6 + .4 * r()) + .08 * r();
      x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = gray(sh); x.beginPath(); x.ellipse(0, -lh * .5, lw, lh, 0, 0, TAU); x.fill(); x.strokeStyle = gray(sh * .7); x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -lh * 1.4); x.stroke(); x.restore();
    }
    x.save(); x.translate(256, 0);   /* B */
    x.strokeStyle = gray(.5); x.lineWidth = 3; x.beginPath(); x.moveTo(128, 252); x.lineTo(128, 6); x.stroke();
    for (let i = 0; i < 150; i++) {
      const t = i / 150, y = 250 - t * 242, L = 112 * (1 - t * .78) * (.82 + .3 * r()), sd2 = i % 2 ? 1 : -1, ang = .9 + (r() - .5) * .3 - t * .15;
      x.strokeStyle = gray(.55 + .45 * r()); x.lineWidth = 2.3 - t; x.beginPath(); x.moveTo(128, y); x.lineTo(128 + sd2 * Math.sin(ang) * L, y - Math.cos(ang) * L * .55); x.stroke();
    }
    x.restore();
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  })();
  const RECT_A = [0, 0, 256, 256], RECT_B = [256, 0, 256, 256];
  function pineGeo(seed) {
    const B = GBuild(), r = (() => { let s = seed * 7919 + 13; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();
    const pts = []; for (let k = 0; k < 7; k++) pts.push(new T.Vector3(Math.sin(k * .7 + seed) * .012 * k / 6, k / 6 * .97, Math.cos(k * .5 + seed) * .01 * k / 6));
    B.add(tubeGeo(pts, .03, .003, 7), null, (x, y) => barkC.clone().lerp(barkD, y));
    const T_ = 14;
    for (let t = 0; t < T_; t++) {
      const f = t / (T_ - 1), y = .14 + f * .82, R = (.3 * Math.pow(1 - f, .82) + .03) * (.9 + r() * .2), nb = 7 + Math.round((1 - f) * 5);
      for (let i = 0; i < nb; i++) {
        const a = (i / nb) * TAU + r() * .7, L = R * (.85 + r() * .4), dr = -(.12 + .12 * (1 - f)) - r() * .06, dx = Math.cos(a), dz = Math.sin(a), dy = dr, dl = Math.hypot(dx, dy, dz);
        const ax = dx / dl, ay = dy / dl, az = dz / dl, px = -az, pz = ax, pl = Math.hypot(px, pz) || 1, ux = px / pl, uz = pz / pl;
        const nx = ay * uz, ny = az * ux - ax * uz, nz = -ay * ux, nl = Math.hypot(nx, ny, nz) || 1; let n0 = [nx / nl, ny / nl, nz / nl]; if (n0[1] < 0) n0 = [-n0[0], -n0[1], -n0[2]];
        const sh = .5 + .5 * f, base = tcol(.34 + .015 * r(), .45, .12 + .07 * r());
        B.card(ax * L * .5, y + ay * L * .5, az * L * .5, ux, 0, uz, ax, ay, az, L * .42, L * .5, RECT_B, () => n0, (px2, py2, pz2) => { const q = Math.hypot(px2, pz2) / (R + .01); return base.clone().multiplyScalar(.55 + .6 * q * sh + .25 * f); });
      }
    }
    return B.build();
  }
  function broadGeo(seed, kind) {
    const B = GBuild(), r = (() => { let s = seed * 104729 + 7; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); })();
    const pts = []; for (let k = 0; k < 6; k++) { const f = k / 5; pts.push(new T.Vector3(Math.sin(f * 2.2 + seed) * .035 * f, f * .42, Math.cos(f * 1.7) * .03 * f)); }
    B.add(tubeGeo(pts, .045, .016, 8), null, (x, y) => barkC.clone().lerp(barkD, clamp(y * 1.5, 0, 1)));
    const leaf = kind === 2 ? [tcol(.95, .5, .74), tcol(.96, .55, .68), tcol(.93, .42, .8)] : [tcol(.27, .55, .3), tcol(.24, .57, .34), tcol(.21, .55, .27)];
    const nbr = 6 + ((r() * 3) | 0), blobs = [];
    for (let b = 0; b < nbr; b++) {
      const a = (b / nbr) * TAU + r() * .6, up = .5 + r() * .4, len = .12 + r() * .13, p0 = new T.Vector3(0, .28 + r() * .16, 0);
      const p1 = new T.Vector3(Math.cos(a) * len * .5, p0.y + len * up * .6, Math.sin(a) * len * .5), p2 = new T.Vector3(Math.cos(a) * len, p0.y + len * up + r() * .05, Math.sin(a) * len);
      B.add(tubeGeo([p0, p1, p2], .014, .004, 5), null, () => barkD.clone());
      const rb = .1 + r() * .07; blobs.push([p2.x * 1.05, p2.y + rb * .4, p2.z * 1.05, rb * 1.2, rb, leaf[(r() * 3) | 0]]);
    }
    blobs.push([0, .68, 0, .17, .15, leaf[0]], [.05, .82, -.04, .12, .11, leaf[1]]);
    blobs.forEach((bb, bi) => {
      const NC = 20;
      for (let i = 0; i < NC; i++) {
        const u = r() * 2 - 1, th = r() * TAU, sq = Math.sqrt(1 - u * u), dx = sq * Math.cos(th), dy = u, dz = sq * Math.sin(th), dist = (.3 + .7 * Math.pow(r(), .6)), sz = bb[4] * (.95 + r() * .55);
        const cx = bb[0] + dx * bb[3] * dist, cy = bb[1] + dy * bb[4] * dist, cz = bb[2] + dz * bb[3] * dist;
        let ux = -dz, uy = 0, uz = dx; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
        let vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux; const rot = r() * TAU, cr = Math.cos(rot), sr = Math.sin(rot);
        const u2 = [ux * cr + vx * sr, uy * cr + vy * sr, uz * cr + vz * sr], v2 = [vx * cr - ux * sr, vy * cr - uy * sr, vz * cr - uz * sr], hue = bb[5];
        B.card(cx, cy, cz, u2[0], u2[1], u2[2], v2[0], v2[1], v2[2], sz, sz, RECT_A, (x, y, z) => { const nx = x - bb[0], ny = (y - bb[1]) * (bb[3] / bb[4]) + .25 * bb[3], nz = z - bb[2], l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; },
          (x, y, z) => hue.clone().multiplyScalar(.5 + .5 * dist + .35 * clamp((y - .35) * 1.8, 0, 1) + .12 * r()));
      }
    });
    return B.build();
  }
  const TREEG = [pineGeo(1), pineGeo(2), broadGeo(3, 1), broadGeo(4, 1), broadGeo(5, 2)];
  const leafMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, side: T.DoubleSide, map: LEAFTEX, alphaTest: .5, alphaToCoverage: true });
  /* copas translúcidas con trama cuando tapan al personaje (la cámara sigue en picado) */
  const CUT = { u: { value: new T.Vector4(.5, .5, 1e5, 0) }, res: { value: new T.Vector2(1920, 1080) } };
  leafMat.onBeforeCompile = (sh, rend) => {
    window.__skyHook(sh, rend); sh.uniforms.uCut = CUT.u; sh.uniforms.uRes = CUT.res;
    sh.fragmentShader = 'uniform vec4 uCut; uniform vec2 uRes;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  { vec2 sc = gl_FragCoord.xy / uRes; vec2 dd = (sc - uCut.xy) * vec2(uRes.x / uRes.y, 1.0); float dl = length(dd); float th = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); float kk = smoothstep(uCut.w, uCut.w * .4, dl); if (vViewPosition.z + 0.9 < uCut.z && kk > th) discard; }');
  };
  /* los 30 árboles del juego: mismo sitio y colisión, ahora con geometría real (8 a 11 m) */
  trees.forEach((tr, i) => {
    const g = tr.g; while (g.children.length) g.remove(g.children[0]);
    const k = i % 5, H = 8 + rnd() * 1.5, m = new T.Mesh(TREEG[k], leafMat); m.castShadow = true; m.receiveShadow = true; m.rotation.y = rnd() * TAU; m.scale.set(H, H, H).multiplyScalar(1 / g.scale.x); g.add(m);
  });
  /* bosque del borde: manchas, nada en lo empinado ni en la cumbre, cerca más detallado */
  const forestSpots = [[], [], [], [], []];
  for (let i = 0, n = 0; i < 4000 && n < 80; i++) {
    const a = rnd() * TAU, r = 33.2 + rnd() * 4.9, x = Math.cos(a) * r, z = Math.sin(a) * r, h = hIsl(x, z);
    if (entAng(x, z) < .55 || nearZone(x, z, 4.5) || h > 1.9 || slopeAt(x, z) > .75) continue;
    if (RL.fbm(x + 40, z - 17, .11, 3) < -.04) continue;
    if (forestSpots.some(L => L.some(q => Math.hypot(q[0] - x, q[2] - z) < 3.2))) continue;
    forestSpots[(rnd() * 5) | 0].push([x, h - .15, z, 8 + rnd() * 6, rnd() * TAU]); n++; circles.push({ x, z, r: .4 });
  }
  forestSpots.forEach((L, k) => {
    if (!L.length) return; const im = new T.InstancedMesh(TREEG[k], leafMat, L.length); im.castShadow = true; im.receiveShadow = true;
    L.forEach((q, i) => { dmy.position.set(q[0], q[1], q[2]); dmy.rotation.set(0, q[4], 0); dmy.scale.set(q[3] * (.9 + rnd() * .2), q[3], q[3] * (.9 + rnd() * .2)); dmy.updateMatrix(); im.setMatrixAt(i, dmy.matrix); }); RG.add(im);
  });
  /* búhos: se posan arriba de los árboles nuevos */
  if (typeof fau !== 'undefined' && fau.slots) fau.slots.forEach(sl => { const bb = new T.Box3().setFromObject(sl.t.g); sl.y = bb.max.y - 1.1; if (sl.owl && sl.owl.g) sl.owl.g.position.y = sl.y; });

  /* ---------- conos de plataformas y rocas flotantes -> roca colgante real ---------- */
  const hangCache = new Map();
  function hangGeo(R, H, seed) {
    const k = seed + '_' + Math.round(R * 4) + '_' + Math.round(H * 4); let g = hangCache.get(k); if (g) return g;
    g = bodyGeo(R, H, { ns: 40, nu: 16, seed, top: [], rings: [0, R * .5], relief: null }); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + H * .5);   // centrado: tapa en +H/2, punta en -H/2
    /* en el cono original la base estaba en y = -H/2 y la malla se giraba pi sobre x */
    g.rotateX(Math.PI); g.computeBoundingSphere(); hangCache.set(k, g); return g;
  }
  scene.traverse(o => {
    if (!o.isMesh || !o.visible || !o.geometry || o.geometry.type !== 'BufferGeometry' || !o.material || !o.material.color || o.material.color.getHexString() !== '8f7fa6') return;
    const bb = new T.Box3().setFromBufferAttribute(o.geometry.attributes.position), R = (bb.max.x - bb.min.x) / 2, H = bb.max.y - bb.min.y; if (R < .2 || H < .2) return;
    o.geometry = hangGeo(R, H, 1 + Math.round(R * 3) % 7); o.material = rockMat; o.castShadow = false;
  });

  /* ================= cordillera lejana: una malla de 15 km con relieve de crestas, bosque y mar de nubes ================= */
  const FARG = new T.Group(); scene.add(FARG); w1Objs.push(FARG);
  const HZ = { col: { value: new T.Color('#d9f2ff') }, k: { value: 1 / 5200 } };
  function hazeMat(o) {
    const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0, fog: false }, o || {}));
    m.onBeforeCompile = (sh, rend) => {
      window.__skyHook(sh, rend); sh.uniforms.uHK = HZ.k;
      sh.fragmentShader = '#include <bnis_sky>\nuniform float uHK;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', 'vec3 wd = normalize(-vViewPosition * mat3(viewMatrix)); float hz = clamp((1.0 - exp(-length(vViewPosition) * uHK)) * 1.05, 0.0, 1.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, bnisFogCol(wd), hz);\n#include <dithering_fragment>');
    };
    return m;
  }
  let FSEC = [];
  const FCH = [];
  const FAR = { R: 15000, r0: 60, NS: coarse ? 288 : 400, base: -540 };
  function hFar(x, z) {
    const r = Math.hypot(x, z);
    const rg = RL.ridge(x, z, 1 / 5200, 8, .75);                      // cumbres afiladas, quebradas; 8 octavas con coordenadas deformadas
    const bas = RL.fbm(x + 500, z + 900, 1 / 11000, 3) * .5 + .5;
    const near = .22 + .78 * sm01(300, 5500, r);                      // bajo la isla el valle es hondo
    return FAR.base + (rg * 1.35 + bas * .25) * 470 * near + 340 * sm01(4800, 11500, r) * Math.max(0, rg - .32);
  }
  const farCol = new T.Color();
  function farColor(x, z, h, sl) {
    const n = RL.fbm(x, z, 1 / 90, 3) * .5 + .5, m = RL.fbm(x + 77, z - 31, 1 / 14, 2) * .5 + .5;
    if (h < -430) farCol.setHSL(.27 + .02 * n, .42, .17 + .05 * n);
    else if (h < -300) { farCol.setHSL(.25 - .08 * sm01(-430, -300, h), .36, .2 + .06 * n); }
    else farCol.setHSL(.09, .1, .34 + .1 * n);
    if (sl > .5) { const c2 = tcol(.08, .08, .3 + .12 * m); farCol.lerp(c2, clamp((sl - .5) * 3, 0, 1)); }
    if (h > -150 && sl < .95) { const c3 = tcol(.58, .15, .9); farCol.lerp(c3, clamp((h + 150) / 60, 0, 1) * clamp((1 - sl) * 2.4, 0, 1)); }
    return farCol;
  }
  const FT = { tris: 0, trees: 0 };
  (function buildFar() {
    const NS = FAR.NS, g_ = 1 + (TAU / NS) * .95, ringsR = []; let r = FAR.r0; while (r < FAR.R) { ringsR.push(r); r *= g_; } ringsR.push(FAR.R);
    const NR = ringsR.length, n = NR * NS, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let j = 0; j < NR; j++) for (let i = 0; i < NS; i++) { const th = (i / NS) * TAU, x = Math.cos(th) * ringsR[j], z = Math.sin(th) * ringsR[j], k = (j * NS + i) * 3; pos[k] = x; pos[k + 1] = hFar(x, z); pos[k + 2] = z; }
    const idx = new Uint32Array((NR - 1) * NS * 6); let q = 0;
    for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NS; i++) { const a = j * NS + i, b = j * NS + (i + 1) % NS, c = a + NS, d = b + NS; idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = b; idx[q++] = d; idx[q++] = c; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
    const nm = g.attributes.normal;
    for (let k = 0; k < n; k++) { const c = farColor(pos[k * 3], pos[k * 3 + 2], pos[k * 3 + 1], Math.sqrt(Math.max(0, 1 - nm.getY(k) * nm.getY(k)))); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    /* sectores: los mismos vértices repartidos en cuñas angulares y 2 bandas (cerca/lejos); cada una con su esfera, así lo que queda fuera de la vista no se dibuja */
    const m0 = hazeMat(), NSC = 16, per = NS / NSC, jCut = Math.max(2, ringsR.findIndex(r => r > 1600));
    FSEC = [];
    for (let band = 0; band < 2; band++) for (let sc = 0; sc < NSC; sc++) {
      const j0 = band ? jCut : 0, j1 = band ? NR - 1 : jCut, ids = [];
      for (let j = j0; j < j1; j++) for (let i = sc * per; i < (sc + 1) * per; i++) { const a = j * NS + i, b = j * NS + (i + 1) % NS, c = a + NS, d = b + NS; ids.push(a, b, c, b, d, c); }
      if (!ids.length) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; ids.forEach(v => { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; });
      const gs = new T.BufferGeometry(); gs.setAttribute('position', g.attributes.position); gs.setAttribute('normal', g.attributes.normal); gs.setAttribute('color', g.attributes.color); gs.setIndex(new T.BufferAttribute(new Uint32Array(ids), 1));
      const c = new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); gs.boundingSphere = new T.Sphere(c, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 2);
      const m = new T.Mesh(gs, m0); m.frustumCulled = false; FARG.add(m); FSEC.push({ m, c, r: gs.boundingSphere.radius, tris: ids.length / 3 });
    }
    FT.tris += idx.length / 3; FT.verts = n; FT.rings = NR;
  })();

  /* bosque lejano: 40.000+ árboles instanciados en manchas, de 8 a 25 m; sin árboles en lo empinado, en la cumbre ni sobre la línea de árboles; lejos, geometría más simple */
  (function buildForest() {
    const want = coarse ? 20000 : 46000, spots = [], tmp = new T.Color();
    for (let tries = 0; tries < want * 40 && spots.length < want; tries++) {
      const a = rnd() * TAU, r = 140 + Math.sqrt(rnd()) * 7600, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const patch = RL.fbm(x + 301, z - 77, 1 / 650, 3) + .5 * RL.fbm(x - 41, z + 9, 1 / 120, 2);
      if (patch < -.02) continue;
      const h = hFar(x, z); if (h > -320 || h < -535) continue;
      const e = 14, dx = (hFar(x + e, z) - hFar(x - e, z)) / (2 * e), dz = (hFar(x, z + e) - hFar(x, z - e)) / (2 * e), sl = Math.hypot(dx, dz);
      if (sl > .62) continue;
      const hgt = 8 + 17 * Math.pow(rnd(), 1.6) * clamp(1 - (h + 535) / 330, .25, 1);
      spots.push([x, h, z, hgt, rnd() * TAU, h > -420 ? 0 : 1, Math.hypot(x, z)]);
    }
    /* geometría por nivel de detalle: cerca (<1700 m), lejos */
    const mk = (kind, lod) => {
      const B = GBuild();
      if (kind === 0) {   /* conífera */
        if (lod) B.add(new T.ConeGeometry(.3, .95, 5, 1, true).translate(0, .5, 0), null, (x, y) => tcol(.34, .42, .1 + .07 * y));
        else { B.add(new T.CylinderGeometry(.012, .03, .24, 4).translate(0, .12, 0), null, () => barkD.clone()); for (let t = 0; t < 3; t++) { const f = t / 3, y = .1 + f * .72, h = (.9 - y) * .55, R = .3 * (1 - f * .8) + .05; B.add(new T.ConeGeometry(R, h + .12, 7, 1, true).translate(0, y + h * .5, 0), null, (x, yy) => tcol(.34, .42, .1 + .06 * yy)); } }
      } else {            /* latifoliada */
        if (lod) B.add(new T.OctahedronGeometry(.3, 0).translate(0, .62, 0), null, (x, y) => tcol(.26, .5, .14 + .1 * clamp((y - .4) * 1.6, 0, 1)));
        else { B.add(new T.CylinderGeometry(.015, .04, .42, 4).translate(0, .21, 0), null, () => barkD.clone()); [[0, .6, 0, .27], [.13, .76, .06, .19]].forEach((b, i) => B.add(new T.SphereGeometry(1, 7, 5).scale(b[3], b[3] * .9, b[3]).translate(b[0], b[1], b[2]), null, (x, y, z) => tcol(.26 - .02 * i, .5, .16 + .1 * clamp((y - .4) * 1.6, 0, 1)))); }
      }
      return B.build();
    };
    /* trozos: por tipo, detalle y sector angular (24); dentro de cada trozo, de cerca a lejos. Así se recorta lo que no se ve y, al bajar la calidad, se pierde primero lo más lejano */
    const NSEC = 24, groups = {}, gcache = {}, mcache = {};
    spots.forEach(s => { const lod = s[6] > 900 ? 1 : 0, sec = Math.floor(((Math.atan2(s[2], s[0]) + TAU) % TAU) / TAU * NSEC), key = s[5] + '_' + lod + '_' + sec; (groups[key] = groups[key] || []).push(s); });
    Object.keys(groups).forEach(key => {
      const p = key.split('_'), kind = +p[0], lod = +p[1], L = groups[key].sort((a, b) => a[6] - b[6]), gk = kind + '_' + lod;
      const g = gcache[gk] || (gcache[gk] = mk(kind, lod)), mt = mcache[lod] || (mcache[lod] = hazeMat({ side: lod ? T.FrontSide : T.DoubleSide }));
      const im = new T.InstancedMesh(g, mt, L.length), tri = (g.index ? g.index.count : g.attributes.position.count) / 3;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      L.forEach((s, i) => { dmy.position.set(s[0], s[1] - .5, s[2]); dmy.rotation.set(0, s[4], 0); dmy.scale.set(s[3] * (.8 + rnd() * .4), s[3], s[3] * (.8 + rnd() * .4)); dmy.updateMatrix(); im.setMatrixAt(i, dmy.matrix); tmp.setHSL(0, 0, .8 + rnd() * .35); im.setColorAt(i, tmp); if (s[0] < x0) x0 = s[0]; if (s[0] > x1) x1 = s[0]; if (s[1] < y0) y0 = s[1]; if (s[1] + s[3] > y1) y1 = s[1] + s[3]; if (s[2] < z0) z0 = s[2]; if (s[2] > z1) z1 = s[2]; });
      im.frustumCulled = false; FARG.add(im); FT.tris += tri * L.length; FT.trees += L.length;
      FCH.push({ im, n: L.length, tri, c: new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), r: Math.hypot(x1 - x0, y1 - y0 + 4, z1 - z0) / 2 + 30 });
    });
  })();

  /* mar de nubes bajo la isla: plano único con textura de ruido generada en canvas, con bruma por distancia */
  const cloudSea = (() => {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), N = 8;
    const pt = (xx, yy, per) => { const xi = Math.floor(xx), yi = Math.floor(yy), xf = xx - xi, yf = yy - yi, X = ((xi % per) + per) % per, Y = ((yi % per) + per) % per, X1 = (X + 1) % per, Y1 = (Y + 1) % per, h = (a, b) => { let v = Math.imul(a * 374761393 + b * 668265263 + 1013904223, 1274126177); v ^= v >>> 13; return ((v >>> 0) / 4294967296); }, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf); return (h(X, Y) * (1 - u) + h(X1, Y) * u) * (1 - w) + (h(X, Y1) * (1 - u) + h(X1, Y1) * u) * w; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let v = 0, a = .5, f = 1, per = N; for (let o = 0; o < 6; o++) { v += pt(i / S * per, j / S * per, per) * a; a *= .52; per *= 2; } v = clamp((v - .2) / .75, 0, 1) * 255; const k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
    x.putImageData(im, 0, 0); const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 2;
    const U = { tA: { value: tx }, uCol: { value: new T.Color('#ffffff') }, uSh: { value: new T.Color('#aebfd8') }, uHaze: HZ.col, uHK: HZ.k };
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vW; varying float vD; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: '#include <bnis_sky>\nuniform sampler2D tA; uniform vec3 uCol; uniform vec3 uSh; uniform float uHK; varying vec3 vW; varying float vD; void main(){ float a = texture2D(tA, vW.xz / 2700.0 + vec2(.13,.37)).r; float b = texture2D(tA, vW.xz / 7600.0 + vec2(.5,.2)).r; float c = a * .6 + b * .4; float al = smoothstep(.46, .7, c); vec3 col = mix(uSh, uCol, smoothstep(.4, .9, c)); float hz = clamp(1.0 - exp(-vD * uHK), 0.0, 1.0); col = mix(col, bnisFogCol(normalize(vW - cameraPosition)), hz * .75); gl_FragColor = vec4(col, al * (1.0 - hz * .35)); }' });
    const g = new T.PlaneGeometry(2 * FAR.R, 2 * FAR.R, 1, 1); g.rotateX(-Math.PI / 2); const mesh = new T.Mesh(g, m); mesh.position.y = -415; mesh.frustumCulled = false; mesh.renderOrder = -1; FARG.add(mesh); return { U, mesh };
  })();

  /* ---------- gancho por cuadro: visibilidad por mundo, bruma por hora del día y recorte de copas ---------- */
  const cutP = new T.Vector3();
  function realFrame(dt, t) {
    const v1 = W === W1; RG.visible = v1; FARG.visible = v1; if (!v1) { CUT.u.value.z = 1e5; return; }
    HZ.col.value.copy(curTod.fog); cloudSea.U.uCol.value.copy(curTod.cloud); cloudSea.U.uSh.value.copy(curTod.bot).lerp(curTod.top, .35);
    renderer.getDrawingBufferSize(CUT.res.value);
    cutP.set(hero.position.x, hero.position.y + 1.1, hero.position.z); camera.updateMatrixWorld(); const pv = cutP.clone().applyMatrix4(camera.matrixWorldInverse); cutP.project(camera);
    CUT.u.value.set(cutP.x * .5 + .5, cutP.y * .5 + .5, -pv.z, hero.visible ? .21 : 0);
  }

  /* ================= moto: curvas en vez de cajas ================= */
  /* caja redondeada: BoxGeometry subdividida, vértices empujados a una caja interior + radio; normales analíticas */
  function roundBox(w, h, d, r, seg) {
    const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, nm = g.attributes.normal, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ix = clamp(x, -hx, hx), iy = clamp(y, -hy, hy), iz = clamp(z, -hz, hz), dx = x - ix, dy = y - iy, dz = z - iz, l = Math.hypot(dx, dy, dz);
      if (l > 1e-6) { p.setXYZ(i, ix + dx / l * r, iy + dy / l * r, iz + dz / l * r); nm.setXYZ(i, dx / l, dy / l, dz / l); }
    }
    return g;
  }
  function wheelBuild(w) {
    while (w.children.length) w.remove(w.children[0]);
    const V2 = (a, b) => new T.Vector2(a, b);
    const tg = new T.LatheGeometry([V2(.25, -.085), V2(.3, -.092), V2(.372, -.075), V2(.396, -.04), V2(.402, 0), V2(.396, .04), V2(.372, .075), V2(.3, .092), V2(.25, .085)], 56);
    { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z); if (rr > .385 && Math.abs(y) < .062) { const th = Math.atan2(z, x), k = Math.sin(th * 34) > 0 ? 1 : 0; const f = (rr + .007 * (k - .5)) / rr; p.setXYZ(i, x * f, y, z * f); } } tg.computeVertexNormals(); }
    tg.rotateZ(Math.PI / 2); mesh(tg, '#14161d', w).castShadow = false;
    const rg = new T.LatheGeometry([V2(.2, -.055), V2(.258, -.058), V2(.262, -.04), V2(.242, -.03), V2(.242, .03), V2(.262, .04), V2(.258, .058), V2(.2, .055)], 40); rg.rotateZ(Math.PI / 2); mesh(rg, '#9aa3b6', w).castShadow = false;
    const hb = new T.CylinderGeometry(.06, .06, .14, 16); hb.rotateZ(Math.PI / 2); mesh(hb, '#2a2e3a', w).castShadow = false;
    for (let i = 0; i < 10; i++) { const s = new T.Mesh(roundBox(.035, .16, .022, .008, 2), M('#c3cad8')); const a = (i / 10) * TAU; s.position.set(0, Math.cos(a) * .13, Math.sin(a) * .13); s.rotation.x = -a; s.rotation.y = 0; s.rotation.z = 0; s.castShadow = false; w.add(s); s.rotation.set(-a, 0, 0); }
    const dg = new T.LatheGeometry([V2(.1, 0), V2(.175, 0), V2(.175, .008), V2(.1, .008)], 36); dg.rotateZ(Math.PI / 2); const dm = mesh(dg, '#8e96a8', w); dm.position.x = .07; dm.castShadow = false;
  }
  try {
    wheelBuild(bike.fw); wheelBuild(bike.rw);
    bike.g.traverse(o => {
      if (!o.isMesh || !o.geometry) return; const gt = o.geometry.type, pr = o.geometry.parameters;
      if (gt === 'BoxGeometry' && pr) { const mn = Math.min(pr.width, pr.height, pr.depth); if (mn >= .03) o.geometry = roundBox(pr.width, pr.height, pr.depth, Math.min(.07, mn * .34), 3); }
      else if (gt === 'CylinderGeometry' && pr && pr.radialSegments < 16) o.geometry = new T.CylinderGeometry(pr.radiusTop, pr.radiusBottom, pr.height, 18);
    });
    /* depósito con forma de gota: ancho adelante, afinado hacia el asiento */
    bike.g.traverse(o => { if (o.userData && o.userData.tank && o.geometry) { const g = new T.SphereGeometry(.3, 24, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), x = p.getX(i), t = (z + .3) / .6, k = .78 + .3 * Math.sin(Math.PI * clamp(t, 0, 1) * .85); p.setXYZ(i, x * k, y * (y > 0 ? .85 + .15 * t : 1) * k, z); } g.computeVertexNormals(); o.geometry = g; } });
  } catch (e) { console.error('moto realista', e); }
