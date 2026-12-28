from tlib2 import *
import sys
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500)
    ev("__d.showStart(); 0"); pg.wait_for_timeout(5000)
    for i,(yw,pt,zm) in enumerate([(0,.2,.5),(.9,.2,.5),(-.9,.2,.5)]):
        ev("(()=>{__d.cam.zoom=.3; __d.cam.yaw=%f; __d.cam.pitch=.15; })(); 0"%yw)
        pg.screenshot(path='/tmp/sg_%d.png'%i, clip={'x':200,'y':80,'width':500,'height':400})
session(run, w=900, h=560, wait=2500)
