from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.setChar(0)")
    ev("(()=>{const d=__d; d.applySkin('fz'); d.bike.x=0;d.bike.z=0;d.bike.y=0;d.player.x=0;d.player.z=0;d.player.y=0; d.mount(); d.bike.yaw=0; d.player.yaw=0;})()")
    pg.keyboard.down('KeyW'); pg.keyboard.down('ShiftLeft')
    for k in range(6):
        pg.wait_for_timeout(400)
        print(ev("[__d.getSkin(), JSON.stringify(__d.keys), __d.bike.speed, __d.bike.boost, __d.player.x, __d.player.z]"))
    pg.keyboard.up('ShiftLeft'); pg.keyboard.up('KeyW')
session(run, wait=3000)
