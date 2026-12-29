/* Formatação de números, cores dos percentis e textos curtos */
const fmt = (x, d = 1) =>
  x == null || isNaN(x) ? '—' : x.toLocaleString('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d });
const fint = (x) => (x == null ? '—' : Math.round(x).toLocaleString('pt-PT'));
const costV = (t) => (t >= 100 ? Infinity : Math.round(Math.pow(10, -0.7 + (t / 100) * 3) * 10) / 10); // 0.2 .. 200
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function col(p) {
  const a = [242, 140, 140],
    m = [255, 255, 255],
    b = [122, 194, 143];
  const t = p < 50 ? p / 50 : (p - 50) / 50;
  const c = p < 50 ? a.map((v, i) => v + (m[i] - v) * t) : m.map((v, i) => v + (b[i] - v) * t);
  return '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
function bcol(p) {
  let a, b, t;
  if (p >= 50) {
    a = [176, 220, 188];
    b = [60, 160, 95];
    t = (p - 50) / 50;
  } else {
    a = [238, 120, 120];
    b = [245, 175, 170];
    t = p / 50;
  }
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
const ini = (n) =>
  n
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
const amostra = (m) =>
  m >= LIM.boa
    ? ['Boa', '#2C7A57']
    : m >= LIM.razoavel
      ? ['Razoável', '#B7791F']
      : m >= LIM.ref
        ? ['Curta', '#C0392B']
        : ['Muito curta', '#C0392B'];
const footImg = (f) => (f === 'direito' ? IMG.R : f === 'esquerdo' ? IMG.L : f === 'ambos' ? IMG.B : null);
const footTxt = (f) => f || '—';
function toast(t) {
  const e = $('toast');
  e.classList.remove('baixo');
  e.style.top = e.style.left = '';
  e.textContent = t;
  e.style.display = 'block';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.style.display = 'none'), 2600);
}
/* Depois de enviar, o Rui fica onde está e só abre a lista se quiser */
function avisoEnvio(t) {
  toast(t);
  $('toast').insertAdjacentHTML('beforeend', '<a href="../3_lista_curta/lista_curta.html">Ver a lista curta →</a>');
  porBaixoDosBotoes();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => ($('toast').style.display = 'none'), 6000);
}
/* Na Exploração, a confirmação do envio aparece logo por baixo dos botões. Se não couber, fica na barra do topo */
function porBaixoDosBotoes() {
  const b = $('goList'),
    e = $('toast');
  if (!b) return;
  const z = MOB() ? 1 : Z,
    quadro = b.closest('.card').getBoundingClientRect(),
    cabe = (y) => y + e.offsetHeight <= innerHeight / z - 1;
  let topo = quadro.bottom / z + 6;
  if (!cabe(topo)) topo = b.getBoundingClientRect().bottom / z + 3; // em ecrãs baixos, encostado aos botões
  if (quadro.bottom < 60 || !cabe(topo)) return;
  e.classList.add('baixo');
  e.style.top = topo + 'px';
  e.style.left = (quadro.left + quadro.width / 2) / z + 'px';
}

const FPL = {
  Central: 'centrais',
  Lateral: 'laterais',
  'Médio defensivo': 'médios defensivos',
  'Médio centro': 'médios centro',
  'Médio ofensivo': 'médios ofensivos',
  'Médio ala': 'médios ala',
  Extremo: 'extremos',
  'Segundo avançado': 'segundos avançados',
  'Ponta de lança': 'pontas de lança',
};
const posTxt = (i) => (D[i].pos === 'GK' || !D[i].func ? POSN[D[i].pos][0] : D[i].func);
const AVGK =
  'Guarda-redes: a ordem por rendimento é pouco fiável, porque a maior parte do peso está em métricas pouco fiáveis numa só época. Leia os percentis de cada métrica.';
