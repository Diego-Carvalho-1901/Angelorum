# Arquitetura

Como o Cantai está organizado por dentro: o que roda no repositório (Python), o que roda no navegador (JavaScript),
onde ficam os dados e por que cada decisão foi tomada.

## 1. Visão geral

O Cantai tem duas metades:

1. **Gerador (Python, no repositório).** Lê os JSON de `data/`, valida e gera um **site estático** em `dist/`:
   páginas HTML, CSS, JavaScript, imagens, fontes e as bibliotecas de PDF.
2. **Aplicação (JavaScript, no navegador).** As páginas geradas trazem a lógica do site: perfil do grupo, acervo
   de cifras e partituras (IndexedDB), montagem do repertório, mensagem do WhatsApp e **PDF do repertório**
   (pdf-lib).

```
 data/agenda.json ────┐
 data/biblioteca.json ┼─► catalogo.py ─► Agenda + Biblioteca ─┐
 data/missa-*.json ───┴─► dados.py ────► Repertorio ──────────┼─► site.py ─► dist/*.html
                                                               │            dist/assets/ (static/)
                                                               │            dist/assets/fontes.js
                                                               └─► pdf.py ──► PDF (Playwright; repertório publicado)

 navegador: dist/*.html ─► cantai.js (perfil, rascunho, acervo IndexedDB, editor de cifra, janelas)
                         ─► simbolos.js + pdf-repertorio.js + vendor/pdf-lib + vendor/fontkit + fontes.js
                         ─► PDF do repertório baixado pelo usuário
```

## 2. Módulos Python (`src/angelorum/`)

| Módulo | Papel |
|---|---|
| `dados.py` | Dataclasses do repertório (`Repertorio`, `Musica`, `Link`, `DivisaoVocal`, `Voz`, `Ensaio`, `Missa`), `carregar()` com validação campo a campo (`DadosInvalidos`), `para_dict_site()`. |
| `catalogo.py` | `carregar_agenda()` (missas por data, com repertório opcional, `nota`, conferência de data e de duplicidade) e `carregar_biblioteca()` (cadastro + cantos dos repertórios publicados, momento base `Comunhão II → Comunhão`, link de busca para quem não tem gravação, validação de momentos e tempos). |
| `site.py` | `renderizar_paginas()` e `gerar_site()`: renderiza `templates/site/*.html.j2`, copia `templates/static/` para `dist/assets/` (menos os TTF), gera `assets/fontes.js` (`fontes_js()`) e a `logo.jpg` do repertório de exemplo. Define `SITE = "Cantai"` e o `MENU`. |
| `pdf.py` | Gerador de PDF da versão 1.x (Jinja2 → Chromium headless → pypdf/reportlab), usado para o repertório publicado. |
| `__main__.py` | Linha de comando: `site`, `pdf`, `tudo`, `validar`. |

### `fontes.js`

O PDF do navegador precisa das fontes em bytes. Elas não podem ser buscadas com `fetch()`, porque o site também
roda aberto do disco (`file://`), onde o `fetch` de arquivos locais é bloqueado. Por isso `site.py` grava
`window.CantaiFontes = { pirata, garamond, garamondItalico, garamondSemi, mono, monoNegrito, capa }` em base64 num
arquivo `.js`, carregado por `<script>`. As fontes foram instanciadas (eixo `wght` fixo) e reduzidas aos alfabetos
latinos com `fontTools`; `capa` é o PNG do C iluminado. O arquivo tem cerca de 1,5 MB e só é carregado quando o
usuário pede o PDF.

## 3. Templates (`src/angelorum/templates/site/`)

