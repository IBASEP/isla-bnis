from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.3; __d.cam.pitch=.2")
    ev("__d.PROG.unl.bike=true; __d.setChar(0)")
    ev("__d.pets.forEach(p=>{p.found=false;p.mk.g.visible=false})")
    ev("(()=>{__d.bike.x=2;__d.bike.z=8; __d.mount()})()")
    pg.wait_for_timeout(1500)
    print(ev("""(()=>{const T=__d.scene.constructor; const out={};[ [__d.armL,-1],[__d.armR,1] ].forEach(([a,s],i)=>{ a.updateWorldMatrix(true,false); const tip=a.localToWorld(new (__d.hero.position.constructor)(0,-.55,0)); const g=new (__d.hero.position.constructor)(s*.36,.1,-.05); __d.bike.steer.localToWorld(g); out[i]=[tip.x-g.x,tip.y-g.y,tip.z-g.z].map(v=>+v.toFixed(2)); out['s'+i]=__d.armL.scale.y}); return JSON.stringify(out)})()"""))
    ev("__d.cam.yaw=__d.bike.yaw+Math.PI/2; __d.cam.pitch=.15; __d.cam.zoom=.22"); pg.wait_for_timeout(1500); pg.screenshot(path='g4-bike-hands.png')
    ev("__d.IDL.hb=15.3"); pg.wait_for_timeout(1800); pg.screenshot(path='g4-rev.png')
    print(ev("JSON.stringify({m:__d.HI.mode,hb:__d.IDL.hb})"))
session(run, w=900,h=560, wait=3000)
