from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("""(()=>{const d=window.__d,C=d.CITY,c=C.cre.find(q=>q.dark); c.state='on'; c.g.visible=true; c.x=30; c.z=0; c.h=0; c.still=true; d.player.x=30; d.player.z=0; d.player.y=2.2; d.player.vy=-10; d.player.air=true; window.__dk=c;})()""")
    pg.wait_for_timeout(5000)
    print('dark', ev("window.__d.CITY.bonusOn||0"), ev("window.__dk.state"))
    ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(6000)
    print('back', ev("window.__d.CITY.cre.filter(c=>c.dark&&c.state==='on').length"), ev("window.__d.CITY.bonusOn||0"), ev("[Math.round(window.__d.player.x),Math.round(window.__d.player.z)]"))
session(run, 900, 600, False, 3000)
