from bentuk import *
# Interpretive figures on a 7 by 7 loom, not sky measurements.
loom=[
'00 21 50 33 23 13 21 23 06|33 55|13 04|50 62','00 11 21 32 61 54 33 32','20 26|02 52','00 12 31 54 46 26 15 24|12 03|12 20','00 23 32 46 60',
'01 11 24 35 54 63 61','00 32 60|32 35 06|35 66','12 25 56 43 12 40 43','01 11 22 13 04 56 64 22','06 24 36 53 51 32 24|51 40',
'01 23 43 62|23 35 26|43 55 66','12 30 51 42 33 12|33 35 16|35 55','00 12 33 53 65|33 25 06|53 61','02 23 10|23 31 53 40|53 64 56 35 23',
'00 13 25 35 53 60|13 32 53|32 35','05 12 30 44 55 64 43 12|30 50','13 31 50 62 43 13 05 26 44 43',
'02 11 32 40 63 54 45 25 14 02|25 06','00 13 25 46 65|13 31 43 25|43 62','04 23 35 55 64 52 31 00|31 23',
'02 32 52 64 46 04 32|52 41 50','00 31 50 63 35 16 04 00|31 35','00 21 32 13 06|32 52 64 45 32','06 14 21 42 51 63 56|14 35 42',
'10 22 41 53 45 25 14 22|14 05|53 65','01 12 31 53 65 36 23 12|23 53','01 22 33 44 65|33 15 04|33 51 62','05 11 32 50 64 46 32 05','01 31 60 52 43 35 06 15 13 01|35 65'
]
def constellation(p,i):
    f,a=colors(i);parts=loom[i].split('|')
    coords=list(dict.fromkeys(loom[i].replace('|',' ').split()))
    pts={k:((int(k[0])-3)*8.6,(int(k[1])-3)*8.6) for k in coords}
    for s in parts:
        ps=[pts[t] for t in s.split()]
        p.wire(ps,f,1.6);p.wire(ps,G,.55)
        for (x,y),(u,v) in zip(ps,ps[1:]):
            if hypot(u-x,v-y)>18:p.o((x+u)/2,(y+v)/2,.98,I)
    for j,k in enumerate(coords):
        x,y=pts[k];r=5.6 if j==2 else 3.7 if j%3==0 else 2.8
        p.o(x,y,r,N,G,.57)
        if j==2:
            p.star(x,y,r*1.68,4+i%3,.32,a,I,ang=-90,w=.54);p.o(x,y,1.6,I)
        elif j%2:p.star(x,y,r*.93,4,.39,I);p.o(x,y,.56,a)
        else:p.o(x,y,r*.57,f,I,.5)
    for k in range(12):
        x,y=xy(30*k+7*i,32)
        if min(hypot(x-u,y-v) for u,v in pts.values())>8:p.o(x,y,.68,G)
