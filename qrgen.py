import segno, base64, cv2, numpy as np
TXT = ("ISLA BNIS - Pistas: 1) Mostaza no esta en la pista: esta mas abajo. Atrevete a caer. "
       "2) En el puesto de BBazz: semaforo dos veces y cierra en doble azul. "
       "3) El tercero no lo escondio Bastian: lo dejo quien le ayudo a armar esta isla. Vive donde se guardan las claves y casi no se ve: algo que parpadea suave, lejos del centro, esperando a que alguien lo pruebe.")
q = segno.make(TXT, error='l', micro=False, boost_error=False, mode='byte')
M = [[1 if c else 0 for c in row] for row in q.matrix]
n = len(M)
bits = ''.join(str(v) for row in M for v in row)
b = int(bits, 2).to_bytes((len(bits)+7)//8, 'big') if False else bytes(int(bits[i:i+8].ljust(8,'0'),2) for i in range(0,len(bits),8))
js = "const QRM = { n: %d, b: '%s' };\n" % (n, base64.b64encode(b).decode())
open('qr_data.js','w').write(js)
print(n, len(TXT), len(js))
# verify decode with cv2 from a rendered image
s = 8; img = np.full(((n+8)*s,(n+8)*s), 255, np.uint8)
for y in range(n):
    for x in range(n):
        if M[y][x]: img[(y+4)*s:(y+5)*s,(x+4)*s:(x+5)*s] = 0
txt = cv2.QRCodeDetectorAruco().detectAndDecode(img)[0]
print('decoded:', txt == TXT, txt[:40])
