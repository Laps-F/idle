"""Medidor da assinatura do Encantados: diz se uma peça passa ou reprova, com o número de cada regra.

Uso: python3 medir-assinatura.py peca.svg [outra.png ...] [--familia vento|agua|mata|fogo|visagem|perigo|marca|icone] [--tabela saida.md]
Aceita SVG, ou PNG com fundo transparente. As medidas saem em unidades da prancha: o lado maior da figura vale 120.
Precisa de numpy, scipy, Pillow e opencv. Para SVG, também do Playwright e do Chrome em /usr/bin/google-chrome.
Mesma entrada, mesma saída. O que ele não vê está em ../assinatura.md, na seção "O que só uma pessoa decide".
  1. Abrir a peça   2. Medir   3. Julgar   4. Mostrar
"""
import argparse
import io
import pathlib
import re
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

# Limites. Cada um está explicado em ../assinatura.md com o mesmo número de regra
LIMITE = {
    'fonte': 0,          # R1 degradê, filtro, transparência e ponta redonda no arquivo
    'chapado': 0.90,     # R2 parte da peça em cor lisa
    'cores': 5,          # R2 cores com 2% ou mais da peça, contando tinta e papel
    'sujeira': 14,       # R3 pontos soltos menores que 1,5 unidade quadrada
    'faceta': 0.80,      # R4 parte do contorno que anda em reta
    'assimetria': 0.12,  # R5 o que sobra ao dobrar a figura ao meio
    'sobra': 0.34,       # R6 variação da largura do papel em volta
    'fio': 0.45,         # R7 variação da largura da tinta em volta da cor
    'ponta': 0.70,       # R8 parte dos cortes que acaba em ponta
    'risco45': 4,        # R9 riscos paralelos em 45 graus que uma peça sem perigo pode ter (menos que isto)
    'direcao': 0.60,     # R10 parte dos cortes de papel no rumo da família
    'fora': 0.02,        # R11 parte da peça em cor que não é da paleta
    'cortes': 3,         # R12 menor número de cortes abertos à vista. Não vale para ícone de 20 px
    'tinta': (0.15, 0.85),  # R13 tinta na peça. Menos é desenho colorido, mais é silhueta preta
    'brilho': 0,         # R14 manchas claras, redondas e vazias, como reflexo de plástico
}
# R11 As cores do jogo. Cor nova entra aqui só depois de entrar em ../assinatura.md
PALETA = ['#1b1612', '#f1ead8', '#c9b48c', '#b3301a', '#2c3e6b', '#e8b93a',  # tinta, jornal, pardo, urucum, anil, ouro do lendário
          '#a9d3a0', '#f0cf6a', '#f2a98e', '#9fcbe2', '#7fbf92', '#cdbbe3',  # papel de cada bioma
          '#7a4c2c', '#b87443', '#a9693d', '#a3622f',                        # pele, uma por pessoa
          '#a3284e', '#e2741c', '#1f5a48', '#1d8a8c', '#4c8a2c', '#3f7a3a', '#f3c53c',  # gorro, fogo, cabelo e água da Iara, folha, cura, chama
          '#e4ecf0', '#7a5cb4', '#e2ad68', '#ead9ab', '#7b5230', '#6d4527', '#a8713f']  # visagens, osso, pelo e barro
ESCALA = 6  # pixels por unidade


# ============================================================ 1. abrir a peça
def abre(caminho):
    """Devolve (imagem RGBA na escala, texto do SVG ou '')."""
    if caminho.suffix.lower() == '.svg':
        from playwright.sync_api import sync_playwright
        texto = caminho.read_text(encoding='utf-8')
        with sync_playwright() as p:
            nav = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            pag = nav.new_page(viewport={'width': 1200, 'height': 1200})
            pag.set_content(f'<style>body{{margin:0}}svg{{width:1100px;height:1100px;overflow:visible;padding:40px}}</style>{texto}')
            bruto = pag.screenshot(omit_background=True)
            nav.close()
        img = Image.open(io.BytesIO(bruto)).convert('RGBA')
    else:
        texto, img = '', Image.open(caminho).convert('RGBA')
    a = np.array(img)[..., 3] > 127
    if a.all():
        sys.exit(f'{caminho.name}: o fundo precisa ser transparente')
    ys, xs = np.where(a)
    img = img.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    f = 120 * ESCALA / max(img.size)
    img = img.resize((round(img.width * f), round(img.height * f)), Image.LANCZOS)
    tela = Image.new('RGBA', (img.width + 40, img.height + 40), (0, 0, 0, 0))
    tela.paste(img, (20, 20))
    return np.array(tela), texto