def falak(p,i):
    f,a=colors(i)
    if i in [0,1,2,3,4,5,6,7]:
        p.o(0,0,29,N,G,1);p.ring(26,I,.56)
        for k in range(48):
            with p.at(d=k*7.5):p.wire([(0,-28.7),(0,-25.1 if k%4==0 else -27)],G,.49)
        if i in [0,1,2]:
            p.ring(4,G,1, -34);p.poly([(-6,-29),(0,-34),(6,-29)],f,G)
            p.ring(18,T,1.35,5);p.ring(13,I,.71,-8)
            for j in range(3+i):p.ring(18-j*3,G,.56,4,0,4+j)
            if i==0:
                for j in range(6):
                    with p.at(d=j*60):p.path('M0-4 Q-8-15 0-23 L4-14',None,G,.88);p.star(3,-15,3,4,.39,I)
            if i==1:
                for j in range(8):
                    with p.at(d=j*45):p.leaf(0,-9,0,13,2.7,T,j)
            if i==2:
                p.star(0,0,20,12,.74,f,G);p.ring(11,I,.7)
            with p.at(d=-57+39*i):p.poly([(-26,0),(-5,-2),(24,0),(4,2)],a,I,.46)
            p.hub(3.8,T)
        elif i in [3,4]:
            for j in range(8 if i==3 else 12):
                with p.at(d=j*(45 if i==3 else 30)):
                    p.poly([(0,-23 if j%2==0 else -16),(-4,-5),(0,0),(4,-5)],a if j%2 else f,G)
                    p.wire([(0,-18 if j%2==0 else -12),(0,-6)],I,.56)
            p.hub(6,T)
        elif i==5:
            p.wire([(-23,0),(23,0)],G,.9)
            for j in [-16,-8,8,16]:p.ring(18,I,.55,j*.64,0,3.6)
            for j in [8,16]:p.ring(j,G,.7,0,0,23)
            p.ring(23,T,1.1)
        elif i==6:
            for j in range(12):
                with p.at(d=30*j):p.wire([(0,-22),(0,-16)],I,.7);p.o(0,-13,1,a,G)
            p.poly([(0,4),(-3,-4),(0,-19),(3,-4)],f,G);p.wire([(0,0),(12,5)],I,1.2);p.o(0,0,2.6,R,G)
        else:
            p.dots(20,24,I,.7);p.star(0,0,22,8,.76,T,G);p.ring(13,I)
            with p.at(d=38):p.poly([(-6,2),(0,-23),(6,2),(0,20)],a,G);p.poly([(0,-22),(0,0),(6,2)],I,G)
            p.o(0,0,3,N,I)
        return
    if i in [8,9,10]:
        with p.at(-27,-27):
            p.path('M0 0H55C55 30 30 55 0 55Z',N,G,1.25)
            for j in range(5):p.path('M%s 0 Q%s %s 0 %s'%((50-7*j,)*4),None,T if j%2 else G,.66)
            for j in range(19):
                q=5*j;p.wire([xy(q,49 if j%3 else 46),xy(q,54)],I,.6)
                if i==9 or j%3==0:p.wire([(0,0),xy(q,46)],I,.45)
            if i==8:
                for k in range(6):
                    z=4+k*5;p.wire([(z,2),(z,sqrt(42**2-z**2))],T,.57);p.wire([(2,z),(sqrt(42**2-z**2),z)],T,.57)
            if i==10:
                p.poly([(2,6),(48,7),(48,14),(2,12)],f,G);p.ring(4,I,.9,10,51)
            p.wire([(0,0),(28,54)],R,1.5);p.o(28,54,2.2,f,I);p.hub(5,T)
        p.starfield(22,23)
    elif i in [11,12]:
        p.poly([(-24,31),(0,-6),(24,31),(18,31),(0,5),(-18,31)],T,G,.82)
        p.wire([(0,0),(0,34)],I,1.25)
        with p.at(0,-9,-23 if i==11 else 17):
            p.poly([(-31,-3),(22,-10),(22,10),(-31,3)],f,G,.9)
            for x,h in [(-30,5),(-18,6),(5,9),(22,12)]:p.poly([(x-2,-h),(x+2,-h),(x+2,h),(x-2,h)],a,I,.59)
            p.o(25,0,3.2,N,G,.8,11)
            for j in range(5):p.o(-11+j*3,0,.72,I)
            if i==12:p.poly([(-13,-9),(9,-14),(9,-10),(-13,-7)],N,G)
        p.o(0,0,4.2,R,I);p.starfield(-23,-26);p.starfield(24,8)
    elif i==13:
        p.poly([(-20,30),(1,-1),(21,30)],N,G,1.1);p.poly([(-9,30),(1,12),(10,30)],T,I,.68)
        p.wire([(-27,31),(27,31)],G,1.5)
        with p.at(-4,-8,29):
            p.path('M-27-8 Q0 33 27-8Z',f,G,1.2)
            p.path('M-19-8Q0 23 19-8M-9-8Q0 21 9-8',None,I,.68)
            p.wire([(-17,-8),(0,-25),(17,-8)],G,.94);p.o(0,-25,2.2,a,I)
        p.starfield(25,-27)
    elif i==14:
        p.o(0,6,31,N,G,1,13);p.ring(26,I,.6,6,0,10)
        for j in range(13):p.wire([(0,10),xy(180+15*j,25,0,7)[:1]+(7-9*sin(j*pi/12),)],G,.62)
        p.poly([(0,9),(0,-27),(18,8)],T,G,.9);p.starfield(-15,-21,0,1.6)
    elif i==15:
        p.path('M-29 2C-29-34 29-34 29 2Z',T,G,1)
        p.path('M-5 2C-5-15 2-23 9-24L16-21Q6-14 6 2Z',N,I)
        p.wire([(0,-6),(24,-33)],G,3.7);p.poly([(-26,3),(26,3),(26,25),(-26,25)],N,G,1)
        p.wire([(-32,26),(32,26)],G,2)
        for x in [-16,-8,0,8,16]:p.o(x,14,2.1,a,I,.55,5.4)
        p.starfield(-24,-27)
    elif i==16:
        for d in range(0,180,45):
            with p.at(d=d):p.ring(31,G if d%90==0 else I,1,ry=12)
        p.ring(29,T,1.6);p.hub(10,R);p.o(21,21,3,T,I)
    elif i==17:
        for k in (-1,1):
            with p.at(d=k*90):
                p.poly([(-26,-19),(-31,-19),(-31,19),(-26,19)],T,G)
                p.path('M-26-14Q-10-14 0 0 Q-10 14-26 14Z',N,I,.93)
                p.path('M-21-10L-21 10L-5 0Z',G,None)
        p.path('M-17-27V27M17-27V27',None,G,1.45)
        for y in [-4,0,4]:p.o(0,y,.86,I)
    elif i==18:
        p.poly([(-15,28),(-4,-10),(4,-10),(15,28)],T,G)
        with p.at(d=20):
            p.path('M-23 0Q-16-28 0-31Q16-28 23 0Z',N,G,.9)
            p.ring(25,I,.85,0,0,6)
            for j in [-15,-8,0,8,15]:p.wire([(0,-22),(j,0)],G,.64)
            p.o(0,-24,3,R,I)
        p.wire([(-22,29),(22,29)],G,1.5);p.starfield(26,-19)
    else:
        for k in [-1,1]:
            with p.at(k*15,0):
                p.poly([(-14,11),(-8,-20),(8,-20),(14,11)],T,G)
                p.wire([(-6,-23),(6,-23)],G,3);p.o(0,10,13,N,I,.9);p.ring(10,G);p.star(0,10,8,4,.34,I)
        p.wire([(-5,-13),(5,-13)],G,3);p.o(0,-13,2,I)
