from tlib2 import session
import json
def run(pg, ev):
    # floaters
    r = ev("""(()=>{const D=window.__d,W1=D.W1;const fl=W1.plats.filter(p=>p.fl);return JSON.stringify(fl.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1),+p.top.toFixed(2),+p.r.toFixed(2)]));})()""")
    print('floater plats', r)
    f=json.loads(r)[0]
    ev("(()=>{const p=window.__d.player;p.x=%f;p.z=%f;p.y=%f+6;p.vy=0;p.air=true;p.on=null;})()"%(f[0],f[1],f[2]))
    pg.wait_for_timeout(1500)
    print('standing', ev("(()=>{const p=window.__d.player;return JSON.stringify([p.y.toFixed(2),p.air,!!p.on])})()"))
    # parkour help: simulate falls
    ev("(()=>{const D=window.__d;D.player.x=0;D.player.z=0;D.player.y=0;D.player.air=false;})()")
    for i in range(10):
        ev("(()=>{const D=window.__d;D.player.safe={x:D.PK.pads[2].x,z:D.PK.pads[2].z,y:D.PK.pads[2].top,yaw:0};D.player.fromTrack=false;D.respawn();})()")
    pg.wait_for_timeout(2500)
    print('modal open', ev("window.__d.getModalOpen()"), ev("document.querySelector('#pkYes')?1:0"))
    pg.screenshot(path='/tmp/p1.png')
    pg.click('#pkYes'); pg.wait_for_timeout(800)
    print('help plats', ev("window.__d.W1.plats.filter(p=>p.help).length"))
    # check path continuity: consecutive help plats distance & rise
    r = ev("""(()=>{const h=window.__d.W1.plats.filter(p=>p.help);let mx=0,my=0,bad=0;for(let i=1;i<h.length;i++){const d=Math.hypot(h[i].x-h[i-1].x,h[i].z-h[i-1].z),dy=h[i].top-h[i-1].top; if(d>mx)mx=d; if(dy>my)my=dy; if(d>5.4)bad++;} const e=window.__d.PK.pads[window.__d.PK.N-1];const l=h[h.length-1];return JSON.stringify({n:h.length,maxStep:mx,maxRise:my,bad,end:[l.x,l.z,l.top],pad:[e.x,e.z,e.top],first:[h[0].x,h[0].z,h[0].top],R0:Math.hypot(h[0].x,h[0].z),ISLG:window.__d.PK.R-3})})()""")
    print(r)
session(run, 900, 560, False, 4500)
