/* Arranque de cada página: lê os dados e as escolhas feitas nos outros separadores, liga os botões e desenha as vistas */
/* Sem posição escolhida, mostra só o aviso para a escolher */
const semPos = () => {
  document.body.classList.toggle('sempos', !S.pos);
  return !S.pos;
};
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
/* Cada vista tem o seu .html. Os que têm lugar fixo na página entram no sítio marcado com data-vista;
   os que dependem do jogador são moldes, com {{nome}} nos sítios que o .js preenche. */
const MOLDES = {};
async function buscaHtml(f) {
  const r = await fetch(f);
  if (!r.ok) throw new Error(f);
  return (await r.text()).trimEnd();
}
async function juntaVistas(moldes) {
  const lugares = [...document.querySelectorAll('[data-vista]')];
  const [vistas, textos] = await Promise.all([
    Promise.all(lugares.map((e) => buscaHtml(e.dataset.vista))),
    Promise.all(moldes.map(buscaHtml)),
  ]);
  lugares.forEach((e, k) => (e.outerHTML = vistas[k]));
  moldes.forEach((f, k) => (MOLDES[f] = textos[k]));
}
const molde = (f, v = {}) => MOLDES[f].replace(/\{\{(\w+)\}\}/g, (_, n) => v[n] ?? '');
const avisoPagina = (t) => document.body.insertAdjacentHTML('beforeend', `<div class="toast" style="display:block">${t}</div>`);
/* Cada separador chama esta função no fim do seu ficheiro, com o que é preciso ligar e desenhar */
async function arrancar({ moldes = [], ligar, mostrar, primeiraVez }) {
  const j = window.DADOS;
  if (!j) {
    avisoPagina('Não foi possível carregar os dados (dados/dados.js).');
    return;
  }
  try {
    await juntaVistas(moldes);
  } catch (e) {
    avisoPagina(
      location.protocol === 'file:'
        ? 'Abra a aplicação com o Live Server do VS Code («Go Live») ou pelo site. Com duplo clique o navegador não deixa juntar as vistas.'
        : 'Não foi possível carregar uma das vistas: ' + e.message,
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
  const nav = performance.getEntriesByType('navigation')[0];
  const continua = !(nav && nav.type === 'reload') && leEscolhas();
  ligar();
  ligarDica();
  mostrar();
  if (!continua && primeiraVez) primeiraVez();
  // carregar no separador onde já se está não faz nada
  document.querySelector('.tabs a.on').addEventListener('click', (e) => e.preventDefault());
  window.addEventListener('pagehide', guardaEscolhas);
  // botão «retroceder» do navegador
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && leEscolhas()) mostrar();
  });
}
