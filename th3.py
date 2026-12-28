import pathlib, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:400])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(3500)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    ev("__d.pets.forEach(p=>{p.found=true; p.mode='follow'}); __d.setChar(0,true)")
    # overview of track
    ev("(()=>{const r=__d.road[100]; __d.player.x=r[0]; __d.player.z=r[1]; __d.player.y=__d.TY; __d.player.air=false; __d.cam.zoom=8.5; __d.cam.pitch=1.3; __d.cam.yaw=0.3; __d.cam.px=r[0]+40; __d.cam.pz=r[1]-30})()")
    pg.wait_for_timeout(3000); pg.screenshot(path='t1-track.png')
    # moto close
    ev("(()=>{const r=__d.road[3]; __d.bike.x=r[0]; __d.bike.z=r[1]; __d.bike.y=__d.TY; __d.player.x=r[0]; __d.player.z=r[1]; __d.player.y=__d.TY+.1; __d.player.air=true; __d.mount()})()")
    pg.wait_for_timeout(1500)
    ev("__d.cam.zoom=.3; __d.cam.pitch=.2; __d.cam.yaw=__d.player.yaw+Math.PI/2+.3")
    pg.wait_for_timeout(2500); pg.screenshot(path='t2-moto-side.png')
    ev("__d.cam.yaw=__d.player.yaw+Math.PI-.6; __d.cam.pitch=.35")
    pg.wait_for_timeout(2000); pg.screenshot(path='t3-moto-back.png')
    ev("__d.cam.yaw=__d.player.yaw+.5; __d.cam.pitch=.15; __d.cam.zoom=.35")
    pg.wait_for_timeout(2000); pg.screenshot(path='t4-moto-front.png')
    b.close()
print(msgs or 'ok')
