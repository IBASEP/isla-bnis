import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("""(()=>{const a=__d.W1.arrive.valle,p=__d.player;p.x=a.x;p.z=a.z;p.y=a.y;p.yaw=a.yaw;p.air=false;__d.cam.yaw=a.yaw+Math.PI;__d.cam.pitch=.6;__d.cam.zoom=1.5;})()""")
    pg.wait_for_timeout(3500); pg.screenshot(path='tp-1.png')
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(2500)
    ev("""(()=>{const po=__d.portalB,p=__d.player;const nx=Math.sin(po.g.rotation.y),nz=Math.cos(po.g.rotation.y);p.x=po.x+nx*9;p.z=po.z+nz*9;p.y=__d.W2.ground(p.x,p.z);p.yaw=Math.atan2(-nx,-nz);__d.cam.yaw=p.yaw+Math.PI;__d.cam.pitch=.5;__d.cam.zoom=1.6;})()""")
    pg.wait_for_timeout(3500); pg.screenshot(path='tp-2.png')
    ev("__d.warpTo('carrera', true)"); pg.wait_for_timeout(2500)
    ev("""(()=>{const W=__d.WT,p=__d.player,pe=W.pts[W.pts.length-1],yw=W.dirAt(W.pts.length-1);p.x=pe[0]-Math.sin(yw)*14;p.z=pe[1]-Math.cos(yw)*14;p.y=0;p.yaw=yw;__d.bike.yaw=yw;__d.cam.yaw=yw+Math.PI;__d.cam.pitch=.5;__d.cam.zoom=1.6;})()""")
    pg.wait_for_timeout(3500); pg.screenshot(path='tp-3.png')
    b.close()
