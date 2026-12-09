# Licenças de terceiros

O Cantai inclui no repositório (e no site gerado em `dist/`) os seguintes materiais de terceiros:

| Material | Onde | Licença |
|---|---|---|
| **Pirata One** (Rodrigo Fuenzalida, Nicolas Massi) | `src/angelorum/templates/static/fontes/PirataOne-Regular.ttf`; contorno do letreiro em `_marca.html.j2` | SIL Open Font License 1.1 |
| **EB Garamond** (Georg Duffner, Octavio Pardo) | `fontes/EBGaramond-*.ttf` (instâncias de peso fixo, reduzidas ao alfabeto latino) | SIL Open Font License 1.1 — texto em `fontes/OFL.txt` |
| **JetBrains Mono** (JetBrains) | `fontes/JetBrainsMono-*.ttf` (instâncias de peso fixo, reduzidas) | SIL Open Font License 1.1 |
| **pdf-lib** 1.17.1 (Andrew Dillon) | `static/vendor/pdf-lib.min.js` | MIT — `static/vendor/LICENSE-pdf-lib.md` |
| **@pdf-lib/fontkit** 1.1.1 (Devon Govett e colaboradores) | `static/vendor/fontkit.umd.min.js` | MIT |

As mesmas fontes são usadas nas páginas, convertidas para WOFF2 em `static/fontes-web/` (com uma cópia do `OFL.txt`),
e embutidas no PDF gerado pelo navegador (`assets/fontes.js`). O site não carrega fontes de serviços externos. As versões modificadas (instanciadas e reduzidas) mantêm os nomes originais
das famílias, como a OFL permite para fontes embutidas em documentos.

Os cantos citados na biblioteca e no repertório de exemplo pertencem a seus autores. O site guarda apenas títulos,
autores e links públicos para ouvir. Cifras e partituras são adicionadas por cada grupo e ficam só no navegador
desse grupo.
