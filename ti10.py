from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.disc.chispa=true; ['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.setChar(0)")
    ev("(()=>{const d=__d; const p=d.PK.pads[3]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.cam.zoom=.4;})()")
    for k in range(20):
        pg.wait_for_timeout(1000)
        r=ev("(()=>{const d=__d,p=d.player; return [p.air,p.on?1:0,+p.y.toFixed(1),+d.getIdle().toFixed(1),d.CI.k, d.HI.mode]})()")
        if k%3==0 or k>14: print(k,r)
    pg.screenshot(path='i10.png')
session(run, wait=3000)
