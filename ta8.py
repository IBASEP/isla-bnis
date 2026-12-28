import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':640})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:400]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    print(ev("JSON.stringify({board:[__d.board.x,__d.board.z],mail:[__d.mailbox.x,__d.mailbox.z], zones:Object.fromEntries(Object.entries(__d.zones).map(([k,z])=>[k,[+z.x.toFixed(1),+z.z.toFixed(1)]]))})"))
    for i,(nm,x,z) in enumerate([('board',None,None),('mail',None,None)]):
        t = 'board' if nm=='board' else 'mailbox'
        ev(f"(()=>{{const o=__d.{t}; const pl=__d.player; const L=Math.hypot(o.x,o.z); pl.x=o.x-o.x/L*5; pl.z=o.z-o.z/L*5; pl.y=0; __d.cam.zoom=.8; __d.cam.pitch=.5; __d.cam.yaw=Math.atan2(-o.x,-o.z)+.35;}})()")
        pg.wait_for_timeout(2200); pg.screenshot(path=f'd{i}-{nm}.png')
    b.close()
print(msgs or 'ok')
