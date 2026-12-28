from tlib import *
def run(pg, ev):
    pg.screenshot(path='e0-start.png')
    for w in ['musica','edps','url','boveda','historia','carrera']:
        ev(f"__d.warpTo('{w}',true)"); pg.wait_for_timeout(1800)
        pg.screenshot(path=f'e1-{w}.png')
    print('ok')
session(run, w=1100,h=650)
