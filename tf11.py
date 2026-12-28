from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    print('W', ev("__d.getW().id"), 'ducts', ev("__d.CRN.ducts.length"), ev("JSON.stringify(__d.CRN.ducts.slice(0,2).map(d=>Object.keys(d)))"))
    ev("__d.craneStart()"); pg.wait_for_timeout(500)
    print('mode', ev("__d.CRN.mode"))
    ev("__d.player.y=30.4"); pg.wait_for_timeout(500); print('top', ev("__d.CRN.top"))
    ev("__d.craneOp()"); pg.wait_for_timeout(800); print('mode', ev("__d.CRN.mode"))
    pg.screenshot(path='c1-op.png')
    for n in range(10):
        ev("(()=>{const C=__d.CRN;const d=C.ducts.find(d=>d.st==='yard'||d.st==='ground'||d.st==='idle'||(!d.placed&&d!==C.carry&&!C.stack.includes(d)));const p=d.g.position;C.mx=p.x;C.mz=p.z;})()")
        pg.wait_for_timeout(1200)
        ev("window.__ca=__d.craneDrop||null"); ev("__d.craneDrop()")
        for k in range(30):
            pg.wait_for_timeout(300)
            if ev("__d.CRN.ph")=='idle' and ev("!!__d.CRN.carry"): break
        print(n,'carry', ev("!!__d.CRN.carry"), end=' ')
        ev("(()=>{const C=__d.CRN;C.mx=20.5;C.mz=-3;})()"); pg.wait_for_timeout(1500)
        ev("__d.craneDrop()")
        for k in range(40):
            pg.wait_for_timeout(300)
            if ev("__d.CRN.ph")=='idle' and not ev("!!__d.CRN.carry"): break
        pg.wait_for_timeout(600)
        print('stack', ev("__d.CRN.stack.length"), 'done', ev("__d.CRN.done"))
        if n==4: pg.screenshot(path='c2-stack.png')
    pg.wait_for_timeout(1500); pg.screenshot(path='c3-end.png')
session(run, w=900,h=560, wait=3000)
