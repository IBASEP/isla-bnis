from tlib2 import session
PILOT="""(()=>{const C=window.__d.CITY,k=window.__d.keys; window.__pil=setInterval(()=>{const B=C.getB(); if(!B||!B.sh){k.left=k.right=0;return;} let tg=null; for(const r of B.sh.rows){ if(r.obs && r.y>B.y-60 && r.y<B.y+260){ tg=r.g+(r.mv?Math.sin(B.t*1.8+r.ph)*38:0); break;} } if(tg===null){ const st=B.stl.find(s=>!s.got&&s.y>B.y); tg=st?st.x:B.big.x;} k.left=B.x>tg+8?1:0; k.right=B.x<tg-8?1:0;},20);})()"""
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    for n in (2,):
        ev("window.__d.CITY.bonusStart(%d)"%n); pg.wait_for_timeout(1800)
        # no steering -> should fail eventually (check status)
        if n==1:
            pg.wait_for_timeout(9000)
            print('nopilot', ev("JSON.stringify(window.__d.CITY.getB()&&{done:window.__d.CITY.getB().done,win:window.__d.CITY.getB().win,y:Math.round(window.__d.CITY.getB().y)})"), ev("window.__d.CITY.bonusOn||0"))
            pg.wait_for_timeout(3500)
            print('after fail', ev("window.__d.CITY.bonusOn||0"), ev("JSON.stringify(window.__d.CITY.ST.sup)"))
            ev("window.__d.CITY.bonusStart(1)"); pg.wait_for_timeout(1800)
        ev(PILOT)
        pg.wait_for_timeout(1000)
        for k in range(40):
            pg.wait_for_timeout(1500)
            if not ev("window.__d.CITY.bonusOn||0"): break
        print('state', ev("JSON.stringify(window.__d.CITY.getB()&&{y:Math.round(window.__d.CITY.getB().y),L:window.__d.CITY.getB().sh.LEN,d:window.__d.CITY.getB().done,x:Math.round(window.__d.CITY.getB().x)})"))
        ev("clearInterval(window.__pil); window.__d.keys.left=window.__d.keys.right=0")
        pg.wait_for_timeout(1500)
        print('bonus',n,'on',ev("window.__d.CITY.bonusOn||0"),'sup',ev("JSON.stringify(window.__d.CITY.ST.sup)"), ev("JSON.stringify(window.__d.CITY.BON)"))
        ev("window.__d.CITY.endSup(true)"); pg.wait_for_timeout(1500)
    return
    # bonus 3
    ev("window.__d.CITY.bonusStart(3)"); pg.wait_for_timeout(2500)
    hits=0
    for k in range(40):
        hs=ev("JSON.stringify(window.__d.CITY.dbgHoles())"); 
        import json; hs=json.loads(hs)
        for x,y,al in hs:
            if not al: pg.mouse.click(x,y); hits+=1; break
        pg.wait_for_timeout(350)
        if not ev("window.__d.CITY.bonusOn||0"): break
    pg.screenshot(path='/tmp/m3.png')
    pg.wait_for_timeout(3000)
    print('bonus3 on',ev("window.__d.CITY.bonusOn||0"),'clicks',hits,'sup',ev("JSON.stringify(window.__d.CITY.ST.sup)"), ev("JSON.stringify(window.__d.CITY.BON)"), ev("JSON.stringify([window.__d.PROG.disc.bon_1,window.__d.PROG.disc.bon_2,window.__d.PROG.disc.bon_3,window.__d.PROG.unl.kidklown])"))
session(run, 900, 600, False, 3000)
