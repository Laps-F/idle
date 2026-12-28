"""Leva ao jogo as figuras da capa e da escolha: grava os .svg de src/components/art/cover.

Uso: python3 exportar-capa.py (precisa de Playwright e do Google Chrome). Papel vira currentColor: quem
mostra a figura escolhe a cor. As lendas em sombra e quem já voltou são montados no jogo, em CoverArt.tsx.
"""
import re,pathlib
from playwright.sync_api import sync_playwright
A=pathlib.Path(__file__).resolve().parent.parent;O=A.parent.parent/'src/components/art/cover'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page();pg.on('pageerror',lambda e:print('ERRO',str(e)[:200]))
    pg.goto('about:blank')
    for f in ['cores.js','motor.js','pecas-base.js']: pg.add_script_tag(content=(A/'comparacao-fonte'/f).read_text())
    for f in ['entalhe.js','rostos.js','figuras.js','visagens.js']: pg.add_script_tag(content=(A/'propostas-fonte'/f).read_text())
    s=(A/'abertura-fonte/lugares.js').read_text()
    # as sombras e quem voltou entram no jogo; aqui ficam so o fundo, os troncos da frente e o broto
    a=s.index("  for (const id of Object.keys(lugares)) if (!voltaram");e=s.index("\n",a);s=s[:a]+"  s += '<!--CORTE-->';"+s[e:]
    a=s.index("  // O broto do juazeiro: a");s=s[:a]+"  s += '<!--CORTE-->';\n"+s[a:]
    pg.add_script_tag(content=s)
    r=pg.evaluate("()=>{const o={};for(const id of ['saci','curupira','iara','caipora','boitata'])o[id]=LUGARES.encantado(id,'#PAPEL');o.capa=LUGARES.capa([]);return o}");b.close()
def limpa(t): 
    t=re.sub(r' data-(corte|camada)="[^"]*"','',t);t=t.replace('#PAPEL','currentColor');t=re.sub(r'<g>(<path[^>]*/>)</g>',r'\1',t)
    return t
N='<!-- Encantados: gerado de docs/direcao-arte/abertura-fonte e propostas-fonte. Não edite à mão. -->\n'
def grava(n,vb,t):
    t=limpa(t);(O/f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{N}{t}</svg>\n');print(n,len(t))
for id in ['saci','curupira','iara','caipora','boitata']: grava(id,'-12 -12 144 144',r[id])
c=re.sub(r'^<svg[^>]*>|</svg>$','',r['capa']);f,t,br=c.split('<!--CORTE-->')
grava('mata-seca','0 0 1366 768',f);grava('troncos','0 0 1366 768',t);grava('broto','0 0 1366 768',br)
