import math,sys
def gen(pcs):
    x=z=a=0; pts=[(0,0)]; cum=[0]; segs=[]
    for pc in pcs:
        s0=cum[-1]
        if pc[0]=='S':
            n=max(2,round(pc[1]/2))
            for i in range(n):
                x+=math.cos(a)*pc[1]/n; z+=math.sin(a)*pc[1]/n; pts.append((x,z)); cum.append(cum[-1]+pc[1]/n)
        else:
            R=pc[1]; da=math.radians(pc[2]); n=max(3,math.ceil(abs(da)/.09)); sg=1 if da>0 else -1
            cx=x-math.sin(a)*R*sg; cz=z+math.cos(a)*R*sg
            for i in range(1,n+1):
                hh=a+da*i/n; nx=cx+math.sin(hh)*R*sg; nz=cz-math.cos(hh)*R*sg
                cum.append(cum[-1]+math.hypot(nx-x,nz-z)); x,z=nx,nz; pts.append((x,z))
            a+=da
        segs.append((pc[0],s0,cum[-1]))
    return pts,cum,segs
pcs=eval(sys.argv[1])
pts,cum,segs=gen(pcs)
mn=1e9
for i in range(0,len(pts),2):
    for j in range(i+1,len(pts),2):
        if abs(cum[i]-cum[j])>70:
            d=math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]); mn=min(mn,d)
print('total',round(cum[-1]),'min gap',round(mn,1))
print([ (s[0],round(s[1]),round(s[2])) for s in segs if s[0]=='S'])
xs=[p[0] for p in pts]; zs=[p[1] for p in pts]; print('bbox',round(max(xs)-min(xs)),round(max(zs)-min(zs)))
