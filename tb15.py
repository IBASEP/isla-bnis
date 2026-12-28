import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width':390,'height':780}); pg = ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.add_init_script("localStorage.setItem('isla-prog', JSON.stringify({unl:{depor:true,bike:true},visited:{bbazz:1,url:1,edps:1,boveda:1},went:{},disc:{pista:true,'w:carrera':true,'w:musica':true},petsSaved:{}}))")
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000)
    print(pg.evaluate("[...document.querySelectorAll('#places button')].map(b=>b.dataset.id+(b.hidden?'(h)':'')).join(' ')"))
    pg.click('#btnPlaces'); pg.wait_for_timeout(500); pg.screenshot(path='tn-3.png')
    pg.click('#places [data-id="w:musica"]'); pg.wait_for_timeout(3000); print(pg.evaluate("__d.getW().id"))
    b.close()
