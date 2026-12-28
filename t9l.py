from tlib2 import session
def run(pg, ev):
    for w in ['musica','boveda','url','edps','carrera','historia','valle','isla']:
        ev("window.__d.warpTo('%s',true)"%w); pg.wait_for_timeout(2600)
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    ev("window.__fr=0;(function f(){window.__fr++;requestAnimationFrame(f)})()")
    pg.wait_for_timeout(8000)
    print('frames in 8s valle:', ev("window.__fr"))
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(5000)
    ev("window.__d.CITY.bonusStart && 1"); 
    print(ev("!!window.__d.CITY.bonusOn"))
session(run, 800, 500, False, 3000)
