"""Geração do site do repertório (uma única página HTML autocontida).

Pipeline:
    1. JSON  ─► objetos `Repertorio` (dados.py)
    2. A logo é convertida para JPEG (≈90 KB em vez de ≈450 KB do PNG) e embutida como data: URI
    3. Jinja2 renderiza `templates/site.html.j2`; os dados das músicas vão para o JavaScript
       da página como JSON, e o texto fixo (título, local, horários) já sai escrito no HTML
    4. O resultado é um único arquivo `index.html`, sem dependências locais, que pode ser
       aberto direto no navegador, publicado no GitHub Pages ou enviado como arquivo
"""

from __future__ import annotations

import base64
import io
import json
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from PIL import Image

from .dados import Repertorio, para_dict_site

TEMPLATES = Path(__file__).parent / "templates"

MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]


def logo_jpeg_b64(logo: Path, lado_max: int = 600, qualidade: int = 88) -> str:
    """Converte a logo para JPEG compacto em base64 (o fundo dela já é pergaminho, então não precisa de transparência)."""
    img = Image.open(logo).convert("RGB")
    img.thumbnail((lado_max, lado_max))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=qualidade, optimize=True)
    return base64.b64encode(buf.getvalue()).decode()


def data_por_extenso(rep: Repertorio) -> str:
    d = rep.missa.data
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


def json_para_script(dados: dict) -> str:
    """JSON seguro para ser colocado dentro de <script>: impede que um '</script>' no texto feche a tag."""
    return json.dumps(dados, ensure_ascii=False).replace("</", "<\\/")


def renderizar_site(rep: Repertorio, logo: Path) -> str:
    env = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html", "j2"]))
    return env.get_template("site.html.j2").render(
        rep=rep,
        logo_b64=logo_jpeg_b64(logo),
        dados_json=json_para_script(para_dict_site(rep)),
        subtitulo_destaque=rep.missa.destaque,
        data_extenso=data_por_extenso(rep),
    )


def gerar_site(rep: Repertorio, logo: Path, saida: Path) -> Path:
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(renderizar_site(rep, logo), encoding="utf-8")
    return saida
