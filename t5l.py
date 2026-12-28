from tlib2 import session
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>window.__d.PROG.visited[k]=1);window.__d.PROG.unl.bike=true")
    ev("(()=>{const D=window.__d,p=D.player,b=D.bike;p.x=5;p.z=5;p.y=0;D.mount();})()"); pg.wait_for_timeout(500)
    print('riding', ev("window.__d.player.riding"))
    ev("(()=>{const D=window.__d,p=D.player,b=D.bike;p.x=70;p.z=0;p.y=12;p.air=true;p.vy=0;b.x=70;b.z=0;b.y=12;})()"); pg.wait_for_timeout(200)
    ev("window.__d.dismount()")
    for i in range(10):
        pg.wait_for_timeout(600)
        print(i, ev("(()=>{const D=window.__d,p=D.player,b=D.bike;return JSON.stringify({p:[p.x.toFixed(1),p.y.toFixed(1),p.z.toFixed(1)],riding:p.riding,b:[b.x.toFixed(1),b.y.toFixed(1),b.z.toFixed(1)],vy:b.vy})})()"))
    ev("window.__d.mount()"); pg.wait_for_timeout(300); print('mounted', ev("window.__d.player.riding"), ev("window.__d.player.y"))
session(run, 900, 560, False, 4500)
