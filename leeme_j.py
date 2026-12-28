import pathlib, shutil
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda J' not in s
i=s.index("  - Sonido del juego (carpeta audio/"); j=s.index("  - Comentario final:")
s=s[:i]+"  - Sonido del juego: ver \"Ronda J\" más abajo (nombres y carpetas definitivas).\n"+s[j:]
s=s.rstrip('\n')+"""

Ronda J (esta versión)
  Reemplaza projects/portafolio/index.html. No cambia nada del servidor.
  - Trajes: la tecla C (y cualquier otra vía) solo permite ponerse trajes que ya desbloqueaste. Si no recibes el cambio, recarga con Ctrl+F5
    (el navegador puede estar usando una versión antigua guardada en caché).
  - Pelo: se quitó la segunda capa de pelo (el mechón de arriba) de todos los personajes.
  - Audio. Crea dentro de projects/portafolio/ la carpeta  audios/  con tres subcarpetas (también se acepta el nombre audio/). Todo es opcional:
    si un archivo no existe, ese sonido simplemente no suena. Todos .mp3.
      audios/motos/   bobber_andando bobber_quieta bobber_rrum  fz_andando fz_quieta fz_rrum  kawasaki_andando kawasaki_quieta kawasaki_rrum
      audios/juego/   aterrizaje caida escalera hoja jetpack mostaza paso perno salto1 salto2 shushu
      audios/fondos/  acortador1 acortador2  boveda1 boveda2  construccion1 construccion2  historia1 historia2
                      musica1 musica2 musica3 musica4  contrarreloj contrarreloj_carrera
                      mapa_dia  mapa_atardecer1 mapa_atardecer2  mapa_noche1 mapa_noche2
    Reglas de la música de fondo (en bucle hasta silenciar o cambiar de mapa):
      * Al entrar a un mapa suena la pista 1; si sales y vuelves a entrar, suena la 2 (en el mapa de música, 3 y 4; luego vuelve a la 1).
      * Isla y valle comparten pistas según la hora: día (mapa_dia), atardecer y noche. Cada vez que cambias el modo día/atardecer/noche,
        o vuelves a entrar al mapa, avanza a la siguiente pista de ese modo.
      * Contrarreloj: contrarreloj.mp3 en el mapa y contrarreloj_carrera.mp3 mientras corres.
      * En el mapa de música, si suena tu música (reproductor) o el escenario, el fondo se apaga.
    Sonidos: cada moto tiene su sonido quieta (montado y detenido, también con el jetpack puesto), andando (en movimiento) y rrum
    (uno por cada acelerón de la animación de inactividad). paso = un solo paso (suena en cada pisada). Mostaza y shushu suenan al
    encontrarlas y en bucle en sus animaciones. Jetpack: 50% puesto, 100% al propulsar. Las notas ya no tienen sonido (las reemplazará el minijuego musical).
"""
p.write_text(s.rstrip('\n')+'\n')
old=z/'projects/portafolio/audio'
if old.exists(): shutil.rmtree(old)
new=z/'projects/portafolio/audios'
doc={'motos':"""Sonidos de las motos (.mp3). Nombres exactos:
  fz_quieta  fz_andando  fz_rrum
  kawasaki_quieta  kawasaki_andando  kawasaki_rrum
  bobber_quieta  bobber_andando  bobber_rrum
quieta = montado y detenido (también con jetpack) | andando = en movimiento | rrum = un acelerón de la animación de inactividad.
""",'juego':"""Sonidos del juego (.mp3). Nombres exactos:
  aterrizaje caida escalera hoja jetpack mostaza paso perno salto1 salto2 shushu
paso = UN paso (se repite al caminar). jetpack suena en bucle (50% puesto, 100% propulsando). mostaza/shushu: al encontrarlas y en bucle en sus animaciones.
""",'fondos':"""Música de fondo (.mp3, en bucle). Nombres exactos:
  historia1 historia2 | musica1 musica2 musica3 musica4 | construccion1 construccion2 | boveda1 boveda2 | acortador1 acortador2
  contrarreloj (mapa) | contrarreloj_carrera (durante la carrera)
  mapa_dia | mapa_atardecer1 mapa_atardecer2 | mapa_noche1 mapa_noche2   (isla y valle)
Al entrar al mapa suena la 1; al volver a entrar, la 2 (y así).
"""}
for k,v in doc.items():
    (new/k).mkdir(parents=True,exist_ok=True); (new/k/'LEEME.txt').write_text(v)
print('ok')
