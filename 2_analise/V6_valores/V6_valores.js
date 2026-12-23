/* V6 · Valores e percentis: tabela com a diferença entre os dois jogadores */
/* Total da época. As percentagens e os rácios não têm total */
const esperados = ['xG', 'npxG', 'xAG', 'gk_PSxG', 'gk_PSxG+/-'];
const naEpoca = (i, k) => (MET[k].rate || D[i][k] == null ? '—' : fmt((D[i][k] * D[i].min) / 90, esperados.includes(k) ? 1 : 0));
/* Percentil em grande e, por baixo, o valor por 90 minutos (ou a percentagem, nas métricas que já o são) */
function celula(i, k) {
  if (!MET[k].rate) return cell(i, k).replace('</span>', ' por 90</span>');
  return MET[k].label.startsWith('%') ? cell(i, k).replace('</span>', '%</span>') : cell(i, k);
}
/* Com dois jogadores não há coluna para o total da época, que aparece ao passar o rato */
const comDica = (i, k) => (MET[k].rate ? celula(i, k) : celula(i, k).replace('<td>', `<td title="Na época: ${naEpoca(i, k)}">`));
function renderV6({ a, b, keys, va, vb }) {
  let wa = 0,
    wb = 0,
    sa = 0,
    sb = 0;
  const rows = keys
    .map((k, j) => {
      const p1 = va[j],
        p2 = vb ? vb[j] : null;
      if (p1 != null && p2 != null) {
        if (p1 > p2) wa++;
        else if (p2 > p1) wb++;
        sa += p1;
        sb += p2;
      }
      const d =
        p1 != null && p2 != null
          ? p1 === p2
            ? '='
            : p1 > p2
              ? `<span style="color:#2547A8">A +${p1 - p2}</span>`
              : `<span style="color:#8E3FB0">B +${p2 - p1}</span>`
          : '—';
      return `<tr><td style="font-weight:600">${MET[k].label}</td>${b == null ? `<td class="c nr">${naEpoca(a, k)}</td>${celula(a, k)}` : comDica(a, k) + comDica(b, k) + `<td class="df">${d}</td>`}</tr>`;
    })
    .join('');
  const n = keys.length;
  $('aTab').innerHTML = `<thead><tr><th>Métrica</th>${
    b == null
      ? '<th class="c">Na época</th><th class="c">Percentil</th>'
      : '<th class="c"><span style="color:#2547A8">●</span> A</th><th class="c"><span style="color:#8E3FB0">●</span> B</th><th class="c">Diferença</th>'
  }</tr></thead><tbody>${rows}${
    b == null
      ? ''
      : `
 <tr class="sum"><td style="font-weight:600">Métricas em que é melhor</td><td class="c"><b style="color:#2547A8">${wa}</b>/${n}</td><td class="c"><b style="color:#8E3FB0">${wb}</b>/${n}</td><td class="df">${wa === wb ? 'empate' : wa > wb ? 'A' : 'B'}</td></tr>
 <tr class="sum"><td style="font-weight:600">Soma dos percentis</td><td class="c"><b style="color:#2547A8">${sa}</b></td><td class="c"><b style="color:#8E3FB0">${sb}</b></td><td class="df">${sa === sb ? '=' : sa > sb ? 'A +' + (sa - sb) : 'B +' + (sb - sa)}</td></tr>`
  }</tbody>`;
}
