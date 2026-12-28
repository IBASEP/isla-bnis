import sys
from tlib2 import *
SK=sys.argv[1] if len(sys.argv)>1 else 'ninja'
def run(pg, ev):
    pg.wait_for_timeout(1000)
    ev("__d.PROG.unl.bike=true; __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true; __d.setBikeGhost(false); __d.applySkin('%s'); __d.mount(); 0"%SK); pg.wait_for_timeout(500)
    for i,(yw,zm) in enumerate([(1.2,.38),(-1.57,.38),(0.4,.38)]):
        ev("(()=>{__d.cam.yaw=__d.bike.yaw+%f; __d.cam.pitch=.15; __d.cam.zoom=%f;})(); 0"%(yw,zm)); pg.wait_for_timeout(900)
        pg.screenshot(path='/tmp/k_ride%d.png'%i, clip={'x':150,'y':80,'width':600,'height':440})
    ev("__d.dismount(); 0"); pg.wait_for_timeout(500)
    print(ev("JSON.stringify([__d.player.riding, __d.player.x-__d.bike.x, __d.player.z-__d.bike.z])"))
    for i,(yw,zm) in enumerate([(1.2,.4),(-1.57,.4),(2.7,.4)]):
        ev("(()=>{__d.cam.yaw=__d.bike.yaw+%f; __d.cam.pitch=.15; __d.cam.zoom=%f;})(); 0"%(yw,zm)); pg.wait_for_timeout(900)
        pg.screenshot(path='/tmp/k_park%d.png'%i, clip={'x':150,'y':80,'width':600,'height':440})
session(run, w=900, h=600, wait=2500)
