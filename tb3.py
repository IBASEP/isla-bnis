import pathlib, sys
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
    for w in sys.argv[1:]:
        name, _, rest = w.partition(':'); x,z,yaw = (rest.split(',')+['','',''])[:3] if rest else ('','','')
        ev(f"__d.warpTo('{name}', true)"); pg.wait_for_timeout(2500)
        if x: ev(f"(()=>{{const p=__d.player;p.x={x};p.z={z};p.y=__d.getW().ground(p.x,p.z);p.yaw={yaw or 0};__d.bike.yaw=p.yaw;__d.cam.yaw=p.yaw+Math.PI;}})()")
        ev("__d.cam.pitch=.42; __d.cam.zoom=1.9"); pg.wait_for_timeout(2500)
        pg.screenshot(path=f'tc-{name}.png'); ev("document.getElementById('modal').hidden=true")
    b.close()
