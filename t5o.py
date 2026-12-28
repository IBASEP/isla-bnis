from tlib2 import session
def run(pg, ev):
    ev("""(()=>{const D=window.__d;D.rhBox.hidden=false;D.rhHud.hidden=false;document.body.classList.add('inMg');D.RH.on=true;D.RH.st='play';D.RH.q=[{t:1.2,l:0,s:0,p:0},{t:1.6,l:2,s:0,p:0},{t:2.0,l:1,s:0,p:0},{t:2.4,l:3,s:0,p:0},{t:2.8,l:0,s:0,p:0}];D.RH.lo=0;D.RH.fl=[0,0,0,0];D.RH.pops=[];
      window.__iv=setInterval(()=>D.rhDraw(1.0),50);})()""")
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/rh1.png')
session(run, 900, 560, False, 4500)
