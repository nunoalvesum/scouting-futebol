/* E5 · Comparação com os jogadores da mesma posição */
const htmlE5 = (r, keys, vals, mean) =>
  `<div class="box"><div class="bt"><em class="vt">E5</em>Comparação com os ${POSN[r.pos][1]} analisados</div>${keys.map((k, j) => `<div class="mt"><div class="mr"><span>${MET[k].label}</span><b>${vals[j] == null ? '—' : 'melhor que ' + mq(vals[j]) + '% dos ' + POSN[r.pos][1]} <small>· ${fmt(r[k], MET[k].rate ? 1 : 2)}${MET[k].rate ? '' : ' por 90 min'}</small></b></div>${bar(vals[j], mean[j])}</div>`).join('')}</div>`;
