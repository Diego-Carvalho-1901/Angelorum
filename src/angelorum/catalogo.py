"""Agenda de missas e biblioteca de músicas.

Dois arquivos complementam os repertórios em `data/`:

* `data/agenda.json`     — as missas de cada mês; uma missa aponta para o arquivo do
                           seu repertório quando ele já foi publicado.
* `data/biblioteca.json` — músicas por momento da missa e por tempo litúrgico.

A biblioteca é **montada** a partir de duas fontes:
    1. as músicas cadastradas em `biblioteca.json`;
    2. todas as músicas dos repertórios publicados na agenda (com seus links reais).
Música sem link próprio recebe um link de busca no YouTube, marcado como busca.
"""

from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path
from urllib.parse import quote_plus

from .dados import DadosInvalidos, Link, Repertorio, _exigir, carregar

DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]


# ---- agenda --------------------------------------------------------------------

@dataclass
class MissaAgenda:
    data: date
    titulo: str
    tempo_liturgico: str
    horario: str | None = None
    local: str | None = None
    cidade: str | None = None
    arquivo_repertorio: str | None = None
    nota: str | None = None
    repertorio: Repertorio | None = None

    @property
    def publicada(self) -> bool:
        return self.repertorio is not None

    @property
    def slug(self) -> str:
        """Nome da página do repertório: repertorio/2026-12-13.html"""
        return self.data.isoformat()

    @property
    def dia_semana(self) -> str:
        return DIAS[self.data.weekday()]


@dataclass
class Agenda:
    grupo: str
    missas: list[MissaAgenda]

    def publicadas(self) -> list[MissaAgenda]:
        return [m for m in self.missas if m.publicada]


