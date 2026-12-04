/* Funções compartilhadas pelas páginas do site do Ministério Angelorum. */
(function () {
  const A = (window.Angelorum = {});

  // Escapa texto vindo dos dados antes de entrar no HTML.
  A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  A.ico = {
    play: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg>',
    busca: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 1a5.5 5.5 0 014.38 8.83l3.65 3.64-1.06 1.06-3.64-3.65A5.5 5.5 0 116.5 1zm0 1.5a4 4 0 100 8 4 4 0 000-8z"/></svg>',
    mais: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z"/></svg>',
    copia: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h8a2 2 0 012 2v8h-2V3H5zM2 5h8a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V6a1 1 0 011-1zm1 2v6h6V7z"/></svg>'
  };

  A.MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  A.DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  A.ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];

  // Datas "AAAA-MM-DD" viram data local (nunca UTC, para não errar o dia à noite).
  A.data = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  A.hoje = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  A.diasAte = iso => Math.round((A.data(iso) - A.hoje()) / 864e5);
  A.ddmm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
  A.contagem = n => n > 1 ? `Faltam ${n} dias` : n === 1 ? 'É amanhã!' : n === 0 ? 'É hoje!' : 'Celebrada';

  // localStorage pode faltar ou falhar (modo privado, iframe): tudo protegido.
  A.ler = (k, padrao) => { try { const v = localStorage.getItem('ang-' + k); return v === null ? padrao : JSON.parse(v); } catch (e) { return padrao; } };
  A.gravar = (k, v) => { try { localStorage.setItem('ang-' + k, JSON.stringify(v)); } catch (e) {} };

  A.toast = msg => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(A._tt); A._tt = setTimeout(() => t.classList.remove('on'), 2200);
  };

  A.copiar = async (texto, ok) => {
    try { await navigator.clipboard.writeText(texto); A.toast(ok || 'Copiado!'); return true; }
    catch (e) { A.toast('Não deu para copiar automaticamente: selecione o texto e copie.'); return false; }
  };

  // Botões de link no estilo da documentação (▶ Ouvir / 🔍 Buscar no YouTube).
  A.links = (links, busca) => '<div class="links">' + links.map(([r, u]) =>
    `<a href="${A.esc(u)}" target="_blank" rel="noopener"${busca ? ' class="busca"' : ''}>${busca ? A.ico.busca : A.ico.play}${A.esc(r)}</a>`).join('') + '</div>';

  /* ---- rascunho do "Montar repertório" (guardado só neste navegador) ---- */
  A.MOMENTOS_PADRAO = ['Entrada', 'Ato Penitencial', 'Glória', 'Salmo', 'Aclamação ao Evangelho', 'Ofertório', 'Santo',
    'Doxologia', 'Pai Nosso', 'Cordeiro de Deus', 'Comunhão', 'Pós-Comunhão', 'Canto Final'];
  A.slotVazio = momento => ({ momento, titulo: '', autor: '', links: [], busca: false, talvez: false });
  A.rascunhoNovo = () => ({
    missa: { titulo: '', data: '', horario: '', chegada: '', local: '', cidade: '', tempo: '' },
    itens: A.MOMENTOS_PADRAO.map(A.slotVazio)
  });
  A.rascunho = () => A.ler('rascunho', null) || A.rascunhoNovo();
  A.salvarRascunho = r => A.gravar('rascunho', r);
  // Coloca uma música da biblioteca no primeiro espaço vazio do momento; se não houver, cria um novo.
  A.adicionarAoRascunho = (mus, momento) => {
    const r = A.rascunho();
    const slot = { momento, titulo: mus.titulo, autor: mus.autor, links: mus.links, busca: mus.busca, talvez: false };
    let i = r.itens.findIndex(s => s.momento === momento && !s.titulo);
    if (i < 0) {
      const ultimo = r.itens.map(s => s.momento).lastIndexOf(momento);
      i = ultimo >= 0 ? ultimo + 1 : r.itens.length;
      r.itens.splice(i, 0, slot);
    } else r.itens[i] = slot;
    A.salvarRascunho(r);
    return r;
  };

  A.linkBusca = (titulo, autor) => ['Buscar no YouTube', 'https://www.youtube.com/results?search_query=' + encodeURIComponent((titulo + ' ' + (autor || '')).trim()).replace(/%20/g, '+')];
})();
