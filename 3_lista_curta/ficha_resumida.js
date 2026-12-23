/* Fichas dos candidatos abertos, por baixo da lista e do gráfico. Com uma só, ocupa a largura toda; com várias, ficam lado a lado */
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
  return `<div class="cd" style="view-transition-name:ficha-${i}"><div class="cdt"><div class="av m">${ini(r.name)}</div><div class="cdn"><b>${esc(r.name)}</b><span>${esc(r.club)} · ${r.age} anos · ${posTxt(i)}</span></div>
 <div class="cdv"><b>${r.value == null ? '—' : fmt(r.value) + ' M€'}</b><span>valor de mercado</span></div><div class="cdv"><b style="color:#1F6B42">${rend(i) ?? '—'}</b><span>rendimento (médio: ${medio})${entraram(i) && ` · ${entraram(i)}`}</span></div>
 <div class="cda"><button class="vd" data-det="${i}">⤢ Ver em detalhe</button><button class="xx" data-close="${i}" title="Fechar">×</button></div></div>
 <div class="cdc"><div class="cdb">${barras}</div>
 <div class="cdo"><div class="why"><em>Observações</em>${textoObs(i)}</div><div class="un"><span class="dot" style="background:${am[1]}"></span>Amostra <b style="color:${am[1]}">${am[0]}</b> · ${fint(r.min)} min.</div></div></div></div>`;
}
const fichasAbertas = (L) => {
  const a = L.filter((i) => S.open.has(i));
  return a.length
    ? `<div class="cards${a.length === 1 ? ' uma' : ''}" style="grid-template-columns:repeat(${Math.min(4, a.length)},minmax(0,1fr))">${a.map(fichaResumida).join('')}</div>`
    : '';
};
