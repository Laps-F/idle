/*
 * CENA LIMPA: o mapa sem painel desenhado dentro dele. Precisa de cena.js, chao-duelo.js e palco.js.
 *   1. Dois estilos: 'L' é a mata, 'DL' é o Duelo. Os dois tiram o nome de quem está em campo
 *   2. Beira: o mato de papel que cobre a sobra da janela, por cima da borda do mapa
 */
(() => {
const M = window.MOTOR, C = window.CORES, E = window.ENTALHE, V = window.VERSOES, { W, H } = M, base = window.CENA.estilo, duelo = V.D.estilo;

// ---------------------------------------------------------------- 1. estilos
// Quem está em campo se conhece pelo recorte amarelo. O nome dela mora na pausa
// Nome de pegada só a 3 ladrilhos, e "Clareira" só no começo ou a 4 (../01d-mata.md, seção 1). A barrinha do golpe comum sai
const PORTEIRA = [{ d: 'M22 34 L98 30 L98 42 L22 46 Z M22 62 L98 58 L98 70 L22 74 Z M22 90 L98 86 L98 98 L22 102 Z', c: '#a57a4c' }, { d: 'M10 20 L24 14 L26 118 L10 118 Z M96 14 L110 20 L110 118 L94 118 Z', c: '#7b5230' }];
const calado = (A, faz) => { const r = M.rotulo; M.rotulo = () => {}; faz(); M.rotulo = r; }, longe = (A, x, y) => Math.hypot(x - A.eu.x, y - A.eu.y) / M.T;
// Golpe levado: só a figura clareia, e o recorte amarelo fica inteiro. Nada de serrado nem de vermelho em volta dela, que é a forma do perigo (07-04)
const claro = document.createElement('canvas'), LADO = 150;
function clareia(desenha, A, x, y) {
  const z = window.NITIDEZ ?? 1, l = Math.round(LADO * z), c = claro.getContext('2d'); let ultima = null; if (claro.width !== l) claro.width = claro.height = l;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, l, l); c.setTransform(z, 0, 0, z, 0, 0);
  // A figura é a última peça que o estilo carimba. O recorte vem antes, e não entra aqui
  c.drawImage = (...r) => { ultima = [c.getTransform(), r]; }; desenha({ ...A, k: c }, LADO / 2, LADO / 2); delete c.drawImage; if (!ultima) return;
  c.clearRect(0, 0, LADO, LADO); c.setTransform(ultima[0]); c.drawImage(...ultima[1]); c.setTransform(z, 0, 0, z, 0, 0);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(241,234,216,.62)'; c.fillRect(0, 0, LADO, LADO); A.k.drawImage(claro, x - LADO / 2, y - LADO / 2, LADO, LADO);
}
const comPiscada = (est) => ({ golpeLevado() {}, personagem(A, id, x, y, tam) { const d = (B, u, v) => est.personagem.call(this, B, id, u, v, tam); d(A, x, y); if (A.q.isHurt) clareia(d, A, x, y); } });
const limpo = { nome() {}, barraDoGolpe() {},
  pegada(A, x, y, p) { if (longe(A, x, y) <= 3) base.pegada.call(this, A, x, y, p); else calado(A, () => base.pegada.call(this, A, x, y, p)); },
  passagem(A, x, y) { if (A.q.secondsLeft > 295 || longe(A, x, y) <= 4) base.passagem.call(this, A, x, y); else if (x > -60) M.figura(A.k, 'porteira', PORTEIRA, x, y, 46, { tinta: 5, beira: 4 }); } };
M.registra('L', { ...base, ...limpo, ...comPiscada(base) });
M.registra('DL', { ...duelo, ...limpo, ...comPiscada(duelo), nome(A, t, x, y) { if (t === 'Corpo-Seco') duelo.nome.call(this, A, t, x, y); } });
const paleta = (hora) => (hora.startsWith('duelo') ? duelo : base).paleta('mata-atlantica', hora);

// ---------------------------------------------------------------- 2. beira
// Uma fileira de folhas em pé. x é onde ela acaba, e a ponta passa um pouco disso. vira: -1 para o lado direito
function fileira(k, x, alto, cor, corte, passo, semente, primeira) {
  const r = E.sorteio(semente), p = [[x - 900, -40]]; let y = -40;
  while (y < alto + 40) { const h = passo * (0.75 + r() * 0.5), t = passo * (0.55 + r() * 0.5); p.push(...(primeira ? [[x + r() * 2, y], [x + 5 + r() * 5, y + h * 0.42], [x + r() * 2, y + h * 0.66]] : [[x - t * 0.75, y], [x + t * 0.42, y + h * 0.42], [x - t * 0.35, y + h * 0.62]])); y += h; }
  p.push([x - 900, alto + 40]); k.fillStyle = cor; k.beginPath(); p.forEach(([a, b], i) => (i ? k.lineTo(a, b) : k.moveTo(a, b))); k.fill();
  k.fillStyle = corte; y = -20; while (y < alto + 20) { const h = passo * (0.7 + r() * 0.5); k.fill(new Path2D(E.talho(x - passo * 0.1, y + h * 0.4, x - passo * (0.9 + r() * 0.3), y + h * (0.05 + r() * 0.7), passo * 0.13))); y += h * 0.8; }
}
/*
 * Pinta a sobra dos lados (ou de cima e de baixo) num canvas do tamanho da janela.
 * larg, alt: a janela em pixels do mundo. O mapa fica no meio, com 960 x 576. A folha entra até 10 px nele, e mais nada.
 */
function beira(canvas, larg, alt, z, hora) {
  canvas.width = Math.round(larg * z); canvas.height = Math.round(alt * z); const k = canvas.getContext('2d'), pal = paleta(hora);
  const lado = (larg - W) / 2, topo = (alt - H) / 2, tons = [pal.mata, C.mistura(pal.mata, C.tinta, 0.78), C.mistura(pal.mata, C.tinta, 0.6), C.mistura(pal.mata, C.tinta, 0.46)];
  const cobre = (sobra, comprido) => { for (let i = 0; i < tons.length; i += 1) fileira(k, sobra - i * 21 + (i ? 1 : 0), comprido, tons[i], i ? tons[i - 1] : pal.copa, 34 + i * 6, `beira${i}${Math.round(comprido)}`, i === 0); };
  const lados = [[lado > 1, () => {}, lado, alt], [lado > 1, () => { k.translate(larg, alt); k.rotate(Math.PI); }, lado, alt], [topo > 1, () => { k.translate(larg, 0); k.rotate(Math.PI / 2); }, topo, larg], [topo > 1, () => { k.translate(0, alt); k.rotate(-Math.PI / 2); }, topo, larg]];
  for (const [tem, gira, sobra, comprido] of lados) if (tem) { k.setTransform(z, 0, 0, z, 0, 0); gira(); cobre(sobra, comprido); }
}
window.LIMPA = { beira, paleta };
})();
