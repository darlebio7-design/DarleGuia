/* Notícias: lê a edição montada a cada 12 horas pelo robô em .github/noticias e guarda a última para ler sem internet.
   Fica fora de db e do backup, porque pode ser baixada de novo. */
const NOTICIAS_URL = 'https://raw.githubusercontent.com/darlebio7-design/DarleGuia/noticias/noticias.json';
const CHAVE_NOTICIAS = 'darleguia-noticias';
const ASSUNTOS = {
  ciencia: ['Ciência', '#2476c4', '<path d="M26 8h12M28 8v16L13 50a6 6 0 0 0 5 8h28a6 6 0 0 0 5-8L36 24V8" /><path d="M20 42h24"/><circle cx="29" cy="50" r="1.500"/><circle cx="38" cy="48" r="1.500"/>'],
  academico: ['Mundo acadêmico', '#7a45c4', '<path d="M4 24l28-13 28 13-28 13z"/><path d="M15 30v14c0 4 8 8 17 8s17-4 17-8V30M55 27v17"/>'],
  saude: ['Saúde', '#17804f', '<path d="M32 55S8 41 8 24a12.500 12.500 0 0 1 24-5 12.500 12.500 0 0 1 24 5c0 17-24 31-24 31z"/><path d="M14 32h9l4-8 7 15 4-7h12"/>'],
  concursos: ['Concursos públicos', '#b8540b', '<rect x="12" y="10" width="40" height="48" rx="5"/><path d="M24 6h16v9H24zM20 28l3 3 5-6M20 43l3 3 5-6M34 29h11M34 44h11"/>'],
  educacao: ['Educação', '#0b7c8a', '<path d="M32 16C26 11 17 10 6 11v38c11-1 20 0 26 5 6-5 15-6 26-5V11c-11-1-20 0-26 5zM32 16v38"/>'],
  jogos: ['Jogos', '#c2307a', '<path d="M20 18h24c9 0 14 9 14 21 0 11-9 12-14 4l-2-3H22l-2 3c-5 8-14 7-14-4 0-12 5-21 14-21z"/><path d="M20 25v9M15.500 29.500h9"/><circle cx="41" cy="26" r="1.500"/><circle cx="46" cy="32" r="1.500"/>']
};
let jornal = { edicoes: [], visto: '' }, baixando = false, ultimaBusca = 0, falhaNoticias = false;
const linkSeguro = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u);
function limparEdicoes(d) {
  return (Array.isArray(d?.edicoes) ? d.edicoes : []).filter(e => e && !isNaN(Date.parse(e.quando)) && Array.isArray(e.noticias))
    .map(e => ({ quando: e.quando, noticias: e.noticias.filter(n => n && typeof n.titulo === 'string' && linkSeguro(n.link) && ASSUNTOS[n.assunto]) })).filter(e => e.noticias.length).slice(0, 14);
}
try { const g = JSON.parse(localStorage.getItem(CHAVE_NOTICIAS)); if (g) jornal = { edicoes: limparEdicoes(g), visto: String(g.visto || '') }; } catch { /* busca de novo */ }
const guardarJornal = () => { try { localStorage.setItem(CHAVE_NOTICIAS, JSON.stringify(jornal)); } catch { /* sem espaço: lê só com internet */ } };
const naTelaNoticias = () => location.hash.slice(1).split('/')[0] === 'noticias';

