import sys,pathlib,json
from playwright.sync_api import sync_playwright
# usage: shot.py out.png "setup js" [wait_ms] [w h]
d = pathlib.Path('/home/claude/isla')
three = (d / 'lib/package/build/three.min.js').read_text()
out=sys.argv[1]; js=sys.argv[2]; wait=int(sys.argv[3]) if len(sys.argv)>3 else 1500
w=int(sys.argv[4]) if len(sys.argv)>4 else 800; h=int(sys.argv[5]) if len(sys.argv)>5 else 480
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':w,'height':h}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.on('console', lambda m: print('LOG', m.text) if m.type=='error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(3500)
    pg.evaluate("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    r=pg.evaluate(js)
    if r is not None: print(r)
    pg.wait_for_timeout(wait); pg.screenshot(path=out); b.close()
