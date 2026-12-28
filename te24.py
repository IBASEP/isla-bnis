from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player;p.x=0;p.z=12;p.yaw=Math.PI;__d.cam.yaw=0})()"); pg.wait_for_timeout(2000)
    pg.screenshot(path='e11-juke.png')
session(run, w=1000,h=620)
