from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(1800)
    for i in (0,3):
        ev("(()=>{const d=__d.CRN.ducts[%d]; __d.player.x=d.x+.3; __d.player.z=d.z+.2; __d.player.y=d.y+3; __d.player.yaw=0;})()"%i)
        pg.wait_for_timeout(900)
        print(i, ev("(()=>{const p=__d.player,d=__d.CRN.ducts[%d]; return [p.air, !!(p.on&&p.on.duct), +p.y.toFixed(2), +(d.y).toFixed(2), d.st]})()"%i))
    ev("(()=>{const p=__d.player; __d.cam.yaw=Math.PI*.8; __d.cam.zoom=.5; __d.cam.pitch=.35;})()"); pg.wait_for_timeout(500); pg.screenshot(path='i13-duct.png')
session(run, wait=3000)
