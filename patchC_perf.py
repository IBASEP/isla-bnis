# paso realismo 2: gancho de medición por cuadro, mundos lejanos a baja frecuencia, gruñones lejanos a baja frecuencia
rep("    updPlats(t); movePlayer(dt);", "    window.__perfB(); updPlats(t); movePlayer(dt);")
rep("updateWorld(dt, t); stepTod(dt); realFrame(dt, t)", "window.__perfW(dt, t); stepTod(dt); realFrame(dt, t)")
rep("    renderer.render(scene, camera);\n", "    window.__perfM(); renderer.render(scene, camera); window.__perfE();\n")
# gruñones muy lejanos: se actualizan 1 de cada 4 cuadros con el tiempo acumulado (misma velocidad y reglas)
rep("      cre.forEach((c, i) => {\n        if (c.state === 'off') return;", "      const DT0 = dt, CDT0 = cdt;\n      cre.forEach((c, i) => {\n        if (c.state === 'off') return;\n        let dt = DT0, cdt = CDT0;\n        if (c.state === 'on' && !c.special && !c.fall && !c.air && !c.roof && !c.tgt && Math.abs(c.x - player.x) + Math.abs(c.z - player.z) > 260) { c.sk = (c.sk || 0) + 1; c.ad = (c.ad || 0) + DT0; if (c.sk % 4) return; dt = c.ad; cdt = dt * (CDT0 / (DT0 || 1)); c.ad = 0; }")
# paso realismo 3: ambientes y cielo por cuadro; transición día/atardecer/noche más suave
rep("stepTod(dt); realFrame(dt, t)", "stepTod(dt); realFrame(dt, t); ambFrame(dt, t)")
rep("todK = Math.min(1, todK + dt / 1.3)", "todK = Math.min(1, todK + dt / 2.4)")
