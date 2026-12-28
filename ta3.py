import pathlib, math
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':260,'height':160})
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000)
    r = pg.evaluate("""JSON.stringify(__d.PK.pads.map((p,i)=>({i,k:p.kind,x:+p.x.toFixed(1),z:+p.z.toFixed(1),top:+p.top.toFixed(2),r:+p.r.toFixed(2)})))""")
    import json
    pads = json.loads(r)
    prev=None
    for q in pads:
        if prev:
            dist=math.hypot(q['x']-prev['x'],q['z']-prev['z']); gap=dist-prev['r']-q['r']
            print(q['i'],q['k'],'gap %.1f'%gap,'rise %.2f'%(q['top']-prev['top']), 'ctr %.1f'%dist)
        prev=q
    b.close()
