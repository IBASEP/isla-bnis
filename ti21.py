from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true; __d.PROG.disc.chispa=true")
    for w in ['musica','edps','url','boveda','historia','carrera','valle']:
        ev("__d.warpTo('%s')"%w); pg.wait_for_timeout(2000)
        for sk in ['ninja','bobber','fz']:
            ev("(()=>{const d=__d; d.applySkin('%s'); if(!d.player.riding){d.bike.x=d.player.x;d.bike.z=d.player.z;d.bike.y=d.player.y;d.bike.world=d.getW();d.mount();}})()"%sk)
            pg.keyboard.down('KeyW'); pg.wait_for_timeout(500); pg.keyboard.press('Space'); pg.wait_for_timeout(500); pg.keyboard.up('KeyW')
        ev("__d.dismount()")
        print(w, ev("[__d.getW().id, __d.player.y.toFixed(1)]"))
session(run, wait=3000)
