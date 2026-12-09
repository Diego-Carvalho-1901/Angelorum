"""Carregamento e validação do arquivo JSON de repertório.

O arquivo de dados é a única fonte de verdade do projeto: o PDF e o site
são gerados a partir dele. Este módulo converte o JSON em objetos Python
tipados (dataclasses) e falha cedo, com mensagens claras, se algum campo
obrigatório estiver faltando.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
           "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"]


class DadosInvalidos(ValueError):
    """Erro levantado quando o JSON de repertório não segue o formato esperado."""


@dataclass
class Link:
    rotulo: str
    url: str

    def __post_init__(self) -> None:
        # Só links absolutos https:// (o mesmo critério do site para os links que os grupos digitam).
        p = urlparse(str(self.url))
        if p.scheme != "https" or not p.netloc or p.username or p.password:
            raise DadosInvalidos(f"Link recusado (use um endereço https://): {self.url!r}")


@dataclass
class Voz:
    voz: str        # Soprano, Contralto, Tenor, Baixo...
    cantores: str   # texto livre: "Ana, Beatriz e Clara"

    def nomes(self) -> list[str]:
        """Separa 'Ana, Beatriz e Clara' em ['Ana', 'Beatriz', 'Clara']."""
        partes = re.split(r",\s*|\s+e\s+", self.cantores)
        return [p.strip() for p in partes if p.strip()]


@dataclass
class DivisaoVocal:
    trecho: str     # "Divisão vocal", "Refrão · divisão vocal"...
    vozes: list[Voz]


@dataclass
class Musica:
    momento: str
    titulo: str
    autor: str
    links: list[Link]
    a_confirmar: bool = False
    divisoes_vocais: list[DivisaoVocal] = field(default_factory=list)
    observacao: str | None = None


@dataclass
class Ensaio:
    data: str
    nome: str
    local: str
    horario: str


@dataclass
class Missa:
    titulo: str
    tempo_liturgico: str
    data: date
    data_curta: str
    dia_semana: str
    horario: str
    chegada_grupo: str
    local: str
    cidade: str
    destaque: str | None = None   # ex.: "Gaudete" no 3º Domingo do Advento


@dataclass
class Repertorio:
    grupo: str
    missa: Missa
    ensaios: list[Ensaio]
    musicas: list[Musica]

    # ---- utilidades usadas pelos templates ---------------------------------
    @property
    def local_comum_ensaios(self) -> str | None:
        """Se todos os ensaios forem no mesmo lugar, devolve esse lugar."""
        locais = {e.local for e in self.ensaios}
        return locais.pop() if len(locais) == 1 else None

    @property
    def total_a_confirmar(self) -> int:
        return sum(1 for m in self.musicas if m.a_confirmar)

    def cantores(self) -> list[str]:
        """Lista única (na ordem em que aparecem) de todos os cantores citados."""
        vistos: list[str] = []
        for m in self.musicas:
            for d in m.divisoes_vocais:
                for v in d.vozes:
                    for n in v.nomes():
                        if n not in vistos:
                            vistos.append(n)
        return vistos


def romano(n: int) -> str:
    """Numeração em algarismos romanos (1 → I) usada na ordem da missa."""
    if not 1 <= n <= len(ROMANOS):
        raise ValueError(f"Número fora do intervalo suportado: {n}")
    return ROMANOS[n - 1]


# ---- leitura -------------------------------------------------------------------

def _exigir(obj: dict, chave: str, contexto: str):
    if chave not in obj or obj[chave] in (None, ""):
        raise DadosInvalidos(f"Campo obrigatório ausente: '{chave}' em {contexto}")
    return obj[chave]


def _musica(obj: dict, i: int) -> Musica:
    ctx = f"repertorio[{i}]"
    links = [Link(_exigir(l, "rotulo", f"{ctx}.links"), _exigir(l, "url", f"{ctx}.links"))
             for l in _exigir(obj, "links", ctx)]
    if not links:
        raise DadosInvalidos(f"{ctx} precisa de pelo menos um link")
    divisoes = [
        DivisaoVocal(
            trecho=_exigir(d, "trecho", f"{ctx}.divisoes_vocais"),
            vozes=[Voz(_exigir(v, "voz", ctx), _exigir(v, "cantores", ctx)) for v in d["vozes"]],
        )
        for d in obj.get("divisoes_vocais", [])
    ]
    return Musica(
        momento=_exigir(obj, "momento", ctx),
        titulo=_exigir(obj, "titulo", ctx),
        autor=_exigir(obj, "autor", ctx),
        links=links,
        a_confirmar=bool(obj.get("a_confirmar", False)),
        divisoes_vocais=divisoes,
        observacao=obj.get("observacao"),
    )


def carregar(caminho: str | Path) -> Repertorio:
    """Lê o JSON de repertório e devolve um objeto `Repertorio` validado."""
    caminho = Path(caminho)
    try:
        bruto = json.loads(caminho.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        raise DadosInvalidos(f"JSON inválido em {caminho}: {e}") from e

    m = _exigir(bruto, "missa", "raiz")
    try:
        data_missa = date.fromisoformat(_exigir(m, "data", "missa"))
    except ValueError as e:
        raise DadosInvalidos("missa.data deve estar no formato AAAA-MM-DD") from e

    missa = Missa(
        titulo=_exigir(m, "titulo", "missa"),
        tempo_liturgico=_exigir(m, "tempo_liturgico", "missa"),
        data=data_missa,
        data_curta=m.get("data_curta") or data_missa.strftime("%d/%m"),
        dia_semana=m.get("dia_semana", ""),
        horario=_exigir(m, "horario", "missa"),
        chegada_grupo=_exigir(m, "chegada_grupo", "missa"),
        local=_exigir(m, "local", "missa"),
        cidade=_exigir(m, "cidade", "missa"),
        destaque=m.get("destaque"),
    )
    ensaios = [Ensaio(_exigir(e, "data", "ensaios"), e.get("nome", "Ensaio"),
                      _exigir(e, "local", "ensaios"), e.get("horario", "A definir"))
               for e in bruto.get("ensaios", [])]
    musicas = [_musica(obj, i) for i, obj in enumerate(_exigir(bruto, "repertorio", "raiz"))]
    if len(musicas) > len(ROMANOS):
        raise DadosInvalidos(f"Máximo de {len(ROMANOS)} músicas por repertório")

    return Repertorio(grupo=bruto.get("grupo", "Ministério Angelorum"),
                      missa=missa, ensaios=ensaios, musicas=musicas)


def para_dict_site(rep: Repertorio) -> dict:
    """Formato compacto consumido pelo JavaScript do site."""
    return {
        "missa": {"data": rep.missa.data.isoformat()},
        "ensaios": [e.__dict__ for e in rep.ensaios],
        "cantores": rep.cantores(),
        "rep": [
            {
                "momento": m.momento, "titulo": m.titulo, "autor": m.autor,
                "talvez": m.a_confirmar, "nota": m.observacao,
                "links": [[l.rotulo, l.url] for l in m.links],
                "vozes": {d.trecho: [[v.voz, v.cantores] for v in d.vozes] for d in m.divisoes_vocais},
            }
            for m in rep.musicas
        ],
    }
