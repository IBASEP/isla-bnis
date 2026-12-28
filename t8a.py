from tlib2 import session
import json
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(4500)
    hits=0; al=0
    for k in range(60):
        hs=json.loads(ev("JSON.stringify(window.__d.CITY.dbgHoles())"))
        for x,y,a in hs:
            if not a: pg.mouse.click(x,y); hits+=1; break
        pg.wait_for_timeout(300)
        if not ev("window.__d.CITY.bonusOn||0"): break
    pg.wait_for_timeout(2500)
    print('bonus3 on',ev("window.__d.CITY.bonusOn||0"),'clicks',hits,'sup',ev("JSON.stringify(window.__d.CITY.ST.sup)"), ev("JSON.stringify(window.__d.CITY.BON)"))
    # trampoline from 30m via special: stand set
    ev("window.__d.CITY.endSup(true)")
session(run, 900, 600, False, 3000)
