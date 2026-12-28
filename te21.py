from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.pets.forEach(p=>{p.found=true;p.mode='follow'})")
    ev("(()=>{const p=__d.player;p.x=6;p.z=10;})()"); pg.wait_for_timeout(1500)
    ev("__d.cam.zoom=.5") if False else None
    pg.screenshot(path='pet_stand.png')
    ev("__d.idleSet(10.5)"); pg.wait_for_timeout(1800); pg.screenshot(path='pet_sit.png')
    print(ev("JSON.stringify(__d.pets.map(p=>[p.mode,p.fly,p.mk.bd.rotation.x,p.mk.bd.scale.y]))"))
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(1200); pg.screenshot(path='pet_walk.png'); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(1500)
    print(ev("JSON.stringify(__d.pets.map(p=>[p.mode,p.fly,p.mk.bd.rotation.x,p.mk.bd.scale.y]))"))
    pg.screenshot(path='pet_after.png')
session(run, w=900,h=560)
