import sys
from tlib2 import session
tag=sys.argv[1]
def go(w,h,mobile,name):
    def run(pg,ev):
        ev("window.__d.PERF.set(2)")
        ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
        pg.wait_for_timeout(6000); pg.screenshot(path='/tmp/c_%s_%s_isla.png'%(tag,name))
        ev("(()=>{const d=window.__d; const p=d.PK.pads[10]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.player.air=false; d.cam.px=p.x; d.cam.pz=p.z;})()"); pg.wait_for_timeout(6000); pg.screenshot(path='/tmp/c_%s_%s_parkour.png'%(tag,name))
        ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(7000); pg.screenshot(path='/tmp/c_%s_%s_valle.png'%(tag,name))
        ev("window.__d.warpTo('musica',true)"); pg.wait_for_timeout(7000); pg.screenshot(path='/tmp/c_%s_%s_musica.png'%(tag,name))
    session(run,w,h,mobile,3500)
go(1920,1080,False,'pc'); go(390,844,True,'movil')
