from tlib2 import *
def run(pg, ev):
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    print('start', ev("__d.PROG.unl.deadpool"))
    for k in ['hojas','carrera','acortador','boveda','torre']:
        ev("__d.discMark('rk_%s')"%k)
    print('5 of 6', ev("__d.PROG.unl.deadpool"))
    ev("__d.discMark('mg_music')"); print('song only (no rank)', ev("__d.PROG.unl.deadpool"))
    ev("__d.discMark('rk_musica')"); pg.wait_for_timeout(800); print('6 of 6', ev("__d.PROG.unl.deadpool"))
session(run, w=900, h=600, wait=2500)
