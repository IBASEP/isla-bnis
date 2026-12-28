import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    cnt = lambda: ev("(()=>{let n=0,t=0;__d.scene.traverse(o=>{if(o.isMesh||o.isSprite){t++;let v=true,q=o;while(q){if(!q.visible){v=false;break}q=q.parent}if(v)n++}});return n+'/'+t})()")
    print('start', cnt())
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(2500); print('valle', cnt())
    ev("__d.warpTo('musica', true)"); pg.wait_for_timeout(2500); print('musica', cnt())
    ev("__d.warpTo('isla', true)"); pg.wait_for_timeout(2500); print('isla again', cnt())
    ev("__d.cam.pitch=.7;__d.cam.zoom=2.4"); pg.wait_for_timeout(1500); pg.screenshot(path='tq-isla.png')
    print('mailbox/board visible', ev("[__d.board.g.visible, __d.mailbox.g.visible].join()"))
    b.close()
