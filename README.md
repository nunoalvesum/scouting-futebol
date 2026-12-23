# Scouting

Aplicação de análise e visualização para a triagem de jogadores de futebol.
AVI · MEGSI · Universidade do Minho · TP1, Grupo 1

## Abrir a aplicação

Fazer duplo clique em `index.html`. Não precisa de instalação nem de internet.

## Pastas

| Pasta | O que tem |
|---|---|
| `index.html` | A página, com os três separadores |
| `css/` | O aspeto |
| `js/app.js` | O funcionamento: filtros, percentis, rendimento, gráficos e lista curta |
| `js/dados.js` | Os dados que a aplicação lê. **Gerado pelo script, não editar à mão** |
| `dados/` | Os CSV da análise do m2 |
| `scripts/preparar_dados.py` | Transforma os CSV em `js/dados.js` |
| `img/` | Imagens |

## Mudar os dados

1. Substituir os ficheiros da pasta `dados/`, sem mudar os nomes.
2. Correr `pip install pandas` (só da primeira vez) e `python scripts/preparar_dados.py`.
3. Abrir outra vez o `index.html`.

## Como se calcula

- **Percentil:** percentagem dos jogadores da mesma posição, com os minutos mínimos escolhidos, que o jogador iguala ou supera. Nas métricas em que menos é melhor, a ordem é invertida.
- **Rendimento:** média dos percentis, ponderada pelos pesos do grupo. Uma métrica sem valor fica de fora e o seu peso reparte-se pelas outras.
- **Métricas ativas ou todas:** por omissão contam só as métricas ativas nos filtros. Em «Todas» usa-se o perfil completo (39 métricas nos jogadores de campo, 10 nos guarda-redes), que é o `indicador_rendimento` dos CSV.
- **Semelhantes:** 100 menos a distância (raiz da média dos quadrados das diferenças) entre os percentis de todas as métricas, sem pesos, face aos jogadores com 900 minutos ou mais.
- **Qualidade da amostra:** boa (1.800 minutos ou mais), razoável (1.350 a 1.799) e curta (900 a 1.349). Abaixo de 900 há um aviso.

Os filtros, os candidatos, as razões e a lista curta ficam guardados no navegador.

## Fontes

FBref, época 2024-25, através do Kaggle (hubertsidorowicz), e Transfermarkt (dcaribou/transfermarkt-datasets). Uso exclusivamente académico.
