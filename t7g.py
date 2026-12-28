from tlib2 import session
import sys
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("""(()=>{const d=window.__d,C=d.CITY; C.noAggro=true; d.player.x=30;d.player.z=59.5;d.player.y=0; d.cam.yaw=0; d.cam.zoom=.42; d.cam.pitch=.22; d.player.x=30; d.hero.visible=false;
      const ks=[0,1,2,3,4]; ks.forEach((k,i)=>{const c=C.cre.find(q=>q.kind===k&&!q.special&&!q.dark)||C.cre.find(q=>q.kind===k); c.state='on'; c.g.visible=true; c.x=25+i*2.5; c.z=54; c.yaw=0; c.tx=c.x;c.tz=c.z; c.g.scale.setScalar(1); c.still=true; window['__k'+k]=c;});
      C.cre.forEach(c=>{ if(!ks.some(k=>window['__k'+k]===c)){c.state='off';c.g.visible=false;} });
    })()""")
    pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/c1.png')
    errs = ev("window.__errs||0")
session(run, 1000, 560, False, 3500)
