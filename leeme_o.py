import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda O' not in s
s=s.rstrip('\n')+"""

Ronda O (esta versión) · Kawasaki nueva, pata de la moto, Motódromo y chaqueta de motero
  Solo reemplaza projects/portafolio/index.html. El único cambio en el servidor es un texto del panel (Autódromo -> Motódromo); si quieres verlo, sube también panel/index.php.
  - La Kawasaki Ninja se rehízo completa siguiendo la foto de referencia (parabrisas alto, faro angular, carenado verde y negro, cola con franjas y calcomanía "Ninja").
  - Las motos estacionadas tienen la pata de cabra puesta, ahora en el lado izquierdo; al montarlas la pata desaparece.
  - "Autódromo" pasó a llamarse "Motódromo".
  - Bajarse y volver a subir a la moto es más confiable: la tecla E ya no se pierde si el foco quedó en un botón de la pantalla y al bajar el personaje busca un lado con suelo firme.
  - RRUM sobre la moto: Ctrl, la tecla R o el botón RRUM en pantallas táctiles.
  - Si un mensaje abre otro, el segundo espera a que cierres el primero.
  - Motero full parche: chaleco con 3 parches (B'Bazz al frente, "Ángel de la muerte" al costado y el escudo grande en la espalda sin texto), bolsillo, bandana de calavera rehecha y cejas serias y escépticas.
  - Corregidos: libro al revés al leer acostado, notebook del Ingeniero hundido en el estómago y brazos cruzados del Motero.
  - El jetpack ahora cambia un poco de tono al acelerar.
  - Sonidos: las motos y el jetpack usan tus mp3 (audios/motos/ y audios/juego/jetpack.mp3); si cambias alguno, que sea un loop de 2 a 4 s con revoluciones constantes.
"""
p.write_text(s+"\n")
