import pathlib
p=pathlib.Path('zipstage/LEEME.txt'); s=p.read_text()
s=s.replace("  - Contacto: correo contact@isbastian.com y LinkedIn linkedin.com/in/bastianis. El teléfono no se publica.","  - Contacto: LinkedIn linkedin.com/in/bastianis. El teléfono no se publica.")
assert 'Ronda H' not in s
s=s.rstrip('\n')+"""


Ronda H (esta versión): reemplaza index.html y estos archivos de servidor
  - projects/portafolio/index.html
  - api/_boot.php, api/mensaje.php, api/install.php, panel/index.php (reemplazar)
  - api/config.php: NO lo reemplaces si ya tienes el tuyo funcionando. Solo agrégale (opcional) esta línea:
        'notify_to' => 'tu-correo@ejemplo.com',
    Es el correo al que llega el aviso de cada mensaje. Si no la pones, usa el de siempre. La dirección vive solo en el servidor: la web ya no muestra ningún correo.
  - No hace falta correr install.php: la tabla de mensajes gana las columnas "correo" y "teléfono" sola con el primer mensaje nuevo.
  - Contacto (NUEVO): ahora es un formulario (nombre y correo obligatorios, teléfono opcional, mensaje). Cada mensaje:
      1) queda guardado en el panel > Buzón (ahí lo marcas leído o lo eliminas), con correo y teléfono;
      2) se envía además a tu correo (usa la función mail() del hosting; si tu hosting la bloquea, igual lo verás en el panel).
    Límite de 5 mensajes por hora por visitante y un campo trampa contra bots.
  - Audios de las motos (opcional): crea la carpeta projects/portafolio/audios/ y sube ahí fz.mp3, kawasaki.mp3 y bobber.mp3
    (también se aceptan .ogg, .wav o .m4a). Si el archivo existe, se usa ese sonido en la animación de inactividad sobre la moto;
    si no, suena el motor sintetizado. Se reproducen hasta 4 segundos. Dentro de la carpeta hay un LEEME con los detalles.
  - Hojas, pernos y notas ahora se guardan en el navegador: si recargas la página, el avance de los recolectables sigue ahí (y el cronómetro de las hojas).
  - Pausa: botón amarillo grande sobre "Reiniciar progreso".
"""
p.write_text(s)
a=pathlib.Path('zipstage/projects/portafolio/audios'); a.mkdir(parents=True,exist_ok=True)
(a/'LEEME.txt').write_text("""Audios de las motos (opcional)
==============================
Sube aquí tus propios sonidos de motor con estos nombres exactos:

  fz.mp3         moto FZ150
  kawasaki.mp3   Kawasaki Ninja 650
  bobber.mp3     Custom Bob Bobber 800cc

(También funcionan .ogg, .wav y .m4a con el mismo nombre.)
Se escuchan cuando la moto lleva un rato quieta y el personaje acelera en vacío.
Dura hasta 4 segundos: si tu archivo es más largo, se corta con un fundido.
Lo ideal: un "rrum-rrum" limpio, sin música ni voces, de 2 a 4 segundos.
Si no hay archivo, la isla usa el motor sintetizado.
""")
