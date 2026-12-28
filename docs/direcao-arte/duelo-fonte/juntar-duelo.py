"""Junta ../duelo.html num arquivo só, que abre sem internet. Uso: python3 juntar-duelo.py"""
import json
import pathlib

AQUI = pathlib.Path(__file__).resolve().parent
ARTE = AQUI.parent
VELHOS = ['fontes.js', 'cores.js', 'motor.js', 'pecas-base.js', 'estilo-3.js', 'estilo-4.js', 'combinada.js']
PECAS = ['entalhe.js', 'rostos.js', 'figuras.js', 'visagens.js', 'cena.js', 'chao-perigo.js']
NOVOS = ['chao-duelo.js', 'palco.js', 'roteiro.js', 'pagina.js']


def le(p):
    return p.read_text(encoding='utf-8')


def script(t):
    return '<script>\n' + t.replace('</script', '<\\/script') + '\n</script>\n'


base = json.loads(le(ARTE / 'partes/metodo-leitura/cenas.json'))['montada-31-chefe']
blocos = [script(le(ARTE / 'comparacao-fonte' / f)) for f in VELHOS]
blocos.append(script('window.CENAS_TODAS = ' + json.dumps({'montada-31-chefe': {'quadro': base['quadro'], 'efeitos': []}}, separators=(',', ':'))))
blocos += [script(le(ARTE / 'propostas-fonte' / f)) for f in PECAS] + [script(le(AQUI / f)) for f in NOVOS]
pagina = le(AQUI / 'duelo.html').replace('/*ESTILO*/', le(AQUI / 'duelo.css')).replace('<!--CODIGO-->', ''.join(blocos))
(ARTE / 'duelo.html').write_text(pagina, encoding='utf-8')
print('pronto', round(len(pagina) / 1024), 'KB')
