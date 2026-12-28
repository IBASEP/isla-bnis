from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.setChar(0)")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(1700)
    ev("(()=>{__d.player.x=3.2;__d.player.z=4;__d.player.yaw=Math.PI;__d.cam.yaw=0;__d.cam.zoom=1.3;__d.cam.pitch=.45;__d.cam.px=3.2;__d.cam.pz=4})()")
    pg.wait_for_timeout(300)
    pg.keyboard.down('w')
    for i in range(24):
        pg.wait_for_timeout(300)
        print(ev("JSON.stringify([__d.player.x.toFixed(1),__d.player.y.toFixed(2),__d.player.z.toFixed(1)])"))
        if i==9: pg.screenshot(path='h15-mid.png')
    pg.keyboard.up('w')
session(run, w=900,h=560, wait=3000)
