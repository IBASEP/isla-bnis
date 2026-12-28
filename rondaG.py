# ---------- Ronda G ----------
# puntos de interacción que pueden apagarse según el estado (p. ej. la escalera de la grúa arriba/abajo)
R("(W.spots || [])).find(s => Math.hypot(player.x - s.x, player.z - s.z) < s.r)", "(W.spots || [])).find(s => Math.hypot(player.x - s.x, player.z - s.z) < s.r && (!s.ok || s.ok()))", 1)
# mapas temáticos visitados -> moto Ninja
R("scene.fog.near = W.fog[0]; scene.fog.far = W.fog[1];", "try { trackMap(); } catch (e) {} scene.fog.near = W.fog[0]; scene.fog.far = W.fog[1];", 1)
# todas las hojas -> moto Bobber
R("function onPagesDone() { whenFree(showRankForm); }", "function onPagesDone() { whenFree(showRankForm); setTimeout(() => unlockSkin('bobber'), 1400); }", 1)
# pausa: congela también el reloj de animación y evita doble bucle
R("setPaused(p) { paused = p; if (!p) { last = performance.now(); loop(last); } }", "setPaused(p) { if (!p && PAUSE.on) return; if (p === paused) return; paused = p; if (!p) { const nw = performance.now(); t0 += nw - last; last = nw; loop(last); } }", 1)
exec(open('rondaH.py').read())
