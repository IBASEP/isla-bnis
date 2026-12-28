from tlib import *
import sys
def run(pg, ev):
    pg.screenshot(path='m1.png')
    ev("document.getElementById('btnMenu').click()"); pg.wait_for_timeout(300)
    pg.screenshot(path='m2.png')
    print(ev("JSON.stringify([...document.querySelectorAll('.tl .chip')].map(c=>{const r=c.getBoundingClientRect();return [c.id||'t',Math.round(r.left),Math.round(r.right),getComputedStyle(c).display]}))"))
    print(ev("(()=>{const h=document.getElementById('help').getBoundingClientRect();const t=document.getElementById('helpTxt').getBoundingClientRect();return JSON.stringify([h.left,h.right,t.left,t.right,innerWidth])})()"))
session(run, w=390, h=844, mobile=True)
