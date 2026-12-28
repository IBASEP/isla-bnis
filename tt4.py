from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.touchscreen.tap(200,300); pg.wait_for_timeout(1000)
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    ev("__d.player.x=22; __d.player.z=-16; __d.player.y=39.5; 0")
    ev("__d.tbBegin(); 0"); pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/t4_mob.png')
session(run, w=390, h=780, mobile=True, wait=2500)
