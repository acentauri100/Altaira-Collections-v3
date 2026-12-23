"""Construction of physical SVG vector ornaments. Coordinates are in mm."""
from math import sin, cos, pi, atan2, sqrt, hypot
from contextlib import contextmanager

N,G,T,I,R,A,M,S='#10233B','#D7A454','#237D7B','#F5E6C4','#BE593D','#83C9B9','#C88084','#6586B4'
def fmt(v):
    return str(round(v,3)).rstrip('0').rstrip('.') if '.' in str(round(v,3)) else str(v)
def xy(a,r=1,x=0,y=0):
    return x+r*cos(a*pi/180), y+r*sin(a*pi/180)
def coord(p):return ' '.join(fmt(i) for i in p)
def seq(points):return 'M'+' L'.join(coord(p) for p in points)
def colors(j):return [(T,R),(R,T),(S,R),(T,S),(M,T),(R,S)][j%6]
class Pen:
    def __init__(self):self.buf=[]
    @contextmanager
    def at(self,x=0,y=0,d=0,k=1,h=None):
        tr=''
        if x or y:tr+='translate('+coord([x,y])+')'
        if d:tr+=' rotate('+fmt(d)+')'
        if k!=1 or h is not None:tr+=' scale('+coord([k,k if h is None else h])+')'
        self.buf.append('<g transform="'+(tr.strip() or 'translate(0)')+'">')
        yield
        self.buf.append('</g>')
    def _draw(self,head,f,l,w):
        self.buf.append('<'+head+' fill="'+(f or 'none')+'" stroke="'+(l or 'none')+'"'+(' stroke-width="'+fmt(w)+'"' if l else '')+'/>')
    def path(self,d,f=None,l=G,w=.6):self._draw('path d="'+d+'"',f,l,w)
    def wire(self,points,l=G,w=.65):self.path(seq(points),None,l,w)
    def poly(self,points,f=T,l=G,w=.65):self.path(seq(points)+'Z',f,l,w)
    def o(self,x,y,r,f=G,l=None,w=.6,ry=None):
        if ry is None:ry=r
        self._draw('ellipse cx="%s" cy="%s" rx="%s" ry="%s"'%(fmt(x),fmt(y),fmt(r),fmt(ry)),f,l,w)
    def ring(self,r,l=G,w=.65,y=0,x=0,ry=None):self.o(x,y,r,None,l,w,ry)
    def dots(self,r,n,c=I,s=.57,start=0,span=360):
        for k in range(n):self.o(*xy(start+k*span/n,r),s,c)
    def star(self,x,y,r,n=4,k=.35,f=G,l=None,ang=-90,w=.55):
        self.poly([xy(ang+180*i/n,r*(1 if i%2==0 else k),x,y) for i in range(2*n)],f,l,w)
    def leaf(self,x,y,d,L,b,f=T,v=0):
        # Local axis points toward the tip of the petal.
        with self.at(x,y,d):
            a,b1= .48*L,1.32*b
            if v%4==1:
                self.path('M0 0 C'+coord([-b1,-a,-b,-L,0,-L])+' C'+coord([b,-L,b1,-a,0,0])+'Z',f,G,.58)
            elif v%4==2:
                self.poly([(0,0),(-b,-L*.48),(0,-L),(b,-L*.48)],f,G,.62)
            else:self.path('M0 0 C'+coord([-b1,-a*.75,-b1,-a*1.25,0,-L])+' C'+coord([b1,-a*1.25,b1,-a*.75,0,0])+'Z',f,G,.58)
            if v%3==0:
                self.wire([(0,-L*.15),(0,-L*.85)],I,.48)
                if b>2.7:
                    for t in [.37,.52,.67]:
                        self.wire([(-b*.54,-L*t),(0,-L*(t-.12)),(b*.54,-L*t)],I,.44)
            elif v%3==1:
                self.o(0,-L*.55,b*.42,N,I,.45,L*.25)
                self.o(0,-L*.59,min(b*.21,.92),G)
            else:
                for t in [.3,.5,.7]:self.o(0,-L*t,min(.72,b*.3),I)
    def rosette(self,n,L,b,inner,f=T,v=0):
        for j in range(n):
            with self.at(d=360*j/n):self.leaf(0,-inner,0,L,b,f if j%2==0 or not isinstance(f,tuple) else f[1],v)
    def hub(self,r=7,f=R,n=6,v=0):
        self.o(0,0,r,N,G,.8)
        if r>=5:self.dots(.79*r,2*n,I,.43)
        if v%3==0:self.star(0,0,r*.68,n,.52,f,G)
        elif v%3==1:self.o(0,0,r*.54,f,I,.56)
        else:self.poly([xy(k*360/n,r*.59) for k in range(n)],f,I,.45)
        self.o(0,0,max(.55,r*.19),I)
    def curl(self,x,y,d,k=1,f=G):
        with self.at(x,y,d,k):
            self.path('M0 0C-8-2-7-13 0-15C10-18 14-5 7-4C3-3 2-9 6-9',None,f,.87)
            self.o(6,-9,1.08,I)
    def starfield(self,x,y,d=0,k=1):
        with self.at(x,y,d,k):
            self.star(0,0,3.2,4,.29,I)
            for a,b,z in [(-4,-3,.59),(4,-4,.86),(3,4,.57)]:self.o(a,b,z,G)
    def disk(self,r,f=T,v=0):
        self.o(0,0,r,f,G,.9);self.ring(r*.86,I,.48)
        if v%3==0:self.dots(r*.71,20,I,.62);self.hub(r*.48,R,8,v)
        elif v%3==1:
            for i in range(8):
                with self.at(d=i*45):self.o(0,-r*.51,r*.10,G,None,.5,r*.24)
            self.o(0,0,r*.22,R,I)
        else:self.star(0,0,.72*r,8,.5,N,I);self.o(0,0,.32*r,G);self.o(0,0,.15*r,N)
    def svg(self,name,box=(80,80)):
        w,h=box
        return '<svg xmlns="http://www.w3.org/2000/svg" width="%smm" height="%smm" viewBox="%s" stroke-linecap="round" stroke-linejoin="round"><title>%s</title>'%(w,h,coord([-w/2,-h/2,w,h]),name)+''.join(self.buf)+'</svg>'

