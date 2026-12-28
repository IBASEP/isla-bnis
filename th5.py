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
    ev("__d.pets.forEach(p=>{p.found=true; p.mode='follow'}); __d.setChar(2,true)")
    # ride on road section after first arc, then steer off
    ev("(()=>{const i=40,r=__d.road[i],q=__d.road[i+1]; __d.bike.x=r[0];__d.bike.z=r[1];__d.bike.y=__d.TY;__d.bike.yaw=Math.atan2(q[0]-r[0],q[1]-r[1]); __d.player.x=r[0];__d.player.z=r[1];__d.player.y=__d.TY+.1;__d.player.air=true; __d.mount(); __d.bike.speed=16})()")
    pg.keyboard.down('w'); pg.keyboard.down('a')
    log=[]
    for i in range(30):
        pg.wait_for_timeout(250)
        log.append(ev("(()=>{const P=__d.player;return [Math.round(P.y),P.on===__d.roadPlat,Math.round(__d.bike.speed)]})()"))
    pg.keyboard.up('a'); pg.keyboard.up('w')
    print(log)
    print(ev("(()=>{const P=__d.player,s=P.safe;return {y:P.y,yaw:P.yaw,safe:s,onRoad:P.on===__d.roadPlat,camYawDiff:Math.atan2(Math.sin(__d.cam.yaw-P.yaw-Math.PI),Math.cos(__d.cam.yaw-P.yaw-Math.PI))}})()"))
    # cat front closeup
    ev("(()=>{__d.dismount(); __d.setChar(0,true)})()")
    ev("(()=>{__d.player.x=-3;__d.player.z=6;__d.player.y=0;__d.player.air=false;__d.player.yaw=Math.PI; __d.pets[0].x=-3;__d.pets[0].z=8;__d.pets[0].y=0;__d.cam.zoom=.2;__d.cam.pitch=.15;__d.cam.yaw=0})()")
    pg.wait_for_timeout(3000); pg.screenshot(path='u4-cat.png')
    b.close()
print(msgs or 'ok')
