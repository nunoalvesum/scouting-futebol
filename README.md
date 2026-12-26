# Scouting

Aplicação de análise e visualização para a triagem de jogadores de futebol.
AVI · MEGSI · Universidade do Minho · TP1, Grupo 1

## Abrir a aplicação

- **No VS Code:** abrir a pasta, abrir o `index.html` e carregar no ícone do globo, em cima à direita. Não precisa de extensões nem de internet.
- **No Edge:** duplo clique em `abrir_app_no_edge.bat` (Windows, com o Python instalado). Deixar aberta a janela preta enquanto se usa a app. Não precisa de internet.
- **No site:** https://nunoalvesum.github.io/scouting-futebol/

Com duplo clique no `index.html` não funciona, porque o Chrome e o Edge não deixam ler os CSV nem juntar os `.html` das vistas sem um servidor.

## Pastas

Cada separador da aplicação tem a sua pasta, e cada vista tem a sua pasta, com o mesmo nome que tem no relatório (V1 a V7 e E1 a E7).

| Pasta | O que tem |
|---|---|
| `index.html` | A porta de entrada: abre logo a Exploração |
| `abrir_app_no_edge.bat` | Abre a app no Edge, em `localhost` |
| `1_exploracao/` | V1 filtros, V2 dispersão e V3 tabela de trabalho |
| `2_analise/` | V4 jogadores, V5 radar, V6 valores e percentis e V7 semelhantes |
| `3_lista_curta/` | E1 candidatos, E2 dispersão, E3 a E7 jogador em detalhe, e a exportação em PDF |
| `comum/` | O que serve mais do que um separador: leitura dos CSV, contas, gráficos, formatação, aspeto comum e arranque |
| `dados/` | Os CSV que saem dos notebooks da análise. A aplicação lê-os diretamente |
| `img/` | Imagens |

Dentro da pasta de cada separador:

| Ficheiro | O que tem |
|---|---|
| `nome.html` | A página do separador, com o lugar de cada vista |
| `nome.css` | O aspeto que é comum às vistas do separador |
| `nome.js` | Junta as vistas do separador e arranca a página |
| `V1_filtros/`, `V2_dispersao/`… | Uma pasta por vista, com o `.html`, o `.css` e o `.js` dela |

Nas vistas que dependem do jogador (V4 e E1 a E7), o `.html` tem nomes entre chavetas, como `{{nome}}`, que o `.js` da vista preenche.

A barra do topo repete-se nas três páginas: se mudar numa, tem de mudar nas outras. As escolhas mantêm-se ao mudar de página e ao atualizar (F5), enquanto a janela estiver aberta. Os dados e o HTML das vistas também ficam em memória, para mudar de separador depressa: depois de mudar um CSV ou um `.html`, atualizar a página com F5. As contas do percentil e do rendimento estão em `comum/calculos.js`.

## Mudar os dados

Substituir os CSV da pasta `dados/`, sem mudar os nomes, e atualizar a página.

## Como se calcula

- **Percentil:** percentagem dos jogadores da mesma posição, com os minutos mínimos escolhidos, que o jogador iguala ou supera. Nas métricas em que menos é melhor, a ordem é invertida.
- **Rendimento:** média dos percentis, ponderada pelos pesos do grupo. Uma métrica sem valor fica de fora e o seu peso reparte-se pelas outras.
- **Métricas ativas:** só contam para o rendimento as métricas escolhidas nos filtros. Cada uma começa com o peso definido pelo grupo; clicando na percentagem, escreve-se outra, e as restantes ajustam-se para somar 100%. O ↺ volta ao peso do grupo.
- **Pesos:** cada métrica ativa conta com o peso que tem no CSV do grupo, para a posição escolhida. A percentagem «conta X%» é esse peso a dividir pela soma dos pesos das métricas ativas.
- **Semelhantes:** 100 menos a distância (raiz da média dos quadrados das diferenças) entre os percentis de todas as métricas, sem pesos, face aos jogadores com 900 minutos ou mais. Só aparecem os que têm um valor de mercado igual ou inferior ao do próprio jogador.
- **Função:** filtro opcional (extremo, lateral, ponta de lança…), a partir da subposição do Transfermarkt, que é a atual e não a da época 2024-25. Não muda os percentis nem os pesos, que são sempre por posição.
- **Qualidade da amostra:** boa (1.800 minutos ou mais), razoável (1.350 a 1.799) e curta (900 a 1.349). Abaixo de 900 há um aviso.

Numa janela nova, a aplicação abre sem escolhas. As listas curtas enviadas e as fichas dos jogadores ficam guardadas no navegador.

## Fontes

FBref, época 2024-25, através do Kaggle (hubertsidorowicz), e Transfermarkt (dcaribou/transfermarkt-datasets). Uso exclusivamente académico.
