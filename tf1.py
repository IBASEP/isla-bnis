from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print('W', ev("__d.getW().id"), 'modal', ev("__d.getModal()"))
    # hero idle ground: force idleT via IDL? idleT is local; simulate by waiting
    ev("__d.pets.forEach(p=>{p.found=true;p.mode='follow'})")
    pg.wait_for_timeout(1500)
    print('pets', ev("JSON.stringify(__d.pets.map(p=>[p.mode,p.fly,+p.iw||0]))"))
session(run, w=900,h=560)
