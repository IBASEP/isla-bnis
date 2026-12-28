from tlib2 import session
def run(pg, ev):
    ev("(()=>{const d=window.__d;['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=1)})()")
    ev("window.__d.warpTo('isla',true)"); pg.wait_for_timeout(3500)
    for i,(s,u,zm,pt) in enumerate([(2,0,1.6,.5),(16,0,2.6,.75),(8,10,1.3,.4)]):
        ev("(()=>{const d=window.__d,L=d.CITY.LOT,a=d.W1.arrive.carrera,p=L.P(%f,%f);d.player.x=p[0];d.player.z=p[1];d.player.y=a.y+.1;d.player.air=true;d.player.yaw=a.yaw;d.cam.yaw=a.yaw+3.14;d.cam.zoom=%f;d.cam.pitch=%f})()"%(s,u,zm,pt))
        pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/p%d.png'%(i+1))
    print(ev("(()=>{const d=window.__d;return [d.player.y,d.player.x,d.player.z,d.player.air,!!d.PROG.disc.circuito]})()"))
session(run, 1100, 680, False, 3500)
