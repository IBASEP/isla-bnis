from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('valle',true)"); pg.wait_for_timeout(4500)
    print(ev("JSON.stringify({cam:[__d.camera.position.x,__d.camera.position.y,__d.camera.position.z], p:[__d.player.x,__d.player.y,__d.player.z], pitch:__d.cam.pitch, yaw:__d.cam.yaw, far:__d.camera.far})"))
    pg.screenshot(path='v-valley.png')
    ev("__d.cam.pitch=.5;__d.cam.zoom=1.6"); pg.wait_for_timeout(800); pg.screenshot(path='v-valley2.png')
session(run)
