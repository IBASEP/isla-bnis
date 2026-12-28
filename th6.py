import pathlib, json, sys
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:500])))
    pg.on('console', lambda m: msgs.append(('console', m.text[:300])) if m.type=='error' and 'TUNNEL' not in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev = pg.evaluate
    print(msgs)
    print(ev("""(()=>{const D=__d; const out={};
      out.pads=D.PK.pads.map(p=>[p.kind||'p',Math.round(p.top*10)/10,Math.round(Math.atan2(p.z,p.x)*100)/100]).slice(0,28);
      out.shu=[D.SHU.x,D.SHU.z,D.SHU.top].map(v=>Math.round(v)); out.mos=[D.MOS.x,D.MOS.z].map(v=>Math.round(v));
      out.bytes=D.getBytes(); out.notes=D.notesList.length; out.spots=D.SPOTS.map(s=>[s.id,Math.round(s.x),Math.round(s.z)]);
      // clearance spur vs main
      let md=1e9; D.SPUR.pts.forEach((q,i)=>{ if(i<8) return; D.road.forEach((r,j)=>{ if(j>=7 && j<12) return; md=Math.min(md,Math.hypot(q[0]-r[0],q[1]-r[1])) }) }); out.spurClear=md;
      let md2=1e9; D.road.forEach((r,j)=>{ if(j<14) return; md2=Math.min(md2,Math.hypot(D.MOS.x-r[0],D.MOS.z-r[1])-D.MOS.r)}); out.mosClear=md2;
      let md3=1e9; D.PK.pads.forEach(pp=>{ md3=Math.min(md3,Math.hypot(D.MOS.x-pp.x,D.MOS.z-pp.z)) }); out.mosPad=md3;
      let md4=1e9; D.PK.pads.forEach(pp=>{ md4=Math.min(md4,Math.hypot(D.SHU.x-pp.x,D.SHU.z-pp.z)) }); out.shuPad=md4;
      return JSON.stringify(out)})()"""))
    b.close()
print(msgs or 'ok')
