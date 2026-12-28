from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("localStorage.removeItem('isla-poro')")
    ev("""(()=>{const d=window.__d,C=d.CITY; d.player.x=0;d.player.z=12;d.player.y=0; d.cam.yaw=Math.PI; d.cam.pitch=.4; d.cam.zoom=1.3; 
      for(let k=0;k<5;k++){ const c=C.cre.find(q=>q.kind===k&&!q.special); c.state='on'; c.g.visible=true; c.still=true; c.x=-5+k*2.5; c.z=2; c.y=0; c.g.scale.setScalar(1); c.frozen=0; c.tp=999; c.zr=false; c.zt=999; c.yaw=Math.PI; }
      const g=C.cre.find(q=>q.special); g.state='on'; g.gold=true; g.g.visible=true; g.still=true; g.x=-7.5; g.z=5; g.y=0; g.g.scale.setScalar(1); g.yaw=Math.PI; })()""")
    pg.wait_for_timeout(900); pg.screenshot(path='/tmp/l1.png')
    print(ev("JSON.stringify(window.__d.CITY.PADS.slice(0,3).map(p=>[p.x,p.y,p.z]))"))
    ev("""(()=>{const d=window.__d,C=d.CITY; const p=C.PADS.find(q=>q.y===0)||C.PADS[0]; d.player.x=p.x+7; d.player.z=p.z; d.player.y=p.y; d.cam.zoom=.7; d.cam.pitch=.6; d.cam.yaw=Math.PI/2; d.cam.f=0;})()""")
    pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/l3.png')
    ev("""(()=>{const d=window.__d,C=d.CITY; C.PO.g=[0,0,0,0,0]; C.placeItems(); C.items.forEach((it,k)=>{ it.x=-5+k*2.5; it.z=5; }); d.player.x=0;d.player.z=12;d.player.y=0; d.cam.yaw=Math.PI; d.cam.zoom=.6; d.cam.pitch=.3;})()""")
    pg.wait_for_timeout(900); pg.screenshot(path='/tmp/l4.png')
    ev("window.__d.CITY.PO.c=1;window.__d.CITY.setEquip(true,true)"); ev("window.__d.cam.yaw=0.9;window.__d.cam.zoom=.32;window.__d.cam.pitch=.4")
    pg.wait_for_timeout(800); pg.screenshot(path='/tmp/l2.png')
session(run, 900, 560, False, 4000)
