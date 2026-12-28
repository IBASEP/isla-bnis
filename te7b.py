from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('edps',true)"); pg.wait_for_timeout(2000)
    ev("(()=>{const p=__d.player;p.x=24;p.z=-12;p.y=0;})()")
    ev("__d.craneStart()"); pg.wait_for_timeout(200)
    ev("__d.player.y=30.4"); pg.wait_for_timeout(600)
    ev("__d.craneOp()"); pg.wait_for_timeout(1200)
    def polar(x,z): return f"const dx={x}-24,dz={z}+16;C.tx=Math.hypot(dx,dz);C.th=Math.atan2(-dz,dx);"
    import random
    random.seed(3)
    def place(off):
        i = ev("__d.CRN.ducts.findIndex(d=>d.st==='ground')")
        if i<0: print('no duct'); return
        ev(f"(()=>{{const C=__d.CRN,d=C.ducts[{i}];const dx=d.x-24,dz=d.z+16;C.tx=Math.hypot(dx,dz);C.th=Math.atan2(-dz,dx);C.hy=18;}})()"); pg.wait_for_timeout(300)
        ev("__d.CRN.hy=1.6"); pg.wait_for_timeout(250); ev("__d.CRN.hy=16"); pg.wait_for_timeout(250)
        ox,oz=off
        ev(f"(()=>{{const C=__d.CRN;{polar(19+ox,-4+oz)}}})()"); pg.wait_for_timeout(250)
        ev("(()=>{const C=__d.CRN;C.hy=Math.max(C.hy,2.3+1.9*C.stack.length+1.5);})()")
        ev("__d.craneDrop()"); pg.wait_for_timeout(1300)
        print(ev("JSON.stringify([__d.CRN.stack.length, __d.CRN.win])"))
    for off in [(0,0),(.85,0),(1.6,0)]:
        place(off)
    print('after', ev("JSON.stringify([__d.CRN.stack.length, __d.CRN.falls])"))
    place((3,0)); print('slip', ev("JSON.stringify([__d.CRN.stack.length, __d.CRN.ducts.filter(d=>d.st==='ground').length])"))
session(run, w=1100,h=650)
