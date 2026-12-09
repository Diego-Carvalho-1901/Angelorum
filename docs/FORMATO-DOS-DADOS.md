# Formato dos dados

Há dois lugares onde o Cantai guarda dados:

- **no repositório** (`data/*.json`): o que todos os visitantes veem — agenda, biblioteca base e repertórios
  publicados. É o que este documento descreve nas seções abaixo;
- **no navegador de quem usa**: perfil do grupo, acervo de cifras e partituras, repertórios salvos. Esses dados
  estão descritos na [última seção](#dados-guardados-no-navegador).

O projeto usa três tipos de arquivo JSON em `data/`:

1. **Repertório** (`missa-AAAA-MM-DD.json`) — uma missa e suas músicas. Descrito logo abaixo.
2. **Agenda** (`agenda.json`) — as missas de cada mês. [Ir para a seção](#agenda-dataagendajson)
3. **Biblioteca** (`biblioteca.json`) — músicas por momento e tempo litúrgico. [Ir para a seção](#biblioteca-databibliotecajson)

## Repertório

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
| `cantores` | texto | **sim** | `"Ana, Beatriz e Clara"` |

Os nomes em `cantores` são separados por **vírgula** e/ou pela palavra **" e "**. É assim que o site monta o seletor
"Quem é você?". Escreva cada pessoa sempre do mesmo jeito em todas as músicas (por exemplo, não alterne "Dany" e
"Débora"), senão ela aparece duas vezes no seletor.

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

> O botão **Copiar arquivo para publicar no site**, na página Montar repertório, gera um arquivo neste formato.
> Música sem autor sai como `"Autor não informado"` e música sem link ganha um link de busca no YouTube, para o
> arquivo passar na validação.

## Agenda (`data/agenda.json`)

JSON Schema: [`schema/agenda.schema.json`](schema/agenda.schema.json).

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `grupo` | texto | não | Padrão `"Cantai"` |
| `missas` | lista | **sim** | Uma entrada por missa; a ordem no arquivo não importa (o site ordena por data) |

### `missas[]`

| Campo | Tipo | Obrigatório | Exemplo | Observação |
|---|---|---|---|---|
| `data` | texto | **sim** | `"2026-12-20"` | AAAA-MM-DD. Uma missa por data. |
| `titulo` | texto | **sim** | `"Missa do 4º Domingo do Advento"` | |
| `tempo_liturgico` | texto | não | `"Quarto Domingo do Advento"` | |
| `horario` | texto | não | `"8:30"` | Se faltar e houver repertório, vem do repertório |
| `local` / `cidade` | texto | não | `"Paróquia São José Operário"` | Idem |
| `repertorio` | texto | não | `"missa-2026-12-13.json"` | Arquivo em `data/`. **Sem este campo, o site mostra "Repertório ainda não publicado"** (a menos que o grupo tenha salvo um repertório dele para essa data). |
| `nota` | texto | não | `"Exemplo do Ministério Angelorum"` | Aparece ao lado do botão do repertório publicado. |

Regras: a `data` da agenda precisa ser a mesma do `missa.data` do repertório apontado.

Erros possíveis:

| Situação | Mensagem |
|---|---|
| Data da agenda diferente da do repertório | `agenda.missas[2]: a data 2026-12-14 não bate com a do repertório missa-2026-12-13.json (2026-12-13)` |
| Duas missas na mesma data | `A agenda tem duas missas na mesma data; …` |
| Repertório apontado não existe | `[Errno 2] No such file or directory: …` |

## Biblioteca (`data/biblioteca.json`)

JSON Schema: [`schema/biblioteca.schema.json`](schema/biblioteca.schema.json).

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `momentos` | lista de textos | **sim** | Momentos da missa, na ordem da celebração. Definem os filtros da biblioteca e as opções do Montar repertório. Hoje são 16: Entrada, Ato Penitencial, Música para a Vela, Glória, Salmo, Aclamação ao Evangelho, Ofertório, Santo, Doxologia, Pai Nosso, Cordeiro de Deus, Comunhão, Adoração ao Santíssimo, Pós-Comunhão, Antífona Mariana e Canto Final. |
| `tempos` | lista | não | `{ "nome", "cor", "descricao" }`. `cor` é a cor litúrgica: `roxo`, `branco`, `vermelho`, `verde`, `azul`. |
| `marcacoes_do_repertorio` | objeto | não | Título de uma música dos repertórios → tempos em que ela também deve aparecer. Ex.: `"Preparai o Caminho": ["Advento"]`. |
| `ignorar_do_repertorio` | lista | não | Títulos dos repertórios que não entram na biblioteca. Ex.: `"Salmo Responsorial"`. |
| `musicas` | lista | **sim** | Ver abaixo. |

### `musicas[]`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `titulo` | texto | **sim** | |
| `autor` | texto | **sim** | |
| `momentos` | lista | **sim** | Cada um precisa estar em `momentos` |
| `tempos` | lista | não | Cada um precisa estar em `tempos` |
| `links` | lista | não | `{ "rotulo", "url" }`, como no repertório. **Sem links, o site mostra "Buscar no YouTube".** |
| `nota` | texto | não | Observação litúrgica ou prática |

**As músicas dos repertórios publicados entram sozinhas** na biblioteca, com os links reais e a marca "Cantada pelo
grupo em DD/MM". Não é preciso cadastrá-las de novo; se uma música cadastrada tiver o mesmo título (sem contar
acentos e maiúsculas), as duas viram uma só.

Erros possíveis:

| Situação | Mensagem |
|---|---|
| Momento que não está na lista | `biblioteca.musicas[0]: momento desconhecido 'Abertura' (use um de biblioteca.momentos)` |
| Tempo que não está na lista | `…: tempo desconhecido 'Natall' (use um de biblioteca.tempos)` |


## Dados guardados no navegador

Tudo o que o grupo cria no site fica no navegador de quem usa e não vai para o repositório.

### `localStorage` (prefixo `cantai-`)

| Chave | Formato |
|---|---|
| `cantai-perfil` | `{ "grupo": "Ministério Angelorum", "cidade": "Formosa - GO" }` |
| `cantai-rascunhos` | rascunhos, um por missa: `{ "<id>": repertório }` (formato abaixo, com `editado`) |
| `cantai-rascunho-atual` | id do rascunho aberto |
| `cantai-repertorios` | lista de repertórios salvos, no mesmo formato, com `id` e `salvo` (data ISO) |
| `cantai-bib` | `{ "modo": "momentos" \| "tempos" \| "acervo", "filtro": "Todos" }` |
| `cantai-who`, `cantai-conf` | escolhas da página de repertório publicado |

Repertório (rascunho ou salvo):

```json
{
  "id": "lq7x1a2b3c",
  "missa": { "grupo": "…", "titulo": "…", "data": "2026-11-22", "tempo": "…", "horario": "8:30",
             "chegada": "7:30", "local": "…", "cidade": "…" },
  "itens": [
    { "momento": "Entrada", "titulo": "…", "autor": "…", "links": [["Ouvir", "https://…"]],
      "busca": false, "talvez": false, "mat": "b:titulo normalizado" }
  ],
  "pdf": { "simbolo": "coracao", "cabecalho": "Repertório da Santa Missa" }
}
```

Datas sempre em `AAAA-MM-DD` válidas no calendário (outras são descartadas na leitura). Links: só `https://`.

`pdf.simbolo` é o id de um símbolo de `simbolos.js` (`cantai`, `coracao`, `maria`, `cruz`, `calice`, `coroa`,
`chirho`, `estrela`, `lira`, `gregoriano`) ou `grupo`, para usar a logo enviada pelo grupo.

### IndexedDB (banco `cantai`, versão 1)

| Tabela | Chave | Formato |
|---|---|---|
| `musicas` | `id` | `{ "id": "b:salve regina" \| "u:<id>", "titulo", "autor", "momentos": [], "tempos": [], "links": [[rotulo, url]], "cifra": "texto", "tom": "A", "anexos": [{ "id": "f:<id>", "nome", "tipo", "tam" }], "propria": true/false, "atualizada": "ISO" }` |
| `arquivos` | `id` | `{ "id": "f:<id>" \| "logo-grupo", "blob": Blob }` |

`b:` marca a cifra ou partitura de um canto da biblioteca; `u:` marca uma música criada pelo grupo.

### Cópia de segurança (`cantai-copia-AAAA-MM-DD.json`)

```json
{ "formato": "cantai-copia", "versao": 1, "criada": "ISO",
  "perfil": { "grupo", "cidade" }, "repertorios": [ ... ], "rascunhos": [ ... ],
  "musicas": [ registros da tabela musicas ],
  "arquivos": [ { "id": "f:<id>" | "logo-grupo", "tipo": "image/png", "dados": "<base64>" } ] }
```

A cópia de um repertório (Montar repertório → Cópia deste repertório) usa o mesmo formato, só com `rascunhos`. Ao
restaurar, cada campo é conferido: ids, tipos (`image/png|jpeg|gif|webp` ou `application/pdf`, conferidos pelos
bytes), tamanho, links `https://`, datas e estrutura dos repertórios.

### Cifra

Texto simples, com acordes na linha de cima e letra na de baixo:

```
[Intro] A  D  E

A       D  E   D           Bm   E
Salve, Regina, Mater misericordiae
```

- Linha de acordes: só acordes (`A`, `F#m`, `D/F#`, `G4`, `C7M`, `A#dim`, `Bb`, `N.C.`, `2x`…).
- Linha de seção: `[Refrão]`, `[Intro] G D`, `Intro: G D`, `Tom: G`, `Ponte:`…
- Qualquer outra linha é letra.
