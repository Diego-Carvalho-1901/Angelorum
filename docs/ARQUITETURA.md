# Arquitetura

Este documento descreve como o Angelorum está organizado por dentro: o fluxo dos dados, a responsabilidade de cada
módulo e o porquê de cada decisão técnica.

## 1. Fluxo completo

```
                       ┌───────────────────────────────┐
                       │ data/missa-2026-12-13.json    │  fonte única de verdade
                       └──────────────┬────────────────┘
                                      │ json.loads
                                      ▼
                       ┌───────────────────────────────┐
                       │ dados.carregar()              │  valida campo a campo,
                       │  → Repertorio (dataclasses)   │  levanta DadosInvalidos
                       └──────┬─────────────────┬──────┘
                              │                 │
             ┌────────────────▼───┐         ┌───▼──────────────────────────┐
             │ pdf.gerar_pdf()    │         │ site.gerar_site()            │
             │                    │         │                              │
             │ 1 QR SVG por música│         │ 1 logo PNG → JPEG base64     │
             │ 2 logo PNG base64  │         │ 2 para_dict_site() → JSON    │
             │ 3 Jinja2: pdf.html │         │ 3 Jinja2: site.html.j2       │
             │ 4 Chromium → PDF   │         │ 4 grava dist/index.html      │
             │ 5 reportlab: papel │         └──────────────────────────────┘
             │ 6 pypdf: mescla    │
             └────────────────────┘
```

## 2. Módulos

### `src/angelorum/dados.py` — modelo e validação

- **Dataclasses:** `Link`, `Voz`, `DivisaoVocal`, `Musica`, `Ensaio`, `Missa`, `Repertorio`.
  Tipagem explícita deixa os templates simples (`m.titulo`, `d.vozes`) e o código autoexplicativo.
- **`carregar(caminho)`** lê o JSON e monta os objetos. Cada campo obrigatório passa por `_exigir()`, que levanta
  `DadosInvalidos` com o nome do campo e a posição (`repertorio[3].links`). A data da missa precisa estar em ISO
  (`AAAA-MM-DD`); se não estiver, a mensagem diz o formato esperado.
- **Padrões:** `grupo` = "Ministério Angelorum"; `ensaios[].nome` = "Ensaio"; `ensaios[].horario` = "A definir";
  `missa.data_curta` = `DD/MM` calculado da data; `a_confirmar` = `false`.
- **Utilidades usadas pelos templates:**
  - `Voz.nomes()` separa `"Laura, Brenda e Deniele"` em `["Laura", "Brenda", "Deniele"]` (regex `,\s*|\s+e\s+`);
  - `Repertorio.cantores()` lista cada cantor uma vez, na ordem em que aparece — alimenta o "Quem é você?";
  - `Repertorio.local_comum_ensaios` devolve o local se todos os ensaios forem no mesmo lugar (evita repetir
    "Paróquia São Sebastião" três vezes);
  - `Repertorio.total_a_confirmar`;
  - `romano(n)` para a numeração I, II, III… (até XX).
- **`para_dict_site(rep)`** gera o formato compacto que o JavaScript do site consome (chaves curtas: `talvez`, `nota`,
  `vozes`), mantendo o template independente do formato do arquivo de dados.

### `src/angelorum/pdf.py` — PDF

1. `qr_svg_b64(url)` — QR code em **SVG** (`qrcode.image.svg.SvgPathImage`, sem borda), codificado em base64.
2. `renderizar_html(rep, logo)` — Jinja2 com `autoescape` ligado renderiza `pdf.html.j2`; o CSS de `pdf.css` é
   injetado inline para o HTML ficar autocontido. Filtro `romano` registrado no ambiente.
3. `gerar_pdf(...)` — grava o HTML num diretório temporário, abre no **Chromium headless** (Playwright), espera
   `networkidle` e `document.fonts.ready` (para a fonte já estar carregada na hora de imprimir) e chama `page.pdf()`
   com `format="A4"`, `print_background=True`, `prefer_css_page_size=True` e um rodapé HTML com numeração
   (`pageNumber`/`totalPages` são substituídos pelo próprio Chromium).
4. `_papel_de_fundo()` — reportlab desenha uma página A4 pergaminho (`#FBF6EA`) com moldura dourada (`#B8902F`,
   0,6 pt, a 5 mm das laterais e 4 mm do pé).
