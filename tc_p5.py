from tlib2 import session
from PIL import Image
def run(pg, ev):
    pg.wait_for_timeout(800); ev('window.__allowAllChars=true; 0'); pg.wait_for_timeout(18000)
    idx = ev("__d.CHARS.findIndex(c=>c.id=='casstiko')")
    ev("(()=>{ __d.IDMAP.casstiko='tetris'; __d.setChar(%d,true); })(); 0"%idx)
    pg.wait_for_timeout(400); ev('__d.IDL.gt=16; 0'); pg.wait_for_timeout(2500)
    print(ev('JSON.stringify([__d.HI.mode,__d.HI.w,__d.IDL.gt,__d.getModalOpen(),__d.player.warp,__d.player.sliding,__d.player.air,__d.player.y,__d.player.riding,__d.getW().id])'))
    for k,(rt,yw,pit) in enumerate([(3,-1.57,.08),(3,-1.0,.15),(3,2.2,.15),(3,0.6,.35)]):
        ev("(()=>{__d.IDL.gt=16; __d.HI.mode='tetris'; __d.HI.w=1; __d.HI.rt=%f; __d.cam.yaw=__d.player.yaw+%f; __d.cam.pitch=%f; __d.cam.zoom=.22;})(); 0"%(rt,yw,pit))
        ev('window.__iv&&clearInterval(window.__iv); window.__iv=setInterval(()=>{__d.IDL.gt=16;__d.HI.mode="tetris";__d.HI.w=1;},30); 0'); pg.wait_for_timeout(2500)
        pg.screenshot(path='/tmp/ct_%d.png'%k, clip={'x':250,'y':120,'width':400,'height':400})
    ev('clearInterval(window.__iv); 0')
    # standing portrait
    ev("(()=>{ __d.IDMAP.casstiko='ball'; __d.IDL.gt=0; __d.HI.rt=0; __d.cam.yaw=__d.player.yaw+3.14; __d.cam.pitch=.1; __d.cam.zoom=.22;})(); 0"); pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/ct_4.png', clip={'x':250,'y':120,'width':400,'height':400})
session(run, w=900, h=600, wait=3000)
ims=[Image.open('/tmp/ct_%d.png'%k).resize((300,300)) for k in range(5)]
sh=Image.new('RGB',(1500,300))
for i,im in enumerate(ims): sh.paste(im,(i*300,0))
sh.save('/tmp/ct_sheet.png')
