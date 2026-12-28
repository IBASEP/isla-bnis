import pathlib, sys
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':700,'height':440}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("__d.warpTo('musica', true)"); pg.wait_for_timeout(3500)
    print(ev("""(()=>{const out=[];const p=__d.player;__d.scene.traverse(o=>{if(!o.isMesh&&!o.isSprite)return;let v=true,q=o;while(q){if(!q.visible){v=false;break}q=q.parent}if(!v)return;const wp=o.getWorldPosition(new o.position.constructor());const dd=Math.hypot(wp.x-p.x,wp.z-p.z);if(dd<14&&wp.y<12)out.push(o.type+' '+(o.material&&o.material.color?o.material.color.getHexString():'')+' '+wp.x.toFixed(1)+','+wp.y.toFixed(1)+','+wp.z.toFixed(1)+' par:'+(o.parent&&o.parent.type))});return out.slice(0,25).join('\\n')})()"""))
    print('cam', ev("[__d.cam.yaw,__d.cam.pitch,__d.cam.dist, __d.camera.position.y].join(',')"))
    b.close()
