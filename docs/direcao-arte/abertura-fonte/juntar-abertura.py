"""Junta ../abertura.html num arquivo só, que abre sem internet. Uso: python3 juntar-abertura.py"""
import base64
import io
import json
import pathlib

from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
ARTE = AQUI.parent
VELHOS = ['fontes.js', 'cores.js', 'motor.js', 'pecas-base.js', 'estilo-3.js', 'estilo-4.js', 'combinada.js']
PECAS = ['entalhe.js', 'rostos.js', 'figuras.js', 'visagens.js', 'cena.js', 'chao-perigo.js', 'enxame.js', 'cenas.js', 'telas.js']
NOVOS = ['textos.js', 'lugares.js', 'mata.js', 'abertura.js']
CENAS = ['montada-30', 'montada-31-chefe', 'robo-38-beira', 'robo-38-brejo', 'robo-35-linhas', 'robo-10-leve']
HOJE = {'escolha': '01-inicio-escolha.jpg', 'novo': '02-clareira-jogo-novo.jpg', 'cheia': '03-clareira-dia-cheia.jpg'}


def script(t):
    return '<script>\n' + t.replace('</script', '<\\/script') + '\n</script>\n'


def le(p):
    return p.read_text(encoding='utf-8')


def imagem(nome):
    b = io.BytesIO()
    Image.open(ARTE / 'capturas' / nome).convert('RGB').save(b, 'JPEG', quality=68)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


todas = json.loads(le(ARTE / 'partes/metodo-leitura/cenas.json'))
cenas = {k: {'quadro': todas[k]['quadro'], 'efeitos': todas[k]['efeitos']} for k in CENAS}
blocos = [script(le(ARTE / 'comparacao-fonte' / f)) for f in VELHOS]
blocos.append(script('window.CENAS_TODAS = ' + json.dumps(cenas, separators=(',', ':')) + ';window.HOJE_IMG = ' + json.dumps({k: imagem(v) for k, v in HOJE.items()}) + ';'))
blocos += [script(le(ARTE / 'propostas-fonte' / f)) for f in PECAS] + [script(le(AQUI / f)) for f in NOVOS]
pagina = le(AQUI / 'abertura.html').replace('/*ESTILO*/', le(AQUI / 'abertura.css')).replace('<!--CODIGO-->', ''.join(blocos))
(ARTE / 'abertura.html').write_text(pagina, encoding='utf-8')
print('pronto', round(len(pagina) / 1024), 'KB')
