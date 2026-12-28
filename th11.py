from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true")
    # pause test
    x0=ev("__d.getT()")
    ev("__d.setUserPause(true)"); pg.wait_for_timeout(600)
    print('paused', ev("__d.getPaused()"), ev("document.getElementById('pauseOv').hidden"))
    pg.screenshot(path='h11-pause.png')
    pg.keyboard.press('p'); pg.wait_for_timeout(500)
    print('resumed', ev("__d.getPaused()"), ev("document.getElementById('pauseOv').hidden"))
    pg.keyboard.press('p'); pg.wait_for_timeout(300); print('p again', ev("__d.getPaused()"))
    pg.keyboard.press('p'); pg.wait_for_timeout(300); print('p again2', ev("__d.getPaused()"))
    # bikes
    ev("__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;__d.cam.yaw=Math.PI*.8;__d.cam.zoom=.4;__d.cam.pitch=.5;__d.setChar(0)")
    for sk in ['fz','bobber','ninja']:
        ev("__d.bike.x=0;__d.bike.z=8;__d.bike.y=0;__d.bike.yaw=Math.PI*.5;__d.bike.world=__d.getW();__d.applySkin('%s')"%sk)
        ev("(()=>{const b=__d.bike;b.g.position.set(b.x,b.y,b.z);b.g.rotation.y=b.yaw})()")
        pg.wait_for_timeout(500); pg.screenshot(path='h11-bike-%s.png'%sk)
    # riding each
    ev("__d.mount()")
    for sk in ['bobber','ninja']:
        ev("__d.applySkin('%s')"%sk); ev("__d.cam.yaw=__d.player.yaw+Math.PI*.7;__d.cam.zoom=.34"); pg.wait_for_timeout(600); pg.screenshot(path='h11-ride-%s.png'%sk)
session(run, w=900,h=560, wait=3000)
