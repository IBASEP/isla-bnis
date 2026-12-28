from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('edps',true)"); pg.wait_for_timeout(2000)
    ev("(()=>{const p=__d.player;p.x=24;p.z=-12;p.y=0;__d.cam.px=24;__d.cam.pz=-12;})()")
    pg.wait_for_timeout(500)
    ev("__d.craneStart()"); pg.wait_for_timeout(300)
    # climb
    ev("window.__k=__d.CRN.b; __d.CRN.b.up=true"); pg.wait_for_timeout(9000)
    ev("__d.CRN.b.up=false")
    print('climb', ev("JSON.stringify([__d.player.y, __d.CRN.top, __d.CRN.mode])"))
    pg.screenshot(path='e3-top.png')
    ev("__d.craneOp()"); pg.wait_for_timeout(1500)
    print('op', ev("JSON.stringify([__d.CRN.mode, __d.CRN.th, __d.CRN.tx, __d.CRN.hy])"))
    pg.screenshot(path='e3-op.png')
    # find nearest ground duct and move hook to it
    print(ev("JSON.stringify(__d.CRN.ducts.map(d=>[+d.x.toFixed(1),+d.z.toFixed(1),d.st]))"))
session(run, w=1100,h=650)
