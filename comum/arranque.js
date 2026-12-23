/* Arranque: lê os dados, liga os botões e mostra o separador escolhido. É o último ficheiro a carregar */
function route() {
  const v = (location.hash || '#exploracao').slice(1);
  const ok = ['exploracao', 'analise', 'lista'].includes(v) ? v : 'exploracao';
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.v === ok));
  document.querySelectorAll('.view').forEach((x) => x.classList.toggle('on', x.id === 'v-' + ok));
  if (ok === 'exploracao') renderExplore();
  else if (ok === 'analise') renderAnalise();
  else {
    if (!S.pos) {
      const u = Object.entries(S.env).sort((a, b) => (a[1].data < b[1].data ? 1 : -1))[0];
      if (u) S.pos = u[0];
    }
    renderLista();
  }
}
function rerender() {
  save();
  route();
}
/* Caixa com o nome do jogador ao passar por um ponto (V2 e E2) */
function ligarDica() {
  const tip = $('tip');
  document.addEventListener('mousemove', (e) => {
    const p = e.target.closest && e.target.closest('.pt');
    if (!p) {
      tip.style.display = 'none';
      return;
    }
    const i = +p.dataset.i,
      r = D[i];
    tip.innerHTML = `<b>${esc(r.name)}</b> · ${esc(r.club)}<br>${r.age} anos · ${fint(r.min)} min · ${r.value == null ? '—' : fmt(r.value) + ' M€'}<br>Rendimento ${rend(i) ?? '—'}${S.marked.has(i) ? ' · marcado' : ''}`;
    tip.style.display = 'block';
    tip.style.left = e.clientX / Z + 14 + 'px';
    tip.style.top = e.clientY / Z + 14 + 'px';
  });
}
function ligarTudo() {
  ligarExploracao();
  ligarAnalise();
  ligarLista();
  ligarDica();
  window.addEventListener('hashchange', () => {
    route();
    window.scrollTo(0, 0);
  });
}
function init() {
  const j = window.DADOS;
  if (!j) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="toast" style="display:block">Não foi possível carregar os dados (dados/dados.js).</div>',
    );
    return;
  }
  D = j.rows.map((r) => {
    const o = {};
    j.cols.forEach((c, k) => (o[c] = r[k]));
    return o;
  });
  D.forEach((r, i) => (IDX[r.id] = i));
  for (const p in j.metricas) {
    CAT[p] = j.metricas[p];
    WB[p] = {};
    FB[p] = {};
    for (const m of CAT[p]) {
      MET[m.k] = m;
      WB[p][m.k] = m.w;
      FB[p][m.fam] = (FB[p][m.fam] || 0) + m.w;
    }
  }
  ligarTudo();
  route();
  if ((location.hash || '#exploracao') === '#exploracao') window.abrirFiltros(true);
}
window.addEventListener('resize', () => {
  if (location.hash === '#lista') requestAnimationFrame(fitDR);
  if (location.hash === '#analise') {
    requestAnimationFrame(() => {
      fitRadar();
    });
  }
});
['renderExplore', 'renderAnalise', 'renderLista'].forEach((n) => {
  const f = window[n];
  window[n] = function () {
    const r = f.apply(this, arguments);
    chkScr();
    return r;
  };
});
{
  const f = window.renderExplore;
  window.renderExplore = function () {
    const r = f.apply(this, arguments);
    fitML();
    return r;
  };
}
{
  const f = window.renderLista;
  window.renderLista = function () {
    const r = comCopia(() => f.apply(this, arguments));
    requestAnimationFrame(() => {
      comCopia(fitLSC);
      chkScr();
    });
    return r;
  };
}
window.addEventListener('resize', () => {
  if (location.hash === '#lista') requestAnimationFrame(() => comCopia(fitLSC));
});
init();
