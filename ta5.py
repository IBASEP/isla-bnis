import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':600})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:400]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); ['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock()")
    ev("(()=>{const g=__d.pets[0]; g.x=__d.SHU.x; g.z=__d.SHU.z; g.y=__d.SHU.top; __d.player.x=__d.SHU.x+3; __d.player.z=__d.SHU.z; __d.player.y=__d.SHU.top; __d.pets[1].found=false})()")
    ev("__d.foundPet(__d.pets[0])"); pg.wait_for_timeout(800)
    ev("(()=>{const m=document.getElementById('mOk'); m&&m.click()})()"); pg.wait_for_timeout(600)
    print(ev("JSON.stringify({A:__d.SL.A,E:__d.SL.E,len:__d.SL.len,on:__d.SL.on})"))
    ev("(()=>{__d.cam.zoom=1.4;__d.cam.pitch=.8; __d.player.x=__d.SL.A[0]; __d.player.z=__d.SL.A[2]; __d.player.y=__d.SL.A[1]; })()")
    pg.wait_for_timeout(300)
    for k in range(10):
        pg.wait_for_timeout(500)
        print(k, ev("JSON.stringify([__d.SL.riding, +__d.SL.s.toFixed(1), +__d.player.x.toFixed(1), +__d.player.y.toFixed(1), +__d.player.z.toFixed(1)])"))
        if k in (1,4): pg.screenshot(path=f'b2-slide{k}.png')
    print('end', ev("JSON.stringify({r:__d.SL.riding, sl:__d.player.sliding, g:__d.getW().ground(__d.player.x,__d.player.z), y:__d.player.y, pets:__d.pets.map(p=>[p.found,p.x,p.y])})"))
    pg.screenshot(path='b3-end.png')
    b.close()
print(msgs or 'ok')
