/* Separador Exploração: faz as contas uma vez e entrega-as ao resumo e às vistas V1, V2 e V3 */
const QUADROS = '#kpis > .k, #ctx, .lcol > .card, #scCard';
function renderExplore() {
  ANIM.redesenha(desenhaExplore);
}
function desenhaExplore() {
  if (!S.pos) S.inicio = true;
  document.body.classList.toggle('inicio', S.inicio);
  renderSide();
  if (!semPos() && !S.inicio) renderVistas();
  chkScr();
  fitML();
}
/* Mudar a posição ou os critérios é começar outra pesquisa: os marcados da anterior saem da tabela e da Análise.
   A lista curta e as razões já escritas não mudam. A ordem e o número de jogadores a ver não são critérios. */
const criterios = () => JSON.stringify([S.pos, S.func, S.minMin, S.cost, S.mets[S.pos]]);
let criteriosAntes;
function novaPesquisa() {
  const agora = criterios();
  if (agora === criteriosAntes) return;
  criteriosAntes = agora;
  const n = S.marked.size;
  S.marked.clear();
  S.ana = [null, null];
  S.sel = null;
  if (n) toast(n === 1 ? 'Mudou os critérios: o jogador marcado foi desmarcado.' : `Mudou os critérios: os ${n} jogadores marcados foram desmarcados.`);
}
/* Só pode estar marcado quem passa os filtros. Também vale ao abrir a página, com o que ficou de antes */
function tiraForaDosFiltros() {
  const nv = S.onlyNV; // ver só os sem valor é uma vista, não um critério
  S.onlyNV = false;
  const passam = new Set(filtered());
  S.onlyNV = nv;
  const saem = [...S.marked].filter((i) => !passam.has(i));
  saem.forEach((i) => S.marked.delete(i));
  if (S.ana.some((i) => saem.includes(i))) S.ana = [null, null];
  if (S.sel != null && !passam.has(S.sel)) S.sel = null;
}
function rerender() {
  novaPesquisa();
  save();
  renderExplore();
}
function renderVistas() {
  tiraForaDosFiltros();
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
/* Três números do topo e linha com os filtros ativos */
function renderResumo({ P, F, keys, R, withV, mv, mr }) {
  const nq = withV.filter((i) => D[i].value < mv && R[i] > mr).length;
  const nm = S.env[S.pos]?.ids.length || 0;
  $('kpis').innerHTML =
    `<div class="k"><span>${POSN[S.pos][1][0].toUpperCase() + POSN[S.pos][1].slice(1)} que passam os filtros${S.onlyNV ? ' (só sem valor)' : ''}</span><b>${F.length} <small>de ${P.idx.length} com ≥ ${fint(S.minMin)} min</small></b></div>
 ${nm ? '<a class="k nv tem" href="../3_lista_curta/lista_curta.html" title="Abrir a lista curta"' : '<div class="k nv"'}><span>Na lista curta</span><b>${nm} <small>${nm === 1 ? POSN[S.pos][0].toLowerCase() : POSN[S.pos][1]}</small></b>${nm ? '<i class="ir">Abrir →</i></a>' : '</div>'}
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
      .join('');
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
  const over = () => (S.top !== 'all' && +S.top <= 10 && ts.scrollHeight > ts.clientHeight + 1) || (tc.getBoundingClientRect().bottom + scrollY) / Z > innerHeight / Z - 14;
  for (const c of ['v1', 'v2', 'v3']) {
    if (!over()) break;
    m.classList.add(c);
  }
}
function ligarExploracao() {
  ligarV1();
  ligarV2();
  ligarV3();
  document.querySelector('.logo').addEventListener('click', (e) => {
    e.preventDefault();
    voltaInicio();
  });
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(renderExplore, 150);
  });
}
/* O logótipo volta ao ecrã de entrada, com as escolhas que já estavam feitas. Dos outros separadores chega-se com #inicio */
function voltaInicio() {
  if (S.inicio) return;
  ANIM.transita('abre', () => {
    S.inicio = true;
    sdT(false);
    renderExplore();
    scrollTo(0, 0);
  });
}
function mostrarExploracao() {
  if (location.hash === '#inicio') {
    S.inicio = true;
    history.replaceState(null, '', location.pathname);
  }
  criteriosAntes = criterios();
  renderExplore();
  ANIM.entram(S.inicio ? '.side > *' : QUADROS);
}
arrancar({ ligar: ligarExploracao, mostrar: mostrarExploracao });
