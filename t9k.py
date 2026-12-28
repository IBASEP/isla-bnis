from tlib2 import session
def run(pg, ev):
    pg.wait_for_timeout(500)
    ev("(()=>{window.__tp=(w,to,idx)=>{const d=window.__d;const po=d.PORTALS.filter(p=>p.w===w&&p.to===to)[idx||0];d.player.x=po.x;d.player.z=po.z;d.player.y=po.y-1.7;return 1}})()")
    ev("(()=>{const d=window.__d;['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=1)})()")
    ev("window.__tp(window.__d.W1,'historia',0)"); pg.wait_for_timeout(3200)
    print('after island portal:', ev("(()=>{const d=window.__d;return [d.getW().id,+d.player.x.toFixed(1),+d.player.z.toFixed(1)]})()"))
    print(ev("(()=>{const d=window.__d;return JSON.stringify(d.PORTALS.filter(p=>p.w===d.WH).map(p=>[p.to,Math.round(p.x),Math.round(p.z),!!p.gate]))})()"))
    ev("window.__tp(window.__d.WH,'musica',0)"); pg.wait_for_timeout(3500)
    print('musica:', ev("(()=>{const d=window.__d;return [d.getW().id,+d.player.x.toFixed(1),+d.player.z.toFixed(1)]})()"))
    ev("(()=>{const d=window.__d;const po=d.PORTALS.filter(p=>p.w===d.WM&&p.to==='historia')[0];d.player.x=po.x;d.player.z=po.z;d.player.y=po.y-1.7})()"); pg.wait_for_timeout(3500)
    print('back:', ev("(()=>{const d=window.__d;return [d.getW().id,+d.player.x.toFixed(1),+d.player.z.toFixed(1),+d.player.y.toFixed(1)]})()"))
    pg.screenshot(path='/tmp/q1.png')
    print(ev("(()=>{const d=window.__d;return JSON.stringify([!!d.PROG.disc.circuito,!!d.PROG.disc['w:carrera'],!!d.PROG.disc['w:musica'],!!d.PROG.disc['w:historia']])})()"))
    # hub: Lugares discovery
    ev("window.__tp(window.__d.WH,'edps',0)"); pg.wait_for_timeout(3500)
    print('edps world:', ev("window.__d.getW().id"))
session(run, 900, 560, False, 3500)
