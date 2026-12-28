/*
 * ENTALHE: o motor da assinatura do Encantados. Não é código do jogo.
 * Roda no navegador e no Node, sem dependência. Recebe uma lista de camadas e devolve SVG, na prancha de 120 por 120.
 *   1. Contas: sorteio com semente, caminho em pontos, faceta de tamanho desigual
 *   2. Cortes: talho reto, em arco, em onda, em folha partida e em ponta de fogo. Todos entram largos e saem em ponta
 *   3. Prova: a ordem de impressão. Sobra de papel, tinta, cor fora do lugar e cortes
 * As regras têm número em ../assinatura.md. Quem confere é ../partes/medir-assinatura.py.
 */
(() => {
const COR = { tinta: '#1b1612', jornal: '#f1ead8', pardo: '#c9b48c', urucum: '#b3301a', anil: '#2c3e6b' };
const n1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- 1. contas
// Mesma semente, mesmo desenho
function sorteio(semente) {
  let s = 2166136261;
  for (const l of String(semente)) s = Math.imul(s ^ l.charCodeAt(0), 16777619);
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822507); s = Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
}
// Caminho com M L Q C Z, em letras maiúsculas, vira listas de pontos { p, canto }
function pontosDe(d) {
  const voltas = []; let atual = null, x = 0, y = 0;
  for (const [, letra, resto] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = (resto.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (letra === 'Z') { if (atual) atual.fecha = true; continue; }
    const passo = { M: 2, L: 2, Q: 4, C: 6 }[letra];
    for (let i = 0; i + passo <= v.length; i += passo) {
      const q = v.slice(i, i + passo), fx = q[passo - 2], fy = q[passo - 1];
      if (letra === 'M' && i === 0) { atual = { pts: [{ x: fx, y: fy, canto: true }], fecha: false }; voltas.push(atual); }
      else if (passo === 2) atual.pts.push({ x: fx, y: fy, canto: true });
      else for (let k = 1; k <= 14; k += 1) {
        const t = k / 14, u = 1 - t;
        const [px, py] = letra === 'Q'
          ? [u * u * x + 2 * u * t * q[0] + t * t * fx, u * u * y + 2 * u * t * q[1] + t * t * fy]
          : [u ** 3 * x + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t ** 3 * fx, u ** 3 * y + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t ** 3 * fy];
        atual.pts.push({ x: px, y: py, canto: k === 14 });
      }
      x = fx; y = fy;
    }
  }
  return voltas;
}
// Faceta de goiva: pedaços retos de tamanho desigual. O canto desenhado fica no lugar
function faceta(d, { passo = 7, treme = 0.45, semente = d } = {}) {
  const r = sorteio(semente);
  return pontosDe(d).map(({ pts, fecha }) => {
    const lista = fecha ? [...pts, pts[0]] : pts, saida = [pts[0]];
    let falta = passo * (0.5 + 1.1 * r()), antes = pts[0];
    for (let i = 1; i < lista.length; i += 1) {
      const p = lista[i]; let tam = Math.hypot(p.x - antes.x, p.y - antes.y);
      while (tam >= falta) {
        const t = falta / tam; antes = { x: antes.x + (p.x - antes.x) * t, y: antes.y + (p.y - antes.y) * t };
        tam -= falta; falta = passo * (0.5 + 1.1 * r());
        saida.push({ x: antes.x + (r() - 0.5) * 2 * treme, y: antes.y + (r() - 0.5) * 2 * treme });
      }
      falta -= tam; antes = p;
      if (p.canto && i < lista.length - (fecha ? 1 : 0)) {
        const a = lista[i - 1], b = lista[Math.min(i + 1, lista.length - 1)];
        const dobra = Math.abs(Math.atan2((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)));
        if (dobra > 0.35 || i === lista.length - 1) saida.push(p);
      }
    }
    return `M${saida.map((p) => `${n1(p.x)} ${n1(p.y)}`).join(' L')}${fecha ? ' Z' : ''}`;
  }).join(' ');
}

// ---------------------------------------------------------------- 2. cortes
// Risco de largura variável: pontos [x, y, largura]. É assim que se faz pálpebra, nariz e boca
function risco(pts, lisura = 4) {
  const p = []; const em = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i += 1) for (let k = 0; k < lisura; k += 1) {
    const t = k / lisura, [a, b, c, e] = [em(i - 1), em(i), em(i + 1), em(i + 2)];
    p.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3)));
  }
  p.push(pts[pts.length - 1]);
  const cima = [], baixo = [];
  p.forEach(([x, y, w], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = (-(b[1] - a[1]) / m) * Math.max(0.2, w) / 2, v = ((b[0] - a[0]) / m) * Math.max(0.2, w) / 2;
    cima.push([x + u, y + v]); baixo.unshift([x - u, y - v]);
  });
  return `M${[...cima, ...baixo].map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L')} Z`;
}
// Talho: a goiva entra larga e sai em ponta. curva em unidades da prancha
const talho = (x0, y0, x1, y1, w, curva = 0) => {
  const m = Math.hypot(x1 - x0, y1 - y0) || 1, u = (-(y1 - y0) / m) * curva, v = ((x1 - x0) / m) * curva;
  const em = (t, l) => [x0 + (x1 - x0) * t + u * 4 * t * (1 - t), y0 + (y1 - y0) * t + v * 4 * t * (1 - t), l];
  return risco([em(0, w * 0.62), em(0.12, w), em(0.4, w * 0.82), em(0.72, w * 0.45), em(1, 0.3)], 3);
};
// Os quatro cortes de origem. Cada um devolve um caminho. x, y é o meio. t é o tamanho
const ORIGEM = {
  vento: (x, y, t, w, gira = 0) => { const a = (gira * Math.PI) / 180, c = Math.cos(a) * t / 2, s = Math.sin(a) * t / 2; return talho(x - c, y - s, x + c, y + s, w, t * 0.26); },
  agua: (x, y, t, w) => risco([[x - t / 2, y + 1, 0.4], [x - t * 0.25, y - w * 0.8, w * 0.8], [x, y, w], [x + t * 0.27, y + w * 0.7, w * 0.7], [x + t / 2, y - 1, 0.3]], 3),
  // Folha partida: dois cortes lado a lado, um mais curto, com a nervura de tinta no meio. Nunca em V: V é a seta do perigo
  mata: (x, y, t, w, gira = 0) => { const a = ((gira - 90) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), l = w * 0.72, q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const metade = (v, de, ate) => risco([[...q(de, v), 0.3], [...q(de + (ate - de) * 0.4, v * 1.25), w], [...q(de + (ate - de) * 0.75, v * 1.05), w * 0.6], [...q(ate, v * 0.5), 0.3]], 3);
    return `${metade(-l, 0, t)} ${metade(l, t * 0.14, t * 0.8)}`; },
  fogo: (x, y, t, w, lado = 1) => risco([[x, y + t / 2, w * 0.7], [x + lado * w * 0.5, y + t * 0.2, w], [x - lado * w * 0.35, y - t * 0.15, w * 0.6], [x + lado * w * 0.3, y - t / 2, 0.3]], 3),
};

