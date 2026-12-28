import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("__d.warpTo('musica', true)"); pg.wait_for_timeout(2200)
    ev("(()=>{const p=__d.player;__d.dismount();p.x=0;p.z=9;p.y=0;})()"); pg.wait_for_timeout(1200)
    print(ev("JSON.stringify({r:__d.player.riding,x:__d.player.x,z:__d.player.z,y:__d.player.y,sp:__d.getW().spots.map(s=>[s.id,s.x,s.z,s.r]),w:__d.getW().id,warp:__d.player.warp})"))
    print(ev("(()=>{const b=document.getElementById('prompt');return b.innerHTML+'|'+b.hidden})()"))
    b.close()