| Arquivo | Página |
|---|---|
| `base.html.j2` | Molde comum: `<head>` (fontes locais, sem serviços externos), letreiro, nome do grupo, menu (com ícones para a barra do celular), rodapé, `cantai.js`. O `<body>` leva `data-raiz` (`""` ou `"../"`) para os scripts acharem `assets/`. |
| `_marca.html.j2` | Macro `marca(raiz, classe, com_c)` com o letreiro: o C iluminado (imagem) e "antai" em SVG (contorno da Pirata One sobre a pauta). |
| `inicio.html.j2` | Abertura animada, seu grupo, próxima missa, atalhos, "como funciona". |
| `missas.html.j2` | Calendário e cartões; junta a agenda do site com os repertórios salvos no navegador. |
| `biblioteca.html.j2` | Momentos, tempos e meu acervo; editor e visualizador de cifra e partitura. |
| `montar.html.j2` | Editor do repertório, prévia, mensagem do WhatsApp, JSON e a seção do PDF. |
| `repertorio.html.j2` | Página de um repertório publicado. |

## 4. JavaScript (`src/angelorum/templates/static/`)

### `cantai.js` — objeto global `Cantai`

| Área | Funções |
|---|---|
| Utilidades | `esc`, `ico`, datas locais (`data`, `hoje`, `diasAte`, `ddmm`, `contagem`), `chave` (título sem acento), `uid`, `toast`, `copiar`, `links`, `linkBusca`, `carregarScript`, `raiz` |
| Preferências | `ler`, `gravar` (devolve `true`/`false`) e `gravarOuFalhar` (lança `ErroArmazenamento` e confere a escrita), prefixo `cantai-` |
| Validação | `dataValida` (AAAA-MM-DD existente), `urlSegura` / `limparLinks` (só `https://`), `normalizarRepertorio` (estrutura de tudo o que vem do navegador ou de arquivo) |
| Perfil | `perfil`, `salvarPerfil`, `mostrarGrupo` (preenche `[data-grupo]`), `guardarLogo`, `urlLogo` |
| Rascunhos | um por missa: `rascunhoNovo`, `rascunho` (o atual), `rascunhos` (todos), `salvarRascunho` (devolve `false` e preenche `erroRascunho` se falhar), `novoRascunho`, `descartarRascunho`, `rascunhoTemConteudo`, `rascunhoPendente`, `adicionarAoRascunho`, `slotVazio`, `chaveMaterial` |
| Repertórios salvos | `meusRepertorios`, `salvarRepertorio` (lança erro; só marca `salvo` depois de gravar), `apagarRepertorio` |
| Acervo (IndexedDB) | `acervo.listar/obter/salvar(rec, {novos, remover})/remover`, `acervo.arquivo/guardarArquivoComo/apagarArquivo`, `acervo.temMaterial`, `acervo.persistente` |
| Partituras | `LIMITES`, `tipoReal` (pelos bytes), `medirImagem`, `conferirAnexo` |
| Cópia de segurança | `copiaDeSeguranca`, `baixarCopia`, `restaurarCopia`, `baixarArquivo` |
| Avisos | `toast` (some sozinho) e `avisoFixo` (fica na tela: falha ao guardar, acervo só na memória) |
| Cifra | `tipoLinha` (acordes, seção, letra, vazia) e `cifraHTML` (realce) |
| Janelas | `janela` (`<dialog>` com animação), `editarMaterial`, `verMaterial` |
| Animação | revelar ao rolar (`.rev` + `IntersectionObserver`) |

**Transações do acervo.** `tx(lojas, modo, fn)` abre uma transação sobre `musicas` e/ou `arquivos` e só resolve no
`oncomplete` (antes disso os dados ainda podem não estar gravados). O editor guarda as partituras novas **na memória**
até o usuário tocar em Salvar; então `acervo.salvar` grava as partituras novas, apaga as removidas e grava a música
na mesma transação. Se o IndexedDB não abrir em 6 s ou der erro, o acervo passa a usar `Map`s em memória com a mesma
interface, `acervo.persistente` vira `false` e aparece o aviso fixo.

**Rascunhos por missa.** `cantai-rascunhos` guarda `{ id: rascunho }` e `cantai-rascunho-atual` o id aberto. Um
rascunho é **pendente** quando tem conteúdo e é diferente do repertório salvo com o mesmo id (comparação depois de
`normalizarRepertorio`). Ao gravar, saem os rascunhos não pendentes e os que passam de 30. No Montar repertório,
`#nova-AAAA-MM-DD` continua o rascunho não salvo daquela data, se houver, ou cria um novo; o que estava aberto fica
em "Rascunhos em andamento". `#rep-<id>` abre o repertório salvo, ou o rascunho dele se houver alterações não salvas.

