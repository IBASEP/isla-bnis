import pathlib, re
src = pathlib.Path('isla-v2-backup.html').read_text()
s = src
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (s.count(a), a[:70])
    s = s.replace(a, b)
rd = lambda n: pathlib.Path(n).read_text()

# ---------- CSS ----------
rep("#places{position:fixed;", "#places,#chars{position:fixed;")
rep("#places[hidden]{display:none}", "#places[hidden],#chars[hidden]{display:none}")
rep("#places button{", "#places button,#chars button{")
rep("#places button:hover{", "#places button:hover,#chars button:hover{")
rep("#places i{", "#places i,#chars i{")
rep("#places kbd{", "#places kbd,#chars kbd{")
rep("#stars svg{width:20px;height:20px;flex:none}", "#stars svg,#bytes svg{width:20px;height:20px;flex:none}\n#chars{min-width:260px}\n#chars span{display:grid;line-height:1.15}\n#chars small{font:500 12px var(--body);color:var(--soft)}")
rep("  #places{top:calc(max(12px,env(safe-area-inset-top,0px)) + 118px);right:auto;left:max(12px,env(safe-area-inset-left,0px))}",
    "  #places,#chars{top:calc(max(12px,env(safe-area-inset-top,0px)) + 118px);right:auto;left:max(12px,env(safe-area-inset-left,0px))}")
rep("body.panel-open .tl,body.panel-open .tr,body.panel-open #places{display:none}", "body.panel-open .tl,body.panel-open .tr,body.panel-open #places,body.panel-open #chars{display:none}")
rep("@media (prefers-reduced-motion:reduce)", """#modal{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(20,33,61,.5)}
#modal[hidden]{display:none}
.mbox{position:relative;width:min(500px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:var(--paper);border:3px solid var(--ink);border-radius:22px;box-shadow:0 6px 0 var(--ink);padding:22px 20px 20px;animation:pin .28s cubic-bezier(.2,1.3,.4,1)}
.mbox .x{position:absolute;top:12px;right:12px}
.mbox h2{margin:10px 52px 10px 0;font:700 clamp(24px,5vw,30px)/1.1 var(--display);text-wrap:balance}
.mbox p{margin:0 0 12px;text-wrap:pretty}
.mrow{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.stars{display:flex;gap:6px;margin:6px 0 10px}
.stars button{width:48px;height:48px;border:3px solid var(--ink);border-radius:12px;background:#fff;color:#fff;cursor:pointer;display:grid;place-content:center;box-shadow:0 3px 0 var(--ink);padding:0}
.stars button svg{width:26px;height:26px}
.stars button.on{background:var(--yellow);color:#ffc21a}
.rate textarea{width:100%;font:500 15px var(--body);color:var(--ink);background:#fff;border:3px solid var(--ink);border-radius:10px;padding:8px 10px;resize:vertical}
.note{font-size:13px;color:var(--soft);margin:8px 0 0}
.clist{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:8px}
.clist li{display:grid;gap:2px;border:2px dashed #8b97b0;border-radius:12px;padding:8px 12px;background:#fff;color:var(--soft)}
.clist li.got{border:2px solid var(--ink);background:var(--mint);color:var(--ink)}
.clist b{font:700 14px var(--display)}
.clist span{font-size:14px}
#fade{position:fixed;inset:0;z-index:70;background:#fff;opacity:0;pointer-events:none;transition:opacity .4s}
#fade.on{opacity:1}
@media (prefers-reduced-motion:reduce)""")

# ---------- HTML ----------
rep('</svg><span>Commits <b id="starN" style="font-size:16px">0 / 7</b></span></div>',
    '</svg><span>Commits <b id="starN" style="font-size:16px">0 / 7</b></span></div>\n  <div class="chip" id="bytes"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#ffd23f" stroke="#14213d" stroke-width="2.4"/><path d="M8.5 12h7M12 8.5v7" stroke="#14213d" stroke-width="2.2" stroke-linecap="round"/></svg><span>Bytes <b id="bytesN" style="font-size:16px">0 / 0</b></span></div>')
rep('<button class="btn" id="btnTod" type="button">Día</button>',
    '<button class="btn" id="btnChar" type="button" aria-expanded="false" aria-controls="chars">Personaje</button>\n  <button class="btn" id="btnCol" type="button">Colección</button>\n  <button class="btn" id="btnTod" type="button">Día</button>')
rep('<div id="places" hidden></div>', '<div id="places" hidden></div>\n<div id="chars" hidden></div>')
rep('<div id="joy" aria-hidden="true"><i></i></div>', '<div id="joy" aria-hidden="true"><i></i></div>\n<div id="modal" hidden role="dialog" aria-modal="true" aria-labelledby="mTitleHid"><div class="mbox"><button class="x" id="mClose" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#14213d" stroke-width="3" stroke-linecap="round"/></svg></button><div id="mBody"></div></div></div>\n<div id="fade"></div>')

