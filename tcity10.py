from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle',true)"); pg.wait_for_timeout(3500)
    ev("(()=>{const C=__d.CITY; C.ST.inv=0; C.cre.forEach(c=>{if(c.state==='on'){c.x=200;c.z=200;}}); })(); 0")
    # 1 foot contact
    ev("(()=>{const C=__d.CITY,p=__d.player,c=C.cre.find(c=>c.state==='on'); c.still=true; c.x=p.x+.6; c.z=p.z; c.y=0; window.__c=c;})(); 0"); pg.wait_for_timeout(700)
    print('foot hurt', ev("[__d.CITY.ST.hp, __d.CITY.ST.inv>0, window.__c.state]"))
    # 2 stomp
    ev("(()=>{const C=__d.CITY,p=__d.player,c=window.__c; C.ST.inv=0; p.x=c.x; p.z=c.z; p.y=1.9; p.air=true; p.vy=-6; p.vx=p.vz=0;})(); 0"); pg.wait_for_timeout(500)
    print('stomp', ev("[window.__c.state, __d.CITY.ST.kills, __d.player.vy>0]"))
    # 3 bike ram
    ev("(()=>{__d.PROG.unl.bike=true; __d.mount(); })(); 0"); pg.wait_for_timeout(400)
    ev("(()=>{const C=__d.CITY,p=__d.player,c=C.cre.find(c=>c.state==='on'&&!c.special); c.still=true; C.ST.inv=0; p.x=c.x-1.2; p.z=c.z; p.y=0; __d.bike.speed=12; window.__c2=c;})(); 0"); pg.wait_for_timeout(250)
    print('ram', ev("[window.__c2.state, __d.player.riding]"))
    # 4 slow bike
    ev("(()=>{const C=__d.CITY,p=__d.player,c=C.cre.find(c=>!c.special&&c!==window.__c&&c!==window.__c2); c.state='on'; c.g.visible=true; c.y=0; c.still=true; C.ST.inv=0; c.x=p.x+.8; c.z=p.z; p.x=c.x-.8; p.z=c.z; p.y=0; __d.bike.speed=0; window.__c3=c;})(); 0"); pg.wait_for_timeout(500)
    print('slow', ev("[window.__c3.state, __d.player.riding, __d.CITY.ST.hp]"))
    # 5 death
    ev("(()=>{const C=__d.CITY; C.ST.hp=20; C.ST.inv=0; const p=__d.player,c=window.__c3; c.state='on'; c.g.visible=true; c.x=p.x+.5;c.z=p.z; })(); 0"); pg.wait_for_timeout(700)
    print('death', ev("[__d.CITY.ST.hp, __d.player.x, __d.player.z]"))
    # turbo
    ev("__d.mount(); (()=>{__d.CITY.ST.fx.turbo=9;})(); 0"); pg.wait_for_timeout(300)
    print('mega', ev("__d.bike.mega"))
session(run, w=900, h=600, wait=2500)
