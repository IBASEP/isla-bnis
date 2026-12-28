from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('historia',false)"); pg.wait_for_timeout(4000)
    print(ev("(()=>{const d=window.__d,W=d.WH;return JSON.stringify({L:W.L,n:W.pts.length,sp:W.spots.map(s=>[s.id,Math.round(s.x),Math.round(s.z)]),p:[W.at(80),W.at(85),W.at(90),W.at(100),W.at(W.L-2)]})})()"))
session(run, 800, 500, False, 3000)
