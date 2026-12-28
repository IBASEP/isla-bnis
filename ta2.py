import pathlib, sys
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1100,'height':700}, device_scale_factor=1)
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:600])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(6000)
    ev = pg.evaluate
    ev("(()=>{const h=document.getElementById('help'); if(h) h.style.display='none'; const s=document.getElementById('start')||document.getElementById('intro'); })()")
    pg.screenshot(path='a1-start.png')
    ev("(()=>{__d.cam.zoom=2.3;__d.cam.pitch=1.15})()"); pg.wait_for_timeout(1200); pg.screenshot(path='a2-wide.png')
    # pk entrance
    ev("(()=>{const p0=__d.PK.pads[0]; __d.player.x=p0.x*0.8; __d.player.z=p0.z*0.8; __d.cam.zoom=.9; __d.cam.pitch=.5; __d.cam.yaw=Math.atan2(p0.x,p0.z)+.6})()"); pg.wait_for_timeout(1500); pg.screenshot(path='a3-pk.png')
    b.close()
print(msgs[:10] or 'ok')
