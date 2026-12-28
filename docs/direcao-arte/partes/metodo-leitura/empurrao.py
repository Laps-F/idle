"""Leitura do bando com e sem empurrao, nas 23 cenas. Uso: python3 empurrao.py proposta.js (feito por montar-proposta.sh)"""
import sys,json;sys.dont_write_bytecode=True
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from medir import *
D=str(AQUI.parent)+'/'
S={'hoje':json.load(open(D+'metodo-leitura/cenas-23.json')),'06':json.load(open(D+'cenas-empurrao-06.json')),'08':json.load(open(D+'cenas-empurrao.json')),'10':json.load(open(D+'cenas-empurrao-10.json'))}
J=r'''([C,hora,ferir])=>{const L=Leitura,W=960,r={n:0,sep:0,meia:0,sepPerto:0,perto:0,chefe:[],chefeB:[],nor:[],cin:[],deu:[],euV:[],euB:[],livre:[],fer:0,ferV:0,ferPerto:0,ferPertoV:0,bando:0,tela:0,linha:[],sinais:[],marca:[]};
for(const c of Object.values(C)){const q=c.quadro,e=c.efeitos,cam=L.camera(q),b=L.bando(q,e,hora,'normal'),g=L.bando(q,e,hora,'cinza'),d=L.bando(q,e,hora,'deuteranopia');
 r.n+=b.contam;r.sep+=b.separadas;r.meia+=b.inteiras;r.sepPerto+=b.separadasPerto;r.perto+=b.perto;r.nor.push(b.filaCor.lugar);r.cin.push(g.filaCinza.lugar);r.deu.push(d.filaCor.lugar);r.euV.push(b.eu.visivel);r.euB.push(b.eu.borda);r.livre.push(b.chaoLivrePerto);r.tela+=b.contam;
 for(const v of b.lista)if(v.chefe){r.chefe.push(v.visivel);r.chefeB.push(v.borda)}
 r.bando+=[...ENXAME.medeBando(q).values()].filter(Boolean).length;
 for(const k of ['linha','sinais','marca']){const v=L.visivel(q,e,k,{hora});if(v)r[k].push(v.visivel)}
 if(!ferir)continue;const base={...q,enemies:q.enemies.map(x=>({...x,hpFraction:1}))},f0=L.foto(base,[],[],hora);
 for(const x of q.enemies.filter(x=>!x.isBoss&&!x.isFading)){const X=x.x*48-cam.left,Y=x.y*48-cam.top;if(X<30||X>930||Y<80||Y>500)continue;const f1=L.foto({...base,enemies:base.enemies.map(z=>z.uid===x.uid?{...z,hpFraction:.3}:z)},[],[],hora),k=L.mudou(f1,f0,L.caixaEm(X,Y,44)).n,p=Math.hypot(x.x-q.playerX,x.y-q.playerY)<=4;r.fer++;if(k>=60)r.ferV++;if(p){r.ferPerto++;if(k>=60)r.ferPertoV++}}}
const m=v=>v.length?+L.mediana(v).toFixed(2):null,mi=v=>v.length?+Math.min(...v).toFixed(2):null,p=(a,b)=>Math.round(100*a/b)+'%';
return {separadas:p(r.sep,r.n),metadeVista:p(r.meia,r.n),separadasA2e5:p(r.sepPerto,r.perto)+' de '+r.perto,quaseCaindo:ferir?p(r.ferV,r.fer)+' de '+r.fer:'-',quaseCaindoA4:ferir?p(r.ferPertoV,r.ferPerto)+' de '+r.ferPerto:'-',noBandoFundido:r.bando,chefe:[r.chefe.length,m(r.chefe),mi(r.chefe)],chefeBeira:m(r.chefeB),pessoa:{cor:m(r.nor),cinza:m(r.cin),deut:m(r.deu),vista:m(r.euV),pior:mi(r.euV),beira:m(r.euB)},chaoLivrePerto:m(r.livre),linha:[r.linha.length,m(r.linha),mi(r.linha)],sinais:[r.sinais.length,m(r.sinais),mi(r.sinais)],marca:[r.marca.length,m(r.marca),mi(r.marca)]}}'''
with sync_playwright() as p:
    nav=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=OPCOES_CHROME);pg=abre(nav,[sys.argv[1]]);aquece(pg,S['hoje'],None)
    for s,j,h,f in (('hoje','fusao','dia',1),('06','fusao','dia',1),('08','fusao','dia',1),('10','fusao','dia',1),('08','nenhum','dia',1),('hoje','fusao','noite',0),('08','fusao','noite',0),('10','fusao','noite',0)):
        pg.evaluate("(b)=>{window.ARTE_X={bando:b}}",j);print(s,j,h,json.dumps(pg.evaluate(J,[S[s],h,f])),flush=True)
    nav.close()
