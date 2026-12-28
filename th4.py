import pathlib, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:400])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(3500)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    ev("__d.pets.forEach(p=>{p.found=true; p.mode='follow'}); __d.setChar(1,true)")
    # ground close-up: pets walking next to player
    ev("(()=>{__d.player.x=-3;__d.player.z=6;__d.player.yaw=0; __d.pets.forEach((p,i)=>{p.x=-3+(i?1.4:-1.2);p.z=4.5;p.y=0}); __d.cam.zoom=.26;__d.cam.pitch=.3;__d.cam.yaw=Math.PI-.7})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='u1-pets-ground.png')
    # on platform 12
    ev("(()=>{const q=__d.PK.pads[12]; __d.player.x=q.x;__d.player.z=q.z;__d.player.y=q.top+.1;__d.player.air=true;__d.player.vy=0; __d.cam.zoom=.5;__d.cam.pitch=.3})()")
    out=[]
    for i in range(14):
        pg.wait_for_timeout(300)
        out.append(ev("(()=>{const P=__d.player;return __d.pets.map(p=>[Math.round(p.y*10)/10,!!p.fly,Math.round(p.wg*10)/10]).concat([[Math.round(P.y*10)/10]])})()"))
        if i==6: pg.screenshot(path='u2-pets-fly.png')
    print(out)
    ev("__d.cam.zoom=.22;__d.cam.pitch=.15")
    pg.wait_for_timeout(1200); pg.screenshot(path='u3-pets-closeup.png')
    # back to ground
    ev("(()=>{__d.player.x=0;__d.player.z=8;__d.player.y=0;__d.player.air=false})()")
    for i in range(8):
        pg.wait_for_timeout(500)
    print(ev("(()=>__d.pets.map(p=>[Math.round(p.y*10)/10,!!p.fly,Math.round(p.x),Math.round(p.z)]))()"))
    b.close()
print(msgs or 'ok')
