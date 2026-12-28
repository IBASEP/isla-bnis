from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print('modal', ev("__d.getModal()"))
    pads=json.loads(ev("JSON.stringify(__d.stage.pads.map(p=>[p.x,p.z]))"))
    x,z=pads[3]
    ev(f"(()=>{{const p=__d.player;p.x={x};p.z={z};p.y=0;p.vx=p.vz=0}})()"); pg.wait_for_timeout(300)
    print(ev("JSON.stringify([__d.padDw,__d.padFire,__d.player.air,__d.player.y,__d.getW().id,__d.player.riding])"))
    pg.wait_for_timeout(500)
    print(ev("JSON.stringify([__d.padDw,__d.padFire])"))
session(run, w=1100,h=650)