**Chave do material.** Um canto da biblioteca é identificado por `b:<título normalizado>`, por exemplo
`b:salve regina`; uma música criada pelo grupo, por `u:<id>`. A mesma chave liga o canto da biblioteca, o espaço
do repertório (`slot.mat`) e o registro do acervo. Assim a cifra guardada aparece em qualquer lugar onde aquele
canto for usado.

**Reconhecimento de acordes.** Uma linha é de acordes quando todos os seus elementos casam com a expressão de
acorde: nota de A a G, `#`/`b`, qualidades (`m`, `maj`, `dim`, `sus`, `add`, `º`, `+`), extensões, baixo `/X`,
`N.C.`, `%`, barras e repetições `2x`. Uma linha é de seção quando começa com `[Parte]` ou com `Intro:`, `Refrão:`,
`Ponte:`, `Final:`, `Solo:`, `Tom:`… O mesmo `tipoLinha` é usado na prévia e no PDF.

### `pdf-repertorio.js` — `Cantai.gerarPdfRepertorio(rascunho, progresso)`

1. Carrega sob demanda `vendor/pdf-lib.min.js`, `vendor/fontkit.umd.min.js` e `fontes.js`.
2. Embute as fontes. As do EB Garamond vão sem subconjunto (`subset: false`), porque o subconjunto do fontkit
   corrompia os glifos dessa fonte instanciada.
3. **Capa**: molduras, cabeçalho, nome do grupo (encolhe até caber em 2 linhas), ornamento de pauta, símbolo e
   informações da missa.
4. **Páginas dos cantos**: título, momento e tom; cifra em caixa escura, com o tamanho da fonte ajustado para a
   linha mais longa caber (de 7 a 11 pt) e quebra só nas linhas de letra; paginação automática ("continuação");
   imagens ajustadas; PDFs via `embedPdf` + `drawPage`.
5. **Sumário** inserido como página 2 (`insertPage`), com os números de página já conhecidos.
6. Rodapé, metadados e `save()`. Devolve `{ bytes, omitidos, incluidos, paginas }`. O Montar repertório só baixa
   direto se `omitidos` estiver vazio; senão mostra a lista e o botão "Baixar o PDF assim mesmo".

Antes de gerar, `conferirPdfRepertorio` soma tamanho e páginas das partituras e recusa acima de 150 MB / 300 páginas.
Imagens passam por `embutirImagem`: decodificadas uma vez (`createImageBitmap`), reduzidas a no máximo 2400 px no
lado maior num canvas que é liberado em seguida; PNG/JPEG pequenos entram direto.

`escalar(d, k)` multiplica as coordenadas dos caminhos SVG antes do `drawSvgPath`, porque o pdf-lib não escala o
raio dos arcos `A`.

### `simbolos.js` (gerado)

`CantaiSimbolos` traz a lista de símbolos, cada um com camadas `f` (cheio), `s` (contorno), `v` (cheio na cor do
papel) e `sv` (contorno na cor do papel). `CantaiMoldura` é o medalhão e `CantaiEscalaInterna` (0,64) a redução do
desenho dentro dele. `CantaiSimboloSVG(s, cor, papel)` gera a prévia; o PDF desenha as mesmas camadas.

## 5. Símbolos: `ferramentas/simbolos_fonte.py`

Os símbolos são **desenhados em Python**, como caminhos SVG em traço fino: cada forma fechada é uma camada `v`
(esconde o que está atrás) mais uma camada `s` (contorno), e a ordem das camadas faz a sobreposição. Depois, a
função `normalizar()`:

1. calcula com `svgelements` a caixa real de todas as camadas, somando metade da espessura dos traços;
2. aplica `translate(50,50) scale(k) translate(-centro)` para o desenho caber, **centrado**, num quadrado de 92 dentro
   de 100×100;
3. grava as camadas transformadas em `simbolos.js`, sem mexer no resto do arquivo (moldura e função de prévia).

Assim nenhum símbolo fica deslocado no medalhão, e mudar um desenho não exige acertar posições à mão.