# ---------- hero ----------
a = s.index("  /* --- personaje --- */")
b = s.index("  /* ================= LUGARES ================= */")
s = s[:a] + rd('p1_hero.js') + "\n" + s[b:]

# ---------- game blocks (antes de la sección de entrada) ----------
m = "  /* ================= Entrada, cámara y bucle ================= */"
assert s.count(m) == 1
cam_line = "  const cam = { yaw: .45, pitch: .98, zoom: 1, px: 0, pz: 5.5, f: 0 };"
game = rd('p2_world.js') + "\n" + rd('p3_pets.js') + "\n" + rd('p4_bike.js') + "\n" + rd('p5_w2.js')
s = s.replace(m, game + "\n" + m)
# parte que usa keys/jv/cam se coloca tras su declaración
rep(cam_line, "  const cam = { yaw: .45, pitch: .98, zoom: 1, px: 0, pz: 5.5, f: 0, py: 0 };")
rep("  const jv = { x: 0, y: 0 };", "  const jv = { x: 0, y: 0 };\n" + rd('p6_game.js'))

# jump
a = s.index("  function jump() {"); b = s.index("\n", a)
s = s[:a] + "  function jump() { if (quickOn || paused || modalOpen || player.warp) return; if (player.riding) { if (!player.air) { player.vy = 9; player.air = true; burst(V(player.x, player.y + .2, player.z), 6, 3); } return; } if (!player.air || player.jumps < 2) { player.vy = player.air ? 8.6 : 10.2; player.air = true; player.jumps++; burst(V(player.x, player.y + .15, player.z), player.jumps > 1 ? 10 : 6, 2.2); } }" + s[b:]

# interact
rep("  function interact(id) {\n    const z = zones[id]; if (!z) return;", "  function interact(id) {\n    if (id === '__bike') { mount(); return; } if (id === '__down') { dismount(); return; }\n    const z = zones[id]; if (!z) return;")
# goZone / goPlaza
rep("  function goZone(id) {\n    const z = zones[id];", "  function goZone(id) {\n    if (W !== W1) { warpTo('w1'); return; } if (player.riding) dismount();\n    const z = zones[id];")
rep("  function goPlaza() { closePanel();", "  function goPlaza() { if (W !== W1) { warpTo('w1'); return; } if (player.riding) dismount(); closePanel();")

# menus
rep("bp.addEventListener('click', () => setPl(pl.hidden));", "bp.addEventListener('click', () => { setCh(false); setPl(pl.hidden); });")
rep("  /* teclado */", """  const chm = $('#chars'), bch = $('#btnChar');
  chm.innerHTML = CHARS.map((c, i) => '<button type="button" data-i="' + i + '"><i style="background:' + c.dot + '"></i><span>' + c.name + '<small>' + c.sub + '</small></span>' + (i === 0 ? '<kbd>C</kbd>' : '') + '</button>').join('');
  const setCh = on => { chm.hidden = !on; bch.setAttribute('aria-expanded', String(on)); if (on) setPl(false); };
  bch.addEventListener('click', () => setCh(chm.hidden));
  chm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setCh(false); setChar(+b.dataset.i); cv.focus({ preventScroll: true }); });
  $('#btnCol').addEventListener('click', () => { setCh(false); setPl(false); showCollection(); });
  try { const ci = +localStorage.getItem('isla-char'); if (ci >= 0 && ci < CHARS.length) setChar(ci, true); else setChar(0, true); } catch (e) { setChar(0, true); }

  /* teclado */""")
rep("    if (quickOn || e.ctrlKey || e.metaKey || e.altKey) return;\n    if (e.code === 'Escape') { if (!pl.hidden) setPl(false); else closePanel(); return; }",
    "    if (quickOn || e.ctrlKey || e.metaKey || e.altKey) return;\n    if (modalOpen) { if (e.code === 'Escape') closeModal(); return; }\n    if (e.code === 'Escape') { if (!pl.hidden) setPl(false); else if (!chm.hidden) setCh(false); else closePanel(); return; }")
rep("    const k = mapK[e.code]; if (k) { keys[k] = 1; e.preventDefault(); return; }\n    if (e.target.closest && e.target.closest('button,a')) return;",
    "    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { keys.run = 1; return; }\n    const k = mapK[e.code]; if (k) { keys[k] = 1; e.preventDefault(); return; }\n    if (e.target.closest && e.target.closest('button,a')) return;")
rep("    else if (e.code === 'KeyT') setTod((todIdx + 1) % 3);", "    else if (e.code === 'KeyT') setTod((todIdx + 1) % 3);\n    else if (e.code === 'KeyC') setChar((charIdx + 1) % CHARS.length);\n    else if (e.code === 'KeyF') dismount();")
# canvas pointer
rep("cv.setPointerCapture(e.pointerId); setPl(false); });", "cv.setPointerCapture(e.pointerId); setPl(false); setCh(false); });")
rep("if (drag.moved) { cam.yaw -=", "if (drag.moved) { lastDragT = performance.now(); cam.yaw -=")
rep("    rc.setFromCamera(ndc(e.clientX, e.clientY), camera); const p = V(0, 0, 0);\n    if (rc.ray", "    if (player.riding || W !== W1) return;\n    rc.setFromCamera(ndc(e.clientX, e.clientY), camera); const p = V(0, 0, 0);\n    if (rc.ray")
rep("const z = zoneAt(e.clientX, e.clientY); if (z) { goZone(z); return; }", "const z = W === W1 ? zoneAt(e.clientX, e.clientY) : null; if (z) { goZone(z); return; }")

