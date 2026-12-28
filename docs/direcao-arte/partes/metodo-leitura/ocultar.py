"""Poe o interruptor "ocultar" numa COPIA do desenhista do mapa (mapRenderer.ts), para o metodo de leitura.

Uso: python3 ocultar.py <pasta-da-copia-do-jogo>
Cada peca passa a respeitar globalThis.OCULTAR (um Set de nomes). Com ele vazio, o desenho sai igual ao original.
"""
import pathlib
import sys

TROCAS = [
    ("    drawDangerLanes(context, frame, camera);", "    if (mostra('faixa')) drawDangerLanes(context, frame, camera);"),
    ("      drawReappearLines(context, frame, camera);", "      if (mostra('marca')) drawReappearLines(context, frame, camera);"),
    ("    drawChargeLines(context, frame, camera);", "    if (mostra('linha')) drawChargeLines(context, frame, camera);"),
    ("    drawReappearMarks(context, frame, camera);", "    if (mostra('marca')) drawReappearMarks(context, frame, camera);"),
    ("    drawEnemySigns(context, frame, camera);", "    if (mostra('sinais')) drawEnemySigns(context, frame, camera);"),
    ("    drawPlayer(context, frame, camera, poses);", "    if (mostra('personagem')) drawPlayer(context, frame, camera, poses);"),
    ("    if (forest.mule !== null) {", "    if (forest.mule !== null && mostra('mula')) {"),
    ("    drawHud(context, frame);", "    if (mostra('painel')) drawHud(context, frame);"),
]
BARRA = """    drawBar(
      context,
      x - (size * BAR_WIDTH) / 2,"""


def main(pasta):
    alvo = pathlib.Path(pasta) / 'src/components/expedition/mapRenderer.ts'
    texto = alvo.read_text()
    if 'OCULTAR' in texto:
        return print('ja estava pronto')
    for antes, depois in TROCAS:
        if antes not in texto:
            sys.exit(f'nao achei: {antes.strip()}. Ponha o "if (mostra(...))" a mao nesta versao.')
        texto = texto.replace(antes, depois)
    if BARRA not in texto:
        sys.exit('nao achei a barra de vida das visagens.')
    texto = texto.replace(BARRA, "    if (mostra('barras')) " + BARRA.strip(), 1)
    fim = texto.index('type FigurePoses')
    cabeca = ("const mostra = (peca: string): boolean =>\n"
              "  !((globalThis as { OCULTAR?: Set<string> }).OCULTAR?.has(peca) ?? false);\n\n")
    alvo.write_text(texto[:fim] + cabeca + texto[fim:])
    print('pronto:', alvo)


main(sys.argv[1])
