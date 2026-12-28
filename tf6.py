from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.9")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(2500)
    print('W', ev("__d.getW().id"))
    ev("(()=>{const p=__d.player;p.x=0;p.z=16;})()"); pg.wait_for_timeout(2200)
    print('st', ev("__d.VLT.st"))
    pg.screenshot(path='v1-start.png')
    ev("__d.cam.zoom=.5; __d.cam.pitch=.9; (()=>{const p=__d.player;p.x=0;p.z=22;})()"); pg.wait_for_timeout(600)
    pg.screenshot(path='v2-plate.png')
    # carrera board
    ev("__d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    print('W', ev("__d.getW().id"), ev("JSON.stringify(__d.getW().spots.filter(s=>s.id==='__tt_rank').map(s=>[s.x,s.z]))"))
    ev("__d.cam.zoom=.8; __d.cam.pitch=.2"); pg.wait_for_timeout(1200)
    pg.screenshot(path='t1-board.png')
session(run, w=900,h=560, wait=3000)
