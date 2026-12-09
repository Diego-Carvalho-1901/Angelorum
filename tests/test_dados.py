"""Testes do carregamento/validação dos dados e da geração do site.

Rodar com:  pytest
(O PDF não é testado aqui porque depende do Chromium do Playwright; ver docs/GUIA-DE-USO.md.)
"""

import json
from pathlib import Path

import pytest

from angelorum.dados import DadosInvalidos, Voz, carregar, para_dict_site, romano
from angelorum.site import json_para_script, renderizar_repertorio

RAIZ = Path(__file__).resolve().parents[1]
DADOS = RAIZ / "data" / "missa-2026-12-13.json"
LOGO = RAIZ / "assets" / "logo.png"


@pytest.fixture
def rep():
    return carregar(DADOS)


def test_repertorio_real_carrega(rep):
    assert rep.grupo == "Ministério Angelorum"
    assert rep.missa.titulo == "Primeira Missa do Padre Gabriel"
    assert rep.missa.data.isoformat() == "2026-12-13"
    assert len(rep.musicas) == 14
    assert rep.total_a_confirmar == 4
    assert len(rep.ensaios) == 3


def test_ordem_da_missa(rep):
    momentos = [m.momento for m in rep.musicas]
    assert momentos[0] == "Entrada"
    assert momentos[-1] == "Canto Final"
    assert momentos.index("Ofertório") < momentos.index("Santo") < momentos.index("Cordeiro de Deus")


def test_divisoes_vocais(rep):
    com_divisao = [m.titulo for m in rep.musicas if m.divisoes_vocais]
    assert len(com_divisao) == 3
    anima = next(m for m in rep.musicas if m.titulo == "Anima Christi")
    assert anima.divisoes_vocais[0].trecho.startswith("Refrão")
    assert "uníssono" in anima.observacao


def test_nomes_dos_cantores():
    assert Voz("Soprano", "Ana, Beatriz e Clara").nomes() == ["Ana", "Beatriz", "Clara"]
    assert Voz("Baixo", "Davi").nomes() == ["Davi"]


def test_lista_de_cantores_sem_repeticao(rep):
    assert rep.cantores() == ["Ana", "Beatriz", "Clara", "Débora", "Marcos", "Davi"]


def test_local_comum_dos_ensaios(rep):
    assert rep.local_comum_ensaios == "Paróquia São Sebastião"


def test_todo_link_e_http(rep):
    for m in rep.musicas:
        assert m.links, m.titulo
        for l in m.links:
            assert l.url.startswith("https://"), l.url


@pytest.mark.parametrize("n,esperado", [(1, "I"), (4, "IV"), (9, "IX"), (14, "XIV")])
def test_romano(n, esperado):
    assert romano(n) == esperado


def test_campo_obrigatorio_ausente(tmp_path):
    bruto = json.loads(DADOS.read_text(encoding="utf-8"))
    del bruto["repertorio"][0]["titulo"]
    arq = tmp_path / "ruim.json"
    arq.write_text(json.dumps(bruto), encoding="utf-8")
    with pytest.raises(DadosInvalidos, match="titulo"):
        carregar(arq)


def test_data_em_formato_errado(tmp_path):
    bruto = json.loads(DADOS.read_text(encoding="utf-8"))
    bruto["missa"]["data"] = "13/12/2026"
    arq = tmp_path / "ruim.json"
    arq.write_text(json.dumps(bruto), encoding="utf-8")
    with pytest.raises(DadosInvalidos, match="AAAA-MM-DD"):
        carregar(arq)


def test_json_seguro_dentro_de_script():
    assert "</script>" not in json_para_script({"x": "</script><b>"})


def test_pagina_do_repertorio_renderiza(rep):
    html = renderizar_repertorio(rep)
    assert html.startswith("<!DOCTYPE html>")
    assert "Primeira Missa do Padre Gabriel" in html
    assert "Gaudete" in html
    assert 'href="../assets/cantai.css"' in html  # página fica em dist/repertorio/
    dados = para_dict_site(rep)
    assert len(dados["rep"]) == 14
    assert "{{" not in html and "{%" not in html  # nada do Jinja sobrou


def test_link_so_aceita_https():
    from angelorum.dados import Link
    Link("Ouvir", "https://youtu.be/abc")
    for ruim in ["javascript:alert(1)", "http://exemplo.com", "data:text/html,oi", "//exemplo.com", "https://user:senha@x.com"]:
        with pytest.raises(DadosInvalidos):
            Link("Ouvir", ruim)
