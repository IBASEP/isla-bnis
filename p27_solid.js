  /* =====================================================================
     RONDA P7: colisiones automáticas. Recorre cada mundo, detecta objetos altos que están en el suelo y no tienen colisión
     (cajas, bloques, torres de ductos, postes, rocas…) y les agrega círculos sólidos. Ignora nubes, techos altos, anillos,
     portales y todo lo que se mueve.
     ===================================================================== */
  {
    const DONE = {}; const NEGH = -1e5;
    const FLAT = /^(Plane|Circle|Ring|Torus|Sprite|Shape|Extrude|Tube|Lathe)/;
    function rootOf(Wd) { return Wd === W1 ? scene : (Wd.grp || (Wd === W2 ? w2g : null)); }
    function others(o) { for (const k in WORLDS) { const w = WORLDS[k]; if (w.grp && w.grp === o) return true; } return o === w2g; }
    function covered(Wd, x, z, ty) {
      for (const c of Wd.circles) { const dx = x - c.x, dz = z - c.z, r = c.r + .15; if (dx * dx + dz * dz < r * r) return true; }
      for (const p of Wd.plats) { try { if (p.hit(x, z)) { const tp = p.hz ? p.lh : p.top; if (ty === undefined || Math.abs(tp - ty) < .9) return true; } } catch (e) { } }
      return false;
    }
    function collect(Wd) {
      const root = rootOf(Wd); if (!root) return []; const out = [], bb = new T.Box3(), pg = new Set(); PORTALS.forEach(p => pg.add(p.g));
      const skip = o => { let p = o; while (p) { if (p === hero || pg.has(p) || (p.userData && p.userData.nosolid)) return true; if (p !== root && p.parent === scene && others(p) && Wd === W1) return true; p = p.parent; } return false; };
      root.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.visible) return;
        let v = true, p = o; while (p) { if (!p.visible) { v = false; break; } p = p.parent; } if (!v) return;
        const gt = o.geometry.type || ''; if (FLAT.test(gt)) return; const m = o.material; if (m && (m.depthWrite === false || (m.transparent && m.opacity < .6))) return;
        if (skip(o)) return;
        bb.setFromObject(o); const sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z, sy = bb.max.y - bb.min.y; if (!isFinite(sx + sy + sz)) return;
        if (sy < 1 || Math.max(sx, sz) < .5 || Math.max(sx, sz) > 60) return;
        const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; let g; try { g = Wd.ground(cx, cz); } catch (e) { return; } if (!(g > NEGH) || g < -50) return;
        if (bb.min.y > g + 1.2 || bb.max.y < g + 1) return;
        out.push({ o, cx, cz, sx, sz, sy, y0: bb.min.y, ty: bb.max.y });
      });
      return out;
    }
    function addCircles(Wd, B) {
      const mn = Math.min(B.sx, B.sz), mx = Math.max(B.sx, B.sz), res = [];
      if (mx / mn < 1.7) res.push([B.cx, B.cz, Math.max(.45, mx / 2 * .85)]);
      else { const r = Math.max(.45, mn / 2), step = r * 1.5, n = Math.min(14, Math.max(2, Math.ceil((mx - 2 * r) / step) + 1)), along = B.sx >= B.sz; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - .5) * (mx - 2 * r); res.push([B.cx + (along ? t : 0), B.cz + (along ? 0 : t), r]); } }
      let k = 0;
      res.forEach(c => {
        if (covered(Wd, c[0], c[1], B.ty)) return;
        /* no cerrar el paso a lugares de interacción, portales ni al punto de aparición */
        const keep = [].concat((Wd.spots || []).map(s => [s.x, s.z, (s.r || 2) * .6]), PORTALS.filter(p => p.w === Wd).map(p => [p.x, p.z, 3.2]), Wd.spawn ? [[Wd.spawn[0], Wd.spawn[1], 3]] : []);
        if (keep.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < c[2] + q[2])) return;
        Wd.circles.push({ x: c[0], z: c[1], r: c[2], auto: true }); k++;
      });
      return k;
    }
    function process(Wd, id) {
      const a = collect(Wd); let added = 0;
      setTimeout(() => {
        const b = collect(Wd), map = new Map(); a.forEach(q => map.set(q.o, q));
        b.sort((u, v) => v.sx * v.sz - u.sx * u.sz).forEach(q => { const p = map.get(q.o); if (!p) return; if (Math.hypot(p.cx - q.cx, p.cz - q.cz) > .6 || Math.abs(p.y0 - q.y0) > .6) return; if (covered(Wd, q.cx, q.cz, q.ty) && covered(Wd, q.cx + q.sx * .3, q.cz, q.ty) && covered(Wd, q.cx - q.sx * .3, q.cz, q.ty) && covered(Wd, q.cx, q.cz + q.sz * .3, q.ty) && covered(Wd, q.cx, q.cz - q.sz * .3, q.ty)) return; added += addCircles(Wd, q); });
        Wd.autoSolid = added; DONE[id] = 2;
      }, 1400);
    }
    window.AUTOSOLID = { DONE, collect, covered, addCircles };
    setInterval(() => { const id = W.id || 'isla'; if (DONE[id] || paused) return; const stay = (DONE['_t' + id] = (DONE['_t' + id] || 0) + 1); if (stay < 3) return; DONE[id] = 1; try { process(W, id); } catch (e) { console.error('autoSolid ' + id, e.message); } }, 1000);
  }
