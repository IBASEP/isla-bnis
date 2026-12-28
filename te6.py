from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('edps',true)"); pg.wait_for_timeout(2000)
    ev("(()=>{const p=__d.player;p.x=24;p.z=-12;p.y=0;})()")
    ev("__d.craneStart()"); pg.wait_for_timeout(200)
    ev("__d.player.y=30.4"); pg.wait_for_timeout(600)
    ev("__d.craneOp()"); pg.wait_for_timeout(1200)
    def goto(i):
        ev(f"(()=>{{const d=__d.CRN.ducts[{i}],C=__d.CRN;const dx=d.x-24,dz=d.z+16;C.tx=Math.hypot(dx,dz);C.th=Math.atan2(-dz,dx);C.hy=18;}})()")
    goto(7); pg.wait_for_timeout(1500); pg.screenshot(path='e4-hook.png')
    # lower
    ev("__d.CRN.hy=1.6"); pg.wait_for_timeout(500)
    print('carry', ev("JSON.stringify([__d.CRN.carry?1:0, __d.CRN.ducts[7].st])"))
    ev("__d.CRN.hy=14"); pg.wait_for_timeout(800)
    # move to site
    ev("(()=>{const C=__d.CRN;const dx=19-24,dz=-4+16;C.tx=Math.hypot(dx,dz);C.th=Math.atan2(-dz,dx);})()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='e4-carry.png')
    ev("__d.craneDrop()"); pg.wait_for_timeout(1500)
    print('stack', ev("JSON.stringify([__d.CRN.stack.length, __d.CRN.ducts[7].st, __d.CRN.ducts[7].y])"))
    pg.screenshot(path='e4-placed.png')
session(run, w=1100,h=650)