## 6. Armazenamento no navegador

| Chave / banco | Conteúdo |
|---|---|
| `localStorage["cantai-perfil"]` | `{ grupo, cidade }` |
| `localStorage["cantai-rascunhos"]` | rascunhos, um por missa: `{ id: { id, missa, itens, pdf, editado } }` (a chave `cantai-rascunho` da 2.0 é migrada) |
| `localStorage["cantai-rascunho-atual"]` | id do rascunho aberto no Montar repertório |
| `localStorage["cantai-repertorios"]` | lista de repertórios salvos |
| `localStorage["cantai-bib"]` | modo e filtro da biblioteca |
| `localStorage["cantai-who"]`, `["cantai-conf"]` | "Quem é você?" e filtro da página de repertório |
| IndexedDB `cantai` → `musicas` | registros do acervo: `{ id, titulo, autor, momentos, tempos, links, cifra, tom, anexos[], propria, atualizada }` |
| IndexedDB `cantai` → `arquivos` | `{ id, blob }` das partituras (`f:<id>`) e a logo do grupo (`logo-grupo`) |

Se o IndexedDB falhar, `cantai.js` usa um armazenamento em memória com a mesma interface.

## 7. Decisões e alternativas

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Dados do grupo no navegador (IndexedDB) | Servidor com contas | Mantém o site gratuito, estático e sem dados pessoais em servidor; a sincronização fica como próximo passo. |
| PDF gerado no navegador (pdf-lib) | Gerar no servidor ou usar `window.print` | Não há servidor; `print` depende do navegador e não monta capa e sumário com fidelidade. O pdf-lib também permite anexar partituras em PDF. |
| Bibliotecas e fontes dentro do repositório (também as da interface, em WOFF2) | CDN / Google Fonts | Funciona sem internet, sem depender de terceiros e sem o navegador contatar outros serviços. |
| Testes da lógica do navegador em Node (`vm` + armazenamento simulado) | Só testes manuais | Os cenários de perda de dados (cota cheia, troca de missa) ficam cobertos sem precisar de navegador. |
| `fontes.js` em base64 | `fetch()` dos TTF | `fetch` de arquivo local é bloqueado em `file://`. |
| Símbolos em traço gerados por script | SVG desenhado à mão | Centralização automática e consistência de espessura entre todos os símbolos. |
| Letreiro "antai" como contorno SVG | Texto com webfont | O letreiro sai igual mesmo antes de a fonte carregar e pode ser colorido por CSS (`currentColor`). |
| Site estático multipágina | SPA com framework | Poucas páginas, lógica pequena; sem etapa de build de JavaScript. |
| Transições com View Transitions | Biblioteca de animação | Nativo, leve, e simplesmente não aparece nos navegadores sem suporte. |

## 8. Dependências

| Pacote | Onde | Uso |
|---|---|---|
| Jinja2, Pillow | Python | templates; JPEG da logo do exemplo |
| playwright, pypdf, reportlab, qrcode | Python | PDF Python (`python -m angelorum pdf`) |
| svgelements | Python (ferramenta) | caixas e transformações dos símbolos |
| fontTools, brotli | Python (ferramenta) | instanciar e reduzir as fontes do PDF; gerar os WOFF2 (`ferramentas/fontes_web.py`) |
| Node.js 18+ | testes (opcional) | `tests/js/` |
| pdf-lib 1.17.1, @pdf-lib/fontkit 1.1.1 | navegador (`assets/vendor/`) | PDF do repertório |
| pytest | Python (dev) | testes |

## 9. Pontos de extensão

- **Novo símbolo:** uma função em `ferramentas/simbolos_fonte.py`, incluída em `SIMBOLOS`; depois rodar o script.
- **Novo momento ou tempo:** em `data/biblioteca.json` (`momentos`, `tempos`).
- **Novas missas:** em `data/agenda.json`.
- **Nova página:** template em `templates/site/`, entrada em `MENU` e em `renderizar_paginas()`.
- **Cores:** variáveis no topo de `static/cantai.css`; cores do PDF no início de `gerarPdfRepertorio`.
