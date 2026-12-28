/*
 * CHÃO DO DUELO: os avisos novos do Corpo-Seco. Precisa de chao-perigo.js. A linha da investida já mora lá.
 *   roda   varrida. Anel vazado de talhos de través, todos no mesmo giro. A ponta de fora está na beira verdadeira
 *   raiz   galho que abre do centro para fora. A ponta dos galhos está na beira verdadeira
 * Regra das cinco marcas: aberto mira, fechado já vem. A forma muda aos 50% do aviso, e só então a ponta fica vermelha.
 */
(() => {
const M = window.MOTOR, E = window.ENTALHE, CH = window.CHAO, { T } = M, I = '#1b1612', J = '#f1ead8', G = Math.PI / 180;
const guarda = {}, caminho = (n, faz) => (guarda[n] ??= new Path2D(faz()));
const VARRIDA = 2.2 * T, RAIZ = 0.9 * T, PONTA = CH.PONTA;
const anel = (k, x, y, de, ate) => { k.beginPath(); k.arc(x, y, ate, 0, 7); k.arc(x, y, de, 0, 7, true); k.clip(); };

// Talho de través: sai de dentro, a 45 graus do raio, e a ponta para em R
function lamina(R, a, comp, larg) { const x1 = Math.cos(a) * R, y1 = Math.sin(a) * R, g = a + Math.PI * 0.75; return E.talho(x1 + Math.cos(g) * comp, y1 + Math.sin(g) * comp, x1, y1, larg); }
function roda(A, x, y, p) {
  const { k, pal } = A, t = CH.leves(pal), N = 22, n2 = 11;
  const quente = p >= PONTA; // já vem: as lâminas curtas viram compridas e fecham o anel por dentro. A ponta de fora não sai do lugar
  if (quente) { const f = caminho('rq', () => Array.from({ length: N }, (_, i) => lamina(VARRIDA, (i / N) * 2 * Math.PI, 62 + (i % 3) * 4, 6)).join(' ')); k.save(); k.translate(x, y); k.rotate(-90 * G); k.fillStyle = t.fundo; k.fill(f); anel(k, 0, 0, VARRIDA - 15, VARRIDA + 2); k.fillStyle = t.brasa; k.fill(f); k.restore(); return; }
  const pas = (de, ate) => { const f = caminho(`r${de}-${ate}`, () => { let s = ''; for (let i = de; i < ate; i += 1) { s += ` ${lamina(VARRIDA, (i / N) * 2 * Math.PI, 33 + (i % 3) * 3, 7.4)}`; if (i % 2 === 0) s += ` ${lamina(VARRIDA * 0.63, ((i + 0.7) / N) * 2 * Math.PI, 23, 5.6)}`; } return s; }); k.fill(f); };
  k.save(); k.translate(x, y); k.rotate(-90 * G);
  k.fillStyle = t.raso; pas(0, N); const ate = Math.min(N, Math.round(N * Math.min(1, p / PONTA))); if (ate) { k.fillStyle = t.fundo; pas(0, ate); } // enche no rumo do giro, como ponteiro
  k.restore();
}
function galhos(s, fecha) {
  const r = E.sorteio(`raiz${s}`); let d = '';
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 72 + (r() - 0.5) * 26 + s * 17) * G, em = (u, v) => [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v], v1 = (r() - 0.5) * 9, v2 = (r() - 0.5) * 7;
    d += ` ${E.risco([[...em(2, 0), fecha ? 5.6 : 6.4], [...em(RAIZ * 0.34, v1), fecha ? 4.6 : 5.4], [...em(RAIZ * 0.68, v2), fecha ? 3.4 : 3.6], [...em(RAIZ, 0), 0.8]])}`;
    if (fecha) { const v = -(0.95 + r() * 0.35), q = em(RAIZ * 0.4, v1), w = [Math.cos(a - v) * RAIZ * 0.92, Math.sin(a - v) * RAIZ * 0.92], m = [Math.cos(a - v * 0.55) * RAIZ * 0.82, Math.sin(a - v * 0.55) * RAIZ * 0.82]; d += ` ${E.risco([[...q, 4.4], [...m, 3.6], [...w, 0.6]])}`; } // dobra e busca o galho vizinho: a cerca fecha
    for (const [u, lado, c] of [[0.36, 1, 15], [0.56, -1, 13]]) { const [x0, y0] = em(RAIZ * u, u < 0.5 ? v1 : v2), b = a + lado * 45 * G; d += ` ${E.talho(x0, y0, x0 + Math.cos(b) * c, y0 + Math.sin(b) * c, 4.2)}`; }
  }
  return d;
}
function raiz(A, x, y, p, s) {
  const { k, pal } = A, t = CH.leves(pal), quente = p >= PONTA, f = caminho(`g${s}${quente}`, () => galhos(s, quente)); // já vem: os galhos se trançam
  k.save(); k.translate(x, y); k.fillStyle = t.raso; k.fill(f);
  k.save(); k.beginPath(); k.arc(0, 0, Math.max(1, RAIZ * Math.min(1, p / PONTA)), 0, 7); k.clip(); k.fillStyle = t.fundo; k.fill(f); k.restore(); // cresce do centro para fora
  if (quente) { anel(k, 0, 0, RAIZ - 13, RAIZ + 2); k.fillStyle = t.brasa; k.fill(f); }
  k.restore();
}

