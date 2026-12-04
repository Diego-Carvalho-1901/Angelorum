# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [1.1.0] — 2026-12-04

O site deixa de ser uma página só e vira um pequeno portal do ministério.

### Adicionado
- **Página inicial** (`index.html`) com abertura animada (raios, notas musicais, faíscas, brasão com efeito 3D),
  próxima missa com contagem regressiva, três atalhos e as missas do mês.
- **Missas do mês** (`missas.html`): calendário e cartões; missas sem repertório mostram
  "Repertório ainda não publicado".
- **Biblioteca de músicas** (`biblioteca.html`) por momento da missa e por tempos e datas especiais, com busca, cores
  litúrgicas e botão "Adicionar ao meu repertório".
- **Montar repertório** (`montar.html`): editor com sugestões por tempo litúrgico, prévia, mensagem pronta para o
  WhatsApp e arquivo JSON pronto para publicar.
- `data/agenda.json` e `data/biblioteca.json`, com JSON Schema, e o módulo `catalogo.py` que os lê e valida.
- Barra de atalhos fixa embaixo no celular.
- 19 testes novos (34 no total).

### Alterado
- O repertório agora fica em `dist/repertorio/AAAA-MM-DD.html`, com menu, link para as missas do mês e
  "Usar como base para outro repertório".
- CSS, JavaScript e logo passaram a ser arquivos compartilhados em `dist/assets/`.
- `python -m angelorum site` gera o site inteiro; novas opções `--agenda` e `--biblioteca`; `validar` confere também
  agenda e biblioteca.

### Removido
- `templates/site.html.j2` (substituído por `templates/site/`).

### Pendências conhecidas
- Agenda de dezembro/2026: além de 13/12, as missas de 6, 8, 20, 24, 25 e 27/12 vieram do calendário litúrgico e
  estão sem horário e local; falta o grupo confirmar quais vai servir.
- Biblioteca: 25 das 38 músicas ainda não têm gravação escolhida e mostram "Buscar no YouTube".

## [1.0.0] — 2026-12-04

Primeira versão, feita para a **Primeira Missa do Padre Gabriel** (13/12/2026).

### Adicionado
- Arquivo de dados `data/missa-2026-12-13.json` com 14 músicas, 3 ensaios e as informações da missa, extraído das
  mensagens do WhatsApp guardadas em `data/fonte/`.
- Módulo `dados.py`: dataclasses, leitura e validação com mensagens de erro claras.
- Módulo `pdf.py`: PDF A4 com logo, quadros de missa e ensaios, numeração romana, divisão vocal, QR code vetorial
  por música, rodapé numerado e papel pergaminho com moldura dourada.
- Módulo `site.py` + `site.html.j2`: site de uma página, autocontido, responsivo e com modo escuro; contagem
  regressiva, seletor "Quem é você?" que destaca a voz de cada cantor e filtro de músicas a confirmar.
- Linha de comando `python -m angelorum {pdf|site|tudo|validar}`.
- JSON Schema do arquivo de dados.
- 15 testes com pytest.
- Documentação: README, arquitetura, formato dos dados, guia de uso, identidade visual e registro da extração.
