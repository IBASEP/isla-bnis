from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    n = ev("__d.road.length")
    for i in range(0, n, 8):
        ev("(()=>{const p=__d.road[%d]; const y=__d.roadSample(p[0],p[1]); __d.player.x=p[0]; __d.player.z=p[1]; __d.player.vy=0; __d.player.y=(y==null?30:y)+.1; })(); 0" % i)
        pg.wait_for_timeout(250)
        print(i, ev("JSON.stringify([__d.player.on===__d.roadPlat, Math.round(__d.player.x), Math.round(__d.player.z), +__d.player.y.toFixed(1), +__d.SKYC.mx.toFixed(2), __d.PROG.unl.moto||false])"))
session(run, w=640, h=400, wait=2500)
