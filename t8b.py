from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(4500)
    # force allies
    ev("(()=>{const B=window.__d.CITY.getB(); })()")
    for i in range(4):
        pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/m%d.png'%i)
session(run, 1000, 640, False, 3000)
