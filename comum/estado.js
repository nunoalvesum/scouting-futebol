/* Estado da aplicação: o que o Rui escolheu, o que está guardado no navegador e os atalhos usados em todo o lado */
const IMG = { R: '../img/pe_direito.png', L: '../img/pe_esquerdo.png', B: '../img/pes_ambos.png' };
/* As métricas, as famílias e os pesos vêm dos CSV da análise (ver comum/ler_dados.js) */
const MET = {},
  CAT = {};
const DEF = {
  DF: ['Tkl+Int', 'Won', 'PrgP', 'Cmp%', 'Clr'],
  MF: ['PrgP', 'Recov', 'KP', 'PrgC', 'Won', 'Int'],
  FW: ['Gls', 'xG', 'SoT', 'KP', 'Succ', 'PrgR'],
  GK: ['gk_Save%', 'gk_PSxG+/-', 'gk_CS%', 'gk_Stp%', 'gk_#OPA/90', 'gk_Cmp%_stats_keeper_adv'],
};
const POSN = {
  DF: ['Defesa', 'defesas'],
  MF: ['Médio', 'médios'],
  FW: ['Avançado', 'avançados'],
  GK: ['Guarda-redes', 'guarda-redes'],
};
let D = [];
const LIM = { boa: 1800, razoavel: 1350, ref: 900 };
const LS = {
  get(k, d) {
    try {
      const v = localStorage.getItem('scouting2_' + k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('scouting2_' + k, JSON.stringify(v));
    } catch (e) {}
  },
};
window.SC = {
  get rendX() {
    return rendX;
  },
  get pctE() {
    return pctE;
  },
  get S() {
    return S;
  },
  get D() {
    return D;
  },
  get sem() {
    return semelhantes;
  },
  get CAT() {
    return CAT;
  },
  get quota() {
    return quota;
  },
}; // para os testes
const S = {
  onlyNV: false,
  pos: null,
  func: '',
  minMin: 900,
  cost: 100,
  top: 10,
  soTop: false,
  exX: null, // eixos da V2: sem nada é rendimento × custo
  exY: null,
  mets: { DF: [], MF: [], FW: [], GK: [] },
  marked: new Set(),
  env: LS.get('env', {}),
  fic: LS.get('fic', {}),
  sel: null,
  sort: { k: 'rend', d: -1 },
  sort2: null,
  ana: [null, null],
  ref: 1,
  open: new Set(),
  detail: null,
  o1: ['rend', -1],
  o2: ['value', 1],
  o2on: true,
};
/* As escolhas mantêm-se ao mudar de separador e ao atualizar a página (F5), enquanto a janela estiver aberta.
   Numa janela nova, a aplicação começa sem escolhas. */
const PASSA = ['onlyNV', 'pos', 'func', 'minMin', 'cost', 'top', 'soTop', 'exX', 'exY', 'mets', 'sort', 'sort2', 'ref', 'o1', 'o2', 'o2on', 'lpts'];
/* Os jogadores guardam-se pelo código e não pela linha, para não se trocarem se os CSV mudarem */
const codigo = (i) => (i == null ? null : D[i].id);
const linha = (id) => IDX[id] ?? null;
const linhas = (ids) => new Set(ids.map(linha).filter((i) => i != null));
function guardaEscolhas() {
  const o = { marked: [...S.marked].map(codigo), open: [...S.open].map(codigo), ana: S.ana.map(codigo) };
  o.sel = codigo(S.sel);
  o.detail = codigo(S.detail);
  for (const k of PASSA) o[k] = S[k];
  try {
    sessionStorage.setItem('scouting2_escolhas', JSON.stringify(o));
  } catch (e) {}
}
/* Se o que está guardado no navegador estiver estragado, ignora-se em vez de parar a aplicação */
const objeto = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
function leEscolhas() {
  S.env = Object.fromEntries(
    Object.entries(objeto(LS.get('env', {}))).filter(([p, e]) => POSN[p] && Array.isArray(e?.ids) && Array.isArray(e?.mets)),
  );
  S.fic = objeto(LS.get('fic', {}));
  try {
    const o = JSON.parse(sessionStorage.getItem('scouting2_escolhas'));
    if (!o) return false;
    for (const k of PASSA) if (k in o) S[k] = o[k];
    for (const p in S.mets) S.mets[p] = S.mets[p].filter((m) => CAT[p].some((c) => c.k === m.k));
    S.marked = linhas(o.marked);
    S.open = linhas(o.open.slice(-1));
    S.ana = o.ana.map(linha);
    S.sel = linha(o.sel);
    S.detail = linha(o.detail);
    return true;
  } catch (e) {
    return false;
  }
}
/* Só ficam guardadas de vez as listas enviadas e as fichas dos jogadores. */
const save = () => {
  LS.set('env', S.env);
  LS.set('fic', S.fic);
};
const $ = (id) => document.getElementById(id);
const IDX = {};
