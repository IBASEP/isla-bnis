# ---------- Ronda I ----------
# C: sólo recorre los trajes desbloqueados
R("else if (e.code === 'KeyC') setChar((charIdx + 1) % CHARS.length);",
  "else if (e.code === 'KeyC') { let nx = charIdx; for (let k = 1; k <= CHARS.length; k++) { const j = (charIdx + k) % CHARS.length; if (PROG.unl[CHARS[j].id]) { nx = j; break; } } if (nx !== charIdx) setChar(nx); else toast('Aún no tienes otros personajes: desbloquéalos jugando'); }", 1)
R("(i === 0 ? '<kbd>C</kbd>' : ok ? '' : '<kbd>🔒</kbd>')", "(ok ? '' : '<kbd>🔒</kbd>')", 1)
# pausa de audio: sigue al reloj
R("idlePoseSafe(dt, t); trickVis();", "idlePoseSafe(dt, t); showPose(dt, t); trickVis();", 1)
# ---- ganchos de sonido ----
R("if (player.air) player.flipT = .55; player.vy = player.air ? 9.4 : 11.8;", "if (player.air) player.flipT = .55; sfx(player.air ? 'salto2' : 'salto1'); player.vy = player.air ? 9.4 : 11.8;", 1)
R("c.got = true; bytes++; burst(V(c.x, c.y, c.z), 4, 2.5);", "c.got = true; sfx('hoja'); bytes++; burst(V(c.x, c.y, c.z), 4, 2.5);", 1)
R("c.got = true; scene.remove(c.m); scene.remove(c.rg); found++; $('#starN')", "c.got = true; sfx('perno'); scene.remove(c.m); scene.remove(c.rg); found++; $('#starN')", 1)
R("n.got = true; notesGot++; setNotes(); burst(V(n.x, yy, n.z), 14, 4);", "n.got = true; sfx('nota'); notesGot++; setNotes(); burst(V(n.x, yy, n.z), 14, 4);", 1)
R("TR.crash = 1.7; dismount(); player.freeze = true;", "TR.crash = 1.7; sfx('caida'); dismount(); player.freeze = true;", 1)
R("p.found = true; p.mode = 'follow'; p.mk.g.rotation.set(0, p.yaw, 0);", "p.found = true; sfx(p.id === 'gato' ? 'shushu' : 'mostaza'); p.mode = 'follow'; p.mk.g.rotation.set(0, p.yaw, 0);", 1)
R("<title>Isla BNIS</title>\n", "<title>Isla BNIS</title>\n<meta name=\"claude:search\" content=\"Mini mundo 3D en el navegador: una isla flotante de juguete donde caminas, saltas y andas en moto para conocer proyectos de software, un mundo de música con escenario, una obra en construcción, un acortador de URLs, una bóveda de memoria y una pista de contrarreloj. Hay hojas y pernos que coleccionar, un juego de ritmo en el escenario, personajes que desbloquear y secretos que encontrar. Estilo colorido tipo juguete low-poly, con música de fondo por mapa.\">\n", 1)

exec(open("rondaL.py").read())
