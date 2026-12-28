import pathlib, sys
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':260,'height':160})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:500])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.moto=true;__d.PROG.unl.bike=true")
    print('geom', ev("(()=>{const S=__d.SPUR;return {n:S.pts.length,ramps:S.ramps,end:S.pts[S.pts.length-1],endPrev:S.pts[S.pts.length-2],a:S.a,boosts:__d.boosts&&__d.boosts.length}})()"))
    ev("(()=>{__d.player.x=__d.bike.x+1;__d.player.z=__d.bike.z;__d.player.y=__d.bike.y;__d.mount()})()")
    ev("""(()=>{const S=__d.SPUR,i=Math.max(2,S.ramps[0]-@A),a=S.pts[i],b=S.pts[i+1];
      const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      __d.bike.x=a[0];__d.bike.z=a[1];__d.bike.y=S.ys[i];__d.bike.yaw=yaw;__d.player.x=a[0];__d.player.z=a[1];__d.player.y=S.ys[i];__d.player.yaw=yaw;__d.bike.speed=@B;})()""".replace('@A',sys.argv[1]).replace('@B',sys.argv[2]))
    pg.keyboard.down('w')
    for i in range(140):
        ev("""(()=>{const S=__d.SPUR;let bi=0,bd=1e9;S.pts.forEach((q,k)=>{const d=Math.hypot(q[0]-__d.bike.x,q[1]-__d.bike.z);if(d<bd){bd=d;bi=k}});
          const t=S.pts[Math.min(S.pts.length-1,bi+3)];let yw=Math.atan2(t[0]-__d.bike.x,t[1]-__d.bike.z); if(bi>=S.pts.length-4) yw=Math.atan2(Math.cos(S.a),Math.sin(S.a)); __d.bike.yaw=yw;__d.player.yaw=yw;})()""")
        pg.wait_for_timeout(60)
        r=ev("(()=>{const S=__d.SPUR;let bi=0,bd=1e9;S.pts.forEach((q,k)=>{const d=Math.hypot(q[0]-__d.bike.x,q[1]-__d.bike.z);if(d<bd){bd=d;bi=k}});return [bi,+__d.player.x.toFixed(1),+__d.player.z.toFixed(1),+__d.player.y.toFixed(1),+__d.bike.speed.toFixed(1),__d.player.air,Math.hypot(__d.player.x-__d.MOS.x,__d.player.z-__d.MOS.z).toFixed(1)]})()")
        print(i,r)
        if r[3]<23 or (not r[5] and float(r[6])<7): break
    pg.keyboard.up('w')
    b.close()
print(msgs or 'ok')
