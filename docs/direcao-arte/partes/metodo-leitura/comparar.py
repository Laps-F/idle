"""Junta as notas de varias versoes numa tabela: nota de 0 a 2 e, entre parenteses, a medida que desempata.
Uso: python3 comparar.py pasta-hoje pasta-fiel pasta-chapada pasta-leve"""
import json
import pathlib
import sys

MEDIDA = {
    'achar a personagem': lambda m: f"lugar {m['lugar']:.0f}, borda {m['borda']:.0%}",
    'ver o perigo': lambda m: f"{len(m['perigoSome'])} de 8 somem, {m['perigoVisto']:.0%} vistos",
    'separar visagem de cenario': lambda m: f"{len(m['visagemSome'])} de 7 somem",
    'separar visagens entre si': lambda m: f"{m['separadas']:.0%} separadas",
    'premio contra perigo': lambda m: f"{len(m['pares'])} de 6 pares, vermelho {'sumiu' if m['pureza'] is None else format(m['pureza'], '.0%') + ' perigo'}",
    'ler vida': lambda m: f"contraste {m['contrasteVida']:.1f}, sinal {m['sinalVidaBaixa']} px",
    'ver o golpe proprio': lambda m: f"{len(set(m['golpeSome']) | set(m['golpePerigo']))} de 6",
}


def main():
    versoes = [json.loads((pathlib.Path(p) / 'medidas.json').read_text()) for p in sys.argv[1:]]
    for condicao in ('dia', 'noite', 'cinza', 'daltonismo'):
        tem = [(v['nome'], v['resultado'][condicao]) for v in versoes if condicao in v['resultado']]
        if not tem:
            continue
        print(f'\n**{condicao}**\n\n| Criterio | ' + ' | '.join(n for n, _ in tem) + ' |\n' + '|---' * (len(tem) + 1) + '|')
        for criterio, medida in MEDIDA.items():
            print(f'| {criterio} | ' + ' | '.join(f"{r['notas'][criterio]} ({medida(r['medidas'])})" for _, r in tem) + ' |')
        print('| soma, de 14 | ' + ' | '.join(str(sum(r['notas'].values())) for _, r in tem) + ' |')


main()
