from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.26; __d.cam.pitch=.12")
    ev("__d.setChar(7)"); ev("(()=>{__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;})()")
    ev("__d.cam.yaw=Math.PI"); pg.wait_for_timeout(1500); pg.screenshot(path='g1-admin-front.png')
    ev("__d.cam.yaw=Math.PI*.65"); pg.wait_for_timeout(600); pg.screenshot(path='g1-admin-side.png')
    ev("__d.cam.pitch=.7; __d.cam.zoom=.3; __d.cam.yaw=Math.PI*.75; __d.setIdle(16)"); pg.wait_for_timeout(3500); pg.screenshot(path='g2-read.png')
session(run, w=900,h=560, wait=3000)
