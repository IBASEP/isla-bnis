from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none';document.querySelectorAll('.hud').forEach(h=>h.style.display='none');document.getElementById('btnReset').style.display='none'")
    ev("__d.PROG.unl.depor=true; __d.setChar(__d.CHARS.findIndex(c=>c.id==='depor'),true)")
    ev("__d.cam.zoom=.3; __d.cam.pitch=.2; __d.cam.yaw=Math.PI; __d.player.yaw=Math.PI")
    pg.wait_for_timeout(900); pg.screenshot(path='h-front.png')
session(run)
