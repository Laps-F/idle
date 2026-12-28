"""Metodo de leitura: mede uma versao do mapa e da nota de 0 a 2 em sete criterios, de dia, de noite, em cinza e com daltonismo.

Uso: python3 medir.py versao.js [outro.js ...] --nome hoje --saida /tmp/leitura-hoje [--sem-noite]
O ultimo .js poe window.desenharLeitura(canvas, quadro, efeitos, { ocultar, hora }) na pagina (ver adaptador-hoje.ts).
Precisa de: Chrome em /usr/bin/google-chrome e o Playwright do Python. Mesma entrada, mesma saida.
"""
import argparse
import base64
import json
import pathlib

from playwright.sync_api import sync_playwright

AQUI = pathlib.Path(__file__).parent
DALTONISMO = ['deuteranopia', 'protanopia', 'tritanopia']
CONDICOES = [('dia', 'dia', ['normal']), ('noite', 'noite', ['normal']), ('cinza', 'dia', ['cinza']), ('daltonismo', 'dia', DALTONISMO)]
OPCOES_CHROME = ['--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']


def abre(navegador, arquivos):
    pagina = navegador.new_page()
    pagina.on('pageerror', lambda erro: print('ERRO NA PAGINA:', erro))
    vazia = {'status': 200, 'content_type': 'text/html', 'body': '<meta charset=utf-8><body></body>'}
    pagina.route('**/*', lambda r: r.fulfill(**vazia) if r.request.url == 'http://leitura.local/' else r.abort())
    pagina.goto('http://leitura.local/')
    for arquivo in arquivos:
        pagina.add_script_tag(path=arquivo)
    pagina.add_script_tag(path=str(AQUI / 'leitura.js'))
    return pagina


def aquece(pagina, cenas, bioma):
    """Desenha uma vez e espera as letras: sem isto, a primeira foto sai com a letra reserva."""
    cena = next(iter(cenas.values()))
    pagina.evaluate("""async ([q, e, bioma]) => { if (bioma) window.BIOMA_LEITURA = bioma;
        Leitura.foto(q, e); await document.fonts.ready; await new Promise((ok) => setTimeout(ok, 200)); Leitura.foto(q, e); }""",
        [cena['quadro'], cena['efeitos'], bioma])


def guarda_fotos(pagina, cenas, pasta, horas):
    for nome, cena in cenas.items():
        for hora in horas:
            dado = pagina.evaluate("""([q, e, hora]) => { const c = document.createElement('canvas');
                desenharLeitura(c, q, e, { hora, bioma: window.BIOMA_LEITURA }); return c.toDataURL('image/png'); }""", [cena['quadro'], cena['efeitos'], hora])
            (pasta / f'{nome}-{hora}.png').write_bytes(base64.b64decode(dado.split(',')[1]))


def mede(pagina, cenas, sem_noite):
    par = lambda chave: [[c['quadro'], c['efeitos']] for c in cenas.values() if c[chave]]
    resultado, catalogos = {}, {}
    for nome, hora, jeitos in CONDICOES:
        if hora == 'noite' and sem_noite:
            continue
        if hora not in catalogos:
            catalogos[hora] = pagina.evaluate('(hora) => Leitura.medeCatalogo(hora)', hora)
        medidas = pagina.evaluate('([c, a, b, h, j]) => Leitura.criterios(c, a, b, h, j)', [catalogos[hora], par('cheia'), par('perigo'), hora, jeitos])
        resultado[nome] = {'medidas': medidas, 'notas': pagina.evaluate('(m) => Leitura.notas(m)', medidas)}
    return resultado, catalogos


def mostra(nome, resultado):
    condicoes = list(resultado)
    linhas = [f'## {nome}', '', '| Criterio | ' + ' | '.join(condicoes) + ' |', '|---' * (len(condicoes) + 1) + '|']
    for criterio in resultado['dia']['notas']:
        linhas.append(f'| {criterio} | ' + ' | '.join(str(resultado[c]['notas'][criterio]) for c in condicoes) + ' |')
    linhas.append('| **soma, de 14** | ' + ' | '.join(str(sum(resultado[c]['notas'].values())) for c in condicoes) + ' |')
    for c in condicoes:
        linhas += ['', f'{c}: ' + json.dumps(resultado[c]['medidas'], ensure_ascii=False)]
    return '\n'.join(linhas)


def main():
    leitor = argparse.ArgumentParser()
    leitor.add_argument('versao', nargs='+', help='um ou mais .js, na ordem de carregar')
    leitor.add_argument('--nome', default='versao')
    leitor.add_argument('--saida', required=True)
    leitor.add_argument('--sem-noite', action='store_true')
    leitor.add_argument('--alcance', type=int, default=5, help='ate onde procura a linha do contorno, em pixels')
    leitor.add_argument('--bioma', help='papel do bioma, para as versoes que trocam de papel')
    opcoes = leitor.parse_args()
    pasta = pathlib.Path(opcoes.saida)
    pasta.mkdir(parents=True, exist_ok=True)
    cenas = json.loads((AQUI / 'cenas.json').read_text())
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=OPCOES_CHROME)
        pagina = abre(navegador, opcoes.versao)
        pagina.evaluate('(a) => { window.ALCANCE_BORDA = a; window.RAIO_BORDA = a + 1; }', opcoes.alcance)
        aquece(pagina, cenas, opcoes.bioma)
        resultado, catalogos = mede(pagina, cenas, opcoes.sem_noite)
        guarda_fotos(pagina, cenas, pasta, ['dia'] if opcoes.sem_noite else ['dia', 'noite'])
        navegador.close()
    (pasta / 'medidas.json').write_text(json.dumps({'nome': opcoes.nome, 'resultado': resultado, 'catalogo': catalogos}, ensure_ascii=False, indent=1))
    texto = mostra(opcoes.nome, resultado)
    (pasta / 'notas.md').write_text(texto + '\n')
    print(texto)


if __name__ == '__main__':
    main()
