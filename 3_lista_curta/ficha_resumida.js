/* Ficha resumida, que abre dentro do cartão da E1 ao carregar nele. O nome, o valor, o rendimento e a razão já estão no cartão */
function fichaResumida(i) {
  const r = D[i];
  const am = amostra(r.min);
  const medio = Math.round(median(pool(r.pos).idx.map((j) => rend(j))) ?? 0);
  const barras = radarKeys(i)
    .map((k) => {
      const p = pct(i, k);
      return `<div class="mt"><div class="mr"><span>${MET[k].label}</span><b>${p == null ? '—' : 'melhor que ' + mq(p) + '% dos ' + POSN[r.pos][1]}</b></div>${bar(p, meanPct(r.pos, k))}</div>`;
    })
    .join('');
  return `<div class="lcf">${barras}
 <div class="lcr"><span><span class="dot" style="background:${am[1]}"></span>Amostra <b style="color:${am[1]}">${am[0]}</b> · ${fint(r.min)} min · rendimento médio da posição: ${medio}${entraram(i) && ` · ${entraram(i)}`}</span><button class="vd" data-det="${i}">⤢ Ver em detalhe</button></div></div>`;
}
