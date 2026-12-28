from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    print(ev("""(()=>{const C=window.__d.CITY,W2=window.__d.W2;const t0=performance.now();let n=0;for(let i=0;i<20000;i++){C.cOpen(Math.random()*400-200,Math.random()*400-200);n++}const t1=performance.now();return JSON.stringify({walls:C.WALLS.length,circles:W2.circles.length,msPer1000:((t1-t0)/20).toFixed(3)})})()"""))
session(run, 600, 400, False, 3000)
