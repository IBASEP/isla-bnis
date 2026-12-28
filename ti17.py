from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("openPanel && 0")
session(lambda pg,ev: None, wait=500)
