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
  const alto = Math.max(0.78, window.innerHeight / 860);
  Z = m ? 1 : Math.max(0.55, Math.min(1, window.innerWidth / 1640, alto));
  document.documentElement.style.zoom = Z;
  document.documentElement.style.setProperty('--z', Z);
}
window.addEventListener('resize', () => {
  fit();
  chkScr();
});
fit();
