from tlib3 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("__d.showStart()"); pg.wait_for_timeout(3500)
    pg.click('#spL .spg')
    # bot dentro de la página: pulsa cada nota en su momento (con desvío configurable)
    ev("""(()=>{ window.__off=0; const K=['KeyU','KeyI','KeyO','KeyP'];
      (function loop(){ requestAnimationFrame(loop); const d=__d; if(!d.RH.on||d.RH.st!=='play') return; const t=d.rhNow();
        for(let i=d.RH.lo;i<d.RH.q.length;i++){ const n=d.RH.q[i]; if(n.t-t>.05) break; if(!n.s && !n._k && n.t+window.__off-t<=.0){ n._k=1; document.body.dispatchEvent(new KeyboardEvent('keydown',{code:K[n.l],bubbles:true})); document.body.dispatchEvent(new KeyboardEvent('keyup',{code:K[n.l],bubbles:true})); } } })(); 0})()""")
    for i in range(80):
        pg.wait_for_timeout(500)
        if ev("__d.RH.st")=='play': break
    for k in range(8):
        pg.wait_for_timeout(1000); print('tick', ev("[__d.AUD.el.currentTime.toFixed(2), __d.AUD.el.paused, __d.RH.score, __d.RH.st, document.getElementById('pauseOv').hidden, __d.AUD.el.readyState, __d.AUD.el.error&&__d.AUD.el.error.code]"))
    pg.screenshot(path='/tmp/tm2_play.png')
    for i in range(120):
        pg.wait_for_timeout(500)
        if ev("document.querySelector('#rhF')||document.querySelector('.rhBig')"): break
    print('dbg', ev("[__d.RH.st, __d.RH.on, __d.RH.score, __d.RH.lo, __d.RH.q.length, __d.RH.ended, __d.AUD.el.currentTime, __d.AUD.el.duration, __d.AUD.el.paused]"), ev("!!document.querySelector('#rhF')"), ev("window.ISLA_API"))
    print('final', ev("__d.RH.st"), ev("document.querySelector('#mBody h2').textContent"), ev("document.querySelector('.rhBig').textContent"), ev("document.querySelector('.rhS').innerText.replace(/\\n/g,' ')"))
    pg.wait_for_timeout(800); pg.screenshot(path='/tmp/tm2_res.png')
    pg.fill('#rhN','Claudia'); pg.click('#rhS'); pg.wait_for_timeout(900)
    print('out', ev("document.querySelector('#rhO').textContent"), ev("document.querySelector('.rhB')&&document.querySelector('.rhB').innerText.replace(/\\n/g,' ')"))
    pg.screenshot(path='/tmp/tm2_saved.png')
    print('unl', ev("JSON.stringify(__d.PROG.unl)"))
    pg.wait_for_timeout(1500)
    print('modal now', ev("document.querySelector('#mBody h2')&&document.querySelector('#mBody h2').textContent"))
session(run, w=1000, h=640, wait=3500)
