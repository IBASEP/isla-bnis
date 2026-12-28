from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=1.5; __d.cam.pitch=.35")
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player;p.x=0;p.z=9;p.yaw=Math.PI;})()"); ev("__d.cam.yaw=0"); pg.wait_for_timeout(1500)
    pg.screenshot(path='m1.png')
session(run, w=900,h=560, wait=3000)
