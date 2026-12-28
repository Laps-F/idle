"""Junta ../mata.html num arquivo só, que abre sem internet. Uso: python3 juntar-mata.py"""
import base64
import json
import pathlib

AQUI = pathlib.Path(__file__).resolve().parent
ARTE = AQUI.parent
VELHOS = ['fontes.js', 'cores.js', 'motor.js', 'pecas-base.js', 'estilo-3.js', 'estilo-4.js', 'combinada.js']
PECAS = ['entalhe.js', 'rostos.js', 'figuras.js', 'visagens.js', 'cena.js', 'chao-perigo.js', 'cenas.js', 'telas.js']
NOVOS = ['desenhos.js', 'cena-limpa.js', 'partida.js', 'sinais.js', 'folhas.js', 'portas.js', 'pagina.js']
CENAS = ['montada-30', 'montada-31-chefe', 'robo-38-beira', 'robo-38-brejo', 'robo-35-linhas', 'robo-10-leve']
HOJE = ARTE / 'capturas/estudos/mata-hoje.jpg'


def le(p):
    return p.read_text(encoding='utf-8')


def script(t):
    return '<script>\n' + t.replace('</script', '<\\/script') + '\n</script>\n'


todas = json.loads(le(ARTE / 'partes/metodo-leitura/cenas.json'))
cenas = {k: {'quadro': todas[k]['quadro'], 'efeitos': []} for k in CENAS}
blocos = [script(le(ARTE / 'comparacao-fonte' / f)) for f in VELHOS]
blocos.append(script('window.CENAS_TODAS = ' + json.dumps(cenas, separators=(',', ':'))))
blocos += [script(le(ARTE / 'propostas-fonte' / f)) for f in PECAS]
blocos.append(script(le(ARTE / 'abertura-fonte/lugares.js')))
blocos += [script(le(ARTE / 'duelo-fonte' / f)) for f in ['chao-duelo.js', 'palco.js', 'roteiro.js']]
blocos += [script(le(AQUI / f)) for f in NOVOS]
foto = 'data:image/jpeg;base64,' + base64.b64encode(HOJE.read_bytes()).decode() if HOJE.exists() else ''
medidas = le(AQUI / 'medidas.html') if (AQUI / 'medidas.html').exists() else ''
pagina = le(AQUI / 'mata.html').replace('/*ESTILO*/', le(AQUI / 'mata.css')).replace('/*HOJE*/', foto).replace('<!--MEDIDAS-->', medidas)
(ARTE / 'mata.html').write_text(pagina.replace('<!--CODIGO-->', ''.join(blocos)), encoding='utf-8')
print('pronto', round((ARTE / 'mata.html').stat().st_size / 1024), 'KB')
