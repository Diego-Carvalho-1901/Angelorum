# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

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
