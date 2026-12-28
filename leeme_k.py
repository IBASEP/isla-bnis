import pathlib, shutil
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda K' not in s
s=s.rstrip('\n')+"""

Ronda K (esta versión) · Escenario con reproductor grande y minijuego de ritmo
  Reemplaza projects/portafolio/index.html y estos archivos de servidor (todos juntos):
      api/_boot.php   api/musica.php   api/musica_pts.php (NUEVO)   panel/index.php
  No cambies api/config.php. No hace falta correr install.php: la columna "jugable" y la tabla de récords se crean solas al usar el panel o el juego.
  - Mundo Música: ya no hay botones en el suelo. Sube al escenario (pulsa E cerca de él): aparece el reproductor GRANDE (pista, barra de tiempo, anterior/play/siguiente,
    lista de canciones). Fuera del escenario queda solo el mini reproductor pequeño de siempre.
  - Minijuego de ritmo: en el reproductor del escenario, cada canción JUGABLE tiene el botón "Jugar" y un botón de récords. Teclas U I O P (o los 4 botones en pantalla táctil).
    Las notas se calculan analizando el audio de la propia canción (siempre las mismas para la misma canción, funciona con cualquier mp3 que subas).
    Puntos por nota: 3 perfecta, 2 bien, 1 justa. 100 puntos en una canción = traje Músico. Cada canción tiene su tabla de récords (las 10 mejores marcas, una por nombre).
  - Panel > Música: cada canción tiene el botón "Hacer jugable / Quitar jugable". Los mixes largos déjalos como "solo escuchar": se reproducen igual pero no tienen minijuego.
    (Ojo: las canciones nuevas aparecen como JUGABLES por defecto; quita lo jugable a los mixes largos.) Abajo hay una lista de los últimos récords con "Eliminar".
  - Las notas coleccionables ya no existen: el chip "Notas" y su conteo desaparecen y el traje Músico se gana solo en el minijuego.
    El comentario final se activa al completar hojas, pernos, mascotas, secretos, todos los trajes y los 4 proyectos.
"""
p.write_text(s)
for f in ['api/_boot.php','api/musica.php','api/musica_pts.php','panel/index.php']:
    shutil.copy('backend/'+f, z/'projects/portafolio'/f)
print('ok')
