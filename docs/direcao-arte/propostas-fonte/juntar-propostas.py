"""Junta ../propostas.html num arquivo só, que abre sem internet. Uso: python3 juntar-propostas.py"""
import json
import pathlib

AQUI = pathlib.Path(__file__).resolve().parent
ARTE = AQUI.parent
VELHOS = ['fontes.js', 'cores.js', 'motor.js', 'pecas-base.js', 'estilo-3.js', 'estilo-4.js', 'combinada.js']
NOVOS = ['entalhe.js', 'rostos.js', 'figuras.js', 'visagens.js', 'hoje.js', 'contra.js', 'cena.js', 'chao-perigo.js', 'cenas.js', 'telas.js', 'pagina-base.js']
CENAS = ['montada-30', 'montada-31-chefe', 'robo-38-beira', 'robo-38-brejo', 'robo-35-linhas', 'robo-10-leve', 'robo-estouro']


def le(p):
    return p.read_text(encoding='utf-8')


def script(t):
    return '<script>\n' + t.replace('</script', '<\\/script') + '\n</script>\n'


todas = json.loads(le(ARTE / 'partes/metodo-leitura/cenas.json'))
cenas = {k: {'quadro': todas[k]['quadro'], 'efeitos': todas[k]['efeitos']} for k in CENAS}
# O mesmo instante da mesma partida, sem e com o empurrão ligado 5 segundos antes
PARES = ['15', '23', '04']
sem, com = (json.loads(le(ARTE / 'partes' / f)) for f in ('metodo-leitura/cenas-23.json', 'cenas-empurrao.json'))
pares = {k: [sem[k]['quadro'], com[k]['quadro']] for k in PARES}
letras = [x for x in 'fabcde' if (AQUI / f'secao-{x}.html').exists()]
blocos = [script(le(ARTE / 'comparacao-fonte/versao-1-hoje.js') + '\nwindow.VERSOES = { 1: { desenha: window.desenharLeitura } };')]
blocos += [script(le(ARTE / 'comparacao-fonte' / f)) for f in VELHOS]
blocos.append(script('window.CENAS_TODAS = ' + json.dumps(cenas, ensure_ascii=False, separators=(',', ':')) + ';window.CENAS_PARES = ' + json.dumps(pares, ensure_ascii=False, separators=(',', ':')) + ';'))
blocos += [script(le(AQUI / f)) for f in NOVOS if (AQUI / f).exists()]
blocos += [script(le(AQUI / f'secao-{x}.js')) for x in letras]
css = ''.join(le(AQUI / f) for f in ['propostas.css', 'telas.css'] if (AQUI / f).exists())
pagina = le(AQUI / 'propostas.html').replace('/*ESTILO*/', css).replace('<!--SECOES-->', ''.join(le(AQUI / f'secao-{x}.html') for x in letras))
(ARTE / 'propostas.html').write_text(pagina.replace('<!--CODIGO-->', ''.join(blocos)), encoding='utf-8')
print('pronto, seções', letras, round((ARTE / 'propostas.html').stat().st_size / 1024), 'KB')
