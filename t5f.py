from tlib2 import session
import json
def run(pg, ev):
    d="window.__d."
    ev(d+"warpTo('historia',false)"); pg.wait_for_timeout(3500)
    print('W=',ev("window.__d.getW().id"))
    ev("(()=>{const D=window.__d,WH=D.WH,e=WH.at(WH.L-18),de=WH.dirAt(WH.pts.length-1);const p=D.player;p.x=e.x;p.z=e.z;p.y=WH.ground(p.x,p.z);p.yaw=de;D.cam.yaw=de+Math.PI;D.cam.px=p.x;D.cam.pz=p.z;D.cam.py=p.y;})()")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/h1.png')
    ev("(()=>{const D=window.__d,po=D.PORTALS.find(q=>q.w===D.WH&&q.to==='valle');const p=D.player;p.x=po.x;p.z=po.z;p.y=po.y-2.7;})()")
    pg.wait_for_timeout(1200); print('locked ->', ev("window.__d.getW().id")); pg.screenshot(path='/tmp/h2.png')
    ev("(()=>{const D=window.__d; ['bbazz','url','edps','boveda'].forEach(k=>D.PROG.visited[k]=1);})()")
    ev("(()=>{const D=window.__d,po=D.PORTALS.find(q=>q.w===D.WH&&q.to==='valle');const p=D.player;p.x=po.x+4;p.z=po.z;p.y=po.y-2.7;})()"); pg.wait_for_timeout(300)
    ev("(()=>{const D=window.__d,po=D.PORTALS.find(q=>q.w===D.WH&&q.to==='valle');const p=D.player;p.x=po.x;p.z=po.z;p.y=po.y-2.7;})()")
    pg.wait_for_timeout(3000); print('unlocked ->', ev("window.__d.getW().id"), ev("JSON.stringify([window.__d.player.x,window.__d.player.z])"))
    ev("(()=>{const D=window.__d,po=D.PORTALS.find(q=>q.w===D.W2&&q.to==='historia');const p=D.player;p.x=po.x;p.z=po.z;p.y=0;})()")
    pg.wait_for_timeout(3000); print('back ->', ev("window.__d.getW().id"), ev("JSON.stringify([window.__d.player.x,window.__d.player.z])"))
session(run, 900, 560, False, 4000)
