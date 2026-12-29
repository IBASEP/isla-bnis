from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const d=window.__d; d.PROG.unl.deadpool=true; d.setChar(d.CHARS.findIndex(c=>c.id==='deadpool'));})()"); pg.wait_for_timeout(800)
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(6000)
    print(ev("JSON.stringify(window.__d.CITY.getB().intro)"))
    ev("(()=>{const C=window.__d.CITY; C.dbgForce(5,5); C.dbgForce(6,6); C.dbgForce(1,0);})()"); pg.wait_for_timeout(900)
    print(ev("JSON.stringify(window.__d.CITY.dbgHoles())"))
    pg.screenshot(path='/tmp/m1.png')
session(run, 1000, 640, False, 3500)
