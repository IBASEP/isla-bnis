from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    ev("""(()=>{const p=__d.player; p.x=-60; p.z=-16; p.y=0; p.yaw=0; __d.cam.yaw=Math.PI; __d.cam.pitch=.28; __d.cam.zoom=1.1; })(); 0""")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/c6.png')
    # fall test: walk into chasm
    ev("""(()=>{const p=__d.player; p.x=-60; p.z=-3; p.y=5; p.air=true; p.vy=0; p.vx=0;p.vz=0; })(); 0""")
    pg.wait_for_timeout(1200); print('fall y', ev("[__d.player.x,__d.player.y,__d.player.z]"))
    pg.wait_for_timeout(2500); print('after respawn', ev("[__d.player.x,__d.player.y,__d.player.z]"))
    # interior
    r = ev("""(()=>{const b=__d.CITY.BLD.find(b=>b.enter&&b.h===9); const p=__d.player; const d=b.door; const dx=d==='+x'?1:d==='-x'?-1:0, dz=d==='+z'?1:d==='-z'?-1:0; p.x=b.cx+dx*(b.x1-b.x0)/2+dx*6; p.z=b.cz+dz*(b.z1-b.z0)/2+dz*6; p.y=0; p.yaw=Math.atan2(-dx,-dz); __d.cam.yaw=p.yaw+Math.PI; __d.cam.pitch=.3; __d.cam.zoom=.9; return [b.cx,b.cz,d,p.x,p.z]})()""")
    print('int', r)
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(1700); pg.keyboard.up('ArrowUp')
    print('inside', ev("[__d.player.x,__d.player.z]"))
    pg.wait_for_timeout(500); pg.screenshot(path='/tmp/c7.png')
    # mission 1
    ev("__d.CITY.startMission(0)"); pg.wait_for_timeout(500)
    ev("(()=>{__d.CITY.cre.filter(c=>c.state==='on').slice(0,5).forEach(c=>__d.CITY.popCre(c,'t'));})(); 0"); pg.wait_for_timeout(400)
    print('mission', ev("[__d.CITY.ST.cur&&__d.CITY.ST.cur.p, __d.CITY.ST.score, __d.CITY.ST.kills]"))
    pg.screenshot(path='/tmp/c8.png')
    # tower
    r=ev("""(()=>{const t=__d.CITY.TOWERS[0]; const p=__d.player; p.x=t.x; p.z=t.z+30; p.y=0; __d.cam.yaw=Math.PI; __d.cam.pitch=.1; __d.cam.zoom=3; return t})()""")
    pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/c9.png')
session(run, w=1000, h=600, wait=3000)
