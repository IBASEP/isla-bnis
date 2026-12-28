from tlib2 import session
def run(pg, ev):
    ev("window.__d.SND.on=true;window.__s6dbg=1")
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("localStorage.removeItem('isla-poro')")
    r=ev("""(()=>{const C=window.__d.CITY; return C.items.map(i=>i.k+':'+i.x.toFixed(0)+','+i.z.toFixed(0)+' '+(i.on?'on':'off')).join(' | ')})()""")
    print(r)
    # press 1 before crafting
    pg.keyboard.press('Digit1'); pg.wait_for_timeout(300)
    ev("(()=>{const d=window.__d,C=d.CITY; C.items.forEach((it,k)=>{ d.player.x=it.x; d.player.z=it.z; d.player.y=0; });})()")
    for k in range(5):
        ev("(()=>{const d=window.__d,C=d.CITY; const it=C.items.find(i=>i.on); if(it){ d.player.x=it.x; d.player.z=it.z; d.player.y=1; d.player.vy=0; }})()"); pg.wait_for_timeout(500)
    r=ev("""(()=>{const C=window.__d.CITY; return 'PO='+JSON.stringify(C.PO)+' modal='+window.__d.getModalOpen();})()""")
    print(r); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/c1.png')
    ev("document.getElementById('poOk')&&document.getElementById('poOk').click()"); pg.wait_for_timeout(600)
    print(ev("'equip='+window.__d.CITY.EQ.on"))
    ev("window.__d.player.x=0;window.__d.player.z=8;window.__d.player.y=0")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/c2.png')
    # shoot at nearest creature
    r=ev("""(()=>{const d=window.__d,C=d.CITY; const cs=C.cre.filter(c=>c.state==='on'&&!c.special).sort((a,b)=>Math.hypot(a.x-d.player.x,a.z-d.player.z)-Math.hypot(b.x-d.player.x,b.z-d.player.z)); const c=cs[0]; d.player.x=c.x+12; d.player.z=c.z; d.player.y=0; d.cam.yaw=Math.PI/2; d.cam.px=d.player.x; d.cam.pz=d.player.z; c.still=true; return 'near '+c.kind+' '+Math.hypot(c.x-d.player.x,c.z-d.player.z).toFixed(1);})()""")
    print(r); pg.wait_for_timeout(500)
    k0=ev("window.__d.CITY.ST.kills")
    for k in range(4):
        ev("window.__d.CITY.EQ.cd=0; window.__d.CITY.tryFire()"); pg.wait_for_timeout(500)
    print('kills', k0, '->', ev("window.__d.CITY.ST.kills"))
    pg.screenshot(path='/tmp/c3.png')
    pg.keyboard.press('Digit1'); pg.wait_for_timeout(300); print('equip after 1:', ev("window.__d.CITY.EQ.on"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500); print('paused overlay hidden?', ev("document.getElementById('pauseOv').hidden")); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); print('after 2nd esc hidden?', ev("document.getElementById('pauseOv').hidden"))
session(run, 900, 560, False, 4000)