# movimiento
a = s.index("  /* sistema de movimiento */"); b = s.index("  function resize()")
s = s[:a] + rd('p7_move.js') + "\n" + s[b:]

# updateWorld: commits + prompt + hello
a = s.index("    commits.forEach(c => {"); b = s.index("\n", a)
newc = """    commits.forEach((c, i) => { if (c.got) return; c.m.rotation.y = t * 2 + c.ph; c.m.position.y = 1.4 + Math.sin(t * 2.4 + c.ph) * .22; c.rg.scale.setScalar(1 + Math.sin(t * 3 + c.ph) * .1); if (W === W1 && Math.hypot(player.x - c.x, player.z - c.z) < 1.35 && player.y < 2.6) { c.got = true; scene.remove(c.m); scene.remove(c.rg); found++; $('#starN').textContent = found + ' / ' + TOTAL; burst(V(c.x, 1.4, c.z), 18, 5); if (found >= TOTAL) { toast('¡Encontraste los 7 commits! Revisa tu insignia en la cabaña.'); burst(V(player.x, 2, player.z), 50, 8); } else { toast('Commit ' + found + '/' + TOTAL + ' · ' + COMMITS[i][0]); if (found === 3) setTimeout(() => toast('Se escucha un ronroneo detrás de la bóveda…'), 3000); if (found === 5) setTimeout(() => toast('Algo color mostaza se asoma en las plataformas altas…'), 3000); } } });"""
s = s[:a] + newc + s[b:]
rep("hello.visible = Math.hypot(player.x, player.z) < 14;", "hello.visible = W === W1 && Math.hypot(player.x, player.z) < 14;")
a = s.index("    let best = null, bd = 1e9; zoneList.forEach"); b = s.index("    if (curPanel) { const z = zones[curPanel];")
newp = """    let best = null, bd = 1e9; if (W === W1) zoneList.forEach(z => { const d = Math.hypot(player.x - z.ax, player.z - z.az); if (d < z.ar && d < bd) { bd = d; best = z; } });
    let cand = best ? { id: best.id, label: 'Ver ' + CONTENT[best.id].name } : null;
    if (!cand) { if (player.riding) cand = { id: '__down', label: 'Bajar de la moto' }; else if (bike.world === W && Math.hypot(player.x - bike.x, player.z - bike.z) < 2.7 && Math.abs(player.y - bike.y) < 2.2) cand = { id: '__bike', label: 'Subir a la moto' }; }
    if ((cand && cand.id) !== (near && near.id)) { near = cand; if (cand && !curPanel) { promptBtn.innerHTML = '<kbd>E</kbd> ' + cand.label; live.textContent = cand.label + '. Pulsa E.'; } }
    promptBtn.hidden = !near || !!curPanel || modalOpen;
"""
s = s[:a] + newp + s[b:]
rep("    if (curPanel) { const z = zones[curPanel]; if (Math.hypot(player.x - z.ax, player.z - z.az) > z.ar + 5) closePanel(); }", "    if (curPanel) { const z = zones[curPanel]; if (W !== W1 || Math.hypot(player.x - z.ax, player.z - z.az) > z.ar + 5) closePanel(); }")
# updateGame antes de engine
rep("  /* ganchos del panel hacia el mundo */", rd('p8_update.js') + "\n  /* ganchos del panel hacia el mundo */")
# loop
rep("    movePlayer(dt); animHero(t); updateCam(dt); updateWorld(dt, t); stepTod(dt);", "    updPlats(t); movePlayer(dt); updateGame(dt, t); animHero(t); updateCam(dt); updateWorld(dt, t); stepTod(dt);")
# ayuda
rep("'Joystick para moverte (al tope corres) y botón Salto. Toca un lugar del mapa para ir. Hay 7 commits escondidos.'", "'Joystick para moverte (al tope corres) y botón Salto. Sube por las plataformas del borde. Hay commits, bytes y 2 secretos.'")
rep("'WASD o flechas para moverte, Shift corre, Espacio salta (doble salto). Arrastra para girar. Hay 7 commits escondidos.'", "'WASD mueve, Shift corre, Espacio salta (x2). Sube por las plataformas del borde de la isla. Hay commits, bytes y 2 secretos.'")
# fix: applyWorld al arrancar
rep("  setTod(0, true);\n", "  setTod(0, true); applyWorld();\n")
pathlib.Path('isla-bnis.html').write_text(s)
print('listo', len(s))
