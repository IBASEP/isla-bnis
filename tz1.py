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
    pg.screenshot(path='z1-start.png')
    print(ev("JSON.stringify({chips:document.querySelector('#pchip')&&document.querySelector('#pchip').innerText, notes:__d.notesList.length, slots:__d.fau.slots.length, owls:__d.fau.ow.length, cp:document.getElementById('btnCp').hidden, spots:__d.SPOTS.map(s=>s.id)})"))
    print(ev("JSON.stringify(__d.SL.pts[0].concat(__d.SL.E, [__d.SL.len]))"))
    b.close()
print(msgs or 'ok')
