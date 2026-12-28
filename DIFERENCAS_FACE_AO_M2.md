# Protótipo e m2: o que está igual e o que mudou

Registo das diferenças entre o m2 e o protótipo, tratadas na secção 3.4 do relatório.

## Como no m2
| Vista | No protótipo |
|---|---|
| V1 Filtros | Posição, minutos, custo, número de jogadores, métricas e percentil mínimo de cada uma. Quem não tem valor não é afastado pelo custo |
| V2 Dispersão | Escala logarítmica, medianas, zona verde, anel no selecionado e cartão. Os sem valor ficam numa lista à parte, com o motivo |
| V3 Tabela | Percentil, valor por 90 minutos e cor. Seleção ligada à V2. Aviso nos guarda-redes |
| V4 a V7 Análise | Um ou dois jogadores, radar com eixos fixos, tabela com os dois lado a lado e cinco semelhantes com custo |
| E1 a E7 Lista curta | Cartões, dispersão de leitura, ficha com radar, barras, observações e cartões |
| Ligação entre as duas dimensões | As métricas e a razão ficam na ficha. Os filtros e os pesos são copiados no envio e a lista não muda se o Rui continuar a explorar |
| Exportação | PDF com uma folha por candidato, igual à ficha completa. Na ficha exporta-se só esse jogador |

## O que o m2 deixou em aberto
| Questão | No protótipo |
|---|---|
| Alterar os pesos | Sim. Escreve-se a percentagem de cada métrica (0 a 95) e as restantes ajustam-se para somar 100%. O ↺ volta ao peso do grupo |
| Mostrar o rácio valor/esperado | Não |

## Diferenças
| O que mudou | Porquê |
|---|---|
| Os filtros estão num painel lateral, aberto à entrada, em vez de sempre visíveis | Dá mais largura à tabela e ao gráfico |
| A aplicação abre sem posição nem métricas escolhidas. O conjunto inicial de cada posição, que o m2 previa já carregado, passou a ser uma sugestão («Usar as métricas sugeridas») | Decisão do grupo, para ser o Rui a definir os critérios. |
| A cópia dos filtros é uma por lista e não uma por candidato | Os candidatos de uma lista são todos avaliados com os mesmos critérios. Quem é enviado pela Análise é avaliado com os filtros da lista, que só mudam na Exploração |
| Um jogador também pode ser enviado a partir da Análise (V4), e não só da tabela (V3) | É muitas vezes na Análise que o Rui se decide por um jogador. Junta-se aos que já estão na lista |
| Enviar junta à lista quem já lá está; para tirar alguém, usa-se o × na tabela (V3) ou o botão da Lista curta | O Rui pode enviar um jogador de cada vez sem perder os anteriores |
| Com listas de mais do que uma posição, a Lista curta abre com todas juntas e permite escolher uma | Os esboços mostravam uma só lista. Com todas juntas, os cartões vão por posição e o gráfico não tem medianas nem zona verde, porque são de cada posição |
| Mudar a posição ou os critérios desmarca os jogadores e esvazia a Análise | É uma pesquisa nova, e um marcado da anterior podia seguir para a Análise sem o Rui dar por isso. Quem já está na lista curta continua lá |
| Depois de enviar, o Rui fica onde está | Um aviso confirma o envio e tem a ligação para a lista curta |
| A tabela (V3) assinala quem já está na lista curta | Para o Rui não voltar a enviar os mesmos sem querer. O botão diz se já lá estão ou se a lista vai ser atualizada |
| Sem marcados, a Análise pede para marcar um ou dois; com mais de dois, pede para escolher só dois | A Análise só compara dois e deve mostrar sempre quem está marcado |
| Se o Rui acrescentar os cartões à ficha, a V6 mostra os da época | Para os ver ao decidir. Não têm percentil nem entram nas contas |
| As métricas que o Rui acrescenta na Análise aparecem na E7, em barras, e não no radar e nas barras da ficha | Para o Carlos não as confundir com as da posição |
| O radar aceita até dez métricas | Com mais, os nomes ficam ilegíveis |
| Quem não tem razão escrita aparece com um resumo automático, identificado como tal | Para não atribuir ao Rui um texto que ele não escreveu |
| Botões «Limpar métricas» e «Limpar critérios» | Pedido do grupo. O primeiro tira só as métricas, o segundo volta ao início |
| Com poucas métricas ativas, cada uma conta com o peso que tem no CSV do grupo, a dividir pela soma das que estão ativas | O m2 não dizia como repartir os pesos quando só algumas métricas estão ativas. Assim, a ordem de importância entre as métricas é sempre a do grupo |
| Filtro opcional por função (extremo, lateral, ponta de lança…) | O m2 só separava quatro posições, e um clube procura, por exemplo, um extremo. A função é a atual do Transfermarkt (2026). Cada posição só mostra as suas funções, e 402 jogadores de campo ficam sem função, 235 deles porque o FBref e o Transfermarkt não concordam (por exemplo, um médio no FBref que é extremo no Transfermarkt). Os defesas que são médios ala no Transfermarkt contam como laterais. Os percentis e os pesos continuam a ser por posição |
| A V6 mostra também o total da época, ao lado do percentil e do valor por 90 minutos | Só com o percentil, «Golos 83» podia ler-se como 83 golos |
| A V6 deixa de ter a soma dos percentis | Não conta com os pesos e podia dar vantagem a um jogador diferente do que tem o rendimento mais alto |
| A V6 deixa de ter a coluna da diferença entre os dois jogadores | Os percentis estão lado a lado e com cor, e o m2 já avisava do risco de ler a diferença entre percentis como diferença de qualidade |
| Na comparação, o segundo jogador passa de roxo a laranja escuro com pontos quadrados, e a média da posição a cinzento | Azul e roxo confundem-se no daltonismo (diferença de 3, com um mínimo recomendado de 8; azul e laranja dão 26) |
| A V7 só mostra semelhantes que não custam mais do que o próprio jogador | O m1 fala em encontrar alternativas mais baratas a um jogador de perfil semelhante |
| As observações (E6) são só para ler na lista curta; escrevem-se na Análise (V4) | No m2 eram editáveis na E6 antes da reunião. Na lista curta o que está à vista é o que se mostra ao Carlos |
| A razão e as métricas da ficha não são copiadas no envio, só os filtros e os pesos | A razão só se escreve na Análise, e assim o Rui pode corrigi-la antes da reunião |

## Riscos de leitura do m2 tratados no fim
| Risco | No protótipo |
|---|---|
| Ler a área do radar (V5) como qualidade | Nota por baixo do radar: compare eixo a eixo, a área não mede a qualidade |
| Pensar que mudar as métricas do radar muda o rendimento do cartão (V4) | A mesma nota diz que o rendimento vem das métricas da Exploração, e o cartão explica-o ao passar o rato |
| Ler a semelhança (V7) como qualidade igual | A legenda diz «semelhança de perfil, não de qualidade» |
| Ler o valor de mercado como preço | O eixo das dispersões (V2, E2), o topo da Lista curta e a ficha (E3) dizem que é uma estimativa, sem salários nem comissões |
| Ler a ordem dos cartões da Lista curta como preferência | O topo da Lista curta diz que a ordem não indica preferência |
