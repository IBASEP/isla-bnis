from tlib2 import session
import os
def run(pg, ev):
    f = 'motos/bobber_quieta.mp3'
    ev("(()=>{const d=window.__d; d.MP.list=[{id:1,title:'Prueba uno',url:'/audios/%s',playable:true},{id:2,title:'Una canción con un título bastante largo para probar el recorte',url:'/audios/%s',playable:true}]; d.AUD.tracks=d.MP.list;})()"%(f,f))
    ev("window.__d.warpTo('musica',true)"); pg.wait_for_timeout(3000)
    ev("(()=>{const d=window.__d; d.SHOW.on=true; d.SHOW.ph='sing';})()")
    for i in range(6):
        ev("window.__d.spRefresh()"); pg.wait_for_timeout(700)
    print(ev("JSON.stringify(window.__d.MP.list.map(t=>[t.dur,t.durReq]))"))
    print(ev("window.__d.stP.querySelector('#spL').innerHTML"))
session(run, 900, 600, False, 3000)
