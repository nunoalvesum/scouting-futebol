/* Ficha de cada jogador: métricas escolhidas na Análise e razão escrita pelo Rui */
const fic = (i) => S.fic[D[i].id] || {};
const setFic = (i, o) => {
  S.fic[D[i].id] = { ...fic(i), ...o };
  save();
};
/* Os cartões (E7) só aparecem na ficha se o Rui os acrescentar na Análise */
const comCartoes = (i) => fic(i).cartoes === true;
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
/* As métricas que o Rui acrescenta na Análise vão para as informações adicionais da ficha (E7), e não para o radar e as barras.
   Se restassem menos de três para o radar, ficam todas juntas. */
function adicionais(i) {
  const k = radarKeys(i);
  const m = (fic(i).mais || []).filter((x) => k.includes(x));
  return k.length - m.length < 3 ? [] : m;
}
const fichaKeys = (i) => radarKeys(i).filter((k) => !adicionais(i).includes(k));
/* Ao enviar, guarda-se uma cópia dos filtros e dos pesos. Tudo na lista curta é calculado com essa cópia, mesmo que o Rui continue a explorar. */
function enviar(ids) {
  S.env[S.pos] = {
    minMin: S.minMin,
    cost: S.cost,
    func: S.func,
    mets: JSON.parse(JSON.stringify(S.mets[S.pos])),
    ids: ids.map((i) => D[i].id),
    data: new Date().toISOString(),
  };
  S.open.clear();
  S.detail = null;
  save();
}
/* Na Exploração, os marcados juntam-se aos que já lá estão e a lista passa a usar os filtros atuais. Para tirar alguém, usa-se o × da tabela ou o botão da Lista curta. */
function juntar(ids) {
  const la = (S.env[S.pos]?.ids || []).map((x) => IDX[x]).filter((i) => i != null);
  enviar([...new Set([...la, ...ids])]);
}
/* Tirar da lista também desmarca, para o jogador não voltar a entrar no envio seguinte */
function tirarDaLista(i) {
  const e = S.env[D[i].pos];
  e.ids = e.ids.filter((x) => x !== D[i].id);
  if (S.marked.delete(i)) S.ana = [null, null];
  S.open.delete(i);
  save();
  toast(D[i].name + ' saiu da lista curta.');
}
/* Verdadeiro se os filtros e os pesos atuais forem os mesmos com que a lista foi enviada */
function mesmosCriterios() {
  const e = S.env[S.pos];
  return !e || ['minMin', 'cost', 'func', 'mets'].every((k) => JSON.stringify(e[k]) === JSON.stringify(k === 'mets' ? S.mets[S.pos] : S[k]));
}
const naLista = (i) => !!S.env[D[i].pos]?.ids.includes(D[i].id);
/* Na Análise envia-se um jogador de cada vez: junta-se aos que já lá estão e é avaliado com os filtros da lista.
   Os filtros da lista só mudam na Exploração, em «Atualizar a lista curta». */
function enviarUm(i) {
  const e = S.env[S.pos];
  const iguais = mesmosCriterios();
  S.marked.add(i);
  if (e?.ids.length) {
    if (!naLista(i)) e.ids.push(D[i].id);
    e.data = new Date().toISOString();
    S.open.clear();
    S.detail = null;
    save();
  } else enviar([i]);
  avisoEnvio(`${D[i].name} está na lista curta.` + (iguais || !e?.ids.length ? '' : ' Foi avaliado com os filtros da lista, que são diferentes dos atuais.'));
}
