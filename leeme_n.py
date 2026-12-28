import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda N' not in s
s=s.rstrip('\n')+"""

Ronda N (esta versión) · Motos nuevas, personajes y animaciones de inactividad
  Solo reemplaza projects/portafolio/index.html. No hay cambios de servidor en esta ronda.
  - Las 3 motos (FZ amarilla, Bobber negra con cobre y Ninja verde) se modelaron de nuevo, con formas propias y sin logos de marcas.
  - Los ojos de Shushu ahora son verdes.
  - "Traje(s)" volvió a llamarse "Personaje(s)". El Músico ya no lleva audífonos.
  - Cada personaje tiene su propia animación al quedarse quieto en el suelo (después de ~15 s sin moverte):
      Deportista: flexiones · Motoquero: lee un libro (la hoja ahora pasa por el lado de las páginas) · Ingeniero: saca un notebook y trabaja
      Músico: toprock y headspin · Motero full parche: brazos cruzados esperando · Cortalinks: corta eslabones con las tijeras
      Constructor: se sienta a comer su colación · Administrativo: llamada importante · Cerrajero: juega con un manojo de llaves
  - Personajes nuevos (no cuentan para el desbloqueo "todos los personajes"):
      Alienígena: abrir todos los letreros de "Mi historia" (las 6 estaciones, el retrato y las competencias). En el suelo: luces blancas lo cubren.
      Deadpool: guardar tu nombre en los 6 rankings (hojas, contrarreloj, acortador, bóveda, torre y música). En el suelo: katana, pistolitas y baile.
      Casstiko (secreto, no aparece en el menú hasta ganarlo): haber jugado todos los minijuegos (contrarreloj, ritmo, torre, acortador y bóveda).
      Mide 2/3 del normal. En el suelo domina una pelota; en las plataformas juega Tetris de guata.
"""
p.write_text(s+"\n")
