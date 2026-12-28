from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    for i,(yaw) in enumerate([0, 2.6]):
        ev("__d.cam.zoom=.16; __d.cam.pitch=.15; __d.cam.yaw=%s"%yaw); pg.wait_for_timeout(900); pg.screenshot(path='/tmp/tl4_%d.png'%i, clip={'x':250,'y':100,'width':400,'height':360})
session(run, w=900, h=560, wait=3000)