5. `_aplicar_fundo()` — pypdf pega uma cópia nova do papel para cada página e faz `merge_page` do conteúdo por cima.
   Também grava os metadados do PDF.

**Por que a etapa 4/5?** O Chromium pinta o `background` da página só dentro da área útil; as margens definidas em
`@page` ficam brancas. Zerar as margens resolveria o fundo, mas aí o rodapé numerado e o espaçamento entre páginas
teriam de ser reimplementados à mão. Mesclar um papel por baixo mantém as duas coisas.

### `src/angelorum/site.py` — site

- `logo_jpeg_b64()` reduz a logo para no máximo 600 px e converte para JPEG qualidade 88 (≈90 KB). O fundo da logo
  já é pergaminho, então a transparência do PNG não faz falta.
- `json_para_script()` serializa os dados e troca `</` por `<\/`, para que um texto como `</script>` dentro de um
  título não feche a tag.
- `renderizar_site()` passa para o template: o repertório (para o texto fixo), a logo, o JSON, o destaque litúrgico e a
  data por extenso ("13 de dezembro de 2026", com meses em português sem depender do *locale* do sistema).

### `src/angelorum/__main__.py` — linha de comando

- `argparse` com os comandos `pdf`, `site`, `tudo` e `validar`.
- Caminhos padrão calculados a partir da raiz do repositório (`Path(__file__).parents[2]`), então o comando funciona
  de qualquer pasta.
- O módulo `pdf` só é importado quando o comando precisa dele: quem só gera o site não precisa ter o Playwright
  instalado.
- Erros de dados são impressos em `stderr` e o processo sai com código `2`.

### `src/angelorum/templates/`

| Arquivo | Papel |
|---|---|
| `pdf.html.j2` | estrutura do PDF: cabeçalho, quadros, lista de músicas, rodapé |
| `pdf.css` | estilo de impressão em mm/pt, `@page` A4, `break-inside: avoid` |
| `site.html.j2` | página do site; HTML, CSS e JavaScript juntos, para gerar um arquivo único |

## 3. Decisões e alternativas consideradas

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| JSON como fonte de dados | Ler direto o texto do WhatsApp | O texto tem formatação livre ("Talvez", links soltos, rótulos acima de links). Um formato estruturado e validado evita que um asterisco a mais quebre tudo; o texto original fica guardado em `data/fonte/`. |
| HTML + CSS + Chromium para o PDF | Só reportlab (desenho por coordenadas) | Grid, quebra de página e tipografia saem prontos do CSS; o mesmo vocabulário visual do site. |
| QR code em SVG | PNG | Nitidez em qualquer impressora e arquivo menor. |
| Papel mesclado com pypdf | `@page { margin: 0 }` | Mantém o rodapé numerado nativo do Chromium. |
| Site em um único arquivo | Site com pasta de assets | Pode ser mandado no WhatsApp, aberto offline ou publicado sem configuração. |
| JavaScript puro | React/Vue | ~60 linhas de lógica; uma biblioteca só aumentaria o arquivo. |
| `localStorage` com `try/catch` | Cookies / servidor | Preferência é individual de cada cantor; nada precisa ser compartilhado. |
| Jinja2 com `autoescape` | f-strings | Escapa automaticamente `&`, `<`, aspas em títulos e nomes. |

## 4. Dependências

| Pacote | Uso |
|---|---|
| Jinja2 | templates do PDF e do site |
| playwright | Chromium headless para imprimir o PDF |
| pypdf | mesclar o papel de fundo nas páginas |
| reportlab | desenhar o papel pergaminho com moldura |
| qrcode | QR codes em SVG |
| Pillow | converter a logo para JPEG no site |
| pytest | testes (dependência de desenvolvimento) |

## 5. Pontos de extensão

- **Nova missa:** novo arquivo em `data/`, rodar com `-d` (ver `GUIA-DE-USO.md`).
- **Outra logo/grupo:** `-l` e o campo `grupo` no JSON.
- **Novo formato de saída:** criar `src/angelorum/<formato>.py` com uma função `gerar_<formato>(rep, logo, saida)` e
  adicionar o comando em `__main__.py`; os dados já chegam validados.
- **Cores:** variáveis CSS no topo de `pdf.css` e de `site.html.j2`, e as constantes `COR_PAPEL`/`COR_MOLDURA` em
  `pdf.py`.
