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
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000)
    ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none'); ['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    # collision: approach pad 8 from the side, below its top
    for pad_i in (8,13,22):
        for yawoff in (0, math.pi):
            ev(f"""(()=>{{const P=__d.PK.pads[{pad_i}],pl=__d.player; const a=P.th+.0; const ox=Math.cos(P.th)*(Math.hypot(P.x,P.z)+P.r+2.5), oz=Math.sin(P.th)*(Math.hypot(P.x,P.z)+P.r+2.5);
              pl.x=ox; pl.z=oz; pl.y=P.top-1.2; pl.vy=0; pl.air=true; pl.on=null; pl.vx=pl.vz=0; __d.cam.yaw=Math.atan2(-(P.x-ox),-(P.z-oz))+{yawoff}; window.__fy=P.top-1.2; clearInterval(window.__iv); window.__iv=setInterval(()=>{{pl.y=window.__fy;pl.vy=0;pl.air=true;}},10);}})()""")
            pg.keyboard.down('w')
            mind=1e9; 
            for k in range(14):
                pg.wait_for_timeout(100)
                dd=ev(f"(()=>{{const P=__d.PK.pads[{pad_i}],pl=__d.player; return [Math.hypot(pl.x-P.x,pl.z-P.z)-P.r, pl.y-P.top]}})()")
                mind=min(mind,dd[0])
            pg.keyboard.up('w'); ev('clearInterval(window.__iv)')
            print('pad',pad_i,'yawoff',round(yawoff,1),'min edge dist',round(mind,2),'last',[round(v,2) for v in dd])
    b.close()
print(msgs or 'ok')
