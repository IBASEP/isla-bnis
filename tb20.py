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
    ev("__d.warpTo('boveda', true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player;p.x=36;p.z=-10;p.y=0;p.yaw=Math.PI/2+.5;__d.cam.yaw=Math.PI/2+.3+Math.PI;__d.cam.pitch=.12;__d.cam.zoom=1.0;})()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='tg-hint.png')
    b.close()
