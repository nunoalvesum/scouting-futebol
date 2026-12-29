/* Ajuste ao tamanho do ecrã e ao telemóvel */
function chkScr() {
  const h = document.documentElement;
  h.classList.remove('noscr');
  if (MOB()) return;
  requestAnimationFrame(() => {
    if (h.scrollHeight - innerHeight <= 12) h.classList.add('noscr');
  });
}
let Z = 1;
const MOB = () => window.innerWidth < 820;
function fit() {
  const m = MOB();
  document.documentElement.classList.toggle('mob', m);
  // em ecrãs baixos encolhe também pela altura, para a tabela com dez jogadores caber com os valores por 90 minutos
  const alto = Math.max(0.74, window.innerHeight / 860);
  Z = m ? 1 : Math.max(0.55, Math.min(1, window.innerWidth / 1640, alto));
  // num portátil com o Windows a 150% sobra pouca altura: a Exploração aperta os espaços (ver V2_painel.css)
  document.documentElement.classList.toggle('baixo', !m && window.innerHeight / Z < 835);
  document.documentElement.style.zoom = Z;
  document.documentElement.style.setProperty('--z', Z);
}
window.addEventListener('resize', () => {
  fit();
  chkScr();
});
fit();
