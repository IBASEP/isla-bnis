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
    ev("__d.pets.forEach(p=>{p.found=true; p.mode='follow'})")
    for k,ri in enumerate([63,146,188]):
        ev(f"""(()=>{{const i={ri}-9, r=__d.road[i], q=__d.road[i+1]; __d.bike.x=r[0]; __d.bike.z=r[1]; __d.bike.y=__d.TY; __d.bike.yaw=Math.atan2(q[0]-r[0],q[1]-r[1]); if(!__d.player.riding){{__d.mount()}} __d.player.x=r[0];__d.player.z=r[1];__d.player.y=__d.TY;__d.player.yaw=__d.bike.yaw;__d.player.air=false;__d.player.vx=0;__d.player.vz=0;__d.bike.speed=18; __d.player.safe={{x:r[0],z:r[1],y:__d.TY,yaw:__d.bike.yaw}}}})()""")
        pg.keyboard.down('w')
        res=[]
        for s in range(26):
            pg.wait_for_timeout(100)
            res.append(ev("(()=>{const P=__d.player;return [Math.round(P.y*10)/10,P.on===__d.roadPlat,Math.round(__d.bike.speed*10)/10, P.air]})()"))
        pg.keyboard.up('w')
        mx=max(r[0] for r in res)
        print('ramp',ri,[(r[0],r[1],r[2],r[3]) for r in res[:26]])
        if k==0:
            pass
    b.close()
print(msgs or 'ok')
