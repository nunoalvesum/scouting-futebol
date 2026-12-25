/* V4 · Jogadores em análise: um ou dois cartões, com troca de jogador e razão da escolha */
function anaPair() {
  const m = [...S.marked].filter((i) => D[i].pos === S.pos);
  let [a, b] = S.ana;
  if (a != null && D[a].pos !== S.pos) {
    a = null;
    b = null;
  }
  if (b != null && (D[b].pos !== S.pos || b === a)) b = null;
  if (a == null) {
    a = m[0] ?? null;
    b = m[1] ?? null;
  }
  if (a == null) {
    const F = filtered();
    F.sort((x, y) => (rendX(y) ?? 0) - (rendX(x) ?? 0));
    a = F[0] ?? null;
  }
  S.ana = [a, b];
  return [a, b];
}
function renderV4({ a, b, P }) {
  const names = P.idx.map((i) => `<option value="${esc(D[i].name)} · ${esc(D[i].club)}">`).join('');
  const pc = (i, c, slot) =>
    i == null
      ? ''
      : molde('V4_jogadores/V4_cartao.html', {
          cor: c,
          iniciais: ini(D[i].name),
          nome: esc(D[i].name),
          clube: esc(D[i].club),
          idade: D[i].age,
          posicao: posTxt(i),
          minutos: fint(D[i].min),
          valor: D[i].value == null ? '—' : fmt(D[i].value) + ' M€',
          rendimento: rend(i) ?? '—',
          entraram: entraram(i) && ` · ${entraram(i)}`,
          i,
          razao: esc(fic(i).obs || ''),
          marcar: S.marked.has(i)
            ? '<span class="tag" style="background:#2547A8;color:#fff">✓ Marcado</span>'
            : `<button class="tag" data-mark="${i}" style="border:1px solid #2547A8;color:#2547A8;background:#fff">Marcar</button>`,
          enviar: naLista(i)
            ? '<span class="tag nl">✓ Na lista curta</span>'
            : `<button class="swb env" data-env="${i}"${actK(S.pos).length ? '' : ' disabled title="Escolha primeiro pelo menos uma métrica"'}>Enviar para a lista curta</button>`,
          slot,
          retirar: slot ? '<button class="swb" data-tira="1" title="Ficar só com o primeiro">Retirar</button>' : '',
        });
  $('aCards').innerHTML =
    pc(a, '#2547A8', 0) +
    (b != null ? pc(b, '#C2500A', 1) : molde('V4_jogadores/V4_sem_comparacao.html')) +
    `<datalist id="dl">${names}</datalist>`;
}
function ligarV4() {
  $('aCards').addEventListener('change', (e) => {
    const s = e.target.dataset.slot;
    if (s == null) return;
    const v = e.target.value;
    const i = pool(S.pos).idx.find((j) => `${D[j].name} · ${D[j].club}` === v);
    if (i == null) {
      toast('Jogador não encontrado nesta posição.');
      return;
    }
    S.ana[+s] = i;
    renderAnalise();
  });
  $('aCards').addEventListener('input', (e) => {
    const i = e.target.dataset.obs;
    if (i != null) setFic(+i, { obs: e.target.value });
  });
  $('aCards').addEventListener('click', (e) => {
    if (e.target.dataset.tira) {
      S.ana[1] = null;
      renderAnalise();
      return;
    }
    const sw = e.target.dataset.sw;
    if (sw != null) {
      const inp = e.target.parentNode.querySelector('input');
      inp.style.display = 'block';
      e.target.style.display = 'none';
      inp.focus();
      return;
    }
    if (e.target.dataset.env) {
      enviarUm(+e.target.dataset.env);
      renderAnalise();
      return;
    }
    const m = e.target.dataset.mark;
    if (m == null) return;
    S.marked.add(+m);
    save();
    renderAnalise();
  });
}
