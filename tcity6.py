from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    print('tris', ev("[__d.CITY.gm.geometry.attributes.position.count/3, __d.CITY.bm.geometry.attributes.position.count/3]"))
    # skyline overview from the south looking at tower
    ev("""(()=>{const t=__d.CITY.TOWERS.find(t=>t.top>=84)||__d.CITY.TOWERS[0]; const p=__d.player; p.x=t.x; p.z=t.z+70; p.y=0; __d.cam.yaw=Math.PI; __d.cam.pitch=.12; __d.cam.zoom=4;})(); 0""")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/c11.png')
    # creature close face
    ev("""(()=>{const C=__d.CITY; const c=C.cre.find(c=>c.state==='on'); const p=__d.player; p.x=c.x; p.z=c.z-7; p.y=0; p.air=false; __d.cam.yaw=0; __d.cam.pitch=.18; __d.cam.zoom=.5; window.__c=c;})(); 0""")
    pg.wait_for_timeout(300); ev("(()=>{__d.CITY.ST.fx.freeze=0;})(); 0"); pg.wait_for_timeout(800); pg.screenshot(path='/tmp/c12.png')
    # night windows
    ev("""(()=>{__d.CITY.blMat.emissiveIntensity=1; const p=__d.player; p.x=0;p.z=30;p.y=0; __d.cam.yaw=Math.PI/3; __d.cam.pitch=.3; __d.cam.zoom=1.8;})(); 0""")
    pg.wait_for_timeout(200)
    pg.screenshot(path='/tmp/c13.png')
session(run, w=1000, h=600, wait=3000)
