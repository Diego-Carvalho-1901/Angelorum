"""Roda os testes de lógica do JavaScript (tests/js) com o Node, se ele estiver instalado."""
import shutil
import subprocess
from pathlib import Path

import pytest

PASTA = Path(__file__).parent / "js"


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js não instalado")
def test_logica_do_navegador():
    r = subprocess.run(["node", "--test", *map(str, sorted(PASTA.glob("*.test.mjs")))], capture_output=True, text=True, timeout=120)
    assert r.returncode == 0, r.stdout[-4000:] + r.stderr[-2000:]
