from tlib2 import session
import sys
mob = len(sys.argv)>1
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    pg.evaluate("window.__d.CITY.startMission(0)"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/v2.png')
    pg.wait_for_timeout(3500); pg.screenshot(path='/tmp/v3.png')
    print(ev("JSON.stringify({p:[window.__d.player.x,window.__d.player.z]})"))
session(run, 420 if mob else 900, 800 if mob else 560, mob, 4500)
