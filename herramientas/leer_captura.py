# Decodifica una captura de MIDI Monitor: cambios de modelo, lecturas (orden 9) y respuestas.
import struct,sys,re
def unpack(p):
    out=[]
    for g in range(0,len(p),8):
        h=p[g]
        for i,b in enumerate(p[g+1:g+8]): out.append(b|(0x80 if h&(1<<(6-i)) else 0))
    return bytes(out)
pend=None; lect=[]; resp=[]
for l in open(sys.argv[1]):
    m=re.search(r"(To|From) POD.*?bytes\s+(F0 .* F7)",l)
    if not m: continue
    b=[int(x,16) for x in m.group(2).split()]; d=unpack(b[12:-1]); t=(b[10],b[11])
    if m.group(1)=="To" and t==(0,7):
        u=struct.unpack("<II",d[:8])
        if u[0] in(8,9) and u[1]==8: pend=u[0]; continue
        if pend==8: print("MODELO bloque",u[0],"modelo",u[1])
        if pend==9: lect.append(u)
        pend=None
    if m.group(1)=="From" and t==(1,3):
        tipo=struct.unpack("<I",d[12:16])[0]
        v=struct.unpack("<f",d[16:20])[0] if tipo==4 else struct.unpack("<I",d[16:20])[0]
        resp.append((tipo,v))
seen=set()
for (blk,par),(tipo,v) in zip(lect,resp):
    if par in seen: continue
    seen.add(par); print("bloque",blk,"param",par,"tipo",tipo,"valor",round(v,4) if isinstance(v,float) else v)
