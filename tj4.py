from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(6)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("(()=>{const p=__d.player; p.x=0; p.z=-12; p.y=16.9; p.air=true; })()"); pg.wait_for_timeout(1800)
    pg.screenshot(path='j4-rods.png')
    ev("(()=>{const p=__d.player; p.x=24; p.z=-13; p.y=40; p.air=false; })()"); pg.wait_for_timeout(600)
    ev("__d.craneOp()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='j4-crane.png')
    print(ev("[__d.CRN.mode, document.getElementById('craneKeys').dataset.m]"))
session(run, w=1374, h=812, wait=3500)