async function buscarNoticias(forcar) {
  if (baixando || (!forcar && Date.now() - ultimaBusca < 10 * 6e4)) return;
  const antes = JSON.stringify([jornal.edicoes, falhaNoticias, !jornal.edicoes.length]);
  baixando = true; ultimaBusca = Date.now(); if (forcar) desenhar();
  const corta = new AbortController(), t = setTimeout(() => corta.abort(), 15000);
  try {
    if (!navigator.onLine) throw new Error('sem internet');
    const r = await fetch(NOTICIAS_URL, { cache: 'no-store', signal: corta.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error(r.status);
    const edicoes = limparEdicoes(await r.json()); if (!edicoes.length) throw new Error('vazio');
    falhaNoticias = false; jornal.edicoes = edicoes; guardarJornal();
  } catch { falhaNoticias = true; ultimaBusca = Date.now() - 9 * 6e4; } // tenta de novo em 1 minuto
  clearTimeout(t); baixando = false;
  const tela = location.hash.slice(1).split('/')[0];
  const mudou = forcar || !jornal.edicoes.length || antes !== JSON.stringify([jornal.edicoes, falhaNoticias, !jornal.edicoes.length]);
  if (mudou && !folha.open && (tela === 'noticias' || !tela)) desenhar();
}
const novasNoticias = () => { const e = jornal.edicoes[0]; return e && e.quando !== jornal.visto ? e.noticias.length : 0; };
const horaEdicao = q => { const d = new Date(q), n = diasEntre(iso(d), hoje()), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return `${n === 0 ? 'Hoje' : n === 1 ? 'Ontem' : curta(iso(d))}, ${h}`; };
function haQuanto(q) {
  const m = Math.max(0, Math.round((Date.now() - new Date(q)) / 6e4));
  return m < 60 ? `há ${Math.max(1, m)} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : m < 2880 ? 'há 1 dia' : `há ${Math.floor(m / 1440)} dias`;
}
function cartaoNoticia(n, destaque) {
  const [nome, cor, des] = ASSUNTOS[n.assunto];
  return `<a class="noticia ${destaque ? 'manchete' : ''}" style="--a:${cor}" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer"><span class="foto-nt"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${des}</svg>${linkSeguro(n.imagem) ? `<img src="${esc(n.imagem)}" alt="" referrerpolicy="no-referrer" ${destaque ? '' : 'loading="lazy"'} data-nt>` : ''}</span>
    <span class="txt-nt"><span class="selo-nt">${nome}</span><b>${esc(n.titulo)}</b>${destaque && n.resumo ? `<span class="resumo-nt">${esc(n.resumo)}</span>` : ''}<small>${esc(juntar(n.fonte, isNaN(Date.parse(n.data)) ? '' : haQuanto(n.data)))}</small></span></a>`;
}
function telaNoticias() {
  const [e, ...antes] = jornal.edicoes;
  if (e && jornal.visto !== e.quando) { jornal.visto = e.quando; guardarJornal(); }
  buscarNoticias();
  const velha = e && Date.now() - new Date(e.quando) > 18 * 36e5;
  return `${cabecalho('Notícias')}<div class="corpo">${e ? `<div class="titulo"><h2>Edição de ${horaEdicao(e.quando).replace(/^[HO]/, c => c.toLowerCase())}</h2><button class="link" data-act="atualizar-noticias" ${baixando ? 'disabled' : ''}>${baixando ? 'Buscando…' : 'Atualizar'}</button></div>
    ${falhaNoticias ? '<p class="dica aviso-nt">Sem conexão agora. Esta é a última edição guardada.</p>' : velha ? '<p class="dica aviso-nt">A próxima edição está atrasada. Tente de novo mais tarde.</p>' : ''}
    <div class="noticias">${e.noticias.map((n, i) => cartaoNoticia(n, i === 0)).join('')}</div>
    <p class="dica">Cinco notícias novas a cada 12 horas, por volta das 7h e das 19h. Toque em uma para ler no site de origem, com internet.</p>
    ${antes.length ? `<section class="antigas"><h2>Edições anteriores</h2>${antes.map(a => `<details class="quadro"><summary>${horaEdicao(a.quando)}</summary>${a.noticias.map(n => cartaoNoticia(n)).join('')}</details>`).join('')}</section>` : ''}`
    : `<p class="vazio">${baixando ? 'Buscando as notícias…' : 'Não consegui buscar as notícias. Confira a internet e tente de novo.'}</p>${baixando ? '' : '<button class="botao" data-act="atualizar-noticias">Tentar de novo</button>'}`}</div>`;
}
// Imagem que não carrega dá lugar ao desenho do assunto.
document.addEventListener('error', e => { if (e.target.matches?.('img[data-nt]')) e.target.remove(); }, true);
addEventListener('online', () => { ultimaBusca = 0; buscarNoticias(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) buscarNoticias(); });
const ACOES_NOTICIAS = { 'atualizar-noticias': async () => { const antes = jornal.edicoes[0]?.quando; await buscarNoticias(true); avisar(falhaNoticias ? 'Sem conexão com a internet.' : jornal.edicoes[0]?.quando === antes ? 'Você já está na edição mais recente.' : 'Edição nova.'); } };