# ============================================================ 2. medir
def separa(rgba):
    """Máscaras: a figura, a tinta (escuro), e a cor em LAB."""
    fig = rgba[..., 3] > 127
    lab = cv2.cvtColor((rgba[..., :3] / 255).astype(np.float32), cv2.COLOR_RGB2LAB)
    lab[~fig] = (0, 0, 0)
    return fig, fig & (lab[..., 0] < 22), lab


def mede_cores(fig, lab):
    """Junta as cores vizinhas e diz quantas pesam 2% e quanto da peça é liso. A beira suavizada não conta."""
    dentro = ndimage.binary_erosion(fig, iterations=3)
    liso = np.zeros(fig.shape, bool)
    v = np.stack([ndimage.maximum_filter(lab[..., i], 5) - ndimage.minimum_filter(lab[..., i], 5) for i in range(3)])
    salto = np.abs(v).max(0)
    beira = ndimage.binary_dilation(salto > 14, iterations=2)
    miolo = dentro & ~beira
    liso[miolo & (salto < 1.0)] = True
    amostra = lab[miolo][::17]
    centros, conta = [], []
    for c in amostra:
        for i, k in enumerate(centros):
            if np.linalg.norm(c - k) < 9:
                conta[i] += 1
                break
        else:
            centros.append(c)
            conta.append(1)
    total = max(1, sum(conta))
    casa = cv2.cvtColor(np.array([[[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)] for h in PALETA]], np.float32), cv2.COLOR_RGB2LAB)[0]
    # Fora da paleta: a mais de 7 da cor mais parecida. Papel de noite é o de dia com anil, e também vale
    noite = [cv2.cvtColor(np.array([[[(int(a[i:i + 2], 16) * 0.62 + int('#2c3e6b'[i:i + 2], 16) * 0.38) / 255 for i in (1, 3, 5)]]], np.float32), cv2.COLOR_RGB2LAB)[0, 0] for a in PALETA[6:12]]
    casa = np.vstack([casa, noite])
    fora = sum(n for c, n in zip(centros, conta) if np.linalg.norm(casa - c, axis=1).min() > 7) / total
    return sum(n / total >= 0.02 for n in conta), liso.sum() / max(1, miolo.sum()), fora


def mede_sujeira(fig, lab):
    """Pontos soltos, claros ou escuros, menores que 1,5 unidade quadrada."""
    contas = []
    for corte in (42, 74):  # dois cortes de claridade: assim, cor de claridade média não vira falso ruído
        claro, n = lab[..., 0] > corte, 0
        for m in (fig & claro, fig & ~claro):
            rot, q = ndimage.label(m)
            if q:
                areas = ndimage.sum(m, rot, range(1, q + 1)) / ESCALA**2
                n += int(((areas < 1.5) & (areas > 0.12)).sum())
        contas.append(n)
    n = min(contas)
    return n


