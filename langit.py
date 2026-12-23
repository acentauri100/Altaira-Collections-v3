from bentuk import *
def planet(p,i):
    f,a=colors(i);v,j=divmod(i,5)
    if v==1:
        with p.at(d=-30+j*13):p.o(0,0,38,N,G,.7,12);p.ring(34,I,.57,ry=9)
    elif v==2:
        with p.at(d=25*j):
            p.ring(34,G,.6,ry=25);p.ring(28,T,.6,ry=33)
            for t in range(2+j):p.o(*xy(360*t/(2+j),34),2.8,a,I)
    elif v==5:
        for t in range(j+3):
            with p.at(d=360*t/(j+3)):
                p.o(0,-29,7,f,G,.7)
                p.ring(5,I,.4,-29);p.star(0,-29,3.6,5,.5,G)
    elif v==6:
        with p.at(d=j*23-35):
            p.ring(29,G,.75,ry=12)
            for t in [-1,1]:
                p.o(t*19,0,14.5,f if t==1 else a,G,1);p.ring(12,I,.58,0,t*19)
                with p.at(t*19,0):
                    if t>0:p.disk(12,a,j)
                    else:
                        for x in [-6,0,6]:p.o(x,0,2,I,G)
                        p.path('M-8-6 Q0-1 8-6 M-8 6 Q0 1 8 6',None,G,.9)
            p.dots(37,28,I,.6)
        return
    r=[26,19,19,26,27,17,15,22][v];p.o(0,0,r,f,G,.88)
    with p.at(d=[-20,10,30,-35,0][j],k=r/26):
        p.ring(23,I,.6)
        if v==3:
            p.path('M-22-4 C-13-3-16 13-5 15 Q6 12 0 4 Q-8-6 5-13 L0-22 C-10-21-19-15-22-4Z',a,G,.65)
            with p.at(d=42*j):
                p.path('M13-12 Q27 0 12 15 C3 8 9 7 8 3 Q6-8 13-12Z',G,I,.6)
                for x,y in [(-7,-8),(-10,1),(13,0),(-5,7)]:p.o(x,y,.85,I)
        elif v==0:
            for x,y,z in [(-9,-7,6),(10,-10,4.5),(5,7,7),(-12,9,2.5),(16,0,2),(0,-16,1.6)]:
                with p.at(x,y,d=j*50):
                    p.o(0,0,z,a,G,.65);p.o(-.25*z,-.17*z,.58*z,N);p.o(.35*z,.32*z,.19*z,I)
            p.dots(20,18,I,.6)
        elif v==4:
            p.wire([(0,-23),(0,23)],I,.75)
            for t in [7+j,17+j]:p.ring(t,G,.6,ry=23)
            for y in [-12,0,12]:p.ring(sqrt(23**2-y*y),I,.57,y,0,2+j)
            p.star(8,-8,5.5,4,.35,a,I)
        else:
            for t in [-1,0,1]:
                y=t*11;b=21-abs(t)*4
                p.path('M'+coord([-b,y-2])+'C'+coord([-5,y-9,5,y+4,b,y-3])+'Q'+coord([b+1,y+2,b-2,y+3])+'C'+coord([3,y+8,-5,y-5,-b,y+2])+'Z',a if t else N,G,.58)
            for t in range(-4,5):p.o(t*3.9,5+1.6*sin(t*.7),.73,I)
            p.o(6,0,4.3,T,I,.55,2.4)
    if v==1:
        with p.at(d=-30+j*13):p.path('M-38 0 C-38 16 38 16 38 0 L33 0 C33 9-33 9-33 0Z',G,N,.6);p.path('M-36 0 C-35 13 35 13 36 0',None,I,.58)
    if v in [0,3,4]:
        p.dots(30,28,G,.65);p.starfield(25,-23);p.starfield(-26,22)
    if v==7:
        with p.at(d=j*28-20):
            p.path('M-35 0 Q0 35 36 0 Q0 25-35 0Z',G,I,.6)
            p.star(-33,0,5,4,.36,I);p.o(33,0,3,a,G);p.dots(30,22,I,.78,197,148)
