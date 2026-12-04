"""Linha de comando do Angelorum.

Exemplos:
    python -m angelorum tudo                       # gera PDF e site com os padrões
    python -m angelorum site  -d data/outra.json   # só o site, a partir de outro arquivo
    python -m angelorum pdf   -o saida/rep.pdf     # só o PDF, em outro caminho
    python -m angelorum validar -d data/missa.json # só confere o JSON
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from . import __version__
from .dados import DadosInvalidos, carregar

RAIZ = Path(__file__).resolve().parents[2]
DADOS_PADRAO = RAIZ / "data" / "missa-2026-12-13.json"
LOGO_PADRAO = RAIZ / "assets" / "logo.png"
DIST = RAIZ / "dist"


def _args(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="angelorum",
        description="Gera o repertório da missa (PDF e site) a partir de um arquivo JSON.",
    )
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    p.add_argument("comando", choices=["pdf", "site", "tudo", "validar"],
                   help="o que gerar: pdf, site, tudo (os dois) ou validar (só confere o JSON)")
    p.add_argument("-d", "--dados", type=Path, default=DADOS_PADRAO, help="arquivo JSON do repertório")
    p.add_argument("-l", "--logo", type=Path, default=LOGO_PADRAO, help="imagem da logo (PNG ou JPG)")
    p.add_argument("-o", "--saida", type=Path, default=None,
                   help="caminho do arquivo gerado (só para 'pdf' ou 'site'); padrão: pasta dist/")
    p.add_argument("--html-debug", type=Path, default=None,
                   help="salva o HTML intermediário do PDF, útil para ajustar o layout")
    return p.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    a = _args(argv)
    try:
        rep = carregar(a.dados)
    except (DadosInvalidos, FileNotFoundError) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2

    print(f"✓ {a.dados.name}: {len(rep.musicas)} músicas "
          f"({rep.total_a_confirmar} a confirmar), {len(rep.ensaios)} ensaios")
    if a.comando == "validar":
        return 0

    nome = f"Repertorio_{rep.missa.data.isoformat()}"
    if a.comando in ("site", "tudo"):
        from .site import gerar_site
        destino = a.saida if (a.saida and a.comando == "site") else DIST / "index.html"
        print(f"✓ site → {gerar_site(rep, a.logo, destino)}")
    if a.comando in ("pdf", "tudo"):
        from .pdf import gerar_pdf  # importa Playwright só quando precisa
        destino = a.saida if (a.saida and a.comando == "pdf") else DIST / f"{nome}.pdf"
        print(f"✓ pdf  → {gerar_pdf(rep, a.logo, destino, a.html_debug)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
