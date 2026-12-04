# Guia de uso — preparando o repertório de uma nova missa

Passo a passo para quem vai montar o material de uma próxima missa. Supõe que a instalação do README já foi feita.

## 1. Guarde o texto original

Copie as mensagens do WhatsApp para `data/fonte/` (por exemplo `data/fonte/2027-01-10-repertorio.txt`). Assim fica
registrado de onde cada informação veio.

## 2. Crie o arquivo de dados

Copie o arquivo da última missa e troque o conteúdo:

```bash
cp data/missa-2026-12-13.json data/missa-2027-01-10.json
```

Preencha seguindo as regras de conversão do README (seção 9) e a referência em `FORMATO-DOS-DADOS.md`. Dicas:

- mantenha a **ordem da missa** — é ela que define a numeração I, II, III…;
- música "Talvez" → `"a_confirmar": true`;
- duas versões de referência da mesma música → dois itens em `links`, cada um com seu rótulo; a primeira vira o QR code;
- divisão vocal só no refrão → `"trecho": "Refrão · divisão vocal"` e a explicação das estrofes em `observacao`;
- datas de ensaio ainda sem horário → `"horario": "A definir"` (ou simplesmente omita o campo).

No VS Code, o campo `"$schema"` no topo do arquivo ativa autocompletar e aviso de erro enquanto você digita.

## 3. Valide

```bash
python -m angelorum validar -d data/missa-2027-01-10.json
```

Se aparecer `✓ ... músicas (... a confirmar), ... ensaios`, está tudo certo. Se aparecer `erro:`, a mensagem diz o
campo e a posição.

## 4. Gere

```bash
python -m angelorum tudo -d data/missa-2027-01-10.json
```

Arquivos em `dist/`: `index.html` (site) e `Repertorio_2027-01-10.pdf`.

Para ajustar o layout do PDF no navegador antes de imprimir:

```bash
python -m angelorum pdf -d data/missa-2027-01-10.json --html-debug dist/debug.html
```

Abra `dist/debug.html` no Chrome, use o DevTools (modo de impressão) para testar mudanças no CSS e depois leve as
mudanças para `src/angelorum/templates/pdf.css`.

## 5. Confira

- [ ] Abrir o PDF e conferir se nenhuma música ficou cortada entre páginas.
- [ ] Apontar a câmera do celular para dois ou três QR codes.
- [ ] Abrir o site no celular, escolher seu nome e ver se a sua voz fica destacada.
- [ ] Marcar "Esconder músicas a confirmar" e conferir o contador.

## 6. Publique

```bash
git add data/ dist/index.html
git commit -m "Repertório da missa de 10/01/2027"
git push
```

Com o GitHub Pages ligado (README, seção 14), o site atualiza sozinho em alguns minutos. O PDF você manda direto no
grupo — ele não vai para o repositório.

## 7. Mudanças rápidas de última hora

Uma música mudou na véspera? Edite só aquele item no JSON e rode `python -m angelorum tudo` de novo. PDF e site
saem atualizados juntos, sem risco de um ficar diferente do outro.
