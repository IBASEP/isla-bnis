from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    ev("(()=>{const d=__d,k=__KS[0]; const x=k.x-k.sy*18, z=k.z-k.cy*18; const y=d.getW().ground(x,z); d.bike.x=x;d.bike.z=z;d.bike.y=y;d.bike.yaw=k.yw; d.player.x=x;d.player.z=z;d.player.y=y;d.player.yaw=k.yw; d.mount(); d.bike.world=d.getW();})()")
    pg.keyboard.down('KeyW')
    for k in range(45):
        pg.wait_for_timeout(110)
        print(k, ev("(()=>{const p=__d.player; return [p.air,+p.y.toFixed(2),+p.vy.toFixed(2),+__d.bike.speed.toFixed(1),p.riding, p.jg&&+p.jg.toFixed(2), __d.TR.cur&&1, __d.TR.crash, p.freeze, __d.getModal()]})()"))
        if k in (13,15,30): pg.keyboard.press('Space'); print('--space')
    pg.keyboard.up('KeyW')
session(run, wait=3000)
