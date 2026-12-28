import pathlib, math, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs=[]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':900,'height':560})
    pg.on('pageerror', lambda e: msgs.append(str(e)[:500]))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(5000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); document.querySelector('.hud.tl').style.display='none'; ['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.refreshLock()")
    print(ev("JSON.stringify({fork:__d.road[7], MOS:[__d.MOS.x,__d.MOS.z,__d.MOS.top], spurEnd:__d.SPUR, S0:__d.road[0], rl:__d.road.length, road:__d.road.filter((_,i)=>i%25==0).map(p=>p.map(v=>Math.round(v)))})")[:1500])
    # from fork looking at MOS
    ev("""(()=>{const f=__d.road[7],M=__d.MOS,pl=__d.player; pl.x=f[0]; pl.z=f[1]; pl.y=__d.TY; pl.air=false; __d.cam.zoom=1.5; __d.cam.pitch=.3; __d.cam.yaw=Math.atan2(f[0]-M.x,f[1]-M.z);})()""")
    pg.wait_for_timeout(2500); pg.screenshot(path='zm1.png')
    ev("""(()=>{const f=__d.road[7],M=__d.MOS,pl=__d.player; pl.x=(f[0]+M.x)/2; pl.z=(f[1]+M.z)/2; pl.y=__d.TY; pl.air=false; __d.cam.zoom=3; __d.cam.pitch=.5;})()""")
    pg.wait_for_timeout(2500); pg.screenshot(path='zm2.png')
    b.close()
print(msgs or 'ok')
