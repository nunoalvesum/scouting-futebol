/* V6 · Valores e percentis: tabela com a diferença entre os dois jogadores */
/* Total da época. As percentagens e os rácios não têm total */
const esperados = ['xG', 'npxG', 'xAG', 'gk_PSxG', 'gk_PSxG+/-'];
const naEpoca = (i, k) => (MET[k].rate || D[i][k] == null ? '—' : fmt((D[i][k] * D[i].min) / 90, esperados.includes(k) ? 1 : 0));
/* Com dois jogadores não há coluna para o total da época, que aparece ao passar o rato */
const comDica = (i, k) => (MET[k].rate ? cell(i, k) : cell(i, k).replace('<td>', `<td title="Na época: ${naEpoca(i, k)}">`));
/* Último nome de cada um ou, se for igual, o nome completo */
const apelidos = (a, b) => {
  const u = [a, b].map((i) => D[i].name.split(' ').pop());
  return (u[0] === u[1] ? [a, b].map((i) => D[i].name) : u).map(esc);
};
function renderV6({ a, b, keys, va, vb }) {
  const [na, nb] = b == null ? [] : apelidos(a, b);
  const rows = keys
    .map((k, j) => {
      const p1 = va[j],
        p2 = vb ? vb[j] : null;
      const d =
        p1 != null && p2 != null
          ? p1 === p2
            ? '='
            : p1 > p2
              ? `<span style="color:#2547A8"><i>${na}</i> +${p1 - p2}</span>`
              : `<span style="color:#C2500A"><i>${nb}</i> +${p2 - p1}</span>`
          : '—';
      return `<tr><td style="font-weight:600">${MET[k].label}</td>${b == null ? `<td class="c nr">${naEpoca(a, k)}</td>${cell(a, k)}` : comDica(a, k) + comDica(b, k) + `<td class="df">${d}</td>`}</tr>`;
    })
    .join('');
  $('aTab').innerHTML = `<thead><tr><th>Métrica</th>${
    b == null
      ? '<th class="c">Na época</th><th class="c">Percentil</th>'
      : `<th class="c"><span style="color:#2547A8">●</span> ${na}</th><th class="c"><span style="color:#C2500A">■</span> ${nb}</th><th class="c">Melhor</th>`
  }</tr></thead><tbody>${rows}</tbody>`;
}
