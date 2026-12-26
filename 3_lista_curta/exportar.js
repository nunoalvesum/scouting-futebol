/* Exportação em PDF: uma folha por jogador, com a ficha completa (E3 a E7).
   Abre a janela de impressão do navegador, onde se escolhe «Guardar como PDF». O aspeto das folhas está em pdf.css. */
const expIcon = (c = '#fff') =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
/* A ficha de um jogador, pronta para uma folha */
function folha(i, varios) {
  const html = detailHTML(i).replace('<div id="dRadar"></div>', () => `<div class="radar">${radarSVG(...S._dr, 720, 520)}</div>`);
  const cabe = radarKeys(i).length > 7 ? 0.7 : 0.84; // com muitas métricas encolhe, para caber numa folha
  const nota = `<p class="nota"><b>Ficha preparada por Rui, analista de recrutamento, para a reunião com Carlos, diretor desportivo.</b> ${comoSeChegou().replace(/<\/?b>/g, '')} O valor de mercado é uma estimativa da Transfermarkt e não inclui salários nem comissões. Estatísticas da época 2024/25, FBref.${varios ? ' A ordem das fichas não indica preferência.' : ''}</p>`;
  return `<section class="folha" style="--folha: ${cabe}">${html}${nota}</section>`;
}
/* O título da página dá o nome ao ficheiro */
function exportarPDF(ids, nome) {
  const h = document.documentElement;
  const antes = { titulo: document.title, zoom: h.style.zoom, radar: S._dr };
  const el = document.createElement('div');
  el.id = 'folhas';
  el.innerHTML = ids.map((i) => emPosicao(D[i].pos, () => folha(i, ids.length > 1))).join('');
  document.body.appendChild(el);
  S._dr = antes.radar;
  document.title = nome;
  h.style.zoom = 1;
  addEventListener(
    'afterprint',
    () => {
      el.remove();
      document.title = antes.titulo;
      h.style.zoom = antes.zoom;
    },
    { once: true },
  );
  window.print();
}
const exportarFicha = (i) => exportarPDF([i], 'Ficha de ' + D[i].name);
const exportarLista = () =>
  todas
    ? exportarPDF(comListas().flatMap((p) => emPosicao(p, listIdx)), 'Lista curta de todas as posições')
    : exportarPDF(comCopia(listIdx), 'Lista curta de ' + POSN[S.pos][1]);
