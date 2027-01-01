"""Deja al final del grupo plaza los triangulos del vestibulo corto: la pagina los salta (j.g[].s) y el salon los sigue dibujando."""
import json,numpy as np
from shapely.geometry import Point
src=open('caixa_int.py').read().split('def sala(')[0];exec(src)
S='/home/claude/MAE/live/salon/real/';J=json.load(open(S+'real.json'));j=J['caixaforum'];b=bytearray(open('caixaforum_pub.malla','rb').read())
P=np.frombuffer(bytes(b[:j['v']*16]),np.dtype([('p','<i2',3),('z','V10')]))['p']*j['k'];g=next(g for g in j['g'] if g['g']=='plaza')
a=j['v']*16+g['i']*4;X=np.frombuffer(bytes(b[a:a+g['n']*4]),'<u4').reshape(-1,3);m=vest(P[X].astype(float));print('vestibulo',m.sum(),'de',len(X))
b[a:a+g['n']*4]=np.concatenate([X[~m],X[m]]).astype('<u4').tobytes();g['s']=int(m.sum())*3
open(S+'caixaforum.malla','wb').write(b);json.dump(J,open(S+'real.json','w'),separators=(',',':'))
