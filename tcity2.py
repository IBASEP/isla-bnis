from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    # creature close
    ev("""(()=>{const c=__d.CITY.cre.find(c=>c.state==='on'); const p=__d.player; p.x=c.x+3; p.z=c.z+6; p.y=0; __d.cam.yaw=Math.PI; __d.cam.pitch=.35; __d.cam.zoom=2.2; c.frozen=1; })(); 0""")
    pg.wait_for_timeout(700); pg.screenshot(path='/tmp/c3.png')
    # chasm stunt lot (-60,0) axis z: chasm z -6..5 at x -60+-8
    ev("""(()=>{const p=__d.player; p.x=-60; p.z=-24; p.y=0; p.yaw=0; __d.cam.yaw=Math.PI; __d.cam.pitch=.9; __d.cam.zoom=1.4; })(); 0""")
    pg.wait_for_timeout(900); pg.screenshot(path='/tmp/c4.png')
    # pad test: first pad of a mid building
    r = ev("""(()=>{const pd=__d.CITY.PADS.find(p=>p.y===0&&p.vy<40); const p=__d.player; p.x=pd.x; p.z=pd.z; p.y=0; p.air=false; p.vx=p.vz=0; window.__pd=pd; return [pd.x,pd.z,pd.vy]})()""")
    print('pad', r)
    mx=0
    for i in range(14):
        pg.wait_for_timeout(150)
        y=ev("[__d.player.y, __d.player.air, __d.player.x, __d.player.z]")
        print(i, [round(v,1) if isinstance(v,(int,float)) and not isinstance(v,bool) else v for v in y])
    pg.screenshot(path='/tmp/c5.png')
session(run, w=1000, h=600, wait=3000)
