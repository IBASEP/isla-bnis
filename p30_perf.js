  /* ================= p30 · rendimiento (paso 2 de realismo) =================
     Panel oculto (F3) · tres niveles de calidad (baja/media/alta) con elección automática y cambio en la pausa ·
     recorte por visión del bosque y la cordillera lejanos · mundos ocultos sin actualizar · liberar lo que no se usa.
     No toca controles, reglas, velocidades, escala ni colisiones. */
  const PERF = { on: false, lvl: 1, mode: 'auto', fps: 0, ms: 0, upd: 0, drw: 0, calls: 0, tris: 0, geos: 0, texs: 0, cut: 0, shared: 0, log: [] };
  (() => {
    const dpr = () => window.devicePixelRatio || 1;
    const LV = [
      { n: 'Baja', pr: () => Math.min(dpr(), 1) * (coarse ? .75 : .85), sh: 512, shE: 2, fo: .35 },
      { n: 'Media', pr: () => Math.min(dpr(), coarse ? 1 : 1.5), sh: coarse ? 512 : 1024, shE: 1, fo: .7 },
      { n: 'Alta', pr: () => Math.min(dpr(), 2), sh: coarse ? 1024 : 2048, shE: 1, fo: 1 }
    ];
    PERF.LV = LV;
    let fn = 0, tPrev = 0, tBeg = 0, tMid = 0, win = { t: 0, n: 0, dt: 0, up: 0, dr: 0 }, started0 = 0;

    /* ---------- recorte por visión: bosque y cordillera lejanos ---------- */
    const fr = new T.Frustum(), pm = new T.Matrix4(), sph = new T.Sphere();
    function cullFar() {
      camera.updateMatrixWorld(); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
      const L = LV[PERF.lvl]; let tri = 0, vis = 0;
      if (PERF.nocull) { for (let i = 0; i < FCH.length; i++) { FCH[i].im.visible = true; FCH[i].im.count = FCH[i].n; } for (let i = 0; i < FSEC.length; i++) FSEC[i].m.visible = true; return; }
      for (let i = 0; i < FCH.length; i++) { const c = FCH[i]; sph.center.copy(c.c); sph.radius = c.r; const v = fr.intersectsSphere(sph), n = Math.max(1, Math.round(c.n * L.fo)); c.im.visible = v; c.im.count = n; if (v) { vis++; tri += n * c.tri; } }
      for (let i = 0; i < FSEC.length; i++) { const s = FSEC[i]; sph.center.copy(s.c); sph.radius = s.r; s.m.visible = fr.intersectsSphere(sph); }
      PERF.cut = vis;
    }

    /* ---------- mundos ocultos: no se recalculan sus matrices ---------- */
    const NOOP = function () {};
    function skipHidden() {
      const ch = scene.children;
      for (let i = 0; i < ch.length; i++) {
        const c = ch[i]; if (c === hero || c.isLight || c.isCamera || (typeof bike !== 'undefined' && c === bike.g)) continue;
        if (!c.visible) { if (!c._sk) { c._sk = 1; c.updateMatrixWorld = NOOP; } }
        else if (c._sk) { c._sk = 0; delete c.updateMatrixWorld; c.updateMatrixWorld(true); }
      }
    }
    const rr = renderer.render.bind(renderer);
    renderer.render = function (s, c) {
      if (s === scene) {
        skipHidden(); if (W === W1) cullFar();
        const L = LV[PERF.lvl]; renderer.shadowMap.autoUpdate = L.shE === 1 || (++fn % L.shE) === 0;
      }
      return rr(s, c);
    };

    /* ---------- niveles de calidad ---------- */
    function apply(l) {
      PERF.lvl = l; const L = LV[l];
      renderer.setPixelRatio(L.pr()); resize();
      if (sun.shadow.mapSize.x !== L.sh) { sun.shadow.mapSize.set(L.sh, L.sh); sun.shadow.dispose(); sun.shadow.map = null; sun.shadow.mapPass = null; }
      renderer.shadowMap.needsUpdate = true;
      PERF.log.push(performance.now() | 0, L.n);
      paintQ();
    }
    PERF.set = m => { PERF.mode = m; try { localStorage.setItem('bnis.q', String(m)); } catch (e) {} if (m === 'auto') { A.phase = 'wait'; A.t0 = 0; A.drops = 0; apply(1); } else apply(+m); };

    /* ---------- elección automática por los primeros segundos ---------- */
    const A = { phase: 'wait', t0: 0, n: 0, buf: [], drops: 0, lastDrop: 0 };
    const mean = b => { const s = b.slice().sort((x, y) => x - y), k = Math.max(1, Math.floor(s.length * .9)); let t = 0; for (let i = 0; i < k; i++) t += s[i]; return t / k; };
    function autoStep(dt, now) {
      if (PERF.mode !== 'auto' || dt > 1000) return; dt = Math.min(dt, 250);
      if (A.phase === 'wait') { if (!A.t0) A.t0 = now; if (now - A.t0 > 1500) { A.phase = 'measure'; A.t0 = now; A.buf.length = 0; } return; }
      A.buf.push(dt);
      if (A.phase === 'measure' || A.phase === 'verify') {
        if (now - A.t0 < 2200 || (A.buf.length < 24 && now - A.t0 < 6000)) return;
        const fps = 1000 / mean(A.buf); A.buf.length = 0; A.t0 = now;
        if (A.phase === 'measure') {
          if (fps < 40) { if (PERF.lvl > 0) apply(PERF.lvl - 1); A.phase = PERF.lvl > 0 ? 'measure' : 'watch'; }
          else if (fps >= 57 && PERF.lvl < 2) { apply(PERF.lvl + 1); A.phase = 'verify'; }
          else A.phase = 'watch';
        } else { if (fps < 52) apply(PERF.lvl - 1); A.phase = 'watch'; }
        return;
      }
      /* vigilancia: si más adelante va muy mal, baja un nivel (hasta 2 veces) */
      if (now - A.t0 > 4000 && A.buf.length > 40) { const fps = 1000 / mean(A.buf); A.buf.length = 0; A.t0 = now; if (fps < 24 && PERF.lvl > 0 && A.drops < 2 && now - A.lastDrop > 6000) { A.drops++; A.lastDrop = now; apply(PERF.lvl - 1); } }
    }

    /* ---------- gancho del bucle ---------- */
    let lastW = null, dedupDone = 0;
    window.__perfB = function () {
      const now = performance.now(); if (!started0) started0 = now;
      const dt = tPrev ? now - tPrev : 16.7; tPrev = now; tBeg = now;
      if (dt < 1000) { win.n++; win.dt += dt; }
      autoStep(dt, now);
      if (W !== lastW) { const prev = lastW; lastW = W; if (prev && prev !== W1) releaseLater(prev); }
      if (!dedupDone && now - started0 > 2500) { dedupDone = 1; try { dedupe(); } catch (e) {} }
    };
    window.__perfM = function () { tMid = performance.now(); win.up += tMid - tBeg; };
    window.__perfE = function () {
      const now = performance.now(); win.dr += now - tMid;
      if (now - win.t >= 500) {
        if (win.n) { PERF.ms = win.dt / win.n; PERF.fps = 1000 / PERF.ms; PERF.upd = win.up / win.n; PERF.drw = win.dr / win.n; }
        win.t = now; win.n = 0; win.dt = 0; win.up = 0; win.dr = 0;
        const I = renderer.info; PERF.calls = I.render.calls; PERF.tris = I.render.triangles; PERF.geos = I.memory.geometries; PERF.texs = I.memory.textures;
        if (PERF.on) paintPanel();
      }
    };

    /* ---------- updateWorld: en otro mundo se actualiza a baja frecuencia, con el tiempo acumulado ---------- */
    let acc = 0, k6 = 0;
    window.__perfW = function (dt, t) { if (W === W1) { acc = 0; k6 = 0; updateWorld(dt, t); return; } acc += dt; if (++k6 % 6 === 0) { updateWorld(acc, t); acc = 0; } };

    /* ---------- liberar lo que no se usa: al salir de un mundo, sus geometrías y texturas se sueltan de la GPU (se vuelven a subir solas si regresas) ---------- */
    function groupOf(w) { return w === W2 ? w2g : (w && w.grp) || null; }
    function releaseLater(prev) {
      const g = groupOf(prev); if (!g) return;
      setTimeout(() => {
        if (W === prev || g.visible) return;
        const gs = new Set(), ts = new Set();
        g.traverse(o => { if (o.geometry) gs.add(o.geometry); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { for (const k in m) { const v = m[k]; if (v && v.isTexture && v.image && (v.image instanceof HTMLCanvasElement || v.image instanceof HTMLImageElement)) ts.add(v); } }); });
        gs.forEach(x => { try { x.dispose(); } catch (e) {} }); ts.forEach(x => { try { x.dispose(); } catch (e) {} });
        PERF.released = (PERF.released || 0) + gs.size + ts.size;
      }, 2500);
    }

    /* ---------- unir lo repetido: las figuras idénticas comparten una sola geometría ---------- */
    function dedupe() {
      const OK = { BoxGeometry: 1, SphereGeometry: 1, CylinderGeometry: 1, IcosahedronGeometry: 1, TorusGeometry: 1, ConeGeometry: 1, PlaneGeometry: 1, CircleGeometry: 1, RingGeometry: 1, OctahedronGeometry: 1, DodecahedronGeometry: 1, TetrahedronGeometry: 1, CapsuleGeometry: 1 };
      const buckets = new Map(); let shared = 0;
      const hash = g => { const a = g.attributes.position.array; let h = 2166136261 ^ a.length; const u = new Uint32Array(a.buffer, a.byteOffset, a.length); for (let i = 0; i < u.length; i += Math.max(1, u.length / 96 | 0)) h = Math.imul(h ^ u[i], 16777619); return g.type + '|' + a.length + '|' + (g.index ? g.index.count : 0) + '|' + h; };
      const same = (a, b) => { if (a.attributes.position.array.length !== b.attributes.position.array.length) return false; const x = a.attributes.position.array, y = b.attributes.position.array; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; if (!!a.index !== !!b.index) return false; if (a.index) { const p = a.index.array, q = b.index.array; if (p.length !== q.length) return false; for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) return false; } return true; };
      scene.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
        const g = o.geometry; if (!g || !OK[g.type] || !g.attributes.position || g.attributes.position.count > 6000 || g.groups.length > 1) return;
        const k = hash(g); let list = buckets.get(k); if (!list) buckets.set(k, list = []);
        for (let i = 0; i < list.length; i++) { const c = list[i]; if (c === g) return; if (same(c, g)) { o.geometry = c; try { g.dispose(); } catch (e) {} shared++; return; } }
        list.push(g);
      });
      PERF.shared = shared;
    }

    /* ---------- panel F3 ---------- */
    const pn = document.createElement('div'); pn.id = 'perfPanel'; pn.hidden = true; pn.setAttribute('aria-hidden', 'true');
    { const st = document.createElement('style'); st.textContent = '#perfPanel{position:fixed;z-index:70;right:max(8px,env(safe-area-inset-right,0px));top:calc(70px + env(safe-area-inset-top,0px));margin:0;padding:6px 9px;font:600 12px/1.45 ui-monospace,Menlo,Consolas,monospace;color:#d8ffe0;background:rgba(8,14,10,.78);border:1px solid rgba(160,255,180,.45);border-radius:8px;white-space:pre;pointer-events:none}#perfPanel[hidden]{display:none}'
      + '#qSel{margin:12px 0 4px;text-align:center}#qSel b{display:block;margin-bottom:6px}#qSel .qr{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}#qSel button{font:700 13px var(--body,system-ui);padding:6px 12px;border:2px solid var(--ink,#14213d);border-radius:999px;background:var(--paper,#fff8e7);color:var(--ink,#14213d);cursor:pointer}#qSel button[aria-pressed=true]{background:var(--ink,#14213d);color:var(--paper,#fff8e7)}#qSel small{display:block;margin-top:6px;font-size:12px;opacity:.75}'; document.head.appendChild(st); }
    document.body.appendChild(pn);
    const kf = n => n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(1) + ' k' : String(n);
    function paintPanel() {
      pn.textContent = 'FPS ' + PERF.fps.toFixed(0) + '   ' + PERF.ms.toFixed(1) + ' ms/cuadro\nactualizar ' + PERF.upd.toFixed(1) + ' ms · dibujar ' + PERF.drw.toFixed(1) + ' ms\nllamadas de dibujo ' + PERF.calls + '\ntriángulos ' + kf(PERF.tris) + '\ngeometrías ' + PERF.geos + ' · texturas ' + PERF.texs + '\ncalidad ' + LV[PERF.lvl].n + (PERF.mode === 'auto' ? ' (auto)' : '') + ' · ' + renderer.getPixelRatio().toFixed(2) + 'x';
    }
    addEventListener('keydown', e => { if (e.code === 'F3' || e.key === 'F3') { e.preventDefault(); PERF.on = !PERF.on; pn.hidden = !PERF.on; if (PERF.on) paintPanel(); } });

    /* ---------- selector de calidad en la pausa ---------- */
    const qs = document.createElement('div'); qs.id = 'qSel';
    qs.innerHTML = '<b>Calidad gráfica</b><div class="qr"><button type="button" data-q="auto">Auto</button><button type="button" data-q="0">Baja</button><button type="button" data-q="1">Media</button><button type="button" data-q="2">Alta</button></div><small id="qNow"></small>';
    { const pb = document.querySelector('#pauseOv .pb'), go = document.getElementById('pzGo'); if (pb && go) pb.insertBefore(qs, go); }
    qs.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-q]'); if (!b) return; PERF.set(b.dataset.q === 'auto' ? 'auto' : +b.dataset.q); try { rr(scene, camera); } catch (er) {} });
    function paintQ() { qs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.q === String(PERF.mode)))); const q = qs.querySelector('#qNow'); if (q) q.textContent = 'Ahora: ' + LV[PERF.lvl].n + (PERF.mode === 'auto' ? ' (automática)' : ''); }

    /* ---------- arranque ---------- */
    let m0 = 'auto'; try { const v = localStorage.getItem('bnis.q'); if (v === '0' || v === '1' || v === '2') m0 = +v; } catch (e) {}
    PERF.mode = m0; apply(m0 === 'auto' ? 1 : m0);
  })();
