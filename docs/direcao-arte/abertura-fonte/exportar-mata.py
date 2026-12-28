"""Leva ao jogo os desenhos da mata limpa: as bênçãos, a medalha do golpe especial e a cabeça do Corpo-Seco.

Uso: python3 exportar-mata.py (precisa de Playwright e do Google Chrome). Lê a amostra pronta, ../mata.html, e grava
os .svg de src/components/art/places. As cores viram variáveis, como em exportar-lugares.py: tinta é currentColor,
papel é --papel e a sobra de papel em volta é --sobra.
"""
import pathlib
import re

from playwright.sync_api import sync_playwright

ARTE = pathlib.Path(__file__).resolve().parent.parent
SAIDA = ARTE.parent.parent / 'src/components/art/places'
NOTA = '<!-- Encantados: gerado por docs/direcao-arte/abertura-fonte/exportar-mata.py. Não edite à mão. -->'
ICONES = ['mao', 'ventania', 'caminhos', 'camisa', 'cuia', 'vela', 'gorro', 'concha', 'virado']
# O caititu do golpe da Caipora (src/components/expedition/thingShapes.ts), em tinta: a amostra não tinha
CAITITU = ('<path d="M30 84 L14 106 M44 88 L40 110 M76 88 L90 108 M88 82 L108 98" stroke="#1b1612" stroke-width="11"/>'
           '<path d="M8 58 L14 42 L22 34 L22 14 L36 28 L46 8 L56 26 L70 10 L77 30 L92 34 L100 44 L120 60 L116 76 L96 80 '
           'L86 90 L60 95 L30 92 L14 80 Z" fill="#1b1612"/><path d="M74 34 L82 44 L78 70 L68 92 L58 93 L68 66 L64 34 Z '
           'M94 50 L102 52 L100 59 L93 57 Z" fill="#0000aa"/>')
GENTE = ['saci', 'curupira', 'iara', 'caipora', 'boitata']

MONTA = """([icones, gente]) => {
  const E = ENTALHE, saida = {};
  for (const id of icones) saida[`icone-${id}`] = ['0 0 120 120', E.prova(TELAS.ICONES[id], { papel: '#0000aa', jeito: { sobra: null } })];
  for (const id of gente) {
    const m = new DOMParser().parseFromString(SINAIS.medalha(id), 'text/html'), g = m.querySelector('g[clip-path]');
    saida[`corte-${id}`] = ['0 0 100 100', [...g.querySelectorAll('path')].slice(1).map((p) => `<path d="${p.getAttribute('d')}"/>`).join('')];
    if (id === 'saci') { saida['medalha-disco'] = ['0 0 100 100', `<path d="${g.querySelector('path').getAttribute('d')}"/>`]; saida['medalha-dentes'] = ['0 0 100 100', `<path d="${m.querySelector('.dentes').getAttribute('d')}"/>`]; }
  }
  saida['cabeca-corpo-seco'] = ['0 0 62 62', SINAIS.cabeca(62).replace(/^<svg[^>]*>|<\\/svg>$/g, '').replace(/so-cabeca-\\d+/g, 'so-cabeca')];
  return saida;
}"""

CORES = {'#1b1612': 'currentColor', '#0000aa': 'var(--papel)', '#f1ead8': 'var(--color-jornal)'}

with sync_playwright() as p:
    navegador = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pagina = navegador.new_page()
    pagina.on('pageerror', lambda e: print('ERRO', str(e)[:200]))
    pagina.goto((ARTE / 'mata.html').as_uri())
    pagina.wait_for_function('window.MATA2 !== undefined')
    saida = pagina.evaluate(MONTA, [ICONES, GENTE])
    navegador.close()
saida['icone-caititu'] = ['0 0 120 120', CAITITU]

for nome, (quadro, texto) in saida.items():
    texto = re.sub(r' data-(corte|camada)="[^"]*"', '', texto)
    for cor, variavel in CORES.items():
        texto = texto.replace(cor, variavel)
    folha = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{quadro}">{NOTA}\n{texto}</svg>\n'
    (SAIDA / f'{nome}.svg').write_text(folha)
    print(nome, len(folha))
