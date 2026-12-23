/* E6 · Observações: razão escrita pelo Rui ou, na falta dela, resumo automático */
/* Só a primeira letra, para não estragar siglas como xG */
const minuscula = (t) => t[0].toLowerCase() + t.slice(1);
function obsDefault(i) {
  const k = radarKeys(i);
  const ps = k
    .map((x) => [x, pct(i, x)])
    .filter((x) => x[1] != null)
    .sort((a, b) => b[1] - a[1]);
  if (!ps.length) return '';
  const t = ps[0],
    w = ps[ps.length - 1];
  const a = amostra(D[i].min)[0];
  return `Destaca-se em ${minuscula(MET[t[0]].label)} (melhor que ${mq(t[1])}% dos ${POSN[D[i].pos][1]})${ps[1] ? ` e ${minuscula(MET[ps[1][0]].label)} (${ps[1][1]}%)` : ''}. O ponto menos forte é ${minuscula(MET[w[0]].label)} (${w[1]}%). Amostra ${a.toLowerCase()}, com ${fint(D[i].min)} minutos.`;
}
function obsShort(i) {
  const k = radarKeys(i);
  const ps = k
    .map((x) => [x, pct(i, x)])
    .filter((x) => x[1] != null)
    .sort((a, b) => b[1] - a[1]);
  if (!ps.length) return '';
  const sh = (x) => minuscula(MET[x].label);
  const t = ps.slice(0, 2).filter((x) => x[1] >= 50),
    w = ps[ps.length - 1];
  return (
    (t.length ? 'Forte em ' + t.map((x) => sh(x[0]) + ' (' + x[1] + '%)').join(' e ') : 'Sem pontos acima da média') +
    ' · mais fraco em ' +
    sh(w[0]) +
    ' (' +
    w[1] +
    '%).'
  );
}
const getObs = (i) => (fic(i).obs || '').trim();
/* Nota do cartão (E1) e da exportação: a razão do Rui, ou o aviso de que falta, e por baixo os pontos fortes e o mais fraco */
const notaHTML = (i) => {
  const o = getObs(i);
  return `<span>${o ? `<i>Rui:</i>${esc(o)}` : `<em class="falta">${analisado(i) ? 'Razão por escrever' : 'Sem análise: razão e métricas por escolher'}</em>`}</span><span>${esc(obsShort(i))}</span>`;
};
/* Só para ler, na ficha resumida e no jogador em detalhe: a razão escreve-se na Análise (V4) */
const textoObs = (i) => {
  const o = getObs(i);
  return o ? `<p>${esc(o)}</p>` : `<p class="auto">Razão por escrever. Resumo automático: ${esc(obsDefault(i))}</p>`;
};
const htmlE6 = (i) => molde('E6_observacoes/E6_observacoes.html', { texto: textoObs(i) });
