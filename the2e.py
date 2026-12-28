import pathlib
from playwright.sync_api import sync_playwright
d=pathlib.Path('.').resolve(); three=(d/'lib/package/build/three.min.js').read_text(); msgs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror',lambda e:msgs.append(str(e)[:300]))
    reqs=[]; pg.on('request',lambda r: reqs.append(r.url) if '/api/' in r.url else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=three))
    pg.goto('http://127.0.0.1:8099/index.html'); pg.wait_for_timeout(5000)
    print('visit:',pg.inner_text('#visit'))
    print('reqs:',reqs)
    pg.reload(); pg.wait_for_timeout(4000); print('after reload reqs:',reqs[-2:], pg.inner_text('#visit'))
    pg.screenshot(path='e2e.png')
    b.close()
print(msgs or 'ok')
