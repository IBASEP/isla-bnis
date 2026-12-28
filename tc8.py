from tlib import *
import math
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none';document.querySelectorAll('.hud').forEach(h=>h.style.display='none');document.getElementById('btnReset').style.display='none'")
    ev("__d.warpTo(__d.WH.id,true)"); pg.wait_for_timeout(2500)
    spots = ev("JSON.stringify(__d.WH.spots.map(s=>[s.id,+s.x.toFixed(1),+s.z.toFixed(1)]))")
    print(spots)
    import json; sp=json.loads(spots)
    pts = ev("JSON.stringify(__d.WH.pts)"); pts=json.loads(pts)
    def shot(name, sid, dist=11, ang=None):
        s=[q for q in sp if q[0]==sid][0]
        # nearest path point
        b=min(pts,key=lambda p:(p[0]-s[1])**2+(p[1]-s[2])**2)
        dx,dz=b[0]-s[1],b[1]-s[2]; l=math.hypot(dx,dz) or 1; dx/=l; dz/=l
        yawS=math.atan2(dx,dz)
        px,pz=s[1]+dx*dist, s[2]+dz*dist
        ev(f"(()=>{{const p=__d.player;p.x={px};p.z={pz};p.y=__d.WH.ground({px},{pz});p.vx=p.vz=0;__d.cam.yaw={yawS};__d.cam.pitch=.28;__d.cam.zoom=.8;p.yaw={yawS+math.pi};__d.cam.px={px};__d.cam.pz={pz}}})()")
        pg.wait_for_timeout(900); pg.screenshot(path=name)
    eyw=ev("__d.WH.at(__d.WH.L-4).yw")
    def shot2(name,sid,yawS,dist=12):
        q=[q for q in sp if q[0]==sid][0]; px,pz=q[1]+math.sin(yawS)*dist,q[2]+math.cos(yawS)*dist
        ev(f"(()=>{{const p=__d.player;p.x={px};p.z={pz};p.y=__d.WH.ground({px},{pz});p.vx=p.vz=0;__d.cam.yaw={yawS};__d.cam.pitch=.3;__d.cam.zoom=.8;p.yaw={yawS+math.pi};__d.cam.px={px};__d.cam.pz={pz}}})()")
        pg.wait_for_timeout(900); pg.screenshot(path=name)
    shot2('w-comp.png','__comp',eyw+math.pi-.5); shot2('w-contact.png','__contact',eyw+math.pi+.5)
    ev("__d.cam.zoom=1"); 
    q=[q for q in sp if q[0]=='__perfil'][0]
    shot('w-perfil.png','__perfil',14)
session(run)
