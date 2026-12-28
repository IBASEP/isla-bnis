import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P3' not in s
s=s.rstrip('\n')+"""

Ronda P3 (esta versión) · vida y combate en la ciudad, desbloqueos y menú de lugares
  Solo reemplaza projects/portafolio/index.html.
  - Ciudad: ahora tienes 100 de vida (barra en el panel). Los gruñones te quitan 20 al tocarte y, si ibas en moto, te botan de ella. Si llegas a 0 reapareces en la plaza con la vida llena.
  - Solo los eliminas embistiéndolos en moto acelerando (más de 6 m/s) o saltando sobre su cabeza; si vas quieto o a pie, te lastiman.
  - Powerups: el Imán se reemplazó por el Escudo (sin daño y los pisas con un toque) y se sumó el Corazón (recupera la vida). El Turbo bestia ahora multiplica por 1,5 la velocidad y la aceleración (y la carrera a pie) durante 9 s.
  - Desbloqueos: Deadpool se consigue guardando tu nombre en los 6 rankings (hojas, carrera, enlaces, bóveda, torre y música; en música basta con aparecer en el ranking de 1 canción). Casstiko se consigue terminando una partida en cada minijuego (carrera, música, torre, enlaces y bóveda) y completando una misión en la ciudad.
  - El menú Lugares ahora es un acordeón separado por mapa (Isla, Valle y Otros mapas).
"""
p.write_text(s+"\n")
