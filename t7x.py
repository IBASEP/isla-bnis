from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    for n in (1,2,3):
        ev("window.__d.CITY.bonusStart(%d)"%n); pg.wait_for_timeout(4500)
        if n==3: pg.wait_for_timeout(3500)
        pg.screenshot(path='/tmp/3d%d.png'%n)
        print(n, ev("JSON.stringify(window.__d.CITY.getB()&&{act:window.__d.CITY.getB().act,y:Math.round(window.__d.CITY.getB().y)})"))
        ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(3500)
session(run, 900, 600, False, 3000)
