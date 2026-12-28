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
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock()")
    ev("(()=>{const P=__d.PK.pads[8]; const pl=__d.player; pl.x=P.x; pl.z=P.z; pl.y=P.top+.05; pl.air=true; pl.vy=-1;})()")
    pg.wait_for_timeout(1500)
    print('lastCp', ev("JSON.stringify(__d.pk.lastCp)"), 'btn hidden', ev("document.getElementById('btnCp').hidden"))
    ev("(()=>{const pl=__d.player; pl.x=0; pl.z=5; pl.y=0; pl.air=false; pl.on=null;})()")
    pg.wait_for_timeout(800)
    print('btn hidden after fall', ev("document.getElementById('btnCp').hidden"))
    pg.click('#btnCp'); pg.wait_for_timeout(600)
    print('player', ev("JSON.stringify([__d.player.x,__d.player.y,__d.player.z])"), 'pad8', ev("JSON.stringify([__d.PK.pads[8].x,__d.PK.pads[8].top,__d.PK.pads[8].z])"))
    b.close()
print(msgs or 'ok')
