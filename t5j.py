from tlib2 import session
import json
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>window.__d.PROG.visited[k]=1)")
    r = ev("""(()=>{const D=window.__d;const fl=D.W1.plats.filter(p=>p.fl)[0];D.player.x=fl.x;D.player.z=fl.z;D.player.y=fl.top+3;D.player.vy=0;D.player.air=true;D.player.on=null;return JSON.stringify([fl.x,fl.z,fl.top,fl.r,D.player.x,D.player.z, typeof fl.hit])})()""")
    print(r)
    for i in range(8):
        pg.wait_for_timeout(150); print(ev("(()=>{const p=window.__d.player;return JSON.stringify([p.x.toFixed(1),p.z.toFixed(1),p.y.toFixed(2),p.vy.toFixed(1),p.air,!!p.on, window.__d.W1.plats.filter(q=>q.fl)[0].top.toFixed(2)])})()"))
session(run, 900, 560, False, 4500)
