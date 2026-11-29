"""preparar_alfabeto: o Kaggle e opcional; falhar nele nao pode derrubar o fluxo."""
import pytest

from tools import preparar_alfabeto as pa


@pytest.fixture(autouse=True)
def isolar(tmp_path, monkeypatch):
    monkeypatch.setattr(pa.imp, "DIR_EXTERNOS", tmp_path / "externos")
    monkeypatch.setattr(pa, "RAW_CSV", tmp_path / "raw_landmarks.csv")
    chamadas = []
    monkeypatch.setattr(pa, "rodar", lambda modulo, *a: chamadas.append((modulo, a)))
    return chamadas


def test_kaggle_falha_e_sem_gravacoes_orienta_a_gravar(monkeypatch, capsys):
    def quebra(argv):
        raise ConnectionError("sem internet")
    monkeypatch.setattr(pa.imp, "main", quebra)
    assert pa.main([]) == 1
    assert "collect_data" in capsys.readouterr().out


def test_kaggle_falha_mas_ha_gravacoes_treina_so_com_elas(monkeypatch, isolar):
    monkeypatch.setattr(pa.imp, "main", lambda argv: (_ for _ in ()).throw(SystemExit("fora do ar")))
    pa.RAW_CSV.write_text("label\nA\n")
    assert pa.main([]) == 0
    assert isolar[0] == ("core_ai.preprocess", ("--sem-externos",))
    assert "--sempre-treino" not in isolar[1][1]


def test_kaggle_ok_com_gravacoes_mantem_kaggle_no_treino(monkeypatch, isolar):
    def ok(argv):
        pa._csv_kaggle().parent.mkdir(parents=True, exist_ok=True)
        pa._csv_kaggle().write_text("label\nA\n")
    monkeypatch.setattr(pa.imp, "main", ok)
    pa.RAW_CSV.write_text("label\nA\n")
    assert pa.main([]) == 0
    assert isolar[0] == ("core_ai.preprocess", ())
    assert isolar[1][1] == ("--sempre-treino", "kaggle_*")


def test_so_meu_nao_toca_no_kaggle(monkeypatch, isolar):
    monkeypatch.setattr(pa.imp, "main", lambda argv: pytest.fail("nao devia importar"))
    pa.RAW_CSV.write_text("label\nA\n")
    assert pa.main(["--so-meu"]) == 0
