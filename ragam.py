from bentuk import *
def ornament(p,i):
    v,j=divmod(i,6);f,a=colors(i)
    if v in [0,1,2]:
        n=[4,5,6,8,10,12][j]
        if v==1:
            p.star(0,0,37,n,.59,N,G)
            p.star(0,0,31,n,.64,a,I)
        if v==2:
            for k in range(n):
                with p.at(d=360*(k+.5)/n):p.leaf(0,-8,0,29,36/n,a,i+2)
        for k in range(n):
            with p.at(d=360*k/n):
                if v==0:p.o(0,-19,35/n,f,G,.71,16);p.o(0,-19,24/n,N,I,.53,12)
                p.leaf(0,-(10 if v==0 else 6),0,[18,27,23][v],[17,29,36][v]/n,f if v else a,i)
                if v!=1:
                    with p.at(d=180/n):p.o(0,-32,1.2,I)
        p.hub(7+i%3,a,6,i)
    elif v==3:
        with p.at(d=[-32,0,40,-10,23,0][j]):
            p.path('M0 32C-23 9 15 3 0-24',None,G,1.1)
            for t in range(4+j%3):
                d=-1 if t%2==0 else 1;y=23-8*t;x=-6 if y>9 else 3
                p.leaf(x,y,d*55,22-(t%2)*3,4.6,f if d==1 else a,i+t)
                p.o(x+d*9,y-1,.9,I)
            p.leaf(0,-14,-8,20,5,f,i+1)
            with p.at(-19,-16):p.disk(8,a,j)
            p.starfield(18,22)
    elif v==4:
        for q in range(4):
            with p.at(d=q*90):
                p.path('M0-4 C-24-17-5-32 0-35 C19-29 19-12 0-4Z',f,G,.77)
                with p.at(0,-17,j*30):
                    if j%2:p.curl(-2,7,0,.79,I)
                    else:p.star(0,-2,10,j+4,.55,a,I);p.o(0,-2,2.2,G)
                p.dots(28,4,I,.7,-65,37);p.leaf(11,-12,43,16,3.2,a,j)
        p.hub(9,a,8,j)
    elif v==5:
        with p.at(d=-36):
            for h in [-1,1]:
                with p.at(k=h,h=h):
                    p.path('M-3 16Q-34 12-20-13Q-9-27-4-9C-2 1-16 3-13-7',None,G,1.4);p.o(-13,-7,1.85,f,I)
                    p.leaf(-5,11,-60,18,4.2,f,j)
                    p.leaf(-24,-7,39,22,3,a,j+2)
                    for q in range(5):p.o(-19+q*4,17,.7,I)
            p.hub(5,R)
    else:
        for t in [0,180]:
            with p.at(d=t):
                for q in [-1,1]:
                    with p.at(k=q,h=1):p.curl(3,-9,5,1.57,f);p.leaf(6,-3,72,27,4,a,j)
                p.leaf(0,-8,0,29,4.8,f,i)
        p.hub(8,a)
