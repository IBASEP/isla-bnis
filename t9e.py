from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('isla',true)"); pg.wait_for_timeout(3500)
    print(ev("(()=>{const d=window.__d,L=d.CITY.LOT,a=d.W1.arrive.carrera,p=L.P(5,0);const hz=d.W1.plats.filter(q=>q.hz);return JSON.stringify([p,a,hz.length,hz.map(q=>q.hit(p[0],p[1])),L.inLot(p[0],p[1])])})()"))
    ev("(()=>{const d=window.__d,L=d.CITY.LOT,a=d.W1.arrive.carrera,p=L.P(5,0);d.player.x=p[0];d.player.z=p[1];d.player.y=a.y+.2;d.player.air=true;d.player.vy=0})()")
    for i in range(4):
        pg.wait_for_timeout(500); print(ev("(()=>{const d=window.__d;return [d.player.y,d.player.x,d.player.z,d.player.air]})()"))
session(run, 900, 560, False, 3500)
