from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true; __d.setChar(0)")
    ev("(()=>{const d=__d; d.bike.x=0; d.bike.z=8; d.bike.y=0; d.bike.yaw=Math.PI*.5; d.player.x=0; d.player.z=8; d.player.y=0; d.mount(); d.bike.yaw=Math.PI*.5; d.player.yaw=Math.PI*.5;})()")
    for sk in ['fz','bobber','ninja']:
        ev("__d.applySkin('%s')"%sk)
        for nm,yaw,pitch,zoom in [('side',0,.12,.3),('front',0,.12,.3),('back',0,.2,.3)]:
            ev("(()=>{const d=__d; d.cam.yaw=d.player.yaw+(%s)+Math.PI*.5; d.cam.pitch=%s; d.cam.zoom=%s;})()"%({'side':'0','front':'-Math.PI*.8','back':'Math.PI*.45'}[nm],pitch,zoom))
            pg.wait_for_timeout(700); pg.screenshot(path='i5-%s-%s.png'%(sk,nm))
session(run, w=900,h=560, wait=3000)
