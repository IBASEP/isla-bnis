from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("(()=>{const C=window.__d.CITY; C.PO.c=1; C.PO.g=[1,1,1,1,1]; C.setEquip(true,true); const p=window.__d.player; p.x=0;p.z=40;p.y=0;})()"); pg.wait_for_timeout(600)
    # clic derecho apretado + clic izquierdo
    pg.mouse.move(500,300); pg.mouse.down(button='right'); pg.wait_for_timeout(300)
    print('aim', ev("window.__d.CITY.EQ.aim"))
    ev('window.__d.CITY.EQ.cd=0'); pg.mouse.down(button='left'); print('rec/cd tras clic izq', ev('JSON.stringify([window.__d.CITY.EQ.rec, window.__d.CITY.EQ.cd, window.__d.CITY.prj.filter(p=>p.on).length])')); pg.wait_for_timeout(120); pg.mouse.up(button='left'); pg.wait_for_timeout(100)
    print('en vuelo o disparados', ev("window.__d.CITY.prj.filter(p=>p.on).length"), 'cd', ev('window.__d.CITY.EQ.cd'))
    pg.mouse.up(button='right'); pg.wait_for_timeout(200)
session(run, 1000, 640, False, 3500)
