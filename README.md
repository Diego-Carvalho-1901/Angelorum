<div align="center">

<img src="assets/logo.png" alt="Logo do Ministério Angelorum" width="220">

# Angelorum

**Gerador de repertório de missa do Ministério Angelorum**

Transforma a lista de músicas que o grupo combina pelo WhatsApp em dois materiais prontos:
um **PDF para impressão** (A4, com QR codes) e um **site de uma página** para os cantores consultarem no celular.

![Python](https://img.shields.io/badge/Python-3.10%2B-1D2B45?logo=python&logoColor=D9B65C)
![Jinja2](https://img.shields.io/badge/Jinja2-templates-1D2B45)
![Playwright](https://img.shields.io/badge/Playwright-Chromium%20headless-1D2B45)
![Testes](https://img.shields.io/badge/testes-15%20passando-B8902F)
![Versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-B8902F)

</div>

---

## Sumário

1. [Contexto](#1-contexto)
2. [O que o projeto entrega](#2-o-que-o-projeto-entrega)
3. [Demonstração](#3-demonstração)
4. [Como funciona (visão geral)](#4-como-funciona-visão-geral)
5. [Estrutura do repositório](#5-estrutura-do-repositório)
6. [Instalação](#6-instalação)
7. [Uso](#7-uso)
8. [O arquivo de dados](#8-o-arquivo-de-dados)
9. [Do texto do WhatsApp para o JSON](#9-do-texto-do-whatsapp-para-o-json)
10. [O PDF em detalhes](#10-o-pdf-em-detalhes)
11. [O site em detalhes](#11-o-site-em-detalhes)
12. [Identidade visual](#12-identidade-visual)
13. [Testes](#13-testes)
14. [Publicando o site no GitHub Pages](#14-publicando-o-site-no-github-pages)
15. [Limitações conhecidas e próximos passos](#15-limitações-conhecidas-e-próximos-passos)
16. [Documentação complementar](#16-documentação-complementar)
17. [Créditos](#17-créditos)

---

## 1. Contexto

O **Ministério Angelorum** é um grupo de música litúrgica. Antes de cada missa, a coordenação manda no grupo do
WhatsApp um texto com a ordem da missa, o nome de cada música, o autor, links de referência (YouTube/Instagram) e,
quando há, a **divisão de vozes** (quem canta soprano, contralto, tenor e baixo). Uma segunda mensagem traz as
**datas dos ensaios** e as **informações da missa** (local, horário, horário de chegada).

Esse texto é ótimo para conversar, mas ruim para consultar: os links ficam longos, as músicas "talvez" se confundem
com as confirmadas e não dá para imprimir. Este projeto resolve isso.

A primeira versão foi feita para a **Primeira Missa do Padre Gabriel** — 13/12/2026, Terceiro Domingo do Advento
(*Gaudete*), na Paróquia São José Operário, em Planaltina - GO.

## 2. O que o projeto entrega

| Saída | Arquivo | Para quê |
|---|---|---|
| **PDF** | `dist/Repertorio_AAAA-MM-DD.pdf` | Imprimir e levar para a missa/ensaio. A4, 3 páginas, links clicáveis e um QR code por música que abre a gravação de referência. |
| **Site** | `dist/index.html` | Mandar no grupo. Uma página só, autocontida (logo embutida), funciona offline, adaptada para celular, com modo escuro. |

Recursos do site:

- **Contagem regressiva** até a missa ("Faltam 9 dias", "É amanhã!", "É hoje!").
- **"Quem é você?"** — cada cantor escolhe o próprio nome e a sua voz fica destacada em todas as músicas com divisão
  vocal; o número da música também muda de cor.
- **Esconder músicas a confirmar** — mostra só o repertório fechado.
- As duas escolhas ficam salvas no navegador de quem usa (`localStorage`).

> O PDF **não** é versionado (está no `.gitignore`): ele é gerado a qualquer momento com `python -m angelorum pdf`.

## 3. Demonstração

| Site — topo (desktop) | Site — celular |
|---|---|
| <img src="docs/img/site-desktop-topo.png" width="520"> | <img src="docs/img/site-mobile.png" width="220"> |

**Site com "Quem é você?" = Diego** (a linha do baixo fica destacada e os números das músicas dele ficam dourados):

<img src="docs/img/site-desktop-repertorio.png" width="640">

**PDF (3 páginas A4):**

| Página 1 | Página 2 | Página 3 |
|---|---|---|
| <img src="docs/img/pdf-pagina-1.png" width="260"> | <img src="docs/img/pdf-pagina-2.png" width="260"> | <img src="docs/img/pdf-pagina-3.png" width="260"> |

## 4. Como funciona (visão geral)

```
 Mensagens do WhatsApp            Fonte única de verdade                    Saídas
 ─────────────────────            ──────────────────────                    ──────
 data/fonte/*.txt   ──(extração)──►  data/missa-2026-12-13.json
                                              │
                                     dados.py │ carregar() + validação
                                              ▼
                                     objetos Repertorio (dataclasses)
                                       │                        │
                          pdf.py       │                        │   site.py
             Jinja2 (pdf.html.j2+css)  │                        │   Jinja2 (site.html.j2)
             + QR codes SVG            │                        │   + JSON para o JavaScript
             + logo em base64          ▼                        ▼   + logo JPEG em base64
             Chromium headless ──► PDF A4          dist/index.html (autocontido)
             pypdf + reportlab ──► papel pergaminho + moldura
                                       │
                                       ▼
                      dist/Repertorio_2026-12-13.pdf
```

Princípios:

1. **Um arquivo de dados, duas saídas.** PDF e site leem o mesmo JSON; corrigir uma música no JSON corrige as duas.
2. **Validar cedo.** Se faltar um campo obrigatório, o programa para com uma mensagem que diz *qual* campo e *onde*
   (ex.: `Campo obrigatório ausente: 'titulo' em repertorio[0]`).
3. **Saídas autocontidas.** Logo, QR codes e dados vão embutidos (data URIs). O site é um único `.html`; o PDF não
   depende de nada externo.
4. **HTML/CSS como motor de layout.** O PDF é desenhado em HTML + CSS (unidades em mm/pt) e impresso pelo Chromium,
   o que dá tipografia e grid de qualidade sem desenhar coordenadas à mão.

Detalhes técnicos completos em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## 5. Estrutura do repositório

```
Angelorum/
├── README.md                     ← este arquivo
├── CHANGELOG.md                  ← histórico de versões
├── pyproject.toml                ← pacote Python, dependências, comando `angelorum`
├── requirements.txt              ← dependências para quem não quer instalar o pacote
├── .gitignore                    ← ignora PDFs gerados, caches etc.
│
├── assets/
│   └── logo.png                  ← logo do Ministério Angelorum (484×481 px)
│
├── data/
│   ├── missa-2026-12-13.json     ← repertório da Primeira Missa do Padre Gabriel
│   └── fonte/
│       ├── repertorio-whatsapp.txt   ← texto original da mensagem de repertório
│       └── ensaios-whatsapp.txt      ← texto original da mensagem de ensaios/informações
│
├── src/angelorum/
│   ├── __init__.py               ← versão do pacote
│   ├── __main__.py               ← linha de comando (pdf | site | tudo | validar)
│   ├── dados.py                  ← modelos (dataclasses), leitura e validação do JSON
│   ├── pdf.py                    ← geração do PDF (Jinja2 → Chromium → pypdf/reportlab)
│   ├── site.py                   ← geração do site (Jinja2 → index.html)
│   └── templates/
│       ├── pdf.html.j2           ← estrutura do PDF
│       ├── pdf.css               ← estilo do PDF (A4, mm/pt)
│       └── site.html.j2          ← página do site (HTML + CSS + JavaScript)
│
├── dist/
│   └── index.html                ← site gerado (versionado para poder ir ao GitHub Pages)
│
├── tests/
│   └── test_dados.py             ← 15 testes (pytest)
│
└── docs/
    ├── ARQUITETURA.md            ← pipeline, módulos, decisões técnicas
    ├── FORMATO-DOS-DADOS.md      ← referência completa do JSON
    ├── GUIA-DE-USO.md            ← passo a passo para montar o repertório de uma nova missa
    ├── IDENTIDADE-VISUAL.md      ← paleta, tipografia e componentes
    ├── EXTRACAO.md               ← como o texto do WhatsApp virou JSON (e o que foi ajustado)
    ├── schema/repertorio.schema.json ← JSON Schema do arquivo de dados
    └── img/                      ← capturas de tela usadas nesta documentação
```

## 6. Instalação

Requisitos: **Python 3.10+** e acesso à internet na primeira instalação (para baixar o Chromium do Playwright).

```bash
git clone https://github.com/Diego-Carvalho-1901/Angelorum.git
cd Angelorum

python -m venv .venv
# Linux/macOS
source .venv/bin/activate
# Windows (PowerShell)
.venv\Scripts\Activate.ps1

pip install -e ".[dev]"          # instala o pacote + pytest
playwright install chromium      # navegador usado para imprimir o PDF
```

Sem instalar o pacote, também funciona:

```bash
pip install -r requirements.txt
playwright install chromium
# e rode com PYTHONPATH=src (ver seção 7)
```

> Só o **PDF** precisa do Playwright/Chromium. Gerar o **site** e rodar os testes não abre navegador nenhum.

## 7. Uso

```bash
python -m angelorum tudo          # gera dist/index.html e dist/Repertorio_2026-12-13.pdf
python -m angelorum site          # só o site
python -m angelorum pdf           # só o PDF
python -m angelorum validar       # só confere o JSON e mostra um resumo
```

Se instalou com `pip install -e .`, o comando `angelorum` fica disponível direto (`angelorum tudo`).
Sem instalar: `PYTHONPATH=src python -m angelorum tudo` (no Windows: `set PYTHONPATH=src` antes).

Opções:

| Opção | Padrão | Descrição |
|---|---|---|
| `-d`, `--dados` | `data/missa-2026-12-13.json` | Arquivo JSON do repertório |
| `-l`, `--logo` | `assets/logo.png` | Logo (PNG ou JPG) |
| `-o`, `--saida` | pasta `dist/` | Caminho do arquivo gerado (só com `pdf` ou `site`) |
| `--html-debug` | — | Salva o HTML intermediário do PDF (útil para ajustar layout no navegador) |
| `--version` | — | Mostra a versão |

Saída típica:

```
✓ missa-2026-12-13.json: 14 músicas (4 a confirmar), 3 ensaios
✓ site → dist/index.html
✓ pdf  → dist/Repertorio_2026-12-13.pdf
```

Códigos de saída: `0` sucesso, `2` dados inválidos ou arquivo não encontrado.

## 8. O arquivo de dados

Exemplo reduzido (o arquivo real está em [`data/missa-2026-12-13.json`](data/missa-2026-12-13.json)):

```json
{
  "grupo": "Ministério Angelorum",
  "missa": {
    "titulo": "Primeira Missa do Padre Gabriel",
    "tempo_liturgico": "Terceiro Domingo do Advento",
    "destaque": "Gaudete",
    "data": "2026-12-13",
    "horario": "8:30",
    "chegada_grupo": "7:30",
    "local": "Paróquia São José Operário",
    "cidade": "Planaltina - GO"
  },
  "ensaios": [
    { "data": "05/12", "nome": "Ensaio", "local": "Paróquia São Sebastião", "horario": "A definir" }
  ],
  "repertorio": [
    {
      "momento": "Aclamação ao Evangelho",
      "titulo": "Aleluia — Cantico dell'Agnello",
      "autor": "Mons. Marco Frisina",
      "links": [{ "rotulo": "Ouvir", "url": "https://www.youtube.com/watch?v=JhBTCfEG8nk" }],
      "divisoes_vocais": [{
        "trecho": "Divisão vocal",
        "vozes": [
          { "voz": "Soprano",   "cantores": "Laura, Brenda e Deniele" },
          { "voz": "Contralto", "cantores": "Danyele" },
          { "voz": "Tenor",     "cantores": "Márcio" },
          { "voz": "Baixo",     "cantores": "Diego" }
        ]
      }]
    }
  ]
}
```

Campos obrigatórios, opcionais, valores padrão e regras de validação: [`docs/FORMATO-DOS-DADOS.md`](docs/FORMATO-DOS-DADOS.md).
Há também um **JSON Schema** em [`docs/schema/repertorio.schema.json`](docs/schema/repertorio.schema.json) — editores
como o VS Code usam ele para autocompletar e sublinhar erros enquanto você edita o JSON.

## 9. Do texto do WhatsApp para o JSON

Os textos originais estão preservados em [`data/fonte/`](data/fonte/). A conversão seguiu regras fixas:

| No WhatsApp | No JSON |
|---|---|
| `*Entrada: Eis que de Longe vem o Senhor (Edições CNBB)*` | `momento` = antes dos dois-pontos; `titulo` = entre os dois-pontos e o parêntese; `autor` = dentro do parêntese |
| `(Talvez)` depois do momento | `"a_confirmar": true` |
| Link solto abaixo do título | item em `links` com rótulo `"Ouvir"` (ou `"Ver no Instagram"`) |
| Texto acima de um link (`Mais fácil, pra aprender a melodia`) | vira o `rotulo` daquele link |
| Bloco `*Soprano: ...*` / `*Contralto: ...*` etc. | `divisoes_vocais[].vozes` |
| `_Refrão - Divisão Vocal_` | `trecho` da divisão = `"Refrão · divisão vocal"` |
| `_Estrofes - Uníssono (todos em uma só voz)_` | `observacao` |
| `Comunhão 1` / `Comunhão 2` | `Comunhão I` / `Comunhão II` |

Todos os ajustes de grafia (por exemplo, *Cântico dell'agnello* → *Cantico dell'Agnello*) estão listados, um por um,
em [`docs/EXTRACAO.md`](docs/EXTRACAO.md).

## 10. O PDF em detalhes

- **Formato:** A4, margens de 14 mm (laterais), 14 mm (topo) e 16 mm (base).
- **Cabeçalho (página 1):** logo (52 mm), linha "Repertório · 13/12", título da missa, tempo litúrgico e um ornamento ✦
  entre filetes dourados.
- **Quadros de informação:** à esquerda, quadro azul com data, horário da missa, horário de chegada e local; à direita,
  quadro claro com os ensaios. Quando todos os ensaios são no mesmo lugar, o local aparece uma vez só ("Todos na
  Paróquia São Sebastião") em vez de se repetir em cada linha.
- **Lista de músicas:** cada música é um bloco com número romano num círculo azul, momento da missa (dourado, em
  versalete espaçado), título, autor em itálico, links clicáveis, divisão vocal num quadro pergaminho com filete
  dourado, observação em itálico e um **QR code** à direita que aponta para o primeiro link da música.
- **"A confirmar":** etiqueta tracejada ao lado do momento, para as músicas marcadas como "Talvez".
- **Quebra de página:** `break-inside: avoid` em cada música — nenhuma música é cortada ao meio entre duas páginas.
- **Rodapé:** "Ministério Angelorum · Primeira Missa do Padre Gabriel · 1/3", gerado pelo próprio Chromium.
- **Papel e moldura:** o Chromium só pinta o fundo dentro da área útil, então as margens sairiam brancas. Para o
  papel ficar pergaminho de ponta a ponta, o `pdf.py` gera com reportlab uma página A4 pergaminho com uma moldura
  dourada de 0,6 pt e usa o pypdf para colocar cada página do conteúdo **por cima** dela.
- **QR codes vetoriais:** gerados em SVG (não PNG), então ficam nítidos em qualquer impressora.
- **Metadados:** título "Repertório", autor "Ministério Angelorum".

## 11. O site em detalhes

- **Um arquivo só** (`dist/index.html`, ≈135 KB). A logo é convertida de PNG (≈450 KB) para JPEG (≈90 KB) e embutida.
  As únicas requisições externas são as fontes do Google Fonts; sem internet, o navegador usa Georgia/Times.
- **Seções:**
  1. *Topo* — fundo azul do escudo com raios dourados em SVG, a logo grande, título, tempo litúrgico com o destaque
     *Gaudete* em rosa (a cor litúrgica do 3º Domingo do Advento), quadro com data / horário / chegada, local e a
     contagem regressiva.
  2. *Ensaios* — um cartão por ensaio, com o ensaio final destacado por borda dourada.
  3. *Ordem da Missa* — barra de controles ("Quem é você?" e "Esconder músicas a confirmar") e a lista numerada.
  4. *Rodapé* — nome do grupo, título e data por extenso.
- **Interatividade (JavaScript puro, sem bibliotecas):**
  - a lista de cantores do seletor é montada a partir das divisões vocais do JSON (`Laura, Brenda e Deniele` vira três
    nomes);
  - ao escolher um nome, a linha da voz dessa pessoa ganha fundo dourado e o número da música fica dourado;
  - o filtro de "a confirmar" esconde as músicas e atualiza o contador ("10 músicas confirmadas");
  - as escolhas ficam em `localStorage` (protegido por `try/catch`, porque alguns navegadores bloqueiam).
- **Contagem regressiva:** compara a data local de hoje com a data da missa (sem usar UTC, para não errar o dia à
  noite).
- **Responsivo:** abaixo de 760 px a logo vai para cima do título e os ensaios ficam em coluna; abaixo de 600 px o
  quadro de horários vira lista e as vozes ficam em uma coluna.
- **Modo escuro:** acompanha o sistema (`prefers-color-scheme`) usando `light-dark()` nas variáveis de cor.
- **Acessibilidade:** botões e campos com no mínimo 44 px de altura, foco visível dourado, texto alternativo na logo,
  animação de entrada desligada para quem usa "reduzir movimento".
- **Segurança:** todo texto vindo do JSON é escapado antes de entrar no HTML; o JSON embutido troca `</` por `<\/`
  para não fechar a tag `<script>` por acidente.

## 12. Identidade visual

Cores tiradas da própria logo:

| Nome | Hex | Onde aparece na logo | Uso |
|---|---|---|---|
| Azul do escudo | `#1D2B45` | fundo do escudo | títulos, quadro da missa, números |
| Dourado | `#B8902F` / `#D9B65C` | coroa, lira, ornamentos | rótulos, filetes, moldura, destaques |
| Pergaminho | `#F7EEDB` / `#FBF6EA` | fundo e faixa do nome | papel do PDF e fundo do site |
| Tinta | `#2B2620` | traços dos anjos | texto corrido |
| Rosa *Gaudete* | `#B5567A` | — (cor litúrgica) | etiqueta "a confirmar" e destaque no site |

Tipografia: **Lora** no PDF; **Cinzel** (títulos, inspirada nas capitulares romanas da faixa "MINISTÉRIO ANGELORUM")
e **EB Garamond** (texto) no site. Detalhes em [`docs/IDENTIDADE-VISUAL.md`](docs/IDENTIDADE-VISUAL.md).

## 13. Testes

```bash
pytest
```

15 testes cobrem: leitura do repertório real (14 músicas, 4 a confirmar, 3 ensaios), ordem da missa, divisões vocais,
separação de nomes (`"Laura, Brenda e Deniele"` → 3 nomes), lista de cantores sem repetição, local comum dos ensaios,
links `https`, algarismos romanos, erros de validação (campo ausente, data fora do formato), JSON seguro dentro de
`<script>` e renderização completa do site (sem sobra de `{{ }}` do Jinja).

## 14. Publicando o site no GitHub Pages

O `dist/index.html` está versionado justamente para isso:

1. No GitHub, abra **Settings → Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, branch `main`, pasta **`/ (root)`** e salve.
3. Depois de alguns minutos o site fica em
   `https://diego-carvalho-1901.github.io/Angelorum/dist/` — esse é o link para mandar no grupo.

Sempre que o JSON mudar: `python -m angelorum site`, commit e push; o GitHub Pages atualiza sozinho.

## 15. Limitações conhecidas e próximos passos

- A extração do texto do WhatsApp para o JSON foi feita à mão (seguindo as regras da seção 9). Um próximo passo
  natural é um comando `angelorum importar arquivo.txt` que faça isso automaticamente.
- Os links não são verificados (um vídeo removido do YouTube não é detectado).
- O PDF depende do Chromium do Playwright; em máquinas sem ele, use o site ou gere o PDF em outra máquina.
- Um repertório aceita até 20 músicas (limite da tabela de algarismos romanos).
- Ideias: gerar uma versão "folheto para a assembleia" só com títulos, exportar para imagem (status do WhatsApp),
  histórico de missas com página índice.

## 16. Documentação complementar

| Documento | Conteúdo |
|---|---|
| [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) | Pipeline, responsabilidade de cada módulo, decisões técnicas e alternativas descartadas |
| [`docs/FORMATO-DOS-DADOS.md`](docs/FORMATO-DOS-DADOS.md) | Todos os campos do JSON, tipos, padrões e mensagens de erro |
| [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md) | Passo a passo para preparar o repertório de uma nova missa |
| [`docs/IDENTIDADE-VISUAL.md`](docs/IDENTIDADE-VISUAL.md) | Paleta, tipografia, componentes do PDF e do site |
| [`docs/EXTRACAO.md`](docs/EXTRACAO.md) | Registro música por música de como o texto original virou dado |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de versões |

## 17. Créditos

- **Ministério Angelorum** — repertório, divisão vocal e organização da missa.
- **Diego Carvalho Louzada Viveiros** ([@Diego-Carvalho-1901](https://github.com/Diego-Carvalho-1901)) — projeto e
  manutenção.
- Músicas e gravações pertencem a seus respectivos autores e intérpretes; o projeto só aponta para os links públicos.
