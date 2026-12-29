from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const d=window.__d; d.PROG.unl.deadpool=true; d.setChar(d.CHARS.findIndex(c=>c.id==='deadpool'));})()"); pg.wait_for_timeout(800)
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(3500)
    ev("(()=>{const B=window.__d.CITY.getB(); B.score=20;})()"); pg.wait_for_timeout(5500)
    for i in range(3):
        print(ev("JSON.stringify([window.__d.CITY.ST.sup, window.GK, window.__d.hero&&window.__d.hero.scale.x, window.__d.hero&&window.__d.hero.visible, window.__d.player.x, window.__d.player.z, window.__d.cam.px, window.__d.cam.pz])"))
        pg.wait_for_timeout(1200)
    pg.wait_for_timeout(2500)
    print(ev('JSON.stringify([window.__d.hero.visible, window.__d.hero.scale.x, window.__d.hero.position.toArray(), window.__d.camera.position.toArray()])'))
    pg.screenshot(path='/tmp/g1.png')
session(run, 1000, 640, False, 3500)
