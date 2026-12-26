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
    // na Lista curta, o rendimento é o da lista da posição dele, e não o dos filtros da Exploração
    const rv = typeof emPosicao === 'function' ? emPosicao(r.pos, () => rend(i)) : rend(i);
    tip.innerHTML = `<b>${esc(r.name)}</b> · ${esc(r.club)}<br>${r.age} anos · ${fint(r.min)} min · ${r.value == null ? '—' : fmt(r.value) + ' M€'}<br>Rendimento ${rv ?? '—'}${S.marked.has(i) ? ' · marcado' : ''}`;
    tip.style.display = 'block';
    tip.style.left = e.clientX / Z + 14 + 'px';
    tip.style.top = e.clientY / Z + 14 + 'px';
  });
}
/* Cada vista tem o seu .html. Os que têm lugar fixo na página entram no sítio marcado com data-vista;
   os que dependem do jogador são moldes, com {{nome}} nos sítios que o .js preenche. */
const MOLDES = {};
async function buscaHtml(f) {
  const r = await fetch(f, { cache: 'no-cache' });
  if (!r.ok) throw new Error(f);
  return (await r.text()).trimEnd();
}
/* O que já foi lido (dados e .html das vistas) fica em memória enquanto a janela está aberta, para mudar de separador
   sem esperar. Ao atualizar a página (F5), volta-se a ler tudo dos ficheiros. */
const MEMORIA = {
  le(k) {
    try {
      return JSON.parse(sessionStorage.getItem('scouting2_' + k));
    } catch (e) {
      return null;
    }
  },
  guarda(k, v) {
    try {
      sessionStorage.setItem('scouting2_' + k, JSON.stringify(v));
    } catch (e) {}
  },
  esquece() {
    for (const k of ['dados', 'html']) sessionStorage.removeItem('scouting2_' + k);
  },
};
/* Os jogadores guardam-se em linhas, sem repetir o nome das colunas, para ocupar menos espaço */
function guardaDados({ metricas, jogadores }) {
  const cols = Object.keys(jogadores[0]);
  MEMORIA.guarda('dados', { metricas, cols, linhas: jogadores.map((r) => cols.map((c) => r[c])) });
}
function dadosEmMemoria() {
  const m = MEMORIA.le('dados');
  return m && { metricas: m.metricas, jogadores: m.linhas.map((l) => Object.fromEntries(m.cols.map((c, k) => [c, l[k]]))) };
}
/* Põe cada vista no seu lugar */
function juntaVistas(moldes, html) {
  document.querySelectorAll('[data-vista]').forEach((e) => (e.outerHTML = html[e.dataset.vista]));
  for (const f of moldes) MOLDES[f] = html[f];
}
const molde = (f, v = {}) => MOLDES[f].replace(/\{\{(\w+)\}\}/g, (_, n) => v[n] ?? '');
const avisoPagina = (t) => document.body.insertAdjacentHTML('beforeend', `<div class="toast" style="display:block">${t}</div>`);
/* Cada separador chama esta função no fim do seu ficheiro, com o que é preciso ligar e desenhar */
async function arrancar({ moldes = [], ligar, mostrar }) {
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'reload') MEMORIA.esquece();
  const html = MEMORIA.le('html') || {};
  const faltam = [...[...document.querySelectorAll('[data-vista]')].map((e) => e.dataset.vista), ...moldes].filter(
    (f) => !html[f],
  );
  let j = dadosEmMemoria();
  const leu = !j;
  if (leu || faltam.length) {
    try {
      const [d, textos] = await Promise.all([j || leDados(), Promise.all(faltam.map(buscaHtml))]);
      j = d;
      faltam.forEach((f, k) => (html[f] = textos[k]));
    } catch (e) {
      avisoPagina(
        location.protocol === 'file:'
          ? 'Com duplo clique o navegador não deixa ler os dados. Abra a aplicação com o ficheiro abrir_app_no_edge.bat, pelo VS Code ou pelo site.'
          : 'Não foi possível carregar um ficheiro: ' + e.message,
      );
      return;
    }
  }
  juntaVistas(moldes, html);
  D = j.jogadores;
  D.forEach((r, i) => (IDX[r.id] = i));
  for (const p in j.metricas) {
    CAT[p] = j.metricas[p];
    WB[p] = {};
    for (const m of CAT[p]) {
      MET[m.k] = m;
      WB[p][m.k] = m.w;
    }
  }
  leEscolhas();
  ligar();
  ligarDica();
  mostrar();
  // carregar no separador onde já se está não faz nada
  document.querySelector('.tabs a.on').addEventListener('click', (e) => e.preventDefault());
  window.addEventListener('pagehide', guardaEscolhas);
  // guarda no fim, para não atrasar o que se vê
  if (faltam.length) MEMORIA.guarda('html', html);
  if (leu) setTimeout(() => guardaDados(j), 50);
  // botão «retroceder» do navegador
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && leEscolhas()) mostrar();
  });
}
