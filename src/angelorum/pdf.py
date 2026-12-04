"""Geração do repertório em PDF.

Pipeline:
    1. JSON  ─► objetos `Repertorio` (dados.py)
    2. Jinja2 renderiza `templates/pdf.html.j2` + `templates/pdf.css` em um HTML autocontido
       (logo e QR codes embutidos como data: URI)
    3. Chromium headless (Playwright) imprime o HTML em A4, com rodapé numerado
    4. pypdf + reportlab aplicam um "papel" pergaminho com moldura dourada atrás de cada página
       (o Chromium só pinta o fundo dentro da área útil; as margens ficariam brancas)
"""

from __future__ import annotations

import base64
import io
import tempfile
from pathlib import Path

import qrcode
import qrcode.image.svg
from jinja2 import Environment, FileSystemLoader, select_autoescape
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

from .dados import Repertorio, romano

TEMPLATES = Path(__file__).parent / "templates"

# Cores do papel de fundo (mesmas variáveis --paper e --gold do CSS)
COR_PAPEL = (0xFB / 255, 0xF6 / 255, 0xEA / 255)
COR_MOLDURA = (0xB8 / 255, 0x90 / 255, 0x2F / 255)

RODAPE = (
    "<div style='width:100%;text-align:center;font-size:7pt;color:#8a7d66;font-family:Georgia,serif'>"
    "{grupo} · {titulo} · <span class='pageNumber'></span>/<span class='totalPages'></span></div>"
)


def qr_svg_b64(url: str) -> str:
    """QR code vetorial (SVG) em base64 — nítido em qualquer resolução de impressão."""
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=0, box_size=10)
    buf = io.BytesIO()
    img.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


def renderizar_html(rep: Repertorio, logo: Path) -> str:
    """Monta o HTML de impressão a partir do template Jinja2."""
    env = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html", "j2"]))
    env.filters["romano"] = romano
    return env.get_template("pdf.html.j2").render(
        rep=rep,
        css=(TEMPLATES / "pdf.css").read_text(encoding="utf-8"),
        logo_b64=base64.b64encode(logo.read_bytes()).decode(),
        qrs=[qr_svg_b64(m.links[0].url) for m in rep.musicas],
    )


def _papel_de_fundo(destino: Path) -> None:
    """Uma página A4 pergaminho com moldura dourada fina, usada como camada de fundo."""
    c = canvas.Canvas(str(destino), pagesize=A4)
    c.setFillColorRGB(*COR_PAPEL)
    c.rect(0, 0, *A4, stroke=0, fill=1)
    c.setStrokeColorRGB(*COR_MOLDURA)
    c.setLineWidth(0.6)
    c.rect(5 * mm, 4 * mm, A4[0] - 10 * mm, A4[1] - 9 * mm)
    c.save()


def _aplicar_fundo(pdf: Path, fundo: Path) -> None:
    leitor = PdfReader(pdf)
    escritor = PdfWriter()
    for pagina in leitor.pages:
        base = PdfReader(fundo).pages[0]   # nova cópia por página
        base.merge_page(pagina)            # conteúdo por cima do papel
        escritor.add_page(base)
    escritor.add_metadata({"/Title": "Repertório", "/Author": "Ministério Angelorum"})
    with open(pdf, "wb") as f:
        escritor.write(f)


def gerar_pdf(rep: Repertorio, logo: Path, saida: Path, html_debug: Path | None = None) -> Path:
    """Gera o PDF final em `saida`. Se `html_debug` for passado, salva também o HTML intermediário."""
    html = renderizar_html(rep, logo)
    saida.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        pagina_html = html_debug or (tmp / "repertorio.html")
        pagina_html.write_text(html, encoding="utf-8")

        with sync_playwright() as p:
            navegador = p.chromium.launch()
            pagina = navegador.new_page()
            pagina.goto(pagina_html.resolve().as_uri())
            pagina.wait_for_load_state("networkidle")
            pagina.evaluate("document.fonts.ready")
            pagina.pdf(
                path=str(saida),
                format="A4",
                print_background=True,
                prefer_css_page_size=True,
                display_header_footer=True,
                header_template="<span></span>",
                footer_template=RODAPE.format(grupo=rep.grupo, titulo=rep.missa.titulo),
            )
            navegador.close()

        fundo = tmp / "fundo.pdf"
        _papel_de_fundo(fundo)
        _aplicar_fundo(saida, fundo)
    return saida
