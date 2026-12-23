# Scouting

Aplicação de análise e visualização para a triagem de jogadores de futebol.
AVI · MEGSI · Universidade do Minho · TP1, Grupo 1

## Abrir a aplicação

Fazer duplo clique em `index.html`. Não precisa de instalação nem de internet.

## Pastas

Cada separador da aplicação tem a sua pasta, e cada vista tem o seu ficheiro, com o mesmo nome que tem no relatório (V1 a V7 e E1 a E7).

| Pasta | O que tem |
|---|---|
| `index.html` | A porta de entrada: abre logo a Exploração |
| `1_exploracao/` | V1 filtros, V2 dispersão e V3 tabela de trabalho |
| `2_analise/` | V4 jogadores, V5 radar, V6 valores e percentis e V7 semelhantes |
| `3_lista_curta/` | E1 candidatos, E2 dispersão, E3 a E7 jogador em detalhe, e a exportação |
| `comum/` | O que serve mais do que um separador: contas, gráficos, formatação, aspeto comum e arranque |
| `dados/` | Os CSV da análise do m2 e o `dados.js`, que a aplicação lê. **O `dados.js` é gerado pelo script, não editar à mão** |
| `scripts/preparar_dados.py` | Transforma os CSV em `dados/dados.js` |
| `img/` | Imagens |

Dentro da pasta de cada separador:

| Ficheiro | O que tem |
|---|---|
| `nome.html` | A página do separador |
| `nome.css` | O aspeto do separador |
| `V1_filtros.js`, `V2_dispersao.js`… | Uma vista por ficheiro |
| `nome.js` | Junta as vistas do separador e arranca a página |

A barra do topo repete-se nas três páginas: se mudar numa, tem de mudar nas outras. As escolhas passam de uma página para a outra enquanto a janela estiver aberta. As contas do percentil e do rendimento estão em `comum/calculos.js`.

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
