/* Animações, iguais nos três separadores.
   As vistas desenham-se de novo sempre que algo muda. Para só se mexer o que mudou, vê-se onde estava cada peça antes
   e depois de desenhar: o que já lá estava desliza até ao sítio novo e só o que é novo entra.
   Quem pediu menos movimento no computador não vê nenhuma. */
const ANIM = (() => {
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const ativa = () => !calma.matches;
  const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const escala = () => (MOB() ? 1 : Z);
  const move = (e, quadros, o) => e.animate(quadros, { duration: 480, easing: SUAVE, fill: 'backwards', ...o });
  let emTransicao = false;

  /* Peças que se seguem de um desenho para o outro: onde estão, que nome têm e como entram */
  const linha = (e, d) => move(e, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { delay: d });
  const salta = (e, d) => move(e, [{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'none' }], { delay: d, duration: 360 });
  const texto = (e) => e.textContent.trim();
  const PECAS = [
    ['#tWork tr[data-i]', (e) => e.dataset.i, linha, 30],
    ['#metList > .f', (e) => e.dataset.k, linha, 60],
    ['#metList > .mvz', texto, linha, 0],
    ['#ctx > .chip', texto, salta, 40],
    ['#selCard > .pc2', texto, salta, 0],
    ['#aCards > .pcard', (e) => texto(e.querySelector('.nm b, span')), linha, 90],
    ['#aTab tbody tr', (e) => texto(e.cells[0]), linha, 40],
    ['#sim > .sr', (e) => e.dataset.sim, linha, 60],
    ['#aMets > span', (e) => e.dataset.tm, salta, 35],
    ['#rlg > span', texto, salta, 60],
    ['.lcards .lc', (e) => e.dataset.open, linha, 80],
    ['.lcards .lpos', texto, linha, 80],
    ['.st, .dcard .warn', (e) => texto(e).slice(0, 40), linha, 40],
  ];
  /* Percurso: chama fn(peça, chave) em cada peça à vista. Muitas linhas ao mesmo tempo não se animam, para não pesar */
  function percorre(fn) {
    PECAS.forEach(([sel, chave, entra, passo], g) => {
      const es = document.querySelectorAll(sel);
      let n = 0;
      for (const e of es) {
        const r = e.getBoundingClientRect();
        if (!r.width || r.top > innerHeight + 200 || r.bottom < -200) continue;
        fn(e, g + '|' + chave(e), r, entra, Math.min(n++, 14) * passo);
      }
    });
  }
  const barras = () =>
    [...document.querySelectorAll('.bf, .sb > div, .hist > i')].map((e, n) => {
      const dono = e.closest('[data-k], [data-sim], .cd, .dcard');
      const nome = e.closest('.mt')?.querySelector('.mr span')?.textContent ?? [...e.parentNode.children].indexOf(e);
      const quem = dono?.dataset.k ?? dono?.dataset.sim ?? texto(dono?.querySelector('b') ?? document.body).slice(0, 40);
      return [e, quem + '|' + nome, e.matches('.hist > i') ? 'height' : 'width', n];
    });
  const numeros = () => [...document.querySelectorAll('#kpis .k b, #inVer, .lnums b, .stt i, .cdv b')];

  function retrato() {
    const f = { pecas: new Map(), cores: new Map(), barras: new Map(), nums: numeros().map(texto) };
    percorre((e, c, r) => {
      f.pecas.set(c, { x: r.left, y: r.top });
      e.querySelectorAll('.pill').forEach((p, j) => f.cores.set(c + '|' + j, p.style.background));
    });
    for (const [e, c, d] of barras()) f.barras.set(c, e.style[d]);
    return f;
  }
  function compara(antes) {
    const s = escala();
    percorre((e, c, r, entra, espera) => {
      const a = antes.pecas.get(c);
      if (!a) return entra(e, espera);
      const dx = (a.x - r.left) / s,
        dy = (a.y - r.top) / s;
      if (!emTransicao && Math.hypot(dx, dy) > 2) move(e, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 560 });
      e.querySelectorAll('.pill').forEach((p, j) => {
        const cor = antes.cores.get(c + '|' + j);
        if (cor && cor !== p.style.background) move(p, [{ background: cor }, { background: p.style.background }], { duration: 600 });
      });
    });
    for (const [e, c, d, n] of barras()) {
      const era = antes.barras.get(c),
        fica = e.style[d];
      if (era === fica) continue;
      move(e, [{ [d]: era ?? '0' }, { [d]: fica }], { duration: 750, delay: era == null ? 120 + (n % 12) * 28 : 0 });
    }
    numeros().forEach((e, j) => conta(e, antes.nums[j]));
  }
  /* Um número conta desde o valor que tinha até ao novo */
  function conta(e, antes) {
    const no = [...e.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.data));
    if (!no) return;
    const fim = no.data;
    const m = fim.match(/\d[\d\s.\u00a0\u202f]*(,\d+)?/);
    const valor = (t) => parseFloat(t.replace(/[\s.\u00a0\u202f]/g, '').replace(',', '.'));
    const b = valor(m[0]),
      a = antes && /\d/.test(antes) ? valor(antes.match(/\d[\d\s.\u00a0\u202f]*(,\d+)?/)[0]) : 0;
    if (a === b) return;
    const casas = m[1] ? m[1].length - 1 : 0;
    const resto = /\s$/.test(m[0]) ? ' ' : '';
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 650));
      if (p === 1) return void (no.data = fim);
      no.data = fim.replace(m[0], fmt(a + (b - a) * (1 - (1 - p) ** 3), casas) + resto);
      if (e.isConnected) requestAnimationFrame(passo);
    };
    passo(t0);
  }
  /* Desenha e anima o que mudou */
  function redesenha(fn) {
    if (!ativa()) return fn();
    const antes = retrato();
    fn();
    compara(antes);
  }

  /* Entrada dos quadros de uma página, um a seguir ao outro */
  function entram(seletor, espera = 0) {
    if (!ativa()) return;
    [...document.querySelectorAll(seletor)]
      .filter((e) => e.offsetParent)
      .forEach((e, n) => move(e, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: espera + n * 70 }));
  }

  /* Transição entre dois ecrãs da mesma página: o elemento com o mesmo nome muda de forma de um para o outro */
  function transita(classe, fn) {
    if (!ativa() || !document.startViewTransition || MOB()) return fn();
    const h = document.documentElement;
    h.classList.add(classe);
    emTransicao = true;
    const t = document.startViewTransition(() => {
      fn();
      emTransicao = false;
    });
    t.ready.catch(() => {}); // cliques seguidos saltam a transição anterior
    t.finished.finally(() => h.classList.remove(classe));
  }

  /* Gráfico de dispersão. A posição guarda-se em proporção da área do gráfico, para um ajuste de tamanho não contar como mudança.
     Se for desenhado outra vez a meio, continua de onde ia. */
  const graficos = {};
  function pontos(el) {
    if (!ativa()) return;
    const svg = el.querySelector('svg');
    if (!svg) return;
    const { width: W, height: H } = svg.viewBox.baseVal;
    const aw = W - 66,
      ah = H - 58;
    const cs = [...svg.querySelectorAll('.pt')];
    const novo = new Map(cs.map((c) => [c.dataset.i, [(c.getAttribute('cx') - 52) / aw, (c.getAttribute('cy') - 10) / ah]]));
    const zona = svg.querySelector('.zona');
    const med = zona && [zona.getAttribute('width') / aw, zona.getAttribute('height') / ah];
    const nomes = new Set([...svg.querySelectorAll('.lbl')].map(texto));
    const g = (graficos[el.id] ??= { pts: new Map(), nomes: new Set(), t0: -1e9 });
    const igual = novo.size === g.pts.size && [...novo].every(([i, p]) => g.pts.has(i) && Math.hypot(p[0] - g.pts.get(i)[0], p[1] - g.pts.get(i)[1]) < 0.002);
    const mesmosNomes = nomes.size === g.nomes.size && [...nomes].every((n) => g.nomes.has(n));
    if (!igual || !mesmosNomes) Object.assign(g, { de: igual ? novo : g.pts, deMed: g.med, deNomes: g.nomes, pts: novo, med, nomes, t0: performance.now() });
    const ja = performance.now() - g.t0;
    if (ja < 1500) {
      const anda = (e, q, o) => (move(e, q, o).currentTime = ja);
      for (const c of cs) {
        const p = novo.get(c.dataset.i),
          a = g.de.get(c.dataset.i);
        if (!a) anda(c, [{ opacity: 0, transform: 'translateY(-16px) scale(0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 150 + p[0] * 450 });
        else if (a !== p && (a[0] !== p[0] || a[1] !== p[1]))
          anda(c, [{ transform: `translate(${(a[0] - p[0]) * aw}px, ${(a[1] - p[1]) * ah}px)` }, { transform: 'none' }], { duration: 700 });
      }
      const m0 = g.deMed ?? [0, 0];
      if (med && (m0[0] !== med[0] || m0[1] !== med[1])) {
        anda(zona, [{ width: m0[0] * aw + 'px', height: Math.max(0, m0[1] * ah) + 'px', opacity: g.deMed ? 1 : 0 }, { width: med[0] * aw + 'px', height: med[1] * ah + 'px', opacity: 1 }], { duration: 750 });
        if (g.deMed) {
          svg.querySelectorAll('.medx').forEach((e) => anda(e, [{ transform: `translateX(${(m0[0] - med[0]) * aw}px)` }, { transform: 'none' }], { duration: 750 }));
          svg.querySelectorAll('.medy').forEach((e) => anda(e, [{ transform: `translateY(${(m0[1] - med[1]) * ah}px)` }, { transform: 'none' }], { duration: 750 }));
        } else svg.querySelectorAll('.medx, .medy').forEach((e) => anda(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 350 }));
      }
      svg.querySelectorAll('.lbl').forEach((e) => {
        if (!g.deNomes.has(texto(e))) anda(e, [{ opacity: 0, transform: 'translateY(8px) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: g.de.size ? 60 : 650 });
      });
    }
    const anel = svg.querySelector('.anel');
    const chave = anel?.dataset.i;
    if (anel && chave !== g.anel) move(anel, [{ opacity: 0, transform: 'scale(2.4)' }, { opacity: 1, transform: 'none' }], { duration: 480 });
    g.anel = chave;
  }

  /* Radar: abre a partir do centro e, quando muda um jogador ou uma métrica, passa de uma forma para a outra */
  const radares = {};
  function radar(el, [keys, series, media], w, h) {
    const alvo = [...series.map(([v]) => v), ...(media ? [media] : [])].map((v) => Object.fromEntries(keys.map((k, i) => [k, v[i]])));
    const papel = [...series.map((_, j) => 's' + j), ...(media ? ['m'] : [])];
    const sig = JSON.stringify([keys, alvo, papel]);
    const g = (radares[el.id] ??= { vai: {}, t0: 0, sig: '' });
    const valores = (t) => {
      const p = Math.min(1, Math.max(0, (t - g.t0) / 900));
      const c = 1 - (1 - p) ** 4;
      return [p, papel.map((r, j) => keys.map((k) => (alvo[j][k] == null ? null : (g.de[r]?.[k] ?? 0) * (1 - c) + alvo[j][k] * c)))];
    };
    const desenha = (vs) => {
      el.innerHTML = radarSVG(keys, series.map(([, cor], j) => [vs[j], cor]), media ? vs[series.length] : null, w, h);
    };
    if (!ativa()) return desenha([...series.map(([v]) => v), ...(media ? [media] : [])]);
    if (sig !== g.sig) Object.assign(g, { sig, de: g.vai, t0: performance.now() });
    cancelAnimationFrame(g.rq);
    const passo = (t) => {
      const [p, vs] = valores(t);
      if (!el.isConnected) return;
      desenha(vs);
      g.vai = Object.fromEntries(papel.map((r, j) => [r, Object.fromEntries(keys.map((k, i) => [k, vs[j][i]]))]));
      if (p < 1) g.rq = requestAnimationFrame(passo);
    };
    passo(performance.now());
  }
  const esqueceRadar = (id) => delete radares[id];

  /* A bola com as iniciais voa até um destino, que responde quando ela chega: ao marcar, vai para o botão de enviar;
     ao enviar, vai para o separador da Lista curta */
  function voa(origens, destino = document.querySelector('.tabs a[href*="lista_curta"]')) {
    if (!ativa() || !destino) return;
    const s = escala(),
      d = destino.getBoundingClientRect();
    [...origens].slice(0, 6).forEach((o, n) => {
      const r = o.getBoundingClientRect();
      if (!r.width) return;
      const c = o.cloneNode(true);
      c.className += ' voo';
      Object.assign(c.style, { left: r.left / s + 'px', top: r.top / s + 'px' });
      document.body.appendChild(c);
      const dx = (d.left + d.width / 2 - r.left - r.width / 2) / s,
        dy = (d.top + d.height / 2 - r.top - r.height / 2) / s;
      c.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 60}px) scale(1.25)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0.5 },
        ],
        { duration: 1000, delay: n * 130, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' },
      ).onfinish = () => {
        c.remove();
        destino.animate([{ transform: 'none' }, { transform: destino.offsetWidth > 200 ? 'scale(1.03)' : 'scale(1.18)', background: destino.id === 'goList' ? '#FFF6CF' : '#F5C518', color: '#18212B' }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
      };
    });
  }
  return { ativa, redesenha, entram, transita, pontos, radar, esqueceRadar, voa };
})();
