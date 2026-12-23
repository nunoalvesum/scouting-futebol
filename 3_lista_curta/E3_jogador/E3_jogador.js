/* E3 · Jogador em detalhe: identificação, valor, rendimento, avisos e totais da época */
const htmlE3 = (i, r, am, fi) =>
  molde('E3_jogador/E3_jogador.html', {
    iniciais: ini(r.name),
    nome: esc(r.name),
    clube: esc(r.club),
    idade: r.age,
    posicao: posTxt(i),
    altura: r.height ? ' · ' + fmt(r.height / 100, 2) + ' m' : '',
    pe: fi
      ? `<img src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé preferido: ${footTxt(r.foot)}" style="height:44px;margin-left:20px">`
      : '',
    valor: r.value == null ? '—' : fmt(r.value) + ' M€',
    rendimento: rend(i) ?? '—',
    entraram: entraram(i) && ` · ${entraram(i)}`,
    medio: Math.round(median(pool(r.pos).idx.map((j) => rend(j))) ?? 0),
    cor: am[1],
    amostra: am[0],
    minutos: fint(r.min),
    avisoGR: r.pos === 'GK' ? `<div class="warn gk">${AVGK}</div>` : '',
    avisoValor: r.value == null ? `<div class="warn gk">Sem valor de mercado: ${esc(r.motivo || '')}.</div>` : '',
    avisoMinutos:
      r.min < LIM.razoavel
        ? `<div class="warn gk">Poucos minutos (${fint(r.min)}): os números podem mudar bastante com mais jogos.</div>`
        : '',
    totais: [
      [r.mp, 'jogos'],
      [r.starts, 'como titular'],
      [r.min, 'minutos'],
      [r.gls, 'golos'],
      [r.ast, 'assistências'],
    ]
      .map(([v, t]) => `<div class="st"><b>${fint(v)}</b><span>${t}</span></div>`)
      .join(''),
  });
