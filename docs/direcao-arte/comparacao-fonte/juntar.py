"""Junta a comparação: um .js por versão (para o método de leitura) e a página comparacao.html, num arquivo só.

Uso:
  python3 juntar.py                      junta com a versao-1-hoje.js que já está aqui
  python3 juntar.py --jogo /tmp/copia    refaz antes a versão 1, a partir de uma CÓPIA do jogo com node_modules.
                                         O script altera a cópia. Nunca aponte para o repositório.
"""
import argparse
import json
import pathlib
import subprocess
import sys

AQUI = pathlib.Path(__file__).resolve().parent
ARTE = AQUI.parent
METODO = ARTE / 'partes/metodo-leitura'
VERSOES = {2: 'versao-2-fiel.js', 3: 'versao-3-chapada.js', 4: 'versao-4-leve.js'}
COMUNS = ['fontes.js', 'cores.js', 'motor.js', 'pecas-base.js']
CENAS = {'c30': 'montada-30', 'c38': 'robo-38-brejo'}


def le(nome):
    return (AQUI / nome).read_text(encoding='utf-8')


def versao_1(jogo):
    """O desenhista de verdade do jogo, com o interruptor de peças, mais a folha de figuras dele."""
    copia = pathlib.Path(jogo).resolve()
    if str(copia).startswith('/home/claude/idle'):
        sys.exit('Use uma cópia, e não o repositório.')
    subprocess.run(['python3', str(METODO / 'ocultar.py'), str(copia)], check=True)
    entrada = copia / 'adaptador-comparacao.ts'
    leitura = (METODO / 'adaptador-hoje.ts').read_text(encoding='utf-8')
    entrada.write_text((leitura + le('figuras-hoje.ts')).replace("'./hoje/", f"'{copia}/"), encoding='utf-8')
    subprocess.run([str(copia / 'node_modules/.bin/esbuild'), str(entrada), '--bundle', '--format=iife', '--log-level=warning',
                    f'--outfile={AQUI / "versao-1-hoje.js"}', '--define:import.meta.env.DEV=false',
                    '--define:import.meta.env.BASE_URL="/"'], check=True)


def script(texto):
    return '<script>\n' + texto.replace('</script', '<\\/script') + '\n</script>\n'


def cenas():
    todas = json.loads((METODO / 'cenas.json').read_text(encoding='utf-8'))
    return {k: {'quadro': todas[v]['quadro'], 'efeitos': todas[v]['efeitos']} for k, v in CENAS.items()}


def main():
    leitor = argparse.ArgumentParser()
    leitor.add_argument('--jogo')
    opcoes = leitor.parse_args()
    if opcoes.jogo:
        versao_1(opcoes.jogo)
    prontas = [n for n in VERSOES if (AQUI / f'estilo-{n}.js').exists()]
    for n in prontas:
        aviso = f'/* Arquivo gerado por juntar.py a partir de {", ".join(COMUNS)} e estilo-{n}.js. Não edite à mão. */\n'
        (AQUI / VERSOES[n]).write_text(aviso + '\n'.join(le(f) for f in COMUNS) + le(f'estilo-{n}.js'), encoding='utf-8')
    aviso = f'/* Arquivo gerado por juntar.py a partir de {", ".join(COMUNS)}, estilo-3.js, estilo-4.js e combinada.js. Não edite à mão. */\n'
    (AQUI / 'versao-34-combinada.js').write_text(aviso + '\n'.join(le(f) for f in [*COMUNS, 'estilo-3.js', 'estilo-4.js', 'combinada.js']), encoding='utf-8')
    if not (AQUI / 'pagina.html').exists():
        return print('versões prontas:', prontas, '(sem página ainda)')
    pagina = le('pagina.html').replace('/*ESTILO*/', le('pagina.css'))
    blocos = [script(le('versao-1-hoje.js') + '\nwindow.VERSOES = { 1: { desenha: window.desenharLeitura } };')]
    blocos.append(script(le('versao-1b-consertado.js') + "\nwindow.VERSOES['1b'] = { desenha: window.desenharLeitura };"))  # da interface-jogo
    blocos += [script(le(f)) for f in COMUNS] + [script(le(f'estilo-{n}.js')) for n in prontas] + [script(le('combinada.js'))]
    blocos.append(script('window.CENAS = ' + json.dumps(cenas(), ensure_ascii=False, separators=(',', ':')) + ';'))
    blocos.append(script(le('pagina.js')))
    (ARTE / 'comparacao.html').write_text(pagina.replace('<!--CODIGO-->', ''.join(blocos)), encoding='utf-8')
    print('pronto:', ARTE / 'comparacao.html', round((ARTE / 'comparacao.html').stat().st_size / 1024), 'KB')


main()
