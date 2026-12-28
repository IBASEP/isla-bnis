import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P6' not in s
s=s.rstrip('\n')+"""

Ronda P6 (esta versión) · radar tipo GTA, sonidos, dos gruñones nuevos, lluvia de tomates y porotera casera
  Solo reemplaza projects/portafolio/index.html.
  - Valle: el minimapa ahora es un radar circular abajo, estilo GTA clásico: gira con la cámara, la N roja marca el norte, el jugador queda al centro y los objetivos fuera de alcance se marcan en el borde. En el celular queda abajo al centro, entre el joystick y el botón Salto.
  - Valle: dos gruñones nuevos. Amarillo «Chispero» (rayo en la cabeza): avanza en zigzag y a ráfagas rápidas, y luego se detiene a vibrar. Morado «Brujo» (sombrero de mago): desaparece en una nube de humo y reaparece más cerca de ti cada ~2,5 s. Hay dos misiones nuevas para ellos (31 misiones en total).
  - Valle: nueva misión «Lluvia de tomates» (categoría Puntería), inspirada en el juego del Bart: desde la vereda lanzas tomates (tecla X o botón 🍅) a los cinco gruñones que cruzan la calle, cada uno con su movimiento. Azul vale 1, verde y rojo 2, amarillo y morado 3. Tiene ayuda de puntería.
  - Valle: 5 piezas escondidas (botella plástica, globo, paquete de porotos, tijeras y carrete de pita), marcadas en el radar con un círculo rosado y una baliza. Al juntarlas fabricas la porotera casera: se equipa y se guarda con la tecla 1 (o el botón del costado), se dispara con X o el botón 🫘 y cada poroto elimina a un gruñón. El avance se guarda en el navegador.
  - Valle: los pads de salto ahora son trampolines (base oscura, borde amarillo, tela celeste y una flecha giratoria hacia arriba) y suenan con un «boing».
  - Sonidos nuevos hechos con el sintetizador del navegador: al pulsar E sobre cualquier cosa, al leer carteles y correos, al elegir misiones, y uno propio para cada monolito de la isla (bóveda con cerrojos, acortador digital y la obra EDPs con motor, cabrestante, agarre y suelta). También en la grúa y la torre del mapa de la obra, y las tijeras del Caza-enlaces hacen «chac».
  - Se renovaron varios sonidos ambientales que se parecían a avisos del PC: ahora son trinos con chisporroteo.
  - La tecla Esc ahora pausa y reanuda el juego (la tecla P también sigue funcionando). Si hay una ventana o panel abierto, Esc lo cierra primero.
"""
p.write_text(s+"\n")
