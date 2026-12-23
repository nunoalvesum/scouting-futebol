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
/* Até dois pontos fortes (acima da média) e o mais fraco, cada um com a percentagem */
function pontosHTML(i) {
  const ps = radarKeys(i)
    .map((k) => [k, pct(i, k)])
    .filter((x) => x[1] != null)
    .sort((a, b) => b[1] - a[1]);
  if (!ps.length) return '';
  const fraco = ps[ps.length - 1];
  const fortes = ps.slice(0, 2).filter((x) => x[1] >= 50 && x !== fraco);
  const linhaDe = (tipo, seta, dica, [k, p]) =>
    `<div class="pt2 ${tipo}" title="${dica}: melhor que ${mq(p)}% dos ${POSN[D[i].pos][1]}"><i>${seta}</i><span>${MET[k].label}</span><b>${mq(p)}%</b></div>`;
  return (
    (fortes.length
      ? fortes.map((x) => linhaDe('forte', '↑', 'Ponto forte', x)).join('')
      : '<div class="pt2"><i></i><span>Sem pontos acima da média</span></div>') + linhaDe('fraco', '↓', 'Ponto mais fraco', fraco)
  );
}
const getObs = (i) => (fic(i).obs || '').trim();
/* Nota do cartão (E1) e da exportação: a razão do Rui, ou o aviso de que falta, e por baixo, numa só linha, os pontos fortes e o mais fraco */
const notaHTML = (i) => {
  const o = getObs(i);
  const falta = analisado(i) ? 'Razão por escrever' : 'Sem análise: razão e métricas por escolher';
  return `<div class="nr1">${o ? `<i>Observação:</i>${esc(o)}` : `<em class="falta">${falta}</em>`}</div><div class="pts">${pontosHTML(i)}</div>`;
};
/* Só para ler, na ficha resumida e no jogador em detalhe: a razão escreve-se na Análise (V4) */
const textoObs = (i) => {
  const o = getObs(i);
  return o ? `<p>${esc(o)}</p>` : `<p class="auto">Razão por escrever. Resumo automático: ${esc(obsDefault(i))}</p>`;
};
const htmlE6 = (i) => molde('E6_observacoes/E6_observacoes.html', { texto: textoObs(i) });
