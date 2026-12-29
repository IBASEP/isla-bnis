from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    for n in (1,2):
        ev("window.__d.CITY.bonusStart(%d)"%n); pg.wait_for_timeout(3500)
        ev("(()=>{const B=window.__d.CITY.getB(); B.y=B.sh.rows[8].y-260; B.sp=0;})()"); pg.wait_for_timeout(1200)
        pg.screenshot(path='/tmp/bn%d.png'%n)
        ev("window.__d.CITY.getB&&0"); ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(3000)
session(run, 1000, 640, False, 3500)
