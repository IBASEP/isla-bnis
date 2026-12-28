from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("""(()=>{const D=window.__d,C=D.CITY,p=D.player;C.ST.inv=999;p.x=0;p.z=30;
      const red=C.cre.find(c=>c.kind==2&&!c.special), grn=C.cre.find(c=>c.kind==1&&!c.special), blu=C.cre.find(c=>c.kind==0&&!c.special);
      red.x=15;red.z=30;red.state='on';red.g.visible=true; grn.x=-14;grn.z=30;grn.state='on';grn.g.visible=true; blu.x=-8;blu.z=36;blu.state='on';blu.g.visible=true; window.__t={red,grn,blu};})()""")
    for i in range(6):
        pg.wait_for_timeout(500)
        print(ev("""(()=>{const t=window.__t,p=window.__d.player,f=c=>[c.x.toFixed(1),c.z.toFixed(1),(c.h||0).toFixed(2),Math.hypot(c.x-p.x,c.z-p.z).toFixed(1)].join(',');return 'red '+f(t.red)+' | grn '+f(t.grn)+' | blu '+f(t.blu)})()"""))
    pg.screenshot(path='/tmp/cr1.png')
session(run, 900, 560, False, 4500)
