from tlib2 import session
import math
def run(pg, ev):
    ev("window.__d.warpTo('historia',false)"); pg.wait_for_timeout(4000)
    print(ev("Object.keys(window.__d.cam)"))
    for i,(x,z,yaw) in enumerate([(2.5,-12,3.14),(5,-20,2.9),(6,-30,-2.7),(1,-42,3.14),(0,-62,3.14),(0,52,3.14)]):
        ev("(()=>{const d=window.__d;d.player.x=%f;d.player.z=%f;d.player.y=d.WH.ground(%f,%f);d.player.yaw=%f;d.cam.yaw=%f+3.14;})()"%(x,z,x,z,yaw,yaw))
        pg.wait_for_timeout(1800); pg.screenshot(path='/tmp/g%d.png'%(i+1))
session(run, 1000, 640, False, 3500)
