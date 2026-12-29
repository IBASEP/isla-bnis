from tlib2 import session
import json
def run(pg, ev):
    ev("(()=>{const d=window.__d; ['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=true);})()")
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    e = ev("(()=>{const d=window.__d; return d.CITY.EGG})()"); print('EGG', e)
    ev("(()=>{const d=window.__d,E=d.CITY.EGG; d.player.x=E.x; d.player.z=E.z; d.player.y=E.y; d.player.air=false; d.player.vx=d.player.vz=0; d.cam.px=E.x; d.cam.pz=E.z;})()")
    pg.wait_for_timeout(1500)
    print('pos', ev("(()=>{const p=window.__d.player; return [p.x,p.y,p.z,p.air]})()"))
    for i in range(7):
        pg.keyboard.press('Space')
        for k in range(14):
            pg.wait_for_timeout(110)
            s = ev("(()=>{const p=window.__d.player,E=window.__d.CITY.EGG; return [+p.y.toFixed(2), p.air, +Math.hypot(p.x-E.x,p.z-E.z).toFixed(2)]})()")
            if k % 4 == 0: print(i, s)
        t = ev("document.getElementById('toast')?document.getElementById('toast').textContent:''")
        print('toast', t[:90])
session(run, 960, 540, False, 4000)
