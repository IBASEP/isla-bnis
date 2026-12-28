  /* =====================================================================
     RONDA P: ajustes de interfaz (botón de contacto, cartel de versión, portal de regreso), textos
     ===================================================================== */
  /* ---------- botón Contacto: más grande y debajo del título (no es parte de lo jugable) ---------- */
  { const st = document.createElement('style'); st.textContent = '@media (min-width:641px){.tl #btnContact{display:inline-flex!important;align-self:flex-start;align-items:center;min-height:60px;padding:0 30px;font:700 22px var(--display);border-width:3px;border-radius:18px;background:#4cc9f0;color:#14213d;box-shadow:0 5px 0 var(--ink)}.tl #btnContact:hover{background:#8fe3fb}}'; document.head.appendChild(st);
    const bc = document.getElementById('btnContact'), tl = document.querySelector('.hud.tl'); if (bc && tl) { const c0 = tl.querySelector('.chip'); if (c0) tl.insertBefore(bc, c0.nextSibling); else tl.appendChild(bc); } }

  /* ---------- volver al mapa anterior: el portal queda detrás de donde apareces ---------- */
  [[WM, W2], [WE, WM], [WU, WE], [WB, WU]].forEach(([Wn, prev]) => {
    const sp = Wn.spawn, y = Wn.yaw === undefined ? Math.PI : Wn.yaw;
    mkPortal(Wn, sp[0] - Math.sin(y) * 14, sp[2] - Math.cos(y) * 14, prev.id, 'Volver · ' + prev.name, '#8b7bff', '#1fe0ff', { yaw: y });
  });
  { const W3x = WORLDS.carrera, sp = W3x.spawn, y = W3x.yaw; mkPortal(W3x, sp[0] - Math.sin(y) * 14, sp[2] - Math.cos(y) * 14, 'isla', 'Volver a la pista', '#8b7bff', '#1fe0ff', { yaw: y }); }

  /* ---------- cartel de versión en el cerro de "Mi historia" (se actualiza en cada entrega) ---------- */
  const BNIS_VER = { v: '1.25', dias: 17, desde: '26 de noviembre de 2026', fecha: '12 dic 2026' };
  { const vs = WH.verSpot, px = vs.x, pz = vs.z;
    const gy = WH.ground(px, pz), g = new T.Group(); g.position.set(px, gy, pz); g.rotation.y = vs.yaw; g.scale.setScalar(.42); WH.grp.add(g);
    const tx = ctex(1024, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#14213d'; rr(x, 4, 4, w - 8, h - 8, 54); x.fill(); x.fillStyle = '#ffd23f'; rr(x, 22, 22, w - 44, h - 44, 40); x.fill(); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = F(104, 700); x.fillText('ISLA BNIS', w / 2, 118); x.font = F(150, 700); x.fillText('versión ' + BNIS_VER.v, w / 2, 262); x.font = F(46, 600); x.fillText(BNIS_VER.dias + ' días de trabajo · desde el 26 nov', w / 2, 388); x.font = F(36, 500); x.fillText('actualizada el ' + BNIS_VER.fecha, w / 2, 442); });
    [-1, 1].forEach(sd => cyl(.3, .36, 15, '#35435f', g, sd * 7.2, 5.5, 0, 8)); box(16.6, 8.6, .6, '#14213d', g, 0, 11.2, 0); plane(16, 8, tx, g, 0, 11.2, .33); }
