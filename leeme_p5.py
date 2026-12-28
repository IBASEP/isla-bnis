import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P5' not in s
s=s.rstrip('\n')+"""

Ronda P5 (esta versión) · valle con tres tipos de gruñones y 28 misiones, portales en Mi historia y ajustes de minijuegos
  Solo reemplaza projects/portafolio/index.html.
  - Portales: todos los viajes entre mapas pasan por «Mi historia». Al final del camino hay un Centro de mundos con siete portales (Música, Bóveda, Acortador, Obra EDPs, Valle, Contrarreloj y volver a la isla). Los mapas solo tienen dos portales, ambos para volver a Mi historia: detrás de donde apareces y en el otro extremo. Al final de la pista aérea quedan solo Contrarreloj y volver a la isla. Siguen pidiendo haber visto los 4 proyectos (y la moto para Contrarreloj).
  - Valle: tres tipos de gruñones de la misma especie: azul (lento), verde (pequeño, el doble de rápido) y rojo (te persigue a saltos, con la altura de tu primer salto). Los eliminados reaparecen solos tras unos segundos y todos se reponen al comenzar una misión.
  - Valle: 28 misiones en 6 categorías (gruñones, conducción, acrobacias, exploración, destrucción y paracaídas): circuitos contrarreloj por la ciudad, saltos entre azoteas, entrega urgente, rompe cajas y barriles, letras B-N-I-S, salto en paracaídas y más. Al elegir una misión apareces en el punto de partida adecuado y arriba aparece un cartel grande con el nombre, el objetivo, el tiempo y el avance.
  - Valle: la Central de misiones ahora tiene plataforma, luz y cartel gigante; botón «Plaza» (o tecla H) y entrada en Lugares para volver al centro; la vida queda fija arriba y no se monta con el menú de Lugares; las calles tienen colores, nombres en carteles y barrios distintos.
  - Todos los objetos del valle (azoteas, mostradores, postes, farolas) son sólidos. Las hojas y los powerups nunca quedan juntos ni dentro de bloques; el árbol que tapaba un portal se quitó.
  - Isla: los islotes flotantes de tierra se pueden pisar (si caes, vuelves al último punto seguro) y en la grúa puedes saltar sobre el bloque de carga y quedarte ahí.
  - Isla: se quitó el contador de notas; el botón Contáctame es más grande y celeste.
  - Moto: si la sueltas o caes al vacío, vuelve al último punto seguro y no queda flotando en el aire.
  - Parkour: tras 10 caídas aparece una ayudita (SÍ / NO, yo puedo). Con SÍ se crea un camino alternativo ancho y de subida suave hasta la moto; con NO queda abajo el botón «Ayuda del parkour» para activarla cuando quieras.
  - Minijuegos: botón «Terminar partida» durante cualquier juego (conserva lo avanzado y termina). Guitar hero con anillos que muestran cuándo pulsar. Torre: si se derrumba toda la torre pierdes al tiro (un ducto caído sigue quitando una vida). Bóveda: una sola oportunidad, cuenta regresiva de 3 s y cartel mucho más pequeño.
  - Casstiko: pelo rubio tipo taza y nueva pose de tetris (boca abajo con la consola frente a la cara).
"""
p.write_text(s+"\n")
