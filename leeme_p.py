import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P' not in s
s=s.rstrip('\n')+"""

Ronda P (esta versión) · servidor, torre con pisos, escaleras y ajustes
  Sube projects/portafolio/index.html Y la carpeta api/ completa (api/_boot.php, musica.php, torre.php, mensaje.php, salud.php y el resto) para que todos los archivos sean de la misma versión.
  - Si algo del servidor falla, el juego ahora dice qué archivo y qué código respondió (por ejemplo "el servidor respondió 404 en api/torre.php"). Además prueba automáticamente api/ junto a la página y /projects/portafolio/api.
  - Si el error dice 404: ese archivo no está en la carpeta api/ que usa el sitio. Revisa que no exista otra carpeta api/ vieja en public_html que tape a projects/portafolio/api.
  - Nuevo api/salud.php: abre https://TU-SITIO/api/salud.php?k=TU_CLAVE_DE_INSTALACION y muestra la versión de PHP, qué archivos y tablas hay y qué canciones ve el servidor. Bórralo cuando termines de revisar.
  - api/mensaje.php: si la base de datos no acepta emojis, reintenta el guardado sin ellos en vez de dar error.
  - Canciones del escenario de música: si la carga falla ya no se queda con la lista demo, avisa el motivo y reintenta al volver a abrirlo.
  - Torre de la obra: cada piso del edificio se puede pisar, con escalera propia hasta el último. El ranking se movió a otro lugar y el cartel de la grúa dice "GRÚA TORRE ¿cuántos ductos eres capaz de apilar?".
  - Trepables (escalera, grúa, ductos, torre): E te agarra a cualquier altura, Shift sube y baja más rápido y Espacio (o el botón Saltar) te suelta.
  - Jetpack: se guarda y se saca con la tecla Q.
  - Sonidos: saltos al 55 %, aterrizajes -30 %, Kawasaki quieta +5 % y en marcha -20 %. Los loops de FZ, Kawasaki, jetpack y escalera se unen sin corte; la Bobber quedó como antes.
  - RRUM con la mano derecha; micrófono bien sostenido al cantar; el 11 de vuelta en la polera del Deportista; bandana de calavera con la foto de referencia.
  - Al entrar a un mapa nuevo, el portal para volver queda detrás de donde apareces.
  - Cartel de versión en el cerro de Historia (versión y días de trabajo), y botón Contáctame más grande, bajo el título de la isla.
  - Los mensajes de desbloqueo ya no describen a los personajes y hablan en primera persona.
"""
p.write_text(s+"\n")
