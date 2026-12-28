from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PUD.find(q=>q.special); d.player.x=p.x;d.player.z=p.z;d.player.y=0;d.player.vy=0;d.player.air=false; C.cre.forEach(c=>{c.state='off';c.g.visible=false}); window.__tr=[]; setInterval(()=>__tr.push([+d.player.y.toFixed(2),d.player.air?1:0,+d.player.vy.toFixed(1),Math.round(Math.hypot(d.player.x-p.x,d.player.z-p.z)*10)/10, d.getModalOpen()?1:0]),80);})()""")
    pg.wait_for_timeout(3000)
    pg.keyboard.press('Space'); pg.wait_for_timeout(2000)
    print(ev("JSON.stringify(window.__tr.slice(-30))"), ev("window.__d.CITY.bonusOn||0"), ev("JSON.stringify(window.__d.CITY.PUD.map(p=>[p.special,p.r,p.y,Math.round(p.x),Math.round(p.z)]))"))
session(run, 900, 600, False, 3000)
