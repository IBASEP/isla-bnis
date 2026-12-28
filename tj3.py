from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(2500)
    ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("(()=>{const p=__d.player; p.x=0; p.z=-17.4; p.y=0; __d.cam.pitch=1.25; __d.cam.zoom=1.6; })()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='j3-plates.png')
session(run, w=1100, h=680, wait=3500)
