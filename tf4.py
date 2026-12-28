from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.4; __d.cam.pitch=.15")
    ev("__d.PROG.unl.bike=true")
    ev("__d.pets.forEach(p=>{p.found=true;p.mode='follow'})")
    ev("(()=>{const p=__d.player;p.x=0;p.z=5.5;})()"); pg.wait_for_timeout(500)
    ev("__d.mount()"); pg.wait_for_timeout(700)
    ev("__d.setIdle(0)")
    # bike idle: wait hb>10 -> force
    ev("__d.IDL.hb=0")
    # hb increments by dt; fake by many frames: set via loop hack
    for i in range(3):
        pg.wait_for_timeout(1500)
        print('hb', ev("+__d.IDL.hb.toFixed(1)"), ev("__d.HI.mode"), ev("__d.pets.map(p=>p.mode).join()"))
    # force: override IDL.hb each 50ms
    ev("window.__hbi=setInterval(()=>{__d.IDL.hb=12},30)")
    pg.wait_for_timeout(2500)
    print('HI', ev("JSON.stringify([__d.HI.mode,+__d.HI.w.toFixed(2)])"), ev("JSON.stringify(__d.pets.map(p=>[+(p.iw||0).toFixed(2),p.ia]))"), ev("__d.zSpr.map(s=>s.visible).join()"))
    pg.screenshot(path='i3-bike.png')
    ev("__d.cam.yaw+=1.2"); ev("__d.IDL.hb=12"); pg.wait_for_timeout(1800); pg.screenshot(path='i3-bike2.png')
    ev("clearInterval(window.__hbi)")
    # fall test: dismount mid-air
    ev("(()=>{const p=__d.player;p.y=8;p.vy=0;p.air=true;})()"); ev("__d.dismount()")
    for i in range(8):
        pg.wait_for_timeout(180); print('bike y', ev("+__d.bike.y.toFixed(2)"), 'pl y', ev("+__d.player.y.toFixed(2)"))
session(run, w=900,h=560)
