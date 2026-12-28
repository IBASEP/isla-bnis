from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.pets.forEach(p=>{p.found=true;p.mode='follow'})")
    ev("(()=>{const p=__d.player;p.x=6;p.z=10;})()"); pg.wait_for_timeout(800)
    print(ev("JSON.stringify(__d.pets.map(p=>[p.mode,p.fly,p.x,p.z,p.vx,p.vz]))"))
    # walk
    pg.keyboard.down('ArrowUp')
    for i in range(4):
        pg.wait_for_timeout(250)
        print(i, ev("JSON.stringify(__d.pets.map(p=>[p.mode,+p.ph.toFixed(2),+Math.hypot(p.vx,p.vz).toFixed(2), p.mk.legs.map(l=>+l.rotation.x.toFixed(2))]))"))
    pg.screenshot(path='pet1.png')
    pg.keyboard.up('ArrowUp')
session(run, w=900,h=560)
