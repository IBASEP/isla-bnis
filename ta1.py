import pathlib, sys
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1100,'height':700}, device_scale_factor=1)
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:600])))
    pg.on('console', lambda m: msgs.append((m.type, m.text[:300])) if m.type in ('error','warning') else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(6000)
    ev = pg.evaluate
    ev("(()=>{const h=document.getElementById('help'); if(h) h.style.display='none'})()")
    pg.screenshot(path='a1-start.png')
    print(ev("JSON.stringify(Object.keys(window.__d||{}))")[:900])
    b.close()
print(msgs[:10] or 'ok')
