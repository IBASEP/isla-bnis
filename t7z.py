from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("window.__d.CITY.cre.forEach(c=>{c.state='off';c.g.visible=false})")
    print('egg', ev("JSON.stringify(window.__d.CITY.EGG)"))
    for k in range(5):
        ev("""(()=>{const d=window.__d,E=d.CITY.EGG; d.player.x=E.x;d.player.z=E.z;d.player.y=E.y+2;d.player.vy=-2;d.player.air=true;})()""")
        pg.wait_for_timeout(1300)
        print(k, ev("[window.__d.player.y.toFixed(2), window.__d.player.air, JSON.stringify(window.__d.CITY.BON)]"))
    # jetpack powerup
    ev("""(()=>{const d=window.__d,C=d.CITY,p=C.pows.find(q=>q.on); p.kind='jet'; p.sp.material.map=p.sp.material.map; d.player.x=p.x;d.player.z=p.z;d.player.y=p.y; })()""")
    pg.wait_for_timeout(1500)
    print('jet', ev("[window.__d.JET.has, window.__d.JET.on, JSON.stringify(window.__d.CITY.ST.fx.jet)]"))
    ev("window.__d.CITY.ST.fx.jet=0.2"); pg.wait_for_timeout(1500)
    print('jet end', ev("[window.__d.JET.has, window.__d.JET.on, document.getElementById('btnJet').hidden]"))
    pg.screenshot(path='/tmp/egg.png')
session(run, 900, 600, False, 3000)
