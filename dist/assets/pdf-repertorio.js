/* Cantai — monta o PDF do repertório no próprio navegador (pdf-lib + fontkit).
   Estrutura (inspirada no modelo de repertório do grupo):
     1. Capa: nome do grupo no alto, símbolo escolhido no centro, informações da missa embaixo
     2. Sumário: "Momento: Título (Autor)" com o número da página
     3. Uma seção por música: título em dourado + cifra (caixa escura, acordes em laranja) e/ou partituras
   Nada é enviado para a internet: as cifras e partituras vêm do acervo deste navegador. */
(function () {
  const A = window.Cantai;
  const W = 595.28, H = 841.89, M = 54;               // A4 em pontos, margem
  const cor = (h) => { const n = parseInt(h.slice(1), 16); return PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

  async function prepararBibliotecas() {
    const r = A.raiz() + 'assets/';
    await A.carregarScript(r + 'vendor/pdf-lib.min.js');
    await A.carregarScript(r + 'vendor/fontkit.umd.min.js');
    await A.carregarScript(r + 'fontes.js');
  }
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  /* Multiplica as coordenadas de um caminho SVG por k. (O drawSvgPath do pdf-lib não escala o raio dos arcos "A",
     então o símbolo é escalado aqui e desenhado com scale 1.) Comandos absolutos M L H V C S Q T A Z. */
  const escalar = (d, k) => d.replace(/([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)/g, (t, c, args) => {
    const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    if (c.toUpperCase() === 'A') return c + ' ' + n.map((v, i) => [2, 3, 4].includes(i % 7) ? v : +(v * k).toFixed(3)).join(' ') + ' ';
    return c + ' ' + n.map(v => +(v * k).toFixed(3)).join(' ') + ' ';
  });

  /* Converte uma imagem para o PDF sem estourar a memória do celular: decodifica uma vez, reduz para no máximo
     LADO px no lado maior e embute como JPEG (ou PNG, para a logo com transparência). PNG/JPEG pequenos entram direto. */
  const LADO = 2400;
  async function decodificar(blob) {
    if (window.createImageBitmap) { try { return await createImageBitmap(blob); } catch (e) { /* tenta pelo <img> */ } }
    const url = URL.createObjectURL(blob);
    try { return await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('a imagem não abriu')); i.src = url; }); }
    finally { URL.revokeObjectURL(url); }
  }
  async function embutirImagem(doc, blob, { transparente = false } = {}) {
    const tipo = await A.tipoReal(blob);
    if (!/^image\//.test(tipo)) throw new Error('o arquivo não é uma imagem');
    const img = await decodificar(blob);
    const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
    try {
      if (!w0 || !h0) throw new Error('a imagem está vazia');
      if (w0 * h0 / 1e6 > A.LIMITES.megapixels * 1.5) throw new Error(`a imagem é grande demais (${Math.round(w0 * h0 / 1e6)} megapixels)`);
      const cabe = Math.max(w0, h0) <= LADO;
      if (cabe && (tipo === 'image/png' || tipo === 'image/jpeg')) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        try { return tipo === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes); } catch (e) { /* converte abaixo */ }
      }
      const k = Math.min(1, LADO / Math.max(w0, h0)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
      const g = c.getContext('2d');
      if (!transparente) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height);
      const saida = transparente ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .9);
      c.width = c.height = 0;                                   // libera a memória do canvas
      const bytes = b64(saida.split(',')[1]);
      return transparente ? doc.embedPng(bytes) : doc.embedJpg(bytes);
    } finally { if (img.close) img.close(); }
  }
  async function imagemDoGrupo(doc) {
    const blob = await A.acervo.arquivo('logo-grupo'); if (!blob) return null;
    return embutirImagem(doc, blob, { transparente: true });
  }

  /* Confere o tamanho total antes de começar (evita travar o celular no meio). Devolve a lista de anexos de cada canto. */
  A.conferirPdfRepertorio = async R => {
    let bytes = 0, paginas = 0;
    const porMusica = [];
    for (const s of R.itens.filter(x => x.titulo)) {
      const rec = await A.acervo.obter(A.chaveMaterial(s)).catch(() => null);
      for (const a of (rec && rec.anexos) || []) { bytes += a.tam || 0; paginas += a.paginas || 1; }
      porMusica.push({ s, rec });
    }
    const problemas = [];
    if (bytes > A.LIMITES.pdfTotalBytes) problemas.push(`as partituras somam ${A.MB(bytes)} (o limite para um PDF é ${A.MB(A.LIMITES.pdfTotalBytes)})`);
    if (paginas > A.LIMITES.pdfTotalPaginas) problemas.push(`as partituras somam ${paginas} páginas (o limite é ${A.LIMITES.pdfTotalPaginas})`);
    return { bytes, paginas, problemas, porMusica };
  };

  A.gerarPdfRepertorio = async (R, progresso = () => {}) => {
    progresso('Preparando as fontes…');
    await prepararBibliotecas();
    const { PDFDocument, LineCapStyle } = PDFLib;
    const F = window.CantaiFontes;
    const doc = await PDFDocument.create();
    doc.registerFontkit(window.fontkit);
    const fT = await doc.embedFont(b64(F.pirata), { subset: true });
    const fR = await doc.embedFont(b64(F.garamond), { subset: false });
    const fI = await doc.embedFont(b64(F.garamondItalico), { subset: false });
    const fS = await doc.embedFont(b64(F.garamondSemi), { subset: false });
    const fM = await doc.embedFont(b64(F.mono), { subset: true });
    const fMB = await doc.embedFont(b64(F.monoNegrito), { subset: true });
    const OURO = cor('#a9802c'), TINTA = cor('#24313a'), SUAVE = cor('#6d6252'), RUBRICA = cor('#b8321f'), BRANCO = cor('#ffffff');
    const CX_FUNDO = cor('#1e1e1e'), CX_ACORDE = cor('#f39a3d'), CX_SECAO = cor('#e9c766'), CX_LETRA = cor('#ededed');

    // texto seguro: troca caracteres que a fonte não tem
    const limpar = (f, t) => { const cs = new Set(f.getCharacterSet()); return [...String(t || '')].map(c => cs.has(c.codePointAt(0)) || c === '\n' ? c : (c === '\t' ? '  ' : '?')).join(''); };
    const larg = (f, t, s) => f.widthOfTextAtSize(limpar(f, t), s);
    const quebrar = (f, t, s, max) => {
      const out = [];
      for (const par of limpar(f, t).split('\n')) {
        let linha = '';
        for (const w of par.split(/\s+/)) {
          const tent = linha ? linha + ' ' + w : w;
          if (f.widthOfTextAtSize(tent, s) <= max || !linha) linha = tent; else { out.push(linha); linha = w; }
        }
        out.push(linha);
      }
      return out;
    };
    const centro = (pg, f, t, s, y, c) => { const tx = limpar(f, t); pg.drawText(tx, { x: (W - f.widthOfTextAtSize(tx, s)) / 2, y, size: s, font: f, color: c }); };
    // ajusta o tamanho para caber em até `linhas` linhas na largura
    const caber = (f, t, s, max, linhas = 2, min = 14) => { while (s > min && quebrar(f, t, s, max).length > linhas) s -= 1; return s; };

    const m = R.missa, grupo = (m.grupo || A.perfil().grupo || '').trim();
    const itens = R.itens.filter(s => s.titulo);
    const totM = {}, vistos = {};
    itens.forEach(s => totM[s.momento] = (totM[s.momento] || 0) + 1);
    const rot = s => { if (totM[s.momento] < 2) return s.momento; vistos[s.momento] = (vistos[s.momento] || 0) + 1; return s.momento + ' ' + A.ROMANOS[vistos[s.momento] - 1]; };
    itens.forEach(s => s._rot = rot(s));

    // ---------- símbolo
    const simb = (window.CantaiSimbolos || []).find(s => s.id === (R.pdf && R.pdf.simbolo)) || (window.CantaiSimbolos || [])[0];
    let imgSimbolo = null;
    const omitidos = [];   // { musica, arquivo, motivo } — mostrados antes do download
    let incluidos = 0;
    if (R.pdf && R.pdf.simbolo === 'grupo') imgSimbolo = await imagemDoGrupo(doc).catch(e => { omitidos.push({ musica: 'Capa', arquivo: 'logo do grupo', motivo: e.message || 'não abriu' }); return null; });
    if (!imgSimbolo && (!simb || simb.imagem || (R.pdf && R.pdf.simbolo === 'grupo'))) imgSimbolo = await doc.embedPng(b64(F.capa));
    const desenharSimbolo = (pg, cx, cy, tam) => {
      if (imgSimbolo) { const k = Math.min(tam / imgSimbolo.width, tam / imgSimbolo.height); const w = imgSimbolo.width * k, h = imgSimbolo.height * k; pg.drawImage(imgSimbolo, { x: cx - w / 2, y: cy - h / 2, width: w, height: h }); return; }
      // medalhão: moldura dupla + símbolo reduzido no centro (mesmo desenho da prévia do site)
      const k = tam / 108, ki = k * (window.CantaiEscalaInterna || .68), o = 50 * (k - ki);
      const camada = (c, kk, dx) => {
        const pos = { x: cx - 50 * k + dx, y: cy + 50 * k - dx }, d = escalar(c.d, kk);
        if (c.t === 's' || c.t === 'sv') pg.drawSvgPath(d, { ...pos, borderColor: c.t === 'sv' ? BRANCO : OURO, borderWidth: c.w * kk, borderLineCap: LineCapStyle.Round });
        else pg.drawSvgPath(d, { ...pos, color: c.t === 'v' ? BRANCO : OURO });
      };
      for (const c of window.CantaiMoldura || []) camada(c, k, 0);
      for (const c of simb.camadas) camada(c, ki, o);
    };

    // ---------- capa
    progresso('Montando a capa…');
    const capa = doc.addPage([W, H]);
    capa.drawRectangle({ x: 22, y: 22, width: W - 44, height: H - 44, borderColor: OURO, borderWidth: 1.2 });
    capa.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: OURO, borderWidth: .5 });
    const cab = (R.pdf && R.pdf.cabecalho) || 'Repertório da Santa Missa';
    centro(capa, fT, cab, 20, H - 118, SUAVE);
    let y = H - 170;
    if (grupo) {
      const s = caber(fT, grupo, 44, W - 2 * M, 2, 24);
      for (const l of quebrar(fT, grupo, s, W - 2 * M)) { centro(capa, fT, l, s, y, OURO); y -= s * 1.08; }
    }
    // pauta vermelha de 4 linhas como ornamento
    for (let i = 0; i < 4; i++) capa.drawLine({ start: { x: W / 2 - 70, y: y - 4 - i * 4 }, end: { x: W / 2 + 70, y: y - 4 - i * 4 }, thickness: .6, color: RUBRICA });
    desenharSimbolo(capa, W / 2, H / 2 + 10, 250);
    y = H / 2 - 160;
    const linhas = [];
    if (m.data) { const d = A.data(m.data); linhas.push([`Dia ${A.ddmm(m.data)}`, 34, TINTA, fT]); linhas.push([`${A.DIAS[d.getDay()]}, ${d.getDate()} de ${A.MESES[d.getMonth()]} de ${d.getFullYear()}`, 15, SUAVE, fI]); }
    if (m.titulo) linhas.push([m.titulo, 28, TINTA, fT]);
    if (m.tempo && m.tempo !== m.titulo) linhas.push([m.tempo, 22, TINTA, fT]);
    const hor = [m.chegada ? `Chegada do grupo: ${m.chegada}` : '', m.horario ? `Missa: ${m.horario}` : ''].filter(Boolean).join('   ·   ');
    if (hor) linhas.push([hor, 17, OURO, fS]);
    const onde = [m.local, m.cidade].filter(Boolean).join(' · ');
    if (onde) linhas.push([onde, 14, SUAVE, fI]);
    y += 24;
    for (const [t, s0, c, f] of linhas) {
      const s = caber(f, t, s0, W - 2 * M, 2, 12);
      for (const l of quebrar(f, t, s, W - 2 * M)) { y -= s * 1.05; centro(capa, f, l, s, y, c); }
      y -= s * .42;
    }

    // ---------- páginas das músicas
    const rodape = (pg, n) => {
      const t = limpar(fI, [grupo, A.ddmm(m.data)].filter(Boolean).join(' · '));
      pg.drawText(t, { x: M, y: 26, size: 9.5, font: fI, color: SUAVE });
      const nt = String(n); pg.drawText(nt, { x: W - M - fR.widthOfTextAtSize(nt, 10), y: 26, size: 10, font: fR, color: SUAVE });
    };
    const inicio = [];
    let pg = null, cur = 0;
    const novaPagina = (titulo, cont) => {
      pg = doc.addPage([W, H]);
      let yy = H - 78;
      const s = caber(fT, titulo, cont ? 22 : 30, W - 2 * M, 2, 18);
      for (const l of quebrar(fT, titulo + (cont ? ' (continuação)' : ''), s, W - 2 * M)) { centro(pg, fT, l, s, yy, OURO); yy -= s * 1.1; }
      cur = yy - 14;
      return pg;
    };
    let n = 0;
    for (const s of itens) {
      n++; progresso(`Música ${n} de ${itens.length}: ${s.titulo}`);
      const rec = await A.acervo.obter(A.chaveMaterial(s));
      const titulo = s.titulo + (s.autor ? ' - ' + s.autor : '');
      novaPagina(titulo);
      inicio.push({ s, pagina: doc.getPageCount() });   // ainda sem contar o sumário
      const momentoTxt = limpar(fI, s._rot + (rec && rec.tom ? `  ·  Tom: ${rec.tom}` : ''));
      pg.drawText(momentoTxt, { x: (W - fI.widthOfTextAtSize(momentoTxt, 13)) / 2, y: cur, size: 13, font: fI, color: RUBRICA });
      cur -= 24;
      let algo = false;

      // cifra
      if (rec && rec.cifra && rec.cifra.trim()) {
        algo = true;
        const ls = rec.cifra.replace(/\r/g, '').replace(/\t/g, '  ').split('\n');
        const pad = 14, maxW = W - 2 * M - 2 * pad;
        const maior = ls.reduce((a, l) => Math.max(a, fM.widthOfTextAtSize(limpar(fM, l), 1)), 1);
        const tam = Math.max(7, Math.min(11, maxW / maior));
        const lh = tam * 1.5;
        // quebra só as linhas de letra que ainda não couberem
        const linhasC = [];
        for (const l of ls) {
          const tp = A.tipoLinha(l);
          if (tp === 'letra' && fM.widthOfTextAtSize(limpar(fM, l), tam) > maxW) quebrar(fM, l, tam, maxW).forEach(x => linhasC.push([x, tp]));
          else linhasC.push([limpar(fM, l), tp]);
        }
        let i = 0;
        while (i < linhasC.length) {
          const cabem = Math.max(1, Math.floor((cur - 50 - 2 * pad) / lh));
          if (cabem < 3 && i < linhasC.length) { novaPagina(titulo, true); continue; }
          const bloco = linhasC.slice(i, i + cabem);
          const h = bloco.length * lh + 2 * pad;
          pg.drawRectangle({ x: M, y: cur - h, width: W - 2 * M, height: h, color: CX_FUNDO });
          let yy = cur - pad - tam;
          for (const [txt, tp] of bloco) {
            if (tp === 'acordes') pg.drawText(txt, { x: M + pad, y: yy, size: tam, font: fMB, color: CX_ACORDE });
            else if (tp === 'secao') {
              const mt = txt.match(/^(\s*)(\[[^\]]+\]|[^:]+:)(.*)$/);
              if (mt) { const a = mt[1] + mt[2]; pg.drawText(a, { x: M + pad, y: yy, size: tam, font: fMB, color: CX_SECAO }); pg.drawText(mt[3], { x: M + pad + fMB.widthOfTextAtSize(a, tam), y: yy, size: tam, font: fMB, color: CX_ACORDE }); }
              else pg.drawText(txt, { x: M + pad, y: yy, size: tam, font: fMB, color: CX_SECAO });
            } else pg.drawText(txt, { x: M + pad, y: yy, size: tam, font: fM, color: CX_LETRA });
            yy -= lh;
          }
          cur -= h + 18; i += bloco.length;
          if (i < linhasC.length) novaPagina(titulo, true);
        }
      }

      // partituras
      for (const a of (rec && rec.anexos) || []) {
        const blob = await A.acervo.arquivo(a.id).catch(() => null);
        const omitir = motivo => {
          omitidos.push({ musica: s.titulo, arquivo: a.nome, motivo });
          if (cur < 80) novaPagina(titulo, true);
          pg.drawText(limpar(fI, `Partitura não incluída: ${a.nome} (${motivo}).`), { x: M, y: cur - 14, size: 11, font: fI, color: RUBRICA, maxWidth: W - 2 * M });
          cur -= 30;
        };
        if (!blob) { omitir('arquivo não encontrado no acervo'); continue; }
        algo = true;
        if (/pdf/.test(a.tipo) || /\.pdf$/i.test(a.nome)) {
          let paginas = [];
          try {
            const src = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), { ignoreEncryption: true, updateMetadata: false });
            const n = src.getPageCount();
            if (n > A.LIMITES.paginasPdf) { omitir(`${n} páginas; o limite é ${A.LIMITES.paginasPdf}`); continue; }
            paginas = await doc.embedPdf(src, src.getPageIndices());
          } catch (e) { omitir('o PDF não pôde ser lido'); continue; }
          incluidos++;
          for (const ep of paginas) {
            if (cur < H * .55) novaPagina(titulo, true);
            const maxW = W - 2 * M, maxH = cur - 44, k = Math.min(maxW / ep.width, maxH / ep.height);
            const w = ep.width * k, h = ep.height * k;
            pg.drawPage(ep, { x: (W - w) / 2, y: cur - h, width: w, height: h });
            cur -= h + 16;
          }
        } else {
          let img; try { img = await embutirImagem(doc, blob); } catch (e) { omitir(e && e.message || 'a imagem não abriu'); continue; }
          incluidos++;
          const maxW = W - 2 * M; let k = maxW / img.width; let h = img.height * k;
          if (h > cur - 44) { if (cur < H * .55) novaPagina(titulo, true); k = Math.min(maxW / img.width, (cur - 44) / img.height); h = img.height * k; }
          const w = img.width * k;
          pg.drawImage(img, { x: (W - w) / 2, y: cur - h, width: w, height: h });
          cur -= h + 16;
        }
      }
      if (!algo) {
        const t = 'Cifra e partitura ainda não cadastradas para esta música.';
        pg.drawText(limpar(fI, t), { x: (W - fI.widthOfTextAtSize(t, 13)) / 2, y: cur - 8, size: 13, font: fI, color: SUAVE });
        const lk = (s.links || [])[0];
        const lkOk = lk && !s.busca && A.urlSegura(lk[1]);
        if (lkOk) { const u = limpar(fR, 'Ouvir: ' + lkOk); const sz = Math.min(11, (W - 2 * M) / fR.widthOfTextAtSize(u, 1)); pg.drawText(u, { x: (W - fR.widthOfTextAtSize(u, sz)) / 2, y: cur - 30, size: sz, font: fR, color: SUAVE }); }
      }
    }

    // ---------- sumário (inserido como página 2)
    progresso('Montando o sumário…');
    const sum = doc.insertPage(1, [W, H]);
    centro(sum, fT, 'Sumário', 46, H - 110, OURO);
    let ys = H - 170;
    const tamS = itens.length > 16 ? 13 : 15.5, lhS = tamS * 1.5, larguraNum = 30;
    for (const { s, pagina } of inicio) {
      const num = String(pagina + 1);
      const mom = limpar(fT, s._rot + ': ');
      const resto = s.titulo + (s.autor ? ` (${s.autor})` : '');
      const xm = M + 14, wMom = fT.widthOfTextAtSize(mom, tamS + 1);
      const linhasR = quebrar(fS, resto, tamS, W - 2 * M - 14 - wMom - larguraNum);
      sum.drawCircle({ x: M + 4, y: ys + tamS * .32, size: 2.4, color: OURO });
      sum.drawText(mom, { x: xm, y: ys, size: tamS + 1, font: fT, color: OURO });
      linhasR.forEach((l, i) => sum.drawText(l, { x: xm + wMom, y: ys - i * lhS, size: tamS, font: fS, color: TINTA }));
      const ultima = linhasR[linhasR.length - 1], yl = ys - (linhasR.length - 1) * lhS;
      const x0 = xm + wMom + fS.widthOfTextAtSize(ultima, tamS) + 6, x1 = W - M - fR.widthOfTextAtSize(num, tamS) - 6;
      for (let x = x0; x < x1; x += 5) sum.drawCircle({ x, y: yl + 3, size: .6, color: SUAVE });
      sum.drawText(num, { x: W - M - fR.widthOfTextAtSize(num, tamS), y: yl, size: tamS, font: fR, color: TINTA });
      ys -= lhS * linhasR.length + 6;
      if (ys < 150) break;
    }
    desenharSimbolo(sum, W / 2, 92, 90);

    doc.getPages().forEach((p, i) => { if (i >= 2) rodape(p, i + 1); });
    doc.setTitle(`${cab}${grupo ? ' · ' + grupo : ''}${m.data ? ' · ' + A.ddmm(m.data) : ''}`);
    doc.setAuthor(grupo || 'Cantai'); doc.setCreator('Cantai'); doc.setProducer('Cantai (pdf-lib)');
    progresso('Salvando o arquivo…');
    const bytes = await doc.save();
    progresso('Pronto!');
    return { bytes, omitidos, incluidos, paginas: doc.getPageCount() };
  };

  A.nomeArquivoPdf = R => {
    const base = ['Repertorio', R.missa.grupo || A.perfil().grupo, R.missa.data].filter(Boolean).join('_');
    return base.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/-+/g, '-') + '.pdf';
  };
})();
