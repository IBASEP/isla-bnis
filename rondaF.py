# ---------- Ronda F ----------
# bucle: updR4 (mascotas, moto, zzz) y idlePose (animaciones de inactividad del personaje)
R("updR3(dt, t); updWorlds(dt, t); animHero(t);", "updR3(dt, t); updR4(dt, t); updWorlds(dt, t); animHero(t); idlePoseSafe(dt, t);", 1)
# nubes y flotantes: solo en su mundo
R("c.g.visible = kk > .03; });", "c.g.visible = kk > .03 && (c.g.parent === w2g ? W === W2 : W === W1); });", 1)
R("floaters.forEach(f => { f.g.position.y = f.y0", "floaters.forEach(f => { f.g.visible = W === W1; f.g.position.y = f.y0", 1)
# mascotas: el temporizador de inactividad lo comparte p14; se desactiva la pose vieja de "sentarse"
R("const idle10 = idleT > 10 && !player.sliding;", "const idle10 = idleT > 15 && !player.sliding; IDL.gt = idleT;", 1)
R("if (sit && sp < .6 && !p.fly) {", "if (false) {", 1)
R("if (p.mesh) p.mesh.visible = !p.off && (!warn || Math.floor(t * 9) % 2 === 0);", "if (p.mesh) p.mesh.visible = W === W1 && !p.off && (!warn || Math.floor(t * 9) % 2 === 0);", 1)

exec(open('rondaG.py').read())
