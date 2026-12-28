import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':640})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5500)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    pg.click('#btnTod'); pg.wait_for_timeout(300); pg.click('#btnTod'); pg.wait_for_timeout(5000)
    print('state0', ev("JSON.stringify(__d.fau.ow.map(o=>o.state))"))
    ev("""(()=>{const o=__d.fau.ow[0], pl=__d.player; pl.x=o.slot.t.x+1.5; pl.z=o.slot.t.z+1.5; pl.y=0; __d.cam.zoom=.9; __d.cam.pitch=.5;})()""")
    for k in range(8):
        pg.wait_for_timeout(500)
        print(k, ev("JSON.stringify([__d.fau.ow[0].state, __d.fau.ow[0].g.position.toArray().map(v=>+v.toFixed(1))])"))
        if k==2: pg.screenshot(path='z2-owlfly.png')
    print('slots used', ev("__d.fau.slots.filter(s=>s.owl).length"))
    pg.screenshot(path='z3-owl-after.png')
    b.close()
print(msgs or 'ok')
