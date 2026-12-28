from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    ev("window.__d.CITY.cre.forEach(c=>{c.state='off';c.g.visible=false;})")
    # drop pickup onto first pow of each kind
    ev("""(()=>{const d=window.__d,C=d.CITY; window.__pw=C.pows.filter(p=>p.on); })()""")
    print(ev("window.__pw.map(p=>p.k||p.kind).join(',')"))
    ev("""(()=>{const d=window.__d,C=d.CITY; const k=['turbo','bounce','boom']; const need=k.map(x=>window.__pw.find(p=>(p.k||p.kind)===x)); window.__need=need; })()""")
    for kind in ['turbo','bounce','boom']:
        ev("""(()=>{const d=window.__d,p=window.__pw.find(p=>(p.k||p.kind)==='%s'); if(!p) return; d.player.x=p.x;d.player.z=p.z;d.player.y=p.y||0;})()"""%kind)
        pg.wait_for_timeout(1500)
        print(kind, ev("JSON.stringify([window.__d.CITY.ST.fx, window.SPM||null])"))
        if kind=='boom':
            pg.screenshot(path='/tmp/boom.png')
            print('btn', ev("(()=>{const b=document.getElementById('boomBtn'); return b&&getComputedStyle(b).display})()"))
        if kind=='bounce':
            ev("window.__d.player.y=0;window.__d.player.air=false"); pg.wait_for_timeout(300)
            ev("window.__d.jump()"); pg.wait_for_timeout(700); print('jumpvy y', ev("window.__d.player.y"))
        if kind=='turbo': pg.screenshot(path='/tmp/turbo.png')
    pg.keyboard.press('b'); pg.wait_for_timeout(800)
    print('after boom', ev("JSON.stringify(window.__d.CITY.ST.fx)"))
session(run, 900, 600, False, 3000)
