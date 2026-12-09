# Extração: do texto do WhatsApp para o JSON

Registro de como cada informação das mensagens originais foi parar em `data/missa-2026-12-13.json`. Serve para
conferência e como referência para as próximas missas.

> **Privacidade (versão 2.1).** As mensagens originais do WhatsApp **não ficam mais no repositório**: quem mantém o
> site guarda essas mensagens em `data/fonte/`, pasta ignorada pelo Git (`.gitignore`). No repertório de exemplo, os
> nomes dos cantores foram **trocados por nomes fictícios**, porque não há autorização registrada das pessoas para
> publicá-los. Os demais dados (celebração, paróquia, horários) são de uma missa pública.

## 1. Cabeçalho e informações da missa

| Texto original | Campo | Valor no JSON |
|---|---|---|
| `*13/12 - PRIMEIRA MISSA DO PADRE GABRIEL*` | `missa.titulo` / `missa.data` / `missa.data_curta` | `Primeira Missa do Padre Gabriel` / `2026-12-13` / `13/12` |
| `_Terceiro Domingo do Advento_` | `missa.tempo_liturgico` | `Terceiro Domingo do Advento` |
| — (acrescentado) | `missa.destaque` | `Gaudete` — nome tradicional do 3º Domingo do Advento |
| — (calculado) | `missa.dia_semana` | `domingo` |
| `Local - Paróquia São José Operário - Planaltina GO` | `missa.local` / `missa.cidade` | `Paróquia São José Operário` / `Planaltina - GO` |
| `Horário da missa - 8:30` | `missa.horario` | `8:30` |
| `Horário que devemos chegar ao local - 7:30` | `missa.chegada_grupo` | `7:30` |

O título foi passado de CAIXA ALTA para a forma normal, e o ano (2026) foi deduzido da data da mensagem.

## 2. Ensaios

| Texto original | `data` | `nome` | `local` | `horario` |
|---|---|---|---|---|
| `*05/12 - PARÓQUIA SÃO SEBASTIÃO*` / `horário: A definir` | `05/12` | `Ensaio` | `Paróquia São Sebastião` | `A definir` |
| `*DURANTE A SEMANA - PARÓQUIA SÃO SEBASTIÃO*` | `Durante a semana` | `Ensaio` | `Paróquia São Sebastião` | `A definir` |
| `*12/12 - PARÓQUIA SÃO SEBASTIÃO - ENSAIO FINAL*` | `12/12` | `Ensaio final` | `Paróquia São Sebastião` | `A definir` |

## 3. Repertório, música por música

| # | Momento | Título | Autor | A confirmar | Links | Ajustes feitos |
|---|---|---|---|---|---|---|
| I | Entrada | Eis que de Longe vem o Senhor | Edições CNBB | não | 2 | O segundo link tinha a legenda "Mais fácil, pra aprender a melodia" acima dele → rótulo "Versão mais fácil, para aprender a melodia"; o primeiro ganhou o rótulo "Gravação de referência". |
| II | Ato Penitencial | Kyrie Eleison | Henryk Jan Botor | não | 1 | — |
| III | Música para a Vela | Acendamos a Lamparina | Coro Paulus | **sim** | 1 | "Música para Vela" → "Música para a Vela"; "(Talvez)" → `a_confirmar`. |
| IV | Salmo | Salmo Responsorial | Salmista a definir | não | 1 | O texto só dizia "Salmista a definir"; o título genérico "Salmo Responsorial" foi usado e a informação do salmista foi para o campo de autor. |
| V | Aclamação ao Evangelho | Aleluia — Cantico dell'Agnello | Mons. Marco Frisina | não | 1 | "Aleluia" (momento) virou "Aclamação ao Evangelho" e foi para o título; "Cântico dell'agnello" → grafia italiana "Cantico dell'Agnello"; "Frisina" → nome completo. Divisão vocal completa. |
| VI | Ofertório | Que Poderei Retribuir ao Senhor | Pe. José Weber | não | 1 | "Pe José Weber" → "Pe. José Weber". |
| VII | Santo | Santo, Santo, Santo é o Senhor | Marcela Buback · adaptação litúrgica | não | 1 | "Adaptação litúrgica" movida do título para junto da autora. |
| VIII | Doxologia | Amém | Melodia mais conhecida | **sim** | 1 | Link do Instagram → rótulo "Ver no Instagram". Divisão vocal completa. |
| IX | Pai Nosso | Pater Noster | Canto gregoriano | **sim** | 1 | "(Gregoriano)" → "Canto gregoriano". |
| X | Cordeiro de Deus | Cordeiro de Deus | Fr. Joel Postma | não | 1 | "Cordeiro" → "Cordeiro de Deus"; "Fr Joel" → "Fr. Joel". |
| XI | Comunhão I | Ó Hóstia Santa | Mons. Marco Frisina | não | 1 | "Comunhão 1" → "Comunhão I"; "Mons Marco" → "Mons. Marco". |
| XII | Comunhão II | Tarde te Amei | Ir. Kelly Patrícia | não | 1 | "Comunhão 2" → "Comunhão II"; "Ir Kelly" → "Ir. Kelly". |
| XIII | Pós-Comunhão | Anima Christi | Mons. Marco Frisina | **sim** | 1 | "Anima Christi - Frisina" separado em título e autor. Divisão vocal só no refrão (`trecho: "Refrão · divisão vocal"`); estrofes em uníssono → `observacao`. |
| XIV | Canto Final | Preparai o Caminho | Mons. Jonas Abib | não | 1 | "Final" → "Canto Final"; "Mons Jonas" → "Mons. Jonas". |

Resumo: **14 músicas**, **4 a confirmar** (III, VIII, IX, XIII), **3 com divisão vocal** (V, VIII, XIII), **15 links**
(14 YouTube + 1 Instagram).

## 4. Divisão vocal (igual nas três músicas)

| Voz | Cantores |
|---|---|
| Soprano | Ana, Beatriz e Clara |
| Contralto | Débora |
| Tenor | Marcos |
| Baixo | Davi |

## 5. O que foi mantido exatamente como veio

- Todas as URLs, inclusive os parâmetros de rastreamento (`?si=…`, `?is=…`, `?vrfl=…`), para não arriscar quebrar
  algum link.
- A ordem das músicas.
- A divisão de vozes de cada canto. Os **nomes** dos cantores foram trocados por nomes fictícios na versão 2.1.

## 6. O que não foi feito

- Os links não foram abertos para conferir título ou duração dos vídeos — os nomes vêm só do texto.
- Nada foi inventado: onde o texto dizia "a definir", o dado continua "a definir".
