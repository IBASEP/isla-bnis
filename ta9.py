import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: msgs.append(str(e)[:400]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    pg.screenshot(path='e1-mobile.png')
    ev("localStorage.setItem('isla-prog', JSON.stringify({test:1}))")
    pg.click('#btnReset'); pg.wait_for_timeout(500); pg.screenshot(path='e2-reset1.png')
    pg.click('#rs2'); pg.wait_for_timeout(800); pg.screenshot(path='e3-reset2.png')
    print('after step1 stored:', ev("localStorage.getItem('isla-prog')"))
    pg.click('#rs4'); pg.wait_for_timeout(2500)
    print('after confirm stored:', ev("localStorage.getItem('isla-prog')"))
    b.close()
print(msgs or 'ok')
