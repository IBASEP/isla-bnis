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
    print(ev("JSON.stringify(__d.PORTALS.filter(p=>p.to==='historia').map(p=>[p.W&&p.W.id,p.x,p.z]))"))
    print(ev("Object.keys(__d.PORTALS[0])"))
    ev("(()=>{const po=__d.PORTALS.find(p=>p.to==='historia');const p=__d.player;p.x=po.x;p.z=po.z;p.y=__d.W1.ground(po.x,po.z);})()"); pg.wait_for_timeout(3500)
    print('world', ev("__d.getW().id"), ev("__d.player.x.toFixed(1)+','+__d.player.z.toFixed(1)"))
    pg.screenshot(path='tw-arrive.png')
    b.close()
