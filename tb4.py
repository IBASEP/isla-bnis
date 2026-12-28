import pathlib, sys, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':320,'height':200}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    # --- portales: isla -> valle / carrera
    ev("(()=>{const p=__d.player,lp=__d.road[__d.road.length-1];p.x=lp[0];p.z=lp[1];p.y=__d.TY;})()")
    # teleport onto each of 2 portals
    def at(po):
        ev(f"(()=>{{const p=__d.player,po={po};p.x=po.x;p.z=po.z;p.y=po.y-2.7;p.air=false;p.vy=0;}})()")
    ev("__d.PROG.unl.bike=true"); 
    print('W1 portals', ev("__d.PORTALS.filter(q=>q.w===__d.W1).map(q=>q.to+'@'+q.x.toFixed(1)+','+q.z.toFixed(1)).join(' ')"), 'A', ev("__d.portalA.x.toFixed(1)+','+__d.portalA.z.toFixed(1)"))
    ev("(()=>{const p=__d.player,pa=__d.PORTALS.find(q=>q.w===__d.W1);p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('after carrera portal ->', ev("__d.getW().id"))
    # carrera: back portals
    print('carrera portals', ev("__d.PORTALS.filter(q=>q.w===__d.WT).map(q=>q.to+(q.home?'(home)':'')).join(' ')"))
    ev("(()=>{const p=__d.player,pa=__d.PORTALS.filter(q=>q.w===__d.WT)[1];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('back from carrera ->', ev("__d.getW().id"), 'pos', ev("[__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1)].join(',')"), 'on', ev("!!__d.player.on"))
    # portalA -> valle
    ev("(()=>{const p=__d.player,pa=__d.portalA;p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('portalA ->', ev("__d.getW().id"))
    print('valle portals', ev("__d.PORTALS.filter(q=>q.w===__d.W2).map(q=>q.to+'@'+q.x.toFixed(1)+','+q.z.toFixed(1)+' g='+__d.W2.ground(q.x,q.z).toFixed(1)).join(' ')"))
    ev("(()=>{const p=__d.player,pa=__d.PORTALS.filter(q=>q.w===__d.W2)[0];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('valle back-to-pista ->', ev("__d.getW().id"), ev("[__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1)].join(',')"))
    ev("__d.warpTo('valle')"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player,pa=__d.PORTALS.filter(q=>q.w===__d.W2)[1];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('valle->musica', ev("__d.getW().id"))
    chain = ['edps','url','boveda']
    for nx in chain:
        ev("(()=>{const p=__d.player,W=__d.getW(),pa=__d.PORTALS.filter(q=>q.w===W&&q.to==='%s')[0];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"%nx); pg.wait_for_timeout(2500)
        print(' ->', ev("__d.getW().id"), ev("[__d.player.x.toFixed(1),__d.player.z.toFixed(1)].join(',')"))
    # back chain
    for pv in ['url','edps','musica','valle']:
        ev("(()=>{const p=__d.player,W=__d.getW(),pa=__d.PORTALS.filter(q=>q.w===W&&q.to==='%s'&&!q.home)[0];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"%pv); pg.wait_for_timeout(2500)
        print(' back ->', ev("__d.getW().id"), ev("[__d.player.x.toFixed(1),__d.player.z.toFixed(1)].join(',')"))
    # home
    ev("__d.warpTo('musica', true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player,W=__d.getW(),pa=__d.PORTALS.filter(q=>q.w===W&&q.home)[0];p.x=pa.x;p.z=pa.z;p.y=pa.y-2.7;})()"); pg.wait_for_timeout(2500)
    print('home ->', ev("__d.getW().id"), ev("[__d.player.x.toFixed(1),__d.player.z.toFixed(1)].join(',')"))
    print('places', ev("[...document.querySelectorAll('#places button')].map(b=>b.dataset.id+(b.hidden?'(h)':'')).join(' ')"))
    pg.screenshot(path='tb4-end.png')
    b.close()