def galaxy(p,i):
    f,a=colors(i);v,j=divmod(i,6)
    if v==0:
        n=[2,3,4,5,6,8][j]
        for k in range(n):
            with p.at(d=k*360/n):
                p.path('M0-8 C-4-24 21-33 31-14 C9-27 9-8 0-8Z',f if k%2 else a,G,.65)
                p.path('M3-13 Q10-24 21-20',None,I,.57)
                for t in range(9):p.o(*xy(-80+t*6,28+t*.92),.5+t*.04,I)
        p.hub(8,R,6,j)
    elif v==1:
        with p.at(d=j*12-34):
            for k in [0,180]:
                with p.at(d=k):
                    p.path('M-33 2C-20-17 12-18 29-5 C35-1 31 6 15 6 Q33 0 10-4 C-3-9-25-2-33 2Z',f,G,.7)
                    p.path('M-27-2Q-5-18 20-9',None,I,.55)
                    for t in range(10):p.o(t*4-19,-16-.06*j*(9-t),.7,G)
            p.disk(7,a,j)
            p.starfield(-19,21);p.starfield(20,-21)
    elif v==2:
        n=5+j
        for h in range(3):
            pts=[xy(360*t/(n*4),(25-6*h)+(6-h)*sin(t*pi/2)+(3-h)*cos(t*.87+j)) for t in range(4*n)]
            path='M'+coord([(pts[0][k]+pts[-1][k])/2 for k in (0,1)])
            for q,t in enumerate(pts):
                e=pts[(q+1)%len(pts)];path+='Q'+coord([*t,(t[0]+e[0])/2,(t[1]+e[1])/2])
            p.path(path+'Z',[f,a,N][h],I if h==1 else G,.72)
        p.star(0,0,10,4+j%3,.37,G);p.o(0,0,2,I)
        for k in range(n):p.o(*xy(360*(k+.5)/n,34),1,I)
    else:
        with p.at(d=j*18):
            for k in range(2):
                with p.at(d=k*180):
                    p.path('M0-2 C-8-15-33-12-25-28 Q-8-35 0-19 Q12-35 26-26 C28-9 6-10 0-2Z',f if k else a,G,.9)
                    p.path('M0-5Q-18-17-20-25 M0-5Q18-17 20-25',None,I,.65)
                    for t in [-1,1]:p.leaf(4*t,-10,39*t,16,3.7,N,j)
            p.ring(17,I,.7,ry=7);p.star(0,0,8,4,.5,G,I);p.starfield(29,0);p.starfield(-29,0)
def comet(p,i):
    v,j=divmod(i,5);f,a=colors(i)
    if v==0:
        with p.at(d=-23+j*4):
            for k in [-1,1]:
                with p.at(k=1,h=k):
                    p.path('M-22-4 Q-5-32 29-15 Q9-14-9-1Z',f,G,.72)
                    p.path('M-14-5Q0-20 20-16',None,I,.6)
                    for q in range(7):p.o(q*4,-22+.9*cos(q+j),.64,I)
            p.path('M-14 0 Q4-7 36 0 Q3 7-14 0Z',a,G,.63)
            with p.at(-19,0):p.disk(12,a,j);p.star(0,0,7,4+j,.37,I)
    elif v==1:
        with p.at(d=-17+j*8):
            for k in [-1,0,1]:
                with p.at(-18+5*abs(k),k*15):
                    p.path('M-2-4Q13-4 42-9 Q17 4-2 4Z',f,G,.5)
                    p.path('M0 0L34-7',None,I,.6)
                    p.star(0,0,8-abs(k),4+j,.53,a,G);p.o(0,0,2,I)
            for k in range(6):p.o(-28,k*6-15,.75,G)
    elif v==2:
        with p.at(d=j*27):
            for k in [0,180]:
                with p.at(d=k):
                    p.path('M-33 1 Q-15-33 31-12 Q-17-22-29 6Z',a,G,.77)
                    p.dots(28,14,I,.7,197,133)
            for k in range(4+j):
                x,y=xy(360*k/(4+j),16)
                with p.at(x,y,d=30*k):
                    p.poly([(-6,-2),(-2,-6),(4,-4),(6,1),(1,6),(-4,4)],f,G);p.o(-1,-1,2,N,I,.5)
            p.star(0,0,7,5,.42,G)
    else:
        with p.at(d=-8*j):
            p.path('M-27 22Q-26-29 30-24 Q-11-16-12 25Z',f,G,.85)
            p.path('M-24 12 Q-15-22 25-23 M-18 15 Q-15-10 8-17',None,I,.6)
            with p.at(-20,20):p.star(0,0,14,5+j,.55,a,G);p.hub(6,T,5,j)
            for k in range(5):p.o(2+5*k,5-3*k,1,I)
            p.starfield(15,13,0,1.6);p.starfield(28,0)
