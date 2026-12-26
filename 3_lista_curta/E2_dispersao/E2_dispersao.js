/* E2 · Rendimento × custo, com os candidatos assinalados */
const htmlE2 = ({ lp, ptsL, R, mv, mr, hl, withV }) =>
  molde('E2_dispersao/E2_dispersao.html', {
    botoes: `<span class="lpt">Pontos:${[
      ['all', 'Todos'],
      ['filt', 'Dentro dos filtros'],
      ['cand', 'Só candidatos'],
    ]
      .map(([v, t]) => `<button data-lp="${v}" class="${lp === v ? 'on' : ''}">${t}</button>`)
      .join('')}</span>`,
    grafico: scatterSVG(ptsL, R, mv, mr, {
      w: 600,
      h: 430,
      hl,
      labels: true,
      shown: new Set(),
      all: lp === 'cand' ? withV : null,
    }),
    outros: `<span><i style="background:#C9D0D8"></i>${lp === 'all' ? 'Outros ' + POSN[S.pos][1] : 'Restantes filtrados'}</span>`,
  });
/* Com todas as listas juntas só se veem os candidatos: as medianas e a zona verde são de cada posição */
const EIXO_TODAS = 'face à posição de cada um';
const htmlE2Todas = (pts, R, hl) =>
  molde('E2_dispersao/E2_dispersao.html', {
    grafico: scatterSVG(pts, R, null, null, { w: 600, h: 430, hl, labels: true, shown: new Set(), eixo: EIXO_TODAS }),
  });
/* Ajusta a altura do gráfico ao espaço livre */
function fitLSC() {
  const row = document.querySelector('#listPage .lrow'),
    l = $('lsc');
  if (!row || !l || !S._lsc) return;
  if (MOB()) {
    row.style.height = '';
    return;
  }
  const top = (row.getBoundingClientRect().top + scrollY) / Z;
  // com uma ficha aberta, a lista e o gráfico encolhem para ela caber no mesmo ecrã
  const f = document.querySelector('#listPage .cards');
  const fichas = f ? f.getBoundingClientRect().height / Z + 14 : 0;
  const H = Math.max(f ? 300 : 380, innerHeight / Z - top - 16 - fichas);
  row.style.height = H + 'px';
  const card = l.parentNode;
  const leg = card.querySelector('.sleg');
  const cs = getComputedStyle(card);
  const avail =
    card.clientHeight - (l.offsetTop - card.offsetTop) - (leg ? leg.offsetHeight + parseFloat(getComputedStyle(leg).marginTop) + 6 : 0) - parseFloat(cs.paddingBottom);
  const w = l.clientWidth;
  const [a, b, c, d, hl, all, eixo] = S._lsc;
  l.innerHTML = scatterSVG(a, b, c, d, {
    w,
    h: Math.max(fichas ? 190 : 260, avail - 4),
    hl,
    labels: true,
    shown: new Set(),
    all,
    eixo,
  });
}
