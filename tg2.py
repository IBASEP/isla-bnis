from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.28; __d.cam.pitch=.3")
    ev("__d.setChar(7)"); ev("(()=>{__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;})()")
    ev("Object.defineProperty(__d.player,'on',{get:()=>({}),set(){},configurable:true})")
    ev("__d.cam.yaw=Math.PI; __d.setIdle(16)"); pg.wait_for_timeout(3500); pg.screenshot(path='g3-coffee.png')
    ev("__d.cam.yaw=Math.PI*.8; __d.cam.pitch=.5"); pg.wait_for_timeout(500); pg.screenshot(path="g3-coffee2.png")
    print(ev("__d.HI.mode"))
session(run, w=900,h=560, wait=3000)
