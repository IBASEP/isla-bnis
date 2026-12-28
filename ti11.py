from tlib import *
from PIL import Image
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("(()=>{const d=__d; d.CHARS.forEach(c=>d.PROG.unl[c.id]=true);})()")
    n=ev("__d.CHARS.length"); print(n, ev("__d.CHARS.map(c=>c.id).join(',')"))
    shots=[]
    for i in range(n):
        for nm,off in (('f',0),('b',3.14),('s',1.57)):
            ev("(()=>{const d=__d; d.setChar(%d); d.player.x=0; d.player.z=5.5; d.player.yaw=0; d.cam.yaw=%s; d.cam.zoom=.14; d.cam.pitch=.1;})()"%(i,{'f':'Math.PI','b':'0','s':'Math.PI/2'}[nm]))
            pg.wait_for_timeout(450); pg.screenshot(path='i11-%d%s.png'%(i,nm), clip={'x':300,'y':120,'width':300,'height':330}); shots.append('i11-%d%s.png'%(i,nm))
    W=300;H=330
    sh=Image.new('RGB',(W*3,H*n))
    for r in range(n):
        for c in range(3): sh.paste(Image.open(shots[r*3+c]),(c*W,r*H))
    sh.save('i11-sheet.png')
session(run, wait=3000)
