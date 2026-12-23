/* E3 · Jogador em detalhe: identificação, valor, rendimento, avisos e totais da época */
const htmlE3 = (
  i,
  r,
  am,
  fi,
) => `<div class="hero"><div class="bigav">${ini(r.name)}</div><div><h2><em class="vt">E3</em>${esc(r.name)}</h2><p>${esc(r.club)} · ${r.age} anos · ${posTxt(i)}${r.height ? ' · ' + fmt(r.height / 100, 2) + ' m' : ''}</p></div>${fi ? `<img src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé preferido: ${footTxt(r.foot)}" style="height:44px;margin-left:20px">` : ''}
 <div class="hk"><div><b>${r.value == null ? '—' : fmt(r.value) + ' M€'}</b>valor de mercado</div><div><b style="color:#1F6B42">${rend(i) ?? '—'}</b>rendimento (médio: ${Math.round(median(pool(r.pos).idx.map((j) => rend(j))) ?? 0)})</div><div><b style="color:${am[1]};font-size:18px">● ${am[0]}</b>amostra · ${fint(r.min)} min</div></div></div>
 ${r.pos === 'GK' ? `<div class="warn gk">${AVGK}</div>` : ''}${r.value == null ? `<div class="warn gk">Sem valor de mercado: ${esc(r.motivo || '')}.</div>` : ''}${r.min < LIM.razoavel ? `<div class="warn gk">Poucos minutos (${fint(r.min)}): os números podem mudar bastante com mais jogos.</div>` : ''}<div class="sts">${[
   [r.mp, 'jogos'],
   [r.starts, 'como titular'],
   [r.min, 'minutos'],
   [r.gls, 'golos'],
   [r.ast, 'assistências'],
 ]
   .map(([v, t]) => `<div class="st"><b>${fint(v)}</b><span>${t}</span></div>`)
   .join('')}</div>`;