// ---------------------------------------------------------------- os golpes, quando saem
// A foice: três quadros secos de um talho comprido, em tinta com beira de papel
function foice({ k }, x, y, u) {
  const q = Math.min(2, Math.floor(u * 3)), a0 = (-150 + q * 125) * G, em = (f, w) => { const a = a0 + f * 150 * G, r = VARRIDA * (0.86 - 0.1 * Math.cos(f * Math.PI)); return [x + Math.cos(a) * r, y + Math.sin(a) * r, w]; };
  for (const [cor, m] of [[J, 7], [I, 0]]) { k.fillStyle = cor; k.fill(new Path2D(E.risco([em(-0.02 * !!m, 1 + m), em(0.3, 12 + m), em(0.7, 19 + m), em(1 + 0.02 * !!m, 1 + m)], 8))); }
}
// Raiz que sobe: cinco garras de casca. Ficam 0,3 s
function garras({ k }, x, y, u, s) {
  const alto = u < 0.25 ? 0.55 : u < 0.8 ? 1 : 0.5; k.save(); k.translate(x, y);
  for (const [cor, m] of [[J, 5], [I, 0]]) { k.fillStyle = cor; for (const [dx, dy, h, c] of [[-26, 4, 30, -8], [-12, 12, 44, 5], [4, -4, 52, -6], [17, 11, 40, 7], [29, 2, 27, 9]]) k.fill(new Path2D(E.risco([[dx, dy + m * 0.4, 9 + m], [dx + c * 0.3 + (s % 2) * 2, dy - h * alto * 0.55, 6 + m], [dx + c, dy - h * alto - m * 0.7, 0.8 + m * 0.4]]))); }
  k.restore();
}
// Terra rachada: talhos secos em volta de onde ele sobe e desce. Neutra, no tom do papel. Não é aviso
function rachada({ k, pal }, x, y, u) {
  const f = caminho('racha', () => { const r = E.sorteio('racha'); let d = ''; for (let i = 0; i < 9; i += 1) { const a = i * 40 * G + (r() - 0.5) * 0.3, g = 62 + r() * 46, v = (r() - 0.5) * 22; d += ` ${E.risco([[Math.cos(a) * 20, Math.sin(a) * 9, 7], [Math.cos(a) * g * 0.6 - Math.sin(a) * v, Math.sin(a) * g * 0.3 + Math.cos(a) * v * 0.4, 4], [Math.cos(a) * g, Math.sin(a) * g * 0.48, 0.6]])}`; } return d; });
  k.save(); k.translate(x, y); k.scale(0.35 + 0.65 * u, 0.35 + 0.65 * u); k.fillStyle = window.CORES.rala(pal.papel, 1.75); k.fill(f); k.restore();
}
window.DUELO_CHAO = { roda, raiz, foice, garras, rachada, VARRIDA, RAIZ };
})();
