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
- **Métricas ativas:** só contam para o rendimento as métricas escolhidas nos filtros. A importância de cada uma pode ir de «não conta» a «triplo»; «normal» é o peso definido pelo grupo.
- **Pesos por família:** o peso que o grupo deu a cada família, na posição escolhida, reparte-se pelas métricas ativas dessa família. O peso das famílias sem métricas ativas reparte-se pelas outras.
- **Semelhantes:** 100 menos a distância (raiz da média dos quadrados das diferenças) entre os percentis de todas as métricas, sem pesos, face aos jogadores com 900 minutos ou mais.
- **Função:** filtro opcional (extremo, lateral, ponta de lança…), a partir da subposição do Transfermarkt, que é a atual e não a da época 2024-25. Não muda os percentis nem os pesos, que são sempre por posição.
- **Qualidade da amostra:** boa (1.800 minutos ou mais), razoável (1.350 a 1.799) e curta (900 a 1.349). Abaixo de 900 há um aviso.

A aplicação abre sempre sem escolhas. As listas curtas enviadas e as fichas dos jogadores ficam guardadas no navegador.

## Fontes

FBref, época 2024-25, através do Kaggle (hubertsidorowicz), e Transfermarkt (dcaribou/transfermarkt-datasets). Uso exclusivamente académico.
