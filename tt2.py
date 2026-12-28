from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1000)
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    ev("__d.player.x=22; __d.player.z=-16; __d.player.y=39.5; 0")
    ev("__d.tbBegin(); 0")
    for k in range(6):
        pg.wait_for_timeout(700)
        print(ev("JSON.stringify({yaw:+__d.cam.yaw.toFixed(2),pitch:__d.cam.pitch,zoom:__d.cam.zoom,py:+__d.cam.py.toFixed(1),px:+__d.cam.px.toFixed(1),pz:+__d.cam.pz.toFixed(1),ov:[__d.camOv.x,__d.camOv.z,+__d.camOv.y.toFixed(1)], on:__d.camOv.on})"))
    pg.screenshot(path='/tmp/t2.png')
session(run, w=900, h=560, wait=2500)
