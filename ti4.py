from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.disc.chispa=true; ['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock&&__d.refreshLock()")
    ev("(()=>{const d=__d; const p=d.PK.pads[3]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.cam.zoom=.4;})()")
    for i in range(6):
        pg.wait_for_timeout(1500)
        ev("__d.idleSet(16+%d*2)"%i)
        print(ev("(()=>{const d=__d,p=d.player; const o=d.chispaIdle(d.getT?0:0,.016); return [p.air,p.on?1:0,+p.y.toFixed(2), d.getIdle(), d.CI.k, o&&[+(o.x-p.x).toFixed(2),+(o.y-p.y).toFixed(2),o.k]]})()"))
    pg.screenshot(path='ti4.png')
session(run, wait=3000)
