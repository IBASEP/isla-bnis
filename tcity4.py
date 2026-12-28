from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    r = ev("""(()=>{const C=__d.CITY; const pd=C.PADS.find((p,i)=>p.y===0&&p.vy<35&&C.BLD.some(b=>!b.enter&&Math.abs(b.cz-p.z)<.01&&(p.x-b.x1>3&&p.x-b.x1<3.5))); const b=C.BLD.find(b=>!b.enter&&Math.abs(b.cz-pd.z)<.01&&(pd.x-b.x1>3&&pd.x-b.x1<3.5)); const p=__d.player; p.x=pd.x; p.z=pd.z; p.y=0; p.air=false; p.vx=p.vz=0; __d.cam.yaw=Math.PI/2; __d.cam.pitch=.4; __d.cam.zoom=1.4; window.__b=b; return [b.h,b.x1,pd.x,pd.vy]})()""")
    print('pad->roof', r)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(2600); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(600)
    print('end', ev("[__d.player.x,__d.player.y,__d.player.z,__d.player.air, window.__b.x1, window.__b.h]"))
    pg.screenshot(path='/tmp/c10.png')
    # smoke all missions
    for i in range(20):
        ev("__d.CITY.startMission(%d)"%i); pg.wait_for_timeout(250)
    ev("__d.CITY.endMission(false,'x')")
    # mission 5: checkpoints
    ev("__d.CITY.startMission(4)")
    pts=ev("__d.CITY.MIS[4].pts")
    for q in pts:
        ev("(()=>{const p=__d.player; p.x=%f; p.z=%f; p.y=0; p.air=false;})(); 0"%(q[0],q[1])); pg.wait_for_timeout(260)
    print('after cp', ev("[__d.CITY.ST.cur, Object.keys(__d.CITY.ST.done)]"))
    # mission 9 enter
    ev("__d.CITY.startMission(8)")
    for k in range(5):
        ev("""(()=>{const bs=__d.CITY.BLD.filter(b=>b.enter&&b.inner); const b=bs[%d]; const p=__d.player; p.x=b.cx; p.z=b.cz; p.y=0; p.air=false; })(); 0"""%k); pg.wait_for_timeout(260)
    print('after enter', ev("[__d.CITY.ST.cur&&__d.CITY.ST.cur.p, Object.keys(__d.CITY.ST.done)]"))
    # mission 19 landmarks
    ev("__d.CITY.startMission(18)")
    for k in range(6):
        ev("""(()=>{const l=__d.CITY.LM[%d]; const p=__d.player; p.x=l.x; p.z=l.z+(l.z>0?-3:3); p.y=0; p.air=false; })(); 0"""%k); pg.wait_for_timeout(260)
    print('after lm', ev("[__d.CITY.ST.cur&&__d.CITY.ST.cur.p, Object.keys(__d.CITY.ST.done)]"))
session(run, w=1000, h=600, wait=3000)
