# SVGの動きの指定が規格どおりかを確かめ、動きをなぞって飛びがないかを見る
import xml.etree.ElementTree as E,re,math,subprocess,sys
N='{http://www.w3.org/2000/svg}'
def pts(d):
    m=re.match(r'M(-?\d+) (-?\d+)(.*)',d);x,y=int(m[1]),int(m[2]);P=[(x,y)];S=[]
    for s in m[3].split('c')[1:]:
        q=[int(v) for v in re.findall(r'-?\d+',s)];assert len(q)==6,s
        S.append(((x,y),(x+q[0],y+q[1]),(x+q[2],y+q[3]),(x+q[4],y+q[5])));x+=q[4];y+=q[5];P.append((x,y))
    return P,S
for f in ['own','relu','all','next']:
    r=E.parse(f'out/{f}.svg').getroot();am=r.findall(f'.//{N}animateMotion');mx=0;gap=0;turn=0
    for g in r.iter(N+'g'):
        ms=[c for c in g if c.tag==N+'animateMotion'];prev=None
        for a in ms:
            P,S=pts(a.get('path'));dur=float(a.get('dur')[:-1])
            if a.get('keyTimes'):
                kt=[float(v) for v in a.get('keyTimes').split(';')];kp=[float(v) for v in a.get('keyPoints').split(';')]
                assert len(kt)==len(kp) and kt[0]==0==kp[0] and kt[-1]==1==kp[-1] and all(b>=c for c,b in zip(kt,kt[1:])) and all(b>=c for c,b in zip(kp,kp[1:]))
            assert P[0][0]<0 and P[-1][0]>1000,(P[0],P[-1])
            for p,q in zip(P,P[1:]):mx=max(mx,math.dist(p,q)/(dur/(len(P)-1)))
            if prev:gap=max(gap,math.dist(prev,P[0]))
            prev=P[-1]
    print(f,'要素',len(am),'最高速度 %.0f'%mx,'つなぎ目のずれ %.1f'%gap)
