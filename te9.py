from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('boveda',true)"); pg.wait_for_timeout(2000)
    ev("__d.vaultStart()"); pg.wait_for_timeout(1500)
    for r in range(4):
        # wait till input
        for _ in range(60):
            if ev("__d.VLT.st")=='input': break
            pg.wait_for_timeout(300)
        seq=json.loads(ev("JSON.stringify(__d.VLT.seq)")); print('round',r,seq, ev("__d.VLT.st"))
        for i in seq:
            ev(f"(()=>{{const P=[[-9,-14],[9,-14],[-9,-26],[9,-26]][{i}],p=__d.player;p.x=P[0];p.z=P[1];p.y=0;}})()"); pg.wait_for_timeout(180)
            ev("(()=>{const p=__d.player;p.x=0;p.z=0;})()"); pg.wait_for_timeout(120)
        pg.wait_for_timeout(300)
        print(ev("JSON.stringify([__d.VLT.st,__d.VLT.seq.length,__d.VLT.open])"))
        if ev("__d.VLT.open"): break
    pg.wait_for_timeout(2500)
    ev("__d.closeModal&&0")
    pg.screenshot(path='e7-vault-open.png')
    print('modal', ev("(document.querySelector('#modal h2')||{}).textContent"))
session(run, w=1100,h=650)
