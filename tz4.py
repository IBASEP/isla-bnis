import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':320,'height':200})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("""(()=>{__d.pets.forEach(p=>{if(!p.found){p.x=__d.player.x+1;p.z=__d.player.z+1;p.y=0;__d.foundPet(p)}});})()""")
    pg.wait_for_timeout(1500); ev("document.getElementById('mOk')&&document.getElementById('mOk').click()")
    pg.wait_for_timeout(3000); ev("document.getElementById('mOk')&&document.getElementById('mOk').click()")
    prev=None
    for k in range(10):
        pg.wait_for_timeout(2000)
        r=ev("JSON.stringify(__d.pets.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1)]).concat([[+__d.player.x.toFixed(1),+__d.player.z.toFixed(1)]]))")
        print(k*2+2,'s',r)
    b.close()
print(msgs or 'ok')
