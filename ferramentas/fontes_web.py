"""Gera as fontes da interface (WOFF2) a partir dos TTF de static/fontes/.

O site usa as mesmas fontes do PDF, servidas junto com as páginas: nenhuma folha de estilos ou fonte é pedida a
serviços externos (Google Fonts). Rodar de novo só se os TTF mudarem:

    pip install fonttools brotli
    python ferramentas/fontes_web.py
"""
from pathlib import Path

from fontTools.ttLib import TTFont

RAIZ = Path(__file__).resolve().parents[1] / "src" / "angelorum" / "templates" / "static"
ORIGEM, DESTINO = RAIZ / "fontes", RAIZ / "fontes-web"
FONTES = ["PirataOne-Regular", "EBGaramond-Regular", "EBGaramond-Italic", "EBGaramond-SemiBold",
          "JetBrainsMono-Regular", "JetBrainsMono-Bold"]


def main() -> None:
    DESTINO.mkdir(exist_ok=True)
    for nome in FONTES:
        f = TTFont(ORIGEM / f"{nome}.ttf")
        f.flavor = "woff2"
        f.save(DESTINO / f"{nome}.woff2")
        print(f"✓ {nome}.woff2  {(DESTINO / f'{nome}.woff2').stat().st_size // 1024} KB")
    (DESTINO / "OFL.txt").write_bytes((ORIGEM / "OFL.txt").read_bytes())


if __name__ == "__main__":
    main()
