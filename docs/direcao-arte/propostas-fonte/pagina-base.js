/* PÁGINA das propostas: peças que todas as seções usam. */
window.P = (() => {
  const el = (t, m = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(m)) k in e && k !== 'style' ? (e[k] = v) : e.setAttribute(k, v); e.append(...f); return e; }, $ = (i) => document.getElementById(i);
  // Grupo de botões que marca um só
  function escolhe(id, itens, valor, muda) { const g = $(id); for (const [v, nome] of itens) g.append(el('button', { type: 'button', className: 'op', textContent: nome, onclick: (e) => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); muda(v); }, 'aria-pressed': String(v === valor) })); }
  function foto(caixa, nome, desenha) { const c = el('canvas', { width: 960, height: 576, className: 'mold', role: 'img', 'aria-label': nome }); $(caixa).append(el('figure', {}, c, el('figcaption', { textContent: nome }))); desenha(c); return c; }
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Desenha uma versão do mapa. v: 'hoje', 'combinada' ou um objeto de arte da assinatura
  function mapa(c, v, q, efeitos = [], op = {}) { const V = window.VERSOES; if (v === 'hoje') V[1].desenha(c, q, efeitos, op); else if (v === 'combinada') V['3+4'].desenha(c, q, efeitos, op); else V.A.desenha(c, { ...q, arte: v }, efeitos, op); }
  return { el, $, escolhe, foto, calmo, mapa };
})();