def carregar_agenda(caminho: str | Path) -> Agenda:
    """Lê a agenda e carrega (e valida) o repertório de cada missa publicada."""
    caminho = Path(caminho)
    try:
        bruto = json.loads(caminho.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        raise DadosInvalidos(f"JSON inválido em {caminho}: {e}") from e

    missas: list[MissaAgenda] = []
    for i, m in enumerate(_exigir(bruto, "missas", "agenda")):
        ctx = f"agenda.missas[{i}]"
        try:
            d = date.fromisoformat(_exigir(m, "data", ctx))
        except ValueError as e:
            raise DadosInvalidos(f"{ctx}.data deve estar no formato AAAA-MM-DD") from e
        item = MissaAgenda(
            data=d,
            titulo=_exigir(m, "titulo", ctx),
            tempo_liturgico=m.get("tempo_liturgico", ""),
            horario=m.get("horario"),
            local=m.get("local"),
            cidade=m.get("cidade"),
            arquivo_repertorio=m.get("repertorio"),
            nota=m.get("nota"),
        )
        if item.arquivo_repertorio:
            rep = carregar(caminho.parent / item.arquivo_repertorio)
            if rep.missa.data != d:
                raise DadosInvalidos(
                    f"{ctx}: a data {d.isoformat()} não bate com a do repertório "
                    f"{item.arquivo_repertorio} ({rep.missa.data.isoformat()})")
            item.repertorio = rep
            # dados do repertório completam o que a agenda não disse
            item.horario = item.horario or rep.missa.horario
            item.local = item.local or rep.missa.local
            item.cidade = item.cidade or rep.missa.cidade
        missas.append(item)

    missas.sort(key=lambda x: x.data)
    datas = [m.data for m in missas]
    if len(datas) != len(set(datas)):
        raise DadosInvalidos("A agenda tem duas missas na mesma data; use horários num mesmo item ou datas distintas")
    return Agenda(grupo=bruto.get("grupo", "Cantai"), missas=missas)


# ---- biblioteca ----------------------------------------------------------------

@dataclass
class Tempo:
    nome: str
    cor: str
    descricao: str


@dataclass
class MusicaBiblioteca:
    titulo: str
    autor: str
    momentos: list[str]
    tempos: list[str] = field(default_factory=list)
    links: list[Link] = field(default_factory=list)
    busca: bool = False          # True quando o link é uma busca no YouTube, não um vídeo escolhido
    nota: str | None = None
    cantada_em: list[str] = field(default_factory=list)   # datas (DD/MM) em que o grupo já cantou


@dataclass
class Biblioteca:
    momentos: list[str]
    tempos: list[Tempo]
    musicas: list[MusicaBiblioteca]

    def por_momento(self, momento: str) -> list[MusicaBiblioteca]:
        return [m for m in self.musicas if momento in m.momentos]

    def por_tempo(self, tempo: str) -> list[MusicaBiblioteca]:
        return [m for m in self.musicas if tempo in m.tempos]


def link_busca_youtube(titulo: str, autor: str = "") -> Link:
    termo = f"{titulo} {autor}".strip()
    return Link("Buscar no YouTube", "https://www.youtube.com/results?search_query=" + quote_plus(termo))


def momento_base(momento: str) -> str:
    """'Comunhão II' → 'Comunhão'; 'Pós-Comunhão' fica igual."""
    return re.sub(r"\s+(I|II|III|IV|V)$", "", momento.strip())


def _chave(texto: str) -> str:
    """Chave para comparar títulos sem acento, caixa ou pontuação."""
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def carregar_biblioteca(caminho: str | Path, agenda: Agenda | None = None) -> Biblioteca:
    caminho = Path(caminho)
    try:
        bruto = json.loads(caminho.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        raise DadosInvalidos(f"JSON inválido em {caminho}: {e}") from e

    momentos = list(_exigir(bruto, "momentos", "biblioteca"))
    tempos = [Tempo(_exigir(t, "nome", "biblioteca.tempos"), t.get("cor", ""), t.get("descricao", ""))
              for t in bruto.get("tempos", [])]
    nomes_tempos = {t.nome for t in tempos}
    marcacoes: dict[str, list[str]] = bruto.get("marcacoes_do_repertorio", {})
    ignorar = {_chave(t) for t in bruto.get("ignorar_do_repertorio", [])}

    def conferir(ctx: str, ms: list[str], ts: list[str]):
        for x in ms:
            if x not in momentos:
                raise DadosInvalidos(f"{ctx}: momento desconhecido '{x}' (use um de biblioteca.momentos)")
        for x in ts:
            if x not in nomes_tempos:
                raise DadosInvalidos(f"{ctx}: tempo desconhecido '{x}' (use um de biblioteca.tempos)")

    musicas: list[MusicaBiblioteca] = []
    indice: dict[str, MusicaBiblioteca] = {}

    # 1) músicas dos repertórios publicados — vêm com links de verdade
    for missa in (agenda.publicadas() if agenda else []):
        for mus in missa.repertorio.musicas:
            k = _chave(mus.titulo)
            if k in ignorar:
                continue
            mom = momento_base(mus.momento)
            if k in indice:
                existente = indice[k]
                if mom not in existente.momentos:
                    existente.momentos.append(mom)
                existente.cantada_em.append(missa.repertorio.missa.data_curta)
                continue
            ts = marcacoes.get(mus.titulo, [])
            conferir(f"repertório {missa.slug} · {mus.titulo}", [mom], ts)
            item = MusicaBiblioteca(mus.titulo, mus.autor, [mom], list(ts), list(mus.links),
                                    cantada_em=[missa.repertorio.missa.data_curta])
            indice[k] = item
            musicas.append(item)

    # 2) músicas cadastradas na biblioteca
    for i, m in enumerate(_exigir(bruto, "musicas", "biblioteca")):
        ctx = f"biblioteca.musicas[{i}]"
        titulo, autor = _exigir(m, "titulo", ctx), _exigir(m, "autor", ctx)
        ms, ts = list(_exigir(m, "momentos", ctx)), list(m.get("tempos", []))
        conferir(ctx, ms, ts)
        k = _chave(titulo)
        if k in indice:   # já veio de um repertório: só soma as marcações
            ex = indice[k]
            ex.momentos += [x for x in ms if x not in ex.momentos]
            ex.tempos += [x for x in ts if x not in ex.tempos]
            ex.nota = ex.nota or m.get("nota")
            continue
        links = [Link(_exigir(l, "rotulo", ctx), _exigir(l, "url", ctx)) for l in m.get("links", [])]
        busca = not links
        item = MusicaBiblioteca(titulo, autor, ms, ts, links or [link_busca_youtube(titulo, autor)],
                                busca=busca, nota=m.get("nota"))
        indice[k] = item
        musicas.append(item)

    return Biblioteca(momentos=momentos, tempos=tempos, musicas=musicas)


# ---- formatos para o JavaScript do site ----------------------------------------

def agenda_para_site(agenda: Agenda) -> list[dict]:
    return [
        {
            "data": m.data.isoformat(), "titulo": m.titulo, "tempo": m.tempo_liturgico,
            "horario": m.horario, "local": m.local, "cidade": m.cidade, "nota": m.nota,
            "pagina": f"repertorio/{m.slug}.html" if m.publicada else None,
            "musicas": len(m.repertorio.musicas) if m.publicada else 0,
            "talvez": m.repertorio.total_a_confirmar if m.publicada else 0,
        }
        for m in agenda.missas
    ]


def biblioteca_para_site(b: Biblioteca) -> dict:
    return {
        "momentos": b.momentos,
        "tempos": [t.__dict__ for t in b.tempos],
        "musicas": [
            {
                "id": i, "titulo": m.titulo, "autor": m.autor, "momentos": m.momentos, "tempos": m.tempos,
                "links": [[l.rotulo, l.url] for l in m.links], "busca": m.busca, "nota": m.nota,
                "cantada": m.cantada_em,
            }
            for i, m in enumerate(b.musicas)
        ],
    }


def data_extenso(d: date) -> str:
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"
