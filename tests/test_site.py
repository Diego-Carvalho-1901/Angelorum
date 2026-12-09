"""Testes da agenda, da biblioteca e do site multipágina."""

import json
from pathlib import Path

import pytest

from angelorum.catalogo import (agenda_para_site, biblioteca_para_site, carregar_agenda,
                                carregar_biblioteca, link_busca_youtube, momento_base)
from angelorum.dados import DadosInvalidos
from angelorum.site import gerar_site, renderizar_paginas

RAIZ = Path(__file__).resolve().parents[1]
DATA = RAIZ / "data"


@pytest.fixture
def agenda():
    return carregar_agenda(DATA / "agenda.json")


@pytest.fixture
def bib(agenda):
    return carregar_biblioteca(DATA / "biblioteca.json", agenda)


def _copia_dados(tmp_path, alterar_agenda=None, alterar_bib=None):
    """Copia data/ para uma pasta temporária, permitindo alterar a agenda ou a biblioteca."""
    for f in DATA.glob("*.json"):
        (tmp_path / f.name).write_text(f.read_text(encoding="utf-8"), encoding="utf-8")
    for nome, fn in (("agenda.json", alterar_agenda), ("biblioteca.json", alterar_bib)):
        if fn:
            d = json.loads((tmp_path / nome).read_text(encoding="utf-8"))
            fn(d)
            (tmp_path / nome).write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
    return tmp_path


# ---- agenda -------------------------------------------------------------------

def test_agenda_de_dezembro_e_janeiro(agenda):
    assert len(agenda.missas) == 13
    dez = [m.data.day for m in agenda.missas if m.data.month == 12]
    assert dez == [6, 8, 13, 20, 24, 25, 27]
    assert [m.data.day for m in agenda.missas if m.data.year == 2027] == [1, 3, 10, 17, 24, 31]
    pub = agenda.publicadas()
    assert len(pub) == 1 and pub[0].slug == "2026-12-13"
    assert pub[0].horario == "8:30"  # veio do repertório


def test_missas_nao_publicadas_vao_sem_pagina(agenda):
    js = agenda_para_site(agenda)
    sem = [m for m in js if m["pagina"] is None]
    assert len(sem) == 12
    exemplo = next(m for m in js if m["pagina"])
    assert exemplo["nota"] == "Exemplo do Ministério Angelorum"
    assert next(m for m in js if m["data"] == "2026-12-13")["pagina"] == "repertorio/2026-12-13.html"


def test_data_da_agenda_precisa_bater_com_o_repertorio(tmp_path):
    def trocar(d):
        next(m for m in d["missas"] if m.get("repertorio"))["data"] = "2026-12-14"
    pasta = _copia_dados(tmp_path, alterar_agenda=trocar)
    with pytest.raises(DadosInvalidos, match="não bate"):
        carregar_agenda(pasta / "agenda.json")


def test_agenda_rejeita_data_repetida(tmp_path):
    pasta = _copia_dados(tmp_path, alterar_agenda=lambda d: d["missas"].append(dict(d["missas"][0])))
    with pytest.raises(DadosInvalidos, match="mesma data"):
        carregar_agenda(pasta / "agenda.json")


# ---- biblioteca ---------------------------------------------------------------

def test_biblioteca_junta_cadastro_e_repertorios(bib):
    titulos = [m.titulo for m in bib.musicas]
    assert "Ó Hóstia Santa" in titulos          # veio do repertório de 13/12
    assert "Noite Feliz" in titulos             # veio do cadastro
    assert "Salmo Responsorial" not in titulos  # está em ignorar_do_repertorio
    assert len(titulos) == len(set(titulos))


def test_musica_do_repertorio_mantem_link_real(bib):
    m = next(x for x in bib.musicas if x.titulo == "Tarde te Amei")
    assert not m.busca
    assert m.links[0].url == "https://www.youtube.com/watch?v=qthiSehqQPs"
    assert m.cantada_em == ["13/12"]
    assert m.momentos == ["Comunhão"]  # "Comunhão II" vira "Comunhão"


def test_musica_sem_link_ganha_busca_no_youtube(bib):
    m = next(x for x in bib.musicas if x.titulo == "Noite Feliz")
    assert m.busca
    assert m.links[0].url.startswith("https://www.youtube.com/results?search_query=Noite+Feliz")


def test_marcacoes_de_tempo(bib):
    advento = {m.titulo for m in bib.por_tempo("Advento")}
    assert {"Eis que de Longe vem o Senhor", "Preparai o Caminho", "Rorate Caeli"} <= advento


def test_todo_momento_e_tempo_existe(bib):
    for m in bib.musicas:
        assert set(m.momentos) <= set(bib.momentos)
        assert set(m.tempos) <= {t.nome for t in bib.tempos}


def test_momento_desconhecido_e_recusado(tmp_path):
    pasta = _copia_dados(tmp_path, alterar_bib=lambda d: d["musicas"][0]["momentos"].append("Abertura"))
    with pytest.raises(DadosInvalidos, match="momento desconhecido 'Abertura'"):
        carregar_biblioteca(pasta / "biblioteca.json")


