/* V6 · Valores e percentis: tabela com a diferença entre os dois jogadores */
/* Número verdadeiro da métrica. As percentagens e os rácios não têm total da época */
const esperados = ['xG', 'npxG', 'xAG', 'gk_PSxG', 'gk_PSxG+/-'];
const por90 = (i, k) => (D[i][k] == null ? '—' : MET[k].label.startsWith('%') ? fmt(D[i][k], 1) + '%' : fmt(D[i][k], 2));
const naEpoca = (i, k) => (MET[k].rate || D[i][k] == null ? '—' : fmt((D[i][k] * D[i].min) / 90, esperados.includes(k) ? 1 : 0));
/* Um jogador: total da época, valor por 90 minutos e percentil, cada um na sua coluna */
function colunasUm(i, k, p) {
  const pilula =
    p == null ? '<div class="pill na"><b>—</b></div>' : `<div class="pill" style="background:${col(p)}"><b>${p}</b></div>`;
  return `<td class="c nr">${naEpoca(i, k)}</td><td class="c nr">${por90(i, k)}</td><td>${pilula}</td>`;
}
/* Dois jogadores: valor por 90 minutos em grande e percentil por baixo; o total da época aparece ao passar o rato */
function colunaPar(i, k, p) {
  if (p == null) return '<td><div class="pill na"><b>—</b></div></td>';
  const dica = MET[k].rate ? '' : ` title="Na época: ${naEpoca(i, k)}"`;
  return `<td${dica}><div class="pill" style="background:${col(p)}"><b>${por90(i, k)}</b><span>percentil ${p}</span></div></td>`;
}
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
      return `<tr><td style="font-weight:600">${MET[k].label}</td>${b == null ? colunasUm(a, k, p1) : colunaPar(a, k, p1) + colunaPar(b, k, p2) + `<td class="df">${d}</td>`}</tr>`;
    })
    .join('');
  $('v6n').textContent =
    b == null ? 'a cor mostra o percentil face à posição' : 'valor por 90 min · percentil por baixo · diferença em percentis';
  const n = keys.length;
  $('aTab').innerHTML = `<thead><tr><th>Métrica</th>${
    b == null
      ? '<th class="c">Na época</th><th class="c">Por 90 min</th><th class="c">Percentil</th>'
      : '<th class="c"><span style="color:#2547A8">●</span> A</th><th class="c"><span style="color:#8E3FB0">●</span> B</th><th class="c">Diferença</th>'
  }</tr></thead><tbody>${rows}${
    b == null
      ? ''
      : `
 <tr class="sum"><td style="font-weight:600">Métricas em que é melhor</td><td class="c"><b style="color:#2547A8">${wa}</b>/${n}</td><td class="c"><b style="color:#8E3FB0">${wb}</b>/${n}</td><td class="df">${wa === wb ? 'empate' : wa > wb ? 'A' : 'B'}</td></tr>
 <tr class="sum"><td style="font-weight:600">Soma dos percentis (todas valem o mesmo)</td><td class="c"><b style="color:#2547A8">${sa}</b></td><td class="c"><b style="color:#8E3FB0">${sb}</b></td><td class="df">${sa === sb ? '=' : sa > sb ? 'A +' + (sa - sb) : 'B +' + (sb - sa)}</td></tr>`
  }</tbody>`;
}
