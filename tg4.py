from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.cam.zoom=.34; __d.cam.pitch=.8; __d.setChar(0)")
    ev("(()=>{__d.player.x=0;__d.player.z=5.5;__d.player.yaw=Math.PI;})()")
    ev("__d.pets.forEach((p,i)=>{p.found=true;p.mode='follow';p.mk.g.visible=true;p.x=(i?1.2:-1.1);p.z=7.2;p.y=0})")
    ev("__d.cam.yaw=Math.PI"); pg.wait_for_timeout(1500)
    for k,tI in enumerate([1.5,3.6,6.0,9.0]):
        ev("__d.setIdle(%f)"%(15+tI)); pg.wait_for_timeout(700)
        print(ev("JSON.stringify({gt:__d.IDL.gt})"))
        pg.screenshot(path='g5-pets-%d.png'%k)
session(run, w=900,h=560, wait=3000)
