from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("""(()=>{const d=window.__d,C=d.CITY;const c=C.cre.find(q=>q.kind===5&&!q.special);d.player.x=-2.5;d.player.z=30;d.player.y=0;d.cam.yaw=Math.PI;d.cam.zoom=.4;d.cam.pitch=.18;c.x=0;c.z=33;c.y=0;c.h=0;c.state='on';c.still=true;c.yaw=Math.PI;c.g.visible=true;c.g.scale.setScalar(1);window.__bk=c;
    const b=C.cre.find(q=>q.kind===0&&!q.special&&!q.dark);b.x=2.6;b.z=33;b.state='on';b.still=true;b.yaw=Math.PI;b.g.visible=true;b.g.scale.setScalar(1);})()""")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/b1.png')
    ev("window.__bk.yaw=Math.PI*0.7"); pg.wait_for_timeout(600); pg.screenshot(path='/tmp/b2.png')
session(run, 900, 600, False, 3500)
