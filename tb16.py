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
    ev("__d.warpTo('historia', true)"); pg.wait_for_timeout(2500)
    print(ev("[__d.WH.L.toFixed(0), __d.getW().bound.toFixed(0)].join(' ')"))
    for k in (0,3,5):
        ev("(k=>{const W=__d.WH,s=W.at(46+k*((W.L-100)/5)),p=__d.player;if(p.riding)__d.dismount();p.x=s.x-Math.sin(s.yw)*5;p.z=s.z-Math.cos(s.yw)*5;p.y=W.ground(p.x,p.z);p.yaw=s.yw;__d.cam.yaw=s.yw+Math.PI;__d.cam.pitch=.45;__d.cam.zoom=1.5;})(%d)"%k); pg.wait_for_timeout(2500)
        pg.screenshot(path=f'th-{k}.png')
    ev("(()=>{const W=__d.WH,s=W.at(46+3*((W.L-100)/5)),p=__d.player;p.x=s.x+Math.cos(s.yw)*8;p.z=s.z-Math.sin(s.yw)*8;})()"); 
    # open the nearest spot via E
    ev("(()=>{const W=__d.getW(),p=__d.player;let b=null,bd=1e9;W.spots.forEach(s=>{const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<bd){bd=d;b=s}});p.x=b.x+1;p.z=b.z+2;})()"); pg.wait_for_timeout(800)
    pg.keyboard.press('e'); pg.wait_for_timeout(700); pg.screenshot(path='th-modal.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    ev("(()=>{const W=__d.getW(),p=__d.player,s=W.spots.find(s=>s.id==='__perfil');p.x=s.x;p.z=s.z+3;})()"); pg.wait_for_timeout(800)
    pg.keyboard.press('e'); pg.wait_for_timeout(700); pg.screenshot(path='th-perfil.png')
    b.close()
