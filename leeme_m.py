import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda M' not in s
s=s.rstrip('\n')+"""

Ronda M (esta versión) · Torre de ductos (grúa estilo Tower Bloxx)
  Reemplaza projects/portafolio/index.html y sube estos archivos de servidor (todos juntos):
      api/_boot.php   api/torre.php (NUEVO)   panel/index.php
  No cambies api/config.php. No hace falta correr install.php: la tabla "torre" se crea sola al usar el juego o el panel.
  - Obra EDPs > grúa > cabina (E): la cámara pasa a un plano lateral 2.5D mirando la fachada del edificio. El ducto cuelga del gancho y oscila; Espacio (o el botón Soltar) lo suelta.
    Tienes 3 vidas (un ducto que falla o una torre que se desploma por descentrada cuesta una vida). Máximo 250 ductos. Esc termina la torre.
  - 20 ductos en pie = traje Constructor (se entrega al terminar el juego).
  - Al terminar, el edificio queda tan alto como la torre; los ductos se quedan y se puede trepar la torre (E al pie de ella) con el sonido de la escalera.
  - Tablero de las 10 torres más altas en el mapa (tablero amarillo cerca de la grúa) y en el panel, pestaña "Torre" (para eliminar marcas dudosas).
  - Ya no se recogen ductos del acopio: el juego es solo apilar.
"""
p.write_text(s+"\n")
