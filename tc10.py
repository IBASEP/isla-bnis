from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    print(ev("JSON.stringify(Object.fromEntries(Object.entries(__d.fau).map(([k,v])=>[k,Array.isArray(v)?[v.length, v.filter(o=>(o.g||o.m||o).visible!==false && o.w===__d.getW()).length]:typeof v])))"))
    print('disc', ev("JSON.stringify(__d.PROG.disc)"))
    print('places valle hidden?', ev("document.querySelector('#places [data-id=valle]').hidden"))
    pg.screenshot(path='v-valley.png')
    # night
    ev("__d.setTod&&0")
session(run)