def sun(p,i):
    f,a=colors(i);n=[8,12,6,10,16,9,7,14,5,8][i%10];v=i//5
    if v==0:
        for j in range(n):
            with p.at(d=360*j/n):
                p.leaf(0,-10,0,24 if j%2==0 or i==2 else 17, min(6,52/n),f if j%2 else a,i)
                p.o(0,-36,1,I)
        p.disk(12+i%3,T,i)
    elif v==1:
        for j in range(n):
            with p.at(d=360*j/n):
                p.path('M-4-14 C-8-24 3-29 1-37 C12-28 0-24 6-15Z',a if j%2 else f,G,.71)
                p.path('M0-17 Q-1-23 4-29',None,I,.54)
        p.disk(17,f,i)
    elif v==2:
        n=[4,5,6,8,12][i-10]
        p.star(0,0,33,n,.52,f,G,-90+180/n)
        p.star(0,0,38,n,.38,a,G)
        p.star(0,0,29,n,.33,N,I)
        for j in range(n):
            with p.at(d=j*360/n):
                p.o(0,-19,.8,G);p.o(0,-24,.53,I);p.o(0,-29,.55,G)
        p.hub(10,T,n,i)
    elif v==3:
        p.ring(27,T,1.25);p.dots(30,n*3,I,.75)
        for j in range(n):
            with p.at(d=360*j/n):
                p.star(0,-32,5 if j%2 else 6,4,.28,G)
                p.path('M0-10Q-11-23 0-26Q11-23 0-10Z',f if j%2 else a,G)
                p.o(0,-20,1.2,I)
        p.disk(12,a,i)
    elif v==4:
        for j in range(n):
            with p.at(d=360*j/n):
                p.poly([(-4,-13),(0,-34),(4,-13)],f,G)
                p.wire([(0,-17),(0,-27)],I,.58)
                with p.at(d=180/n):p.wire([(0,-20),(0,-31)],I,.72);p.o(0,-34,1.2,a,G)
        p.o(0,0,18,G);p.o(3-i%4*2,1,14,N,I,.54);p.star(6,-4,5,4,.29,I);p.dots(11,12,G,.5)
    else:
        n=[4,6,8,12][i-25]
        for j in range(n):
            with p.at(d=360*j/n):
                p.path('M-5-8 Q-8-21 0-37 Q8-21 5-8Z',f,G)
                p.leaf(0,-14,0,15,2.4,a,i)
                with p.at(d=180/n):p.star(0,-24,5,4,.4,G);p.o(0,-31,.8,I)
        p.hub(13,a,n,i)

def moon(p,i):
    f,a=colors(i);v=i//6;j=i%6
    if v==0:
        with p.at(d=[0,-30,-66,-100,-138,-180][j]):
            p.path('M6-30 C-37-32-42 26 0 30 Q17 32 28 10 C-2 28-24-12 6-30Z',f,G,.85)
            p.path('M-6-24 C-33-10-23 28 12 25',None,I,.7)
            for k in range(12):p.o(*xy(139+7*k,18),.8,G)
            p.star(10,-6,10,4+j%3,.43,a,G);p.o(10,-6,2,I)
            p.starfield(22,-18,0,.8);p.star(24,0,3.2,4,.28,I)
    elif v==1:
        p.o(0,0,27,f,G,1.2);p.ring(24.5,I)
        k=[-22,-13,-6,0,10,19][j];sign=1 if j%2 else -1
        with p.at(k=sign,h=1):
            p.path('M0-24 C-32-24-32 24 0 24 C'+coord([k,24,k,-24,0,-24])+'Z',N,G,.8)
            for x,y,r in [(18,2,3),(14,-11,2),(14,12,1.3)]:p.o(x,y,r,a,I,.53)
        p.dots(30,36,G,.69);p.starfield(25,-24);p.starfield(-25,24)
    elif v==2:
        p.dots(32,32,G,.7)
        for k in range(j+3):
            with p.at(d=k*360/(j+3)):
                p.o(0,-25,7,N,G,.8);p.path('M1-30 C-7-29-5-18 3-21 C-2-21-3-27 1-30Z',I,None)
        p.disk(14,f,j)
    else:
        with p.at(d=[0,15,-15,0,45,-45][j]):
            p.o(0,-6,22,a,G,.8)
            p.path('M11-24 C-29-23-13 24 14 7 C-2 8-8-16 11-24Z',N,G)
            p.star(6,-8,5,4,.35,I);p.dots(26,19,I,.6,197,146)
            for h in [-1,1]:
                with p.at(k=h,h=1):
                    p.leaf(0,28,50+3*j,34,5,f,j);p.leaf(0,29,72,27,4,a,j+2)
            p.star(0,28,7,5+j%3,.52,G,I)
