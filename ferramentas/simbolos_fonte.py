"""Fonte dos símbolos da capa do PDF (Cantai) → src/angelorum/templates/static/simbolos.js

Os símbolos são desenhos de traço (line art), no estilo de gravura de santinho:
contornos dourados sobre o papel, com poucas áreas cheias. Cada forma fechada é
desenhada em duas camadas — "v" (preenchida com a cor do papel, para esconder o que
está atrás) e "s" (o contorno) —, então a ordem das camadas faz a sobreposição.

Depois de desenhado, cada símbolo é CENTRALIZADO e AJUSTADO automaticamente: a caixa
real do desenho (incluindo metade da espessura do traço) é calculada com `svgelements`
e o símbolo é transladado/escalado para caber centrado em 100×100. Assim nenhum
símbolo fica deslocado dentro do medalhão.

Uso:  python ferramentas/simbolos_fonte.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path

from svgelements import Matrix, Path as SvgPath

W = 2.8          # espessura padrão do traço (já na escala final 100×100)
FINO = 1.6       # traços de detalhe
AREA = 92        # lado do quadrado (centrado) onde o desenho precisa caber

DESTINO = Path(__file__).resolve().parents[1] / "src/angelorum/templates/static/simbolos.js"


# ---------------------------------------------------------------- ajudantes de desenho
def circ(cx, cy, r):
    return f"M{cx - r} {cy} A{r} {r} 0 1 0 {cx + r} {cy} A{r} {r} 0 1 0 {cx - r} {cy} Z"


def forma(d, w=W):
    """Forma fechada de traço: esconde o que está atrás e desenha o contorno."""
    return [("v", d), ("s", d, w)]


def traco(d, w=W):
    return [("s", d, w)]


def cheio(d):
    return [("f", d)]


def estrela(cx, cy, r1, r2, n=5, giro=-90):
    pts = []
    for i in range(2 * n):
        r = r1 if i % 2 == 0 else r2
        a = math.radians(giro + i * 180 / n)
        pts.append(f"{cx + r * math.cos(a):.2f} {cy + r * math.sin(a):.2f}")
    return "M" + " L".join(pts) + " Z"


def raios(cx, cy, r1, r2, angulos):
    d = ""
    for a in angulos:
        t = math.radians(a)
        d += f"M{cx + r1 * math.cos(t):.2f} {cy + r1 * math.sin(t):.2f} L{cx + r2 * math.cos(t):.2f} {cy + r2 * math.sin(t):.2f} "
    return d


def cruz_botonada(cx, cy, braco, haste_baixo, larg=5.0, bola=3.4):
    """Cruz latina de contorno com pontas em trevo (botões), como a do estandarte da referência."""
    camadas = []
    h = larg / 2
    d = (f"M{cx - h} {cy - braco} L{cx + h} {cy - braco} L{cx + h} {cy - h} L{cx + braco} {cy - h} L{cx + braco} {cy + h} "
         f"L{cx + h} {cy + h} L{cx + h} {cy + haste_baixo} L{cx - h} {cy + haste_baixo} L{cx - h} {cy + h} L{cx - braco} {cy + h} "
         f"L{cx - braco} {cy - h} L{cx - h} {cy - h} Z")
    for (x, y) in [(cx, cy - braco - bola * .6), (cx - braco - bola * .6, cy), (cx + braco + bola * .6, cy)]:
        camadas += forma(circ(x, y, bola), FINO)
    camadas += forma(d, FINO)
    return camadas


# ---------------------------------------------------------------- os símbolos
def maria():
    c = []
    # doze estrelas em volta (Ap 12,1)
    for i in range(12):
        a = math.radians(-90 + i * 30)
        c += cheio(estrela(50 + 47 * math.cos(a), 54 + 47 * math.sin(a), 3.4, 1.4))
    # coroa
    c += forma("M35 32 L38 21 L44 27 L50 16 L56 27 L62 21 L65 32 Z", FINO)
    c += forma("M34 32 L66 32 L66 37 L34 37 Z", FINO)
    for x, y, r in [(38, 19, 2), (50, 13.6, 2.4), (62, 19, 2)]:
        c += forma(circ(x, y, r), FINO)
    c += cheio(circ(50, 34.5, 1.1) + " " + circ(42, 34.5, .9) + " " + circ(58, 34.5, .9))
    # M em contorno
    c += forma("M22 86 L25 44 L29.5 44 L50 72 L70.5 44 L75 44 L78 86 L71.5 86 L69.5 60 L50 84 L30.5 60 L28.5 86 Z")
    # A entrelaçado por cima, com a travessa
    c += forma("M35 86 L48 41 L52 41 L65 86 L59 86 L50 55 L41 86 Z")
    c += forma("M43 69 L57 69 L56 73 L44 73 Z", FINO)
    c += traco("M17 86 L33 86 M67 86 L83 86", W)
    return c


def sagrado_coracao():
    c = []
    # raios de luz
    c += traco(raios(50, 52, 44, 52, [-160, -140, -40, -20, 0, 180, 20, 160]), FINO)
    # chamas (três línguas)
    chamas = ("M34 36 C28 26 32 18 38 12 C38 19 41 22 44 24 C44 15 47 8 50 1 C53 8 56 15 56 24 "
              "C59 22 62 19 62 12 C68 18 72 26 66 36 Z")
    c += forma(chamas)
    c += traco("M40 34 C38 28 40 24 42 22 M60 34 C62 28 60 24 58 22", FINO)
    # cruz no meio das chamas
    c += forma("M47.5 9 L52.5 9 L52.5 17 L59 17 L59 21.5 L52.5 21.5 L52.5 40 L47.5 40 L47.5 21.5 L41 21.5 L41 17 L47.5 17 Z", FINO)
    # coração
    coracao = ("M50 96 C34 86 13 72 12 52 C11 38 21 30 32 30 C41 30 47 36 50 42 C53 36 59 30 68 30 "
               "C79 30 89 38 88 52 C87 72 66 86 50 96 Z")
    c += forma(coracao)
    c += traco("M22 44 C24 38 28 35 33 35 M78 44 C76 38 72 35 67 35", FINO)
    # coroa de espinhos entrelaçada (passa um pouco para fora do coração)
    c += traco("M6 58 C16 50 26 66 36 58 C46 50 54 66 64 58 C74 50 84 66 94 58", 2.2)
    c += traco("M6 62 C16 70 26 54 36 62 C46 70 54 54 64 62 C74 70 84 54 94 62", 2.2)
    esp = ""
    for x, y, dx, dy in [(10, 56, -3, -5), (21, 59, 0, -6), (31, 61, 2, 6), (41, 56, -1, -6), (50, 62, 0, 6),
                         (59, 56, 1, -6), (69, 61, -2, 6), (79, 59, 0, -6), (90, 56, 3, -5), (16, 64, -1, 5), (84, 64, 1, 5)]:
        esp += f"M{x} {y} L{x + dx} {y + dy} "
    c += traco(esp, FINO)
    # ferida com gotas
    c += traco("M34 72 C37 74 39 77 40 80", 2.2)
    c += cheio("M41 82 C42.6 85 43.4 86.4 43.4 87.8 C43.4 89.3 42.1 90 41 90 C39.9 90 38.6 89.3 38.6 87.8 C38.6 86.4 39.4 85 41 82 Z")
    return c


def cruz():
    c = []
    # glória: raios atrás da cruz
    c += traco(raios(50, 42, 20, 34, [-135, -45, 45, 135, -112, -68, 68, 112, -158, -22, 22, 158]), FINO)
    # pontas floridas (trevos) — desenhadas antes, a cruz passa por cima
    def trevo(x, y, ang):
        t = math.radians(ang)
        ux, uy = math.cos(t), math.sin(t)
        px, py = -uy, ux
        d = circ(x + ux * 6, y + uy * 6, 5)
        e = circ(x + ux * 1 + px * 6, y + uy * 1 + py * 6, 4.4)
        f = circ(x + ux * 1 - px * 6, y + uy * 1 - py * 6, 4.4)
        return forma(e, W) + forma(f, W) + forma(d, W)
    c += trevo(50, 6, -90) + trevo(18, 42, 180) + trevo(82, 42, 0) + trevo(50, 92, 90)
    c += forma("M44 6 L56 6 L56 36 L82 36 L82 48 L56 48 L56 92 L44 92 L44 48 L18 48 L18 36 L44 36 Z")
    c += traco("M50 12 L50 34 M24 42 L42 42 M58 42 L76 42 M50 50 L50 86", FINO)
    c += forma("M50 36 L56 42 L50 48 L44 42 Z", FINO)
    return c


def calice():
    c = []
    c += traco(raios(50, 24, 20, 28, [-150, -120, -90, -60, -30, 180, 0]), FINO)
    c += forma(circ(50, 24, 16))
    c += traco(circ(50, 24, 12.5), FINO)
    c += forma("M48 14 L52 14 L52 22 L60 22 L60 26 L52 26 L52 34 L48 34 L48 26 L40 26 L40 22 L48 22 Z", FINO)
    # taça
    c += forma("M22 44 L78 44 C78 62 68 72 56 74 L44 74 C32 72 22 62 22 44 Z")
    c += traco("M25 52 L75 52 M28 58 Q50 64 72 58", FINO)
    # haste com nó e pé
    c += forma("M45 74 L55 74 L54 80 L46 80 Z", FINO)
    c += forma("M42 84 C42 79 58 79 58 84 C58 89 42 89 42 84 Z")
    c += forma("M46 88 L54 88 L55 92 L45 92 Z", FINO)
    c += forma("M45 92 L55 92 C66 93 74 96 76 100 L24 100 C26 96 34 93 45 92 Z")
    return c


def coroa():
    c = []
    c += cruz_botonada(50, 10, 6, 8, larg=3.6, bola=2.4)
    c += forma("M14 40 L28 62 L36 36 L50 58 L64 36 L72 62 L86 40 L82 80 L18 80 Z")
    for x, y, r in [(14, 37, 4), (36, 32, 3.6), (64, 32, 3.6), (86, 37, 4), (50, 26, 4.4)]:
        c += forma(circ(x, y, r), FINO)
    c += traco("M50 30 L50 58", FINO)
    c += forma("M16 80 L84 80 L84 94 L16 94 Z")
    for x in (26, 38, 50, 62, 74):
        c += forma(circ(x, 87, 2.6), FINO)
    c += forma("M50 64 L55 70 L50 76 L45 70 Z", FINO)
    c += forma(circ(30, 70, 2.8), FINO) + forma(circ(70, 70, 2.8), FINO)
    return c


def chirho():
    c = []
    c += traco("M50 10 L50 94 M22 34 L78 82 M78 34 L22 82", 5)
    c += traco("M50 12 L63 12 C77 12 80 22 80 27 C80 33 76 42 63 42 L50 42", 5)
    c += traco("M4 74 L12 54 L20 74 M7.5 66 L16.5 66", 3)
    c += traco("M80 74 L86 74 C80 70 80 62 84 58 C88 54 94 54 97 58 C101 62 101 70 95 74 L101 74", 3)
    return c


def estrela_belem():
    c = []
    pontas = "M50 0 L56 40 L98 48 L56 56 L50 100 L44 56 L2 48 L44 40 Z"
    menor = "M50 22 L58 37 L74 30 L64 46 L76 62 L60 56 L50 74 L40 56 L24 62 L36 46 L26 30 L42 37 Z"
    c += forma(menor)
    c += forma(pontas)
    c += traco("M50 6 L50 90 M8 48 L92 48", FINO)
    c += forma(circ(50, 48, 7))
    c += cheio(circ(50, 48, 3))
    return c


def lira():
    c = []
    c += forma("M30 16 C14 30 16 52 30 64 C36 70 40 74 42 80 L46 80 C44 72 38 66 34 60 C24 50 22 32 34 20 Z")
    c += forma("M70 16 C86 30 84 52 70 64 C64 70 60 74 58 80 L54 80 C56 72 62 66 66 60 C76 50 78 32 66 20 Z")
    c += forma(circ(31, 13, 6)) + forma(circ(69, 13, 6))
    c += forma("M22 24 Q50 18 78 24 L78 30 Q50 24 22 30 Z")
    c += traco("M38 28 L44 80 M45 27 L47.5 80 M50 26.5 L50 80 M55 27 L52.5 80 M62 28 L56 80", FINO)
    c += forma("M34 80 L66 80 L70 90 L30 90 Z")
    c += forma("M38 90 L62 90 L66 98 L34 98 Z", FINO)
    return c


def gregoriano():
    c = []
    c += traco("M2 30 L98 30 M2 44 L98 44 M2 58 L98 58 M2 72 L98 72", FINO)
    c += cheio("M8 24 L17 24 L17 33 L8 33 Z M8 38 L17 38 L17 47 L8 47 Z M4 22 L6.5 22 L6.5 49 L4 49 Z")
    c += cheio("M27 52 L37 51 L37 60 L27 61 Z M37 39 L47 38 L47 47 L37 48 Z M45 40 L47.5 40 L47.5 72 L45 72 Z")
    c += cheio("M56 25 L66 24 L66 33 L56 34 Z M66 38 L76 37 L76 46 L66 47 Z M74 39 L76.5 39 L76.5 68 L74 68 Z")
    c += cheio("M84 51 L90 45 L96 51 L90 57 Z")
    return c


SIMBOLOS = [
    ("coracao", "Sagrado Coração", sagrado_coracao),
    ("maria", "Maria (Ave Maria)", maria),
    ("cruz", "Cruz florida", cruz),
    ("calice", "Cálice e hóstia", calice),
    ("coroa", "Coroa (Cristo Rei)", coroa),
    ("chirho", "Chi-Rho", chirho),
    ("estrela", "Estrela de Belém", estrela_belem),
    ("lira", "Lira", lira),
    ("gregoriano", "Clave e neumas", gregoriano),
]


# ---------------------------------------------------------------- centralização automática
def normalizar(camadas):
    """Calcula a caixa real do desenho e centraliza/escala para caber em AREA×AREA no centro de 100×100."""
    x0 = y0 = math.inf
    x1 = y1 = -math.inf
    for cam in camadas:
        bb = SvgPath(cam[1]).bbox()
        if bb is None:
            continue
        m = (cam[2] / 2) if cam[0] in ("s", "sv") else 0
        x0, y0 = min(x0, bb[0] - m), min(y0, bb[1] - m)
        x1, y1 = max(x1, bb[2] + m), max(y1, bb[3] + m)
    k = AREA / max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    mat = Matrix(f"translate(50,50) scale({k}) translate({-cx},{-cy})")
    saida = []
    for cam in camadas:
        p = SvgPath(cam[1]) * mat
        p.reify()
        d = p.d()
        item = {"t": cam[0], "d": _arredondar(d)}
        if cam[0] in ("s", "sv"):
            if cam[2] < .05:
                continue
            item["w"] = round(cam[2] * k, 2)
        saida.append(item)
    return saida, k


def _arredondar(d):
    import re
    return re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group()):.2f}".rstrip("0").rstrip("."), d)


def main():
    lista = [{"id": "cantai", "nome": "C iluminado (Cantai)", "imagem": "cantai-c.png"}]
    for id_, nome, fn in SIMBOLOS:
        camadas, k = normalizar(fn())
        lista.append({"id": id_, "nome": nome, "camadas": camadas})
        print(f"{id_:12s} escala {k:.3f}  camadas {len(camadas)}")
    js = DESTINO.read_text(encoding="utf-8")
    inicio = js.index("window.CantaiSimbolos = ")
    fim = js.index("/* Desenho em SVG para a prévia")
    corpo = "window.CantaiSimbolos = [\n" + ",\n".join("  " + json.dumps(s, ensure_ascii=False) for s in lista) + "\n];\n\n"
    DESTINO.write_text(js[:inicio] + corpo + js[fim:], encoding="utf-8")
    print("→", DESTINO)


if __name__ == "__main__":
    main()
