import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(3500); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("__d.PROG.unl.bike=true; __d.refreshLock&&__d.refreshLock(); __d.warpTo('valle',true)"); pg.wait_for_timeout(2000)
    ev("""(()=>{const r=__d.road2,p=__d.player,a=r[2],b=r[3];p.x=a[0];p.z=a[1];p.y=__d.W2.ground(a[0],a[1]);__d.mount();__d.bike.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);p.yaw=__d.bike.yaw;window.__i=2;
      window.__steer=setInterval(()=>{const r=__d.road2;let best=0,bd=1e9;for(let k=0;k<r.length;k++){const d=(r[k][0]-p.x)**2+(r[k][1]-p.z)**2;if(d<bd){bd=d;best=k}}const t=r[(best+6)%r.length];const yw=Math.atan2(t[0]-p.x,t[1]-p.z);p.yaw=yw;__d.bike.yaw=yw;window.__i=best;},60);})()""")
    pg.keyboard.down('w'); pg.keyboard.down('Shift')
    log=[]
    for k in range(30):
        pg.wait_for_timeout(1000)
        log.append(ev("[__i,+__d.player.y.toFixed(1),+__d.bike.speed.toFixed(1),__d.player.air?1:0,+Math.hypot(__d.player.x,__d.player.z).toFixed(0)].join(',')"))
        if k in (5,12): pg.screenshot(path=f'vr-{k}.png')
    print(' | '.join(log))
    b.close()
