/* V2 · Rendimento × custo, ou duas métricas à escolha: gráfico, cartão do jogador selecionado e aviso dos que não têm valor */
function renderV2({ F, keys, R, withV, mv, mr, shown }) {
  // o cartão vem antes, porque o espaço que ocupa conta para a altura do gráfico
  $('selCard').innerHTML =
    S.sel != null && D[S.sel].pos === S.pos
      ? `<div class="pc2"><div class="av m" style="width:26px;height:26px;font-size:10px">${ini(D[S.sel].name)}</div><div class="quem" title="${esc(D[S.sel].name)} · ${esc(D[S.sel].club)}"><b>${esc(D[S.sel].name)}</b><span>${esc(D[S.sel].club)}</span><span>${D[S.sel].age} anos</span></div><div class="st"><div><i>${fint(D[S.sel].min)}</i>min</div><div><i>${D[S.sel].value == null ? '—' : fmt(D[S.sel].value) + ' M€'}</i>valor</div><div><i style="color:#14532D">${rend(S.sel) ?? '—'}</i>rend.</div></div></div>`
      : '';
  // eixos: rendimento × custo por defeito, ou duas das métricas escolhidas nos filtros
  if (S.exX && !keys.includes(S.exX)) S.exX = null;
  if (S.exY && !keys.includes(S.exY)) S.exY = null;
  const lista = (id, titulo, base) => {
    const item = (k, n) =>
      `<button data-k="${k}"${(S[id] || '') === k ? ' class="on"' : ''}${k && k === S[id === 'exY' ? 'exX' : 'exY'] ? ' disabled' : ''}>${esc(n)}</button>`;
    $(id).innerHTML = `<i>${titulo}</i>` + item('', base) + '<hr>' + keys.map((k) => item(k, MET[k].label)).join('');
  };
  lista('exY', 'Eixo vertical', 'Rendimento');
  lista('exX', 'Eixo horizontal', 'Custo');
  const livre = S.exX || S.exY;
  $('tY').textContent = S.exY ? short(S.exY) : 'Rendimento';
  $('tX').textContent = S.exX ? short(S.exX) : 'custo';
  $('tY').disabled = $('tX').disabled = !keys.length;
  if (livre) {
    withV = F.filter((i) => (S.exX ? D[i][S.exX] : D[i].value) != null && (!S.exY || D[i][S.exY] != null));
    mv = median(withV.map((i) => (S.exX ? D[i][S.exX] : D[i].value)));
    mr = median(withV.map((i) => (S.exY ? D[i][S.exY] : R[i])));
  }
  const semV = F.filter((i) => D[i].value == null).length,
    nv = S.exX && !S.onlyNV ? 0 : semV; // com uma métrica na horizontal, os sem valor também aparecem
  // só os da tabela, se o Rui escolher. As medianas, a zona verde e a escala continuam a ser as de todos os filtrados
  const cabe = S.top !== 'all' && keys.length && withV.length,
    so = cabe && S.soTop;
  $('ptV').style.display = cabe ? '' : 'none';
  $('ptV').lastElementChild.textContent = 'Top ' + S.top;
  document.querySelectorAll('[data-tv]').forEach((b) => b.classList.toggle('on', (b.dataset.tv === '1') === !!so));
  $('lgR').style.display = so ? 'none' : '';
  const pts = so ? withV.filter((i) => shown.includes(i) || S.marked.has(i) || S.sel === i) : withV;
  $('noVal').style.display = nv ? 'block' : 'none';
  $('noVal').innerHTML =
    `${nv} ${POSN[S.pos][1]} sem valor de mercado${S.exX ? '' : ' não aparecem no gráfico'} · <a href="#" id="nvL" style="color:#2547A8;font-weight:700;text-decoration:none">${S.onlyNV ? 'Ver todos' : 'Ver lista'}</a>`;
  const desenha = (h) =>
    ($('scatter').innerHTML = !keys.length
      ? '<div class="empty">Sem métricas ativas não há rendimento.<br>Abra os filtros e escolha pelo menos uma métrica.</div>'
      : scatterSVG(pts, R, mv, mr, { all: withV, w: MOB() ? 380 : 540, h, shown: new Set(shown), interactive: true, curto: true, exX: S.exX, exY: S.exY }));
  desenha(MOB() ? 340 : 280);
  esticaQuadro(desenha, nv);
  ANIM.pontos($('scatter'));
}
/* No computador, o quadro começa ao lado das três caixas do topo e acaba com a tabela. O gráfico ocupa o que sobra lá dentro */
function esticaQuadro(desenha, nv) {
  const quadro = $('scCard'),
    alto = (e) => e.getBoundingClientRect();
  quadro.style.marginTop = quadro.style.minHeight = '';
  if (MOB()) return;
  const sobe = (alto(document.querySelector('.row2')).top - alto($('kpis')).top) / Z;
  quadro.style.marginTop = -sobe + 'px';
  quadro.style.minHeight = document.querySelector('.lcol>.card').offsetHeight + sobe + 'px';
  if (!$('scatter').querySelector('svg')) return;
  const ultimo = nv ? $('noVal') : quadro.querySelector('.sleg');
  const sobra = (alto(quadro).bottom - alto(ultimo).bottom) / Z - parseFloat(getComputedStyle(quadro).paddingBottom);
  if (sobra > 0) desenha(280 + Math.floor((sobra * 540) / Math.min(540, $('scatter').clientWidth)));
}
function ligarV2() {
  // clicar num nome do título abre a lista desse eixo; escolher, clicar fora ou Esc fecha-a
  const abre = (id) =>
    ['exY', 'exX'].forEach((x) => {
      $(x).hidden = x !== id || !$(x).hidden;
      document.querySelector(`[data-eixo="${x}"]`).setAttribute('aria-expanded', !$(x).hidden);
    });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-eixo]'),
      op = e.target.closest('.eixoL button');
    if (op) {
      S[op.parentElement.id] = op.dataset.k || null;
      abre(null);
      renderExplore();
    } else if (t) abre(t.dataset.eixo);
    else if (!e.target.closest('.eixoL')) abre(null);
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && abre(null));
  $('ptV').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tv]');
    if (!b) return;
    S.soTop = b.dataset.tv === '1';
    renderExplore();
  });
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
