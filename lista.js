/* Lista de compras do mês, em Finanças. db.listaCompras = [{ id, mes, nome, local, valor, feito }], na ordem em que foi adicionada. */
const LISTA_INICIO = '2027-01'; // a primeira lista
let listaMes = '', rascLista = {};
const mesBarra = m => `${mesNome(m, { month: 'long' })}/${m.slice(0, 4)}`;
const listaAtual = () => mesDe(hoje()) > LISTA_INICIO ? mesDe(hoje()) : LISTA_INICIO;
const itensLista = m => db.listaCompras.filter(i => i.mes === m);
const listaValida = d => (d.listaCompras || []).every(i => i && typeof i.id === 'string' && typeof i.nome === 'string' && /^\d{4}-\d\d$/.test(i.mes));
const fraseLista = () => { const m = listaAtual(), n = itensLista(m).filter(i => !i.feito).length, t = itensLista(m).length; return juntar(mesBarra(m), t && (n ? `${n} para comprar` : 'Tudo comprado')); };
const CENA_LISTA = `<svg viewBox="0 0 320 120" fill="none" aria-hidden="true"><path d="M30 104C8 54 70 10 134 22c44 8 68-20 112-6 50 16 64 56 44 88z" fill="#f8dcdc"/><path d="M20 110h280" stroke="#c9a3a3" stroke-width="3" stroke-linecap="round"/>
  <rect x="118" y="12" width="78" height="98" rx="8" fill="#b5673a"/><rect x="125" y="21" width="64" height="82" rx="3" fill="#fff"/><rect x="141" y="6" width="32" height="13" rx="5" fill="#4b4b5c"/><path d="M133 37l4 4 7-8M133 55l4 4 7-8M133 73l4 4 7-8" stroke="#1f9d61" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="138" cy="91" r="4" stroke="#8d8d9c" stroke-width="3"/><path d="M152 38h28M152 56h22M152 74h28M152 91h18" stroke="#b9c3d2" stroke-width="4" stroke-linecap="round"/>
  <path d="M62 34l32-6-10 40z" fill="#1f9d61"/><circle cx="66" cy="52" r="11" fill="#dc2f2f"/><path d="M80 24c10-6 18 0 14 10L84 62H72z" fill="#ffc24d"/><path d="M44 58h58l-5 52H49z" fill="#ff9f43"/><path d="M44 58h58l-1.500 12h-55z" fill="#e8822a"/><path d="M64 84a9 9 0 0 0 18 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <path d="M222 48h12l8 38h38l7-28h-49" stroke="#4b4b5c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M239 60h45l-6 24h-34z" fill="#2684d9"/><path d="M254 60l2 24M269 60l-2 24M241 72h41" stroke="#fff" stroke-width="2.500"/><circle cx="249" cy="101" r="7" fill="#dc2f2f"/><circle cx="273" cy="101" r="7" fill="#dc2f2f"/></svg>`;

const camposLista = i => `${campo('Nome do item', 'nome', i.nome, 'required maxlength="80" enterkeyhint="done" autocapitalize="sentences" placeholder="Ex.: Arroz"')}
  <div class="dupla">${campo('Local (opcional)', 'local', i.local, 'maxlength="60" enterkeyhint="done" placeholder="Ex.: Mercado"')}${campo('Valor (opcional)', 'valor', typeof i.valor === 'number' ? i.valor ? i.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '' : i.valor, 'inputmode="decimal" enterkeyhint="done" placeholder="Ex.: 25,90"')}</div>`;
function lerItemLista(f) {
  const nome = val(f, 'nome'), valor = val(f, 'valor') ? dinheiro(val(f, 'valor')) : 0;
  if (!nome) return erro('Escreva o nome do item.');
  if (valor === null) return erro('Confira o valor. Exemplo: 25,90');
  return { nome, local: val(f, 'local'), valor };
}
function telaLista() {
  listaMes ||= listaAtual();
  const l = itensLista(listaMes), falta = l.filter(i => !i.feito), total = somaReais(l.map(i => i.valor || 0)), sem = l.filter(i => !i.valor).length;
  return `${cabecalho('Lista de Compras', 'financas')}<div class="corpo"><nav class="troca-mes" aria-label="Mês da lista"><button data-act="lista-mes" data-n="-1" aria-label="Mês anterior"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b aria-live="polite">${mesBarra(listaMes)}</b><button data-act="lista-mes" data-n="1" aria-label="Próximo mês">${seta}</button></nav>
    <form class="quadro" id="form-lista">${camposLista(rascLista)}<button class="botao">Salvar na lista</button></form>
    ${l.length ? `<div class="titulo"><h2>${falta.length ? `${falta.length} para comprar` : 'Tudo comprado'}</h2><span class="de-lista">${l.length} ${l.length === 1 ? 'item' : 'itens'}</span></div>
    <ol class="lista itens-lista">${l.map((i, n) => `<li class="${i.feito ? 'feito' : ''}"><button class="linha" data-act="lista-editar" data-id="${esc(i.id)}"><i>${n + 1}</i><span class="txt"><b>${esc(i.nome)}</b>${i.local ? `<small>${esc(i.local)}</small>` : ''}</span>${i.valor ? `<span class="valor">${reais(i.valor)}</span>` : ''}</button><button class="tique" data-act="lista-feito" data-id="${esc(i.id)}" aria-pressed="${!!i.feito}" aria-label="Comprado: ${esc(i.nome)}"><span class="marca">${icone('ok')}</span></button></li>`).join('')}</ol>
    ${total ? `<div class="soma-lista"><span>Total da lista${sem ? `<small>${sem} ${sem === 1 ? 'item sem valor' : 'itens sem valor'}</small>` : ''}</span><b>${reais(total)}</b></div>` : ''}
    <p class="dica">Toque no círculo quando comprar. Toque no nome para mudar ou apagar.</p>` : `<div class="cena-fin">${CENA_LISTA}</div><p class="vazio">A lista de ${mesBarra(listaMes).toLowerCase()} está vazia. Escreva o primeiro item acima.</p>`}</div>`;
}
function salvarItemLista(f) {
  const x = lerItemLista(f); if (!x) return;
  db.listaCompras.push({ id: novoId(), mes: listaMes, ...x }); rascLista = {}; salvar(); desenhar(); avisar(`${x.nome}: salvo na lista.`);
  $('#form-lista [name=nome]')?.focus({ preventScroll: true }); // pronto para o próximo item
}
document.addEventListener('input', e => { if (e.target.form?.id === 'form-lista') rascLista[e.target.name] = e.target.value; });
const itemLista = b => db.listaCompras.find(i => i.id === b.dataset.id);
const ACOES_LISTA = {
  'lista-mes': b => { const n = b.dataset.n; listaMes = mesMais(listaMes, Number(n)); desenhar(); $(`[data-act=lista-mes][data-n="${n}"]`)?.focus({ preventScroll: true }); },
  'lista-feito': b => { const i = itemLista(b); i.feito = !i.feito; salvar(); desenhar(); $(`[data-act=lista-feito][data-id="${i.id}"]`)?.focus({ preventScroll: true }); },
  'lista-editar': b => {
    const i = itemLista(b);
    abrir('Editar item', camposLista(i), f => { const x = lerItemLista(f); if (!x) return false; Object.assign(i, x); }, remover('listaCompras', i));
  }
};
