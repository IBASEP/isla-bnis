from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(18000)
    ev("window.__allowAllChars=true; Object.keys({}); __d.CHARS.forEach(c=>{__d.PROG.unl[c.id]=true}); 0")
    ev("(()=>{__d.setChar(1,true); __d.IDL.gt=16;})(); 0"); pg.wait_for_timeout(500)
    for _ in range(40):
        if ev('__d.HI.mode')=='read': break
        pg.wait_for_timeout(1000)
    print('mode',ev('__d.HI.mode'))
    for i,rt in enumerate([3.0,3.7,4.0]):
        ev("(()=>{__d.IDL.gt=16; __d.HI.rt=%f; __d.cam.yaw=__d.player.yaw+1.0; __d.cam.pitch=.35; __d.cam.zoom=.3;})(); 0"%rt); pg.wait_for_timeout(300)
        pg.screenshot(path='/tmp/book%d.png'%i, clip={'x':200,'y':100,'width':500,'height':400})
    ev("__d.setChar(0,true); __d.IDL.gt=0; 0")
    print(pg.evaluate("[...document.querySelectorAll('button')].map(b=>b.innerText).filter(t=>/ersonaje/.test(t)).join('|')"))
    pg.evaluate("[...document.querySelectorAll('button')].find(b=>/ersonaje/.test(b.innerText)).click()")
    pg.wait_for_timeout(800); pg.screenshot(path='/tmp/menu.png')
session(run, w=900, h=640, wait=2500)
