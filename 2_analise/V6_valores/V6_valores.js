/* V6 · Valores e percentis: tabela com um ou dois jogadores lado a lado */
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
/* Resumo da comparação: em quantas métricas cada um é melhor e a soma dos percentis (só as métricas que os dois têm) */
function resumoV6(va, vb) {
  const pares = va.map((p, j) => [p, vb[j]]).filter(([p, q]) => p != null && q != null);
  const soma = (l) => pares.reduce((t, p) => t + p[l], 0);
  const linha = (nome, x, y, de = '') =>
    `<tr class="sum"><td style="font-weight:600">${nome}</td><td class="c"><b style="color:#2547A8">${x}</b>${de}</td><td class="c"><b style="color:#C2500A">${y}</b>${de}</td></tr>`;
  return (
    linha(
      'Métricas em que é melhor',
      pares.filter(([p, q]) => p > q).length,
      pares.filter(([p, q]) => q > p).length,
      `/${pares.length}`,
    ) + linha('Soma dos percentis', soma(0), soma(1))
  );
}
/* Os cartões da época, quando o Rui os acrescenta. Não têm percentil nem entram nas contas */
function linhaCartoes(a, b) {
  if (!comCartoes(a)) return '';
  const n = (v) => (v == null ? '—' : fint(v));
  const um = (i) =>
    `<span class="ct" title="Cartões amarelos na época"><i class="am"></i>${n(D[i].crdy)}</span><span class="ct" title="Cartões vermelhos na época"><i class="vm"></i>${n(D[i].crdr)}</span>`;
  return `<tr class="cart"><td style="font-weight:600">Cartões na época</td>${b == null ? `<td class="c">${um(a)}</td><td></td>` : `<td class="c">${um(a)}</td><td class="c">${um(b)}</td>`}</tr>`;
}
function renderV6({ a, b, keys, va, vb }) {
  const [na, nb] = b == null ? [] : apelidos(a, b);
  const rows = keys
    .map(
      (k) =>
        `<tr><td style="font-weight:600">${MET[k].label}</td>${b == null ? `<td class="c nr">${naEpoca(a, k)}</td>${cell(a, k)}` : comDica(a, k) + comDica(b, k)}</tr>`,
    )
    .join('');
  $('aTab').innerHTML = `<thead><tr><th>Métrica</th>${
    b == null
      ? '<th class="c">Na época</th><th class="c">Percentil</th>'
      : `<th class="c"><span style="color:#2547A8">●</span> ${na}</th><th class="c"><span style="color:#C2500A">■</span> ${nb}</th>`
  }</tr></thead><tbody>${rows}${linhaCartoes(a, b)}${b == null ? '' : resumoV6(va, vb)}</tbody>`;
}
