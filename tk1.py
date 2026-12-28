from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print('unl', ev("JSON.stringify(__d.PROG.unl)"), 'idx', ev("__d.CHARS.map(c=>c.id).join()"))
    for i in range(4):
        pg.keyboard.press('KeyC'); pg.wait_for_timeout(250)
        print('C', i, ev("localStorage.getItem('isla-char')"), ev("document.querySelector('#toast')?document.querySelector('#toast').textContent:''"))
    print(ev("JSON.stringify(__d.PROG.unl)"))
session(run, w=1000, h=620, wait=3500)
