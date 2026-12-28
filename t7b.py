import sys
from tlib2 import session
def run(pg, ev):
    for w in sys.argv[1:]:
        ev("window.__d.warpTo('%s',true)"%w); pg.wait_for_timeout(6500)
        print(w, ev("""(()=>{const d=window.__d; const W=w=>w==='isla'?d.W1:w==='valle'?d.W2:d.WORLDS[w]; const Wd=W('%s'); const au=Wd.circles.filter(c=>c.auto); return 'auto='+au.length+' total='+Wd.circles.length+' sample='+JSON.stringify(au.slice(0,4).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.r.toFixed(1)]));})()"""%w))
        if w=='edps': print(ev("JSON.stringify(window.__d.WORLDS.edps.circles.filter(c=>Math.hypot(c.x-9.4,c.z+4)<5))"))
session(run, 800, 500, False, 3500)
