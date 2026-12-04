"""Linha de comando do Angelorum.

Exemplos:
    python -m angelorum site                          # gera o site inteiro em dist/
    python -m angelorum pdf                           # PDF do repertório padrão
    python -m angelorum pdf -d data/missa-2027-01-10.json
    python -m angelorum tudo                          # site + PDF
    python -m angelorum validar                       # confere agenda, biblioteca e repertórios
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from . import __version__
from .catalogo import carregar_agenda, carregar_biblioteca
from .dados import DadosInvalidos, carregar

RAIZ = Path(__file__).resolve().parents[2]
DADOS_PADRAO = RAIZ / "data" / "missa-2026-12-13.json"
AGENDA_PADRAO = RAIZ / "data" / "agenda.json"
BIBLIOTECA_PADRAO = RAIZ / "data" / "biblioteca.json"
LOGO_PADRAO = RAIZ / "assets" / "logo.png"
DIST = RAIZ / "dist"


def _args(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="angelorum",
        description="Gera o site (início, missas do mês, biblioteca, montar repertório) e o PDF do repertório.",
    )
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    p.add_argument("comando", choices=["pdf", "site", "tudo", "validar"],
                   help="pdf, site, tudo (os dois) ou validar (só confere os dados)")
    p.add_argument("-d", "--dados", type=Path, default=DADOS_PADRAO, help="repertório usado no PDF")
    p.add_argument("-a", "--agenda", type=Path, default=AGENDA_PADRAO, help="agenda de missas (site)")
    p.add_argument("-b", "--biblioteca", type=Path, default=BIBLIOTECA_PADRAO, help="biblioteca de músicas (site)")
    p.add_argument("-l", "--logo", type=Path, default=LOGO_PADRAO, help="imagem da logo (PNG ou JPG)")
    p.add_argument("-o", "--saida", type=Path, default=None,
                   help="destino: pasta do site (comando site) ou arquivo do PDF (comando pdf); padrão: dist/")
    p.add_argument("--html-debug", type=Path, default=None,
                   help="salva o HTML intermediário do PDF, útil para ajustar o layout")
    return p.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    a = _args(argv)
    try:
        rep = carregar(a.dados) if a.comando in ("pdf", "tudo", "validar") else None
        agenda = carregar_agenda(a.agenda) if a.comando in ("site", "tudo", "validar") else None
        bib = carregar_biblioteca(a.biblioteca, agenda) if agenda else None
    except (DadosInvalidos, FileNotFoundError) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2

    if rep:
        print(f"✓ {a.dados.name}: {len(rep.musicas)} músicas "
              f"({rep.total_a_confirmar} a confirmar), {len(rep.ensaios)} ensaios")
    if agenda:
        print(f"✓ {a.agenda.name}: {len(agenda.missas)} missas, {len(agenda.publicadas())} com repertório publicado")
        print(f"✓ {a.biblioteca.name}: {len(bib.musicas)} músicas, {len(bib.momentos)} momentos, {len(bib.tempos)} tempos")
    if a.comando == "validar":
        return 0

    if a.comando in ("site", "tudo"):
        from .site import gerar_site
        destino = a.saida if (a.saida and a.comando == "site") else DIST
        arquivos = gerar_site(agenda, bib, a.logo, destino)
        print(f"✓ site → {destino}/ ({len(arquivos)} arquivos)")
    if a.comando in ("pdf", "tudo"):
        from .pdf import gerar_pdf  # importa Playwright só quando precisa
        destino = a.saida if (a.saida and a.comando == "pdf") else DIST / f"Repertorio_{rep.missa.data.isoformat()}.pdf"
        print(f"✓ pdf  → {gerar_pdf(rep, a.logo, destino, a.html_debug)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
