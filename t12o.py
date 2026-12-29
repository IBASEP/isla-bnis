from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("(()=>{const d=window.__d; d.PROG.unl.deadpool=true; d.setChar(d.CHARS.findIndex(c=>c.id==='deadpool')); const C=d.CITY; C.PO.c=1; C.PO.g=[1,1,1,1,1]; const p=d.player; p.x=0;p.z=6;p.y=0; d.cam.zoom=.3; d.cam.pitch=.12; p.yaw=0; window.__d.hero.rotation.y=0;})()"); pg.wait_for_timeout(800)
    ev("window.__d.cam.yaw=Math.PI"); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/dp_back.png')
    ev("window.__d.cam.yaw=0"); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/dp_front.png')
    ev("window.__d.CITY.setEquip(true,true); window.__d.cam.yaw=Math.PI/2; window.__d.cam.zoom=.6"); pg.wait_for_timeout(900); pg.screenshot(path='/tmp/dp_sling.png')
session(run, 900, 600, False, 3500)
