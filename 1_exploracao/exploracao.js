/* Separador Exploração: faz as contas uma vez e entrega-as ao resumo e às vistas V1, V2 e V3 */
function renderExplore() {
  renderSide();
  if (!semPos()) renderVistas();
  chkScr();
  fitML();
}
function rerender() {
  save();
  renderExplore();
}
function renderVistas() {
  if (S.sel == null || D[S.sel].pos !== S.pos) {
    const m = [...S.marked].filter((i) => D[i].pos === S.pos);
    if (m.length) S.sel = m[0];
  }
  const P = pool(S.pos);
  const F = filtered();
  const keys = actK(S.pos);
  const R = {};
  F.forEach((i) => (R[i] = rendX(i)));
  const withV = F.filter((i) => D[i].value != null);
  const mv = median(withV.map((i) => D[i].value)),
    mr = median(withV.map((i) => R[i]));
  renderResumo({ P, F, keys, R, withV, mv, mr });
  const shown = renderV3({ F, keys, R });
  fitExp();
  renderV2({ F, keys, R, withV, mv, mr, shown });
}
/* Quatro números do topo e linha com os filtros ativos */
function renderResumo({ P, F, keys, R, withV, mv, mr }) {
  const meanV = withV.length ? withV.reduce((a, i) => a + D[i].value, 0) / withV.length : null;
  const nq = withV.filter((i) => D[i].value < mv && R[i] > mr).length;
  const nm = [...S.marked].filter((i) => D[i] && D[i].pos === S.pos).length;
  $('kpis').innerHTML =
    `<div class="k"><span>${POSN[S.pos][1][0].toUpperCase() + POSN[S.pos][1].slice(1)} que passam os filtros${S.onlyNV ? ' (só sem valor)' : ''}</span><b>${F.length} <small>de ${P.idx.length} com ≥ ${fint(S.minMin)} min</small></b></div>
 <div class="k nv"><span>Marcados para a lista curta</span><b>${nm}</b></div><div class="k"><span>Valor de mercado médio</span><b>${fmt(meanV)} <small>M€ nos filtrados</small></b></div>
 <div class="k gq"><span>Rendimento alto · custo baixo</span><b>${keys.length ? nq : '—'} <small>no quadrante verde</small></b></div>`;
  const cv = costV(S.cost);
  $('ctx').innerHTML =
    '<button class="fbtn" id="fBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Filtros e ordenação</button>' +
    [
      POSN[S.pos][0],
      ...(S.func ? [S.func] : []),
      '≥ ' + fint(S.minMin) + ' min',
      cv === Infinity ? 'sem limite de custo' : '≤ ' + fmt(cv, cv < 10 ? 1 : 0) + ' M€',
      ...S.mets[S.pos].filter((m) => m.min > 0).map((m) => MET[m.k].label + ' ≥ ' + m.min),
    ]
      .map((t) => `<span class="chip">${t}</span>`)
      .join('') +
    `<span style="margin-left:auto">Percentis face aos ${POSN[S.pos][1]} com ≥ ${fint(S.minMin)} min · época 2024/25</span>`;
}
/* Aperta a tabela e os espaços até caber no ecrã */
function fitExp() {
  const m = document.querySelector('#v-exploracao .main');
  if (!m) return;
  const L = ['h1', 'h2', 'h3', 'v1', 'v2', 'v3'];
  L.forEach((c) => m.classList.remove(c));
  if (MOB()) return;
  const ts = document.querySelector('#v-exploracao .tscroll');
  for (const c of ['h1', 'h2', 'h3']) {
    if (ts.scrollWidth <= ts.clientWidth + 1) break;
    m.classList.add(c);
  }
  const tc = document.querySelector('.lcol>.card');
  const over = () => (tc.getBoundingClientRect().bottom + scrollY) / Z > innerHeight / Z - 14;
  for (const c of ['v1', 'v2', 'v3']) {
    if (!over()) break;
    m.classList.add(c);
  }
}
function ligarExploracao() {
  ligarV1();
  ligarV2();
  ligarV3();
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(renderExplore, 150);
  });
}
function mostrarExploracao() {
  renderExplore();
  if (!S.pos) sdT(true); // sem posição escolhida, os filtros abrem sozinhos
}
arrancar({ ligar: ligarExploracao, mostrar: mostrarExploracao });
