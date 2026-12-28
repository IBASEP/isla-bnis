from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4500)
    # decoy puddle
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PUD[1]; d.player.x=p.x;d.player.z=p.z;d.player.y=6;d.player.vy=-3;d.player.air=true;})()"""); pg.wait_for_timeout(1500)
    ev('window.__d.CITY.setStand(0)'); print('decoy', ev("window.__d.CITY.bonusOn||0"))
    # special puddle
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PUD.find(q=>q.special); d.player.x=p.x;d.player.z=p.z;d.player.y=8;d.player.vy=-3;d.player.air=true;})()"""); pg.wait_for_timeout(2500)
    print('special', ev("window.__d.CITY.bonusOn||0"))
    ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(5500)
    # trampoline high fall
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PURP.find(q=>q.special2); d.player.x=p.x;d.player.z=p.z;C.setStand(45); d.player.y=45;d.player.vy=-2;d.player.air=true;})()"""); pg.wait_for_timeout(6000)
    print('tramp', ev("window.__d.CITY.bonusOn||0"))
    ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(5500)
    ev('window.__d.CITY.setStand(2)')
    # low fall onto purple -> no bonus
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PURP.find(q=>q.special2); d.player.x=p.x;d.player.z=p.z;d.player.y=4;d.player.vy=-2;d.player.air=true;})()"""); pg.wait_for_timeout(2500)
    print('lowfall', ev("window.__d.CITY.bonusOn||0"))
    # dark stomp
    ev("""(()=>{const d=window.__d,C=d.CITY,c=C.cre.find(q=>q.dark&&q.state==='on'||q.dark); c.state='on'; c.g.visible=true; c.x=d.player.x+4; c.z=d.player.z; c.still=true; d.player.x=c.x; d.player.z=c.z; d.player.y=2.2; d.player.vy=-10; d.player.air=true; c.h=0; d.player.air=true; window.__dk=c;})()""")
    pg.wait_for_timeout(2500)
    print('dark', ev("window.__d.CITY.bonusOn||0"), ev("window.__dk.state"))
    ev("document.getElementById('bonusExit').click()"); pg.wait_for_timeout(5500)
    print('back dark', ev("window.__d.CITY.cre.filter(c=>c.dark&&c.state==='on').length"))
session(run, 900, 600, False, 3000)
