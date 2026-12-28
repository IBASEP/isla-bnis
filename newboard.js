  const SPOTS = [];
  function pickSpot(a0, radii) { for (let a = a0, tr = 0; tr < 160; a += .2, tr++) { for (const r of radii) { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (freeSpot(x, z, 7) && !circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 3.6) && !SPOTS.some(s => Math.hypot(s.x - x, s.z - z) < 11) && Math.hypot(x - pkSign.x, z - pkSign.z) > 9) return [x, z]; } } return [Math.cos(a0) * radii[0], Math.sin(a0) * radii[0]]; }
  const board = (() => {
    const [bx, bz] = pickSpot(PK.th0 + Math.PI * .72, [32, 31, 30, 33]), g = new T.Group(); g.position.set(bx, 0, bz); g.rotation.y = Math.atan2(-bx, -bz); scene.add(g);
    const cvB = document.createElement('canvas'); cvB.width = 760; cvB.height = 1040; const tex = new T.CanvasTexture(cvB); tex.anisotropy = 4;
    [-1, 1].forEach(s => { cyl(.2, .24, 6.0, '#35435f', g, s * 3.55, 3.0, -.1, 10); });
    box(7.4, 9.0, .45, '#14213d', g, 0, 7.0, 0); box(6.9, 8.5, .1, '#ffc21a', g, 0, 7.0, .27);
    const pn = new T.Mesh(new T.PlaneGeometry(6.4, 8.76), new T.MeshBasicMaterial({ map: tex })); pn.position.set(0, 7.0, .34); g.add(pn);
    const lb = pill('Ranking de recolectores', '#ffc21a'); lb.position.set(0, 12.4, 0); lb.scale.set(5.6, 1.6, 1); g.add(lb);
    circles.push({ x: bx, z: bz, r: 1.1 }); SPOTS.push({ id: '__rank', x: bx, z: bz, r: 7.5, label: 'Ver ranking' });
    return { g, cv: cvB, tex, x: bx, z: bz };
  })();
  function drawBoard() {
    const c = board.cv, x = c.getContext('2d'), w = c.width; x.fillStyle = '#16204a'; x.fillRect(0, 0, w, c.height);
    x.fillStyle = '#ffc21a'; x.fillRect(0, 0, w, 130); x.fillStyle = '#14213d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 64px Fredoka, Figtree, sans-serif'; x.fillText('RECOLECTORES', w / 2, 56); x.font = '600 26px Figtree, sans-serif'; x.fillText('las ' + BYTES_TOTAL + ' hojas · del más reciente al más antiguo', w / 2, 102);
    for (let i = 0; i < 20; i++) { const y = 140 + i * 42; x.fillStyle = i % 2 ? '#1d2a5e' : '#233372'; x.fillRect(22, y, w - 44, 38); const it = rankItems[i]; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 26px Fredoka, Figtree, sans-serif'; x.fillStyle = it ? '#ffd23f' : '#5a679c'; x.fillText(String(i + 1).padStart(2, '0'), 40, y + 20); x.font = '600 26px Figtree, sans-serif'; x.fillStyle = it ? '#ffffff' : '#5a679c'; x.fillText(it ? String(it.name).slice(0, 20) : '· · ·', 100, y + 20); if (it) { x.textAlign = 'right'; x.fillStyle = '#9fb0ff'; x.fillText(fmtDate(it.t), w - 40, y + 20); } }
    if (!rankItems.length) { x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '600 28px Figtree, sans-serif'; x.fillText('Sé el primero: junta las ' + BYTES_TOTAL + ' hojas', w / 2, 1012); }
    board.tex.needsUpdate = true;
  }
  drawBoard(); loadRank();
