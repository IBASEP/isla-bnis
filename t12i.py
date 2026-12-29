from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3500)
    ev("(()=>{const C=window.__d.CITY; C.BON&&0;})()")
    ev("window.__d.CITY.BON.gps=1")
    pg.mouse.click(226, 600)
    pg.wait_for_timeout(300)
    print('open?', ev("!document.getElementById('bigMap').hidden"), 'paused', ev("window.__d.getPaused()"))
    pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/bm1.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    print('after esc open?', ev("!document.getElementById('bigMap').hidden"), 'paused', ev("window.__d.getPaused()"))
session(run, 1100, 700, False, 3500)
