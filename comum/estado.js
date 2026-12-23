/* Estado da aplicação: o que o Rui escolheu, o que está guardado no navegador e os atalhos usados em todo o lado */
const IMG = { R: '../img/pe_direito.png', L: '../img/pe_esquerdo.png', B: '../img/pes_ambos.png' };
/* As métricas, as famílias e os pesos vêm dos CSV da análise (ver scripts/preparar_dados.py) */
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
/* As escolhas passam de separador para separador, mas só enquanto a janela estiver aberta.
   Ao abrir de novo ou ao atualizar (F5), a aplicação começa sem escolhas. */
const PASSA = [
  'onlyNV',
  'pos',
  'func',
  'minMin',
  'cost',
  'top',
  'mets',
  'sel',
  'sort',
  'sort2',
  'ana',
  'ref',
  'detail',
  'o1',
  'o2',
  'o2on',
  'lpts',
];
function guardaEscolhas() {
  const o = { marked: [...S.marked], open: [...S.open] };
  for (const k of PASSA) o[k] = S[k];
  try {
    sessionStorage.setItem('scouting2_escolhas', JSON.stringify(o));
  } catch (e) {}
}
function leEscolhas() {
  S.env = LS.get('env', {});
  S.fic = LS.get('fic', {});
  try {
    const o = JSON.parse(sessionStorage.getItem('scouting2_escolhas'));
    if (!o) return false;
    for (const k of PASSA) if (k in o) S[k] = o[k];
    S.marked = new Set(o.marked);
    S.open = new Set(o.open);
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
