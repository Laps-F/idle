"""Confere uma versao do mapa: contrato, estados que aparecem e os defeitos que a nota nao pega.

Uso: python3 conferir.py versao.js [outro.js ...]
Limites sugeridos: cada estado muda 500 px ou mais; barulho ate 0.10; pares com 15 ou mais; chefe na pilha 0.6 ou mais.
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True  # nao deixa pasta de cache ao lado do metodo
from medir import OPCOES_CHROME, abre, aquece

AQUI = pathlib.Path(__file__).parent
CONTA = r'''(C) => {
  const L = Leitura, r = {}, n = (a, b) => L.mudou(a, b).n, { quadro: q, efeitos: e } = C['montada-30'], base = L.foto(q, e);
  const px = (mais) => n(base, L.foto({ ...q, ...mais }, e)), bando = (mais) => ({ enemies: q.enemies.map((v) => ({ ...v, ...mais })) });
  r.contrato = { 'nome que nao existe muda': n(base, L.foto(q, e, ['nada'])), 'cada peca escondida muda': Object.fromEntries(L.SO_CHAO.map((p) => [p, n(base, L.foto(q, e, [p]))])) };
  const c = L.camera(q), v = L.vazio(q), chao = L.foto(v, [], L.SO_CHAO); let fora = 0;
  for (const x of q.enemies) {
    const m = L.mudou(L.foto({ ...v, enemies: [x] }, [], L.SO_CHAO), chao); let sx = 0, sy = 0;
    for (let i = 0; i < m.length; i += 1) if (m[i]) { sx += i % 960; sy += (i / 960) | 0; }
    if (m.n < 100 || Math.hypot(sx / m.n - (x.x * 48 - c.left), sy / m.n - (x.y * 48 - c.top)) > 12) fora += 1;
  }
  r.contrato['visagens fora do lugar'] = fora;
  r.estados = { 'golpe levado': px({ isHurt: true }), redemoinho: px({ isInvulnerable: true }), respiro: px({ forest: { ...q.forest, phase: 'breath' } }),
    'Corpo-Seco chegando': px({ threats: { ...q.threats, bossArrivalSeconds: 6, isBossArrivalSoon: true } }), lentas: px(bando({ isSlowed: true })), queimando: px(bando({ isBurning: true })), confusas: px(bando({ isConfused: true })) };
  const lum = (d, i) => L.luzDe(d[i], d[i + 1], d[i + 2]); let t = 0, b = 0;
  for (let y = 48; y < 528; y += 3) for (let x = 4; x < 956; x += 3) { let a = 9, z = 0; for (let w = -2; w <= 2; w += 1) for (let u = -2; u <= 2; u += 1) { const l = lum(chao, 4 * ((y + w) * 960 + x + u)); a = Math.min(a, l); z = Math.max(z, l); } t += 1; if (L.razao(a, z) >= 2) b += 1; }
  r.barulhoDoCenario = +(b / t).toFixed(3);
  const cat = Object.fromEntries(L.catalogo(L.CHAOS.grama).map((p) => [p.nome, L.medePeca(p)]));
  const d = (x, y, j, k = 'corpo') => { const [u, w] = [L.ver(cat[x][k], j), L.ver(cat[y][k], j)]; return Math.round(j === 'cinza' ? Math.abs(u[0] - w[0]) : L.de2000(u, w)); };
  r.paresCorECinza = Object.fromEntries([['vulto', 'assombro'], ['neblina', 'neblina sumindo'], ['golpe saci', 'vulto'], ['caipora', 'assombro']].map(([x, y]) => [`${x} x ${y}`, [d(x, y, 'normal'), d(x, y, 'cinza')]]));
  r.linhaNoComecoContraMeuGolpe = Math.min(...['saci', 'curupira', 'iara', 'caipora', 'boitata'].map((g) => d(`golpe ${g}`, 'linha, comeco do aviso', 'normal', 'principal')));
  r.rodaDoToco = { borda: +cat['roda do toco'].borda.toFixed(2), cor: Math.round(cat['roda do toco'].cor) };
  const brejo = C['robo-38-brejo']; r.chefeNaPilha = +L.bando(brejo.quadro, brejo.efeitos).lista.find((x) => x.chefe).visivel.toFixed(2);
  return r;
}'''


def main():
    cenas = json.loads((AQUI / 'cenas.json').read_text())
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=OPCOES_CHROME)
        pagina = abre(navegador, sys.argv[1:])
        aquece(pagina, cenas, None)
        for nome, valor in pagina.evaluate(CONTA, cenas).items():
            print(nome, json.dumps(valor, ensure_ascii=False))
        navegador.close()


if __name__ == '__main__':
    main()
