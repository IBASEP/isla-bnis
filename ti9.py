from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.disc.chispa=true; __d.setChar(0)")
    ev("__d.JET.has=true; __d.setJet&&__d.setJet(true)")
    print(ev("[__d.JET.on,__d.JET.has]"))
    ev("(()=>{const d=__d; d.player.x=4; d.player.z=10; d.player.y=2; d.cam.zoom=.35; d.cam.pitch=.2; d.cam.yaw=0})()")
    pg.wait_for_timeout(1500)
    ev("__d.idleSet(15.2)")
    for k in range(12):
        pg.wait_for_timeout(1000)
        print(k, ev("(()=>{const d=__d,p=d.player; const o=d.chispaIdle(0,.016); return [d.JET.on,p.air,+p.y.toFixed(1),+d.getIdle().toFixed(1),d.CI.k,o&&[+(o.x-p.x).toFixed(1),+(o.y-p.y).toFixed(1),+(o.z-p.z).toFixed(1)]]})()"))
        if k in (2,5,8): pg.screenshot(path='i9-%d.png'%k)
session(run, wait=3000)
