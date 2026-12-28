from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    # historia: cartel de versión
    ev("__d.warpTo('historia')"); pg.wait_for_timeout(2500)
    ev("""(()=>{const W=__d.WH, s0=W.pts[0], d=W.dirAt(2), fx=Math.sin(d), fz=Math.cos(d); let px=s0[0], pz=s0[1]; for(let k=0;k<400&&Math.hypot(px,pz)<W.bound-11;k++){px+=fx;pz+=fz;}
      const p=__d.player; p.x=px-fx*50; p.z=pz-fz*50; p.y=W.ground(p.x,p.z); p.yaw=d; __d.cam.yaw=d+Math.PI; __d.cam.pitch=-.35; __d.cam.zoom=1.6;})(); 0""")
    pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/v_sign.png')
    # edps: portal detrás
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    ev("(()=>{__d.cam.pitch=.3;})(); 0"); pg.wait_for_timeout(700)
    pg.screenshot(path='/tmp/v_back.png')
    ev("__d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/v_race.png')
    # contacto
    ev("__d.warpTo('w1')"); pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/v_ui.png')
session(run, w=1000, h=600, wait=2500)
