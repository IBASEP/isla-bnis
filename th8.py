import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:500])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    # locked bike: player near bike without nuts
    print('bikeOK before', ev("(()=>{__d.player.x=__d.bike.x+2;__d.player.z=__d.bike.z;__d.player.y=__d.bike.y;return __d.allNuts()})()"))
    pg.wait_for_timeout(800); pg.screenshot(path='v-ghost.png')
    # unlock and mount
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    print('unl', ev("JSON.stringify(__d.PROG.unl)"))
    ev("(()=>{__d.player.x=__d.bike.x+1;__d.player.z=__d.bike.z;__d.player.y=__d.bike.y;__d.mount()})()")
    print('riding', ev("__d.player.riding"))
    # place on SPUR before first boost
    ev("""(()=>{const S=__d.SPUR,i=Math.max(2,S.ramps[0]-13),a=S.pts[i],b=S.pts[i+1];
      const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      __d.bike.x=a[0];__d.bike.z=a[1];__d.bike.y=S.ys[i];__d.bike.yaw=yaw;__d.player.x=a[0];__d.player.z=a[1];__d.player.y=S.ys[i];__d.player.yaw=yaw;__d.bike.speed=12;})()""")
    pg.keyboard.down('w')
    log=[]
    for i in range(60):
        ev("""(()=>{const S=__d.SPUR;let bi=0,bd=1e9;S.pts.forEach((q,k)=>{const d=Math.hypot(q[0]-__d.bike.x,q[1]-__d.bike.z);if(d<bd){bd=d;bi=k}});
          const t=S.pts[Math.min(S.pts.length-1,bi+3)];let yw=Math.atan2(t[0]-__d.bike.x,t[1]-__d.bike.z); if(bi>=S.pts.length-4) yw=Math.atan2(Math.cos(S.a),Math.sin(S.a)); __d.bike.yaw=yw;__d.player.yaw=yw;})()""")
        pg.wait_for_timeout(250)
        log.append(ev("(()=>[+__d.player.x.toFixed(1),+__d.player.z.toFixed(1),+__d.player.y.toFixed(1),+__d.bike.speed.toFixed(1)])()"))
        if i in (20,30,40,50): pg.screenshot(path=f'v-ride{i}.png')
    pg.keyboard.up('w')
    print(log[::4]); print('MOS',ev("[__d.MOS.x,__d.MOS.z,__d.TY]"))
    print('pet', ev("__d.pets[1].found"))
    b.close()
print(msgs or 'ok')
