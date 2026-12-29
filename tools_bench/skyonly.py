import sys, math, os
from tlib2 import session
PRE=sys.argv[1]
SETS=[('day',142,.0),('day',142,-.35),('dusk',142,.0),('dusk',142,-.3),('dusk',322,.0),('night',142,-.45),('night',322,-.25),('night',142,.0)]
HIDE="""(()=>{const d=window.__d; d.scene.children.forEach(c=>{ if(c.isLight||c.isCamera||c.renderOrder===999||c===d.hero) return; let keep=false; c.traverse(o=>{ if(o.isInstancedMesh&&o.count>5000) keep=true; }); c.visible=keep; }); })()"""
def run(pg,ev):
    ev("window.__d.PERF&&window.__d.PERF.set(2)"); ev(HIDE)
    cur=None
    for tod,ab,pitch in SETS:
        if tod!=cur:
            cur=tod; ev("(()=>{const d=window.__d; d.setTod(%d,true); if(d.AMB) d.AMB.init=false;})()"%['day','dusk','night'].index(tod))
        a=math.radians(ab); r=34.0; x,z=math.cos(a)*r, math.sin(a)*r; yaw=math.atan2(-math.cos(a),-math.sin(a))
        ev("(()=>{const d=window.__d; d.player.x=%f; d.player.z=%f; d.player.y=d.W1.ground(%f,%f)+.05; d.player.air=false; d.cam.yaw=%f; d.cam.pitch=%f; d.cam.zoom=1.5; d.cam.px=%f; d.cam.pz=%f; d.hero.visible=false;})()"%(x,z,x,z,yaw,pitch,x,z))
        pg.wait_for_timeout(4000); pg.screenshot(path='/tmp/so_%s_%s_%d_%d.png'%(PRE,tod,ab,int(pitch*100)))
session(run,1280,720,False,3500)
