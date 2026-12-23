/* E2 · Rendimento × custo, com os candidatos assinalados */
const htmlE2 = ({
  lp,
  ptsL,
  R,
  mv,
  mr,
  hl,
  withV,
}) => `<section class="card"><div class="bt btf"><span><em class="vt">E2</em>Rendimento × custo</span><span class="lpt">Pontos:${[
  ['all', 'Todos'],
  ['filt', 'Dentro dos filtros'],
  ['cand', 'Só candidatos'],
]
  .map(([v, t]) => `<button data-lp="${v}" class="${lp === v ? 'on' : ''}">${t}</button>`)
  .join(
    '',
  )}</span></div><div id="lsc">${scatterSVG(ptsL, R, mv, mr, { w: 600, h: 430, hl, labels: true, shown: new Set(), all: lp === 'cand' ? withV : null })}</div>
 <div class="sleg"><span><i style="background:#2547A8"></i>Candidatos</span><span><i style="background:#C9D0D8"></i>${lp === 'all' ? 'Outros ' + POSN[S.pos][1] : 'Restantes filtrados'}</span><span><i style="border:3px solid #F5C518"></i>Em visualização</span><span>tracejado: medianas ${lp === 'all' ? 'da posição' : 'dos filtrados'}</span></div></section>`;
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
  const H = Math.max(380, innerHeight / Z - top - 16);
  row.style.height = H + 'px';
  const card = l.parentNode;
  const leg = card.querySelector('.sleg');
  const cs = getComputedStyle(card);
  const avail =
    card.clientHeight - (l.offsetTop - card.offsetTop) - (leg ? leg.offsetHeight + 10 : 0) - parseFloat(cs.paddingBottom);
  const w = l.clientWidth;
  const [a, b, c, d, hl, all] = S._lsc;
  l.innerHTML = scatterSVG(a, b, c, d, { w, h: Math.max(260, avail - 4), hl, labels: true, shown: new Set(), all });
}
