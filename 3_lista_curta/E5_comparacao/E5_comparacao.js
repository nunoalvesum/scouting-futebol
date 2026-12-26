/* E5 · Comparação com os jogadores da mesma posição */
/* Uma linha: o nome da métrica, a frase e a barra com o traço da média. Serve também às métricas acrescentadas (E7) */
const linhaBarra = (r, k, p, media) =>
  `<div class="mt"><div class="mr"><span>${MET[k].label}</span><b>${p == null ? '—' : 'melhor que ' + mq(p) + '% dos ' + POSN[r.pos][1]} <small>· ${fmt(r[k], MET[k].rate ? 1 : 2)}${MET[k].rate ? '' : ' por 90 min'}</small></b></div>${bar(p, media)}</div>`;
const htmlE5 = (r, keys, vals, mean) =>
  molde('E5_comparacao/E5_comparacao.html', {
    posicao: POSN[r.pos][1],
    quantas: keys.length,
    linhas: keys.map((k, j) => linhaBarra(r, k, vals[j], mean[j])).join(''),
  });
