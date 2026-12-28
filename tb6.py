import pathlib, sys, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock(); __d.mount()")
    print(ev("JSON.stringify({mos:[__d.MOS.x,__d.MOS.z,__d.MOS.top,__d.MOS.r], n:__d.SPUR.pts.length, end:__d.SPUR.pts[__d.SPUR.pts.length-1], a:__d.SPUR.a})"))
    ev("""(()=>{const P=__d.SPUR,n=P.pts.length,i=n-12,p=__d.player,a=P.pts[i],b=P.pts[i+1];p.x=a[0];p.z=a[1];p.y=__d.TY;p.air=false;const yw=Math.atan2(b[0]-a[0],b[1]-a[1]);p.yaw=yw;__d.bike.yaw=yw;__d.bike.x=p.x;__d.bike.z=p.z;__d.cam.yaw=yw+Math.PI;__d.cam.pitch=.5;__d.cam.px=p.x;__d.cam.pz=p.z;__d.cam.py=p.y;})()""")
    pg.wait_for_timeout(2500); pg.screenshot(path='tm-1.png')
    b.close()
