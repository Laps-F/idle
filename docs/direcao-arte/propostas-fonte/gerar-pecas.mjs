/*
 * Gera as peças em SVG para medir com ../partes/medir-assinatura.py. Uso: node gerar-pecas.mjs /tmp/pasta
 *   hoje/   as figuras da clareira, com o filtro que o jogo usa
 *   nova/   as peças desta rodada: capa, mapa e retrato
 *   perigo/ a faixa, que se mede com --familia perigo
 *   contra/ contraexemplos feitos para reprovar
 */
import fs from 'node:fs';
import path from 'node:path';

globalThis.window = globalThis;
for (const f of ['entalhe', 'rostos', 'figuras', 'visagens', 'hoje', 'contra', 'telas']) await import(new URL(`${f}.js`, import.meta.url));
const { ENTALHE: E, ROSTOS: R, FIGURAS: F, VISAGENS: V, HOJE, FILTRO_HOJE } = globalThis;
const saida = process.argv[2] ?? '/tmp/pecas', D = '#a9d3a0';
const grava = (nome, s) => { const p = path.join(saida, `${nome}.svg`); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

for (const [id, s] of Object.entries(HOJE)) if (id !== 'unknown') grava(`hoje/${id}`, `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120" style="--corte:${D};color:#1b1612"><defs>${FILTRO_HOJE}</defs><g fill="currentColor" filter="url(#xilo)">${s}</g></svg>`);
const COR = { saci: { gorro: '#a3284e', barra: E.COR.jornal }, curupira: { cabelo: '#e2741c' }, iara: { cabelo: '#1f5a48' }, caipora: { cabelo: '#4c8a2c' } };
for (const q of ['saci', 'curupira', 'iara', 'caipora']) {
  grava(`nova/capa-${q}`, E.svg(F.inteira(q, { papel: D }), { px: 480, folga: 16 }));
  grava(`nova/retrato-${q}`, E.svg(R.busto(q, 'B', { papel: D, cores: COR[q] }), { px: 480, folga: 16 }));
}
for (const id of Object.keys(V.BICHOS)) { grava(`nova/mapa-${id}`, E.svg(V.mapa(id), { px: 480, folga: 22 })); if (id !== 'mula') grava(`nova/capa-${id}`, E.svg(V.capa(id), { px: 480, folga: 22 })); }
for (const id of ['visagem-da-neblina', 'vulto-da-capoeira', 'assombro-do-brejo', 'corpo-seco']) grava(`nova/mapa-${id}-3-talhos`, E.svg(V.mapa(id, { vida: 3 }), { px: 480, folga: 22 }));
grava('perigo/marca-da-neblina', E.svg(V.marcaSvg(), { px: 480, folga: 8 }));
grava('perigo/linha-de-investida', E.svg(V.linhaSvg(), { px: 480, folga: 8 }));
grava('perigo/faixa-de-perigo', E.svg(V.perigo(), { px: 480, folga: 8 }));

for (const [n, d] of Object.entries(globalThis.CONTRA)) grava(n, d);
for (const id of Object.keys(globalThis.TELAS.ICONES)) grava(`icones/${id}`, globalThis.TELAS.icone(id, 480));
console.log(`peças em ${saida}`);
