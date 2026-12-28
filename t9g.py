from tlib2 import session
def run(pg, ev):
    ev("(()=>{const d=window.__d;['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=1)})()")
    ev("window.__d.buildPkHelp()"); pg.wait_for_timeout(1500)
    for i,(zm,pt) in enumerate([(7,1.45),(3.5,1.2)]):
        ev("(()=>{const d=window.__d;d.player.x=0;d.player.z=0;d.cam.zoom=%f;d.cam.pitch=%f;d.cam.yaw=0})()"%(zm,pt))
        pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/k%d.png'%(i+1))
    # walk the path: put player on node 0 then step along by teleporting onto each help plat and check stays
    print(ev("""(()=>{const d=window.__d,h=d.W1.plats.filter(p=>p.help);let bad=0,res=[];for(const p of h){const s=d.support(p.x,p.z,p.top+.2,.45);if(Math.abs(s.y-p.top)>.02)bad++;}return [h.length,bad]})()"""))
session(run, 1100, 680, False, 3500)
