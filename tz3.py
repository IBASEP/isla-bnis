import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':700,'height':560})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5500)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); document.querySelector('.hud.tl').style.display='none';document.querySelector('.hud.tr').style.display='none'")
    for idx,nm in ((3,'musico'),(1,'moto')):
        ev(f"(()=>{{__d.PROG.unl.musico=true;__d.PROG.unl.moto=true; __d.setChar({idx}, true); const pl=__d.player; pl.x=0;pl.z=14;pl.y=0; pl.yaw=0; __d.cam.zoom=.22; __d.cam.pitch=.15; __d.cam.yaw=0.0;}})()")
        pg.wait_for_timeout(1500); pg.screenshot(path=f'zs-{nm}-front.png', clip={'x':200,'y':140,'width':300,'height':300})
        ev("__d.cam.yaw=Math.PI")
        pg.wait_for_timeout(1200); pg.screenshot(path=f'zs-{nm}-back.png', clip={'x':200,'y':140,'width':300,'height':300})
    b.close()
print(msgs or 'ok')
