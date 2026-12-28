from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    ev("""(()=>{const W=__d.WT, i=W.iS+5, p=W.pts[i], yw=W.dirAt(i); const lx=Math.cos(yw), lz=-Math.sin(yw); __d.player.x=p[0]+lx*4; __d.player.z=p[1]+lz*4; __d.player.yaw=Math.atan2(lx,lz); __d.cam.yaw=Math.atan2(-lx,-lz); __d.cam.zoom=.75; __d.cam.pitch=.12;})()""")
    pg.wait_for_timeout(1800)
    pg.screenshot(path='t2-board.png')
session(run, w=900,h=560, wait=3000)
