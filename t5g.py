from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('historia',false)"); pg.wait_for_timeout(3500)
    ev("(()=>{const D=window.__d,WH=D.WH,e=WH.at(WH.L-30),de=WH.dirAt(WH.pts.length-1);const p=D.player;p.x=e.x;p.z=e.z;p.y=WH.ground(p.x,p.z);p.yaw=de;D.cam.yaw=de+Math.PI;D.cam.pitch=.18;D.cam.zoom=2.6;D.cam.px=p.x;D.cam.pz=p.z;D.cam.py=p.y;})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/h1.png')
session(run, 900, 560, False, 4000)
