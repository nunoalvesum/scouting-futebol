/* E6 · Observações: razão escrita pelo Rui ou, na falta dela, resumo automático */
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
  return `Destaca-se em ${MET[t[0]].label.toLowerCase()} (melhor que ${mq(t[1])}% dos ${POSN[D[i].pos][1]})${ps[1] ? ` e ${MET[ps[1][0]].label.toLowerCase()} (${ps[1][1]}%)` : ''}. O ponto menos forte é ${MET[w[0]].label.toLowerCase()} (${w[1]}%). Amostra ${a.toLowerCase()}, com ${fint(D[i].min)} minutos.`;
}
function obsShort(i) {
  const k = radarKeys(i);
  const ps = k
    .map((x) => [x, pct(i, x)])
    .filter((x) => x[1] != null)
    .sort((a, b) => b[1] - a[1]);
  if (!ps.length) return '';
  const sh = (x) => MET[x].label.toLowerCase();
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
const notaHTML = (i) => {
  const o = getObs(i);
  return o
    ? `<i>Rui:</i>${esc(o)}`
    : `<i class="auto">Resumo automático:</i>${esc(obsShort(i))} <em class="falta">Razão por escrever</em>`;
};
const htmlE6 = (i) =>
  `<div class="why"><em><span><b class="vt">E6</b>Observações</span> <span class="edp">✎ Editar</span></em><textarea data-obs="${i}" placeholder="Razão por escrever. Resumo automático: ${esc(obsDefault(i))}">${esc(getObs(i))}</textarea></div>`;
const fitTA = () =>
  requestAnimationFrame(() =>
    document.querySelectorAll('.why textarea').forEach((t) => {
      t.style.height = 'auto';
      t.style.height = t.scrollHeight + 4 + 'px';
    }),
  );
