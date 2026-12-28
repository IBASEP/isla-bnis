from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(2500)
    ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("(()=>{const p=__d.player; p.x=0; p.z=4; p.y=0; })()"); pg.wait_for_timeout(1200)
    pg.screenshot(path='j2-vault0.png')
    ev("__d.vaultStart()"); pg.wait_for_timeout(1300)
    pg.screenshot(path='j2-vault-count.png')
    print(ev("[__d.VLT.st, __d.VLT.cd]"))
    pg.wait_for_timeout(3200)
    pg.screenshot(path='j2-vault-show.png')
    print(ev("[__d.VLT.st, __d.VLT.seq.length]"))
    for i in range(10):
        pg.wait_for_timeout(1500)
        if ev("__d.VLT.st")=='input': break
    pg.screenshot(path='j2-vault-input.png')
    print(ev("[__d.VLT.st, __d.VLT.idx]"))
session(run, w=1100, h=680, wait=3500)
