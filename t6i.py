from tlib2 import session
def run(pg, ev):
    ev("window.__d.SND.on=true;window.__s6dbg=1")
    pg.wait_for_timeout(500)
    # patch S6 to log calls
    ev("window.__log=[]; Object.keys(window.S6).forEach(k=>{const f=window.S6[k]; window.S6[k]=function(){ window.__log.push(k); return f.apply(this,arguments);} })")
    ev("window.__d.interact('edps')"); pg.wait_for_timeout(5200)
    print('site', ev("window.__d.site.done+' busy='+window.__d.site.busy"))
    ev("window.__d.closeModal()")
    ev("window.__d.interact('url')"); pg.wait_for_timeout(800); ev("window.__d.closeModal()")
    ev("window.__d.interact('boveda')"); pg.wait_for_timeout(800); ev("window.__d.closeModal()")
    ev("window.__d.interact('sobre')"); pg.wait_for_timeout(800)
    print(ev("window.__log.join(',')"))
session(run, 900, 560, False, 3500)
