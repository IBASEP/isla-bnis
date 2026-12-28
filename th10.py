import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':390,'height':780}, device_scale_factor=1)
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:500])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    pg.screenshot(path='m-start.png')
    print('spots', ev("JSON.stringify(Object.keys(__d.SPOTS||{}))"))
    # ghost bike
    ev("(()=>{__d.player.x=__d.bike.x+3;__d.player.z=__d.bike.z+1;__d.player.y=__d.bike.y;__d.cam.zoom=1.2;__d.cam.pitch=.4})()")
    pg.wait_for_timeout(1500); pg.screenshot(path='m-ghost.png')
    print('mount locked ->', ev("(()=>{__d.mount();return __d.player.riding})()"))
    # menu
    pg.click("text=Lugares"); pg.wait_for_timeout(500); pg.screenshot(path='m-lugares.png')
    b.close()
print(msgs or 'ok')
