import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':640})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:400]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    # find nearest owl tree
    pos = ev("JSON.stringify(__d.fau.ow.map(o=>[o.g.position.x,o.g.position.y,o.g.position.z]))")
    print(pos)
    pg.click('#btnTod'); pg.wait_for_timeout(300); pg.click('#btnTod'); pg.wait_for_timeout(4500)
    ev("""(()=>{const o=__d.fau.ow[0].g.position, pl=__d.player; pl.x=o.x+5; pl.z=o.z+5; pl.y=0; __d.cam.zoom=.7; __d.cam.pitch=.45; __d.cam.yaw=Math.atan2(5,5)})()""")
    pg.wait_for_timeout(2500)
    pg.screenshot(path='c1-night.png')
    ev("""(()=>{const o=__d.fau.ow[0].g.position, pl=__d.player; pl.x=o.x+2.2; pl.z=o.z+2.2; __d.cam.zoom=.35; __d.cam.pitch=.2;})()""")
    pg.wait_for_timeout(2000); pg.screenshot(path='c2-owl.png')
    b.close()
print(msgs or 'ok')
