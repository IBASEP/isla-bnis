from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    # plaza safety: count creatures inside plaza over time with player in plaza
    for k in range(4):
        print('plaza', k, ev("(()=>{const C=window.__d.CITY;return [C.cre.filter(c=>c.state==='on'&&C.inPlaza(c.x,c.z)).length, C.cre.filter(c=>c.state==='on'&&Math.hypot(c.x-window.__d.player.x,c.z-window.__d.player.z)<40).length, C.ST.hp]})()"))
        pg.wait_for_timeout(2500)
    # real jump in special puddle
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PUD.find(q=>q.special); d.player.x=p.x;d.player.z=p.z;d.player.y=0;d.player.vy=0;d.player.air=false; C.cre.forEach(c=>{c.state='off';c.g.visible=false}); console.log('SP',p.x,p.z)})()""")
    pg.wait_for_timeout(5000)
    pg.keyboard.press('Space'); pg.wait_for_timeout(2500)
    print('realjump', ev("window.__d.CITY.bonusOn||0"))
session(run, 900, 600, False, 3000)
