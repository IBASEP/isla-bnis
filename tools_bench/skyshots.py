import sys, math, os
from tlib2 import session
PRE=sys.argv[1]
SETS=[('day',142,.04,1.5),('day',142,-.30,1.5),('dusk',142,.02,1.5),('dusk',322,.04,1.5),('night',142,-.35,1.5),('night',322,.06,1.5)]
def run(pg,ev):
    ev("window.__d.PERF&&window.__d.PERF.set(2)")
    cur=None
    for tod,ab,pitch,zoom in SETS:
        if tod!=cur:
            cur=tod; ev("(()=>{const d=window.__d; d.setTod(%d,true); if(d.AMB) d.AMB.init=false;})()"%['day','dusk','night'].index(tod))
        a=math.radians(ab); r=34.0; x,z=math.cos(a)*r, math.sin(a)*r; yaw=math.atan2(-math.cos(a),-math.sin(a))
        ev("(()=>{const d=window.__d; d.player.x=%f; d.player.z=%f; d.player.y=d.W1.ground(%f,%f)+.05; d.player.air=false; d.cam.yaw=%f; d.cam.pitch=%f; d.cam.zoom=%f; d.cam.px=%f; d.cam.pz=%f;})()"%(x,z,x,z,yaw,pitch,zoom,x,z))
        pg.wait_for_timeout(4500); pg.screenshot(path='/tmp/sk_%s_%s_%d_%d.png'%(PRE,tod,ab,int(pitch*100)))
session(run,1280,720,False,3500)
