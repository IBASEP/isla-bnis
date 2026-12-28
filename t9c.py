from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('historia',false)"); pg.wait_for_timeout(4000)
    print(ev("JSON.stringify([window.__d.cam.zoom,window.__d.cam.pitch])"))
    for i,(x,z,yaw,zm,pt) in enumerate([(0,-44,3.14,2.2,.5),(0,-52,0,1.8,.35),(0,40,3.14,2.2,.55),(0,62,0,2.6,.6)]):
        ev("(()=>{const d=window.__d;d.player.x=%f;d.player.z=%f;d.player.y=d.WH.ground(%f,%f);d.player.yaw=%f;d.cam.yaw=%f+3.14;d.cam.zoom=%f;d.cam.pitch=%f})()"%(x,z,x,z,yaw,yaw,zm,pt))
        pg.wait_for_timeout(2200); pg.screenshot(path='/tmp/h%d.png'%(i+1))
session(run, 1100, 680, False, 3500)
