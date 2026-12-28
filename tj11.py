from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.setBikeGhost(false)")
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("(()=>{const d=__d; d.player.x=0; d.player.z=8; d.player.y=0; d.bike.x=2;d.bike.z=9;d.bike.y=0;d.bike.world=d.getW();d.mount();})()"); pg.wait_for_timeout(1000)
    print('riding', ev("__d.player.riding"), ev("document.getElementById('prompt').textContent"))
    pg.keyboard.press('KeyE'); pg.wait_for_timeout(600)
    print('after E', ev("[__d.SHOW.on, __d.player.riding, __d.modal||0]"))
    pg.wait_for_timeout(2500); print(ev("[__d.SHOW.ph, __d.player.y.toFixed(2), __d.player.z.toFixed(2)]"))
    pg.keyboard.press('KeyE'); pg.wait_for_timeout(600); print('after stop', ev("[__d.SHOW.on, __d.player.ctl]"))
    # moverse luego del show
    pg.keyboard.down('KeyS'); pg.wait_for_timeout(1500); pg.keyboard.up('KeyS'); print('moved', ev("[__d.player.z.toFixed(1), __d.player.y.toFixed(2)]"))
session(run, w=1000, h=620, wait=3500)
