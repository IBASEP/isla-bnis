import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':600,'height':420}, device_scale_factor=2).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    idx=ev("__d.CHARS.findIndex(c=>c.id==='motero')")
    ev("__d.setChar(%d,true)"%idx); pg.wait_for_timeout(500)
    for nm,off in (('back',0),('front',3.14159)):
        ev("(o=>{const p=__d.player;p.x=20;p.z=20;__d.cam.yaw=p.yaw+o;__d.cam.pitch=.15;__d.cam.zoom=.55;})(%f)"%off); pg.wait_for_timeout(1200)
        pg.screenshot(path=f'tm-{nm}.png', clip={'x':150,'y':80,'width':300,'height':260})
    b.close()
