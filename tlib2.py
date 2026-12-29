import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('/home/claude/isla')
three = (d / 'lib/package/build/three.min.js').read_text()
def session(fn, w=900, h=560, mobile=False, wait=3500):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width':w,'height':h}, is_mobile=mobile, has_touch=mobile, device_scale_factor=1)
        ctx.add_init_script('window.__allowAllChars=true'); pg = ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
        pg.goto('http://localhost:8765/'+__import__('os').environ.get('PAGE','test-dbg.html')); pg.wait_for_timeout(wait)
        pg.evaluate("document.getElementById('help')&&(document.getElementById('help').dataset.keep=1)")
        try: fn(pg, pg.evaluate)
        finally:
            print('ERRORS:', errs[:6]); b.close()
