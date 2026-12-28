/* D. OUTRAS TELAS */
document.fonts.ready.then(() => {
  const { $, escolhe } = P, T = window.TELAS;
  $('d-cartas').innerHTML = T.cartas();
  for (const x of ['d-raridade', 'd-raridade-cinza']) $(x).innerHTML = ['Comum', 'Raro', 'Épico', 'Lendário'].map(T.raridade).join('');
  const volta = (v) => { $('d-volta').innerHTML = T.volta(v); };
  escolhe('d-desfecho', [['completa', 'Completa'], ['voltou', 'Voltou'], ['caiu', 'Caiu'], ['interrompida', 'Interrompida']], 'completa', volta); volta('completa');
});
