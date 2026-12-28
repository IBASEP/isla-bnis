from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.9")
    ev("__d.warpTo('url')"); pg.wait_for_timeout(2500)
    print('W', ev("__d.getW().id"), ev("JSON.stringify([__d.player.x,__d.player.z])"))
    ev("(()=>{const p=__d.player;p.x=14;p.z=30;})()"); pg.wait_for_timeout(2500)
    print('on', ev("__d.URG.on"), 'links', ev("__d.URG.links.filter(l=>l.g.visible).length"))
    pg.screenshot(path='u1-start.png')
    # collect all
    for i in range(20):
        ev("(()=>{const l=__d.URG.links.find(l=>!l.got);if(!l)return;const p=__d.player;p.x=l.x;p.z=l.z;p.y=Math.max(0,l.g.position.y-.9);})()")
        pg.wait_for_timeout(260)
        if i==9: print('mid got', ev("__d.URG.got"), ev("JSON.stringify([__d.URG.pen, +__d.URG.e.toFixed(1)])")); pg.screenshot(path='u2-mid.png')
    pg.wait_for_timeout(800)
    print('got', ev("__d.URG.got"), 'on', ev("__d.URG.on"), 'modal', ev("__d.getModal()"))
    pg.wait_for_timeout(1500)
    print('modal', ev("__d.getModal()"))
    pg.screenshot(path='u3-win.png')
    print('suits', ev("JSON.stringify(Object.keys(__d.PROG.suits||{}))"), ev("JSON.stringify(__d.PROG.unlSuits||null)"))
session(run, w=900,h=560, wait=3000)
