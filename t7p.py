from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("""(()=>{const d=window.__d,C=d.CITY,c=C.cre.find(q=>q.dark); c.state='on'; c.g.visible=true; c.x=30; c.z=0; c.h=0; d.player.x=30; d.player.z=0; d.player.y=3; d.player.vy=-6; d.player.air=true; window.__dk=c; window.__tr=[]; setInterval(()=>__tr.push([+d.player.y.toFixed(2),+d.player.vy.toFixed(1),+(c.x-d.player.x).toFixed(1),+(c.z-d.player.z).toFixed(1),c.y,c.state]),60);})()""")
    pg.wait_for_timeout(2500)
    print(ev("JSON.stringify(window.__tr)"), ev("window.__d.CITY.bonusOn||0"), ev("window.__dk.dark"), ev("window.__dk.kind"))
session(run, 900, 600, False, 3000)
