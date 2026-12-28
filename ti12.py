from tlib import *
from PIL import Image
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("(()=>{const d=__d; d.CHARS.forEach(c=>d.PROG.unl[c.id]=true);})()")
    shots=[]
    ids=['cerrajero','musico','ingeniero','admin']
    for id in ids:
        for nm,yw in (('f','0'),('b','Math.PI'),('s','Math.PI/2')):
            ev("(()=>{const d=__d; d.setChar(d.CHARS.findIndex(c=>c.id==='%s')); d.player.x=0; d.player.z=5.5; d.player.yaw=0; d.cam.yaw=%s; d.cam.zoom=.2; d.cam.pitch=.12; d.setIdle(0)})()"%(id,yw))
            pg.wait_for_timeout(500); ev("__d.setIdle(0)"); fn='i12-%s%s.png'%(id,nm); pg.screenshot(path=fn, clip={'x':250,'y':60,'width':400,'height':440}); shots.append(fn)
    sh=Image.new('RGB',(400*3,440*len(ids)))
    for r in range(len(ids)):
        for c in range(3): sh.paste(Image.open(shots[r*3+c]),(c*400,r*440))
    sh.resize((sh.width*2//3, sh.height*2//3)).save('i12-sheet.png')
session(run, wait=3000)
