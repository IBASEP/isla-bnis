import pathlib
from playwright.sync_api import sync_playwright
three = pathlib.Path('/home/claude/isla/lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':600}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('C:'+m.text) if m.type in('error',) else None)
    pg.on('response', lambda r: print('RESP', r.status, r.url) if '/api/' in r.url else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('http://127.0.0.1:8899/dbg.html'); pg.wait_for_timeout(3000)
    print(pg.evaluate("(async()=>{const l=await __d.mpLoad(); return JSON.stringify(l.map(t=>[t.title,t.url,t.demo]))})()"))
    print(errs[:5]); b.close()
