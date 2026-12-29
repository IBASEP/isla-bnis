import sys
from tlib2 import session
tag=sys.argv[1]
def go(w,h,mobile,name):
    def run(pg,ev):
        S=lambda n:(pg.wait_for_timeout(5500), pg.screenshot(path='/tmp/f_%s_%s_%s.png'%(tag,name,n)))
        T=lambda i:ev("(()=>{const d=window.__d; d.setTod(%d,true); d.AMB.init=false;})()"%i)
        ev("window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
        S('1_isla_dia'); T(1); S('2_isla_atardecer'); T(2); S('3_isla_noche'); T(0)
        ev("(()=>{const d=window.__d; const p=d.PK.pads[10]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.player.air=false; d.cam.px=p.x; d.cam.pz=p.z;})()"); S('4_parkour')
        ev("window.__d.warpTo('valle',true)"); S('5_valle_dia'); T(2); S('6_valle_noche'); T(0)
        for i,wn in enumerate(['musica','boveda','edps','historia']):
            ev("window.__d.warpTo('%s',true)"%wn); S('%d_%s'%(7+i,wn))
    session(run,w,h,mobile,3500)
go(1920,1080,False,'pc'); go(390,844,True,'movil')
