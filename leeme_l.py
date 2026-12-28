import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda L' not in s
s=s.rstrip('\n')+"""

Ronda L (esta versión) · Sonido, correcciones y mensajes
  Reemplaza projects/portafolio/index.html y api/ranking.php (el límite de tiempo del tablero de hojas subió de 1 h a 7 días: ese límite era la causa del aviso
  "Guardado en este navegador (demostración)" aunque el servidor sí estuviera conectado; ahora, si el servidor rechaza algo, el juego dice el motivo real).
  - Botón 🎵: abre el panel SONIDO con MÚSICA y EFECTOS (silenciar + volumen cada uno). Todos los efectos suenan más bajos; la moto quieta al 60%.
  - Loops (jetpack, moto quieta): se recorta el silencio del encoder mp3 al principio y al final, sin tocar tus archivos, para que el loop no suene cortado.
  - Aterrizaje: 60% si caes desde menos que la altura del doble salto, 100% si caes desde esa altura o más.
  - Perros: máximo 2 ladridos por animación de inactividad; gatos 2 o 3 maullidos.
  - Salto1/salto2 ahora suenan también sobre la moto. Con CTRL en moto: RRUM con sonido y brazo derecho.
  - Contrarreloj: meta de 3.500 puntos de trucos; el traje Motero se entrega al cruzar la meta. Traje Motoquero: se gana al completar la pista del cielo.
  - Mensajes de traje/moto con humor; moto con su nombre (Yamaha FZ 150cc / Kawasaki Ninja 650cc / Custom Bob Bobber 800cc).
  - Todos los mensajes esperan 0,8 s antes de aceptar clics. Los formularios de ranking desaparecen tras anotarte. Caseta de correos con su círculo. Menú "Traje".
  - Chispa tiene sonidos nuevos (sintetizados, sin archivos).
  - Si en tu hosting no suena la música: Panel > Música, comprueba que las pistas estén "publicadas", que se oigan en el reproductor del panel y que los mp3 estén en projects/portafolio/music/.
"""
p.write_text(s+"\n")
shutil.copy if False else None
