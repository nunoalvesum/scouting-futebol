/* Separador Análise: escolhe os jogadores e entrega-os às vistas V4, V5, V6 e V7 */
/* Quem entra pela barra do topo com mais de dois marcados, sem ter escolhido o par, vê o mesmo pedido que está no botão da Exploração */
function faltaPar() {
  const [a] = S.ana;
  if (a != null && D[a].pos === S.pos) return false;
  return [...S.marked].filter((i) => D[i].pos === S.pos).length > 2;
}
function renderAnalise() {
  const falta = !!S.pos && faltaPar();
  document.querySelector('.ini').textContent = falta
    ? 'Escolha só dois jogadores para analisar. Na Exploração, deixe marcados um ou dois.'
    : 'Escolha primeiro a posição, nos filtros da Exploração.';
  if (falta) document.body.classList.add('sempos');
  else if (!semPos()) renderVistas();
  chkScr();
}
function renderVistas() {
  const [a, b] = anaPair();
  if (a == null) {
    $('aCards').innerHTML = '<div class="empty card">Sem jogadores nesta posição.</div>';
    return;
  }
  for (const i of [a, b]) if (i != null && !fic(i).visto) setFic(i, { visto: true });
  const keys = radarKeys(a);
  const P = pool(S.pos);
  $('aTitle').textContent = `Análise · ${D[a].name}${b != null ? ' e ' + D[b].name : ''}`;
  $('aSub').textContent = `Percentis face aos ${POSN[S.pos][1]} com ≥ ${fint(S.minMin)} min · época 2024/25`;
  document.querySelectorAll('#refSeg button').forEach((x) => x.classList.toggle('on', +x.dataset.r === S.ref));
  const va = keys.map((k) => pct(a, k)),
    vb = b != null ? keys.map((k) => pct(b, k)) : null,
    mean = keys.map((k) => meanPct(S.pos, k));
  renderV4({ a, b, P });
  renderV5({ a, b, keys, va, vb, mean });
  renderV6({ a, b, keys, va, vb });
  renderV7({ a });
  requestAnimationFrame(fitRadar);
}
function ligarAnalise() {
  ligarV4();
  ligarV5();
  ligarV7();
}
window.addEventListener('resize', () => requestAnimationFrame(fitRadar));
arrancar({
  moldes: ['V4_jogadores/V4_cartao.html', 'V4_jogadores/V4_sem_comparacao.html'],
  ligar: ligarAnalise,
  mostrar: renderAnalise,
});
