/* Gráfico de dispersão rendimento × custo, usado na V2 (sobre verde) e na E2 (sobre branco) */
const CLARO = { grelha: '#EEF1F4', eixo: '#7A8591', titulo: '#3B4651', nota: '#7A8591', zona: '#E8F4EC', zonaT: '#24734A', med: '#93A0AC', medT: '#7A8591', marca: '#2547A8', marcaT: '#fff', borda: '#fff', anel: '#F5C518' };
/* painel verde da V2: fundo claro, bolas escuras. «fundo» é a cor do painel e tem de ser igual à de V2_painel.css */
const PAINEL = { fundo: '#D0E7D9', grelha: 'rgba(20,60,42,.13)', eixo: '#3A5548', titulo: '#18212B', nota: '#3A5548', zona: '#AED8BF', zonaT: '#0F4630', med: '#9A6B00', medT: '#5F4300', marca: '#F5C518', marcaT: '#18212B', borda: '#fff', anel: '#18212B', bom: '#14613B', resto: '#26352D', texto: '#18212B' };
function scatterSVG(pts, R, mv, mr, o) {
  const W = o.w,
    H = o.h,
    L = 52,
    Rr = 14,
    T = 10,
    B = 48;
  const c = o.painel ? PAINEL : CLARO;
  // o que explica o eixo vai em pequeno, a seguir ao nome
  const nota = (x) => `<tspan font-size="10.5" font-weight="400" fill="${c.nota}">(${x})</tspan>`;
  const vals = (o.all || pts).map((i) => D[i].value);
  const vmin = Math.max(0.05, Math.min(...vals, 1)),
    vmax = Math.max(...vals, 2);
  // os eixos começam e acabam perto dos jogadores à vista, para os pontos ocuparem a área toda
  const x0 = Math.log10(vmin * 0.9),
    x1 = Math.log10(vmax * 1.12);
  const rs = (o.all || pts).map((i) => R[i] ?? 0);
  const y0 = Math.max(0, Math.floor((Math.min(...rs) - 3) / 5) * 5),
    y1 = Math.min(100, Math.max(y0 + 40, Math.ceil((Math.max(...rs) + 5) / 5) * 5));
  const X = (v) => L + ((Math.log10(v) - x0) / (x1 - x0)) * (W - L - Rr);
  const Y = (r) => T + (1 - (r - y0) / (y1 - y0)) * (H - T - B);
  let s = `<svg width="100%" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">`;
  if (!pts.length)
    return (
      s +
      `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="${c.eixo}" font-size="13">Nenhum jogador com valor nestes filtros</text></svg>`
    );
  const med = mv != null; // com jogadores de várias posições não há medianas nem zona verde
  if (med) s += `<rect class="zona" x="${L}" y="${T}" width="${X(mv) - L}" height="${Y(mr) - T}" fill="${c.zona}" rx="6"/>`;
  // com um intervalo de custo curto, há mais marcas no eixo
  [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, ...(x1 - x0 < 1.1 ? [0.3, 0.7, 1.5, 3, 7, 15, 30, 70, 150] : [])]
    .filter((t) => t >= vmin * 0.9 && t <= vmax * 1.12)
    .forEach((t) => {
      s += `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H - B}" stroke="${c.grelha}"/><text x="${X(t)}" y="${H - B + 16}" text-anchor="${X(t) > W - 34 ? 'end' : 'middle'}" font-size="10.5" fill="${c.eixo}">${fmt(t, t % 1 ? 1 : 0)} M€</text>`;
    });
  [10, 20, 30, 40, 50, 60, 70, 80, 90].filter((t) => t > y0 && t < y1 && (y1 - y0 <= 50 || t % 20 === 0)).forEach((t) => {
    s += `<line x1="${L}" x2="${W - Rr}" y1="${Y(t)}" y2="${Y(t)}" stroke="${c.grelha}"/><text x="${L - 7}" y="${Y(t) + 4}" text-anchor="end" font-size="10.5" fill="${c.eixo}">${t}</text>`;
  });
  if (med) s += `<line class="medx" x1="${X(mv)}" x2="${X(mv)}" y1="${T}" y2="${H - B}" stroke="${c.med}" stroke-dasharray="4 4"/><line class="medy" x1="${L}" x2="${W - Rr}" y1="${Y(mr)}" y2="${Y(mr)}" stroke="${c.med}" stroke-dasharray="4 4"/>`;
  if (med && !o.painel) s += `<text class="medy" x="${L + 6}" y="${Y(mr) + 14}" font-size="10" fill="#7A8591">mediana do rendimento</text><text class="medx" x="${X(mv) + 5}" y="${H - B - 6}" font-size="10" fill="#7A8591">mediana do custo</text>`;
  s += `<text x="${(L + W - Rr) / 2}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="${c.titulo}">Valor de mercado ${nota('escala logarítmica')}</text><text transform="translate(14 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="${c.titulo}">Rendimento ${nota(o.eixo || (o.curto ? '0 a 100' : 'média ponderada dos percentis'))}</text>`;
  if (med) s += `<text x="${L + 8}" y="${T + 17}" font-size="11.5" font-weight="700" fill="${c.zonaT}">${o.painel ? 'Rende mais, custa menos' : '★ Rendimento alto · custo baixo'}</text>`;
  const naZona = (i) => med && D[i].value < mv && R[i] > mr;
  const order = [...pts].sort((a, b) => (S.marked.has(a) ? 1 : 0) - (S.marked.has(b) ? 1 : 0));
  for (const i of order) {
    const x = X(D[i].value),
      y = Y(R[i] ?? 0),
      mk = S.marked.has(i);
    const hl = o.hl && o.hl.has(i);
    const inT = o.shown ? o.shown.has(i) : true;
    if (hl) s += `<circle class="anel" data-i="${i}" cx="${x}" cy="${y}" r="13" fill="none" stroke="${c.anel}" stroke-width="3.5"/>`;
    if (o.interactive && S.sel === i)
      s += `<circle class="anel" data-i="${i}" cx="${x}" cy="${y}" r="13" fill="${o.painel ? c.anel : '#2547A8'}" fill-opacity=".12" stroke="${o.painel ? c.anel : '#2547A8'}" stroke-width="2"/>`;
    if (o.painel) {
      // verde: rende mais e custa menos do que a mediana. Mais apagados e pequenos: fora da tabela
      const z = naZona(i),
        forte = inT && o.shown.size <= 40;
      s += `<circle class="pt" data-i="${i}" cx="${x}" cy="${y}" r="${mk ? 8 : forte ? 6.5 : 5}" fill="${mk ? c.marca : z ? c.bom : c.resto}" fill-opacity="${mk ? 1 : forte ? (z ? 1 : 0.85) : z ? 0.85 : 0.38}" stroke="${c.borda}" stroke-width="1" style="cursor:pointer"/>`;
      continue;
    }
    s += `<circle class="pt" data-i="${i}" cx="${x}" cy="${y}" r="${mk ? 7 : 5}" fill="${mk ? '#2547A8' : inT ? '#59636E' : '#C9D0D8'}" stroke="#fff" stroke-width="${mk ? 2 : 1.2}" style="cursor:pointer"/>`;
  }
  const halo = `paint-order="stroke" stroke="${c.fundo}" stroke-width="4" stroke-linejoin="round"`;
  // sobre o verde, o nome das medianas fica por cima dos pontos, para se ler sempre
  if (med && o.painel)
    s += `<text class="medy" x="${W - Rr - 2}" y="${Y(mr) - 6}" text-anchor="end" font-size="11" fill="${c.medT}" ${halo}>mediana do rendimento</text><text class="medx" x="${X(mv) + 6}" y="${H - B - 7}" font-size="11" fill="${c.medT}" ${halo}>mediana do custo</text>`;
  if (o.labels !== false) {
    const P = pts.map((i) => ({ i, x: X(D[i].value), y: Y(R[i] ?? 0), mk: S.marked.has(i) }));
    const M = P.filter((p) => p.mk).sort((a, b) => a.y - b.y);
    const placed = med && o.painel ? [{ x: L + 4, y: T + 3, w: 170, h: 20 }] : [];
    const h = 19;
    const ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const p of M) {
      const n = D[p.i].name.split(' ').slice(-1)[0];
      const w = n.length * 6.4 + 16;
      const C = [
        [-w / 2, -33],
        [-w / 2, 15],
        [13, -h / 2],
        [-w - 13, -h / 2],
        [9, -31],
        [-w - 9, -31],
        [9, 13],
        [-w - 9, 13],
        [-w / 2, -56],
        [-w / 2, 38],
        [16, -48],
        [-w - 16, -48],
      ];
      let best = null,
        bs = 1e9;
      const tenta = ([dx, dy], k) => {
        const r = { x: p.x + dx, y: p.y + dy, w, h };
        let sc = k * 2;
        if (r.x < L || r.x + w > W - Rr || r.y < T || r.y + h > H - B) sc += 5000;
        placed.forEach((q) => {
          if (ov({ x: r.x - 3, y: r.y - 3, w: w + 6, h: h + 6 }, q)) sc += 2000;
        });
        P.forEach((q) => {
          const R2 = q.mk ? (q === p ? 14 : 12) : 6;
          if (q.x > r.x - R2 && q.x < r.x + w + R2 && q.y > r.y - R2 && q.y < r.y + h + R2) sc += q.mk ? 900 : 25;
        });
        if (sc < bs) {
          bs = sc;
          best = r;
        }
      };
      C.forEach(tenta);
      // com muitos candidatos quase no mesmo ponto, procura mais longe para os nomes não se taparem
      if (bs >= 2000)
        [0, 24, -24, 48, -48, 72, -72].flatMap((d) => [[44, d - h / 2], [-w - 44, d - h / 2]]).forEach((c, k) => tenta(c, 12 + k));
      placed.push(best);
      const cx = Math.max(best.x, Math.min(p.x, best.x + w)),
        cy = Math.max(best.y, Math.min(p.y, best.y + h));
      const d = Math.hypot(cx - p.x, cy - p.y);
      if (d > 16) s += `<line x1="${p.x}" y1="${p.y}" x2="${cx}" y2="${cy}" stroke="${c.marca}" stroke-width="1.2" opacity=".55"/>`;
      s += `<g class="lbl"><rect x="${best.x}" y="${best.y}" width="${w}" height="${h}" rx="9.5" fill="${c.marca}" stroke="${c.borda}" stroke-width="1.5"/><text x="${best.x + w / 2}" y="${best.y + 13}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${c.marcaT}">${esc(n)}</text></g>`;
    }
    // os melhores da zona verde aparecem com o nome, se houver espaço
    if (o.destaques) {
      const melhores = P.filter((p) => !p.mk && naZona(p.i)).sort((a, b) => a.y - b.y).slice(0, 12);
      let n = 0;
      for (const p of melhores) {
        if (n === o.destaques) break;
        const nome = D[p.i].name.split(' ').slice(-1)[0];
        const w = nome.length * 6.8 + 4;
        const r = [[10, -8], [-w - 10, -8], [-w / 2, -25], [-w / 2, 9]]
          .map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy, w, h: 16 }))
          .find((q) => q.x > L && q.x + w < W - Rr && q.y > T && !placed.some((v) => ov(q, v)) && !P.some((v) => v !== p && v.x > q.x - 4 && v.x < q.x + w + 4 && v.y > q.y - 3 && v.y < q.y + 19));
        if (!r) continue;
        n++;
        placed.push(r);
        s += `<text class="lbl" x="${r.x + 2}" y="${r.y + 12}" font-size="12" font-weight="600" fill="${c.texto}" ${halo} style="pointer-events:none">${esc(nome)}</text>`;
      }
    }
  }
  return s + '</svg>';
}
