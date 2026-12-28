"""Distancia entre as cores que nao podem se confundir. Uso: python3 medir-cores.py
Lab, CIE76, a mesma regua de metodo-leitura/leitura.js: abaixo de 10, a pessoa nao separa. Entre 10 e 25, so lado a lado.
Daltonismo: matrizes de Machado, 2009, severidade total, em luz linear. Cinza: so a claridade.
"""
# As cores do mapa saem da paleta de propostas-fonte/cena.js, de dia, na Mata Atlântica
CORES = {
    'urucum': '#b3301a', 'gorro do Saci': '#a3284e', 'fogo da Mula': '#b3301a',
    'laranja do Curupira': '#e2741c', 'pote da Botija': '#a8713f', 'recorte amarelo': '#f0cf6a',
    'recorte do Cerrado (lilás)': '#cdbbe3', 'papel do Cerrado': '#f0cf6a', 'ouro do lendário': '#e8b93a',
    'olho do Boitatá': '#f3c53c', 'barro do Assombro': '#e2ad68', 'osso do Corpo-Seco': '#ead9ab',
    'trilha': '#c6dcb6', 'verde da cura': '#3f7a3a', 'verde da Caipora': '#4c8a2c',
    'papel da Mata': '#a9d3a0', 'mata': '#54824a', 'anil': '#2c3e6b',
    'água': '#6b9cba', 'cauda da Iara': '#1d8a8c', 'pele da Caipora': '#a3622f',
    'branco da Neblina': '#e4ecf0', 'roxo do Vulto': '#7a5cb4', 'tinta': '#1b1612',
    'jornal': '#f1ead8',
}
PARES = [
    ('urucum', 'gorro do Saci'),
    ('urucum', 'laranja do Curupira'),
    ('urucum', 'pote da Botija'),
    ('urucum', 'mata'),
    ('urucum', 'pele da Caipora'),
    ('recorte amarelo', 'ouro do lendário'),
    ('recorte amarelo', 'olho do Boitatá'),
    ('ouro do lendário', 'olho do Boitatá'),
    ('recorte amarelo', 'osso do Corpo-Seco'),
    ('recorte amarelo', 'barro do Assombro'),
    ('recorte do Cerrado (lilás)', 'papel do Cerrado'),
    ('recorte do Cerrado (lilás)', 'branco da Neblina'),
    ('recorte do Cerrado (lilás)', 'roxo do Vulto'),
    ('recorte do Cerrado (lilás)', 'osso do Corpo-Seco'),
    ('verde da cura', 'mata'),
    ('verde da cura', 'verde da Caipora'),
    ('anil', 'água'),
    ('anil', 'tinta'),
]
MATRIZ = {'deuteranopia': ((.367322, .860646, -.227968), (.280085, .672501, .047413), (-.011820, .042940, .968881)),
          'protanopia': ((.152286, 1.052583, -.204868), (.114503, .786281, .099216), (-.003882, -.048116, 1.051998))}


def linear(cor):
    v = [int(cor[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v]


def lab(rgb):
    r, g, b = [min(1, max(0, c)) for c in rgb]
    xyz = (.4124 * r + .3576 * g + .1805 * b) / .95047, .2126 * r + .7152 * g + .0722 * b, (.0193 * r + .1192 * g + .9505 * b) / 1.08883
    x, y, z = [t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116 for t in xyz]
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def distancia(a, b, jeito=None):
    u, v = linear(a), linear(b)
    if jeito == 'cinza':
        u, v = [[.2126 * c[0] + .7152 * c[1] + .0722 * c[2]] * 3 for c in (u, v)]
    elif jeito:
        u, v = [[sum(m * k for m, k in zip(linha, c)) for linha in MATRIZ[jeito]] for c in (u, v)]
    return sum((p - q) ** 2 for p, q in zip(lab(u), lab(v))) ** .5


if __name__ == '__main__':
    print('| Par | Normal | Deuteranopia | Protanopia | Cinza |\n|---|---|---|---|---|')
    for a, b in PARES:
        print(f'| {a[0].upper()}{a[1:]} e {b} | ' + ' | '.join(f'{distancia(CORES[a], CORES[b], j):.0f}' for j in (None, 'deuteranopia', 'protanopia', 'cinza')) + ' |')
