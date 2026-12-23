"""Converte os CSV da análise do m2 no ficheiro que a aplicação lê (js/dados.js).

Correr só quando os CSV da pasta "dados" mudarem:
    pip install pandas
    python scripts/preparar_dados.py
"""
import json
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "dados"

jog = pd.read_csv(DADOS / "jogadores_com_indicadores.csv", low_memory=False)
pesos = pd.read_csv(DADOS / "pesos_das_metricas_por_posicao.csv")
tot = pd.read_csv(DADOS / "totais_da_epoca.csv").drop(columns="jogador")
jog = jog.merge(tot, on="id_jogador", how="left", validate="one_to_one")

# As métricas de volume (jogos, titularidades e minutos) têm peso 0 nos jogadores de campo:
# ficam fora do rendimento, como se decidiu na secção 2.3 do relatório.
pesos = pesos[pesos["peso_metrica_padrao"] > 0]


def chave(pos, metrica):
    return ("gk_" if pos == "GK" else "") + metrica


metricas = {}
for pos, g in pesos.groupby("posicao"):
    metricas[pos] = [
        {
            "k": chave(pos, m.metrica),
            "label": m.nome.replace(" por 90", "").replace(" (Mis + Dis)", ""),
            "fam": m.familia,
            "w": round(m.peso_metrica_padrao, 6),
            "fiab": None if pd.isna(m.fiabilidade_900) else m.fiabilidade_900,
            "inv": m.sentido == "-",
            "rate": m.tipo != "por 90",
        }
        for m in g.itertuples()
    ]

# Função de cada jogador, a partir da subposição do Transfermarkt. É a atual (2026) e não a da época 2024-25.
FUNCAO = {
    "Centre-Back": "Central", "Left-Back": "Lateral", "Right-Back": "Lateral",
    "Defensive Midfield": "Médio defensivo", "Central Midfield": "Médio centro", "Attacking Midfield": "Médio ofensivo",
    "Left Midfield": "Médio ala", "Right Midfield": "Médio ala",
    "Left Winger": "Extremo", "Right Winger": "Extremo",
    "Second Striker": "Segundo avançado", "Centre-Forward": "Ponta de lança",
}

# Cada posição só aceita as suas funções. Nos outros casos (por exemplo, um defesa no FBref que o
# Transfermarkt dá como extremo) as duas fontes não concordam e o jogador fica sem função.
FUNCOES_DA_POSICAO = {
    "DF": {"Central", "Lateral"},
    "MF": {"Médio defensivo", "Médio centro", "Médio ofensivo"},
    "FW": {"Extremo", "Segundo avançado", "Ponta de lança"},
    "GK": set(),
}
funcao = jog["tm_subposicao"].map(FUNCAO)
# Os defesas que o Transfermarkt dá como médios ala são os alas das equipas com três centrais: contam como laterais.
funcao = funcao.mask((jog["posicao_principal"] == "DF") & (funcao == "Médio ala"), "Lateral")
coerente = [f in FUNCOES_DA_POSICAO[p] for f, p in zip(funcao, jog["posicao_principal"])]
funcao = funcao.where(coerente)

colunas = {
    "id": jog["id_jogador"],
    "name": jog["jogador"],
    "club": jog["clube_principal"],
    "comp": jog["liga"].str.split(n=1).str[1],
    "pos": jog["posicao_principal"],
    "pos2": jog["posicao_secundaria"],
    "func": funcao,
    "age": jog["idade"],
    "nat": jog["nacionalidade"].str.split().str[-1],
    "mp": jog["MP"],
    "starts": jog["Starts"],
    "min": jog["Min"],
    "gls": jog["golos"],
    "ast": jog["assistencias"],
    "crdy": jog["cartoes_amarelos"],
    "crdr": jog["cartoes_vermelhos"],
    "value": jog["valor_mercado_eur"] / 1e6,
    "vdate": jog["data_valor"],
    "motivo": jog["motivo_sem_valor"],
    "foot": jog["pe"],
    "height": jog["altura_cm"],
}
for m in metricas["MF"]:
    colunas[m["k"]] = jog["v_" + m["k"]].round(6)
for m in metricas["GK"]:
    colunas[m["k"]] = jog["gr_v_" + m["k"][3:]].round(6)

t = pd.DataFrame(colunas).astype(object)
t = t.where(t.notna(), None)
saida = {"cols": list(t.columns), "rows": t.values.tolist(), "metricas": metricas}
texto = json.dumps(saida, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
(RAIZ / "js" / "dados.js").write_text("window.DADOS=" + texto + ";\n", encoding="utf-8")

campo = jog["posicao_principal"] != "GK"
print(f"Sem função: {int((funcao.isna() & campo).sum())} jogadores de campo, "
      f"{int((funcao.isna() & campo & jog['tm_subposicao'].notna()).sum())} por as fontes não concordarem")
print(f"{len(t)} jogadores, {t['value'].notna().sum()} com valor de mercado, "
      f"{ {p: len(m) for p, m in metricas.items()} } métricas por posição")
