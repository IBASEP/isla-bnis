from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('btnPlaces').click()"); pg.wait_for_timeout(500); pg.screenshot(path='i15-places.png')
    ev("document.getElementById('btnPlaces').click()"); pg.wait_for_timeout(200)
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(1900)
    ev("(()=>{__d.player.x=0;__d.player.z=8;__d.player.y=0;__d.player.yaw=Math.PI;__d.cam.yaw=0;__d.cam.zoom=.9;__d.cam.pitch=.9;__d.cam.px=0;__d.cam.pz=-12})()"); pg.wait_for_timeout(800); pg.screenshot(path='i15-vault.png')
session(run, wait=3000)
