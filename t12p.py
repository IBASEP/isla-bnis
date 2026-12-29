from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=window.__d.player; p.x=60;p.z=-60;p.y=0;})()")
    for i in range(12):
        pg.wait_for_timeout(1500)
    print(ev("JSON.stringify([window.__d.CITY.cre.filter(c=>c.state==='on').length, window.__d.CITY.ST.kills, window.__d.CITY.cre.filter(c=>c.fall).length])"))
    # entrar y salir de la isla
    ev("window.__d.warpTo('isla',true)"); pg.wait_for_timeout(3000)
session(run, 800, 500, False, 3000)
