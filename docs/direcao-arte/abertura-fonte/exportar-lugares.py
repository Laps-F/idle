"""Leva ao jogo o desenho da clareira: paisagem, lugares, visagens de capa, ícones e o rosto do Boitatá.

Uso: python3 exportar-lugares.py (precisa de Playwright e do Google Chrome). Grava os .svg de
src/components/art/places. As cores viram variáveis: tinta é currentColor, papel é --papel e a sobra de
papel em volta é --sobra. Na paisagem, --clarao, --risco, --mato e --folha.
"""
import pathlib
import re

from playwright.sync_api import sync_playwright

ARTE = pathlib.Path(__file__).resolve().parent.parent
SAIDA = ARTE.parent.parent / 'src/components/art/places'
NOTA = '<!-- Encantados: gerado por docs/direcao-arte/abertura-fonte/exportar-lugares.py. Não edite à mão. -->'
BASE = ['cores.js', 'motor.js', 'pecas-base.js']
PECAS = ['entalhe.js', 'rostos.js', 'figuras.js', 'visagens.js']
ICONES = ['pataca', 'sol', 'lua', 'arruda', 'passo', 'bolsa', 'olho', 'semente', 'figa', 'cerne', 'rede', 'rastro', 'saco', 'juazeiro',
          'mel', 'cipo', 'brasa', 'cavaco']
VISAGENS = ['visagem-da-neblina', 'vulto-da-capoeira', 'assombro-do-brejo', 'corpo-seco']

MONTA = """([icones, visagens]) => {
  const E = ENTALHE, L = LUGARES, P = '#0000aa', S = '#00aa00', op = { papel: P, sobraCor: S }, saida = {};
  for (const [id, forma] of Object.entries(L.DESENHO)) saida[`lugar-${id}`] = ['-8 -4 216 176', E.prova(forma(), { ...op, jeito: { sobra: { min: 1.6, tras: [-6, 3] }, passo: 9 } })];
  for (const id of icones) saida[`icone-${id}`] = ['0 0 120 120', E.prova(TELAS.ICONES[id], { papel: P, jeito: { sobra: null } })];
  for (const id of visagens) {
    const inteira = VISAGENS.capa(id, op), ferida = VISAGENS.capa(id, { ...op, vida: 5 }), f = id === 'corpo-seco' ? 20 : 8;
    saida[`visagem-${id}`] = [`${-f} ${-f} ${120 + 2 * f} ${120 + 2 * f}`, inteira, ferida];
  }
  saida['rosto-boitata'] = ['40 -12 90 100', VISAGENS.capa('boitata', { ...op, busto: true })];
  saida.paisagem = ['0 0 1366 768', L.paisagem('dia').replace(/^<svg[^>]*>|<\\/svg>$/g, '')];
  return [saida, L.tons('dia'), L.tons('noite')];
}"""


def carrega(pagina):
    pagina.goto('about:blank')
    for pasta, nomes in (('comparacao-fonte', BASE), ('propostas-fonte', PECAS)):
        for nome in nomes:
            pagina.add_script_tag(content=(ARTE / pasta / nome).read_text())
    telas = (ARTE / 'propostas-fonte/telas.js').read_text()
    fim = telas.index("const icone = (id, px")  # só os ícones: o resto pede as amostras do mapa
    pagina.add_script_tag(content=telas[:fim] + 'window.TELAS = { ICONES };})();')
    lugares = (ARTE / 'abertura-fonte/lugares.js').read_text()
    pagina.add_script_tag(content=lugares.replace('window.LUGARES = {', 'window.LUGARES = { DESENHO,'))


def limpa(texto, cores):
    texto = re.sub(r' data-(corte|camada)="[^"]*"', '', texto)
    for cor, nome in cores.items():
        texto = texto.replace(cor, nome)
    return texto


def grava(nome, quadro, texto):
    SAIDA.mkdir(parents=True, exist_ok=True)
    folha = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{quadro}">{NOTA}\n{texto}</svg>\n'
    (SAIDA / f'{nome}.svg').write_text(folha)
    print(nome, len(folha))


with sync_playwright() as p:
    navegador = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pagina = navegador.new_page()
    pagina.on('pageerror', lambda e: print('ERRO', str(e)[:200]))
    carrega(pagina)
    saida, dia, noite = pagina.evaluate(MONTA, [ICONES, VISAGENS])
    navegador.close()

FIGURA = {'#1b1612': 'currentColor', '#0000aa': 'var(--papel)', '#00aa00': 'var(--sobra)'}
for nome, (quadro, texto, *resto) in saida.items():
    if nome == 'paisagem':
        tons = {dia[k]: f'var(--{k})' for k in ('papel', 'clarao', 'risco', 'mato', 'folha')}
        inteiro = re.sub(r'(?<=[ "ML])-?\d+\.\d+', lambda n: str(round(float(n.group()))), texto)
        grava(nome, quadro, limpa(inteiro, tons))  # grande na tela: meio ponto não se vê, e pesa a metade
        continue
    if resto:  # os cinco talhos são os últimos caminhos da versão ferida: cada um entra com a própria classe
        caminhos = re.findall(r'<path[^>]*/>', resto[0])[-5:]
        talhos = ''.join(c.replace('<path', f'<path class="talho-{i + 1}"') for i, c in enumerate(caminhos))
        texto += f'<g class="talhos">{talhos}</g>'
    grava(nome, quadro, limpa(texto, FIGURA))
print('dia', dia)
print('noite', noite)
