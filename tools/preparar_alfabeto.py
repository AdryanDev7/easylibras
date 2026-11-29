"""
Prepara o modelo do ALFABETO em um comando so.

    python -m tools.preparar_alfabeto

Faz, nesta ordem:
  1. baixa e importa o dataset do Kaggle (heitorccf/librasign)
  2. junta com as letras que voces gravaram (dataset/raw_landmarks.csv), se houver
  3. pre-processa e treina  ->  models/libras_rf.joblib

Se o Kaggle falhar (sem internet, dataset fora do ar, formato mudou...), NADA
quebra: o script avisa e segue so com as letras gravadas por voces. Se nao
houver nenhuma gravacao, ele diz exatamente o que gravar.

Outras formas de uso:

    python -m tools.preparar_alfabeto --origem C:\\Downloads\\librasign   # zip baixado na mao
    python -m tools.preparar_alfabeto --so-meu                          # ignora o Kaggle
    python -m tools.preparar_alfabeto --refazer                         # reimporta o Kaggle

Gravar as proprias letras (a qualquer momento, antes ou depois):

    python -m core_ai.collect_data --letras A,B,C --sessao seunome_1
    python -m tools.preparar_alfabeto          # reaproveita o Kaggle ja importado
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

from core_ai.config import RAW_CSV
from tools import importar_dataset as imp

NOME_KAGGLE = "kaggle_librasign"


def _csv_kaggle() -> Path:
    return imp.DIR_EXTERNOS / f"{NOME_KAGGLE}.csv"


def _tem_gravacoes_proprias() -> bool:
    return RAW_CSV.exists() and RAW_CSV.stat().st_size > 0


def importar_kaggle(origem: Path | None, refazer: bool, extra: list[str]) -> bool:
    """True se o dataset do Kaggle esta disponivel (ja importado ou importado agora)."""
    if _csv_kaggle().exists() and not refazer:
        print(f"[kaggle] Ja importado: {_csv_kaggle()}  (use --refazer para reimportar)")
        return True

    argv = ["--nome", NOME_KAGGLE, *extra]
    argv += ["--origem", str(origem)] if origem else ["--baixar"]
    print(f"[kaggle] Importando ({'pasta ' + str(origem) if origem else 'download automatico'})...")
    try:
        imp.main(argv)
    except SystemExit as exc:           # o importador usa SystemExit para erros "esperados"
        if exc.code not in (None, 0):
            print(f"\n[kaggle] FALHOU: {exc.code}")
            return False
    except Exception as exc:            # rede, credenciais, formato inesperado...
        print(f"\n[kaggle] FALHOU: {type(exc).__name__}: {exc}")
        return False
    return _csv_kaggle().exists()


def rodar(modulo: str, *args: str) -> None:
    cmd = [sys.executable, "-m", modulo, *args]
    print(f"\n$ {' '.join(cmd)}")
    subprocess.run(cmd, check=True)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Importa o Kaggle (se der), pre-processa e treina o alfabeto")
    p.add_argument("--origem", type=Path, help="pasta/CSV do Kaggle baixado na mao (em vez de baixar)")
    p.add_argument("--so-meu", action="store_true", help="ignora o Kaggle: treina so com as suas gravacoes")
    p.add_argument("--refazer", action="store_true", help="reimporta o Kaggle mesmo que ja exista")
    p.add_argument("--espelhar", action="store_true", help="repassa --espelhar ao importador")
    p.add_argument("--resolucao", default=None, help="repassa --resolucao ao importador (ex.: 1280x720)")
    p.add_argument("--max-por-letra", type=int, default=None, help="repassa --max-por-letra ao importador")
    p.add_argument("--cv", action="store_true", help="roda validacao cruzada no treino")
    args = p.parse_args(argv)

    extra = []
    if args.espelhar:
        extra.append("--espelhar")
    if args.resolucao:
        extra += ["--resolucao", args.resolucao]
    if args.max_por_letra:
        extra += ["--max-por-letra", str(args.max_por_letra)]

    usar_kaggle = False
    if not args.so_meu:
        usar_kaggle = importar_kaggle(args.origem, args.refazer, extra)
        if not usar_kaggle:
            print("\n[kaggle] Sem o dataset do Kaggle desta vez.")

    proprias = _tem_gravacoes_proprias()
    if not usar_kaggle and not proprias:
        print(
            "\nNao ha dados para treinar: o Kaggle nao veio e voce ainda nao gravou nada.\n"
            "Grave suas letras (uns 2 min por letra) e rode este comando de novo:\n\n"
            "    python -m core_ai.collect_data --letras A,B,C,D,E --sessao seunome_1\n\n"
            "Ou, se o problema foi so o download, baixe o zip no navegador\n"
            "(https://www.kaggle.com/datasets/heitorccf/librasign), extraia e rode:\n\n"
            "    python -m tools.preparar_alfabeto --origem CAMINHO\\DA\\PASTA\n"
        )
        return 1

    fontes = [n for n, ok in (("Kaggle", usar_kaggle), ("suas gravacoes", proprias)) if ok]
    print(f"\n[alfabeto] Treinando com: {' + '.join(fontes)}")

    rodar("core_ai.preprocess", *([] if usar_kaggle else ["--sem-externos"]))

    treino = ["--cv"] if args.cv else []
    if usar_kaggle and proprias:
        # o Kaggle fica sempre no treino; o teste (honesto) e feito nas suas gravacoes
        treino += ["--sempre-treino", "kaggle_*"]
    elif usar_kaggle:
        print("\n[aviso] Sem gravacoes suas, a acuracia impressa sera OTIMISTA (so Kaggle). "
              "Grave uma sessao curta para medir de verdade.")
    rodar("core_ai.train", *treino)

    print("\nPronto: models/libras_rf.joblib atualizado.")
    print("Com a API ja no ar, recarregue sem reiniciar:  POST http://localhost:8000/reload")
    return 0


if __name__ == "__main__":
    sys.exit(main())
