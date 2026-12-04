<div align="center">

<img src="assets/logo.png" alt="Logo do Ministério Angelorum" width="220">

# Angelorum

**Gerador de repertório de missa do Ministério Angelorum**

Transforma a lista de músicas que o grupo combina pelo WhatsApp em materiais prontos:
um **PDF para impressão** (A4, com QR codes) e um **site** com página inicial animada, agenda das missas do mês,
biblioteca de cantos por momento e tempo litúrgico e uma ferramenta para montar o próximo repertório.

![Python](https://img.shields.io/badge/Python-3.10%2B-1D2B45?logo=python&logoColor=D9B65C)
![Jinja2](https://img.shields.io/badge/Jinja2-templates-1D2B45)
![Playwright](https://img.shields.io/badge/Playwright-Chromium%20headless-1D2B45)
![Testes](https://img.shields.io/badge/testes-34%20passando-B8902F)
![Versão](https://img.shields.io/badge/vers%C3%A3o-1.1.0-B8902F)

</div>

---

> **Novidades da versão 1.1 (04/12/2026)** — o site virou um portal do ministério: página inicial animada com o
> brasão e a próxima missa; **Missas do mês** com calendário e o aviso "Repertório ainda não publicado"; **Biblioteca**
> de músicas por momento da missa e por tempos e datas especiais; e **Montar repertório**, que gera a mensagem do
> WhatsApp e o arquivo para publicar. Detalhes na [seção 11](#11-o-site-em-detalhes) e no [CHANGELOG](CHANGELOG.md).
> Pendências desta versão: confirmar as missas provisórias da agenda de dezembro e escolher gravações para as 25
> músicas da biblioteca que ainda abrem uma busca no YouTube ([seção 15](#15-limitações-conhecidas-e-próximos-passos)).

## Sumário

1. [Contexto](#1-contexto)
2. [O que o projeto entrega](#2-o-que-o-projeto-entrega)
3. [Demonstração](#3-demonstração)
4. [Como funciona (visão geral)](#4-como-funciona-visão-geral)
5. [Estrutura do repositório](#5-estrutura-do-repositório)
6. [Instalação](#6-instalação)
7. [Uso](#7-uso)
8. [Os arquivos de dados](#8-os-arquivos-de-dados)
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

| Saída | Arquivo(s) | Para quê |
|---|---|---|
| **PDF** | `dist/Repertorio_AAAA-MM-DD.pdf` | Imprimir e levar para a missa/ensaio. A4, links clicáveis e um QR code por música que abre a gravação de referência. |
| **Site** | `dist/` (5 páginas + `assets/`) | Mandar no grupo. Funciona no celular (barra de atalhos embaixo), tem modo escuro e pode ser publicado no GitHub Pages. |

### Páginas do site

| Página | Arquivo | O que tem |
|---|---|---|
| **Início** | `index.html` | Abertura animada com o brasão (raios girando, notas musicais subindo, brilho), a **próxima missa** com contagem regressiva, os **três atalhos** principais e a lista das missas do mês. |
| **Missas do mês** | `missas.html` | Calendário do mês com as missas marcadas e um cartão por missa. Missa com repertório → botão **Abrir repertório**; sem repertório → **"Repertório ainda não publicado"**. Navegação entre meses. |
| **Biblioteca de músicas** | `biblioteca.html` | Cantos organizados por **momento da missa** (Entrada, Ato Penitencial, … Canto Final) ou por **tempos e datas especiais** (Advento, Natal, Quaresma, Semana Santa, Páscoa, Pentecostes, Nossa Senhora, Adoração), com busca e os mesmos botões de link da página de repertório. |
| **Montar repertório** | `montar.html` | Personalização: dados da missa + um espaço por momento, com sugestões da biblioteca para o tempo litúrgico digitado. Gera a **mensagem do WhatsApp** no formato que o grupo já usa e o **arquivo JSON** pronto para publicar no site. |
| **Repertório** | `repertorio/AAAA-MM-DD.html` | Uma página por missa publicada: informações, ensaios, ordem da missa, **"Quem é você?"** (destaca a voz de cada cantor) e filtro de músicas a confirmar. |

> O PDF **não** é versionado (está no `.gitignore`): ele é gerado a qualquer momento com `python -m angelorum pdf`.

## 3. Demonstração

**Início** — abertura animada, próxima missa e atalhos:

<img src="docs/img/site-inicio.png" width="720">

| Missas do mês | Biblioteca (tempo: Advento) |
|---|---|
| <img src="docs/img/site-missas.png" width="420"> | <img src="docs/img/site-biblioteca.png" width="420"> |

| Montar repertório | Repertório com "Quem é você?" = Diego |
|---|---|
| <img src="docs/img/site-montar.png" width="420"> | <img src="docs/img/site-desktop-repertorio.png" width="420"> |

| Celular — início | Celular — missas do mês |
|---|---|
| <img src="docs/img/site-mobile.png" width="220"> | <img src="docs/img/site-mobile-missas.png" width="220"> |

**PDF (3 páginas A4):**

| Página 1 | Página 2 | Página 3 |
|---|---|---|
| <img src="docs/img/pdf-pagina-1.png" width="260"> | <img src="docs/img/pdf-pagina-2.png" width="260"> | <img src="docs/img/pdf-pagina-3.png" width="260"> |

## 4. Como funciona (visão geral)

```
 Mensagens do WhatsApp        Dados (fonte única de verdade)              Saídas
 ─────────────────────        ──────────────────────────────              ──────
 data/fonte/*.txt ─(extração)─► data/missa-AAAA-MM-DD.json ──┬─► pdf.py ─► dist/Repertorio_AAAA-MM-DD.pdf
                                      ▲                      │
                                      │ "repertorio"         │
                                data/agenda.json ────────────┤
                                                             │   catalogo.py (agenda + biblioteca)
                                data/biblioteca.json ────────┤
                                                             └─► site.py  ─► dist/index.html
                                                                            dist/missas.html
 montar.html ── "Copiar arquivo para publicar no site" ──────┐               dist/biblioteca.html
   (gera o JSON de um novo repertório)                       │               dist/montar.html
                                                             ▼               dist/repertorio/AAAA-MM-DD.html
                                                  novo data/missa-*.json     dist/assets/ (css, js, logo)
```

Princípios:

1. **Dados separados da apresentação.** PDF e site leem os mesmos JSON; corrigir uma música no repertório corrige o
   PDF, a página do repertório e a biblioteca de uma vez.
2. **Validar cedo.** Se faltar um campo obrigatório, o programa para com uma mensagem que diz *qual* campo e *onde*
   (ex.: `Campo obrigatório ausente: 'titulo' em repertorio[0]`).
3. **Site estático.** Só arquivos HTML, CSS e JS, sem servidor nem banco de dados: abre direto do disco, no GitHub
   Pages ou em qualquer hospedagem. O PDF continua autocontido (logo e QR codes embutidos).
5. **Autonomia do grupo.** O fluxo de uma nova missa começa no próprio site (Montar repertório) e termina com um
   arquivo pronto para entrar em `data/` — ninguém precisa escrever JSON à mão.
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
│   ├── agenda.json               ← missas de cada mês (e qual repertório cada uma usa)
│   ├── biblioteca.json           ← momentos, tempos litúrgicos e músicas da biblioteca
│   ├── missa-2026-12-13.json     ← repertório da Primeira Missa do Padre Gabriel
│   └── fonte/                    ← textos originais das mensagens do WhatsApp
│
├── src/angelorum/
│   ├── __init__.py               ← versão do pacote
│   ├── __main__.py               ← linha de comando (pdf | site | tudo | validar)
│   ├── dados.py                  ← modelo e validação de um repertório
│   ├── catalogo.py               ← agenda, biblioteca e a junção com os repertórios publicados
│   ├── pdf.py                    ← geração do PDF (Jinja2 → Chromium → pypdf/reportlab)
│   ├── site.py                   ← geração do site multipágina (Jinja2 → dist/)
│   └── templates/
│       ├── pdf.html.j2 · pdf.css ← PDF
│       ├── site/                 ← base.html.j2 (menu e rodapé) + uma página por arquivo
│       │   ├── inicio.html.j2 · missas.html.j2 · biblioteca.html.j2
│       │   └── montar.html.j2 · repertorio.html.j2
│       └── static/               ← angelorum.css e angelorum.js, compartilhados por todas as páginas
│
├── dist/                         ← site gerado (versionado para poder ir ao GitHub Pages)
│
├── tests/
│   ├── test_dados.py             ← repertório e PDF/HTML do repertório
│   └── test_site.py              ← agenda, biblioteca e site
│
└── docs/
    ├── ARQUITETURA.md · FORMATO-DOS-DADOS.md · GUIA-DE-USO.md
    ├── IDENTIDADE-VISUAL.md · EXTRACAO.md
    ├── schema/                   ← JSON Schema de repertório, agenda e biblioteca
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
python -m angelorum site          # gera o site inteiro em dist/
python -m angelorum pdf           # PDF do repertório (padrão: data/missa-2026-12-13.json)
python -m angelorum tudo          # site + PDF
python -m angelorum validar       # confere repertório, agenda e biblioteca sem gerar nada
```

Se instalou com `pip install -e .`, o comando `angelorum` fica disponível direto (`angelorum tudo`).
Sem instalar: `PYTHONPATH=src python -m angelorum tudo` (no Windows: `set PYTHONPATH=src` antes).

Opções:

| Opção | Padrão | Descrição |
|---|---|---|
| `-d`, `--dados` | `data/missa-2026-12-13.json` | Repertório usado no PDF |
| `-a`, `--agenda` | `data/agenda.json` | Agenda de missas (site) |
| `-b`, `--biblioteca` | `data/biblioteca.json` | Biblioteca de músicas (site) |
| `-l`, `--logo` | `assets/logo.png` | Logo (PNG ou JPG) |
| `-o`, `--saida` | `dist/` | Pasta do site (`site`) ou arquivo do PDF (`pdf`) |
| `--html-debug` | — | Salva o HTML intermediário do PDF (útil para ajustar layout no navegador) |
| `--version` | — | Mostra a versão |

Saída típica:

```
✓ missa-2026-12-13.json: 14 músicas (4 a confirmar), 3 ensaios
✓ agenda.json: 7 missas, 1 com repertório publicado
✓ biblioteca.json: 38 músicas, 14 momentos, 8 tempos
✓ site → dist/ (8 arquivos)
✓ pdf  → dist/Repertorio_2026-12-13.pdf
```

Códigos de saída: `0` sucesso, `2` dados inválidos ou arquivo não encontrado.

## 8. Os arquivos de dados

São três tipos de arquivo em `data/`:

| Arquivo | Conteúdo |
|---|---|
| `missa-AAAA-MM-DD.json` | O repertório de uma missa (exemplo abaixo). |
| `agenda.json` | As missas de cada mês. Uma missa com `"repertorio": "missa-AAAA-MM-DD.json"` aparece como publicada; sem esse campo, o site mostra **"Repertório ainda não publicado"**. |
| `biblioteca.json` | Os momentos da missa, os tempos litúrgicos (com a cor litúrgica) e as músicas da biblioteca. As músicas dos repertórios publicados entram sozinhas na biblioteca, com os links reais. |

Exemplo reduzido de repertório (o arquivo real está em [`data/missa-2026-12-13.json`](data/missa-2026-12-13.json)):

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

**Navegação.** Todas as páginas têm a mesma barra azul no alto (logo + Início, Missas do mês, Biblioteca, Montar
repertório). No celular (até 760 px) os atalhos viram uma **barra fixa embaixo**, com ícones, ao alcance do polegar.

**Início (`index.html`).**
- Abertura em tela cheia no azul do escudo: 36 raios dourados em SVG girando devagar (uma volta a cada 160 s), 16
  notas musicais subindo em trajetórias aleatórias, 28 faíscas piscando, halo pulsando atrás do brasão e o brasão
  inclinando levemente na direção do ponteiro (efeito 3D com `perspective`).
- Título, frase e três botões entram em sequência; os cartões abaixo aparecem conforme a página rola
  (`IntersectionObserver`).
- **Próxima missa**: a primeira data da agenda a partir de hoje, com contagem regressiva e o botão do repertório
  (ou o aviso "Repertório ainda não publicado").
- **Atalhos** I, II e III para as três ferramentas e a lista das missas do mês.
- Quem ativou "reduzir movimento" no sistema vê a página parada, sem notas nem faíscas.

**Missas do mês (`missas.html`).**
- Abre no mês atual (ou no próximo mês com missa); setas para os meses que têm missas na agenda.
- Calendário com marcador **dourado cheio** (repertório publicado) ou **contorno rosa** (ainda não publicado) e o dia de
  hoje circulado. Tocar num dia rola até o cartão daquela missa.
- Cada cartão: data, tempo litúrgico, título, horário e local (ou "Local e horário a definir"), status e contagem.
  Missas que já passaram ficam esmaecidas.
- Endereços diretos: `missas.html#m2026-12` (mês) e `missas.html#m2026-12-13` (missa).

**Biblioteca (`biblioteca.html`).**
- Alternância **Momentos da missa** / **Tempos e datas especiais**, filtros com contagem, busca sem acento.
- Cada música no mesmo desenho da ordem da missa: momentos, título, autor, botões de link, marcadores de tempo com a
  cor litúrgica, "Cantada pelo grupo em 13/12" e observações (ex.: o Glória não se canta no Advento).
- **▶ Ouvir** abre a gravação escolhida pelo grupo; música ainda sem gravação escolhida mostra **Buscar no YouTube**
  (borda tracejada), que abre a busca pelo título e autor.
- **Adicionar ao meu repertório** manda a música para a página Montar repertório, no momento certo.

**Montar repertório (`montar.html`).**
- Campos da missa (título, data, tempo litúrgico, horário, chegada, local, cidade).
- Começa com os 13 momentos mais comuns; dá para trocar o momento, subir, descer, remover e adicionar.
- Em cada momento, a lista de músicas traz primeiro as **sugestões para o tempo litúrgico** digitado (ex.: "Quarto
  Domingo do Advento" → sugestões do Advento), depois as do momento e depois o resto da biblioteca, além de
  **Outra música (digitar)** com título, autor e link.
- "Partir de um repertório publicado" copia um repertório inteiro para editar.
- Prévia ao vivo e aviso do que falta. **Comunhão** repetida vira automaticamente **Comunhão I / II**.
- **Copiar mensagem para o WhatsApp** gera o texto no mesmo formato da mensagem original do grupo
  (`*Momento (Talvez): Título (Autor)*`, link, `----- // ----- // -----`, informações da missa).
- **Copiar arquivo para publicar no site** gera o `missa-AAAA-MM-DD.json` no formato validado pelo projeto.
- O rascunho fica salvo no navegador de quem está montando.

**Repertório (`repertorio/AAAA-MM-DD.html`).** O mesmo conteúdo da versão 1.0 (topo com o brasão, ensaios, ordem da
missa, "Quem é você?", filtro de "a confirmar"), agora com o menu, o link de volta para as missas do mês e o botão
**Usar como base para outro repertório**.

**Técnica.**
- HTML gerado pelo Jinja2 a partir de um molde comum (`base.html.j2`); CSS e JavaScript compartilhados em
  `dist/assets/`. Nenhuma biblioteca JavaScript.
- Os dados que cada página precisa vão como JSON dentro da própria página (protegido contra `</script>`), então o site
  funciona aberto direto do disco, sem servidor.
- Responsivo, modo escuro automático (`light-dark()`), alvos de toque de 44 px, foco visível, textos alternativos.
- `localStorage` só para conveniências de quem usa (nome no "Quem é você?", filtros, rascunho), sempre com
  `try/catch`.

## 12. Identidade visual

Cores tiradas da própria logo:

| Nome | Hex | Onde aparece na logo | Uso |
|---|---|---|---|
| Azul do escudo | `#1D2B45` | fundo do escudo | títulos, quadro da missa, números |
| Dourado | `#B8902F` / `#D9B65C` | coroa, lira, ornamentos | rótulos, filetes, moldura, destaques |
| Pergaminho | `#F7EEDB` / `#FBF6EA` | fundo e faixa do nome | papel do PDF e fundo do site |
| Tinta | `#2B2620` | traços dos anjos | texto corrido |
| Rosa *Gaudete* | `#B5567A` | — (cor litúrgica) | etiqueta "a confirmar" e destaque no site |

Cores litúrgicas nos marcadores da biblioteca: roxo (Advento, Quaresma), branco/dourado (Natal, Páscoa, Adoração),
vermelho (Semana Santa, Pentecostes) e azul (Nossa Senhora).

Tipografia: **Lora** no PDF; **Cinzel** (títulos, inspirada nas capitulares romanas da faixa "MINISTÉRIO ANGELORUM")
e **EB Garamond** (texto) no site. Detalhes em [`docs/IDENTIDADE-VISUAL.md`](docs/IDENTIDADE-VISUAL.md).

## 13. Testes

```bash
pytest
```

34 testes:

- **Repertório** (`test_dados.py`): leitura do repertório real (14 músicas, 4 a confirmar, 3 ensaios), ordem da missa,
  divisões vocais, separação de nomes, cantores sem repetição, local comum dos ensaios, links `https`, algarismos
  romanos, erros de validação, JSON seguro dentro de `<script>` e a página do repertório.
- **Agenda, biblioteca e site** (`test_site.py`): as 7 missas de dezembro, missas sem repertório saindo sem página, data
  da agenda conferida com a do repertório, data repetida recusada; junção da biblioteca com os repertórios (sem
  duplicar, ignorando o salmo genérico), link real mantido, link de busca para quem não tem link, marcações de tempo,
  momento desconhecido recusado, `Comunhão II` → `Comunhão`; geração das 5 páginas, menu marcando a página atual e
  gravação de todos os arquivos em `dist/`.

## 14. Publicando o site no GitHub Pages

A pasta `dist/` está versionada justamente para isso:

1. No GitHub, abra **Settings → Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, branch `main`, pasta **`/ (root)`** e salve.
3. Depois de alguns minutos o site fica em
   `https://diego-carvalho-1901.github.io/Angelorum/dist/` — esse é o link para mandar no grupo; ele abre a página
   inicial, e as outras páginas são acessadas pelos atalhos.

Sempre que algum JSON mudar: `python -m angelorum site`, commit e push; o GitHub Pages atualiza sozinho.

## 15. Limitações conhecidas e próximos passos

- **A agenda de dezembro/2026 é um ponto de partida.** Além da missa de 13/12, as outras seis datas foram tiradas do
  calendário litúrgico (domingos do Advento, Imaculada Conceição, Natal, Sagrada Família) e estão sem horário e local.
  Confirme em `data/agenda.json` quais missas o grupo realmente vai servir.
- **A biblioteca começa pequena.** As 13 músicas dos repertórios têm os links reais do grupo; as outras 25 são cantos
  litúrgicos tradicionais (gregoriano, hinos, antífonas marianas) **sem gravação escolhida** e por isso abrem uma busca
  no YouTube. Para fixar uma gravação, adicione `"links"` à música em `data/biblioteca.json`.
- O site é estático: o "Montar repertório" gera a mensagem e o arquivo, mas publicar ainda exige salvar o arquivo em
  `data/`, rodar `python -m angelorum site` e fazer o push.
- Os links não são verificados (um vídeo removido do YouTube não é detectado).
- O PDF depende do Chromium do Playwright.
- Um repertório aceita até 20 músicas (limite da tabela de algarismos romanos).
- Ideias: comando `angelorum importar` para ler a mensagem do WhatsApp direto; publicação automática com GitHub
  Actions; salmos do ano litúrgico na biblioteca.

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
