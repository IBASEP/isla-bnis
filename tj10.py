from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    pg.wait_for_timeout(800); pg.screenshot(path='j10-mobile.png')
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(2500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("(()=>{const p=__d.player; p.x=0; p.z=8; p.y=0; })()"); pg.wait_for_timeout(500)
    ev("__d.vaultStart()"); pg.wait_for_timeout(2500); pg.screenshot(path='j10-mobile-vault.png')
session(run, w=390, h=780, mobile=True, wait=3500)
