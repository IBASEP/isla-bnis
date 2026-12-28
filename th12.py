from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.disc.chispa=true")
    ev("__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;__d.cam.yaw=Math.PI;__d.cam.zoom=.5;__d.cam.pitch=.7;__d.setChar(0)")
    pg.wait_for_timeout(800)
    for i,ti in enumerate([1.5,4.2,6.0,8.5,11.2]):
        ev("__d.setIdle(%f)"%(15+ti)); pg.wait_for_timeout(500)
        print('gnd',ti, ev("JSON.stringify([__d.SPK.position.x.toFixed(1),__d.SPK.position.y.toFixed(1),__d.SPK.position.z.toFixed(1),__d.SPK.scale.x.toFixed(2)])"))
        pg.screenshot(path='h12-g%d.png'%i)
    ev("__d.setIdle(0)")
    ev("__d.mount()"); ev("__d.cam.yaw=__d.player.yaw+Math.PI*.8;__d.cam.zoom=.4;__d.cam.pitch=.5"); pg.wait_for_timeout(600)
    for i,ti in enumerate([1.5,4.5,7.0]):
        ev("__d.IDL.hb=%f"%(15+ti)); pg.wait_for_timeout(300)
        print('bike',ti, ev("JSON.stringify([__d.SPK.position.x.toFixed(1),__d.SPK.position.y.toFixed(1),__d.SPK.position.z.toFixed(1)])"))
        pg.screenshot(path='h12-b%d.png'%i)
session(run, w=900,h=560, wait=3000)