@pytest.mark.parametrize("entrada,saida", [("Comunhão II", "Comunhão"), ("Comunhão I", "Comunhão"),
                                           ("Pós-Comunhão", "Pós-Comunhão"), ("Entrada", "Entrada")])
def test_momento_base(entrada, saida):
    assert momento_base(entrada) == saida


def test_link_de_busca_escapa_acentos():
    assert link_busca_youtube("Ó Hóstia", "Frisina").url.endswith("%C3%93+H%C3%B3stia+Frisina")


# ---- site ---------------------------------------------------------------------

def test_todas_as_paginas_sao_geradas(agenda, bib):
    paginas = renderizar_paginas(agenda, bib)
    assert set(paginas) == {"index.html", "missas.html", "biblioteca.html", "montar.html",
                            "repertorio/2026-12-13.html"}
    for nome, html in paginas.items():
        assert html.startswith("<!DOCTYPE html>"), nome
        assert "{{" not in html and "{%" not in html, nome
        assert "Missas do mês" in html, nome  # menu presente em todas


def test_menu_marca_a_pagina_atual(agenda, bib):
    p = renderizar_paginas(agenda, bib)
    assert 'href="biblioteca.html" aria-label="Biblioteca" aria-current="page"' in p["biblioteca.html"]
    assert 'href="../missas.html" aria-label="Missas do mês" aria-current="page"' in p["repertorio/2026-12-13.html"]


def test_menu_tem_nome_acessivel_em_qualquer_largura(agenda, bib):
    # No celular o rótulo longo some e o curto é aria-hidden: o nome vem do aria-label.
    p = renderizar_paginas(agenda, bib)["index.html"]
    for rotulo in ["Início", "Missas do mês", "Biblioteca", "Montar repertório"]:
        assert f'aria-label="{rotulo}"' in p


def test_paginas_nao_usam_servicos_externos_de_fonte(agenda, bib):
    for nome, html in renderizar_paginas(agenda, bib).items():
        assert "fonts.googleapis" not in html and "fonts.gstatic" not in html, nome


def test_exemplo_nao_tem_nomes_reais_dos_cantores():
    # Os nomes do repertório de exemplo são fictícios (P1 da revisão de segurança).
    texto = (RAIZ / "data" / "missa-2026-12-13.json").read_text(encoding="utf-8")
    for nome in ["Laura", "Brenda", "Deniele", "Danyele", "Márcio", "Diego"]:
        assert nome not in texto
    assert not (RAIZ / "data" / "fonte").exists() or "data/fonte/" in (RAIZ / ".gitignore").read_text()


def test_gerar_site_grava_arquivos(tmp_path, agenda, bib):
    gerar_site(agenda, bib, RAIZ / "assets" / "logo.png", tmp_path)
    for rel in ["index.html", "missas.html", "biblioteca.html", "montar.html", "repertorio/2026-12-13.html",
                "assets/cantai.css", "assets/cantai.js", "assets/pdf-repertorio.js", "assets/simbolos.js",
                "assets/fontes.js", "assets/cantai-c.svg", "assets/cantai-c-mini.svg", "assets/logo.jpg",
                "assets/vendor/pdf-lib.min.js", "assets/vendor/fontkit.umd.min.js"]:
        assert (tmp_path / rel).is_file(), rel
    assert (tmp_path / "assets" / "logo.jpg").read_bytes()[:2] == b"\xff\xd8"  # JPEG


def test_json_da_biblioteca_tem_ids_sequenciais(bib):
    js = biblioteca_para_site(bib)
    assert [m["id"] for m in js["musicas"]] == list(range(len(js["musicas"])))


def test_fontes_do_pdf_vao_em_base64(tmp_path):
    import base64, re
    from angelorum.site import FONTES_PDF, fontes_js
    js = fontes_js()
    dados = json.loads(re.search(r"window\.CantaiFontes=(\{.*\});", js).group(1))
    assert set(dados) == set(FONTES_PDF) | {"capa"}
    for k, v in dados.items():
        bruto = base64.b64decode(v)
        assert bruto[:4] in (b"\x00\x01\x00\x00", b"\x89PNG"), k   # TrueType ou PNG


def test_simbolos_da_capa():
    import re
    from angelorum.site import ESTATICOS
    texto = (ESTATICOS / "simbolos.js").read_text(encoding="utf-8")
    ids = re.findall(r'"id": "([a-z]+)"', texto)
    assert len(ids) == len(set(ids)) >= 10
    assert ids[0] == "cantai"


def test_marca_cantai_em_todas_as_paginas(agenda, bib):
    for nome, html in renderizar_paginas(agenda, bib).items():
        assert 'aria-label="Cantai"' in html, nome
        assert "cantai.js" in html, nome


def test_montar_tem_pdf_e_cifras(agenda, bib):
    html = renderizar_paginas(agenda, bib)["montar.html"]
    assert "Baixar PDF do repertório" in html
    assert "pdf-repertorio.js" in html and "simbolos.js" in html
    assert "Adicionar cifra ou partitura" in html


def test_momentos_especiais(bib):
    assert "Antífona Mariana" in bib.momentos and "Adoração ao Santíssimo" in bib.momentos
    assert "Antífona Mariana" in next(m for m in bib.musicas if m.titulo == "Salve Regina").momentos
