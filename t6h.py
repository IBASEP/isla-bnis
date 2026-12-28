from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("window.__d.CITY.PO.c=1; window.__d.CITY.setEquip(true,true)")
    ev("(()=>{const C=window.__d.CITY; C.startMission(C.MIS.findIndex(m=>m.id==='relampago'));})()")
    pg.wait_for_timeout(6500); pg.screenshot(path='/tmp/m1.png')
session(run, 390, 780, True, 4000)
