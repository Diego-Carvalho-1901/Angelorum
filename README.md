<div align="center">

<img src="docs/img/cantai-logo.png" alt="Cantai — C iluminado e letreiro gótico sobre pauta gregoriana" width="420">

**Repertórios de missa, cifras, partituras e PDF do repertório para grupos de música litúrgica**

![Python](https://img.shields.io/badge/Python-3.10%2B-1f3f86?logo=python&logoColor=e9c766)
![Site estático](https://img.shields.io/badge/site-est%C3%A1tico%20%C2%B7%20sem%20servidor-1f3f86)
![pdf-lib](https://img.shields.io/badge/PDF-pdf--lib%20no%20navegador-b8321f)
![Testes](https://img.shields.io/badge/testes-44%20%2B%2010%20JS-a8761a)
![Versão](https://img.shields.io/badge/vers%C3%A3o-2.1.0-a8761a)

</div>

---

> **Versão 2.1 (09/12/2026) — revisão de segurança e qualidade.** Salvar agora avisa quando o navegador recusa a
> gravação, cada missa tem o seu rascunho (abrir outra data não apaga o trabalho em andamento), duas missas no mesmo
> dia aparecem lado a lado, links só abrem se forem `https://`, partituras são conferidas antes de entrar no acervo,
> o PDF avisa quais partituras ficaram de fora, há **cópia de segurança** do acervo, as fontes são servidas pelo
> próprio site e o exemplo usa **nomes fictícios**. Detalhes na [seção 5](#5-onde-ficam-os-dados) e no
> [CHANGELOG](CHANGELOG.md).
>
> **Versão 2.0 (09/12/2026)** — o projeto deixou de ser o site de um só ministério e virou o **Cantai**,
> aberto a qualquer grupo de música: identidade nova (C iluminado e letreiro gótico sobre pauta gregoriana),
> **acervo de cifras e partituras** do próprio grupo, **PDF do repertório** montado no navegador (capa com símbolo,
> sumário e cifras), transições e botões animados. O histórico completo está no [CHANGELOG](CHANGELOG.md).

## Sumário

1. [O que é o Cantai](#1-o-que-é-o-cantai)
2. [Demonstração](#2-demonstração)
3. [Páginas e funcionalidades](#3-páginas-e-funcionalidades)
4. [O PDF do repertório](#4-o-pdf-do-repertório)
5. [Onde ficam os dados](#5-onde-ficam-os-dados)
6. [Como funciona por dentro](#6-como-funciona-por-dentro)
7. [Estrutura do repositório](#7-estrutura-do-repositório)
8. [Instalação e uso](#8-instalação-e-uso)
9. [Publicando no GitHub Pages](#9-publicando-no-github-pages)
10. [Testes](#10-testes)
11. [Identidade visual](#11-identidade-visual)
12. [Limitações e próximos passos](#12-limitações-e-próximos-passos)
13. [Documentação complementar](#13-documentação-complementar)
14. [Créditos e licenças](#14-créditos-e-licenças)

---

## 1. O que é o Cantai

O **Cantai** é um site para **grupos de música litúrgica** — ministérios, corais, grupos de canto — prepararem a
música da missa. Com ele o grupo:

- vê as **missas do mês** (domingos e solenidades) e quais já têm repertório;
- consulta uma **biblioteca de cantos** por momento da missa e por tempo litúrgico, com links para ouvir;
- guarda no seu **acervo** a **cifra** (digitada) e as **partituras** (imagem ou PDF) de cada canto, sem precisar
  procurar na internet de novo;
- **monta o repertório** de uma missa momento a momento, com sugestões para o tempo litúrgico;
- copia a **mensagem pronta para o WhatsApp** e **baixa o PDF do repertório** com capa, sumário e cifras.

O projeto nasceu como gerador de repertório do **Ministério Angelorum** (versões 1.x). O repertório da Primeira
Missa do Padre Gabriel (13/12/2026) continua no site como **exemplo**.

Não há cadastro nem servidor: tudo o que um grupo cria fica guardado **no navegador de quem usa** (veja a
[seção 5](#5-onde-ficam-os-dados)).

## 2. Demonstração

**Início** — abertura animada com o C iluminado e uma melodia sendo escrita na pauta:

<img src="docs/img/site-inicio.png" width="760">

| Seu grupo e próxima missa | Celular |
|---|---|
| <img src="docs/img/site-inicio-cartoes.png" width="520"> | <img src="docs/img/site-mobile.png" width="220"> |

| Missas do mês | Biblioteca (tempo: Nossa Senhora) |
|---|---|
| <img src="docs/img/site-missas.png" width="440"> | <img src="docs/img/site-biblioteca.png" width="440"> |

| Editor de cifra e partitura | Montar repertório |
|---|---|
| <img src="docs/img/site-editor-cifra.png" width="440"> | <img src="docs/img/site-montar.png" width="440"> |

**Fim do Montar repertório** — símbolo da capa e o botão **Baixar PDF do repertório**:

<img src="docs/img/site-montar-pdf.png" width="560">

**PDF gerado** (capa, sumário e uma página de cifra):

| Capa | Sumário | Cifra |
|---|---|---|
| <img src="docs/img/pdf-cantai-1.png" width="250"> | <img src="docs/img/pdf-cantai-2.png" width="250"> | <img src="docs/img/pdf-cantai-7.png" width="250"> |

## 3. Páginas e funcionalidades

Todas as páginas têm a mesma barra no alto (letreiro do Cantai, nome do grupo e os atalhos Início, Missas do mês,
Biblioteca e Montar repertório). No celular, até 820 px de largura, os atalhos viram uma **barra fixa embaixo**,
com ícones. A troca de página tem **transição animada** (View Transitions), e os botões têm brilho dourado ao passar
o mouse e um leve "afundar" ao tocar.

### Início (`index.html`)

- **Abertura animada:** o C iluminado surge com desfoque, flutua e acompanha o ponteiro em 3D. O letreiro "antai"
  sobe ao lado e uma pauta vermelha se desenha na tela, com neumas quadrados aparecendo um a um, como uma melodia
  sendo escrita. Pó de ouro pisca ao fundo.
- **Seu grupo:** na primeira visita o site pergunta o nome do grupo e a cidade. Depois mostra o nome, permite
  editar e enviar a **logo do grupo**, que pode ser usada como símbolo da capa do PDF.
- **Próxima missa:** a primeira data a partir de hoje, vinda da agenda ou dos repertórios salvos, com contagem
  regressiva e o atalho para abrir ou montar o repertório.
- **Atalhos I, II e III** e um **"Como funciona"** em quatro passos.

### Missas do mês (`missas.html`)

- Calendário do mês e um cartão por missa, com setas para os meses que têm missas. Os dados vêm de
  `data/agenda.json`; hoje a agenda cobre dezembro de 2026 e janeiro de 2027.
- Os repertórios que o grupo **salvou** no Montar repertório entram na mesma lista, inclusive em datas que não
  estão na agenda. **Várias celebrações no mesmo dia** (missa da manhã e da tarde, por exemplo) aparecem todas no
  cartão daquela data, em ordem de horário, cada uma com o seu botão **Abrir**.
- Cada cartão mostra:
  - os **repertórios do grupo** salvos neste navegador para aquele dia;
  - **Abrir repertório** — repertório publicado no site (hoje, só o exemplo do Ministério Angelorum);
  - **"Repertório ainda não publicado"** quando não há nenhum;
  - **Montar este repertório** (ou **Montar outro para este dia**), que abre o editor naquela data.

### Biblioteca de cantos (`biblioteca.html`)

- Três modos: **Momentos da missa** (16 momentos, incluindo Música para a Vela, Adoração ao Santíssimo e Antífona
  Mariana), **Tempos e datas especiais** (8 tempos, com a cor litúrgica) e **Meu acervo**.
- Filtros com contagem, busca sem acento e animação de entrada da lista.
- Cada canto mostra os botões de link no padrão do projeto: **▶ Ouvir** abre a gravação escolhida; **Buscar no
  YouTube**, com borda tracejada, aparece quando ainda não há gravação.
- **Adicionar cifra ou partitura** abre o editor. Se o canto já tem material, o botão vira **Ver cifra e
  partitura**.
- **Nova música** cria um canto do grupo, com título, autor, link, momentos, tempos, cifra e partituras.
- **Adicionar ao repertório** manda o canto para o Montar repertório, no momento certo.
- Na aba **Meu acervo**: **Baixar cópia de segurança** (um arquivo `.json` com músicas, cifras, partituras, logo e
  repertórios salvos) e **Restaurar uma cópia**, para levar tudo a outro aparelho ou navegador.

### Editor de cifra e partitura

- **Cifra:** campo em fonte de largura fixa, com **prévia ao vivo** em caixa escura. As linhas de acorde ficam em
  laranja e as linhas de parte (`[Refrão]`, `Intro: G D`) em dourado. A tecla **Tab passa para o próximo campo**
  (e Shift+Tab volta), como em qualquer formulário; o alinhamento dos acordes é feito com espaços.
- **Tom** da música. **Link para ouvir:** só endereços `https://`.
- **Partitura:** imagens (JPG, PNG, WEBP, GIF) ou PDF, por botão ou arrastando os arquivos. Antes de aceitar, o site
  confere o **tipo real** do arquivo (pelos primeiros bytes), se a imagem **abre** e o tamanho em pixels, e se o PDF
  abre e quantas páginas tem. Arquivos recusados aparecem listados com o motivo. Limites na
  [seção 5](#5-onde-ficam-os-dados).
- **Salvar no acervo** grava a música e as partituras **numa única transação**: ou entra tudo, ou nada. Antes de
  salvar, os arquivos ficam só na memória, então **Cancelar** não deixa nada para trás.

### Montar repertório (`montar.html`)

- **Dados da missa:** nome do grupo, celebração, data, tempo litúrgico, horário, chegada do grupo, local e cidade.
- **Um espaço por momento**, já com os 13 momentos mais comuns. É possível trocar o momento, subir, descer,
  remover e adicionar outros.
- Em cada momento, a lista de cantos traz primeiro as **sugestões para o tempo litúrgico** digitado, depois os
  cantos do momento, **Meu acervo** e o resto da biblioteca. Também há **Outro canto (digitar)…**.
- **Adicionar cifra ou partitura** em cada momento. Um canto digitado vira automaticamente uma música do acervo.
- **Partir de um repertório**: copia um repertório salvo ou o de exemplo para editar.
- **Rascunhos em andamento:** cada missa tem o seu rascunho. Abrir outra data (por Missas do mês, por exemplo)
  **não apaga** o que estava sendo montado: ele fica nessa lista, com **Abrir** e **Descartar**.
- **Prévia** em forma de folha, com o aviso do que falta.
- **Salvar nos meus repertórios**: o repertório passa a aparecer em Missas do mês e na próxima missa do início.
  Embaixo do botão, uma linha diz se está **salvo**, se há **alterações não salvas** ou se **não foi possível
  guardar**. Se o navegador recusar a gravação (sem espaço, modo privado), aparece um **aviso fixo**: o repertório
  continua aberto na página e há um botão para **baixar uma cópia**.
- **Cópia deste repertório:** baixar em `.json` e abrir uma cópia em outro aparelho.
- **Copiar mensagem para o WhatsApp**, no mesmo formato que os grupos já usam
  (`*Momento (Talvez): Título (Autor)*`, link, `----- // ----- // -----`, informações da missa).
- No fim da página: a seção **PDF do repertório** (veja a [seção 4](#4-o-pdf-do-repertório)).

### Repertório publicado (`repertorio/AAAA-MM-DD.html`)

A página do repertório de exemplo, com o brasão do grupo, os ensaios, a ordem da missa, o seletor **"Quem é você?"**
(destaca a voz de cada cantor na divisão vocal), o filtro de cantos a confirmar e o botão **Usar como base para
outro repertório**.

## 4. O PDF do repertório

O PDF é montado **no próprio navegador**, com [pdf-lib](https://pdf-lib.js.org), e baixado automaticamente. Nada é
enviado para a internet. Se alguma partitura **não puder entrar** (arquivo danificado, apagado ou acima do limite), o
download **não começa sozinho**: o site lista cada canto e arquivo que ficou de fora, com o motivo, e oferece
**Baixar o PDF assim mesmo**. A mensagem final mostra quantas páginas e quantas partituras entraram. A estrutura segue o modelo de repertório usado pelos grupos:

| Página | Conteúdo |
|---|---|
| **Capa** | Texto no alto (padrão "Repertório da Santa Missa"), **nome do grupo** em dourado, um ornamento de pauta vermelha, o **símbolo escolhido** e as informações da missa: dia, data por extenso, celebração, tempo litúrgico, **chegada do grupo**, **horário da missa** e local. Moldura dourada dupla. |
| **Sumário** | `• Momento: Título (Autor) ........ página`, com o momento em dourado e o símbolo pequeno no pé da página. |
| **Uma seção por canto** | Título e autor em dourado, momento e tom em vermelho, a **cifra** numa caixa escura (acordes em laranja, partes em dourado, letra em branco) e depois as **partituras**: imagens ajustadas à largura e PDFs anexados página por página. Cifras longas continuam na página seguinte. Canto sem material mostra um aviso e o link para ouvir. |
| **Rodapé** | Nome do grupo, data e número da página. |

**Símbolos da capa** (desenhos em traço fino dentro de um medalhão dourado): C iluminado do Cantai, Sagrado
Coração, Maria (Ave Maria), Cruz florida, Cálice e hóstia, Coroa (Cristo Rei), Chi-Rho, Estrela de Belém, Lira,
Clave e neumas — ou **a logo do próprio grupo**.

<img src="docs/img/simbolos.png" width="640">

Detalhes técnicos:

- Fontes embutidas: Pirata One (títulos), EB Garamond (texto) e JetBrains Mono (cifra). Ficam em
  `assets/fontes.js` (≈1,5 MB) e **só são carregadas quando o PDF é gerado**.
- `Comunhão` repetida vira **Comunhão I / II**, como na mensagem do WhatsApp.
- Partituras em PDF entram pelo `embedPdf` do pdf-lib, como página vetorial reduzida. Imagens são decodificadas uma
  vez e **reduzidas para no máximo 2400 px** no lado maior antes de entrar (PNG/JPG pequenos entram direto), o que
  evita estourar a memória do celular com fotos grandes.
- Antes de começar, o site soma as partituras do repertório e recusa PDFs acima de 150 MB ou 300 páginas de
  partitura.
- Caracteres que a fonte não tem (emoji, por exemplo) viram `?` em vez de quebrar a geração.
- Nome do arquivo: `Repertorio_<Grupo>_<AAAA-MM-DD>.pdf`.

O projeto ainda tem o **gerador de PDF em Python** da versão 1.x (`python -m angelorum pdf`), usado para o
repertório publicado de exemplo. Veja [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## 5. Onde ficam os dados

| O quê | Onde | Quem vê |
|---|---|---|
| Agenda de missas, biblioteca base, repertórios publicados | `data/*.json` no repositório → páginas em `dist/` | todos os visitantes |
| Nome e cidade do grupo, rascunhos (um por missa), repertórios salvos, filtros | `localStorage` do navegador (chaves `cantai-*`) | só quem usa aquele navegador |
| Músicas do grupo, cifras, partituras, logo do grupo | `IndexedDB` do navegador (banco `cantai`, tabelas `musicas` e `arquivos`) | só quem usa aquele navegador |

Consequências práticas:

- O acervo **não passa sozinho para outro celular nem para outros membros** do grupo. Use a **cópia de segurança**
  (Biblioteca → Meu acervo) para levar tudo a outro aparelho, ou mande o PDF e a mensagem.
- Limpar os dados do navegador apaga o acervo: faça cópias de segurança de vez em quando.
- Se o `IndexedDB` estiver indisponível (alguns modos privados), o site continua funcionando com o acervo só em
  memória e mostra um **aviso fixo** em todas as páginas, com o botão de cópia de segurança. As mensagens de
  "salvo" passam a dizer que a música ficou **só nesta página**.

### Segurança e privacidade

Pontos revistos na versão 2.1, a partir de uma revisão técnica do projeto:

| Tema | Como o site trata |
|---|---|
| **Salvamento** | Repertórios e rascunhos são gravados com conferência: se o navegador recusar (cota cheia, bloqueio), o erro aparece na tela e nada é mostrado como salvo. |
| **Rascunhos** | Um por missa (`cantai-rascunhos`), no máximo 30 com alterações pendentes. Abrir outra data nunca sobrescreve outro rascunho. |
| **Datas** | Só `AAAA-MM-DD` que existem no calendário. Links `#nova-…` com data inválida são ignorados com aviso, e registros antigos com data inválida perdem só a data. |
| **Links** | Só endereços absolutos `https://` viram link clicável (no site, no WhatsApp e no PDF). `javascript:`, `data:`, `http:` e afins aparecem como texto "link inválido". Os JSON do repositório também são validados assim no Python. |
| **Partituras** | Até 25 MB por arquivo, 60 MB por música, 40 páginas por PDF e 40 megapixels por imagem; tipo conferido pelos bytes; PDF final limitado a 150 MB / 300 páginas de partitura. |
| **Acervo** | Gravações em uma transação só, confirmadas no `oncomplete`; aviso quando o acervo está só na memória; cópia de segurança e restauração com conferência de cada campo. |
| **Arquivos temporários** | As URLs `blob:` das miniaturas são uma por arquivo e liberadas quando a janela fecha. |
| **Serviços externos** | Nenhum: as fontes da interface são servidas pelo próprio site (`assets/fontes-web/`). |
| **Exemplo publicado** | Nomes dos cantores trocados por nomes fictícios; as mensagens originais do grupo (`data/fonte/`) ficam fora do Git. |
| **Acessibilidade** | Os links do menu têm nome acessível também no celular; Tab não fica preso no editor de cifra. |

> **Hospedagem:** o navegador separa os dados por **origem** (protocolo + domínio + porta), não por pasta. No GitHub
> Pages, todos os projetos de `diego-carvalho-1901.github.io` dividem a mesma origem; se outros sites forem publicados
> ali, eles poderiam ler o `localStorage` e o `IndexedDB` do Cantai. Para uso real, prefira um **domínio ou
> subdomínio só do Cantai** (veja a [seção 9](#9-publicando-no-github-pages)).

## 6. Como funciona por dentro

```
                         ┌──────────── no repositório (Python) ─────────────┐
 data/agenda.json ─┐     │ catalogo.py  → Agenda, Biblioteca                │
 data/biblioteca.json ┼──► dados.py     → Repertorio (validação)            │
 data/missa-*.json ┘     │ site.py      → Jinja2 → dist/*.html              │
                         │              → static/ → dist/assets/            │
                         │              → fontes + capa → assets/fontes.js  │
                         └──────────────────────────┬───────────────────────┘
                                                    ▼
                         ┌──────────── no navegador (JavaScript) ───────────┐
                         │ cantai.js   perfil, rascunho, acervo (IndexedDB),│
                         │             editor/visualizador de cifra, janelas│
                         │ simbolos.js símbolos da capa (traço, medalhão)   │
                         │ pdf-repertorio.js + vendor/pdf-lib + fontkit     │
                         │             → PDF do repertório (download)       │
                         └──────────────────────────────────────────────────┘
```

- **Site estático:** só HTML, CSS e JS, sem framework e sem servidor. Abre direto do disco (`file://`), no GitHub
  Pages ou em qualquer hospedagem.
- Os dados de cada página vão como JSON dentro da própria página. Por isso o site funciona sem `fetch()`, que é
  bloqueado no `file://`.
- As bibliotecas de PDF ficam **dentro do repositório** (`assets/vendor/`), então o PDF funciona sem internet.
- Os símbolos da capa são **gerados** por `ferramentas/simbolos_fonte.py`, que centraliza cada desenho pela caixa
  real calculada com `svgelements`.

Detalhes, decisões e alternativas descartadas: [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## 7. Estrutura do repositório

```
Cantai/
├── README.md · CHANGELOG.md · pyproject.toml · requirements.txt · .gitignore
├── .github/workflows/pages.yml         ← testes + publicação de dist/ no GitHub Pages
├── assets/logo.png                     ← brasão do Ministério Angelorum (repertório de exemplo e PDF Python)
├── data/
│   ├── agenda.json                     ← missas por mês (dez/2026 e jan/2027)
│   ├── biblioteca.json                 ← 16 momentos, 8 tempos, cantos da biblioteca
│   ├── missa-2026-12-13.json           ← repertório de exemplo (Ministério Angelorum)
│   └── fonte/                          ← mensagens originais do grupo (fora do Git, ver .gitignore)
├── ferramentas/
│   ├── simbolos_fonte.py               ← desenho e centralização dos símbolos da capa → simbolos.js
│   └── fontes_web.py                   ← TTF → WOFF2 das fontes da interface
├── src/angelorum/
│   ├── __main__.py                     ← linha de comando (site | pdf | tudo | validar)
│   ├── dados.py · catalogo.py          ← modelos e validação (repertório, agenda, biblioteca)
│   ├── site.py                         ← gera dist/ (páginas, assets, fontes.js)
│   ├── pdf.py                          ← PDF do repertório publicado (Playwright, versão 1.x)
│   └── templates/
│       ├── pdf.html.j2 · pdf.css       ← PDF Python
│       ├── site/                       ← base, _marca (letreiro), inicio, missas, biblioteca, montar, repertorio
│       └── static/
│           ├── cantai.css · cantai.js  ← estilo e funções do site (acervo, editor de cifra, janelas)
│           ├── pdf-repertorio.js       ← PDF do repertório no navegador
│           ├── simbolos.js             ← símbolos da capa (gerado)
│           ├── cantai-c.svg · cantai-c-mini.svg · cantai-c.png · cantai-icone.png
│           ├── fontes/                 ← TTF das fontes do PDF (SIL OFL)
│           ├── fontes-web/             ← as mesmas fontes em WOFF2, para as páginas
│           └── vendor/                 ← pdf-lib e fontkit (MIT)
├── dist/                               ← site gerado (vai para o GitHub Pages)
├── tests/                              ← test_dados.py · test_site.py · test_js.py + js/ (lógica do navegador em Node)
└── docs/                               ← ARQUITETURA · FORMATO-DOS-DADOS · GUIA-DE-USO · IDENTIDADE-VISUAL ·
                                          EXTRACAO · LICENCAS-DE-TERCEIROS · schema/ · img/
```

O repositório se chama **Cantai** no GitHub (o endereço antigo `…/Angelorum` redireciona). O pacote Python continua
se chamando `angelorum`, por compatibilidade.

## 8. Instalação e uso

Requisitos: Python 3.10 ou mais novo.

```bash
git clone https://github.com/Diego-Carvalho-1901/Cantai.git
cd Cantai
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

```bash
python -m angelorum site       # gera o site em dist/
python -m angelorum validar    # confere repertório, agenda e biblioteca
python -m angelorum pdf        # PDF Python do repertório de exemplo (precisa de: playwright install chromium)
```

Depois de gerar, abra `dist/index.html` no navegador.

Para mudar os símbolos da capa, edite `ferramentas/simbolos_fonte.py` e rode:

```bash
pip install svgelements
python ferramentas/simbolos_fonte.py     # reescreve src/angelorum/templates/static/simbolos.js
python -m angelorum site
```

Opções da linha de comando, formato dos arquivos e passo a passo: [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md) e
[`docs/FORMATO-DOS-DADOS.md`](docs/FORMATO-DOS-DADOS.md).

## 9. Publicando no GitHub Pages

> **Situação em 09/12/2026:** o GitHub Pages **ainda não está ativado** neste repositório, então não há endereço
> público funcionando. Depois de ativar, confira se a página inicial abre pelo link e atualize esta seção.

O repositório traz o fluxo `.github/workflows/pages.yml`, que roda os testes e publica a pasta `dist/`:

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Faça um push na `main` (ou rode o fluxo em **Actions → Publicar site → Run workflow**).
3. O site fica em `https://diego-carvalho-1901.github.io/Cantai/`.
4. A cada mudança nos dados: `python -m angelorum site`, commit e push.

**Recomendado para uso real:** um domínio próprio ou subdomínio só do Cantai (por exemplo `cantai.seudominio.com.br`,
em **Settings → Pages → Custom domain**). Assim os dados dos grupos, que ficam no navegador, não dividem a origem
`diego-carvalho-1901.github.io` com outros projetos publicados na mesma conta.

O download automático do PDF funciona no GitHub Pages e com o site aberto do disco. Em visualizadores embutidos
que bloqueiam downloads, aparece um link "toque aqui para baixar" logo abaixo do botão.

## 10. Testes

```bash
pytest                 # 44 testes (inclui os de JavaScript, se o Node.js estiver instalado)
node --test tests/js/*.test.mjs   # só a lógica do navegador
```

Os testes Python cobrem:

- o repertório de exemplo e as regras de validação;
- a agenda (13 missas em dezembro e janeiro, missas sem página, data conferida com a do repertório, data repetida
  recusada);
- a biblioteca (junção com os repertórios, links reais e de busca, marcações de tempo, momentos especiais, momento
  desconhecido recusado);
- o site: as 5 páginas, o menu, o letreiro Cantai em todas as páginas, o Montar repertório com o PDF e as cifras,
  e todos os arquivos de `assets/` gravados;
- as fontes do PDF em base64 (TrueType e PNG válidos);
- os símbolos da capa (ids únicos, C iluminado primeiro);
- links só `https://`, nome acessível do menu, nenhuma fonte externa, nomes fictícios no exemplo.

Os 10 testes de JavaScript (`tests/js/`) rodam o `cantai.js` em Node com armazenamento simulado: falha de cota ao
salvar, troca de missa sem perder o rascunho, migração do rascunho da 2.0, datas, links, dados corrompidos no
navegador e acervo sem IndexedDB.

O percurso completo foi conferido no Chromium com Playwright (versão 2.1): salvar e reabrir duas missas na mesma
data, alternar rascunhos, armazenamento cheio, Tab no editor, partitura falsa recusada, cancelar sem deixar arquivos,
PDF com cifra, imagem, PDF e uma partitura estragada (listada antes do download), menu no celular e nenhuma
requisição externa.

## 11. Identidade visual

Inspirada nos **graduais iluminados** (livros de canto gregoriano):

| Elemento | Descrição |
|---|---|
| **C iluminado** | Quadro de ouro pontilhado com filete vermelho, letra C metade lápis-lazúli e metade vermelhão com filigrana branca, ramos de folhas. No miolo do C, uma pauta de 4 linhas vermelhas com clave de dó e neumas (punctum, virga e losango). |
| **Letreiro** | "antai" em letra gótica (Pirata One, convertida em desenho) sobre a pauta vermelha. O pingo do i é um losango vermelho (punctum inclinatum) e um *custos* fecha a pauta. |
| **Cores** | pergaminho `#F8F1E1`, tinta `#241A11`, vermelhão `#B8321F`, lápis-lazúli `#1F3F86`, ouro `#A8761A`/`#E9C766` |
| **Fontes** | Pirata One (títulos), EB Garamond (texto), JetBrains Mono (cifras) |

Tudo em [`docs/IDENTIDADE-VISUAL.md`](docs/IDENTIDADE-VISUAL.md).

## 12. Limitações e próximos passos

- **Dados só no navegador:** não há conta nem sincronização entre aparelhos ou membros do grupo.
- **A agenda é editada no repositório:** as missas de dezembro/2026 e janeiro/2027 vêm do calendário litúrgico, sem
  horário e local.
- **A biblioteca base é pequena:** 25 dos 38 cantos ainda não têm gravação escolhida e mostram "Buscar no YouTube".
  Os grupos completam com as próprias músicas no acervo.
- O PDF não reconhece cifras com acordes no meio da letra (formato ChordPro, `[G]palavra`); use acordes na linha de
  cima.
- Cabeçalhos de segurança HTTP (CSP, por exemplo) dependem da hospedagem: o GitHub Pages não permite configurá-los.
- O histórico do Git anterior à versão 2.1 ainda contém as mensagens originais e os nomes reais do exemplo. Apagar
  de vez exige reescrever o histórico (`git filter-repo`) e forçar o push, o que não foi feito.
- Ideias:
  - transpor o tom da cifra;
  - sincronização opcional com um serviço de dados;
  - mais tempos e salmos na biblioteca.

## 13. Documentação complementar

| Documento | Conteúdo |
|---|---|
| [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) | Fluxo, módulos Python e JavaScript, armazenamento, PDF, símbolos, decisões |
| [`docs/FORMATO-DOS-DADOS.md`](docs/FORMATO-DOS-DADOS.md) | Arquivos JSON do repositório e dados guardados no navegador |
| [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md) | Guia para grupos (usar o site) e para quem mantém o site |
| [`docs/IDENTIDADE-VISUAL.md`](docs/IDENTIDADE-VISUAL.md) | Logo, letreiro, cores, fontes, componentes, animações, símbolos |
| [`docs/EXTRACAO.md`](docs/EXTRACAO.md) | Como o repertório de exemplo foi extraído das mensagens do WhatsApp |
| [`docs/LICENCAS-DE-TERCEIROS.md`](docs/LICENCAS-DE-TERCEIROS.md) | Fontes e bibliotecas incluídas e suas licenças |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de versões |

## 14. Créditos e licenças

- **Diego Carvalho Louzada Viveiros** ([@Diego-Carvalho-1901](https://github.com/Diego-Carvalho-1901)) — projeto e
  manutenção.
- **Ministério Angelorum** — o repertório de exemplo e o modelo de PDF que inspirou o PDF do Cantai.
- Fontes Pirata One, EB Garamond e JetBrains Mono (SIL Open Font License); pdf-lib e fontkit (MIT). Veja
  [`docs/LICENCAS-DE-TERCEIROS.md`](docs/LICENCAS-DE-TERCEIROS.md).
- Os cantos e gravações pertencem a seus autores e intérpretes. O site só aponta para links públicos; as cifras e
  partituras que cada grupo guarda ficam no navegador do próprio grupo.
