from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("""(()=>{const d=window.__d,C=d.CITY; d.player.x=0;d.player.z=12;d.player.y=0; d.cam.yaw=Math.PI; d.cam.pitch=.35; d.cam.zoom=.5;
      [3,4].forEach((k,i)=>{ const c=C.cre.find(q=>q.kind===k&&!q.special); c.state='on'; c.g.visible=true; c.still=true; c.x=-1.5+i*3; c.z=7; c.y=0; c.g.scale.setScalar(1); c.frozen=0; c.tp=999; c.zt=999; c.yaw=0; }); })()""")
    pg.wait_for_timeout(900); pg.screenshot(path='/tmp/g1.png')
session(run, 900, 560, False, 4000)
