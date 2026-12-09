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
  A.gravar = (k, v) => { try { localStorage.setItem('cantai-' + k, JSON.stringify(v)); } catch (e) {} };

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
  A.links = (links, busca) => (links || []).map(([r, u]) =>
    `<a href="${A.esc(u)}" target="_blank" rel="noopener"${busca ? ' class="busca"' : ''}>${busca ? A.ico.busca : A.ico.play}${A.esc(r)}</a>`).join('');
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

  // ---------------------------------------------------------------- rascunho do Montar repertório
  A.MOMENTOS_PADRAO = ['Entrada', 'Ato Penitencial', 'Glória', 'Salmo', 'Aclamação ao Evangelho', 'Ofertório', 'Santo',
    'Doxologia', 'Pai Nosso', 'Cordeiro de Deus', 'Comunhão', 'Pós-Comunhão', 'Canto Final'];
  A.slotVazio = momento => ({ momento, titulo: '', autor: '', links: [], busca: false, talvez: false, mat: '' });
  A.rascunhoNovo = () => ({
    id: '', missa: { grupo: A.perfil().grupo || '', titulo: '', data: '', horario: '', chegada: '', local: '', cidade: A.perfil().cidade || '', tempo: '' },
    itens: A.MOMENTOS_PADRAO.map(A.slotVazio), pdf: { simbolo: 'cantai', cabecalho: 'Repertório da Santa Missa' }
  });
  A.rascunho = () => { const r = A.ler('rascunho', null) || A.rascunhoNovo(); r.pdf = r.pdf || { simbolo: 'cantai', cabecalho: 'Repertório da Santa Missa' }; return r; };
  A.salvarRascunho = r => A.gravar('rascunho', r);
  A.chaveMaterial = mus => mus.mat || mus.id && String(mus.id).startsWith('u:') && mus.id || 'b:' + A.chave(mus.titulo);
  A.adicionarAoRascunho = (mus, momento) => {
    const r = A.rascunho();
    const slot = { momento, titulo: mus.titulo, autor: mus.autor, links: mus.links || [], busca: !!mus.busca, talvez: false, mat: A.chaveMaterial(mus) };
    let i = r.itens.findIndex(s => s.momento === momento && !s.titulo);
    if (i < 0) { const u = r.itens.map(s => s.momento).lastIndexOf(momento); i = u >= 0 ? u + 1 : r.itens.length; r.itens.splice(i, 0, slot); }
    else r.itens[i] = slot;
    A.salvarRascunho(r);
    return r;
  };
  // repertórios salvos pelo usuário (aparecem em Missas do mês)
  A.meusRepertorios = () => A.ler('repertorios', []);
  A.salvarRepertorio = r => {
    const lista = A.meusRepertorios(); if (!r.id) r.id = A.uid();
    r.salvo = new Date().toISOString();
    const i = lista.findIndex(x => x.id === r.id); i >= 0 ? lista[i] = JSON.parse(JSON.stringify(r)) : lista.push(JSON.parse(JSON.stringify(r)));
    A.gravar('repertorios', lista); return r;
  };
  A.apagarRepertorio = id => A.gravar('repertorios', A.meusRepertorios().filter(x => x.id !== id));

  // ---------------------------------------------------------------- acervo (IndexedDB)
  let _db = null, _mem = null;
  function abrir() {
    if (_db || _mem) return Promise.resolve();
    return new Promise(ok => {
      let req;
      try { req = indexedDB.open('cantai', 1); } catch (e) { _mem = { musicas: new Map(), arquivos: new Map() }; return ok(); }
      req.onupgradeneeded = () => { const db = req.result; db.createObjectStore('musicas', { keyPath: 'id' }); db.createObjectStore('arquivos', { keyPath: 'id' }); };
      req.onsuccess = () => { _db = req.result; ok(); };
      req.onerror = () => { _mem = { musicas: new Map(), arquivos: new Map() }; ok(); };
    });
  }
  function op(store, modo, fn) {
    return abrir().then(() => new Promise((ok, erro) => {
      if (_mem) { const m = _mem[store]; return ok(fn({ get: k => m.get(k), put: v => m.set(v.id, v), delete: k => m.delete(k), getAll: () => [...m.values()] }, true)); }
      const tx = _db.transaction(store, modo), st = tx.objectStore(store);
      const r = fn(st, false);
      if (r && 'onsuccess' in r) { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); }
      else { tx.oncomplete = () => ok(r); tx.onerror = () => erro(tx.error); }
    }));
  }
  A.acervo = {
    listar: () => op('musicas', 'readonly', st => st.getAll()),
    obter: id => op('musicas', 'readonly', st => st.get(id)),
    salvar: rec => { rec.atualizada = new Date().toISOString(); return op('musicas', 'readwrite', st => st.put(rec)).then(() => rec); },
    remover: async id => {
      const rec = await A.acervo.obter(id);
      for (const a of (rec && rec.anexos) || []) await op('arquivos', 'readwrite', st => st.delete(a.id));
      return op('musicas', 'readwrite', st => st.delete(id));
    },
    arquivo: id => op('arquivos', 'readonly', st => st.get(id)).then(r => r && r.blob),
    guardarArquivo: async file => {
      const meta = { id: 'f:' + A.uid(), nome: file.name, tipo: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'image/*'), tam: file.size };
      await op('arquivos', 'readwrite', st => st.put({ id: meta.id, blob: file }));
      return meta;
    },
    guardarArquivoComo: (id, blob) => op('arquivos', 'readwrite', st => st.put({ id, blob })),
    apagarArquivo: id => op('arquivos', 'readwrite', st => st.delete(id)),
    temMaterial: rec => !!(rec && ((rec.cifra && rec.cifra.trim()) || (rec.anexos && rec.anexos.length)))
  };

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

  const urls = new Set();
  const urlDe = blob => { const u = URL.createObjectURL(blob); urls.add(u); return u; };
  addEventListener('pagehide', () => urls.forEach(u => URL.revokeObjectURL(u)));

  async function miniAnexo(meta) {
    const blob = await A.acervo.arquivo(meta.id);
    const vis = blob && /^image\//.test(meta.tipo) ? `<img src="${urlDe(blob)}" alt="">` : `<span class="pdf">PDF</span>`;
    return `<div class="anexo" data-id="${A.esc(meta.id)}">${vis}<span class="nm">${A.esc(meta.nome)}</span>
      <button type="button" class="tira" aria-label="Remover ${A.esc(meta.nome)}">${A.ico.fechar}</button></div>`;
  }

  /* Editor de cifra e partitura.
     mus: { id?, titulo, autor, momentos?, tempos?, links? } — id "b:…" (música da biblioteca) ou "u:…" (do usuário).
     opcoes.nova: cria uma música do usuário (mostra os campos de título, autor e momentos). */
  A.editarMaterial = async (mus, opcoes = {}) => {
    const cfg = A.config || { momentos: A.MOMENTOS_PADRAO, tempos: [] };
    const id = mus.id || (opcoes.nova ? 'u:' + A.uid() : 'b:' + A.chave(mus.titulo));
    const rec = Object.assign({ id, titulo: mus.titulo || '', autor: mus.autor || '', momentos: mus.momentos || [], tempos: mus.tempos || [],
      links: mus.links || [], cifra: '', tom: '', anexos: [], propria: id.startsWith('u:') }, await A.acervo.obter(id) || {});
    const propria = rec.propria;
    const chips = (lista, sel, nome) => lista.map(x => `<label class="tog" style="min-height:36px"><input type="checkbox" name="${nome}" value="${A.esc(x)}"${sel.includes(x) ? ' checked' : ''}>${A.esc(x)}</label>`).join('');
    const d = A.janela({
      titulo: opcoes.nova ? 'Nova música' : rec.titulo,
      corpo: `
        ${propria ? `<div class="grade2">
          <label class="f">Título<input name="titulo" value="${A.esc(rec.titulo)}" required></label>
          <label class="f">Autor / intérprete<input name="autor" value="${A.esc(rec.autor)}"></label>
          <label class="f l2">Link para ouvir (YouTube, Instagram…)<input name="link" type="url" value="${A.esc((rec.links[0] || [])[1] || '')}" placeholder="https://…"></label>
          <details class="l2"${opcoes.nova ? ' open' : ''}><summary class="mo" style="cursor:pointer;min-height:36px">Momentos e tempos litúrgicos</summary>
            <div style="display:flex;flex-wrap:wrap;gap:0 14px">${chips(cfg.momentos, rec.momentos, 'mom')}</div>
            <div style="display:flex;flex-wrap:wrap;gap:0 14px;margin-top:6px">${chips(cfg.tempos, rec.tempos, 'tem')}</div></details>
        </div>` : `<p class="dica">${A.esc(rec.autor)} · a cifra e a partitura ficam guardadas no seu acervo, neste navegador.</p>`}
        <div class="abas" role="tablist"><button type="button" role="tab" aria-selected="true" data-aba="cifra">Cifra</button><button type="button" role="tab" aria-selected="false" data-aba="part">Partitura ${rec.anexos.length ? `(${rec.anexos.length})` : ''}</button></div>
        <section data-painel="cifra" style="display:grid;gap:10px">
          <label class="f" style="max-width:220px">Tom<input name="tom" value="${A.esc(rec.tom)}" placeholder="Ex.: G, Am, D"></label>
          <div class="grade2">
            <label class="f">Cifra (acordes na linha de cima, letra embaixo)<textarea class="cifra" name="cifra" spellcheck="false" placeholder="[Intro] Am  E&#10;&#10;Am           Em  Am&#10;Deus de amor, nós te adoramos">${A.esc(rec.cifra)}</textarea></label>
            <div class="f">Prévia<pre class="cifra-v" id="pv"></pre></div>
          </div>
          <p class="dica cifra-dica">Dica: escreva os acordes alinhados sobre as sílabas. Linhas como <code>[Refrão]</code> ou <code>Intro: G D</code> viram títulos de parte. Use fonte de largura fixa ao colar de outro site.</p>
        </section>
        <section data-painel="part" hidden style="display:grid;gap:12px">
          <label class="soltar" id="solta">${A.ico.partitura} <b>Escolher partituras</b> — imagens (JPG, PNG) ou PDF. Pode soltar os arquivos aqui.<input type="file" accept="image/*,application/pdf" multiple></label>
          <div class="anexos" id="anx"></div>
        </section>`,
      pe: `${propria && !opcoes.nova ? `<button type="button" class="btn ghost sm" data-a="apagar" style="margin-right:auto;color:var(--rubrica)">Apagar música</button>` : ''}
           <button type="button" class="btn ghost" data-a="cancelar">Cancelar</button><button type="button" class="btn pri" data-a="salvar">Salvar no acervo</button>`
    });
    const q = s => d.querySelector(s);
    const pv = q('#pv'), ta = q('textarea[name=cifra]');
    const atualizar = () => { pv.innerHTML = A.cifraHTML(ta.value); };
    ta.addEventListener('input', atualizar); atualizar();
    ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); atualizar(); } });
    d.querySelectorAll('[role=tab]').forEach(b => b.addEventListener('click', () => {
      d.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b));
      d.querySelectorAll('[data-painel]').forEach(p => p.hidden = p.dataset.painel !== b.dataset.aba);
    }));
    if (opcoes.aba === 'part') d.querySelector('[data-aba=part]').click();
    const anexos = [...rec.anexos], novos = [], removidos = [];
    const desenhar = async () => { q('#anx').innerHTML = (await Promise.all(anexos.map(miniAnexo))).join('') || '<p class="dica">Nenhuma partitura ainda.</p>'; };
    desenhar();
    const receber = async files => {
      for (const f of files) {
        if (!/^image\/|application\/pdf/.test(f.type) && !/\.(pdf|png|jpe?g|webp|gif)$/i.test(f.name)) { A.toast(`"${f.name}" não é imagem nem PDF`); continue; }
        if (f.size > 25e6) { A.toast(`"${f.name}" passa de 25 MB`); continue; }
        const meta = await A.acervo.guardarArquivo(f); anexos.push(meta); novos.push(meta.id);
      }
      desenhar();
    };
    const solta = q('#solta');
    solta.querySelector('input').addEventListener('change', e => receber([...e.target.files]));
    ['dragover', 'dragenter'].forEach(ev => solta.addEventListener(ev, e => { e.preventDefault(); solta.classList.add('sobre'); }));
    ['dragleave', 'drop'].forEach(ev => solta.addEventListener(ev, () => solta.classList.remove('sobre')));
    solta.addEventListener('drop', e => { e.preventDefault(); receber([...e.dataTransfer.files]); });
    q('#anx').addEventListener('click', e => {
      const b = e.target.closest('.tira'); if (!b) return;
      const id_ = b.closest('.anexo').dataset.id, i = anexos.findIndex(a => a.id === id_);
      if (i >= 0) { removidos.push(anexos[i].id); anexos.splice(i, 1); desenhar(); }
    });
    return new Promise(ok => {
      let salvo = null;
      d.querySelector('.jan-pe').addEventListener('click', async e => {
        const a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'cancelar') return d.close();
        if (a.dataset.a === 'apagar') {
          if (a.dataset.ok !== '1') { a.dataset.ok = '1'; a.textContent = 'Toque de novo para apagar'; return; }
          await A.acervo.remover(rec.id); salvo = { apagada: true, id: rec.id }; A.toast('Música apagada do acervo'); return d.close();
        }
        if (propria) {
          const t = q('input[name=titulo]').value.trim(); if (!t) { q('input[name=titulo]').focus(); return A.toast('Dê um título à música'); }
          rec.titulo = t; rec.autor = q('input[name=autor]').value.trim();
          const l = q('input[name=link]').value.trim(); rec.links = l ? [['Ouvir', l]] : [];
          rec.momentos = [...d.querySelectorAll('input[name=mom]:checked')].map(x => x.value);
          rec.tempos = [...d.querySelectorAll('input[name=tem]:checked')].map(x => x.value);
        }
        rec.cifra = ta.value.replace(/\s+$/, ''); rec.tom = q('input[name=tom]').value.trim(); rec.anexos = anexos;
        for (const r of removidos) await A.acervo.apagarArquivo(r);
        salvo = await A.acervo.salvar(rec); A.toast(`"${rec.titulo}" salva no seu acervo`); d.close();
      });
      d.addEventListener('close', async () => { if (!salvo) for (const n of novos) await A.acervo.apagarArquivo(n); ok(salvo); });
    });
  };

  /* Visualizar cifra e partituras de uma música. */
  A.verMaterial = async (mus, aoEditar) => {
    const id = A.chaveMaterial(mus);
    const rec = await A.acervo.obter(id);
    if (!A.acervo.temMaterial(rec)) return aoEditar ? aoEditar() : A.editarMaterial(mus);
    const imgs = [], pdfs = [];
    for (const a of rec.anexos || []) {
      const blob = await A.acervo.arquivo(a.id); if (!blob) continue;
      (/^image\//.test(a.tipo) ? imgs : pdfs).push({ a, u: urlDe(blob) });
    }
    const d = A.janela({
      titulo: rec.titulo,
      corpo: `<p class="dica">${A.esc(rec.autor || '')}${rec.tom ? ` · Tom: <b>${A.esc(rec.tom)}</b>` : ''}</p>
        ${rec.cifra ? `<pre class="cifra-v">${A.cifraHTML(rec.cifra)}</pre>` : ''}
        ${imgs.length ? `<div class="partitura-v">${imgs.map(x => `<img src="${x.u}" alt="Partitura: ${A.esc(x.a.nome)}">`).join('')}</div>` : ''}
        ${pdfs.length ? `<div class="links">${pdfs.map(x => `<a href="${x.u}" target="_blank" rel="noopener" download="${A.esc(x.a.nome)}">${A.ico.partitura}${A.esc(x.a.nome)}</a>`).join('')}</div>` : ''}`,
      pe: `<button type="button" class="btn" data-a="editar">${A.ico.lapis}Editar</button><button type="button" class="btn pri" data-a="ok">Fechar</button>`
    });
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
