# Formato dos dados

O repertório de cada missa é um arquivo JSON em `data/`. Ele é lido por `angelorum.dados.carregar()` e validado antes
de qualquer saída ser gerada. O JSON Schema correspondente está em [`schema/repertorio.schema.json`](schema/repertorio.schema.json).

Codificação: **UTF-8** (acentos são aceitos normalmente).

## Raiz

| Campo | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `$schema` | texto | não | — | Caminho do schema, só para o editor de código |
| `grupo` | texto | não | `"Ministério Angelorum"` | Nome exibido no rodapé do PDF e do site |
| `missa` | objeto | **sim** | — | Ver abaixo |
| `ensaios` | lista | não | `[]` | Ver abaixo |
| `repertorio` | lista | **sim** | — | 1 a 20 músicas, na ordem da missa |

## `missa`

| Campo | Tipo | Obrigatório | Exemplo | Observação |
|---|---|---|---|---|
| `titulo` | texto | **sim** | `"Primeira Missa do Padre Gabriel"` | Título principal |
| `tempo_liturgico` | texto | **sim** | `"Terceiro Domingo do Advento"` | Subtítulo |
| `destaque` | texto | não | `"Gaudete"` | Aparece em rosa ao lado do tempo litúrgico, no site |
| `data` | texto | **sim** | `"2026-12-13"` | Formato **AAAA-MM-DD**; usado na contagem regressiva e no nome do PDF |
| `data_curta` | texto | não | `"13/12"` | Se faltar, é calculado como `DD/MM` |
| `dia_semana` | texto | não | `"domingo"` | Aparece no quadro do PDF |
| `horario` | texto | **sim** | `"8:30"` | Horário da missa |
| `chegada_grupo` | texto | **sim** | `"7:30"` | Horário em que o grupo deve chegar |
| `local` | texto | **sim** | `"Paróquia São José Operário"` | |
| `cidade` | texto | **sim** | `"Planaltina - GO"` | |

## `ensaios[]`

| Campo | Tipo | Obrigatório | Padrão | Exemplo |
|---|---|---|---|---|
| `data` | texto | **sim** | — | `"05/12"`, `"Durante a semana"` |
| `nome` | texto | não | `"Ensaio"` | `"Ensaio final"` (o site destaca com borda dourada qualquer nome que contenha "final") |
| `local` | texto | **sim** | — | `"Paróquia São Sebastião"` |
| `horario` | texto | não | `"A definir"` | `"19:30"` |

Se todos os ensaios tiverem o mesmo `local`, ele é mostrado uma vez só no título da seção.

## `repertorio[]`

| Campo | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `momento` | texto | **sim** | — | Parte da missa: `"Entrada"`, `"Ato Penitencial"`, `"Comunhão I"`… |
| `titulo` | texto | **sim** | — | Nome da música |
| `autor` | texto | **sim** | — | Compositor, editora, coro ou observação (`"Salmista a definir"`) |
| `a_confirmar` | booleano | não | `false` | `true` para músicas marcadas como "Talvez" |
| `links` | lista | **sim** (≥ 1) | — | O **primeiro** link vira o QR code do PDF |
| `divisoes_vocais` | lista | não | `[]` | Pode haver mais de uma (ex.: refrão e estrofes) |
| `observacao` | texto | não | — | Nota em itálico abaixo da música |

### `links[]`

| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `rotulo` | texto | **sim** | `"Ouvir"`, `"Versão mais fácil, para aprender a melodia"`, `"Ver no Instagram"` |
| `url` | texto | **sim** | `"https://www.youtube.com/watch?v=JhBTCfEG8nk"` |

### `divisoes_vocais[]`

| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `trecho` | texto | **sim** | `"Divisão vocal"`, `"Refrão · divisão vocal"` |
| `vozes` | lista | **sim** | ver abaixo |

### `vozes[]`

| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `voz` | texto | **sim** | `"Soprano"`, `"Contralto"`, `"Tenor"`, `"Baixo"` |
| `cantores` | texto | **sim** | `"Laura, Brenda e Deniele"` |

Os nomes em `cantores` são separados por **vírgula** e/ou pela palavra **" e "**. É assim que o site monta o seletor
"Quem é você?". Escreva cada pessoa sempre do mesmo jeito em todas as músicas (por exemplo, não alterne "Dany" e
"Danyele"), senão ela aparece duas vezes no seletor.

## Mensagens de erro

| Situação | Mensagem |
|---|---|
| Campo obrigatório faltando ou vazio | `Campo obrigatório ausente: 'titulo' em repertorio[0]` |
| Música sem nenhum link | `repertorio[2] precisa de pelo menos um link` |
| Data fora do formato | `missa.data deve estar no formato AAAA-MM-DD` |
| JSON mal formado (vírgula sobrando etc.) | `JSON inválido em data/x.json: Expecting ',' delimiter: line 12 column 5` |
| Mais de 20 músicas | `Máximo de 20 músicas por repertório` |
| Arquivo não existe | `[Errno 2] No such file or directory: 'data/x.json'` |

Para conferir um arquivo sem gerar nada: `python -m angelorum validar -d data/arquivo.json`.
