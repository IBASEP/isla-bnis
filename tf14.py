from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.32; __d.cam.pitch=.1")
    print(ev("JSON.stringify(__d.CHARS.map(c=>c.id))"))
    ev("__d.setChar(4)"); pg.wait_for_timeout(1200)
    ev("(()=>{__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;})()")
    ev("__d.cam.yaw=Math.PI"); pg.wait_for_timeout(1200); pg.screenshot(path='s1-back.png')
    ev("__d.cam.yaw=0"); pg.wait_for_timeout(1200); pg.screenshot(path='s1-front.png')
    ev("__d.setChar(5)"); pg.wait_for_timeout(1000); pg.screenshot(path='s2-cort.png')
session(run, w=900,h=560, wait=3000)
