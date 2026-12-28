import sys
from tlib2 import *
from PIL import Image
CH=['motero','cortador','obra','admin','cerrajero','alien','deadpool','casstiko','casstiko_t','depor','ingeniero','musico']
RT={'depor':2.5,'ingeniero':4,'musico':3,'motero':3,'cortador':3.2,'obra':6,'admin':3,'cerrajero':2.5,'alien':2.5,'deadpool':2,'casstiko':3,'casstiko_t':3}
def run(pg, ev):
    pg.wait_for_timeout(800)
    ev('window.__allowAllChars=true; 0'); pg.wait_for_timeout(18000)
    for nm in CH:
        cid = nm.replace('_t','')
        idx = ev("__d.CHARS.findIndex(c=>c.id=='%s')"%cid)
        ev("(()=>{ __d.IDMAP.casstiko='%s'; __d.setChar(%d,true); })(); 0"%('tetris' if nm=='casstiko_t' else 'ball', idx))
        pg.wait_for_timeout(400)
        ev('__d.IDL.gt=16; 0'); pg.wait_for_timeout(1600)
        for k,(rt,yw) in enumerate([(RT[nm],1.57),(RT[nm]+ (5 if nm in('musico','dp','deadpool','cerrajero') else 1.3),0.0)]):
            ev("(()=>{__d.IDL.gt=16; __d.HI.rt=%f; __d.cam.yaw=__d.player.yaw+%f; __d.cam.pitch=.18; __d.cam.zoom=.3;})(); 0"%(rt,yw))
            pg.wait_for_timeout(350)
            print(nm, k, ev('JSON.stringify([__d.HI.mode,+__d.HI.w.toFixed(2),__d.IDL.gt|0])'))
            pg.screenshot(path='/tmp/c_%s_%d.png'%(nm,k), clip={'x':250,'y':120,'width':400,'height':400})
    print(ev("JSON.stringify(__d.HI.mode)"))
session(run, w=900, h=600, wait=2500)
ims=[Image.open('/tmp/c_%s_%d.png'%(n,k)).resize((300,300)) for n in CH for k in (0,1)]
for s in range(0,len(ims),8):
    sh=Image.new('RGB',(1200,600)); 
    for i,im in enumerate(ims[s:s+8]): sh.paste(im,((i%4)*300,(i//4)*300))
    sh.save('/tmp/sheet_%d.png'%(s//8))
