import pathlib, sys, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':480,'height':300}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    ev("__d.warpTo('carrera', true)"); pg.wait_for_timeout(2500)
    st = lambda: ev("[__d.RACE.state, __d.RACE.t.toFixed(2), __d.RACE.gate, document.getElementById('cdown').hidden?'':document.getElementById('cdown').textContent, document.getElementById('rtime').textContent, __d.player.freeze, __d.player.riding].join(' | ')")
    print('arrive', st())
    # move near start line
    ev("""(()=>{const W=__d.WT,p=__d.player,sp=W.pts[W.iS],yw=W.dirAt(W.iS);p.x=sp[0]-Math.sin(yw)*6;p.z=sp[1]-Math.cos(yw)*6;p.yaw=yw;__d.bike.yaw=yw;p.y=0;__d.bike.speed=12;__d.cam.yaw=yw+Math.PI;})()""")
    for i in range(10):
        ev("__d.keysUp&&0"); pg.wait_for_timeout(700); print(i, st())
        if i==3: pg.screenshot(path='tr-count.png')
    ev("(()=>{__d.RACE.t=1;})()")
    # gates
    for k in range(4):
        ev("""(k=>{const W=__d.WT,p=__d.player,gp=W.pts[W.gates[k]];p.x=gp[0];p.z=gp[1];p.y=0;})(%d)"""%k); pg.wait_for_timeout(900); print('gate',k, st())
    pg.wait_for_timeout(800); pg.screenshot(path='tr-finish.png')
    print('modal', ev("!document.getElementById('modal').hidden"), ev("document.getElementById('mBody').innerText.slice(0,120)"))
    print('best', ev("JSON.stringify(__d.RACE.best&&{ms:__d.RACE.best.ms,n:__d.RACE.best.s.length})"))
    ev("document.getElementById('rcName').value='Bastián'; document.getElementById('rcSave').click()"); pg.wait_for_timeout(1500)
    print('local', ev("localStorage.getItem('isla-race-local')"))
    # second run for ghost
    ev("document.getElementById('modal').hidden=true")
    ev("""(()=>{const W=__d.WT,p=__d.player,sp=W.pts[W.iS],yw=W.dirAt(W.iS);__d.RACE.state='idle';p.x=sp[0]-Math.sin(yw)*6;p.z=sp[1]-Math.cos(yw)*6;p.yaw=yw;__d.bike.yaw=yw;p.y=0;__d.bike.speed=12;})()""")
    pg.wait_for_timeout(5500); print('run2', st())
    ev("""(()=>{const W=__d.WT,p=__d.player,sp=W.pts[W.iS+14],yw=W.dirAt(W.iS+14);p.x=sp[0];p.z=sp[1];p.yaw=yw;__d.bike.yaw=yw;__d.cam.yaw=yw+Math.PI;__d.cam.pitch=.5;__d.cam.zoom=1.4;})()"""); pg.wait_for_timeout(1500)
    print('ghost visible', ev("__d.WT.grp.children.filter(o=>o.type==='Group'&&o.visible).length"))
    pg.screenshot(path='tr-run2.png')
    b.close()
