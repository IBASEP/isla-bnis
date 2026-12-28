import pathlib, sys, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':260,'height':160}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock(); __d.mount()")
    for off,deg in [(2.5,25),(2.5,35),(0,45),(2.5,15)]:
        ev("""((off,deg)=>{const P=__d.SPUR,n=P.pts.length,i=n-12,p=__d.player,a=P.pts[i],b=P.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,rx=-dz,rz=dx;
          p.x=a[0]+rx*off;p.z=a[1]+rz*off;p.y=__d.TY;p.air=false;p.on=null;
          const h=Math.atan2(dx,dz); /* yaw straight */ const yaw=h - deg*Math.PI/180*(-1); 
          // right side of travel = (rx,rz); choose yaw toward right
          const yr=Math.atan2(dx*Math.cos(deg*Math.PI/180)+rx*Math.sin(deg*Math.PI/180), dz*Math.cos(deg*Math.PI/180)+rz*Math.sin(deg*Math.PI/180));
          p.yaw=yr;__d.bike.yaw=yr;__d.bike.speed=21;p.vy=9;p.air=true;window.__lnd=null;})(%f,%f)"""%(off,deg))
        pg.wait_for_timeout(3000)
        print(off,deg,'->', ev("[__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1),__d.player.air,!!__d.player.on, Math.hypot(__d.player.x-__d.MOS.x,__d.player.z-__d.MOS.z).toFixed(1), __d.MOS.top.toFixed(1)].join(' ')"))
    b.close()