// ---------------------------------------------------------------- 3. prova
/*
 * Camadas: { d, c, nivel }.
 *   nivel 'massa' (padrão): faz silhueta. Tem sobra de papel, tinta e a cor por cima
 *   nivel 'corte': por cima de tudo, na cor dada, sem faceta nova
 * jeito: vira a prova de uma família.
 *   registro [x, y]: quanto a cor sai do lugar. Encantado até 1. Visagem de 2,5 a 4
 *   peso [x, y]: para onde a tinta engrossa. Sempre para trás e para baixo
 *   sobra { min, tras: [x, y] }: papel que ficou da limpeza da madeira. min é o que aparece além do fio, na frente. Largo só atrás
 */
const JEITO = { registro: [0.7, -0.6], peso: [-1.9, 2], fio: 1.1, sobra: { min: 1.4, tras: [-5.5, 2.4] }, passo: 7 };
let serie = 0;
function prova(camadas, { papel = COR.jornal, cores = {}, jeito = {}, sobraCor = COR.jornal, lascas = [], so = null } = {}) {
  const j = { ...JEITO, ...jeito }, tinta = COR.tinta;
  const cor = (c) => cores[c] ?? COR[c] ?? (c === 'papel' ? papel : c);
  const massas = camadas.filter((l) => (l.nivel ?? 'massa') === 'massa');
  const g = (nome, dentro, extra = '') => (dentro ? `<g data-camada="${nome}"${extra}>${dentro}</g>` : '');
  const move = ([x, y]) => (x || y ? ` transform="translate(${x} ${y})"` : '');
  const caminho = (d, c, w = 0) => `<path d="${d}" fill="${c}"${w ? ` stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="2"` : ''}/>`;
  let s = '';
  if (j.sobra) {
    const mold = massas.filter((l) => !l.semSobra).map((l) => faceta(l.d, { passo: j.passo * 1.7, treme: 1.1, semente: `papel${l.d}` }));
    const [tx, ty] = j.sobra.tras;
    s += g('sobra', mold.map((d) => caminho(d, sobraCor, 2 * (j.fio + j.sobra.min))).join('') + `<g${move([tx * 0.55, ty * 0.55])}>${mold.map((d) => caminho(d, sobraCor, 1.6)).join('')}</g><g${move([tx, ty])}>${mold.map((d) => caminho(d, sobraCor)).join('')}</g>` + lascas.map((d) => caminho(d, sobraCor)).join(''));
  }
  let corpo = '';
  for (const l of camadas) {
    if ((l.nivel ?? 'massa') === 'corte') { corpo += `<path d="${l.d}" fill="${cor(l.c)}" data-corte="${l.c === 'papel' ? 'papel' : 'tinta'}"/>`; continue; }
    const d = faceta(l.d, { passo: l.passo ?? j.passo, treme: l.treme ?? 0.45 });
    corpo += caminho(d, tinta, 2 * (l.fio ?? j.fio));
    if (l.c !== 'tinta') corpo += `<g${move(l.peso ?? j.peso)}>${caminho(d, tinta)}</g><g${move(l.registro ?? j.registro)}>${caminho(faceta(l.d, { passo: (l.passo ?? j.passo) * 1.15, treme: 0.5, semente: `cor${l.d}` }), cor(l.c))}</g>`;
  }
  s += g('prova', corpo);
  serie += 1;
  return s;
}
const svg = (dentro, { px = 120, folga = 0, fundo = null, titulo = '' } = {}) => {
  const a = -folga, l = 120 + 2 * folga;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${a} ${a} ${l} ${l}">${titulo ? `<title>${titulo}</title>` : ''}${fundo ? `<rect x="${a}" y="${a}" width="${l}" height="${l}" fill="${fundo}"/>` : ''}${dentro}</svg>`;
};
const oval = (x, y, r, ry = r) => `M${n1(x - r)} ${y} C${n1(x - r)} ${n1(y - ry * 1.33)} ${n1(x + r)} ${n1(y - ry * 1.33)} ${n1(x + r)} ${y} C${n1(x + r)} ${n1(y + ry * 1.33)} ${n1(x - r)} ${n1(y + ry * 1.33)} ${n1(x - r)} ${y} Z`;
globalThis.ENTALHE = { COR, sorteio, pontosDe, faceta, risco, talho, ORIGEM, prova, svg, oval, JEITO };
})();
