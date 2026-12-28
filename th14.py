from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.setChar(0)")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(1700)
    ev("(()=>{__d.player.x=3.2;__d.player.z=3;__d.player.yaw=Math.PI;__d.cam.yaw=.25;__d.cam.zoom=1.3;__d.cam.pitch=.45})()")
    pg.keyboard.down('w')
    for i in range(10):
        pg.wait_for_timeout(1000)
        print('stairs', ev("JSON.stringify([__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1)])"))
        if i==3: pg.screenshot(path='h14-stairs1.png')
    pg.keyboard.up('w')
    pg.screenshot(path='h14-floor2.png')
    # overview
    ev("(()=>{__d.cam.zoom=2.6;__d.cam.pitch=.35;__d.cam.yaw=.6})()"); pg.wait_for_timeout(800); pg.screenshot(path='h14-over.png')
session(run, w=900,h=560, wait=3000)