def mede_brilho(fig, lab):
    """Reflexo de plástico: mancha clara, cheia e arredondada, dentro da figura e sem tinta no meio."""
    claro = ndimage.binary_erosion(fig, iterations=12) & (lab[..., 0] > 88)
    rot, n = ndimage.label(claro)
    quantas = 0
    for i, cx in enumerate(ndimage.find_objects(rot), 1):
        p = rot[cx] == i
        area = p.sum() / ESCALA**2
        if not 12 < area < 400 or ndimage.binary_fill_holes(p).sum() > p.sum() * 1.04:
            continue
        c, _ = cv2.findContours(p.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(c, key=len)
        if len(c) < 20:
            continue
        # Elipse cheia: a mancha enche a elipse que a cerca, e a volta dela é clara, e não tinta
        _, (a, b), _ = cv2.fitEllipse(c)
        roda = ndimage.binary_dilation(np.pad(p, 8), iterations=7) & ~np.pad(p, 8)
        y0, x0 = max(0, cx[0].start - 8), max(0, cx[1].start - 8)
        volta = lab[y0:y0 + roda.shape[0], x0:x0 + roda.shape[1], 0]
        r = roda[:volta.shape[0], :volta.shape[1]]
        quantas += 0.88 < p.sum() / max(1, np.pi * a * b / 4) < 1.12 and (volta[r] > 30).mean() > 0.75
    return quantas


def mede_faceta(nucleo):
    """Parte do contorno que é reta de verdade. Curva lisa e tremor ficam longe da reta."""
    cont, _ = cv2.findContours(nucleo.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    bom = tudo = 0
    for c in cont:
        if len(c) < 60 * ESCALA / 4:
            continue
        pts = ndimage.uniform_filter1d(c[:, 0].astype(float), 5, axis=0, mode='wrap')
        poli = cv2.approxPolyDP(pts.astype(np.float32)[:, None], 0.38 * ESCALA, True)[:, 0]
        cantos = sorted(int(np.argmin(np.linalg.norm(pts - v, axis=1))) for v in poli)
        # Em cada trecho, a melhor reta dos próprios pontos: o canto alisado não puxa a reta para fora
        for i, j in zip(cantos, cantos[1:] + [cantos[0] + len(pts)]):
            trecho = pts[np.arange(i, j + 1) % len(pts)]
            if len(trecho) < 2.2 * ESCALA:
                continue
            miolo = trecho[len(trecho) // 8: -(len(trecho) // 8) or None]
            c = miolo - miolo.mean(0)
            _, _, eixo = np.linalg.svd(c, full_matrices=False)
            bom += (np.abs((trecho - miolo.mean(0)) @ eixo[1]) < 0.11 * ESCALA).sum()
        tudo += len(pts)
    return bom / max(1, tudo)


def mede_simetria(fig, tinta):
    """Dobra a figura ao meio no melhor eixo. Devolve a parte que não casa."""
    pecas = tinta if tinta.sum() > 0.12 * fig.sum() else fig
    ys, xs = np.where(fig)
    melhor = 1.0
    for eixo in np.linspace(xs.mean() - 40, xs.mean() + 40, 41):
        esp = np.zeros_like(fig)
        esp_t = np.zeros_like(fig)
        novo = np.round(2 * eixo - xs).astype(int)
        ok = (novo >= 0) & (novo < fig.shape[1])
        esp[ys[ok], novo[ok]] = True
        yt, xt = np.where(pecas)
        nt = np.round(2 * eixo - xt).astype(int)
        ot = (nt >= 0) & (nt < fig.shape[1])
        esp_t[yt[ot], nt[ot]] = True
        fora = 1 - (fig & esp).sum() / (fig | esp).sum()
        fora_t = 1 - (pecas & esp_t).sum() / (pecas | esp_t).sum()
        melhor = min(melhor, (fora + fora_t) / 2)
    return melhor


def separa_sobra(fig, lab):
    """O papel que encosta no lado de fora. Devolve (sobra, núcleo). A cor é a que mais aparece na beira."""
    beira = fig & ~ndimage.binary_erosion(fig, iterations=4)
    faixa = beira & ~(fig & ~ndimage.binary_erosion(fig, iterations=1))
    claros = lab[faixa & (lab[..., 0] > 74)]
    if len(claros) < 0.35 * faixa.sum():
        return np.zeros_like(fig), fig
    cor = np.median(claros, axis=0)
    igual = fig & (np.linalg.norm(lab - cor, axis=2) < 7)
    rot, n = ndimage.label(igual)
    toca = set(np.unique(rot[beira])) - {0}
    sobra = np.isin(rot, list(toca))
    nucleo = ndimage.binary_opening(fig & ~sobra, iterations=2)
    return sobra, nucleo


def variacao(valores):
    valores = valores[valores > 0]
    return float(np.std(valores) / np.mean(valores)) if len(valores) > 50 else None


def mede_sobra(fig, nucleo):
    """Largura do papel em volta, ponto a ponto. Igual em toda a volta é contorno de adesivo."""
    dist = ndimage.distance_transform_edt(np.pad(fig, 2))[2:-2, 2:-2]
    cheio = ndimage.binary_fill_holes(nucleo)
    contorno = cheio & ~ndimage.binary_erosion(cheio)
    larg = dist[contorno] / ESCALA
    larg = larg[larg < 14]
    cobre = float((larg > 0.7).mean()) if len(larg) else 0.0
    return cobre, variacao(np.maximum(larg, 0.05)), larg


def mede_fio(nucleo, tinta):
    """Largura da tinta entre a cor e o lado de fora. Só vale quando há cor por dentro."""
    cor = ndimage.binary_opening(nucleo & ~tinta, iterations=3)
    if cor.sum() < 0.15 * nucleo.sum() or tinta.sum() > 0.62 * nucleo.sum():  # corpo em tinta cheia não tem fio em volta da cor
        return None
    cheio = ndimage.binary_fill_holes(nucleo)
    contorno = cheio & ~ndimage.binary_erosion(cheio)
    ate_cor = ndimage.distance_transform_edt(~cor)[contorno] / ESCALA
    return variacao(np.clip(ate_cor[ate_cor < 9], 0.2, None))


def mede_pontas(nucleo, tinta):
    """Cada risco solto, claro na tinta ou escuro na cor. Devolve quantos são e quantos acabam em ponta."""
    riscos = []
    for m in (ndimage.binary_erosion(ndimage.binary_fill_holes(nucleo), iterations=2) & ~tinta, tinta):
        rot, n = ndimage.label(m)
        for i, cx in enumerate(ndimage.find_objects(rot), 1):
            p = rot[cx] == i
            area = p.sum() / ESCALA**2
            if not 4 < area < 260:
                continue
            ys, xs = np.where(p)
            pts = np.stack([xs, ys], 1).astype(float)
            pts -= pts.mean(0)
            _, _, eixo = np.linalg.svd(pts, full_matrices=False)
            u, v = pts @ eixo[0], pts @ eixo[1]
            comp, larg = np.ptp(u) / ESCALA, np.ptp(v) / ESCALA
            if comp < 7 or comp < 2.2 * larg or p.sum() < 0.3 * np.ptp(u) * np.ptp(v):
                if comp < 7 or comp < 2.2 * (area / max(comp, 1)):
                    continue
            faixas = np.digitize(u, np.linspace(u.min(), u.max(), 13)) - 1
            perfil = np.array([(faixas == k).sum() for k in range(12)]) / (np.ptp(u) / 12)
            topo = np.sort(perfil)[-3:].mean()
            riscos.append(min(perfil[0], perfil[11]) <= 0.55 * topo)
    return len(riscos), sum(riscos)


def le_cortes(texto):
    """Do SVG: rumo de cada corte marcado com data-corte. Rumo de 0 (deitado) a 180 graus."""
    saida = []
    for d, tipo in re.findall(r'<path d="([^"]+)"[^>]*data-corte="(\w+)"', texto):
        for pedaco in re.findall(r'M[^M]+', d):
            v = np.array(re.findall(r'-?\d+\.?\d*', pedaco), float)
            pts = v[: len(v) // 2 * 2].reshape(-1, 2)
            if len(pts) < 4:
                continue
            c = pts - pts.mean(0)
            _, s, e = np.linalg.svd(c, full_matrices=False)
            if s[0] < 1.8 * s[1]:
                continue
            saida.append((tipo, float(np.degrees(np.arctan2(-e[0][1], e[0][0])) % 180), float(np.ptp(c @ e[0])), pts.mean(0)))
    return saida


def mede_riscos45(texto, fig, lab):
    """Riscos retos e paralelos em 45 ou 135 graus: no SVG pelo caminho, na imagem pela direção das beiras."""
    claro = np.where(fig, lab[..., 0], lab[..., 0][fig].mean()).astype(np.float32)
    claro = cv2.GaussianBlur(claro, (0, 0), 2)
    gx, gy = cv2.Sobel(claro, cv2.CV_32F, 1, 0), cv2.Sobel(claro, cv2.CV_32F, 0, 1)
    dentro = ndimage.binary_erosion(fig, iterations=8)
    maior = 0
    for alvo in (45, 135):
        # A beira do risco anda no rumo alvo. O gradiente aponta de través
        ang = (np.degrees(np.arctan2(-gy, gx)) + 90) % 180
        bate = dentro & (np.hypot(gx, gy) > 12) & (np.abs((ang - alvo + 90) % 180 - 90) < 7)
        rot, n = ndimage.label(bate, np.ones((3, 3)))
        if not n:
            continue
        comp = 0
        for i, cx in enumerate(ndimage.find_objects(rot), 1):
            h, w = (s.stop - s.start for s in cx)
            comp += np.hypot(h, w) / ESCALA > 11 and 0.6 < h / max(1, w) < 1.7
        maior = max(maior, comp // 2)
    return int(maior)


FAMILIAS = {'agua': (0, 25), 'visagem': (90, 40), 'fogo': (90, 40), 'mata': None, 'vento': None, 'icone': None}


def mede_direcao(cortes, familia):
    """Parte dos cortes de papel no rumo da família. Vento e mata se conhecem pela forma, e não pelo rumo."""
    alvo = FAMILIAS.get(familia)
    papel = [c for c in cortes if c[0] == 'papel']
    if not alvo or len(papel) < 3:
        return None
    return sum(abs((a - alvo[0] + 90) % 180 - 90) <= alvo[1] for _, a, _, _ in papel) / len(papel)


# ============================================================ 3. julgar
def julga(caminho, familia=None):
    rgba, texto = abre(caminho)
    fig, tinta, lab = separa(rgba)
    sobra, nucleo = separa_sobra(fig, lab)
    linhas = []
    parada = familia == 'marca'  # a marca não anda: não tem "atrás", e fecha por igual de todos os lados
    familia = 'perigo' if parada else familia

    def regra(nome, passou, medida, explica):
        linhas.append((nome, passou, medida, explica))

    if texto:
        achou = [n for n, p in (('degradê', r'(?i)gradient|<pattern|<image'), ('filtro', r'<filter|filter\s*[=:]|<mask|mask\s*[=:]'), ('transparência', r'opacity\s*[=:]\s*"?\s*(0?\.\d|0[;"\s]|\d\d?%)|rgba\(|hsla\(|#[0-9a-fA-F]{8}\b|mix-blend'),
                                ('ponta redonda', r'(stroke-linecap|stroke-linejoin)\s*[=:]\s*"?\s*round')) if re.search(p, texto)]
        regra('R1 arquivo limpo', not achou, ', '.join(achou) or 'limpo', 'sem degradê, filtro, transparência ou ponta redonda')
    cores, chapado, fora = mede_cores(fig, lab)
    regra('R2 cor chapada', chapado >= LIMITE['chapado'] and cores <= LIMITE['cores'], f'{chapado:.0%} liso, {cores} cores', '90% liso ou mais, até 5 cores')
    suja = mede_sujeira(fig, lab)
    regra('R3 sem ruído colado', suja <= LIMITE['sujeira'], f'{suja} pontos', f"até {LIMITE['sujeira']} pontos soltos")
    faceta = mede_faceta(nucleo)
    regra('R4 contorno em faceta', faceta >= LIMITE['faceta'], f'{faceta:.0%}', '80% do contorno em reta, ou mais')
    sim = mede_simetria(fig, tinta)
    regra('R5 torta de propósito', sim >= LIMITE['assimetria'], f'{sim:.0%}', '12% fora do espelho, ou mais')
    cobre, var, _ = mede_sobra(fig, nucleo)
    if cobre > 0.6 and var is not None:
        regra('R6 sobra desigual', var >= LIMITE['sobra'], f'{var:.2f}', 'variação de 0,34 ou mais')
    else:
        regra('R6 sobra desigual', True, 'não tem contorno claro', '')
    fio = mede_fio(nucleo, tinta)
    if fio is not None and not parada:
        regra('R7 tinta pesa de um lado', fio >= LIMITE['fio'], f'{fio:.2f}', 'variação de 0,45 ou mais')
    n, pontas = mede_pontas(nucleo, tinta)
    if n >= 3 and familia != 'perigo':  # no perigo a beira da peça corta a ponta do risco. Quem mede é a R9
        regra('R8 corte sai em ponta', pontas / n >= LIMITE['ponta'], f'{pontas} de {n}', '70% ou mais')
    if familia not in ('icone', 'perigo'):  # a 20 px o ícone é recorte de fora, e o perigo é medido pelo risco (R9)
        regra('R12 tem corte', n >= LIMITE['cortes'], f'{n} cortes', '3 ou mais: figura lisa não é entalhe')
    r45 = mede_riscos45(texto, fig, lab)
    if familia == 'perigo':
        regra('R9 risco do perigo', r45 >= LIMITE['risco45'], f'{r45} riscos a 45 graus', '4 ou mais')
    else:
        regra('R9 risco do perigo', r45 < LIMITE['risco45'], f'{r45} riscos a 45 graus', 'menos de 4: esse risco é só do perigo')
    rumo = mede_direcao(le_cortes(texto), familia) if texto else None
    if rumo is not None:
        regra('R10 rumo da família', rumo >= LIMITE['direcao'], f'{rumo:.0%} em {familia}', '60% ou mais')
    escuro = tinta.sum() / fig.sum()
    regra('R11 cor da casa', fora <= LIMITE['fora'], f'{fora:.0%} fora da paleta', 'até 2%: neon e tom de sombra não são cor do jogo')
    a, b = LIMITE['tinta']
    regra('R13 tinta na medida', familia == 'icone' or a <= escuro <= b, f'{escuro:.0%} de tinta', 'de 15% a 85%')
    brilho = mede_brilho(fig, lab)
    regra('R14 sem brilho', familia == 'perigo' or brilho <= LIMITE['brilho'], f'{brilho} manchas', 'nenhuma mancha clara, redonda e vazia')
    return linhas, f'tinta {escuro:.0%} da figura, papel em volta em {cobre:.0%} do contorno'


# ============================================================ 4. mostrar
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('pecas', nargs='+', type=pathlib.Path)
    p.add_argument('--familia', choices=[*FAMILIAS, 'perigo', 'marca'])
    p.add_argument('--tabela', type=pathlib.Path, help='salva uma tabela em Markdown')
    p.add_argument('--curto', action='store_true', help='uma linha por peça')
    a = p.parse_args()
    tabela, falhou = ['| Peça | Resultado | Reprova em |', '|---|---|---|'], 0
    for peca in a.pecas:
        linhas, resumo = julga(peca, a.familia)
        ruins = [f'{n.split(" ", 1)[0]} {n.split(" ", 1)[1]} ({m})' for n, ok, m, _ in linhas if not ok]
        falhou += bool(ruins)
        veredito = 'reprova' if ruins else 'passa'
        print(f'{peca.stem}: {veredito.upper()}' + (f' em {len(ruins)}' if ruins else ''), f'| {resumo}' if not a.curto else '')
        for n, ok, m, explica in linhas:
            if not a.curto or not ok:
                print(f'   {"ok     " if ok else "REPROVA"} {n}: {m}' + (f'  (pede {explica})' if explica and not ok else ''))
        tabela.append(f'| {peca.stem} | {veredito} | {"; ".join(ruins) or "nada"} |')
    if a.tabela:
        a.tabela.write_text('\n'.join(tabela) + '\n', encoding='utf-8')
    sys.exit(1 if falhou else 0)


if __name__ == '__main__':
    main()
