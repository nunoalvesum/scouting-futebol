/* V6 · Valores e percentis: tabela com a diferença entre os dois jogadores */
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
      return `<tr><td style="font-weight:600">${MET[k].label}</td>${cell(a, k)}${b != null ? cell(b, k) + `<td class="df">${d}</td>` : ''}</tr>`;
    })
    .join('');
  const n = keys.length;
  $('aTab').innerHTML =
    `<thead><tr><th>Métrica</th><th class="c"><span style="color:#2547A8">●</span> A</th>${b != null ? '<th class="c"><span style="color:#8E3FB0">●</span> B</th><th class="c">Diferença</th>' : ''}</tr></thead><tbody>${rows}${
      b == null
        ? ''
        : `
 <tr class="sum"><td style="font-weight:600">Métricas em que é melhor</td><td class="c"><b style="color:#2547A8">${wa}</b>/${n}</td><td class="c"><b style="color:#8E3FB0">${wb}</b>/${n}</td><td class="df">${wa === wb ? 'empate' : wa > wb ? 'A' : 'B'}</td></tr>
 <tr class="sum"><td style="font-weight:600">Soma dos percentis</td><td class="c"><b style="color:#2547A8">${sa}</b></td><td class="c"><b style="color:#8E3FB0">${sb}</b></td><td class="df">${sa === sb ? '=' : sa > sb ? 'A +' + (sa - sb) : 'B +' + (sb - sa)}</td></tr>`
    }</tbody>`;
}
