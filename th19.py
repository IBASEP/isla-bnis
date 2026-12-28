from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.motero=true; __d.setChar(__d.CHARS.findIndex(c=>c.id==='motero'))")
    ev("(()=>{__d.player.x=0;__d.player.z=5.5;__d.player.yaw=0;__d.cam.yaw=Math.PI;__d.cam.zoom=.22;__d.cam.pitch=.12})()")
    pg.wait_for_timeout(1500); pg.screenshot(path='h19-patch.png')
    # tablero carrera con fechas
    ev("__d.warpTo('carrera')"); pg.wait_for_timeout(1700)
    ev("__d.RACE.items=[{name:'Ana',ms:61230,t:Date.now()-86400000*3},{name:'Beto',ms:64500,t:Date.now()}]")
    ev("(()=>{const w=__d.getW(); const sp=w.spots.find(s=>s.id==='__tt_rank'); __d.player.x=sp.x;__d.player.z=sp.z+3;__d.player.y=w.ground(sp.x,sp.z+3);__d.cam.yaw=0;__d.cam.zoom=.5;__d.cam.pitch=.3})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='h19-board.png')
session(run, w=900,h=560, wait=3000)
