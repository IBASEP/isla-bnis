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
    ev("__d.warpTo('carrera', true)"); pg.wait_for_timeout(2500)
    ev("__d.RACE.state='idle'")
    def setup(ki, back=14, sp=28):
        ev("""(([ki,back,sp])=>{const W=__d.WT,k=W.KS[ki],p=__d.player;if(!p.riding)__d.mount();p.x=k.x-k.sy*back;p.z=k.z-k.cy*back;p.yaw=k.yw;__d.bike.yaw=k.yw;p.y=__d.getW().ground(p.x,p.z);__d.bike.speed=sp;__d.cam.yaw=k.yw+Math.PI;__d.cam.pitch=.35;__d.cam.zoom=1.7;})(%s)"""%[ki,back,sp])
    st=lambda: ev("[__d.player.air,__d.player.y.toFixed(1),__d.bike.speed.toFixed(1),__d.TR.pts,__d.TR.done.join(),__d.TR.cur&&__d.TR.cur.k,document.getElementById('btnTrick').hidden].join(' | ')")
    print('riding', ev("__d.player.riding"))
    ev("""window.__log=[];(function f(){const p=__d.player;window.__log.push([+p.y.toFixed(1),p.air?1:0,+__d.TR.airT.toFixed(2),__d.TR.done.length,__d.TR.cur?__d.TR.cur.k:'',__d.TR.pts]);requestAnimationFrame(f)})()""")
    def run(ki, tricks=3):
        setup(ki); pg.keyboard.down('w'); air=False; n=0
        for i in range(80):
            pg.wait_for_timeout(40)
            a=ev("__d.player.air")
            if a: air=True
            if a and ev("__d.TR.airT")>0.12 and not ev("__d.TR.cur") and ev("__d.TR.done.length")<tricks:
                pg.keyboard.press('v')
            if air and not a: break
        pg.keyboard.up('w'); pg.wait_for_timeout(500)
        L=ev("window.__log"); air_f=[x for x in L if x[1]]; print('frames air',len(air_f),'maxy',max(x[0] for x in L),'airT',max(x[2] for x in L),'done',max(x[3] for x in L),'pts',L[-1][5], ev("localStorage.getItem('isla-tricks')"))
        ev("window.__log.length=0")
    run(0,1); run(1,3)
    ev("__d.TR.pts=1900")
    run(2,2)
    print('unlocked', ev("__d.PROG.unl.motero"), 'modal', ev("!document.getElementById('modal').hidden"))
    pg.screenshot(path='tt-unlock.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    idx=ev("__d.CHARS.findIndex(c=>c.id==='motero')")
    if ev("__d.player.riding"): ev("__d.dismount()")
    ev("__d.setChar(%d,true)"%idx); pg.wait_for_timeout(500)
    ev("(()=>{const p=__d.player;__d.cam.yaw=p.yaw;__d.cam.pitch=.2;__d.cam.zoom=1.2;})()"); pg.wait_for_timeout(800); pg.screenshot(path='tt-back.png')
    ev("(()=>{const p=__d.player;__d.cam.yaw=p.yaw+Math.PI;})()"); pg.wait_for_timeout(600); pg.screenshot(path='tt-front.png')
    b.close()
