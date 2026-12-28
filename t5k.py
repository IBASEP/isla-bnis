from tlib2 import session
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>window.__d.PROG.visited[k]=1)")
    ev("window.__d.warpTo('edps',false)"); pg.wait_for_timeout(3500)
    ev("(()=>{const D=window.__d,p=D.player;p.x=24;p.z=-16;p.y=40.6;p.vx=p.vz=p.vy=0;p.air=false;})()"); pg.wait_for_timeout(1500)
    print(ev("(()=>{const D=window.__d,p=D.player;return JSON.stringify([p.x,p.y,p.z,p.air,D.WE.jib.rotation.y,D.WE.jib.userData.load.position.y])})()"))
    # move to load position
    ev("(()=>{const D=window.__d,p=D.player,th=D.WE.jib.rotation.y,c=Math.cos(th),s=Math.sin(th);p.x=24+16*c+1.1*s;p.z=-16-16*s+1.1*c;p.y=40.7;p.air=true;p.vy=0;})()")
    pg.wait_for_timeout(2500)
    print(ev("(()=>{const D=window.__d,p=D.player,l=D.WE.jib.userData.load;return JSON.stringify([p.x.toFixed(1),p.y.toFixed(2),p.z.toFixed(1),p.air,l.position.y.toFixed(2)])})()"))
    ev("window.__d.cam.pitch=.3;window.__d.cam.zoom=2.2"); pg.wait_for_timeout(800); pg.screenshot(path='/tmp/c1.png')
session(run, 900, 560, False, 4500)
