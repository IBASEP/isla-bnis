from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print(ev("JSON.stringify([__d.mailbox.x.toFixed(1),__d.mailbox.z.toFixed(1)])"))
    pads=json.loads(ev("JSON.stringify(__d.stage.pads.map(p=>[p.x,p.z]))")); print(pads)
    for i in [3,2,0,3,2,0,1,1]:
        x,z=pads[i]
        ev(f"(()=>{{const p=__d.player;p.x={x};p.z={z};p.y=0;p.vx=p.vz=0}})()"); pg.wait_for_timeout(1700)
        ev("(()=>{const p=__d.player;p.x=14;p.z=-12;})()"); pg.wait_for_timeout(200)
    pg.wait_for_timeout(500)
    print('jet', ev("JSON.stringify([__d.JS, __d.jpx])"))
    # view booth
    ev("(()=>{const p=__d.player;p.x=14;p.z=-8;p.y=0;const c=__d.cam;c.px=17;c.pz=-10;c.yaw=-1.09;c.pitch=.5;c.zoom=1.3;})()")
    pg.wait_for_timeout(1200); pg.screenshot(path='e8-booth.png')
    ev("__d.mpToggle()"); pg.wait_for_timeout(800); pg.screenshot(path='e8-booth-play.png')
    print(ev("JSON.stringify([__d.MP.st,__d.MP.i])"))
    # mailbox
    mx,mz=ev("__d.mailbox.x"),ev("__d.mailbox.z")
    ev(f"(()=>{{const p=__d.player;p.x={mx}*.7;p.z={mz}*.7;p.y=0;const c=__d.cam;c.px={mx}*.8;c.pz={mz}*.8;c.yaw=Math.atan2(-{mx},-{mz});c.pitch=.45;c.zoom=1.6;}})()")
    pg.wait_for_timeout(1200); pg.screenshot(path='e8-mail.png')
session(run, w=1100,h=650)
