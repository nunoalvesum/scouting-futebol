/* V2 · Rendimento × custo: gráfico, cartão do jogador selecionado e aviso dos que não têm valor */
const nvCount = (F, W) => F.length - W.length;
function renderV2({ F, keys, R, withV, mv, mr, shown }) {
  // o cartão vem antes, porque o espaço que ocupa conta para a altura do gráfico
  $('selCard').innerHTML =
    S.sel != null && D[S.sel].pos === S.pos
      ? `<div class="pc2"><div class="av m" style="width:26px;height:26px;font-size:10px">${ini(D[S.sel].name)}</div><div class="quem" title="${esc(D[S.sel].name)} · ${esc(D[S.sel].club)}"><b>${esc(D[S.sel].name)}</b><span>${esc(D[S.sel].club)}</span><span>${D[S.sel].age} anos</span></div><div class="st"><div><i>${fint(D[S.sel].min)}</i>min</div><div><i>${D[S.sel].value == null ? '—' : fmt(D[S.sel].value) + ' M€'}</i>valor</div><div><i>${rend(S.sel) ?? '—'}</i>rend.</div></div></div>`
      : '';
  const nv = F.length - withV.length;
  $('noVal').style.display = nv ? 'block' : 'none';
  $('noVal').innerHTML =
    `${nv} ${POSN[S.pos][1]} sem valor de mercado não aparecem no gráfico · <a href="#" id="nvL" style="color:#F5C518;font-weight:700;text-decoration:none">${S.onlyNV ? 'Ver todos' : 'Ver lista'}</a>`;
  // o gráfico ocupa a altura que sobra no painel, depois do título, da legenda e do aviso
  const painel = $('scCard'),
    fundo = painel.getBoundingClientRect().bottom / Z - parseFloat(getComputedStyle(painel).paddingBottom);
  const baixo = [painel.querySelector('.sleg'), $('noVal')].reduce((s, e) => (e.offsetHeight ? s + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop) : s), 0);
  const sh = Math.floor(Math.max(300, fundo - $('scatter').getBoundingClientRect().top / Z - baixo - 2));
  $('scatter').innerHTML = !keys.length
    ? '<div class="empty">Sem métricas ativas não há rendimento.<br>Abra os filtros e escolha pelo menos uma métrica.</div>'
    : scatterSVG(withV, R, mv, mr, { w: MOB() ? 380 : Math.max(380, $('scatter').clientWidth), h: MOB() ? 340 : sh, shown: new Set(shown), interactive: true, curto: true, escuro: true, destaques: 5 });
  ANIM.pontos($('scatter'));
}
function ligarV2() {
  $('scatter').addEventListener('click', (e) => {
    const p = e.target.closest('.pt');
    if (!p) return;
    const i = +p.dataset.i;
    S.sel = S.sel === i ? null : i;
    renderExplore();
  });
  $('noVal').addEventListener('click', (e) => {
    if (e.target.id !== 'nvL') return;
    e.preventDefault();
    S.onlyNV = !S.onlyNV;
    renderExplore();
  });
}
