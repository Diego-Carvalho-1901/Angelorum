# Guia de uso

Duas partes: **para grupos de música** (usar o site) e **para quem mantém o site** (agenda, biblioteca, repertórios
publicados e símbolos).

---

## Parte 1 — Para grupos de música

### 1. Diga o nome do grupo

Na página inicial, preencha **"Como se chama o seu grupo?"** e, se quiser, a cidade. O nome aparece no alto do site,
na capa do PDF e no fim da mensagem do WhatsApp. No mesmo cartão dá para **enviar a logo do grupo**, que depois pode
ser usada como símbolo da capa.

### 2. Monte o seu acervo de cifras e partituras

Em **Biblioteca**:

- escolha um canto e toque em **Adicionar cifra ou partitura**;
- na aba **Cifra**, informe o tom e escreva ou cole a cifra com os **acordes na linha de cima** e a letra embaixo.
  A prévia ao lado mostra os acordes em laranja. Use `[Refrão]`, `[Intro] G D` ou `Intro: G D` para marcar as partes;
- na aba **Partitura**, envie imagens (foto ou print) ou PDF, pelo botão ou arrastando os arquivos. Limites: 25 MB
  por arquivo, 60 MB por música, 40 páginas por PDF. Se um arquivo não for aceito, o motivo aparece logo abaixo;
- toque em **Salvar no acervo**.

Para um canto que não está na biblioteca, use **Nova música**. Tudo o que você guardou aparece na aba **Meu acervo**.

> Dica: ao colar uma cifra de outro site, confira se os acordes continuam alinhados sobre as sílabas. O campo usa
> fonte de largura fixa justamente para isso.

### 3. Monte o repertório

Em **Montar repertório**:

1. Preencha a missa: celebração, data, tempo litúrgico, horário, chegada do grupo, local.
2. Em cada momento, escolha um canto. Os primeiros da lista são **sugestões para o tempo litúrgico** que você
   digitou. Também aparecem os cantos do **Meu acervo**, e há **Outro canto (digitar)…**.
3. Marque **A confirmar** nos cantos que ainda são "talvez".
4. Use **Adicionar cifra ou partitura** direto no momento, se ainda não tiver o material.
5. Reorganize com ↑ ↓ ✕ e **Adicionar momento**. Momentos repetidos, como duas comunhões, viram
   Comunhão I / II sozinhos.
6. **Salvar nos meus repertórios** faz a missa aparecer em **Missas do mês** e na próxima missa do início.
7. **Copiar mensagem para o WhatsApp** e cole no grupo.

Atalhos úteis: em **Missas do mês**, o botão **Montar este repertório** abre o editor já com a data; em qualquer
repertório, **Partir de um repertório… → Usar como base** copia todos os cantos.

**Várias missas ao mesmo tempo.** Cada missa tem o seu rascunho. Se você começar outra data, o repertório que estava
montando não se perde: ele aparece em **Rascunhos em andamento** (no cartão "A missa"), com **Abrir** e **Descartar**.
Para duas missas no mesmo dia, use **Montar outro para este dia** em Missas do mês: as duas aparecem no cartão da
data, cada uma com o seu horário.

**Se aparecer um aviso vermelho no alto da página** dizendo que as alterações não estão sendo guardadas, o navegador
recusou a gravação (sem espaço ou em modo privado). Não feche a página: toque em **Baixar cópia deste repertório**,
libere espaço e tente salvar de novo.

### 4. Baixe o PDF

No fim do Montar repertório:

1. ajuste o **texto no alto da capa** (padrão: "Repertório da Santa Missa");
2. escolha o **símbolo da capa** ou **Logo do meu grupo**;
3. toque em **Baixar PDF do repertório**.

O PDF sai com capa, sumário e uma seção para cada canto, com a cifra e as partituras guardadas. Se alguma partitura
não puder entrar, o site mostra a lista (canto, arquivo e motivo) **antes** de baixar; confira no acervo ou toque em
**Baixar o PDF assim mesmo**. Se o download não começar sozinho, use o link **toque aqui para baixar**.

### 5. Bom saber

- Tudo fica **neste navegador**. Em outro celular ou computador, o acervo começa vazio: use **Biblioteca → Meu acervo
  → Baixar cópia de segurança** e, no outro aparelho, **Restaurar uma cópia**.
- Limpar os dados do navegador apaga o acervo e os repertórios salvos. Faça cópias de segurança de vez em quando.
- Links de músicas só são aceitos se começarem com `https://`.
- Para compartilhar com o grupo, mande o PDF e a mensagem.

---

## Parte 2 — Para quem mantém o site

Supõe a instalação do README (`pip install -e ".[dev]"`).

### Missas do mês: `data/agenda.json`

Inclua uma entrada por missa:

```json
{ "data": "2027-02-07", "titulo": "Missa do 5º Domingo do Tempo Comum", "tempo_liturgico": "Quinto Domingo do Tempo Comum" }
```

Sem o campo `repertorio`, o site mostra "Repertório ainda não publicado", com o botão para o grupo montar o seu.

### Privacidade dos repertórios publicados

Tudo em `data/` e `dist/` é público. Antes de publicar um repertório, tire nomes de pessoas que não autorizaram (ou
use nomes fictícios) e não coloque telefones, endereços de casas ou mensagens do grupo. As mensagens originais do
WhatsApp ficam em `data/fonte/`, que o Git ignora.

### Publicar um repertório para todos

1. Monte o repertório no site e use **Para quem mantém o site → Copiar arquivo do repertório**.
2. Salve o conteúdo copiado em `data/missa-AAAA-MM-DD.json`.
3. Aponte a missa da agenda para ele: `"repertorio": "missa-AAAA-MM-DD.json"`. Se quiser, acrescente uma `"nota"`.
4. `python -m angelorum validar`, depois `python -m angelorum site`, commit e push.

A missa ganha a página `repertorio/AAAA-MM-DD.html`, e os cantos dela entram na biblioteca com os links reais.

### Biblioteca base: `data/biblioteca.json`

- Novo canto: `{ "titulo", "autor", "momentos": [...], "tempos": [...], "links": [{ "rotulo": "Ouvir", "url": "…" }] }`.
  Sem `links`, o site mostra "Buscar no YouTube".
- Novos momentos e tempos: nas listas `momentos` e `tempos`. O site valida os nomes.

### Símbolos da capa

```bash
pip install svgelements
# edite ferramentas/simbolos_fonte.py (desenhe a função e inclua em SIMBOLOS)
python ferramentas/simbolos_fonte.py
python -m angelorum site
```

O script centraliza e ajusta cada desenho automaticamente.

### Conferir antes de publicar

- [ ] `pytest` sem falhas.
- [ ] `dist/index.html` abre no navegador, e a próxima missa e o mês estão certos.
- [ ] No Montar repertório, gerar um PDF com um canto que tenha cifra e outro com partitura.
- [ ] Abrir o site no celular e conferir a barra de atalhos embaixo.
- [ ] Salvar duas missas na mesma data e alternar entre rascunhos de datas diferentes.
- [ ] Percorrer o editor de cifra só com o teclado (Tab e Shift+Tab).

### PDF Python do repertório publicado (versão 1.x)

```bash
playwright install chromium
python -m angelorum pdf -d data/missa-2026-12-13.json
```
