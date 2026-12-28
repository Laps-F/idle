"""O que muda no bando: risco por dentro, beira da uniao, chefe, avisos, quase caindo e rostos. Uso: python3 bando.py proposta.js"""
import sys,json;sys.dont_write_bytecode=True
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from medir import *
C=json.load(open(str(AQUI/'cenas-23.json')));B=json.load(open(str(AQUI/'cenas.json')))
JS=r'''async([C,grupos,hora,novo])=>{const L=Leitura,W=960,H=576,o={};const lum=(d,p)=>L.luzDe(d[4*p],d[4*p+1],d[4*p+2]);
const S={n:0,emBando:0,riscoDentro:0,areaDentro:0,uniLeg:[],uniCon:[],chefe:[],chefeB:[],avis:0,avisSep:0,avisVis:[],linha:[],sinais:[],inteiras:0,livre:[],feridas:0,feridaVe:0,feridaPx:[],manchas:0,contam:0};
for(const [n,c] of Object.entries(C)){const q=c.quadro,e=c.efeitos,cam=L.camera(q),chao=L.foto(L.vazio(q),[],L.SO_CHAO,hora),oc=['personagem','painel','sinais','faixa','linha','marca','mula'];
 const vis=q.enemies.filter(x=>!x.isFading);S.n+=vis.length;
 // regiao dos grupos (mesmos em todas as versoes): so visagens, sem o resto
 const ids=new Set(grupos[n]);S.emBando+=ids.size;
 if(ids.size){const so={...L.vazio(q),enemies:q.enemies.filter(x=>ids.has(x.uid))};const f=L.foto(so,[],[...L.SO_CHAO],hora),m=L.mudou(f,chao),dentro=L.erode(m,5);let r=0,a=0;
  for(let y=50;y<526;y++)for(let x=3;x<W-3;x++){const p=y*W+x;if(!dentro[p])continue;a++;let mi=9,ma=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const l=lum(f,p+v*W+u);mi=Math.min(mi,l);ma=Math.max(ma,l)}if(L.razao(mi,ma)>=3)r++}
  S.riscoDentro+=r;S.areaDentro+=a;const b=L.borda(f,m,m,[0,44,W,532]);S.uniLeg.push(b.legivel);S.uniCon.push(b.contraste);}
 const b=L.bando(q,e,hora);S.contam+=b.contam;S.inteiras+=b.inteiras;S.livre.push(b.chaoLivre);for(const v of b.lista){if(v.chefe){S.chefe.push(v.visivel);S.chefeB.push(v.borda)}else if(v.avisa){S.avis++;S.avisVis.push(v.visivel);if(v.visivel>=.5&&v.borda>=.4)S.avisSep++}}
 for(const k of ['linha','sinais']){const v=L.visivel(q,e,k,{hora});if(v)S[k].push(v.visivel)}
 // quase caindo: muda na cena quando a vida vai de 100% para 30%
 const base={...q,enemies:q.enemies.map(x=>({...x,hpFraction:1}))},f0=L.foto(base,[],[],hora);
 for(const x of vis.filter(x=>!x.isBoss).filter((_,i)=>i%4===0)){const X=x.x*48-cam.left,Y=x.y*48-cam.top;if(X<30||X>930||Y<80||Y>500)continue;const f1=L.foto({...base,enemies:base.enemies.map(z=>z.uid===x.uid?{...z,hpFraction:.3}:z)},[],[],hora);const k=L.mudou(f1,f0,L.caixaEm(X,Y,44)).n;S.feridas++;S.feridaPx.push(k);if(k>=60)S.feridaVe++}
}
const med=v=>v.length?+L.mediana(v).toFixed(2):null;
return {visagens:S.n,emBando:S.emBando,riscoDentroDoBando:+(S.riscoDentro/S.areaDentro).toFixed(3),uniaoBeira:med(S.uniLeg),uniaoContraste:med(S.uniCon),chefeVisivel:med(S.chefe),chefeBeira:med(S.chefeB),nchefe:S.chefe.length,avisos:S.avis,avisosSeparados:S.avisSep,avisoVisivel:med(S.avisVis),linha:med(S.linha),sinais:med(S.sinais),meiaVisivel:+(S.inteiras/S.contam).toFixed(2),chaoLivre:med(S.livre),quaseCaindo:S.feridaVe+'/'+S.feridas,feridaPx:med(S.feridaPx)}}'''
G=r'''(C)=>Object.fromEntries(Object.entries(C).map(([n,c])=>{const m=ENXAME.medeBando(c.quadro);return [n,[...m].filter(([,d])=>d).map(([i])=>i)]}))'''
R=r'''(C)=>{const r=[];for(const c of Object.values(C)){const q=c.quadro,a=ENXAME.rostosVistos(q,'nenhum'),b=ENXAME.rostosVistos(q,'fusao');r.push([a.vistos,b.vistos,a.total])}return r.reduce((s,x)=>s.map((v,i)=>v+x[i]),[0,0,0])}'''
MAN=r'''(C)=>{// manchas: grupos do mesmo tipo que se tocam (0.7) entre quem esta no bando; quantos rostos cada uma mostra (regra de 13 px)
 let m=0,tres=0,umrosto=0,dist={};for(const c of Object.values(C)){const q=c.quadro,d=ENXAME.medeBando(q),l=q.enemies.filter(e=>d.get(e.uid)),falta=new Set(l),postos=[];
 for(const v of [...l].sort((a,b)=>b.y-a.y||b.uid-a.uid)){if(postos.some(p=>Math.hypot(p.x-v.x,p.y-v.y)*48<13))continue;postos.push(v)}
 while(falta.size){const [a]=falta;falta.delete(a);const g=[a];for(let i=0;i<g.length;i++)for(const o of [...falta])if(o.enemyId===g[i].enemyId&&Math.hypot(o.x-g[i].x,o.y-g[i].y)<.7){falta.delete(o);g.push(o)}
  if(g.length<2)continue;m++;const r=g.filter(v=>postos.includes(v)).length;if(g.length>=3){tres++;if(r<=1)umrosto++}dist[g.length+'->'+r]=(dist[g.length+'->'+r]??0)+1}}return {manchas:m,comTresOuMais:tres,comUmRostoOuNenhum:umrosto,dist}}'''
V={'fusao':"(c,q,e,o)=>VERSOES.A.desenha(c,{...q,arte:{bando:'fusao'}},e,o)"}
with sync_playwright() as p:
    nav=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=OPCOES_CHROME)
    pg=abre(nav,[sys.argv[1]]);aquece(pg,C,None);g=pg.evaluate(G,C)
    print('rostos vistos solta, fusao, total',pg.evaluate(R,C));print(pg.evaluate(MAN,C))
    for v,f in V.items():
        pg.evaluate('()=>{window.desenharLeitura='+f+'}')
        print(v,json.dumps(pg.evaluate(JS,[C,g,'dia',True])),flush=True)
    nav.close()
