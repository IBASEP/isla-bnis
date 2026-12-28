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
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("""(()=>{const p=__d.player,M=__d.MOS;p.x=M.x+M.tx*4;p.z=M.z+M.tz*4;p.y=M.top;p.air=false;p.yaw=Math.atan2(M.tx,M.tz);__d.cam.yaw=p.yaw+Math.PI;__d.cam.pitch=.7;__d.cam.zoom=2.2;})()""")
    pg.wait_for_timeout(3500); pg.screenshot(path='tm-2.png')
    print(ev("[__d.pets[1].found, __d.player.on?'on':'noon'].join(' ')"))
    b.close()
