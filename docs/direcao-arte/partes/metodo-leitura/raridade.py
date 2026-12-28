"""Lugar da personagem em 23 cenas de robo (cenas-23.json), com tres reguas: cor media, raridade da cor e centro contra volta.
Uso: python3 raridade.py versao.js [outra.js] [--noite]. Precisa de numpy, scipy e Pillow."""
import sys,json,io,base64,numpy as np
sys.dont_write_bytecode=True
from scipy.ndimage import gaussian_filter as G
from PIL import Image
M=__import__('os').path.dirname(__import__('os').path.abspath(__file__)); sys.path.insert(0,M)
from medir import *
C=json.load(open(M+'/cenas-23.json'))
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
MD={'deut':[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]}
def lab(l):
    X=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);x=l@X.T/np.array([.95047,1,1.08883]);f=np.where(x>.008856,np.cbrt(np.maximum(x,0)),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def ver(im,j):
    l=lin(im/255.)
    if j=='cinza': y=l@np.array([.2126,.7152,.0722]);l=np.stack([y]*3,-1)
    elif j in MD: l=np.clip(l@np.array(MD[j]).T,0,1)
    return lab(l)
def rar(L):
    q=(np.clip((L+[0,100,100])/[6,10,10],0,40)).astype(int);k=q[...,0]*1600+q[...,1]*40+q[...,2];area=k[48:528];u,i,c=np.unique(area,return_inverse=True,return_counts=True)
    r=np.zeros(k.shape);r[48:528]=(-np.log2(c/c.sum()))[i].reshape(area.shape);return r
def dog(L):
    s=0
    for a,b in ((3,12),(6,24)): s=s+np.linalg.norm(np.stack([G(L[...,c],a)-G(L[...,c],b) for c in range(3)],-1),axis=-1)
    return s
def cam(v,t,j): return round(max(0,min(v*48-j/2,t*48-j)))
FOTO="([q,e,h])=>{const c=document.createElement('canvas');desenharLeitura(c,q,e,{hora:h});return c.toDataURL('image/png')}"
FILA="([q,e,h])=>{const r={};for(const j of ['normal','cinza','deuteranopia']){const b=Leitura.bando(q,e,h,j),f=j==='cinza'?b.filaCinza:b.filaCor;r[j]=f.lugar;r['d'+j]=f.distancia;r.borda=b.eu.borda;r.vis=b.eu.visivel;r.sep=b.separadas;r.contam=b.contam}return r}"
if __name__=='__main__':
  horas=['dia','noite'] if '--noite' in sys.argv else ['dia']
  with sync_playwright() as p:
    nav=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=OPCOES_CHROME)
    print('versao hora | media na caixa: normal cinza deut | raridade: normal cinza deut | centro-volta: normal cinza deut | em 1o a 3o (raridade n/c/d) | borda | separadas')
    for v in [a for a in sys.argv[1:] if a[0]!='-']:
      pg=abre(nav,[v]);pg.evaluate('()=>{window.ALCANCE_BORDA=5;window.RAIO_BORDA=6}');aquece(pg,C,None)
      for h in horas:
        A={k:[] for k in 'nor cin deu r1 r2 r3 d1 d2 d3 bor sep con'.split()}
        for n,c in C.items():
            q=c['quadro'];f=pg.evaluate(FILA,[q,c['efeitos'],h]);A['nor'].append(f['normal']);A['cin'].append(f['cinza']);A['deu'].append(f['deuteranopia']);A['bor'].append(f['borda']);A['sep'].append(f['sep']);A['con'].append(f['contam'])
            im=np.array(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(FOTO,[q,c['efeitos'],h]).split(',')[1]))).convert('RGB')).astype(float)
            cx,cy=cam(q['playerX'],32,960),cam(q['playerY'],20,576);eu=(q['playerX']*48-cx,q['playerY']*48-cy);ps=[(e['x']*48-cx,e['y']*48-cy) for e in q['enemies'] if not e['isFading']];ps=[a for a in ps if 0<a[0]<960 and 48<a[1]<528 and (abs(a[0]-eu[0])>48 or abs(a[1]-eu[1])>48)]
            for i,j in enumerate(('normal','cinza','deut')):
                L=ver(im,j)
                for nome,mp in (('r',rar(L)),('d',dog(L))):
                    cx2=lambda a:mp[max(44,int(a[1])-28):int(a[1])+28,max(0,int(a[0])-28):int(a[0])+28]
                    val=(lambda a:cx2(a).mean()) if nome=='r' else (lambda a:np.percentile(cx2(a),90))
                    e=val(eu);A[f'{nome}{i+1}'].append(1+sum(val(a)>e for a in ps))
        m=lambda k:int(np.median(A[k]));t=lambda k:sum(x<=3 for x in A[k])
        print(f"{v:14}{h:6}| {m('nor')} {m('cin')} {m('deu')} | {m('r1')} {m('r2')} {m('r3')} | {m('d1')} {m('d2')} {m('d3')} | caixa<=3: {t('nor')} {t('cin')} {t('deu')}  rar<=3: {t('r1')} {t('r2')} {t('r3')}  dog<=3: {t('d1')} {t('d2')} {t('d3')} de {len(C)} | {np.median(A['bor']):.2f} | {sum(A['sep'])/sum(A['con']):.0%}",flush=True)
      pg.close()
    nav.close()
