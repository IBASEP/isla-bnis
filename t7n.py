from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    print(ev("JSON.stringify(window.__d.CITY.PURP.map(p=>({x:p.x,z:p.z,y:p.y,vy:p.vy,cd:p.cd,s:!!p.special2})))"))
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.PURP.find(q=>q.special2); C.setStand(45); d.player.x=p.x;d.player.z=p.z;d.player.y=30;d.player.vy=-2;d.player.air=true; window.__tr=[];window.__iv=setInterval(()=>__tr.push([+d.player.y.toFixed(1),+d.player.vy.toFixed(1),+p.cd.toFixed(2)]),80)})()""")
    pg.wait_for_timeout(2500)
    print(ev("JSON.stringify(window.__tr)"), ev("window.__d.CITY.bonusOn||0"))
session(run, 900, 600, False, 3000)
