"""A investida no chao se nota? Uso: python3 investida.py proposta.js antes,espinha,leve"""
import sys,json,math,random;sys.dont_write_bytecode=True
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from medir import *
D=str(AQUI.parent)+'/'
S={'hoje':json.load(open(D+'metodo-leitura/cenas-23.json')),'08':json.load(open(D+'cenas-empurrao.json'))}
def aviso(c,progresso,corre=False):
    q=json.loads(json.dumps(c['quadro']));x,y=q['playerX'],q['playerY'];q['threats'].update(charges=[],reappearMarks=[]);q['forest'].update(mule=None,phase='none',turnId=None,fog=0)
    for e in q['enemies']: e['isWarning']=False
    v=sorted([e for e in q['enemies'] if e['enemyId']=='vulto-da-capoeira' and not e['isFading'] and 1.2<=math.hypot(e['x']-x,e['y']-y)<=5],key=lambda e:abs(math.hypot(e['x']-x,e['y']-y)-2.8))
    if not v: return None
    e=v[0];d=math.hypot(e['x']-x,e['y']-y);u=((x-e['x'])/d,(y-e['y'])/d);e['isWarning']=not corre
    q['threats']['charges']=[{'uid':e['uid'],'isBoss':False,'fromX':e['x'],'fromY':e['y'],'toX':e['x']+u[0]*5,'toY':e['y']+u[1]*5,'isDashing':corre,'progress':progresso}]
    return q
J=r'''([q,hora,jeitoLinha])=>{window.ARTE_X={linha:jeitoLinha};const L=Leitura,W=960;const A=L.foto(q,[],[],hora),B=L.foto(q,[],['linha'],hora),cam=L.camera(q),px=q.playerX*48-cam.left,py=q.playerY*48-cam.top;
 const M={normal:null,cinza:'cinza',deuteranopia:'deuteranopia',protanopia:'protanopia',tritanopia:'tritanopia'},r={};for(const j of Object.keys(M)){let n=0,n20=0,peso=0,ver=0;for(let p=0;p<A.length/4;p++){const i=4*p;if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2])continue;if(Math.hypot(p%W-px,(p/W|0)-py)>144)continue;const u=L.ver([A[i],A[i+1],A[i+2]],j),v=L.ver([B[i],B[i+1],B[i+2]],j),d=Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);if(d>=10)n++;if(d>=20)n20++;peso+=d}r[j]=[n,n20,Math.round(peso)]}
 // inteira, sem nada por cima
 const Z={...q,enemies:[]},C=L.foto(Z,[],['personagem','painel'],hora),E=L.foto(Z,[],['personagem','painel','linha'],hora);let t=0;for(let p=0;p<C.length/4;p++){const i=4*p;if(C[i]===E[i]&&C[i+1]===E[i+1]&&C[i+2]===E[i+2])continue;if(Math.hypot(p%W-px,(p/W|0)-py)>144)continue;const u=L.lab(C[i],C[i+1],C[i+2]),v=L.lab(E[i],E[i+1],E[i+2]);if(Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2])>=10)t++}r.inteira=t;return r}'''
med=lambda v:sorted(v)[len(v)//2]
if __name__=='__main__':
  with sync_playwright() as p:
    nav=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=OPCOES_CHROME);pg=abre(nav,[sys.argv[1]]);aquece(pg,S['hoje'],None)
    for s in S:
      for h in ('dia','noite'):
        for l in (sys.argv[2].split(',') if len(sys.argv)>2 else ('antes','espinha','leve')):
          for pr in (.1,.5,.72,1):
            R=[pg.evaluate(J,[q,h,l]) for q in (aviso(c,pr) for c in S[s].values()) if q]
            print(f'{s:5}{h:6}{l:8}{pr:4} n{len(R)}','px dE20 cor/cinza/pior dalt:',med([r['normal'][1] for r in R]),med([r['cinza'][1] for r in R]),med([min(r[j][1] for j in ('deuteranopia','protanopia','tritanopia')) for r in R]),'| cenas <150 px dE20 cor,cinza,dalt:',sum(r['normal'][1]<150 for r in R),sum(r['cinza'][1]<150 for r in R),sum(min(r[j][1] for j in ('deuteranopia','protanopia','tritanopia'))<150 for r in R),'| a vista %.2f'%med([r['normal'][0]/max(1,r['inteira']) for r in R]),'pior %.2f'%min(r['normal'][0]/max(1,r['inteira']) for r in R),'peso',med([r['normal'][2] for r in R]),flush=True)
    nav.close()
