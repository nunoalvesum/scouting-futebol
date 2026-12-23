/* Ficha de cada jogador: métricas escolhidas na Análise e razão escrita pelo Rui */
const fic = (i) => S.fic[D[i].id] || {};
const setFic = (i, o) => {
  S.fic[D[i].id] = { ...fic(i), ...o };
  save();
};
/* Os cartões (E7) aparecem na ficha, a não ser que o Rui os retire na Análise */
const comCartoes = (i) => fic(i).cartoes !== false;
/* O jogador passou pela Análise? Se não, as métricas da ficha são só as dos filtros */
const analisado = (i) => !!(fic(i).visto || fic(i).k || fic(i).obs);
function radarKeys(i) {
  const pos = D[i].pos;
  const g = fic(i).k;
  if (g && g.length) return g.slice(0, 10);
  let k = [...new Set(actK(pos))];
  if (k.length < 6) for (const d of [...DEF[pos], ...CAT[pos].map((m) => m.k)]) if (!k.includes(d) && k.length < 6) k.push(d);
  return k.slice(0, 10);
}
