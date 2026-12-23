/* Lê os CSV da pasta «dados», que saem dos notebooks da análise, e prepara-os para a aplicação */
const PASTA = '../dados/';
/* Transforma o texto de um CSV numa lista de objetos, um por linha */
function leCsv(texto) {
  const linhas = [];
  let linha = [],
    campo = '',
    aspas = false;
  const t = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) {
      if (c !== '"') campo += c;
      else if (t[i + 1] === '"') {
        campo += '"';
        i++;
      } else aspas = false;
    } else if (c === '"') aspas = true;
    else if (c === ',') {
      linha.push(campo);
      campo = '';
    } else if (c === '\n') {
      linha.push(campo);
      linhas.push(linha);
      linha = [];
      campo = '';
    } else if (c !== '\r') campo += c;
  }
  if (campo || linha.length) linhas.push([...linha, campo]);
  const nomes = linhas.shift();
  return linhas.map((l) => Object.fromEntries(nomes.map((n, k) => [n, l[k]])));
}
async function buscaCsv(f) {
  const r = await fetch(PASTA + f, { cache: 'no-cache' });
  if (!r.ok) throw new Error(f);
  return leCsv(await r.text());
}
const num = (x) => (x == null || x === '' ? null : +x);
const num6 = (x) => (num(x) == null ? null : +(+x).toFixed(6));
const txt = (x) => x || null;

/* Função de cada jogador, a partir da subposição do Transfermarkt. É a atual (2026) e não a da época 2024-25. */
const FUNCAO = {
  'Centre-Back': 'Central',
  'Left-Back': 'Lateral',
  'Right-Back': 'Lateral',
  'Defensive Midfield': 'Médio defensivo',
  'Central Midfield': 'Médio centro',
  'Attacking Midfield': 'Médio ofensivo',
  'Left Midfield': 'Médio ala',
  'Right Midfield': 'Médio ala',
  'Left Winger': 'Extremo',
  'Right Winger': 'Extremo',
  'Second Striker': 'Segundo avançado',
  'Centre-Forward': 'Ponta de lança',
};
/* Cada posição só aceita as suas funções. Quando as duas fontes não concordam, o jogador fica sem função.
   Os defesas que o Transfermarkt dá como médios ala são os alas das equipas com três centrais: contam como laterais. */
const FUNCOES_DA_POSICAO = {
  DF: ['Central', 'Lateral'],
  MF: ['Médio defensivo', 'Médio centro', 'Médio ofensivo'],
  FW: ['Extremo', 'Segundo avançado', 'Ponta de lança'],
  GK: [],
};
function funcaoDe(pos, subposicao) {
  let f = FUNCAO[subposicao];
  if (pos === 'DF' && f === 'Médio ala') f = 'Lateral';
  return FUNCOES_DA_POSICAO[pos].includes(f) ? f : null;
}

/* Métricas e pesos de cada posição. As de volume (jogos, titularidades e minutos) têm peso 0 e ficam de fora. */
function leMetricas(pesos) {
  const m = {};
  for (const p of pesos) {
    if (!(+p.peso_metrica_padrao > 0)) continue;
    (m[p.posicao] = m[p.posicao] || []).push({
      k: (p.posicao === 'GK' ? 'gk_' : '') + p.metrica,
      label: p.nome.replace(' por 90', '').replace(' (Mis + Dis)', ''),
      fam: p.familia,
      w: num6(p.peso_metrica_padrao),
      inv: p.sentido === '-',
      rate: p.tipo !== 'por 90',
    });
  }
  return m;
}
function leJogador(j, tot, metricas) {
  const o = {
    id: j.id_jogador,
    name: j.jogador,
    club: j.clube_principal,
    pos: j.posicao_principal,
    func: funcaoDe(j.posicao_principal, j.tm_subposicao),
    age: num(j.idade),
    mp: num(j.MP),
    starts: num(j.Starts),
    min: num(j.Min),
    gls: num(tot.golos),
    ast: num(tot.assistencias),
    crdy: num(tot.cartoes_amarelos),
    crdr: num(tot.cartoes_vermelhos),
    value: num(j.valor_mercado_eur) == null ? null : +j.valor_mercado_eur / 1e6,
    vdate: txt(j.data_valor),
    motivo: txt(j.motivo_sem_valor),
    foot: txt(j.pe),
    height: num(j.altura_cm),
  };
  for (const { k } of metricas.MF) o[k] = num6(j['v_' + k]);
  for (const { k } of metricas.GK) o[k] = num6(j['gr_v_' + k.slice(3)]);
  return o;
}
async function leDados() {
  const [jogadores, pesos, totais] = await Promise.all(
    ['jogadores_com_indicadores.csv', 'pesos_das_metricas_por_posicao.csv', 'totais_da_epoca.csv'].map(buscaCsv),
  );
  const metricas = leMetricas(pesos);
  const tot = Object.fromEntries(totais.map((t) => [t.id_jogador, t]));
  return { metricas, jogadores: jogadores.map((j) => leJogador(j, tot[j.id_jogador] || {}, metricas)) };
}
