from tlib2 import *
from PIL import Image
LIST=[('motero',None,[(0.0,.28),(3.14,.28),(1.57,.28)]),('motero','arms',[(0.0,.28),(1.57,.28)]),('ingeniero','laptop',[(1.57,.3),(0.5,.3)]),('moto','read',[(1.2,.3)])]
def run(pg, ev):
    ev('window.__allowAllChars=true; 0'); pg.wait_for_timeout(20000)
    n=0
    for cid,mode,views in LIST:
        idx=ev("__d.CHARS.findIndex(c=>c.id=='%s')"%cid)
        ev("__d.setChar(%d,true); 0"%idx); pg.wait_for_timeout(500)
        if mode:
            for _ in range(40):
                if ev('__d.HI.mode')==mode: break
                pg.wait_for_timeout(700)
            pg.wait_for_timeout(1200)
        for yw,zm in views:
            ev("(()=>{__d.HI.rt=%f; __d.cam.yaw=__d.player.yaw+%f; __d.cam.pitch=.2; __d.cam.zoom=%f;})(); 0"%(4.0 if mode else 0,yw,zm)); pg.wait_for_timeout(500)
            pg.screenshot(path='/tmp/m_%d.png'%n, clip={'x':250,'y':120,'width':400,'height':380}); n+=1
    print('shots',n)
session(run, w=900, h=600, wait=2500)
ims=[Image.open('/tmp/m_%d.png'%i).resize((300,285)) for i in range(8)]
sh=Image.new('RGB',(1200,570))
for i,im in enumerate(ims): sh.paste(im,((i%4)*300,(i//4)*285))
sh.save('/tmp/sheet_m.png')
