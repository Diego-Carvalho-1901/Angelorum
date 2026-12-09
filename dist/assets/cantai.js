/* Cantai — funções compartilhadas por todas as páginas.
   Tudo o que o usuário cria (nome do grupo, músicas, cifras, partituras, repertórios) fica
   guardado NESTE navegador: preferências no localStorage e o acervo no IndexedDB. */
(function () {
  const A = (window.Cantai = {});

  // ---------------------------------------------------------------- utilidades
  A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.$ = (sel, el = document) => el.querySelector(sel);
  A.ico = {
    play: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg>',
    busca: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 1a5.5 5.5 0 014.38 8.83l3.65 3.64-1.06 1.06-3.64-3.65A5.5 5.5 0 116.5 1zm0 1.5a4 4 0 100 8 4 4 0 000-8z"/></svg>',
    mais: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z"/></svg>',
    copia: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h8a2 2 0 012 2v8h-2V3H5zM2 5h8a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V6a1 1 0 011-1zm1 2v6h6V7z"/></svg>',
    fechar: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.4L8 6.9l4.5-4.5 1.1 1.1L9.1 8l4.5 4.5-1.1 1.1L8 9.1l-4.5 4.5-1.1-1.1L6.9 8 2.4 3.5z"/></svg>',
    partitura: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 3h14v1H1zm0 3h14v1H1zm0 3h14v1H1zm0 3h14v1H1zM5 4.5h3v3H5zm4 3h3v3H9z"/></svg>',
    lapis: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 1.3l3.4 3.4-9.2 9.2H2.1v-3.4zM3.6 11.2v1.2h1.2l7.8-7.8-1.2-1.2z"/></svg>',
    baixar: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7.2 1h1.6v7.1l2.6-2.6 1.1 1.1L8 11.1 3.5 6.6l1.1-1.1 2.6 2.6zM2 13h12v1.6H2z"/></svg>'
  };
  A.MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  A.DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  A.ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV'];
  A.data = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  A.hoje = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  A.diasAte = iso => Math.round((A.data(iso) - A.hoje()) / 864e5);
  A.ddmm = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
  A.contagem = n => n > 1 ? `Faltam ${n} dias` : n === 1 ? 'É amanhã!' : n === 0 ? 'É hoje!' : 'Celebrada';
  A.chave = t => String(t || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  A.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  A.ler = (k, padrao) => { try { const v = localStorage.getItem('cantai-' + k); return v === null ? padrao : JSON.parse(v); } catch (e) { return padrao; } };
  /* gravar: preferências pequenas (filtros, escolhas). Devolve true/false em vez de esconder a falha. */
  A.gravar = (k, v) => { try { localStorage.setItem('cantai-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  /* Erro de armazenamento: a escrita foi recusada (sem espaço, modo privado, bloqueio do navegador). */
  A.ErroArmazenamento = class extends Error {
    constructor(causa) {
      const cheio = causa && (causa.name === 'QuotaExceededError' || causa.code === 22 || causa.code === 1014);
      super(cheio ? 'o espaço de armazenamento deste navegador está cheio' : 'este navegador não deixou guardar os dados (modo privado ou armazenamento bloqueado)');
      this.name = 'ErroArmazenamento'; this.causa = causa;
    }
  };
  /* gravarOuFalhar: dados importantes (repertórios, rascunhos). Lança ErroArmazenamento e confere a escrita. */
  A.gravarOuFalhar = (k, v) => {
    const txt = JSON.stringify(v);
    try { localStorage.setItem('cantai-' + k, txt); } catch (e) { throw new A.ErroArmazenamento(e); }
    let lido = null; try { lido = localStorage.getItem('cantai-' + k); } catch (e) {}
    if (lido !== txt) throw new A.ErroArmazenamento();
  };
  const clone = o => JSON.parse(JSON.stringify(o));

  /* Datas AAAA-MM-DD que existem no calendário (rejeita 2026-02-30, textos, etc.). */
  A.dataValida = iso => {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    const [y, m, d] = iso.split('-').map(Number), t = new Date(y, m - 1, d);
    return y >= 1900 && y <= 2200 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
  };

  /* Links: só endereços absolutos https:// abrem. "youtube.com/…" ganha o https:// na frente;
     javascript:, data:, http:, file: e afins são recusados. Devolve o endereço normalizado ou ''. */
  A.urlSegura = u => {
    let s = String(u ?? '').trim();
    if (!s || s.length > 2000) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s) && /^[\w-]+(\.[\w-]+)+(?=[\/?#:]|$)/.test(s)) s = 'https://' + s;
    try { const x = new URL(s); return x.protocol === 'https:' && x.hostname && !x.username && !x.password ? x.href : ''; } catch (e) { return ''; }
  };
  A.limparLinks = links => (Array.isArray(links) ? links : [])
    .filter(l => Array.isArray(l) && A.urlSegura(l[1]))
    .map(([r, u]) => [String(r || 'Ouvir').slice(0, 120), A.urlSegura(u)]);

  A.toast = msg => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(A._tt); A._tt = setTimeout(() => t.classList.remove('on'), 2600);
  };
  A.copiar = async (texto, ok) => {
    try { await navigator.clipboard.writeText(texto); A.toast(ok || 'Copiado!'); return true; }
    catch (e) { A.toast('Não deu para copiar automaticamente: selecione o texto e copie.'); return false; }
  };
  A.links = (links, busca) => (Array.isArray(links) ? links : []).filter(Array.isArray).map(([r, u]) => {
    const ok = A.urlSegura(u);
    return ok ? `<a href="${A.esc(ok)}" target="_blank" rel="noopener noreferrer"${busca ? ' class="busca"' : ''}>${busca ? A.ico.busca : A.ico.play}${A.esc(r)}</a>`
      : `<span class="lk-x" title="Link não aberto: use um endereço que comece com https://">${A.esc(r || 'Link')} (link inválido)</span>`;
  }).join('');
  /* baixa um Blob como arquivo e libera a URL depois */
  A.baixarArquivo = (blob, nome) => {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return url;
  };
  /* aviso que fica na tela (não some como o toast) */
  A.avisoFixo = (id, html) => {
    let el = document.getElementById(id);
    if (!html) { if (el) el.remove(); return null; }
    if (!el) {
      el = document.createElement('div'); el.id = id; el.className = 'aviso-fixo'; el.setAttribute('role', 'alert');
      const main = document.querySelector('main'); (main || document.body).prepend(el);
    }
    el.innerHTML = `<div class="wrap">${html}</div>`;
    return el;
  };
  A.linkBusca = (titulo, autor) => ['Buscar no YouTube', 'https://www.youtube.com/results?search_query=' + encodeURIComponent((titulo + ' ' + (autor || '')).trim()).replace(/%20/g, '+')];
  A.carregarScript = src => new Promise((ok, erro) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = () => erro(new Error('Falha ao carregar ' + src));
    document.head.appendChild(s);
  });
  A.raiz = () => document.body.dataset.raiz || '';

  // ---------------------------------------------------------------- perfil do grupo
  A.perfil = () => A.ler('perfil', { grupo: '', cidade: '' });
  A.salvarPerfil = p => { A.gravar('perfil', p); A.mostrarGrupo(); };
  A.mostrarGrupo = () => document.querySelectorAll('[data-grupo]').forEach(el => { el.textContent = A.perfil().grupo || el.dataset.grupo; });

  // ---------------------------------------------------------------- repertórios e rascunhos
  A.MOMENTOS_PADRAO = ['Entrada', 'Ato Penitencial', 'Glória', 'Salmo', 'Aclamação ao Evangelho', 'Ofertório', 'Santo',
    'Doxologia', 'Pai Nosso', 'Cordeiro de Deus', 'Comunhão', 'Pós-Comunhão', 'Canto Final'];
  const PDF_PADRAO = () => ({ simbolo: 'cantai', cabecalho: 'Repertório da Santa Missa' });
  A.slotVazio = momento => ({ momento, titulo: '', autor: '', links: [], busca: false, talvez: false, mat: '' });
  A.rascunhoNovo = () => ({
    id: A.uid(), missa: { grupo: A.perfil().grupo || '', titulo: '', data: '', horario: '', chegada: '', local: '', cidade: A.perfil().cidade || '', tempo: '' },
    itens: A.MOMENTOS_PADRAO.map(A.slotVazio), pdf: PDF_PADRAO()
  });
  /* confere a estrutura de um repertório lido do navegador ou de um arquivo; devolve null se não servir */
  const CAMPOS_MISSA = ['grupo', 'titulo', 'data', 'horario', 'chegada', 'local', 'cidade', 'tempo'];
  A.normalizarRepertorio = r => {
    if (!r || typeof r !== 'object' || !r.missa || typeof r.missa !== 'object' || !Array.isArray(r.itens)) return null;
    const missa = {};
    for (const c of CAMPOS_MISSA) missa[c] = typeof r.missa[c] === 'string' ? r.missa[c].slice(0, 300) : '';
    if (missa.data && !A.dataValida(missa.data)) missa.data = '';
    const itens = r.itens.filter(s => s && typeof s === 'object').slice(0, 60).map(s => ({
      momento: String(s.momento || 'Canto').slice(0, 80), titulo: String(s.titulo || '').slice(0, 300), autor: String(s.autor || '').slice(0, 300),
      links: (Array.isArray(s.links) ? s.links : []).filter(Array.isArray).map(([x, u]) => [String(x || ''), String(u || '')]).slice(0, 5),
      busca: !!s.busca, talvez: !!s.talvez, livre: !!s.livre, mat: typeof s.mat === 'string' && /^[bu]:/.test(s.mat) ? s.mat.slice(0, 300) : ''
    }));
    const pdf = Object.assign(PDF_PADRAO(), r.pdf && typeof r.pdf === 'object' ? { simbolo: String(r.pdf.simbolo || 'cantai'), cabecalho: String(r.pdf.cabecalho ?? '') } : {});
    const out = { id: typeof r.id === 'string' && /^[\w-]{1,40}$/.test(r.id) ? r.id : A.uid(), missa, itens, pdf };
    if (typeof r.salvo === 'string') out.salvo = r.salvo;
    if (typeof r.editado === 'string') out.editado = r.editado;
    return out;
  };
  const conteudo = r => { const n = A.normalizarRepertorio(r); return n ? JSON.stringify({ missa: n.missa, itens: n.itens, pdf: n.pdf }) : ''; };

  // repertórios salvos pelo usuário (aparecem em Missas do mês)
  A.meusRepertorios = () => { const l = A.ler('repertorios', []); return (Array.isArray(l) ? l : []).map(A.normalizarRepertorio).filter(Boolean); };
  /* Salva (ou atualiza) um repertório. Lança ErroArmazenamento se o navegador recusar; nesse caso nada muda em `r`. */
  A.salvarRepertorio = r => {
    if (r.missa.data && !A.dataValida(r.missa.data)) throw new Error('a data da missa não é válida');
    const lista = A.meusRepertorios(), copia = clone(r);
    copia.id = copia.id || A.uid(); copia.salvo = new Date().toISOString(); delete copia.editado;
    const i = lista.findIndex(x => x.id === copia.id); i >= 0 ? lista[i] = copia : lista.push(copia);
    A.gravarOuFalhar('repertorios', lista);
    r.id = copia.id; r.salvo = copia.salvo;
    return r;
  };
  A.apagarRepertorio = id => A.gravarOuFalhar('repertorios', A.meusRepertorios().filter(x => x.id !== id));

  /* Rascunhos: um por missa, guardados juntos (cantai-rascunhos) com o atual em cantai-rascunho-atual.
     Abrir outra missa NÃO apaga o rascunho anterior: ele continua em "Rascunhos em andamento". */
  A.rascunhoTemConteudo = r => !!r && (r.itens.some(s => s.titulo) || ['titulo', 'tempo', 'local', 'horario', 'chegada'].some(c => r.missa[c]));
  A.rascunhoPendente = (r, salvos = A.meusRepertorios()) => {
    if (!A.rascunhoTemConteudo(r)) return false;
    const s = salvos.find(x => x.id === r.id);
    return !s || conteudo(s) !== conteudo(r);
  };
  function lerRascunhos() {
    let mapa = A.ler('rascunhos', null);
    if (!mapa || typeof mapa !== 'object' || Array.isArray(mapa)) {        // versão 2.0: um rascunho só
      mapa = {};
      const velho = A.normalizarRepertorio(A.ler('rascunho', null));
      if (velho) { mapa[velho.id] = velho; A.gravar('rascunho-atual', velho.id); }
    }
    for (const k of Object.keys(mapa)) { const r = A.normalizarRepertorio(mapa[k]); if (r) { r.id = k; mapa[k] = r; } else delete mapa[k]; }
    return mapa;
  }
  A.rascunhos = () => Object.values(lerRascunhos()).sort((a, b) => (b.editado || '').localeCompare(a.editado || ''));
  A.rascunho = () => { const mapa = lerRascunhos(); return mapa[A.ler('rascunho-atual', '')] || A.rascunhoNovo(); };
  /* Guarda o rascunho e o torna o atual. Devolve true, ou false se o navegador recusou (A.erroRascunho diz o motivo). */
  A.salvarRascunho = (r, { editou = true } = {}) => {
    if (!r.id) r.id = A.uid();
    if (editou) r.editado = new Date().toISOString();
    const mapa = lerRascunhos(), salvos = A.meusRepertorios();
    mapa[r.id] = clone(r);
    // limpeza: rascunhos sem nada novo saem; no máximo 30 guardados
    const outros = Object.values(mapa).filter(x => x.id !== r.id).sort((a, b) => (b.editado || '').localeCompare(a.editado || ''));
    outros.forEach((x, i) => { if (i >= 29 || !A.rascunhoPendente(x, salvos)) delete mapa[x.id]; });
    try {
      A.gravarOuFalhar('rascunhos', mapa); A.gravarOuFalhar('rascunho-atual', r.id);
      try { localStorage.removeItem('cantai-rascunho'); } catch (e) {}
      A.erroRascunho = null; return true;
    } catch (e) { A.erroRascunho = e; return false; }
  };
  A.descartarRascunho = id => { const mapa = lerRascunhos(); delete mapa[id]; return A.gravar('rascunhos', mapa); };
  A.chaveMaterial = mus => mus.mat || mus.id && String(mus.id).startsWith('u:') && mus.id || 'b:' + A.chave(mus.titulo);
  A.adicionarAoRascunho = (mus, momento) => {
    const r = A.rascunho();
    const slot = { momento, titulo: mus.titulo, autor: mus.autor, links: mus.links || [], busca: !!mus.busca, talvez: false, mat: A.chaveMaterial(mus) };
    let i = r.itens.findIndex(s => s.momento === momento && !s.titulo);
    if (i < 0) { const u = r.itens.map(s => s.momento).lastIndexOf(momento); i = u >= 0 ? u + 1 : r.itens.length; r.itens.splice(i, 0, slot); }
    else r.itens[i] = slot;
    if (!A.salvarRascunho(r)) throw A.erroRascunho;
    return r;
  };
  /* Começa um rascunho novo (vazio ou com estes cantos) sem apagar o atual. Devolve { r, anterior } —
     anterior é o rascunho que estava aberto, quando ele tinha trabalho não salvo. */
  A.novoRascunho = ({ data = '', itens = null } = {}) => {
    const atual = A.rascunho(), anterior = A.rascunhoPendente(atual) ? atual : null;
    const r = A.rascunhoNovo(); if (data && A.dataValida(data)) r.missa.data = data; if (itens) r.itens = itens;
    if (!A.salvarRascunho(r)) throw A.erroRascunho;
    return { r, anterior };
  };

  // ---------------------------------------------------------------- acervo (IndexedDB)
  /* Se o IndexedDB não abrir (modo privado, bloqueio), o acervo funciona só na memória desta página:
     A.acervo.persistente fica false e aparece um aviso fixo com o botão de cópia de segurança. */
  let _db = null, _mem = null, _abrindo = null;
  function semBanco() {
    if (_db || _mem) return;
    _mem = { musicas: new Map(), arquivos: new Map() }; A.acervo.persistente = false;
    const mostrar = () => A.avisoFixo('aviso-acervo', `<b>Atenção:</b> este navegador não deixou guardar o acervo (modo privado ou armazenamento bloqueado).
      As cifras e partituras que você salvar agora ficam <b>só nesta página</b> e somem ao sair dela.
      <button type="button" class="btn sm" data-copia>Baixar cópia de segurança</button>`);
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mostrar) : mostrar();
  }
  function abrir() {
    if (_db || _mem) return Promise.resolve();
    return _abrindo || (_abrindo = new Promise(ok => {
      const cair = () => { semBanco(); ok(); };
      let req;
      try { req = indexedDB.open('cantai', 1); } catch (e) { return cair(); }
      const t = setTimeout(cair, 6000);
      req.onupgradeneeded = () => { const db = req.result; db.createObjectStore('musicas', { keyPath: 'id' }); db.createObjectStore('arquivos', { keyPath: 'id' }); };
      req.onsuccess = () => { clearTimeout(t); if (_mem) { req.result.close(); return ok(); } _db = req.result; _db.onversionchange = () => _db.close(); ok(); };
      req.onerror = () => { clearTimeout(t); cair(); };
    }));
  }
  /* Uma transação sobre uma ou mais tabelas. fn recebe { musicas, arquivos } e pode devolver uma requisição;
     a promessa só resolve no oncomplete da transação (os dados já estão gravados de verdade). */
  function tx(lojas, modo, fn) {
    lojas = [].concat(lojas);
    return abrir().then(() => new Promise((ok, erro) => {
      if (_mem) {
        const st = Object.fromEntries(lojas.map(n => { const m = _mem[n]; return [n, { get: k => m.get(k), put: v => { m.set(v.id, v); }, delete: k => { m.delete(k); }, getAll: () => [...m.values()] }]; }));
        try { return ok(fn(st)); } catch (e) { return erro(e); }
      }
      let t; try { t = _db.transaction(lojas, modo); } catch (e) { return erro(e); }
      const st = Object.fromEntries(lojas.map(n => [n, t.objectStore(n)]));
      let r; try { r = fn(st); } catch (e) { try { t.abort(); } catch (_) {} return erro(e); }
      t.oncomplete = () => ok(r && typeof IDBRequest !== 'undefined' && r instanceof IDBRequest ? r.result : r);
      t.onerror = () => erro(t.error || new Error('falha ao gravar no acervo'));
      t.onabort = () => erro(t.error || new Error('a gravação no acervo foi cancelada'));
    }));
  }
  A.acervo = {
    persistente: true,
    pronto: () => abrir().then(() => A.acervo.persistente),
    listar: () => tx('musicas', 'readonly', s => s.musicas.getAll()),
    obter: id => tx('musicas', 'readonly', s => s.musicas.get(id)),
    /* grava a música, as partituras novas e apaga as removidas numa única transação */
    salvar: (rec, { novos = [], remover = [] } = {}) => {
      rec.atualizada = new Date().toISOString();
      return tx(['musicas', 'arquivos'], 'readwrite', s => {
        for (const n of novos) s.arquivos.put({ id: n.id, blob: n.blob });
        for (const id of remover) s.arquivos.delete(id);
        s.musicas.put(rec);
      }).then(() => rec);
    },
    remover: async id => {
      const rec = await A.acervo.obter(id);
      return tx(['musicas', 'arquivos'], 'readwrite', s => { for (const a of (rec && rec.anexos) || []) s.arquivos.delete(a.id); s.musicas.delete(id); });
    },
    arquivo: id => tx('arquivos', 'readonly', s => s.arquivos.get(id)).then(r => r && r.blob),
    guardarArquivoComo: (id, blob) => tx('arquivos', 'readwrite', s => { s.arquivos.put({ id, blob }); }),
    apagarArquivo: id => tx('arquivos', 'readwrite', s => { s.arquivos.delete(id); }),
    temMaterial: rec => !!(rec && ((rec.cifra && rec.cifra.trim()) || (rec.anexos && rec.anexos.length)))
  };

  // ---------------------------------------------------------------- partituras: limites e conferência
  A.LIMITES = { arquivo: 25e6, porMusica: 60e6, paginasPdf: 40, megapixels: 40, logo: 8e6, pdfTotalBytes: 150e6, pdfTotalPaginas: 300 };
  const MB = n => (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB';
  A.MB = MB;
  /* tipo real do arquivo pelos primeiros bytes (não confia no nome nem no tipo declarado) */
  A.tipoReal = async blob => {
    const b = new Uint8Array(await blob.slice(0, 16).arrayBuffer()), t = String.fromCharCode(...b);
    if (t.startsWith('%PDF')) return 'application/pdf';
    if (b[0] === 0x89 && t.slice(1, 4) === 'PNG') return 'image/png';
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (t.startsWith('GIF8')) return 'image/gif';
    if (t.startsWith('RIFF') && t.slice(8, 12) === 'WEBP') return 'image/webp';
    return '';
  };
  /* decodifica a imagem para conferir que abre; devolve { w, h } ou lança erro */
  A.medirImagem = async blob => {
    if (window.createImageBitmap) {
      try { const bm = await createImageBitmap(blob); const r = { w: bm.width, h: bm.height }; bm.close && bm.close(); return r; } catch (e) { /* tenta pelo <img> */ }
    }
    const url = URL.createObjectURL(blob);
    try { return await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => erro(new Error('não abriu')); i.src = url; }); }
    finally { URL.revokeObjectURL(url); }
  };
  /* Confere uma partitura antes de aceitar: tipo real, tamanho, se a imagem abre e o tamanho em pixels,
     se o PDF abre e o número de páginas. Devolve { ok, tipo, paginas } ou { ok:false, motivo }. */
  A.conferirAnexo = async f => {
    if (f.size > A.LIMITES.arquivo) return { ok: false, motivo: `passa de ${MB(A.LIMITES.arquivo)} (tem ${MB(f.size)})` };
    const tipo = await A.tipoReal(f);
    if (!tipo) return { ok: false, motivo: 'não é uma imagem (JPG, PNG, WEBP, GIF) nem um PDF' };
    if (tipo === 'application/pdf') {
      try {
        await A.carregarScript(A.raiz() + 'assets/vendor/pdf-lib.min.js');
        const doc = await PDFLib.PDFDocument.load(new Uint8Array(await f.arrayBuffer()), { ignoreEncryption: true, updateMetadata: false });
        const n = doc.getPageCount();
        if (!n) return { ok: false, motivo: 'o PDF não tem páginas' };
        if (n > A.LIMITES.paginasPdf) return { ok: false, motivo: `o PDF tem ${n} páginas (o limite é ${A.LIMITES.paginasPdf} por arquivo)` };
        return { ok: true, tipo, paginas: n };
      } catch (e) { return { ok: false, motivo: 'o PDF não pôde ser lido (protegido ou danificado)' }; }
    }
    try {
      const { w, h } = await A.medirImagem(f), mp = w * h / 1e6;
      if (mp > A.LIMITES.megapixels) return { ok: false, motivo: `a imagem é grande demais (${Math.round(mp)} megapixels; o limite é ${A.LIMITES.megapixels})` };
      return { ok: true, tipo, w, h };
    } catch (e) { return { ok: false, motivo: 'a imagem não pôde ser aberta neste navegador' }; }
  };

  /* Logo do grupo: só imagem que abre, até 8 MB. A prévia usa uma URL só, trocada (e liberada) a cada nova logo. */
  A.guardarLogo = async f => {
    if (f.size > A.LIMITES.logo) throw new Error(`a imagem passa de ${MB(A.LIMITES.logo)}`);
    const c = await A.conferirAnexo(f);
    if (!c.ok) throw new Error(c.motivo);
    if (!/^image\//.test(c.tipo)) throw new Error('a logo precisa ser uma imagem');
    await A.acervo.guardarArquivoComo('logo-grupo', f);
  };
  let _urlLogo = null;
  A.urlLogo = async () => {
    const b = await A.acervo.arquivo('logo-grupo').catch(() => null);
    if (_urlLogo) { URL.revokeObjectURL(_urlLogo); _urlLogo = null; }
    if (b) _urlLogo = URL.createObjectURL(b);
    return _urlLogo;
  };

  // ---------------------------------------------------------------- cópia de segurança (exportar e restaurar)
  const blobParaBase64 = blob => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => erro(r.error); r.readAsDataURL(blob); });
  const base64ParaBlob = (b64, tipo) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: tipo }); };
  A.copiaDeSeguranca = async () => {
    const musicas = await A.acervo.listar(), arquivos = [];
    const ids = [...new Set(musicas.flatMap(m => (m.anexos || []).map(a => a.id)).concat('logo-grupo'))];
    for (const id of ids) { const b = await A.acervo.arquivo(id); if (b) arquivos.push({ id, tipo: b.type || '', dados: await blobParaBase64(b) }); }
    const salvos = A.meusRepertorios();
    return { formato: 'cantai-copia', versao: 1, criada: new Date().toISOString(), perfil: A.perfil(), repertorios: salvos,
      rascunhos: A.rascunhos().filter(r => A.rascunhoPendente(r, salvos)), musicas, arquivos };
  };
  A.baixarCopia = async () => {
    A.toast('Preparando a cópia de segurança…');
    const c = await A.copiaDeSeguranca(), d = new Date();
    const nome = `cantai-copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
    A.baixarArquivo(new Blob([JSON.stringify(c)], { type: 'application/json' }), nome);
    A.toast(`Cópia baixada: ${c.musicas.length} músicas, ${c.repertorios.length} repertórios`);
  };
  const ID_ARQ = /^(f:[a-z0-9]{4,40}|logo-grupo)$/, ID_MUS = /^[bu]:.{1,300}$/;
  /* Restaura uma cópia: junta ao que já existe (o que tem o mesmo id é substituído). Confere tudo antes de gravar. */
  A.restaurarCopia = async arquivo => {
    if (arquivo.size > 800e6) throw new Error('o arquivo é grande demais');
    let c; try { c = JSON.parse(await arquivo.text()); } catch (e) { throw new Error('o arquivo não é uma cópia do Cantai'); }
    if (!c || c.formato !== 'cantai-copia') throw new Error('o arquivo não é uma cópia do Cantai');
    const arqs = (Array.isArray(c.arquivos) ? c.arquivos : []).filter(a => a && ID_ARQ.test(a.id) && typeof a.dados === 'string' && /^(image\/(png|jpeg|gif|webp)|application\/pdf)$/.test(a.tipo || ''));
    const novos = [];
    for (const a of arqs) {
      const blob = base64ParaBlob(a.dados, a.tipo);
      if (blob.size > A.LIMITES.arquivo || (await A.tipoReal(blob)) !== a.tipo) continue;
      novos.push({ id: a.id, blob });
    }
    const temArq = new Set(novos.map(n => n.id));
    const txt = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '';
    const lista = v => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string').map(x => x.slice(0, 80)).slice(0, 40);
    const musicas = (Array.isArray(c.musicas) ? c.musicas : []).filter(m => m && typeof m.id === 'string' && ID_MUS.test(m.id)).map(m => ({
      id: m.id, titulo: txt(m.titulo) || 'Sem título', autor: txt(m.autor), momentos: lista(m.momentos), tempos: lista(m.tempos),
      links: A.limparLinks(m.links).slice(0, 5), cifra: txt(m.cifra, 60000), tom: txt(m.tom, 20), propria: m.id.startsWith('u:'),
      anexos: (Array.isArray(m.anexos) ? m.anexos : []).filter(a => a && temArq.has(a.id)).map(a => ({ id: a.id, nome: txt(a.nome, 200) || 'partitura', tipo: novos.find(n => n.id === a.id).blob.type, tam: novos.find(n => n.id === a.id).blob.size })),
      atualizada: txt(m.atualizada, 40)
    }));
    await tx(['musicas', 'arquivos'], 'readwrite', s => { for (const n of novos) s.arquivos.put(n); for (const m of musicas) s.musicas.put(m); });
    const reps = (Array.isArray(c.repertorios) ? c.repertorios : []).map(A.normalizarRepertorio).filter(Boolean);
    if (reps.length) {
      const atuais = A.meusRepertorios();
      for (const r of reps) { const i = atuais.findIndex(x => x.id === r.id); i >= 0 ? atuais[i] = r : atuais.push(r); }
      A.gravarOuFalhar('repertorios', atuais);
    }
    const rasc = (Array.isArray(c.rascunhos) ? c.rascunhos : []).map(A.normalizarRepertorio).filter(Boolean);
    if (rasc.length) { const mapa = lerRascunhos(); rasc.forEach(r => { if (!mapa[r.id]) mapa[r.id] = r; }); A.gravarOuFalhar('rascunhos', mapa); }
    if (c.perfil && typeof c.perfil.grupo === 'string' && !A.perfil().grupo) A.salvarPerfil({ grupo: txt(c.perfil.grupo, 120), cidade: txt(c.perfil.cidade, 120) });
    return { musicas: musicas.length, arquivos: novos.length, repertorios: reps.length };
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-copia]')) A.baixarCopia().catch(err => A.toast('Não foi possível gerar a cópia: ' + err.message)); });

  // ---------------------------------------------------------------- cifra: acordes acima da letra
  const ACORDE = /^\(?(?:[A-G](?:#|b)?(?:maj|min|m|M|dim|aug|sus|add|º|°|\+|-)?\d*(?:\(?[#b+-]?\d+\)?)*(?:sus\d*)?(?:\/[A-G](?:#|b)?)?|N\.?C\.?|%|\|+|\/|x\d+|\d+x|-+|\.{2,})\)?$/;
  A.tipoLinha = linha => {
    const t = linha.trim();
    if (!t) return 'vazia';
    const sec = t.match(/^\[[^\]]+\]\s*(.*)$/) || t.match(/^(?:intro|introdução|refrão|refrao|ponte|final|solo|tom|interlúdio|coda)\s*:\s*(.*)$/i);
    if (sec) { const resto = sec[1].trim(); return !resto || resto.split(/\s+/).every(x => ACORDE.test(x)) ? 'secao' : 'letra'; }
    const tk = t.split(/\s+/);
    return tk.every(x => ACORDE.test(x)) && tk.some(x => /^[(]?[A-G]/.test(x)) ? 'acordes' : 'letra';
  };
  A.cifraHTML = texto => String(texto || '').replace(/\r/g, '').split('\n').map(l => {
    const tp = A.tipoLinha(l);
    if (tp === 'acordes') return `<span class="ac">${A.esc(l)}</span>`;
    if (tp === 'secao') return l.replace(/^(\s*)(\[[^\]]+\]|[^:]+:)(.*)$/, (m, a, b, c) => `${a}<span class="sec">${A.esc(b)}</span><span class="ac">${A.esc(c)}</span>`);
    return A.esc(l);
  }).join('\n');

  // ---------------------------------------------------------------- janelas
  A.janela = ({ titulo, corpo, pe = '', larga = true }) => {
    const d = document.createElement('dialog'); d.className = 'jan';
    if (!larga) d.style.width = 'min(560px, calc(100vw - 24px))';
    d.innerHTML = `<div class="jan-top"><h2>${A.esc(titulo)}</h2><button type="button" class="fechar" aria-label="Fechar">${A.ico.fechar}</button></div>
      <div class="jan-corpo">${corpo}</div>${pe ? `<div class="jan-pe">${pe}</div>` : ''}`;
    document.body.appendChild(d);
    d.querySelector('.fechar').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => setTimeout(() => d.remove(), 50));
    d.showModal();
    return d;
  };

  /* URLs temporárias de arquivos: uma por arquivo, liberadas quando a janela que as usa fecha */
  A.urlsTemporarias = () => {
    const m = new Map();
    return { de: (id, blob) => { if (!m.has(id)) m.set(id, URL.createObjectURL(blob)); return m.get(id); }, liberar: () => { m.forEach(u => URL.revokeObjectURL(u)); m.clear(); } };
  };

  /* Editor de cifra e partitura.
     mus: { id?, titulo, autor, momentos?, tempos?, links? } — id "b:…" (música da biblioteca) ou "u:…" (do usuário).
     opcoes.nova: cria uma música do usuário (mostra os campos de título, autor e momentos).
     As partituras escolhidas ficam na memória e só são gravadas ao tocar em "Salvar no acervo",
     junto com a música, numa única transação. */
  A.editarMaterial = async (mus, opcoes = {}) => {
    const cfg = A.config || { momentos: A.MOMENTOS_PADRAO, tempos: [] };
    const id = mus.id || (opcoes.nova ? 'u:' + A.uid() : 'b:' + A.chave(mus.titulo));
    const rec = Object.assign({ id, titulo: mus.titulo || '', autor: mus.autor || '', momentos: mus.momentos || [], tempos: mus.tempos || [],
      links: mus.links || [], cifra: '', tom: '', anexos: [], propria: id.startsWith('u:') }, await A.acervo.obter(id) || {});
    const propria = rec.propria;
    const chips = (lista, sel, nome) => lista.map(x => `<label class="tog" style="min-height:36px"><input type="checkbox" name="${nome}" value="${A.esc(x)}"${sel.includes(x) ? ' checked' : ''}>${A.esc(x)}</label>`).join('');
    const linkAtual = (rec.links[0] || [])[1] || '';
    const d = A.janela({
      titulo: opcoes.nova ? 'Nova música' : rec.titulo,
      corpo: `
        ${propria ? `<div class="grade2">
          <label class="f">Título<input name="titulo" value="${A.esc(rec.titulo)}" required maxlength="300"></label>
          <label class="f">Autor / intérprete<input name="autor" value="${A.esc(rec.autor)}" maxlength="300"></label>
          <label class="f l2">Link para ouvir (YouTube, Instagram…)<input name="link" type="url" inputmode="url" value="${A.esc(linkAtual)}" placeholder="https://…" aria-describedby="link-dica"><span class="dica" id="link-dica">Só endereços que começam com https://</span></label>
          <details class="l2"${opcoes.nova ? ' open' : ''}><summary class="mo" style="cursor:pointer;min-height:36px">Momentos e tempos litúrgicos</summary>
            <div style="display:flex;flex-wrap:wrap;gap:0 14px">${chips(cfg.momentos, rec.momentos, 'mom')}</div>
            <div style="display:flex;flex-wrap:wrap;gap:0 14px;margin-top:6px">${chips(cfg.tempos, rec.tempos, 'tem')}</div></details>
        </div>` : `<p class="dica">${A.esc(rec.autor)} · a cifra e a partitura ficam guardadas no seu acervo, neste navegador.</p>`}
        <div class="abas" role="tablist"><button type="button" role="tab" aria-selected="true" data-aba="cifra">Cifra</button><button type="button" role="tab" aria-selected="false" data-aba="part">Partitura <span id="npart">${rec.anexos.length ? `(${rec.anexos.length})` : ''}</span></button></div>
        <section data-painel="cifra" style="display:grid;gap:10px">
          <label class="f" style="max-width:220px">Tom<input name="tom" value="${A.esc(rec.tom)}" placeholder="Ex.: G, Am, D" maxlength="20"></label>
          <div class="grade2">
            <label class="f">Cifra (acordes na linha de cima, letra embaixo)<textarea class="cifra" name="cifra" spellcheck="false" placeholder="[Intro] Am  E&#10;&#10;Am           Em  Am&#10;Deus de amor, nós te adoramos">${A.esc(rec.cifra)}</textarea></label>
            <div class="f">Prévia<pre class="cifra-v" id="pv"></pre></div>
          </div>
          <p class="dica cifra-dica">Dica: escreva os acordes alinhados sobre as sílabas, usando espaços. Linhas como <code>[Refrão]</code> ou <code>Intro: G D</code> viram títulos de parte. A tecla Tab passa para o próximo campo.</p>
        </section>
        <section data-painel="part" hidden style="display:grid;gap:12px">
          <label class="soltar" id="solta">${A.ico.partitura} <b>Escolher partituras</b> — imagens (JPG, PNG, WEBP) ou PDF, até ${MB(A.LIMITES.arquivo)} cada e ${A.LIMITES.paginasPdf} páginas por PDF. Pode soltar os arquivos aqui.<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" multiple></label>
          <div class="dica" id="anx-msg" aria-live="polite"></div>
          <div class="anexos" id="anx"></div>
        </section>`,
      pe: `${propria && !opcoes.nova ? `<button type="button" class="btn ghost sm" data-a="apagar" style="margin-right:auto;color:var(--rubrica)">Apagar música</button>` : ''}
           <button type="button" class="btn ghost" data-a="cancelar">Cancelar</button><button type="button" class="btn pri" data-a="salvar">Salvar no acervo</button>`
    });
    const q = s => d.querySelector(s);
    const pv = q('#pv'), ta = q('textarea[name=cifra]');
    const atualizar = () => { pv.innerHTML = A.cifraHTML(ta.value); };
    ta.addEventListener('input', atualizar); atualizar();
    d.querySelectorAll('[role=tab]').forEach(b => b.addEventListener('click', () => {
      d.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b));
      d.querySelectorAll('[data-painel]').forEach(p => p.hidden = p.dataset.painel !== b.dataset.aba);
    }));
    if (opcoes.aba === 'part') d.querySelector('[data-aba=part]').click();

    const urls = A.urlsTemporarias();
    const anexos = [...rec.anexos], novos = new Map(), removidos = [];   // novos: id → Blob (ainda não gravado)
    const miniatura = async meta => {
      const blob = novos.get(meta.id) || await A.acervo.arquivo(meta.id).catch(() => null);
      const vis = !blob ? `<span class="pdf" title="Arquivo não encontrado">?</span>` : /^image\//.test(meta.tipo) ? `<img src="${urls.de(meta.id, blob)}" alt="">` : `<span class="pdf">PDF</span>`;
      return `<div class="anexo" data-id="${A.esc(meta.id)}">${vis}<span class="nm">${A.esc(meta.nome)}${novos.has(meta.id) ? ' <i>(novo)</i>' : ''}</span>
        <button type="button" class="tira" aria-label="Remover ${A.esc(meta.nome)}">${A.ico.fechar}</button></div>`;
    };
    const desenhar = async () => {
      q('#anx').innerHTML = (await Promise.all(anexos.map(miniatura))).join('') || '<p class="dica">Nenhuma partitura ainda.</p>';
      q('#npart').textContent = anexos.length ? `(${anexos.length})` : '';
    };
    desenhar();
    const total = () => anexos.reduce((t, a) => t + (a.tam || 0), 0);
    const receber = async files => {
      const msg = q('#anx-msg'), recusados = [];
      msg.textContent = 'Conferindo os arquivos…';
      for (const f of files) {
        if (total() + f.size > A.LIMITES.porMusica) { recusados.push(`"${f.name}": a música passaria de ${MB(A.LIMITES.porMusica)} em partituras`); continue; }
        const c = await A.conferirAnexo(f);
        if (!c.ok) { recusados.push(`"${f.name}": ${c.motivo}`); continue; }
        const meta = { id: 'f:' + A.uid(), nome: f.name.slice(0, 200), tipo: c.tipo, tam: f.size };
        if (c.paginas) meta.paginas = c.paginas;
        novos.set(meta.id, f); anexos.push(meta);
      }
      msg.innerHTML = recusados.length ? `<b style="color:var(--rubrica)">Não foram aceitos:</b><br>${recusados.map(A.esc).join('<br>')}` : '';
      desenhar();
    };
    const solta = q('#solta');
    solta.querySelector('input').addEventListener('change', e => { receber([...e.target.files]); e.target.value = ''; });
    ['dragover', 'dragenter'].forEach(ev => solta.addEventListener(ev, e => { e.preventDefault(); solta.classList.add('sobre'); }));
    ['dragleave', 'drop'].forEach(ev => solta.addEventListener(ev, () => solta.classList.remove('sobre')));
    solta.addEventListener('drop', e => { e.preventDefault(); receber([...e.dataTransfer.files]); });
    q('#anx').addEventListener('click', e => {
      const b = e.target.closest('.tira'); if (!b) return;
      const id_ = b.closest('.anexo').dataset.id, i = anexos.findIndex(a => a.id === id_);
      if (i < 0) return;
      if (novos.has(id_)) novos.delete(id_); else removidos.push(id_);
      anexos.splice(i, 1); desenhar();
    });
    return new Promise(ok => {
      let salvo = null, ocupado = false;
      d.querySelector('.jan-pe').addEventListener('click', async e => {
        const a = e.target.closest('[data-a]'); if (!a || ocupado) return;
        if (a.dataset.a === 'cancelar') return d.close();
        if (a.dataset.a === 'apagar') {
          if (a.dataset.ok !== '1') { a.dataset.ok = '1'; a.textContent = 'Toque de novo para apagar'; return; }
          try { await A.acervo.remover(rec.id); } catch (err) { return A.toast('Não foi possível apagar: ' + err.message); }
          salvo = { apagada: true, id: rec.id }; A.toast('Música apagada do acervo'); return d.close();
        }
        const novo = Object.assign({}, rec);
        if (propria) {
          const t = q('input[name=titulo]').value.trim(); if (!t) { q('input[name=titulo]').focus(); return A.toast('Dê um título à música'); }
          const l = q('input[name=link]').value.trim(), lok = A.urlSegura(l);
          if (l && !lok) { q('input[name=link]').focus(); return A.toast('O link precisa ser um endereço https:// (ex.: https://youtu.be/…)'); }
          novo.titulo = t; novo.autor = q('input[name=autor]').value.trim(); novo.links = lok ? [['Ouvir', lok]] : [];
          novo.momentos = [...d.querySelectorAll('input[name=mom]:checked')].map(x => x.value);
          novo.tempos = [...d.querySelectorAll('input[name=tem]:checked')].map(x => x.value);
        }
        novo.cifra = ta.value.replace(/\s+$/, ''); novo.tom = q('input[name=tom]').value.trim(); novo.anexos = anexos;
        ocupado = true; a.classList.add('carregando');
        try {
          salvo = await A.acervo.salvar(novo, { novos: [...novos].map(([id_, blob]) => ({ id: id_, blob })), remover: removidos });
        } catch (err) {
          ocupado = false; a.classList.remove('carregando');
          return A.toast('Não foi possível salvar no acervo: ' + (err && err.message || err) + '. Nada foi perdido: a janela continua aberta.');
        }
        A.toast(A.acervo.persistente ? `"${novo.titulo}" salva no seu acervo` : `"${novo.titulo}" guardada só nesta página. Baixe uma cópia de segurança antes de sair.`);
        d.close();
      });
      d.addEventListener('close', () => { urls.liberar(); ok(salvo); });
    });
  };

  /* Visualizar cifra e partituras de uma música. */
  A.verMaterial = async (mus, aoEditar) => {
    const id = A.chaveMaterial(mus);
    const rec = await A.acervo.obter(id);
    if (!A.acervo.temMaterial(rec)) return aoEditar ? aoEditar() : A.editarMaterial(mus);
    const urls = A.urlsTemporarias(), imgs = [], pdfs = [];
    for (const a of rec.anexos || []) {
      const blob = await A.acervo.arquivo(a.id).catch(() => null); if (!blob) continue;
      (/^image\//.test(a.tipo) ? imgs : pdfs).push({ a, u: urls.de(a.id, blob) });
    }
    const d = A.janela({
      titulo: rec.titulo,
      corpo: `<p class="dica">${A.esc(rec.autor || '')}${rec.tom ? ` · Tom: <b>${A.esc(rec.tom)}</b>` : ''}</p>
        ${rec.cifra ? `<pre class="cifra-v">${A.cifraHTML(rec.cifra)}</pre>` : ''}
        ${imgs.length ? `<div class="partitura-v">${imgs.map(x => `<img src="${x.u}" alt="Partitura: ${A.esc(x.a.nome)}">`).join('')}</div>` : ''}
        ${pdfs.length ? `<div class="links">${pdfs.map(x => `<a href="${x.u}" target="_blank" rel="noopener" download="${A.esc(x.a.nome)}">${A.ico.partitura}${A.esc(x.a.nome)}</a>`).join('')}</div>` : ''}`,
      pe: `<button type="button" class="btn" data-a="editar">${A.ico.lapis}Editar</button><button type="button" class="btn pri" data-a="ok">Fechar</button>`
    });
    d.addEventListener('close', () => setTimeout(urls.liberar, 1000));
    d.querySelector('.jan-pe').addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      d.close(); if (a.dataset.a === 'editar') (aoEditar || (() => A.editarMaterial(mus)))();
    });
  };

  // ---------------------------------------------------------------- revelar ao rolar e boas-vindas
  document.addEventListener('DOMContentLoaded', () => {
    A.mostrarGrupo();
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach((e, i) => {
      if (e.isIntersecting) { setTimeout(() => e.target.classList.add('on'), i * 80); io.unobserve(e.target); }
    }), { threshold: .12 }) : null;
    document.querySelectorAll('.rev').forEach(el => io ? io.observe(el) : el.classList.add('on'));
  });
})();
