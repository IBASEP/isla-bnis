from tlib2 import session
def run(pg, ev):
    ev("window.__s6dbg=1")
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    print('PUD', ev("window.__d.CITY.PUD.map(p=>[Math.round(p.x),Math.round(p.z),!!p.special])"))
    print('PURP', ev("window.__d.CITY.PURP.map(p=>[Math.round(p.x),Math.round(p.z),!!p.special2])"))
    print('DARK', ev("window.__d.CITY.cre.filter(c=>c.dark).length"))
    for n in (1,2,3):
        ev("window.__d.CITY.bonusStart(%d)"%n); pg.wait_for_timeout(2600)
        if n==3: ev("(()=>{const B=window.__d.CITY.getB(); })()")
        pg.screenshot(path='/tmp/b%d.png'%n)
        print(n, ev("JSON.stringify(window.__d.CITY.getB() && {st:window.__d.CITY.getB().st,y:Math.round(window.__d.CITY.getB().y),t:window.__d.CITY.getB().t})"))
        if n<3:
            pg.keyboard.down('ArrowRight'); pg.wait_for_timeout(600); pg.keyboard.up('ArrowRight'); pg.wait_for_timeout(1500)
            pg.screenshot(path='/tmp/b%dp.png'%n)
        ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(2500)
        print('after', ev("[window.__d.CITY.bonusOn, window.__d.getModalOpen(), Math.round(window.__d.player.x), Math.round(window.__d.player.z)]"))
session(run, 900, 600, False, 3500)