def isen(p,i):
    v,j=divmod(i,5);f,a=colors(i)
    # Compact fillers, with a 34 mm repeat field.
    if v==0:
        for y in range(-2,3):
            for x in range(-2,3):
                if [True,abs(x)+abs(y)<=2,(x+y)%2==0,x*x+y*y<6,abs(x)==abs(y) or x*y==0][j]:
                    p.o(6*x,6*y,1.5 if x==y==0 else 1.1,I if (x+y)%2 else G)
                    if j in [1,3]:p.ring(2.1,T,.46,6*y,6*x)
    elif v==1:
        n=[6,7,8,10,12][j];p.dots(12,n,G,1.5);p.dots(8,2*n,I,.64,180/n);p.hub(4,f,n,j)
    elif v==2:
        for k in range(-4,5):
            y=k*3.4;b=14-abs(k)*1.4
            with p.at(0,y):
                if j==0:p.wire([(-b,0),(b,0)],G,.89)
                elif j==1:p.wire([(-b,1),(0,-1.8),(b,1)],I,.75)
                elif j==2:p.path('M-13 0Q-7-4 0 0T13 0'.replace('T13 0','Q7 4 13 0'),None,G,.72)
                elif j==3:p.wire([(-b,-k*.26),(b,k*.26)],G,.85);p.o(0,0,.85,I)
                else:p.wire([(-b,0),(-2,0)],G,.8);p.wire([(2,0),(b,0)],G,.8);p.o(0,0,.8,I)
    elif v==3:
        for x in range(-1,2):
            for y in range(-1,2):
                with p.at(x*9,y*9,(x+y)*45+j*12):
                    if j==0:p.curl(-.6,3.3,0,.4,I)
                    elif j==1:p.star(0,0,4.3,4,.28,G);p.o(0,0,.8,T)
                    elif j==2:p.ring(3.5,G,.66);p.o(0,0,1,I)
                    elif j==3:p.poly([(-4,0),(0,-4),(4,0),(0,4)],None,T);p.o(0,0,1.45,G)
                    else:p.wire([(-3,-3),(3,3)],I,.72);p.o(2,-2,.9,G);p.o(-2,2,.9,G)
    elif v==4:
        for y in range(4):
            for x in range(3-(y%2)):
                with p.at((x-1)*9+(y%2)*4.5,(y-1.5)*6):
                    p.path('M-4.5 0 Q0-10 4.5 0',None,G,.79)
                    if j==1:p.o(0,-1.6,1.15,I)
                    if j==2:p.path('M-2.5 0Q0-5 2.5 0',None,T,.8)
                    if j==3:p.wire([(-2,-1),(0,-3),(2,-1)],I,.6)
                    if j==4:p.star(0,-1,2.1,4,.43,I)
    elif v==5:
        n=5+j
        for k in range(n):
            with p.at(d=360*k/n):
                p.wire([(0,-4),(0,-14)],G,.86)
                p.o(0,-14,1.2,I)
                with p.at(d=180/n):p.o(0,-8,.9,T);p.o(0,-11,.74,I)
        p.o(0,0,2.4,f,I)
    elif v==6:
        for t in [0,90,180,270]:
            with p.at(d=t):
                p.leaf(0,-1,0,14,3+j*.33,f,j);p.o(8,-8,1,I)
        p.o(0,0,2,G)
    elif v==7:
        n=22+j*5
        for t in range(n):
            r=2+12*t/n;p.o(*xy(t*(20+j*5),r),.52+t/n*.61,I if t%2 else G)
    elif v==8:
        for k in range(-2,3):
            with p.at(k*5.8,0):
                for t in range(-2,3):
                    d=0 if t%2==0 else 2
                    if j==0:p.wire([(-2,t*5),(0,t*5-2),(2,t*5)],G,.7)
                    if j==1:p.o(0,t*5,1.1,T,I,.4,2)
                    if j==2:p.wire([(-1.8,t*5-1.6),(1.8,t*5+1.6)],I,.8)
                    if j==3:p.o(d-1,t*5,.93,G);p.o(1-d,t*5+2,.57,I)
                    if j==4:p.star(0,t*5,2.28,4,.64,None,G)
    else:
        for k in range(j+3):
            with p.at(d=k*360/(j+3)):
                p.path('M0-3C-7-7 2-15 4-9Q5-5 1-7',None,G,.77)
                p.o(1,-7,.7,I);p.o(0,-14,.85,T)
        p.o(0,0,1.4,I)
def trim(p,i):
    v,j=divmod(i,5);f,a=colors(i)
    for k in [-1,1]:
        p.wire([(-48,13*k),(48,13*k)],G,.87)
        if j%2==0:p.wire([(-48,15*k),(48,15*k)],T,.57)
        else:
            for x in range(-46,47,4):p.o(x,k*15,.61,I)
    n=4+j%3;size=96/n
    for t in range(n):
        with p.at((t+.5)*size-48,0,k=size/20,h=1):
            if v==0:
                p.wire([(-10,6),(0,-6),(10,6)],I,.7)
                p.leaf(0,8,0,17,4.1,f,j);p.o(0,9,1,G)
                for k in [-1,1]:p.o(k*7,-6,.95,a,I)
            elif v==1:
                p.path('M-10 1 C-6-10 5-10 10 1 M-10 1 Q0 13 10 1',None,G,.81)
                if j%2:p.curl(-1,5,-8,.65,I)
                else:p.star(0,0,6,4+j,.43,f,I)
                p.o(0,-10,1,I);p.o(0,10,1,I)
            elif v==2:
                with p.at(d=(-1)**t*45):p.poly([(0,-8),(-8,0),(0,8),(8,0)],f,G,.8)
                p.hub(5.5,a,j+4,j);p.o(-9,0,.8,I)
            else:
                p.path('M-10 0Q-6-9 0 0Q6 9 10 0',None,G,1.02)
                for k in [-1,1]:
                    with p.at(d=90+90*k):p.leaf(0,-1,52,10,2.8,f,j)
