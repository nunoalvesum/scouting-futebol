/* V2 · Rendimento × custo: gráfico, cartão do jogador selecionado e aviso dos que não têm valor */
const nvCount = (F, W) => F.length - W.length;
function renderV2({ F, keys, R, withV, mv, mr, shown }) {
  $('sInfo').textContent = withV.length + ' ' + POSN[S.pos][1] + ' com valor';
  // o cartão vem antes, porque o espaço que ocupa conta para a altura do gráfico
  $('selCard').innerHTML =
    S.sel != null && D[S.sel].pos === S.pos
      ? `<div class="pc2"><div class="av m" style="width:26px;height:26px;font-size:10px">${ini(D[S.sel].name)}</div><div class="quem" title="${esc(D[S.sel].name)} · ${esc(D[S.sel].club)}"><b>${esc(D[S.sel].name)}</b><span>${esc(D[S.sel].club)}</span><span>${D[S.sel].age} anos</span></div><div class="st"><div><i>${fint(D[S.sel].min)}</i>min</div><div><i>${D[S.sel].value == null ? '—' : fmt(D[S.sel].value) + ' M€'}</i>valor</div><div><i style="color:#14532D">${rend(S.sel) ?? '—'}</i>rend.</div></div></div>`
      : '';
  const sct = $('scatter').getBoundingClientRect().top / Z + window.scrollY / Z;
  const tH = document.querySelector('.lcol>.card').getBoundingClientRect().height / Z;
  const sh = Math.round(
    Math.max(
      280,
      Math.min(
        460,
        window.innerHeight / Z - sct - (nvCount(F, withV) ? 92 : 52),
        tH -
          (sct - document.querySelector('.row2').getBoundingClientRect().top / Z - window.scrollY / Z) -
          (nvCount(F, withV) ? 92 : 52),
      ),
    ),
  );
  $('scatter').innerHTML = !keys.length
    ? '<div class="empty">Sem métricas ativas não há rendimento.<br>Abra os filtros e escolha pelo menos uma métrica.</div>'
    : scatterSVG(withV, R, mv, mr, { w: MOB() ? 380 : 540, h: MOB() ? 340 : sh, shown: new Set(shown), interactive: true });
  const nv = F.length - withV.length;
  $('noVal').style.display = nv ? 'block' : 'none';
  $('noVal').innerHTML =
    `${nv} ${POSN[S.pos][1]} sem valor de mercado não aparecem no gráfico · <a href="#" id="nvL" style="color:#2547A8;font-weight:700;text-decoration:none">${S.onlyNV ? 'Ver todos' : 'Ver lista'}</a>`;
  requestAnimationFrame(() => {
    const tc = document.querySelector('.lcol>.card');
    if (tc) $('scCard').style.minHeight = MOB() ? '0' : tc.offsetHeight + 'px';
  });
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
