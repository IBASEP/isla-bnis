from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(800)
    ev("__d.PROG.unl.bike=true; __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true; 0")
    print(ev("(()=>{try{__d.mount();}catch(e){return 'ERR '+e}; return JSON.stringify([__d.player.riding, Object.keys(__d.cam)])})()"))
    for sk in ['fz','bobber','ninja']:
        for ang,nm in [(1.2,'a'),(-1.57,'b')]:
            ev("(()=>{__d.applySkin('%s'); __d.cam.yaw=__d.bike.yaw+%s; __d.cam.pitch=.12; if('zoom' in __d.cam) __d.cam.zoom=.4; })(); 0"%(sk,ang))
            pg.wait_for_timeout(1500)
            pg.screenshot(path='/tmp/b_%s_%s.png'%(sk,nm))
session(run, w=900, h=600, wait=2500)
