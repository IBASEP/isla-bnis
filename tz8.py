import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':900,'height':560}); pg = ctx.new_page()
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    ctx.route('https://isbastian.com/**', lambda r: r.abort()); ctx.route('https://url.isbastian.com/**', lambda r: r.abort())
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    for nm in ('BBazz','url'):
        pg.click('#btnPlaces'); pg.wait_for_timeout(300)
        pg.click(f'#places button[data-id="{nm.lower()}"]'); pg.wait_for_timeout(2500)
        print(nm, 'panel', ev("!document.getElementById('panel').hidden"), 'went', ev("JSON.stringify(__d.PROG.went)"), 'visited', ev("JSON.stringify(__d.PROG.visited)"), 'proj', ev("document.getElementById('projN').textContent"))
        pg.click('#panel .links a.btn'); pg.wait_for_timeout(800)
        pg.click('#pClose'); pg.wait_for_timeout(500)
        print('  after click went', ev("JSON.stringify(__d.PROG.went)"), 'unl', ev("JSON.stringify(__d.PROG.unl)"), 'modal', ev("!document.getElementById('modal').hidden"))
    pg.screenshot(path='zq-ing.png')
    ev("document.getElementById('modal').hidden=true; __d.showClue()"); pg.wait_for_timeout(500); pg.screenshot(path='zq-clue.png')
    b.close()
print(msgs or 'ok')
