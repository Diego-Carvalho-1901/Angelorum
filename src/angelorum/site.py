"""Geração do site do Ministério Angelorum (várias páginas estáticas).

Pipeline:
    1. agenda.json + repertórios  ─► Agenda (catalogo.py)
    2. biblioteca.json + repertórios publicados ─► Biblioteca (catalogo.py)
    3. Jinja2 renderiza cada página a partir de `templates/site/`; os dados que as páginas
       usam no JavaScript entram como JSON dentro de <script>
    4. CSS, JS e logo compartilhados vão para `dist/assets/`

Saída (pasta dist/):
    index.html                    início animado com a próxima missa e os atalhos
    missas.html                   calendário do mês e status de cada repertório
    biblioteca.html               músicas por momento da missa e por tempo litúrgico
    montar.html                   personalização: montar um repertório e copiar a mensagem/JSON
    repertorio/AAAA-MM-DD.html    uma página por repertório publicado
    assets/angelorum.css · angelorum.js · logo.jpg
"""

from __future__ import annotations

import io
import json
import shutil
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from PIL import Image

from .catalogo import (Agenda, Biblioteca, agenda_para_site, biblioteca_para_site, data_extenso)
from .dados import Repertorio, para_dict_site

TEMPLATES = Path(__file__).parent / "templates"
ESTATICOS = TEMPLATES / "static"

# (chave, rótulo, rótulo curto para a barra do celular, arquivo)
MENU = [
    ("inicio", "Início", "Início", "index.html"),
    ("missas", "Missas do mês", "Missas", "missas.html"),
    ("biblioteca", "Biblioteca", "Biblioteca", "biblioteca.html"),
    ("montar", "Montar repertório", "Montar", "montar.html"),
]


def logo_jpeg(logo: Path, lado_max: int = 640, qualidade: int = 88) -> bytes:
    """Logo em JPEG compacto (o fundo dela já é pergaminho, então a transparência não faz falta)."""
    img = Image.open(logo).convert("RGB")
    img.thumbnail((lado_max, lado_max))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=qualidade, optimize=True)
    return buf.getvalue()


def json_para_script(dados) -> str:
    """JSON seguro para ficar dentro de <script>: impede que um '</script>' no texto feche a tag."""
    return json.dumps(dados, ensure_ascii=False).replace("</", "<\\/")


def _ambiente() -> Environment:
    return Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html", "j2"]),
                       trim_blocks=True, lstrip_blocks=True)


def _contexto(grupo: str, pagina: str, raiz: str = "") -> dict:
    return {"grupo": grupo, "pagina": pagina, "raiz": raiz, "menu": MENU}


def renderizar_repertorio(rep: Repertorio, env: Environment | None = None) -> str:
    env = env or _ambiente()
    return env.get_template("site/repertorio.html.j2").render(
        **_contexto(rep.grupo, "missas", "../"),
        rep=rep,
        dados_json=json_para_script(para_dict_site(rep)),
        data_extenso=data_extenso(rep.missa.data),
    )


def renderizar_paginas(agenda: Agenda, biblioteca: Biblioteca) -> dict[str, str]:
    """Devolve {caminho relativo em dist/: HTML} para todas as páginas."""
    env = _ambiente()
    g = agenda.grupo
    agenda_js = json_para_script(agenda_para_site(agenda))
    bib_js = json_para_script(biblioteca_para_site(biblioteca))
    publicados = json_para_script([para_dict_site(m.repertorio) | {"missa": {
        "data": m.data.isoformat(), "titulo": m.titulo}} for m in agenda.publicadas()])

    paginas = {
        "index.html": env.get_template("site/inicio.html.j2").render(**_contexto(g, "inicio"), agenda_json=agenda_js),
        "missas.html": env.get_template("site/missas.html.j2").render(**_contexto(g, "missas"), agenda_json=agenda_js),
        "biblioteca.html": env.get_template("site/biblioteca.html.j2").render(**_contexto(g, "biblioteca"), biblioteca_json=bib_js),
        "montar.html": env.get_template("site/montar.html.j2").render(
            **_contexto(g, "montar"), biblioteca_json=bib_js, publicados_json=publicados),
    }
    for m in agenda.publicadas():
        paginas[f"repertorio/{m.slug}.html"] = renderizar_repertorio(m.repertorio, env)
    return paginas


def gerar_site(agenda: Agenda, biblioteca: Biblioteca, logo: Path, dist: Path) -> list[Path]:
    """Grava o site inteiro em `dist/` e devolve a lista de arquivos gerados."""
    dist.mkdir(parents=True, exist_ok=True)
    # remove páginas de repertório antigas (uma missa pode ter saído da agenda)
    shutil.rmtree(dist / "repertorio", ignore_errors=True)
    gerados: list[Path] = []
    for rel, html in renderizar_paginas(agenda, biblioteca).items():
        destino = dist / rel
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(html, encoding="utf-8")
        gerados.append(destino)
    assets = dist / "assets"
    assets.mkdir(exist_ok=True)
    for nome in ("angelorum.css", "angelorum.js"):
        shutil.copyfile(ESTATICOS / nome, assets / nome)
        gerados.append(assets / nome)
    (assets / "logo.jpg").write_bytes(logo_jpeg(logo))
    gerados.append(assets / "logo.jpg")
    return gerados
