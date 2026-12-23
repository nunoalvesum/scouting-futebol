/* Ficha resumida que abre por baixo da lista ao carregar num candidato.
   As observações são só para ler: escrevem-se na Análise ou no jogador em detalhe (E6) */
function cardHTML(i) {
  const r = D[i];
  const k = radarKeys(i);
  const am = amostra(r.min);
  return `<div class="cd"><div class="tl"><button class="vd" data-det="${i}">⤢ Ver em detalhe</button><button class="xx" data-close="${i}" title="Fechar">×</button></div>
 <div class="chd"><div class="av m" style="width:52px;height:52px;font-size:17px">${ini(r.name)}</div><div><b>${esc(r.name)}</b><span>${esc(r.club)} · ${r.age} anos · ${posTxt(i)}</span></div></div>
 <div class="kv"><div><i>${r.value == null ? '—' : fmt(r.value) + ' M€'}</i>valor de mercado</div><div><i style="color:#1F6B42">${rend(i) ?? '—'}</i>rendimento <small style="display:block">(médio da posição: ${Math.round(median(pool(r.pos).idx.map((j) => rend(j))) ?? 0)})</small></div></div>
 ${k
   .map((x) => {
     const p = pct(i, x);
     return `<div class="mt"><div class="mr"><span>${MET[x].label}</span><b>${p == null ? '—' : 'melhor que ' + mq(p) + '% dos ' + POSN[r.pos][1]}</b></div>${bar(p, meanPct(r.pos, x))}</div>`;
   })
   .join('')}
 <div class="un"><span class="dot" style="background:${am[1]}"></span>Amostra <b style="color:${am[1]}">${am[0]}</b> · ${fint(r.min)} min.</div>
 <div class="why"><em>Observações</em>${
   getObs(i) ? `<p>${esc(getObs(i))}</p>` : `<p class="auto">Razão por escrever. Resumo automático: ${esc(obsDefault(i))}</p>`
 }</div></div>`;
}
