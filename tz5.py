import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':800,'height':520})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); ['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock()")
    ev("(()=>{__d.player.x=__d.SHU.x+3; __d.player.z=__d.SHU.z; __d.player.y=__d.SHU.top; __d.pets[1].found=false; __d.foundPet(__d.pets[0])})()"); pg.wait_for_timeout(1000)
    ev("document.getElementById('mOk')&&document.getElementById('mOk').click()"); 
    ev("(()=>{__d.cam.zoom=1.3;__d.cam.pitch=.75;__d.player.x=__d.SL.A[0]; __d.player.z=__d.SL.A[2]; __d.player.y=__d.SL.A[1];})()")
    for k in range(14):
        pg.wait_for_timeout(700)
        r=ev("JSON.stringify([__d.SL.riding,+__d.SL.s.toFixed(0),+__d.player.x.toFixed(0),+__d.player.y.toFixed(0),+__d.player.z.toFixed(0)])")
        print(r)
        if k in (2,6,9): pg.screenshot(path=f'zz-slide{k}.png')
        if '[false' in r and k>3: break
    print(ev("JSON.stringify({x:__d.player.x,z:__d.player.z,y:__d.player.y,pk0:[__d.PK.pads[0].x,__d.PK.pads[0].z]})"))
    pg.wait_for_timeout(800); pg.screenshot(path='zz-end.png')
    b.close()
print(msgs or 'ok')
