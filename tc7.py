from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none'")
    # near pads
    ev("(()=>{const p=__d.player,s=__d.stage.pads[0];p.x=s.x;p.z=s.z;p.y=0})()")
    pg.wait_for_timeout(500)
    print('padNear', ev("JSON.stringify(__d.padNear())"))
    for i in [3,2,0,3,2]: ev(f"__d.padPress({i})")
    print('jet spawned before end', ev("JSON.stringify(__d.JS)"))
    for i in [0,1,1]: ev(f"__d.padPress({i})")
    print('after seq', ev("JSON.stringify([__d.JS, __d.jp.g.visible, __d.jp.g.position.x, __d.jp.g.position.z])"))
    # found pets for test
    ev("__d.pets.forEach(p=>{if(!p.found)__d.foundPet(p)})")
    for k in range(4):
        pg.wait_for_timeout(700); ev("document.getElementById('mClose').click()")
    ev("(()=>{const p=__d.player;p.x=__d.jpx.x+4;p.z=__d.jpx.z+4;p.y=0})()"); pg.wait_for_timeout(1200)
    pg.screenshot(path='j1-near.png')
    ev("(()=>{const p=__d.player;p.x=__d.jpx.x;p.z=__d.jpx.z;})()"); pg.wait_for_timeout(600)
    print('picked', ev("JSON.stringify([__d.JET, __d.pack.g.visible])"))
    pg.keyboard.down('Space'); pg.wait_for_timeout(1500)
    print('flying', ev("JSON.stringify({y:+__d.player.y.toFixed(1),air:__d.player.air, pets:__d.pets.map(p=>[p.fly,+p.y.toFixed(1)])})"))
    pg.screenshot(path='j2-fly.png')
    pg.keyboard.up('Space'); pg.wait_for_timeout(300)
    pg.keyboard.down('w'); pg.keyboard.down('Shift'); pg.wait_for_timeout(1200); pg.screenshot(path='j3-fwd.png'); pg.keyboard.up('w'); pg.keyboard.up('Shift')
    pg.wait_for_timeout(4500)
    print('landed', ev("JSON.stringify({y:+__d.player.y.toFixed(1),air:__d.player.air, pets:__d.pets.map(p=>[p.fly,+p.y.toFixed(1)])})"))
    # idle 10s with pets flying (jet on, grounded)
    ev("__d.idleSet(10.5)"); pg.wait_for_timeout(1500); pg.screenshot(path='j4-circ.png')
    # jet off -> pets land -> idle sit
    ev("__d.setJet(false,true)"); pg.wait_for_timeout(3000)
    ev("__d.idleSet(10.5)"); pg.wait_for_timeout(2500); pg.screenshot(path='j5-sit.png')
    print('end', ev("JSON.stringify({idle:__d.getIdle(), pets:__d.pets.map(p=>[p.fly,+p.y.toFixed(1)])})"))
session(run)
