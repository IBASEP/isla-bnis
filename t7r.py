from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    for k in range(6):
        print(k, ev("(()=>{const C=window.__d.CITY,d=window.__d; return [C.ST.hp, Math.round(d.player.x),Math.round(d.player.z), C.cre.filter(c=>c.state==='on'&&Math.hypot(c.x-d.player.x,c.z-d.player.z)<20).map(c=>[c.kind,Math.round(Math.hypot(c.x-d.player.x,c.z-d.player.z))])]})()"))
        pg.wait_for_timeout(1500)
session(run, 900, 600, False, 3000)
