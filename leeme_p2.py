import pathlib
z=pathlib.Path('zipstage'); p=z/'LEEME.txt'; s=p.read_text(); assert 'Ronda P2' not in s
s=s.rstrip('\n')+"""

Ronda P2 (esta versión) · el Valle ahora es una ciudad
  Solo reemplaza projects/portafolio/index.html (la carpeta api/ es la misma de la Ronda P).
  - El Valle BNIS se rehízo como una ciudad de 440 x 440 m (más del triple de superficie): manzanas con edificios, parques, plaza central, rascacielos escalonados y tres portales detrás de donde apareces (volver a la pista y Mundo Música).
  - Varios edificios se pueden recorrer por dentro (puerta, mostrador y luces). Los pads verdes del suelo catapultan a las azoteas; en los rascacielos hay pads en cadena hasta la cima.
  - Abismos: nueve saltos con rampa naranja en calles y lotes de trucos. Si no llegas al otro lado caes al vacío y reapareces en el último punto seguro.
  - Los gruñones son criaturas azules y furiosas que reemplazan a los peatones: al chocarlos hacen un puf de humo y desaparecen (sin sangre). Reaparecen solos.
  - Powerups flotantes: tiempo extra, congelar, imán, turbo, rebote, explosión de humo y puntos dobles.
  - Central de misiones (tecla E en la plaza o botón Misiones en pantalla): 20 misiones con tiempo, radar y puntos. El avance se guarda en el navegador.
  - Las hojas de cuaderno del valle siguen siendo las mismas, ahora repartidas por la ciudad (calles, azoteas y sobre los abismos).
  - La cámara ya no atraviesa los edificios.
"""
p.write_text(s+"\n")
