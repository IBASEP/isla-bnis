from tlib2 import session
import sys
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("""(()=>{const d=window.__d,C=d.CITY; C.noAggro=true; d.cam.yaw=0; d.cam.zoom=.3; d.cam.pitch=.12; d.hero.visible=false;
      const ks=[0,1,2,3,4]; ks.forEach((k,i)=>{const c=C.cre.find(q=>q.kind===k&&!q.special&&!q.dark); c.state='on'; c.g.visible=true; c.x=22+i*5; c.z=54; c.tx=c.x;c.tz=c.z; c.g.scale.setScalar(1); c.yaw=0; c.still=true; window['__k'+k]=c;});
      C.cre.forEach(c=>{ if(!ks.some(k=>window['__k'+k]===c)){c.state='off';c.g.visible=false;} });
    })()""")
    for k in range(5):
        ev("(()=>{const d=window.__d,c=window['__k%d']; d.player.x=c.x-1.7; d.player.z=c.z+3.2; d.cam.px=c.x-1.7; d.cam.pz=c.z+3.2; d.cam.yaw=-0.3; })()"%k); pg.wait_for_timeout(900)
        pg.screenshot(path='/tmp/ck%d.png'%k, clip={'x':200,'y':20,'width':600,'height':480})
session(run, 1000, 560, False, 3500)
