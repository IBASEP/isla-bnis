from tlib2 import session
def run(pg, ev):
    ev("window.__s6dbg=1")
    for n in ['vault','lever','compress','qr']:
        print(n, ev("(()=>{try{window.S6.%s();return 'ok'}catch(e){return 'ERR '+e}})()"%n))
    pg.wait_for_timeout(500)
    ev("window.__d.warpTo('url',true)"); pg.wait_for_timeout(2500)
    print(ev("typeof startShort"), ev("(()=>{const s=window.__d.shortener; return s.run})()"))
session(run, 800, 500, False, 3000)
