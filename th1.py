import pathlib, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:400])))
    pg.on('console', lambda m: msgs.append(('console', m.text[:200])) if m.type=='error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    info = ev("""(()=>{const r=__d.road; let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9; r.forEach(p=>{mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mnz=Math.min(mnz,p[1]);mxz=Math.max(mxz,p[1])});
      const pads=__d.PK.pads; let md=1e9,mi=-1; pads.forEach((q,j)=>{ if(q.top<20) return; r.forEach(p=>{const dd=Math.hypot(p[0]-q.x,p[1]-q.z)-q.r; if(dd<md){md=dd;mi=j}})});
      // self overlap
      let so=1e9; for(let i=0;i<r.length;i++)for(let j=i+25;j<r.length;j++){so=Math.min(so,Math.hypot(r[i][0]-r[j][0],r[i][1]-r[j][1]))}
      return {n:r.length,mnx,mxx,mnz,mxz,minPadDist:md,padIdx:mi,selfMin:so,TY:__d.TY,last:r[r.length-1],ramps:__d.rampAt}})()""")
    print(json.dumps(info))
    print(ev("""(()=>{const out=[];__d.PK.pads.forEach((q,j)=>{if(q.top<15)return;let md=1e9;__d.road.forEach((p,i)=>{if(i<12)return;md=Math.min(md,Math.hypot(p[0]-q.x,p[1]-q.z)-q.r)});out.push([j,Math.round(q.top*10)/10,Math.round(md*10)/10])});return JSON.stringify(out)})()"""))
    # overview screenshot of track from high
    ev("(()=>{__d.player.x=0;__d.player.z=0;})()")
    b.close()
print(msgs or 'ok')
