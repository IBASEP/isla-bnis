from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none';document.querySelectorAll('.hud').forEach(h=>h.style.display='none');document.getElementById('btnReset').style.display='none'")
    ev("(()=>{const p=__d.player;p.x=-52;p.z=-14;p.y=__d.TY;p.air=false;p.vy=0;p.on=__d.roadPlat;p.fromTrack=true;})()")
    ev("__d.cam.zoom=1.5;__d.cam.pitch=.7;__d.cam.yaw=1.2;__d.cam.px=-56;__d.cam.pz=-8"); pg.wait_for_timeout(1800)
    pg.screenshot(path='fork.png')
    ev("__d.cam.pitch=.35;__d.cam.zoom=1.0;__d.cam.yaw=-1.3"); pg.wait_for_timeout(1000); pg.screenshot(path='fork2.png')
    ev("(()=>{const p=__d.player;p.x=-57.5;p.z=-3.5;p.y=__d.MOS.top;p.air=false;p.vy=0;})()");
    for k in range(3):
        pg.wait_for_timeout(900); ev("document.getElementById('mClose').click()")
    ev("__d.cam.pitch=.5;__d.cam.zoom=.9;__d.cam.yaw=.6"); pg.wait_for_timeout(1200); pg.screenshot(path='mos.png')
session(run)
