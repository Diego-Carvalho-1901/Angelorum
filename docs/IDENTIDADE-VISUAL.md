# Identidade visual — Cantai

A identidade do Cantai vem dos **graduais iluminados**, os livros de canto gregoriano: pergaminho, rubricas em
vermelho, pauta de quatro linhas, neumas quadrados e iniciais douradas pintadas.

<img src="img/cantai-logo.png" width="420" alt="Letreiro do Cantai">

## 1. Logo: o C iluminado

Arquivos: `static/cantai-c.svg` (com ramos), `static/cantai-c-mini.svg` (só o quadro, para o menu e o ícone da
aba), `static/cantai-c.png` (780 px, usado na capa do PDF) e `static/cantai-icone.png` (192 px, ícone do celular).

| Parte | Descrição |
|---|---|
| Quadro | Ouro em degradê (`#F6DC8C → #D4A73C → #B8862A`), pontilhado de "ouro batido", contorno sépia e filete vermelho interno. |
| Letra C | Metade de cima em **lápis-lazúli**, metade de baixo em **vermelhão**, contorno escuro. O traço é mais grosso à esquerda (centros dos círculos deslocados), como a pena larga do copista. |
| Filigrana | Linha branca ondulada percorrendo o meio da letra, mais duas fileiras de pontos brancos. |
| Miolo | Pergaminho com uma **pauta gregoriana de 4 linhas vermelhas**, clave de dó, punctum, virga e um punctum inclinatum (losango). |
| Ramos | Vinhas azul, vermelha e verde saindo do quadro, com folhas e bolinhas de ouro (só na versão completa). |

## 2. Letreiro

O letreiro é **"antai" em letra gótica** (Pirata One), convertida em desenho SVG, sobre a mesma **pauta vermelha de
4 linhas**, logo depois do C iluminado:

- o **pingo do i** é um losango vermelho (punctum inclinatum);
- um **custos** (a notinha que indica a primeira nota da linha seguinte) fecha a pauta;
- as letras têm um contorno na cor do fundo (`--marca-fundo`), que "corta" as linhas da pauta em volta delas;
- a cor das letras segue `currentColor`: tinta no pergaminho, pergaminho na faixa azul.

Macro: `templates/site/_marca.html.j2`. Com `com_c=False`, o letreiro aparece sem o C, como na abertura, ao lado do
C grande.

## 3. Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--papel` | `#F8F1E1` | `#17130F` | fundo |
| `--papel2` | `#EFE3C7` | `#211B15` | faixas, abas, avisos |
| `--cartao` | `#FFFAF0` | `#211B16` | cartões e campos |
| `--tinta` | `#241A11` | `#F1E6CF` | texto |
| `--suave` | `#6D5D49` | `#B9A88E` | texto secundário |
| `--rubrica` | `#B8321F` | `#E8705A` | vermelhão: momentos, primeira letra dos títulos, botões principais, pauta |
| `--lazuli` | `#1F3F86` | `#8AA6EA` | números, faixas noturnas, material de cifra |
| `--ouro` / `--ouro2` | `#A8761A` / `#E9C766` | `#E2B84F` | ouro: destaques, botão do PDF, símbolos |
| `--noite` | `#13234F` → `#0C1735` | — | cabeçalhos de página e abertura |
| cores litúrgicas | roxo `#7A4F9A`, branco `#B9A36A`, vermelho `#B3412E`, azul `#3F6FB0`, verde `#4F7A3A` | | marcadores de tempo na biblioteca |

No PDF: ouro `#A9802C` (títulos e símbolos), tinta `#24313A` (informações da capa), vermelhão `#B8321F` (pauta e
momento) e a caixa da cifra `#1E1E1E`, com acordes `#F39A3D`, partes `#E9C766` e letra `#EDEDED`, como no modelo de
repertório dos grupos.

## 4. Tipografia

| Fonte | Onde |
|---|---|
| **Pirata One** | títulos de página e de seção (a primeira letra em vermelho), letreiro, títulos e sumário do PDF |
| **EB Garamond** | texto, botões, campos e informações do PDF |
| **JetBrains Mono** | cifras (editor, prévia e PDF) |

