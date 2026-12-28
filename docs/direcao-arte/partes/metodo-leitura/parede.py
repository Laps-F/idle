"""Mede se mato e agua se leem como parede: contraste da beira e cor contra o chao. Uso: python3 parede.py"""
import json,pathlib,re
from playwright.sync_api import sync_playwright
M=str(pathlib.Path(__file__).resolve().parent)+'/'; F=str(pathlib.Path(M).parent.parent/'comparacao-fonte')+'/'
src=open(pathlib.Path(M).parents[3]/'src/data/world.ts').read()
MAPAS={m:re.findall(r"'([T.:~]{32})'",src.split(f"id: '{m}'")[1])[:20] for m in ('beira-da-mata','brejo-escuro')}
C=json.load(open(M+'cenas.json'))
JS=r'''([mapas,q,hora,bioma])=>{const L=Leitura,o={};window.BIOMA_LEITURA=bioma;
 const pts={T:[],'~':[]},cor={T:[0,0,0,0],'~':[0,0,0,0],'.':[0,0,0,0]};
 for(const id of Object.keys(mapas)){const ml=mapas[id];for(const [X,Y] of [[8,6],[23,6],[8,14],[23,14]]){
  const v=L.vazio({...q,mapId:id,playerX:X,playerY:Y,attackRange:0,forest:{phase:'none',turnId:null,turnName:null,secondsLeft:0,mule:null,fog:0,stumps:[],botija:null}}),d=L.foto(v,[],L.SO_CHAO,hora),c=L.camera(v);
  const lum=(x,y)=>{const i=4*(Math.round(y)*960+Math.round(x));return L.luzDe(d[i],d[i+1],d[i+2])};const ti=(x,y)=>ml[y]?.[x]??'T',sol=(t)=>t==='T'||t==='~';
  for(let y=1;y<19;y++)for(let x=1;x<31;x++){const t=ti(x,y),sx=x*48-c.left,sy=y*48-c.top;if(sx<0||sx>912||sy<48||sy>480)continue;
   if(t!==':'){const k=cor[t];for(let v2=10;v2<38;v2+=2)for(let u=10;u<38;u+=2){const i=4*((sy+v2)*960+sx+u);k[0]+=d[i];k[1]+=d[i+1];k[2]+=d[i+2];k[3]++}}
   if(!sol(t))continue;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(sol(ti(x+dx,y+dy)))continue;
    for(let k=8;k<=40;k+=4){const bx=dx?sx+(dx>0?48:0):sx+k,by=dy?sy+(dy>0?48:0):sy+k;const s=[];for(let r=-16;r<=16;r++){const px=bx+dx*r,py=by+dy*r;if(px<1||px>958||py<46||py>574){s.length=0;break}s.push(lum(px,py))}
     if(s.length<33)continue;const med=(a)=>[...a].sort((m,n)=>m-n)[a.length>>1],de=med(s.slice(0,9)),fo=med(s.slice(24)),meio=s.slice(9,24),mi=Math.min(...meio),ma=Math.max(...meio);
     pts[t].push(Math.max(L.razao(de,fo),Math.min(L.razao(de,mi),L.razao(fo,mi)),Math.min(L.razao(de,ma),L.razao(fo,ma))))}}}}}
 const m=(t)=>cor[t].slice(0,3).map(x=>x/cor[t][3]),dist=(a,b,j)=>{const u=L.ver(m(a),j),w=L.ver(m(b),j);return Math.round(j==='cinza'?Math.abs(u[0]-w[0]):L.de2000(u,w))};
 for(const t of ['T','~']){const p=pts[t].sort((a,b)=>a-b);o[t==='T'?'mato':'agua']={borda3:Math.round(100*p.filter(x=>x>=3).length/p.length),borda2:Math.round(100*p.filter(x=>x>=2).length/p.length),contraste:+p[p.length>>1].toFixed(1),cor:dist(t,'.','normal'),cinza:dist(t,'.','cinza'),deut:dist(t,'.','deuteranopia'),n:p.length}}
 window.BIOMA_LEITURA=null;return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run'])
    for v in ['1-hoje','2-fiel','3-chapada','4-leve','34-combinada']:
        pg=b.new_page(); pg.on('pageerror',lambda e:print('ERRO',e)); pg.route('**/*',lambda r:r.fulfill(status=200,content_type='text/html',body='<meta charset=utf-8><body></body>') if r.request.url=='http://leitura.local/' else r.abort()); pg.goto('http://leitura.local/')
        pg.add_script_tag(path=F+f'versao-{v}.js'); pg.add_script_tag(path=M+'leitura.js'); q=C['montada-30']['quadro']
        for h in (['dia'] if v[0]=='1' else ['dia','noite']):
            for bi in (['mata-atlantica'] if v!='34-combinada' else ['mata-atlantica','cerrado','caatinga','amazonia']):
                r=pg.evaluate(JS,[MAPAS,q,h,None if v[0]=='1' else bi]); print(f'{v:13}{h:6}{bi:15}',' | '.join(f"{k}: borda>=3 {x['borda3']}% >=2 {x['borda2']}% contraste {x['contraste']} cor {x['cor']} cinza {x['cinza']} deut {x['deut']}" for k,x in r.items()), r['mato']['n'],r['agua']['n'])
    b.close()
