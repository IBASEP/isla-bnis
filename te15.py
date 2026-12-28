from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    for w in ['musica','edps','url','boveda','historia','carrera','valle','isla']:
        ev(f"__d.warpTo('{w}')"); pg.wait_for_timeout(1800); print(w, ev("__d.getW().id"))
session(run, w=900,h=560)
