from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    print(ev("JSON.stringify(Object.keys(__d.zones[0]||{}).concat([typeof __d.zones, __d.zones.length]))"))
session(run, wait=2500)
