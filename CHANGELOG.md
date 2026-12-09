# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [2.1.0] — 2026-12-09

Correções a partir de uma revisão técnica de segurança e qualidade (09/12/2026).

### Segurança e privacidade
- **Exemplo com nomes fictícios** na divisão vocal; mensagens originais do WhatsApp (`data/fonte/`) retiradas do Git
  e listadas no `.gitignore`.
- **Links só `https://`**: `Cantai.urlSegura` decide o que abre (site, WhatsApp, PDF); links recusados aparecem como
  texto. O Python também recusa links que não sejam `https://` nos JSON.
- **Partituras conferidas** antes de entrar no acervo: tipo real pelos bytes, imagem que abre (até 40 megapixels),
  PDF que abre (até 40 páginas); limites de 25 MB por arquivo, 60 MB por música e 150 MB / 300 páginas por PDF final.
- **Fontes da interface servidas pelo próprio site** (WOFF2 em `assets/fontes-web/`), sem Google Fonts.
- Documentação sobre **isolamento por origem** na hospedagem.

### Salvamento e integridade
- **Salvar avisa a falha**: `gravarOuFalhar` confere a escrita; se o navegador recusar, aparece um aviso fixo, o
  repertório continua aberto e há botão para baixar uma cópia. Indicador "salvo / alterações não salvas".
- **Um rascunho por missa** (`cantai-rascunhos`): abrir outra data não apaga o rascunho anterior; lista
  **Rascunhos em andamento** com Abrir e Descartar. O rascunho único da 2.0 é migrado sozinho.
- **Datas validadas** ao abrir links, salvar e ler registros antigos.
- **Acervo em transação única**: música e partituras gravadas juntas, confirmadas no `oncomplete`; arquivos só são
  gravados ao salvar (cancelar não deixa órfãos); remover música apaga as partituras na mesma transação.
- **Aviso fixo quando o acervo está só na memória** (sem IndexedDB) e mensagens de salvamento diferenciadas.
- **Cópia de segurança** (Biblioteca → Meu acervo) e **restauração**, com conferência de cada campo; cópia de um
  repertório no Montar repertório.

### Funcionalidade e acessibilidade
- **Duas missas no mesmo dia**: o cartão da data lista todas, por horário; "Montar outro para este dia".
- **PDF avisa partituras omitidas** antes do download, com canto, arquivo e motivo; resumo de páginas e partituras.
  Imagens reduzidas a 2400 px antes de entrar no PDF.
- **Menu do celular** com nome acessível; **Tab não fica preso** no editor de cifra.
- URLs temporárias de miniaturas liberadas ao fechar as janelas.
- "Usar como base" no repertório publicado abre um rascunho novo, sem apagar o atual.

### Projeto
- Repositório renomeado para **Cantai** no GitHub; README e guias com o endereço novo.
- Fluxo `.github/workflows/pages.yml` (testes + publicação de `dist/`).
- 10 testes de lógica em Node (`tests/js/`), rodados também pelo pytest; 5 testes Python novos (44 no total).

## [2.0.0] — 2026-12-09

O site do ministério virou o **Cantai**: uma ferramenta para qualquer grupo de música litúrgica.

### Adicionado
- **Identidade Cantai:** C iluminado (ouro, lápis-lazúli e vermelhão, com pauta gregoriana no miolo), letreiro
  "antai" em letra gótica sobre pauta de 4 linhas com punctum e custos, paleta de pergaminho e rubricas, fontes
  Pirata One, EB Garamond e JetBrains Mono.
- **Perfil do grupo** (nome, cidade e logo), usado no menu, na mensagem do WhatsApp e no PDF.
- **Acervo de cifras e partituras** no navegador (IndexedDB): editor com prévia da cifra (acordes em laranja), tom,
  partituras em imagem ou PDF (botão ou arrastar), **Nova música** e aba **Meu acervo** na biblioteca.
- **Cifra e partitura no Montar repertório**, em cada momento. Cantos digitados viram músicas do acervo.
- **PDF do repertório** gerado no navegador com pdf-lib: capa com nome do grupo, símbolo e informações da missa;
  sumário com páginas; cifras em caixa escura; partituras em imagem e PDF anexadas. Botão **Baixar PDF do
  repertório** no fim do Montar repertório.
- **Símbolos da capa** em traço fino dentro de um medalhão: Sagrado Coração, Maria (Ave Maria), Cruz florida,
  Cálice e hóstia, Coroa, Chi-Rho, Estrela de Belém, Lira, Clave e neumas, além do C iluminado e da logo do grupo.
  Gerados e centralizados por `ferramentas/simbolos_fonte.py`.
- **Salvar nos meus repertórios**: os repertórios salvos aparecem em Missas do mês e na próxima missa do início.
  Missas sem repertório ganham o botão **Montar este repertório**.
- Abertura animada nova (C flutuante em 3D e melodia sendo escrita na pauta), **transições entre páginas**,
  botões com brilho, janelas animadas e filtros deslizantes.
- Agenda de **janeiro de 2027**; momentos **Adoração ao Santíssimo** e **Antífona Mariana** na biblioteca.
- `docs/LICENCAS-DE-TERCEIROS.md`; 5 testes novos (39 no total).

### Alterado
- Textos e títulos genéricos para qualquer grupo; o repertório do Ministério Angelorum vira **exemplo**
  (campo `nota` na agenda).
- `angelorum.css` / `angelorum.js` → `cantai.css` / `cantai.js`; `site.py` copia `static/` inteiro e gera
  `assets/fontes.js`.
- Documentação reescrita para o Cantai.

### Removido
- Identidade visual da versão 1.x (azul do brasão, Cinzel) nas páginas gerais.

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
