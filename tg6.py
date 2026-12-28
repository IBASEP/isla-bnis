import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    # móvil
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:400])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    pg.screenshot(path='q1-mobile.png')
    pg.click('#btnChar'); pg.wait_for_timeout(400); pg.screenshot(path='q2-mobile-chars.png')
    pg.click('#chars button[data-i="3"]'); pg.wait_for_timeout(800)
    pg.click('#btnCol'); pg.wait_for_timeout(600); pg.screenshot(path='q3-mobile-col.png')
    pg.click('.stars button[data-n="4"]'); pg.fill('#rText', 'Muy buen portafolio'); pg.click('#rSend'); pg.wait_for_timeout(800)
    pg.screenshot(path='q4-mobile-rated.png')
    print('rating local', pg.evaluate("localStorage.getItem('isla-rating')"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    print('modal cerrado', pg.evaluate("document.getElementById('modal').hidden"))
    # desktop: modal colección con commits
    ctx2 = b.new_context(viewport={'width':1000,'height':620})
    pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: msgs.append(('PAGEERROR2', str(e)[:400])))
    pg2.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg2.goto('file://'+str(d/'test-dbg.html')); pg2.wait_for_timeout(4000)
    pg2.evaluate("__d.commits[0].got=true"); 
    # teclado: espacio salta
    pg2.keyboard.press('Space'); pg2.wait_for_timeout(250); print('air', pg2.evaluate("__d.player.air"))
    pg2.wait_for_timeout(1500)
    pg2.keyboard.press('KeyC'); pg2.wait_for_timeout(500); print('toast', pg2.inner_text('#toast'))
    # vista rápida
    pg2.click('#btnQuick'); pg2.wait_for_timeout(600); print('quick', pg2.evaluate("!document.getElementById('quick').hidden"))
    b.close()
print(msgs or 'sin errores')
