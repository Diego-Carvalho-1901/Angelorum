# Identidade visual

Toda a aparência do PDF e do site parte da logo do Ministério Angelorum: um escudo azul com moldura dourada, coroa,
lira e notas musicais, dois anjos em tom de pergaminho e a faixa "MINISTÉRIO ANGELORUM" em capitulares romanas.

<img src="../assets/logo.png" width="200" alt="Logo">

## 1. Paleta

| Token | Hex | Origem | PDF | Site (claro) | Site (escuro) |
|---|---|---|---|---|---|
| `--navy` | `#1D2B45` | fundo do escudo | títulos, quadro da missa, números | títulos, números, topo | topo |
| `--navy2` | `#2A3B5C` | sombra do escudo | links | brilho do topo | — |
| `--gold` | `#B8902F` (PDF) / `#A8822A` (site claro) | coroa, lira | rótulos, filetes, moldura | rótulos, foco, destaques | `#D9B65C` |
| `--gold2` | `#D9B65C` | brilho do dourado | números no quadro azul | texto dourado sobre azul | — |
| `--cream` | `#F7EEDB` | faixa do nome | quadro de vozes | — | — |
| `--paper` / `--bg` | `#FBF6EA` | fundo da logo | papel | fundo | `#121A2B` |
| `--ink` | `#2B2620` | traço dos anjos | texto | texto | `#EFE6D2` |
| `--muted` | `#6E6455` | — | autores, notas | autores, notas | `#B6AB95` |
| `--rose` | `#B5567A` | cor litúrgica do *Gaudete* | — | "a confirmar", "ainda não publicado" | `#E59AB6` |
| `--l-roxo` · `--l-branco` · `--l-vermelho` · `--l-azul` | `#7A4F9A` · `#B9A36A` · `#B3412E` · `#3F6FB0` | cores litúrgicas | — | marcadores de tempo na biblioteca | iguais (branco vira `#E8DCBC`) |

O dourado do site claro é um pouco mais escuro (`#A8822A`) que o do PDF para manter contraste suficiente sobre o
fundo claro da tela.

## 2. Tipografia

| Onde | Fonte | Pesos | Uso |
|---|---|---|---|
| PDF | **Lora** | 400–700, itálico | tudo (títulos, texto, rótulos) |
| Site — títulos | **Cinzel** | 500–700 | título da missa, seções, títulos das músicas, horários do topo |
| Site — texto | **EB Garamond** | 400–600, itálico | texto corrido, autores, controles |

Cinzel foi escolhida por ecoar as capitulares da faixa da logo; EB Garamond por ser uma serifa clássica de livro
litúrgico, legível em tamanho de celular. Fallbacks: Georgia / Times New Roman.

Tamanhos no PDF: título 24 pt, título de música 13,5 pt, texto 10 pt, rótulos 7–7,5 pt com espaçamento largo.
Tamanhos no site: título 32–52 px (fluido), título de música 21–26 px, texto 18 px, nada abaixo de 14 px.

## 3. Componentes

### PDF

- **Ornamento** `✦` entre dois filetes dourados em degradê, abaixo do título.
- **Quadro da missa** — fundo azul, rótulos em pergaminho, valores em negrito, divisórias douradas translúcidas.
- **Quadro de ensaios** — fundo quase branco, borda dourada de 0,8 pt, cantos de 2,5 mm.
- **Número da música** — círculo azul de 10 mm com algarismo romano dourado.
- **Etiqueta "a confirmar"** — borda tracejada, itálico.
- **Quadro de vozes** — fundo pergaminho com filete dourado de 2 pt à esquerda, vozes em grade de 2 colunas.
- **QR code** — 17 mm, vetorial.
- **Papel** — pergaminho de ponta a ponta com moldura dourada de 0,6 pt.

### Site — comum a todas as páginas

- **Barra de navegação** — azul do escudo, logo pequena, página atual em botão dourado. No celular vira barra fixa
  embaixo com ícones (casa, calendário, notas, pena).
- **Cabeçalho de página** — faixa azul com gradiente, sobretítulo em itálico dourado, título em Cinzel.
- **Botões** — principal dourado, secundário claro com borda; todos com 44 px de altura.
- **Aviso flutuante** — pílula azul com borda dourada que aparece embaixo ao copiar ou adicionar algo.

### Site — Início

- **Abertura** — campo azul em tela cheia, sol de 36 raios dourados, notas musicais e faíscas, brasão grande com halo.
- **Cartão "Próxima missa"** — sobe por cima da abertura; data no formato de folhinha (mês azul, dia em Cinzel).
- **Atalhos** — três cartões com ícone dourado em quadro azul e o número romano grande ao fundo (I, II, III).

### Site — Missas, Biblioteca, Montar

- **Calendário** — dias com missa em fundo pergaminho; marcador dourado cheio (publicado) ou contorno rosa (não
  publicado); hoje circulado em dourado.
- **Cartão de missa** — folhinha à esquerda; status "Repertório ainda não publicado" em rosa tracejado.
- **Filtros da biblioteca** — alternância azul/dourada e pílulas com contagem; o círculo de cada música tem uma nota
  musical (azul nos momentos, cor litúrgica nos tempos).
- **Link de busca** — mesmo botão do "Ouvir", com lupa e borda tracejada.
- **Editor do Montar** — um cartão por momento (tracejado enquanto vazio) e, ao lado, a prévia em forma de folha.

### Site — página do repertório

- **Topo** — gradiente radial azul com 18 raios dourados em SVG partindo do alto, como luz sobre o brasão; logo com
  cantos arredondados, halo dourado e sombra.
- **Quadro de horários** — 3 colunas separadas por linhas douradas finas; vira lista no celular.
- **Selo de contagem** — pílula com borda dourada.
- **Cartões de ensaio** — o ensaio final ganha borda dourada.
- **Barra de controles** — fundo pergaminho, seletor e caixa de marcação com 44 px de altura.
- **Botões de link** — ícone ▶ dourado, borda que fica dourada ao passar o mouse.
- **Destaque pessoal** — linha da voz com fundo dourado claro e filete dourado; número da música em dourado.

## 4. Movimento

| Onde | Animação |
|---|---|
| Início | sol girando (160 s por volta), halo pulsando (5 s), notas subindo (14–28 s cada), faíscas piscando, brasão surgindo com desfoque e acompanhando o ponteiro, título/frase/botões em sequência, cartões aparecendo ao rolar |
| Cartões de atalho | sobem 4 px e ganham sombra ao passar o mouse; a seta anda para a direita |
| Missas do mês | o cartão escolhido no calendário recebe um contorno dourado |
| Página do repertório | a logo sobe e aparece (0,9 s) |

Tudo é desligado para quem ativou "reduzir movimento" no sistema: a página aparece parada e completa.

## 5. Uso da logo

- Arquivo original: `assets/logo.png` (484×481 px, fundo pergaminho).
- No PDF entra em PNG com `mix-blend-mode: multiply`, para o fundo da logo se fundir ao papel.
- No site é gravada uma vez como `dist/assets/logo.jpg` (JPEG, ≈90 KB) e usada por todas as páginas, inclusive como
  ícone da aba.
