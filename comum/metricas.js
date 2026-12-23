/* Nomes curtos das métricas, célula com o percentil (V3 e V6) e barra de percentil (lista curta) */
function short(k) {
  const s = {
    Gls: 'Golos',
    PK: 'Penáltis',
    xG: 'xG',
    npxG: 'npxG',
    Sh: 'Remates',
    SoT: 'Rem. bal.',
    'SoT%': '% Rem. bal.',
    'G/Sh': 'Gol/rem.',
    'Att Pen': 'Toques área',
    Ast: 'Assist.',
    'G+A': 'G+A',
    xAG: 'xAG',
    KP: 'Passes rem.',
    PPA: 'Passes área',
    CrsPA: 'Cruz. área',
    TB: 'Profund.',
    SCA90: 'Aç. remate',
    GCA90: 'Aç. golo',
    PKwon: 'Pen. ganhos',
    PrgP: 'Passes prog.',
    '1/3': 'Últ. terço',
    PrgC: 'Cond. prog.',
    CPA: 'Cond. área',
    PrgR: 'Rec. prog.',
    'Cmp%': '% Passe',
    Succ: 'Dribles',
    'Succ%': '% Dribles',
    'Mis+Dis': 'Perdas',
    'Tkl+Int': 'Des.+int.',
    TklW: 'Desarmes',
    Int: 'Interc.',
    'Tkl%': '% Desarme',
    Recov: 'Recup.',
    Blocks: 'Bloq.',
    Clr: 'Alívios',
    Won: 'Aéreos',
    'Won%': '% Aéreos',
    CrdY: 'Amarelos',
    CrdR: 'Vermelhos',
    gk_GA90: 'Sofridos',
    gk_Saves: 'Defesas',
    'gk_Save%': '% Def.',
    'gk_CS%': '% s/ sofrer',
    gk_PKsv: 'Pen. def.',
    gk_PSxG: 'PSxG',
    'gk_PSxG+/-': 'Evitados',
    'gk_Cmp%_stats_keeper_adv': '% Longos',
    'gk_Stp%': '% Cruz.',
    'gk_#OPA/90': 'Fora área',
  };
  return s[k] || k;
}
function cell(i, k) {
  const p = pct(i, k);
  const v = D[i][k];
  if (p == null) return `<td><div class="pill na"><b>—</b></div></td>`;
  return `<td><div class="pill" style="background:${col(p)}"><b>${p}</b><span>${fmt(v, MET[k].rate ? 1 : 2)}</span></div></td>`;
}
function bar(p, m) {
  if (p == null) return `<div class="bw"></div>`;
  return `<div class="bw"><div class="bf" style="width:${p}%;background:${bcol(p)}"></div>${m != null ? `<div class="mid" style="left:${m}%"></div>` : ''}</div>`;
}