As três fontes são servidas pelo próprio site (`assets/fontes-web/*.woff2`, geradas por `ferramentas/fontes_web.py`),
com `font-display: swap`. O EB Garamond tem duas espessuras: regular (400–500) e seminegrito (600–800).

## 5. Componentes

- **Barra de navegação:** pergaminho translúcido com uma **pauta vermelha** de 4 linhas finas na borda de baixo. A
  página atual aparece em vermelho e sublinhada com animação. No celular vira barra fixa embaixo, com ícones; o ícone
  da biblioteca é uma pauta com notas.
- **Cabeçalho de página:** noite de lápis-lazúli com pó de ouro, sobretítulo em itálico dourado com um losango
  vermelho, título gótico grande e um trecho de pauta com neumas no canto.
- **Botões:** principal em vermelhão com filete dourado interno; **ouro** (botão do PDF e "Montar repertório" da
  abertura) em folha de ouro. Todos sobem 2 px e ganham sombra ao passar o mouse, um **brilho atravessa o botão** e
  ele afunda levemente ao tocar. Ao gerar o PDF, o botão mostra um indicador girando.
- **Números da ordem da missa:** quadrados de lápis-lazúli levemente inclinados, com algarismo romano dourado.
- **Janelas (editor de cifra):** sobem com mola sobre o fundo desfocado. Abas Cifra / Partitura, prévia da cifra em
  caixa escura, área para soltar arquivos e miniaturas das partituras.
- **Filtros da biblioteca:** pílula azul que **desliza** entre Momentos, Tempos e Meu acervo; chips em vermelhão.
- **Cartão do PDF:** borda dourada, C iluminado em marca-d'água, grade de símbolos em medalhões (o escolhido fica
  com fundo dourado claro e um selo ✓) e o botão grande **Baixar PDF do repertório**, com brilho pulsando.

## 6. Movimento

| Onde | Animação |
|---|---|
| Entre páginas | View Transitions: a página sai subindo e a nova entra com mola |
| Abertura | C iluminado surge com desfoque e giro, flutua e acompanha o ponteiro em 3D; halo dourado pulsando; letreiro, frase e botões em sequência; pauta se desenhando; neumas aparecendo um a um, em ciclo de 9 s; faíscas |
| Cabeçalhos | sobretítulo, título e texto sobem em sequência |
| Listas | cantos da biblioteca entram em cascata; espaços do Montar repertório "pulam" ao receber um canto |
| Cartões e atalhos | sobem e inclinam; a faixa vermelho-ouro-azul se desenha no topo; o ícone gira |
| Rolagem | elementos `.rev` aparecem ao entrar na tela |

Com **"reduzir movimento"** ligado no sistema, todas as animações e transições são desligadas.

## 7. Símbolos da capa do PDF

<img src="img/simbolos.png" width="640" alt="Símbolos da capa">

- **Estilo:** traço fino dourado (line art), como gravura de santinho. As formas da frente escondem as de trás
  (camada na cor do papel + contorno).
- **Medalhão:** moldura circular dupla, losangos nos quatro pontos cardeais e pontos nas diagonais.
- **Centralização automática** pela caixa real do desenho (`ferramentas/simbolos_fonte.py`).
- **Iconografia:**
  - **Sagrado Coração:** chamas com a cruz no meio, coroa de espinhos entrelaçada, ferida com gota e raios de luz.
  - **Maria:** A e M entrelaçados (Ave Maria / *Auspice Maria*), coroa e doze estrelas (Ap 12,1).
  - **Cruz florida:** pontas em trevo e raios de glória.
  - **Cálice e hóstia:** hóstia com cruz e raios sobre o cálice com nó e pé.
  - **Coroa (Cristo Rei):** cruz no alto, pedras e faixa de joias.
  - **Chi-Rho:** com Alfa e Ômega.
  - **Estrela de Belém:** oito pontas.
  - **Lira.**
  - **Clave e neumas.**
- Além dos desenhos: o **C iluminado** (imagem) e a **logo do grupo**.

## 8. O repertório de exemplo

A página do repertório do Ministério Angelorum mantém o **brasão do grupo** (`assets/logo.png`) no topo. É o único
lugar do site com a identidade de um grupo específico, de propósito: mostra como fica um repertório publicado de
verdade.
