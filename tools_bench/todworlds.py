import sys
from tlib2 import session
PRE=sys.argv[1]
def run(pg,ev):
    ev("window.__d.PERF&&window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
    for w in ['musica','boveda','edps','historia']:
        ev("window.__d.warpTo('%s',true)"%w); pg.wait_for_timeout(5000)
        ev("(()=>{const d=window.__d; d.cam.pitch=0.1; d.cam.zoom=1.6;})()")
        # volver a día con el botón real hasta idx 0
        for n in range(3):
            if ev("document.querySelector('#btnTod').textContent")=='Día': break
            ev("document.querySelector('#btnTod').click()"); pg.wait_for_timeout(300)
        for i in range(3):
            ev("window.__d.AMB.init=false"); pg.wait_for_timeout(2500)
            lab=ev("document.querySelector('#btnTod').textContent")
            print(w,i,lab,ev("(()=>{const A=window.__d.AMB;return [A.zen,A.hor].map(c=>c.getHexString()).join(' ')+' si='+A.si.toFixed(2)+' ex='+A.ex.toFixed(2)+' star='+A.star.toFixed(2)})()"))
            pg.screenshot(path='/tmp/tw_%s_%s_%d.png'%(PRE,w,i))
            ev("document.querySelector('#btnTod').click()"); pg.wait_for_timeout(300)
session(run,1280,720,False,3500)
