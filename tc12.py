from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none';document.querySelectorAll('.hud').forEach(h=>h.style.display='none');document.getElementById('btnReset').style.display='none'")
    ev("__d.PROG.unl.depor=true; __d.setChar(__d.CHARS.findIndex(c=>c.id==='depor'),true)")
    ev("__d.cam.zoom=.28; __d.cam.pitch=.12; __d.cam.yaw=-Math.PI/2; Object.defineProperty(__d.player,'sp',{get:()=>window.__sp,set:()=>{},configurable:true}); window.__sp=12.4; __d.player.yaw=0")
    for k in range(4):
        pg.wait_for_timeout(230); pg.screenshot(path=f'run-s{k}.png')
    ev("window.__sp=7.2")
    pg.wait_for_timeout(500); pg.screenshot(path='walk-s.png')
    ev("window.__sp=0; __d.player.air=true; __d.player.vy=5")
    pg.wait_for_timeout(150); pg.screenshot(path='air-up.png')
session(run)
