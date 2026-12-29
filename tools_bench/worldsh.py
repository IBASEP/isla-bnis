import sys, os
from tlib2 import session
PRE=sys.argv[1]
def run(pg,ev):
    ev("window.__d.PERF&&window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
    for w in ['musica','boveda','edps','historia','carrera','url']:
        ev("window.__d.warpTo('%s',true)"%w); pg.wait_for_timeout(6500)
        ev("(()=>{const d=window.__d; d.cam.pitch=0.1; d.cam.zoom=1.6;})()"); pg.wait_for_timeout(2500)
        pg.screenshot(path='/tmp/wh_%s_%s.png'%(PRE,w))
session(run,1280,720,False,3500)
