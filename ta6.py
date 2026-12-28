import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':260,'height':160})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:400]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); ['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock(); Object.keys(__d.PROG.unl||{}); __d.commits.forEach(c=>{c.got=true}); ")
    print(ev("JSON.stringify({R:__d.RET.target,len:__d.RET.len,top:__d.MOS.top,TY:__d.TY,MOS:[__d.MOS.x,__d.MOS.z],mp:__d.RET.plat.top,mpl:__d.RET.plat.x})"))
    print('bikeOK/mount', ev("(()=>{try{__d.mount();return __d.player.riding}catch(e){return String(e)}})()"))
    ev("__d.foundPet(__d.pets[1])"); pg.wait_for_timeout(500)
    ev("(()=>{const m=document.getElementById('mOk'); m&&m.click()})()"); pg.wait_for_timeout(300)
    print('ret on', ev("__d.RET.on"))
    # place on Mostaza facing the return road
    ev("""(()=>{const M=__d.MOS,R=__d.RET.target,pl=__d.player; pl.x=M.x; pl.z=M.z; pl.y=M.top; pl.air=false; pl.on=null; const yaw=Math.atan2(R[0]-M.x,R[1]-M.z); pl.yaw=yaw; __d.bike.yaw=yaw; __d.bike.speed=8; __d.cam.yaw=yaw+Math.PI;})()""")
    pg.keyboard.down('w')
    for k in range(14):
        pg.wait_for_timeout(600)
        print(k, ev("JSON.stringify([+__d.player.x.toFixed(1),+__d.player.y.toFixed(1),+__d.player.z.toFixed(1),__d.player.air,!!__d.player.fromTrack, +__d.bike.speed.toFixed(1)])"))
    pg.keyboard.up('w')
    b.close()
print(msgs or 'ok')
