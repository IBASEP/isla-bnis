import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P7' not in s
s=s.rstrip('\n')+"""

Ronda P7 (esta versión) · gruñones nuevos, powerups renovados, porotera estilo shooter y 3 bonus
  Solo reemplaza projects/portafolio/index.html.
  - Colisiones: los objetos que se podían atravesar (bloques, ductos, etc.) ahora son sólidos en todos los mundos.
  - Bóveda: el botón de inicio está en la placa dorada del centro de las 4 placas de colores y, mientras dura la partida, la cámara se pone vista desde arriba; al terminar vuelve a la normalidad.
  - Misiones del valle: al elegir una misión se muestra un mapa con la plaza, el círculo rojo y el edificio, y la misión parte desde la plaza central (con los gruñones en el camino). Los círculos de destino quedan más lejos.
  - Sonidos: bóveda rehecha (trinquete, cerrojos, puerta pesada) y el acortador de enlaces ahora tiene tres: palanca, compresión del enlace y generación del QR.
  - Parkour: la ruta alternativa ahora es un camino continuo en vez de discos.
  - Lugares: los mapas se agregan al menú «Lugares» apenas se llega a los portales, al final de «Mi historia».
  - Gruñones renovados: verde corredor (más rápido, con carrera), rojo flaco tipo diablillo que salta, amarillo con aspecto de alfil que se mueve como pieza de ajedrez (diagonal, recto o en L, sin quedarse quieto), azul con cara de tonto y morado mago anciano con capa, barba blanca y varita. Los que te ven a unas 2 cuadras te persiguen; los demás deambulan por la ciudad.
  - Powerups: duran 20 s, el personaje brilla con el color del que tenga activo, y ya no se acaban: cada 20 s reaparecen en lugares al azar (la misma cantidad), parpadeando en los últimos 3 s. Canguro = saltos 3 veces más altos, Turbo = 3 veces más rápido, Tiempo = gruñones 3 veces más lentos, Explosión = se lleva en la mano, se detona con la tecla B o con el botón (estalla sola a los 20 s) y un círculo rojo en el suelo marca su alcance.
  - Los textos usan siempre «derrotar» para los gruñones. El daño que reciben ahora depende del tipo de gruñón.
  - Porotera: clic derecho apunta y clic izquierdo dispara (como en un juego de disparos en tercera persona). El ícono es una porotera y los botones ya no se superponen al jetpack. Se sostiene con la mano izquierda en la botella (apuntando al frente) y la derecha en el globo (que ahora es un globo desinflado). Si te quedas quieto con ella: apunta a tu alrededor, mira al cielo, dispara al aire, baja la guardia y el poroto te cae en la cabeza.
  - Radar: la N ahora va fuera del círculo, en negrita y sin fondo. Las piezas y powerups mantienen una separación mínima entre sí.
  - Charcos: hay 5 charcos repartidos por el valle (uno es la fuente de la plaza). Hay bonus escondidos, estilo Kid Klown de la SNES, que se activan de maneras distintas; se pueden repetir cuando quieras. Al terminar un bonus vuelves a la plaza con el superpoder ganado (si estabas en una misión, esta termina).
  - Superpoderes: invencibilidad (3 veces más rápido, derrotas gruñones al tocarlos), súper salto (con mini sismo al caer) y modo gigante (5 veces más grande).
  - Hay un Personaje nuevo que se desbloquea al superar todos los bonus.
"""
p.write_text(s+"\n")
