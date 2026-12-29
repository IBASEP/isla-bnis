import sys; sys.path.insert(0,'/home/claude/isla')
from tlib2 import session
def run(pg,ev):
    ev("window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
    pg.wait_for_timeout(3500)
    print(ev("(()=>{const g=window.__d.renderer.getContext(); return g.getError()})()"))
    pg.screenshot(path='/tmp/s_day_isla.png')
    # horizonte: cámara baja
    ev("(()=>{const d=window.__d; d.cam.pitch=0.02; d.cam.yaw=0.8;})()"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/s_day_hor.png')
session(run,1280,720,False,3000)
