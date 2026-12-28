import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=1, has_touch=True, is_mobile=True); pg = ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("['carrera','musica','edps','url','boveda'].forEach(k=>{__d.PROG.disc['w:'+k]=true}); __d.PROG.disc.pista=true")
    ev("__d.warpTo('carrera', true)"); pg.wait_for_timeout(3000)
    pg.screenshot(path='tn-1.png')
    pg.click('#btnPlaces'); pg.wait_for_timeout(600); pg.screenshot(path='tn-2.png')
    b.close()
