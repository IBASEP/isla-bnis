from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    for sk in ['ninja','fz','bobber','fz']:
        ev("(()=>{const d=__d; d.applySkin('%s'); d.player.riding||(d.bike.x=0,d.bike.z=40,d.bike.y=0,d.player.x=0,d.player.z=40,d.player.y=0,d.mount()); d.bike.speed=0; d.bike.yaw=0; d.player.yaw=0; d.player.x=0; d.player.z=0; d.player.y=0;})()"%sk)
        pg.keyboard.down('KeyW'); pg.keyboard.down('ShiftLeft')
        out=[]
        for k in range(8):
            pg.wait_for_timeout(500); out.append(round(ev("__d.bike.speed"),1))
            ev("(()=>{const d=__d; d.player.x=0; d.player.z=0; d.player.y=0;})()")
        pg.keyboard.up('ShiftLeft'); pg.keyboard.up('KeyW')
        print(sk, out)
        ev("__d.bike.speed=0")
session(run, wait=3000)
