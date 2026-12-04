# Arquitetura

Este documento descreve como o Angelorum está organizado por dentro: o fluxo dos dados, a responsabilidade de cada
módulo e o porquê de cada decisão técnica.

## 1. Fluxo completo

```
 data/missa-*.json ──► dados.carregar() ──► Repertorio ──────────────────────────► pdf.gerar_pdf() ─► PDF
        ▲                                        ▲
        │ "repertorio"                           │ (um por missa publicada)
 data/agenda.json ────► catalogo.carregar_agenda() ──► Agenda ─────┐
                                                                   │
 data/biblioteca.json ► catalogo.carregar_biblioteca(…, agenda) ──► Biblioteca
                         (cadastro + músicas dos repertórios)      │
                                                                   ▼
                                                     site.gerar_site(agenda, biblioteca, logo, dist/)
                                                       ├─ Jinja2: templates/site/*.html.j2
                                                       ├─ dados de cada página → JSON dentro de <script>
                                                       └─ static/ (css, js) + logo.jpg → dist/assets/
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

### `src/angelorum/catalogo.py` — agenda e biblioteca

- **`carregar_agenda(caminho)`** lê `agenda.json`, valida cada missa e, quando ela tem `"repertorio"`, carrega o
  repertório com `dados.carregar()`. Confere se a data da agenda é a mesma do repertório (erro claro se não for),
  completa horário/local que a agenda não informou, ordena por data e recusa duas missas na mesma data.
- **`carregar_biblioteca(caminho, agenda)`** monta a biblioteca em duas passagens:
  1. músicas de todos os repertórios publicados, com os **links reais**; o momento vira o "momento base"
     (`Comunhão II` → `Comunhão`), os tempos vêm de `marcacoes_do_repertorio`, e títulos em `ignorar_do_repertorio`
     (o "Salmo Responsorial" genérico) ficam de fora; a mesma música em duas missas vira uma entrada só, com as duas
     datas em `cantada_em`;
  2. músicas cadastradas; se o título já veio de um repertório (comparação sem acento, caixa ou pontuação), só
     soma momentos/tempos/nota; senão entra nova — e, sem `links`, recebe um **link de busca no YouTube**
     (`busca=True`), para o site deixar claro que ainda não é uma gravação escolhida.
- Todo momento e tempo citado precisa existir nas listas `momentos` e `tempos`; um erro de digitação é recusado com
  a música e o nome errado na mensagem.
- `agenda_para_site()` e `biblioteca_para_site()` geram o JSON compacto que as páginas usam.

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

- `MENU` define as quatro entradas da navegação (rótulo longo para o computador, curto para a barra do celular).
- `renderizar_paginas(agenda, biblioteca)` devolve `{caminho: HTML}` para `index.html`, `missas.html`,
  `biblioteca.html`, `montar.html` e um `repertorio/AAAA-MM-DD.html` por missa publicada. Cada página recebe `raiz`
  (`""` ou `"../"`) para os caminhos relativos funcionarem tanto no disco quanto no GitHub Pages.
- `gerar_site(...)` grava as páginas, apaga páginas de repertório antigas (uma missa pode ter saído da agenda), copia
  `angelorum.css`/`angelorum.js` e grava a logo como JPEG (`logo_jpeg()`, ≈90 KB).
- `json_para_script()` serializa os dados trocando `</` por `<\/`.

### `src/angelorum/templates/static/angelorum.js` — funções do navegador

Objeto global `Angelorum` usado por todas as páginas: `esc()` (escapar texto), datas locais (`data`, `hoje`,
`diasAte`, `contagem`), `ler`/`gravar` no `localStorage` com `try/catch`, `toast()`, `copiar()` para a área de
transferência, `links()` (botões ▶ Ouvir / Buscar no YouTube) e o **rascunho** do Montar repertório
(`rascunho()`, `salvarRascunho()`, `adicionarAoRascunho()`), que também é usado pela biblioteca e pela página de
repertório.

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
| `site/base.html.j2` | molde comum: `<head>`, menu (com ícones para o celular), rodapé, scripts |
| `site/inicio.html.j2` | início animado, próxima missa, atalhos, missas do mês |
| `site/missas.html.j2` | calendário e cartões das missas |
| `site/biblioteca.html.j2` | filtros, busca e lista de músicas |
| `site/montar.html.j2` | editor do repertório, prévia, mensagem do WhatsApp e JSON |
| `site/repertorio.html.j2` | página de um repertório publicado |
| `static/angelorum.css` · `static/angelorum.js` | estilo e funções compartilhados |

## 3. Decisões e alternativas consideradas

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| JSON como fonte de dados | Ler direto o texto do WhatsApp | O texto tem formatação livre ("Talvez", links soltos, rótulos acima de links). Um formato estruturado e validado evita que um asterisco a mais quebre tudo; o texto original fica guardado em `data/fonte/`. |
| HTML + CSS + Chromium para o PDF | Só reportlab (desenho por coordenadas) | Grid, quebra de página e tipografia saem prontos do CSS; o mesmo vocabulário visual do site. |
| QR code em SVG | PNG | Nitidez em qualquer impressora e arquivo menor. |
| Papel mesclado com pypdf | `@page { margin: 0 }` | Mantém o rodapé numerado nativo do Chromium. |
| Site estático multipágina com `assets/` compartilhado (v1.1) | Um único HTML (v1.0) ou aplicativo com servidor | Com cinco páginas, repetir CSS, JS e logo em cada uma pesaria; um site estático continua abrindo do disco e no GitHub Pages sem configuração. |
| Uma página por repertório | Repertórios carregados por `fetch()` | `fetch()` de arquivos locais é bloqueado quando o site é aberto direto do disco. |
| Montar repertório gera mensagem e JSON | Salvar direto no GitHub pelo navegador | Exigiria login/token do GitHub dentro do site; copiar e colar mantém o site sem credenciais. |
| Link de busca para músicas sem gravação | Escolher um vídeo qualquer | Um vídeo escolhido sem ouvir pode ser a versão errada; a busca é honesta e o grupo fixa a gravação depois. |
| JavaScript puro | React/Vue | A lógica de cada página cabe em poucas centenas de linhas; uma biblioteca só aumentaria o peso. |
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

- **Nova missa:** montar no site (Montar repertório), salvar o JSON em `data/` e apontar a missa da agenda para ele
  (ver `GUIA-DE-USO.md`).
- **Nova página:** criar `templates/site/<nome>.html.j2` estendendo `base.html.j2`, incluir em `MENU` e em
  `renderizar_paginas()`.
- **Outra logo/grupo:** `-l` e o campo `grupo` no JSON.
- **Novo formato de saída:** criar `src/angelorum/<formato>.py` com uma função `gerar_<formato>(rep, logo, saida)` e
  adicionar o comando em `__main__.py`; os dados já chegam validados.
- **Cores:** variáveis CSS no topo de `pdf.css` e de `static/angelorum.css`, e as constantes `COR_PAPEL`/`COR_MOLDURA`
  em `pdf.py`.
