import pathlib, shutil
p=pathlib.Path('zipstage/LEEME.txt'); s=p.read_text()
s=s.replace("""       clave:   la que me enviaste (el panel la guarda como hash, no en texto plano)
     Cámbiala luego en la pestaña "Cuenta", porque la compartiste por chat.""","""       clave:   la que Claude te entregó en el chat (el panel solo guarda un hash, nunca la clave en texto plano)
     Cámbiala luego en la pestaña "Cuenta". Si no la tienes, mira "Restablecer la clave del panel" más abajo.""")
assert 'Ronda I' not in s
s=s.rstrip('\n')+"""

Restablecer la clave del panel
  En cPanel > phpMyAdmin > tu base > pestaña SQL, ejecuta:
      UPDATE settings SET v = '""" + pathlib.Path('.newhash').read_text().strip() + """' WHERE k = 'admin_hash';
  (usuario: bastian). Esa línea deja como clave la que Claude te entregó en el chat. Cámbiala después en el panel > Cuenta.

Ronda I (esta versión)
  Reemplaza projects/portafolio/index.html y estos archivos de servidor: api/mensaje.php y api/config.php SOLO si no tienes tu config propio
  (si ya funciona, no reemplaces config.php).
  - Música propia (mapa de música): sube tus mp3 a la carpeta  projects/portafolio/music/  y luego entra al panel > Música:
    ahí aparecen SIN PUBLICAR; pulsa "Publicar" en cada una (y ordénalas y nómbralas). Mientras no publiques ninguna, suena la melodía demo.
  - Sonido del juego (carpeta audio/, todo opcional: si falta un archivo, ese sonido simplemente no suena):
      audio/motos/    fz.mp3  kawasaki.mp3  bobber.mp3     el "rrum rrum" al acelerar en vacío con la moto quieta
      audio/fondos/   inicial historia valle carrera musica construccion boveda acortador   (.mp3, en bucle)
      audio/juego/    mostaza shushu moto_quieta moto_fz moto_kawasaki moto_bobber jetpack pasos escalera
                      salto1 salto2 aterrizaje caida hoja perno nota   (.mp3)
    Cada carpeta trae un LEEME con el detalle de cuándo suena cada archivo. Hay un botón de silencio (bocina) sobre el botón de pausa.
  - Comentario final: al completar TODO (hojas, pernos, notas, todos los secretos, todos los trajes y los 4 proyectos) aparece un formulario
    con comentario y "¿versión extendida?". Llega al panel > Buzón como "Comentario final del juego" (nombre y correo opcionales).
"""
p.write_text(s)
root=pathlib.Path('zipstage/projects/portafolio')
shutil.rmtree(root/'audios', ignore_errors=True)
for d,txt in {
 'audio/motos': """Sonidos de motor (rrum rrum) · carpeta audio/motos
===================================================
Sube estos 3 archivos, con estos nombres exactos:

  fz.mp3         moto FZ150
  kawasaki.mp3   Kawasaki Ninja 650
  bobber.mp3     Custom Bob Bobber 800cc

Suenan cuando la moto lleva un rato quieta y el personaje "acelera en vacío" (animación de inactividad).
Se reproducen hasta 4 segundos (si es más largo, se corta con un fundido). Sin archivo, no suena nada.
""",
 'audio/fondos': """Música de fondo por mapa · carpeta audio/fondos
================================================
Archivos .mp3 con estos nombres exactos. Se repiten en bucle hasta que silencies (botón de la bocina) o cambies de mapa.

  inicial.mp3        mapa inicial (la isla)
  historia.mp3       mapa de tu historia
  valle.mp3          mapa 2 (valle)   -> también suena en el Autódromo mientras NO estás en la carrera
  carrera.mp3        Autódromo, mientras haces el circuito de la contrarreloj
  musica.mp3         mapa de música (si activas tu música del escenario/botones, el fondo se apaga y solo suena la tuya; al pausar vuelve el fondo)
  construccion.mp3   mapa de construcción (Obra EDPs)
  boveda.mp3         mapa de la bóveda
  acortador.mp3      mapa del acortador de URLs
""",
 'audio/juego': """Sonidos del juego · carpeta audio/juego  (todos .mp3, nombres exactos)
=====================================================================
  mostaza.mp3        1 vez al encontrar a Mostaza; en bucle mientras da vueltas (inactividad en suelo) y mientras rasca tu espalda (inactividad en moto)
  shushu.mp3         1 vez al encontrar a Shushu; en bucle durante su animación de inactividad en la moto
  moto_quieta.mp3    en bucle con cualquier moto montada y sin moverse (también en la animación de inactividad)
  moto_fz.mp3        en bucle yendo en la FZ
  moto_kawasaki.mp3  en bucle yendo en la Kawasaki
  moto_bobber.mp3    en bucle yendo en la Bobber
  jetpack.mp3        en bucle: 50% de volumen con el jetpack puesto, 100% al propulsar.
                     (Con jetpack + moto: suena el jetpack y moto_quieta, no los de marcha)
  pasos.mp3          en bucle mientras el personaje camina (se acelera un poco al correr)
  escalera.mp3       en bucle mientras se mueve en la escalera de la grúa
  salto1.mp3         primer salto
  salto2.mp3         segundo salto (en el aire)
  aterrizaje.mp3     al caer al suelo tras un salto o una caída desde altura
  caida.mp3          al caerse de la moto en la contrarreloj
  hoja.mp3           cada hoja coleccionable
  perno.mp3          cada perno coleccionable
  nota.mp3           cada nota musical coleccionable
""",
}.items():
    (root/d).mkdir(parents=True,exist_ok=True); (root/d/'LEEME.txt').write_text(txt)
print('leeme ok')
