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
      : `<div class="pcard" style="border-top:3px solid ${c}"><div class="bigav" style="background:${c}">${ini(D[i].name)}</div><div class="nm"><b><em class="vt">V4</em>${esc(D[i].name)}</b><span>${esc(D[i].club)} · ${D[i].age} anos · ${posTxt(i)}</span></div>
 <div class="stt"><div><i>${fint(D[i].min)}</i>min</div><div><i>${D[i].value == null ? '—' : fmt(D[i].value) + ' M€'}</i>valor</div><div><i style="color:#1F6B42">${rend(i) ?? '—'}</i>rend.</div></div>
 <textarea class="rz" data-obs="${i}" placeholder="Razão da escolha (aparece na lista curta)…">${esc(fic(i).obs || '')}</textarea><div class="pick">${S.marked.has(i) ? '<span class="tag" style="background:#2547A8;color:#fff">✓ Marcado</span>' : `<button class="tag" data-mark="${i}" style="border:1px solid #2547A8;color:#2547A8;background:#fff">Marcar</button>`}<button class="swb" data-sw="${slot}">Trocar ▾</button>${slot ? '<button class="swb" data-tira="1" title="Ficar só com o primeiro">Retirar</button>' : ''}<input list="dl" placeholder="Escreva o nome…" data-slot="${slot}" style="display:none"></div></div>`;
  $('aCards').innerHTML =
    pc(a, '#2547A8', 0) +
    (b != null
      ? pc(b, '#8E3FB0', 1)
      : `<div class="pcard pvz"><span>Análise de um só jogador.</span><div class="pick"><button class="swb" data-sw="1">+ Comparar com outro jogador</button><input list="dl" placeholder="Escreva o nome…" data-slot="1" style="display:none"></div></div>`) +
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
    const m = e.target.dataset.mark;
    if (m == null) return;
    S.marked.add(+m);
    save();
    renderAnalise();
  });
}
