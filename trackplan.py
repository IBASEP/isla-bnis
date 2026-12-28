import math, itertools
def build(pieces, mirror=1):
    x = z = 0.0; h = 0.0  # h: heading angle; forward = (cos h, sin h)
    pts = []; solid = []; hz = []  # hz: height offset
    def add(px, pz, y, s): pts.append((px, pz)); hz.append(y); solid.append(s)
    add(x, z, 0, True)
    for p in pieces:
        k = p[0]
        if k == 'S':
            L = p[1]; n = max(1, round(L / 1.6)); 
            for i in range(1, n + 1): x += math.cos(h) * L / n; z += math.sin(h) * L / n; add(x, z, 0, True)
        elif k == 'A':  # arc R, deg (positive = left)
            R, deg = p[1], p[2] * mirror; a = math.radians(deg); n = max(2, int(abs(a) / .13)); sg = 1 if a > 0 else -1
            cx = x - math.sin(h) * R * sg; cz = z + math.cos(h) * R * sg
            for i in range(1, n + 1):
                hh = h + a * i / n; x = cx + math.sin(hh) * R * sg; z = cz - math.cos(hh) * R * sg; add(x, z, 0, True)
            h += a
        elif k == 'R':  # ramp up: length L, rise H
            L, H = p[1], p[2]; n = max(2, round(L / 1.6))
            for i in range(1, n + 1): x += math.cos(h) * L / n; z += math.sin(h) * L / n; add(x, z, H * i / n, True)
        elif k == 'G':  # gap
            L = p[1]; x += math.cos(h) * L; z += math.sin(h) * L; solid[-1] = False; add(x, z, 0, True)
    return pts, solid, hz
pieces = [('S', 26), ('A', 16, 90), ('S', 18), ('A', 14, -110), ('S', 12), ('R', 8, 2.4), ('G', 9), ('S', 14),
          ('A', 17, 160), ('S', 22), ('A', 12, -90), ('A', 12, 90), ('S', 10), ('R', 8, 2.4), ('G', 10), ('S', 14),
          ('A', 15, -120), ('S', 16), ('R', 8, 2.8), ('G', 11), ('S', 22)]
def check(pieces, mirror, thE=None):
    pts, solid, hz = build(pieces, mirror)
    n = len(pts); worst = 1e9
    for i in range(n):
        for j in range(i + 12, n):
            d = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); worst = min(worst, d)
    xs = [p[0] for p in pts]; zs = [p[1] for p in pts]
    return worst, (min(xs), max(xs), min(zs), max(zs)), n
for m in (1, -1):
    print(m, check(pieces, m))

N=28; th0=-1.2; step=5.4/32
pads=[]
for i in range(N):
    th=th0+i*step; last=i==N-1; R=32+(0 if last else math.sin(i*1.7)*1.4)
    pads.append((math.cos(th)*R, math.sin(th)*R, 1.1+(28.5-1.1)*i/(N-1), 2.3 if last else 1.7))
thE=th0+(N-1)*step; u=(math.cos(thE), math.sin(thE)); ccw=(-math.sin(thE), math.cos(thE))
S0=(pads[-1][0]+u[0]*(2.3+1.2), pads[-1][1]+u[1]*(2.3+1.2))
for latsign in (1,-1):
  for m in (1,-1):
    pts,solid,hz=build(pieces,m)
    w=[(S0[0]+p[0]*u[0]+p[1]*latsign*ccw[0], S0[1]+p[0]*u[1]+p[1]*latsign*ccw[1]) for p in pts]
    md=min(math.hypot(a[0]-p[0],a[1]-p[1]) for a in w for p in pads[:27] if p[2]>20)
    print('lat',latsign,'mirror',m,'min dist to high pads',round(md,1), 'extent', round(min(a[0] for a in w)),round(max(a[0] for a in w)),round(min(a[1] for a in w)),round(max(a[1] for a in w)))
