from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(1900)
    print(ev("__d.getW().id"), ev("JSON.stringify(__d.getW().spawn)"))
    ev("(()=>{__d.player.x=0;__d.player.z=-8;__d.player.y=0;__d.player.yaw=Math.PI;__d.cam.yaw=0;__d.cam.zoom=1.5;__d.cam.pitch=1.1;})()"); pg.wait_for_timeout(1200); pg.screenshot(path='i16-vault.png')
session(run, wait=3000)
