from tlib import *
import math, json
def run(pg, ev):
    pg.screenshot(path='desk-help.png')
    ev("document.querySelectorAll('.hud').forEach(h=>{if(!h.classList.contains('bc'))h.style.display='none'})")
    ev("__d.warpTo(__d.WH.id,true)"); pg.wait_for_timeout(2500)
    sp=json.loads(ev("JSON.stringify(__d.WH.spots.map(s=>[s.id,s.x,s.z]))")); q=[s for s in sp if s[0]=='__perfil'][0]
    px,pz=q[1]+14, q[2]-6
    ev(f"(()=>{{const p=__d.player;p.x={px};p.z={pz};p.y=__d.WH.ground({px},{pz});__d.cam.px={px};__d.cam.pz={pz};__d.cam.yaw=1.2;__d.cam.pitch=.25;__d.cam.zoom=.9}})()")
    pg.wait_for_timeout(1000); pg.screenshot(path='w-photo.png')
session(run, w=1280, h=720)
