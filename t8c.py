from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(4500)
    ev("(()=>{const C=window.__d.CITY; C.getB().holes.forEach(h=>h.cd=999); C.dbgForce(1,5);C.dbgForce(2,6);C.dbgForce(5,7);C.dbgForce(6,8);C.dbgForce(9,0);})()")
    pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/al.png')
session(run, 1000, 640, False, 3000)
