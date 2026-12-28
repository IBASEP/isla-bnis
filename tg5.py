import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:400])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    ev("__d.pets.forEach(p=>{p.found=true; p.mode='follow'}); __d.setChar(2,true)")
    ev("(()=>{const r=__d.road[3]; __d.player.x=r[0]; __d.player.z=r[1]; __d.player.y=29; __d.player.air=true; __d.bike.x=r[0]; __d.bike.z=r[1]; __d.mount()})()")
    pg.wait_for_timeout(1500)
    ev("__d.cam.zoom=.33; __d.cam.pitch=.25; __d.cam.yaw=__d.player.yaw+Math.PI/2+.4")
    pg.wait_for_timeout(2500); pg.screenshot(path='n1-ride-side.png')
    ev("__d.cam.yaw=__d.player.yaw+Math.PI-.5; __d.cam.zoom=.4")
    pg.wait_for_timeout(2000); pg.screenshot(path='n2-ride-back.png')
    ev("__d.warpTo('w2')"); pg.wait_for_timeout(3500)
    ev("__d.cam.zoom=1.5; __d.cam.pitch=.38; __d.cam.yaw=0")
    pg.wait_for_timeout(2500); pg.screenshot(path='n3-w2.png')
    ev("(()=>{const r=__d.road2[40]; __d.player.x=r[0]; __d.player.z=r[1]; __d.cam.zoom=1.8; __d.cam.pitch=.32; __d.cam.yaw=1})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='n4-w2road.png')
    b.close()
print(msgs or 'ok')
