from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("""(()=>{const d=window.__d; d.PROG.unl.kidklown=true; const i=d.CHARS.findIndex(c=>c.id==='kidklown'); d.setChar? d.setChar(i): null; })()""")
    print(ev("typeof window.__d.setChar"), ev("window.__d.CHARS.length"))
    ev("""(()=>{const d=window.__d; d.player.x=30;d.player.z=59.5;d.player.y=0; d.cam.yaw=0; d.cam.zoom=1.0; d.cam.pitch=.15; d.hero.rotation.y=0; d.hero.visible=true;})()""")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/kk2.png')
session(run, 800, 560, False, 3000)
