from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print('SEQ', ev("JSON.stringify(__d.SEQ)"), ev("JSON.stringify(__d.stage.pads.map(p=>[p.x,p.z,p.c]))"))
    seq = ev("__d.SEQ")
    for k,i in enumerate(seq):
        ev(f"(()=>{{const p=__d.stage.pads[{i}];__d.player.x=p.x;__d.player.z=p.z;__d.player.y=0}})()"); pg.wait_for_timeout(450)
        ev("(()=>{const p=__d.stage.pads[0];__d.player.x=p.x+7;__d.player.z=p.z+7})()"); pg.wait_for_timeout(450)
    pg.wait_for_timeout(800)
    print('jet', ev("localStorage.getItem('isla-jet')"), ev("JSON.stringify([__d.jp.g.position.x,__d.jp.g.position.y,__d.jpx])"))
    pg.screenshot(path='j1.png')
session(run, w=900,h=560, wait=3000)
