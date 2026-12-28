from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    pg.mouse.click(300,300); pg.wait_for_timeout(2000)
    for nm in ['juego/jetpack','motos/fz_quieta']:
        r = pg.evaluate("""async (nm) => { const b = await __d.sndBuf(nm); const d=b.getChannelData(0); const L=Math.round(b._ls*b.sampleRate); return {dur:b.duration, len:b.length, sr:b.sampleRate, ls:b._ls, le:b._le, loop:b._le-b._ls, first:[d[0],d[1],d[2]], atLs:[d[L-1],d[L],d[L+1]], tail:[d[b.length-2],d[b.length-1]] } }""", nm)
        print(nm, r)
session(run, w=800, h=500, wait=3000)
