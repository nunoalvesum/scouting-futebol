/* E7 · Informações adicionais: as métricas, em barras como na E5, e os cartões que o Rui acrescentou na Análise */
const htmlE7 = (i, r) => {
  const barras = adicionais(i)
    .map((k) => linhaBarra(r, k, pct(i, k), meanPct(r.pos, k)))
    .join('');
  const cartoes = comCartoes(i)
    ? `<div class="ia"><div><i class="cd2" style="background:#E0B000"></i><b>${fint(r.crdy)}</b><span>cartões amarelos</span></div><div><i class="cd2" style="background:#C0392B"></i><b>${fint(r.crdr)}</b><span>cartões vermelhos</span></div></div>`
    : '';
  return barras || cartoes ? molde('E7_informacoes/E7_informacoes.html', { barras, cartoes }) : '';
};
