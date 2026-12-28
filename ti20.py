from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    for (x,z,y) in [(-14,-6,0)]:
        ev("(()=>{__d.player.x=%s;__d.player.z=%s;__d.player.y=0;__d.player.yaw=Math.PI;__d.cam.yaw=0;__d.cam.zoom=.5;__d.cam.pitch=.15;__d.cam.px=%s;__d.cam.pz=%s})()"%(x,z,x,z))
        pg.wait_for_timeout(1200); pg.screenshot(path='i20.png')
session(run, wait=3000)
