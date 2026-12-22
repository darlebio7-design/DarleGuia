'use strict';
/* ---------- dados (ficam só neste aparelho) ---------- */
const CHAVE = 'darleguia';
const VAZIO = { versao: 1, treinos: [], cardios: [], itens: [], ciclos: [], feitos: {} };

function valido(d) {
  return d && typeof d === 'object' && ['treinos', 'cardios', 'itens', 'ciclos'].every(k => Array.isArray(d[k])) &&
    d.feitos && typeof d.feitos === 'object' && (d.ocultos === undefined || Array.isArray(d.ocultos)) &&
    d.treinos.every(t => Array.isArray(t.dias) && Array.isArray(t.exercicios)) &&
    d.itens.every(i => Array.isArray(i.dias) && Array.isArray(i.horarios));
}
let db = structuredClone(VAZIO);
try {
  const lido = JSON.parse(localStorage.getItem(CHAVE));
  if (valido(lido)) db = lido;
  else if (lido) localStorage.setItem(CHAVE + '-copia', JSON.stringify(lido));
} catch { /* começa vazio */ }

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(db)); }
  catch { avisar('Não foi possível salvar: sem espaço no aparelho.'); }
}

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const somar = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const hoje = () => iso(new Date());
const agora = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const diasEntre = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5);
const curta = s => deIso(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diasTexto = d => d.length === 7 ? 'todos os dias' : d.length ? d.map(n => SEM[n]).join(', ') : 'sem dia fixo';
const juntar = (...a) => a.filter(Boolean).join(' · ');

const TRACOS = {
  saude: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  mercado: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="19.5" r="1"/><circle cx="16" cy="19.5" r="1"/>',
  filmes: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  musicas: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  ok: '<path d="M5 12.5l5 5 9-11"/>'
};
const icone = n => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${TRACOS[n]}</svg>`;

let timer;
function avisar(t) {
  const a = $('#aviso'); a.textContent = t; a.classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => a.classList.remove('on'), 3500);
}

/* ---------- regras ---------- */
const cicloAtivo = (c, dia) => dia >= c.inicio && (!c.fim || dia <= c.fim);

function itemVale(i, dia) {
  if (i.pausado || dia < i.desde || !i.dias.includes(deIso(dia).getDay())) return false;
  if (!i.ciclo) return true;
  const c = db.ciclos.find(c => c.id === i.ciclo);
  return !!c && cicloAtivo(c, dia);
}
const doses = dia => db.itens.filter(i => itemVale(i, dia))
  .flatMap(i => i.horarios.map(h => ({ i, h, chave: `${i.id}@${h}` })))
  .sort((a, b) => a.h.localeCompare(b.h));
const treinosDo = dia => db.treinos.filter(t => dia >= t.desde && t.dias.includes(deIso(dia).getDay()));
const feito = (dia, ch) => db.feitos[dia]?.[ch];
const chaveEx = (t, e) => `ex:${t.id}:${e.id}`;
const tarefas = dia => [...doses(dia).map(d => d.chave), ...treinosDo(dia).flatMap(t => t.exercicios.map(e => chaveEx(t, e)))];

/* ---------- telas ---------- */
let diaSel = hoje(), diaVisto = hoje();
const ABAS = [['hoje', 'Hoje'], ['treinos', 'Treinos'], ['cardio', 'Cardio'], ['med', 'Medicamentos'], ['sup', 'Suplementos'], ['ciclos', 'Ciclos']];

const TOPICOS = [['saude', 'Saúde'], ['agenda', 'Agenda'], ['mercado', 'Supermercado'], ['filmes', 'Filmes e séries'], ['musicas', 'Músicas']];
const PRONTOS = { saude: 'saude/hoje' };
const visiveis = () => TOPICOS.filter(([k]) => !(db.ocultos || []).includes(k));
const pendentes = () => tarefas(hoje()).filter(c => !feito(hoje(), c)).length;
const saudacao = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite'; };
const cabecalho = (titulo, abaixo = '', volta = true) => `<header class="cab">${volta ? '<button class="volta" data-ir="" aria-label="Voltar ao menu"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' : ''}<h1>${titulo}</h1>${abaixo}</header>`;

function telaInicio(aba) {
  const n = pendentes();
  const nome = db.nome ? `<p>${saudacao()}, ${esc(db.nome)}</p>` : `<button class="nome" data-act="nome">${saudacao()}! Toque para pôr seu nome</button>`;
  const ts = visiveis();
  const grade = ts.map(([k, t]) => PRONTOS[k]
    ? `<button data-ir="${PRONTOS[k]}">${icone(k)}<b>${t}</b><span>${n ? `${n} para hoje` : 'Tudo em dia'}</span></button>`
    : `<button disabled>${icone(k)}<b>${t}</b><span>Em breve</span></button>`).join('') + (ts.length % 2 ? '<div></div>' : '');
  return `${cabecalho('Darleguia', nome, false)}<div class="corpo">
  <nav class="duo" aria-label="Página inicial"><button data-ir="" aria-current="${!aba}">Menu</button><button data-ir="hoje" aria-current="${!!aba}">Hoje</button></nav>
  ${aba ? abaHoje() : `<nav class="menu" aria-label="Tópicos">${grade}</nav>`}</div>`;
}

function telaSaude(aba) {
  const corpo = { hoje: abaHoje, treinos: abaTreinos, cardio: abaCardio, med: () => abaItens('med'), sup: () => abaItens('sup'), ciclos: abaCiclos }[aba];
  return `${cabecalho('Saúde')}<div class="corpo">
  <nav class="abas" aria-label="Seções de saúde">${ABAS.map(([k, n]) => `<button data-ir="saude/${k}" aria-current="${k === aba}">${n}</button>`).join('')}</nav>${corpo()}</div>`;
}

const marcar = (dia, chave, nome, sub, antes = '') =>
  `<button class="linha" data-act="marcar" data-chave="${esc(chave)}" aria-pressed="${!!feito(dia, chave)}">${antes}<span class="txt"><b>${esc(nome)}</b>${sub}</span><span class="marca">${icone('ok')}</span></button>`;

function abaHoje() {
  const h = hoje(), dia = diaSel;
  const faixa = [-6, -5, -4, -3, -2, -1, 0].map(n => {
    const d = iso(somar(new Date(), n)), t = tarefas(d), f = t.filter(c => feito(d, c)).length;
    const estado = t.length && f === t.length ? 'tudo' : f ? 'parte' : '';
    const fala = `${deIso(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' })}, ${f} de ${t.length} feitos`;
    return `<button class="${estado}" data-act="dia" data-dia="${d}" aria-pressed="${d === dia}" aria-label="${fala}">${SEM[deIso(d).getDay()]}<b>${deIso(d).getDate()}</b><i></i></button>`;
  }).join('');
  const ds = doses(dia).map(({ i, h: hr, chave }) => {
    const f = feito(dia, chave), atraso = !f && (dia < h || hr < agora());
    const sub = f ? `<small>Tomado${f === true ? '' : ' às ' + esc(f)}</small>` : `<small>${esc(i.dose)}${atraso ? `${i.dose ? ' · ' : ''}<span class="atraso">não marcado</span>` : ''}</small>`;
    return marcar(dia, chave, i.nome, sub, `<span class="hora">${esc(hr)}</span>`);
  }).join('');
  const ts = treinosDo(dia).map(t => `<section><h2>Treino: ${esc(t.nome)}</h2>${t.exercicios.length
    ? `<div class="lista">${t.exercicios.map(e => marcar(dia, chaveEx(t, e), e.nome, `<small>${esc(detEx(e))}</small>`)).join('')}</div>`
    : '<p class="vazio">Este treino ainda não tem exercícios.</p>'}</section>`).join('');
  const cs = db.cardios.filter(c => c.data === dia);
  const ciclos = db.ciclos.filter(c => cicloAtivo(c, dia));
  return `<div class="dias">${faixa}</div>
  <section><h2>Medicamentos e suplementos</h2>${ds ? `<div class="lista">${ds}</div>` : '<p class="vazio">Nada para tomar neste dia. Cadastre nas abas Medicamentos e Suplementos.</p>'}</section>
  ${ts || '<section><h2>Treino</h2><p class="vazio">Nenhum treino neste dia. Monte os seus na aba Treinos.</p></section>'}
  <section><h2>Cardio</h2>${cs.length ? `<div class="lista">${cs.map(linhaCardio).join('')}</div>` : ''}<button class="botao claro" data-act="cardio">Registrar cardio</button></section>
  ${ciclos.length ? `<section><h2>Ciclos em andamento</h2><div class="lista">${ciclos.map(c => linhaCiclo(c, dia)).join('')}</div></section>` : ''}`;
}

const detEx = e => juntar(e.series && e.reps ? `${e.series} × ${e.reps}` : e.series ? `${e.series} séries` : e.reps && `${e.reps} repetições`, e.carga && `${e.carga} kg`);
const linha = (act, id, nome, sub, extra = '') => `<button class="linha" data-act="${act}" data-id="${esc(id)}"><span class="txt"><b>${esc(nome)}</b><small>${esc(sub)}</small>${extra}</span></button>`;

function abaTreinos() {
  return `<section>${db.treinos.length ? `<div class="lista">${db.treinos.map(t => linha('treino', t.id, t.nome, `${diasTexto(t.dias)} · ${t.exercicios.length} ${t.exercicios.length === 1 ? 'exercício' : 'exercícios'}`)).join('')}</div>`
    : '<p class="vazio">Crie seus treinos (A, B, C ou por grupo muscular) e escolha os dias da semana. Eles aparecem em Hoje no dia certo.</p>'}
    <button class="botao" data-act="treino">Novo treino</button></section>`;
}

const linhaCardio = c => linha('cardio', c.id, c.tipo, juntar(curta(c.data), `${c.min} min`, c.km && `${String(c.km).replace('.', ',')} km`, c.obs));
function abaCardio() {
  const lista = [...db.cardios].sort((a, b) => b.data.localeCompare(a.data));
  const ini = iso(somar(new Date(), -6)), sete = lista.filter(c => c.data >= ini && c.data <= hoje());
  const min = sete.reduce((s, c) => s + Number(c.min), 0);
  return `<section>${lista.length ? `<h2>${min} min nos últimos 7 dias</h2><div class="lista">${lista.map(linhaCardio).join('')}</div>`
    : '<p class="vazio">Registre caminhada, corrida, bike ou o que fizer. O total da semana aparece aqui.</p>'}
    <button class="botao" data-act="cardio">Registrar cardio</button></section>`;
}

function abaItens(tipo) {
  const l = db.itens.filter(i => i.tipo === tipo), med = tipo === 'med';
  return `<section>${l.length ? `<div class="lista">${l.map(i => linha('item', i.id, i.nome, juntar(i.pausado && 'pausado', i.dose, i.horarios.join(', '), diasTexto(i.dias), db.ciclos.find(c => c.id === i.ciclo)?.nome))).join('')}</div>`
    : `<p class="vazio">Cadastre ${med ? 'o medicamento' : 'o suplemento'}, a dose e os horários. Ele aparece em Hoje para você marcar quando tomar.</p>`}
    <button class="botao" data-act="item" data-tipo="${tipo}">${med ? 'Novo medicamento' : 'Novo suplemento'}</button>
    ${l.some(i => !i.pausado) ? `<button class="botao claro" data-act="lembretes" data-tipo="${tipo}">Criar lembretes no Calendário</button>
    <p class="dica">Gera um arquivo com alarmes nos horários cadastrados, para abrir no Calendário do iPhone. Se mudar um horário aqui, ajuste lá também.</p>` : ''}</section>`;
}

function linhaCiclo(c, dia = hoje()) {
  const passou = diasEntre(c.inicio, dia), sem = Math.floor(passou / 7) + 1;
  const total = c.fim ? diasEntre(c.inicio, c.fim) + 1 : 0;
  const st = passou < 0 ? `começa em ${curta(c.inicio)}` : c.fim && dia > c.fim ? `encerrado em ${curta(c.fim)}`
    : juntar(`semana ${sem}${total ? ` de ${Math.ceil(total / 7)}` : ''}`, c.fim && `até ${curta(c.fim)}`);
  const pct = total ? Math.max(0, Math.min(100, (passou + 1) / total * 100)) : 0;
  return linha('ciclo', c.id, c.nome, st, total ? `<span class="barra" style="display:block"><i style="width:${pct}%"></i></span>` : '');
}
function abaCiclos() {
  const l = [...db.ciclos].sort((a, b) => b.inicio.localeCompare(a.inicio));
  return `<section>${l.length ? `<div class="lista">${l.map(c => linhaCiclo(c)).join('')}</div>`
    : '<p class="vazio">Um ciclo é um período com começo e fim. Ligue medicamentos e suplementos a ele, e eles só aparecem enquanto o ciclo estiver em andamento.</p>'}
    <button class="botao" data-act="ciclo">Novo ciclo</button></section>`;
}

function telaAjustes() {
  return `${cabecalho('Ajustes')}<div class="corpo">
  <section><h2>Seu nome</h2><div class="lista"><button class="linha" data-act="nome"><span class="txt"><b>${esc(db.nome || 'Colocar nome')}</b><small>Aparece na saudação da página inicial</small></span></button></div></section>
  <section><h2>Tópicos do menu</h2><div class="lista">${TOPICOS.map(([k, t]) => `<label class="linha chave"><span class="txt">${t}</span><input type="checkbox" data-topico="${k}" ${(db.ocultos || []).includes(k) ? '' : 'checked'}></label>`).join('')}</div></section>
  <section><h2>Backup</h2><p class="dica">Tudo o que você anota fica só neste aparelho. Apagar o app apaga os dados, então salve uma cópia de vez em quando no app Arquivos ou no iCloud.</p>
  <button class="botao" data-act="exportar">Salvar uma cópia</button>
  <button class="botao claro" data-act="importar">Restaurar uma cópia</button></section></div>`;
}

function desenhar() {
  const [tela, aba] = location.hash.slice(1).split('/');
  $('#app').innerHTML = tela === 'saude' ? telaSaude(ABAS.some(a => a[0] === aba) ? aba : 'hoje') : tela === 'ajustes' ? telaAjustes() : telaInicio(tela === 'hoje');
  const n = pendentes();
  $('#conta').textContent = n || '';
  $('#sino').setAttribute('aria-label', n ? `${n} pendentes hoje` : 'Nada pendente hoje');
  const abas = $('.abas'), atual = $('.abas [aria-current=true]');
  if (atual) abas.scrollLeft = atual.offsetLeft - (abas.clientWidth - atual.offsetWidth) / 2;
}

/* ---------- formulários ---------- */
const folha = $('#folha');
let aoSalvar, aoApagar;
function abrir(titulo, campos, salvarFn, apagarFn) {
  aoSalvar = salvarFn; aoApagar = apagarFn;
  folha.innerHTML = `<form method="dialog"><div class="folha-topo"><h2 id="folha-titulo">${titulo}</h2><button type="button" class="link" data-act="fechar">Cancelar</button></div>
    ${campos}<button class="botao">Salvar</button>${apagarFn ? '<button type="button" class="botao apagar" data-act="apagar">Apagar</button>' : ''}</form>`;
  if (!folha.open) folha.showModal();
  folha.scrollTop = 0;
}
const campo = (rot, nome, val = '', attrs = '') => `<label>${rot}<input name="${nome}" value="${esc(val)}" autocomplete="off" ${attrs}></label>`;
const obs = v => `<label>Observações<textarea name="obs">${esc(v)}</textarea></label>`;
const semana = dias => `<div class="campo" role="group" aria-label="Dias da semana">Dias da semana<div class="semana">${SEM.map((s, n) => `<label><input type="checkbox" name="dias" value="${n}" ${dias.includes(n) ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></div>`;
const lerDias = f => $$('[name=dias]:checked', f).map(x => Number(x.value));
const val = (f, n) => f.elements[n].value.trim();

function gravar(col, antigo, novo) {
  if (antigo) Object.assign(antigo, novo);
  else db[col].push({ id: novoId(), desde: diaSel < hoje() ? diaSel : hoje(), ...novo });
}
const remover = (col, x, extra = '') => x && (() => {
  if (!confirm(`Apagar "${x.nome || x.tipo}"?${extra}`)) return false;
  db[col] = db[col].filter(y => y !== x);
});

const htmlEx = (e = {}) => `<div class="item" data-id="${esc(e.id || novoId())}">
  <label>Exercício<input data-c="nome" value="${esc(e.nome)}" autocomplete="off"></label>
  <div class="tres"><label>Séries<input data-c="series" value="${esc(e.series)}" inputmode="numeric"></label><label>Repetições<input data-c="reps" value="${esc(e.reps)}"></label><label>Carga (kg)<input data-c="carga" value="${esc(e.carga)}" inputmode="decimal"></label></div>
  <button type="button" class="tirar" data-act="tirar">Remover exercício</button></div>`;
const htmlHora = (h = '') => `<div class="horario item-hora"><input type="time" name="hora" value="${esc(h)}" aria-label="Horário" required><button type="button" class="tirar" data-act="tirar-hora">Remover</button></div>`;

function formNome() {
  abrir('Seu nome', campo('Como quer ser chamado', 'nome', db.nome, 'maxlength="30"'), f => { db.nome = val(f, 'nome'); });
}
function escolherNovo() {
  folha.innerHTML = `<form><div class="folha-topo"><h2 id="folha-titulo">Adicionar</h2><button type="button" class="link" data-act="fechar">Cancelar</button></div>
    <div class="lista">${[['item', 'Medicamento', 'med'], ['item', 'Suplemento', 'sup'], ['treino', 'Treino'], ['cardio', 'Cardio'], ['ciclo', 'Ciclo']]
    .map(([a, n, t]) => `<button type="button" class="linha" data-act="${a}" ${t ? `data-tipo="${t}"` : ''}><b>${n}</b></button>`).join('')}</div></form>`;
  folha.showModal();
}
function formTreino(t) {
  abrir(t ? 'Editar treino' : 'Novo treino', `${campo('Nome', 'nome', t?.nome, 'required placeholder="Ex.: Treino A, peito e tríceps"')}${semana(t?.dias || [])}
    <div class="campo">Exercícios</div><div id="exs">${(t?.exercicios.length ? t.exercicios : [{}]).map(htmlEx).join('')}</div>
    <button type="button" class="botao claro" data-act="mais-ex">Adicionar exercício</button>`,
  f => {
    const exercicios = $$('#exs .item', f).map(el => ({ id: el.dataset.id, ...Object.fromEntries($$('[data-c]', el).map(i => [i.dataset.c, i.value.trim()])) })).filter(e => e.nome);
    gravar('treinos', t, { nome: val(f, 'nome'), dias: lerDias(f), exercicios });
  }, remover('treinos', t));
}
function formCardio(c) {
  abrir(c ? 'Editar cardio' : 'Registrar cardio', `${campo('Atividade', 'tipo', c?.tipo, 'required placeholder="Ex.: Corrida" list="tipos"')}
    <datalist id="tipos">${['Caminhada', 'Corrida', 'Esteira', 'Bicicleta', 'Elíptico', 'Escada', 'Natação'].map(x => `<option>${x}</option>`).join('')}</datalist>
    ${campo('Data', 'data', c?.data || diaSel, 'type="date" required')}
    <div class="dupla">${campo('Minutos', 'min', c?.min, 'type="number" min="1" inputmode="numeric" required')}${campo('Distância (km)', 'km', c?.km, 'type="number" min="0" step="any" inputmode="decimal"')}</div>${obs(c?.obs)}`,
  f => gravar('cardios', c, { tipo: val(f, 'tipo'), data: val(f, 'data'), min: Number(val(f, 'min')), km: Number(val(f, 'km')) || 0, obs: val(f, 'obs') }), remover('cardios', c));
}
function formItem(i, tipo) {
  tipo = i?.tipo || tipo; const nome = tipo === 'med' ? 'medicamento' : 'suplemento';
  abrir(`${i ? 'Editar' : 'Novo'} ${nome}`, `${campo('Nome', 'nome', i?.nome, 'required')}${campo('Dose', 'dose', i?.dose, 'placeholder="Ex.: 1 comprimido"')}
    <div class="campo">Horários<div id="horas">${(i?.horarios || ['08:00']).map(htmlHora).join('')}</div><button type="button" class="link" data-act="mais-hora">Adicionar horário</button></div>
    ${semana(i?.dias || [0, 1, 2, 3, 4, 5, 6])}
    ${db.ciclos.length ? `<label>Ciclo<select name="ciclo"><option value="">Nenhum (uso contínuo)</option>${db.ciclos.map(c => `<option value="${esc(c.id)}" ${c.id === i?.ciclo ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>` : ''}
    ${obs(i?.obs)}<label class="chave"><input type="checkbox" name="pausado" ${i?.pausado ? 'checked' : ''}>Pausado (não aparece em Hoje)</label>`,
  f => {
    const horarios = [...new Set($$('[name=hora]', f).map(x => x.value).filter(Boolean))].sort(), dias = lerDias(f);
    if (!horarios.length) return erro('Adicione pelo menos um horário.');
    if (!dias.length) return erro('Escolha pelo menos um dia da semana.');
    gravar('itens', i, { tipo, nome: val(f, 'nome'), dose: val(f, 'dose'), horarios, dias, ciclo: f.elements.ciclo?.value || '', obs: val(f, 'obs'), pausado: f.elements.pausado.checked });
  }, remover('itens', i));
}
function formCiclo(c) {
  const ligados = c ? db.itens.filter(i => i.ciclo === c.id) : [];
  const apagar = remover('ciclos', c, ligados.length ? ' Os itens ligados a ele ficarão pausados.' : '');
  abrir(c ? 'Editar ciclo' : 'Novo ciclo', `${campo('Nome', 'nome', c?.nome, 'required')}
    <div class="dupla">${campo('Início', 'inicio', c?.inicio || hoje(), 'type="date" required')}${campo('Fim (opcional)', 'fim', c?.fim, 'type="date"')}</div>${obs(c?.obs)}
    ${ligados.length ? `<p class="dica">Neste ciclo: ${esc(ligados.map(i => i.nome).join(', '))}</p>` : ''}`,
  f => {
    const inicio = val(f, 'inicio'), fim = val(f, 'fim');
    if (fim && fim < inicio) return erro('O fim precisa ser depois do início.');
    gravar('ciclos', c, { nome: val(f, 'nome'), inicio, fim, obs: val(f, 'obs') });
  }, apagar && (() => {
    if (apagar() === false) return false;
    ligados.forEach(i => { i.ciclo = ''; i.pausado = true; });
  }));
}
function erro(t) { alert(t); return false; }

/* ---------- arquivos ---------- */
async function entregar(nome, tipo, texto) {
  const arq = new File([texto], nome, { type: tipo });
  if (navigator.canShare?.({ files: [arq] })) {
    try { await navigator.share({ files: [arq] }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(arq); a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

function gerarIcs(itens) {
  const DIA = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], limpo = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const carimbo = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Darleguia//PT-BR', 'CALSCALE:GREGORIAN'];
  for (const i of itens) {
    const c = db.ciclos.find(c => c.id === i.ciclo);
    if (i.pausado || (i.ciclo && !c)) continue;
    let ini = c && c.inicio > hoje() ? c.inicio : hoje();
    while (!i.dias.includes(deIso(ini).getDay())) ini = iso(somar(deIso(ini), 1));
    if (c?.fim && ini > c.fim) continue;
    for (const h of i.horarios) {
      const hr = h.replace(':', '') + '00', dt = ini.replaceAll('-', '') + 'T' + hr;
      l.push('BEGIN:VEVENT', `UID:${i.id}-${hr}@darleguia`, `DTSTAMP:${carimbo}`, `DTSTART:${dt}`, 'DURATION:PT10M',
        `RRULE:FREQ=WEEKLY;BYDAY=${i.dias.map(d => DIA[d]).join(',')}${c?.fim ? `;UNTIL=${c.fim.replaceAll('-', '')}T235959` : ''}`,
        `SUMMARY:${limpo(juntar(i.nome, i.dose))}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${limpo(i.nome)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    }
  }
  return l.includes('BEGIN:VEVENT') ? [...l, 'END:VCALENDAR', ''].join('\r\n') : '';
}

function importar() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    let d; try { d = JSON.parse(await inp.files[0].text()); } catch { /* tratado abaixo */ }
    if (!valido(d)) return avisar('Este arquivo não é uma cópia do Darleguia.');
    if (!confirm('Substituir tudo o que está no app por esta cópia?')) return;
    db = d; salvar(); desenhar(); avisar('Cópia restaurada.');
  };
  inp.click();
}

/* ---------- ações ---------- */
const achar = (col, id) => db[col].find(x => x.id === id);
const ACOES = {
  dia: b => { diaSel = b.dataset.dia; desenhar(); },
  marcar: b => {
    const d = db.feitos[diaSel] ||= {}, c = b.dataset.chave;
    if (d[c]) delete d[c]; else d[c] = diaSel === hoje() ? agora() : true;
    salvar(); desenhar(); $(`[data-chave="${CSS.escape(c)}"]`)?.focus({ preventScroll: true });
  },
  treino: b => formTreino(achar('treinos', b.dataset.id)),
  cardio: b => formCardio(achar('cardios', b.dataset.id)),
  item: b => formItem(achar('itens', b.dataset.id), b.dataset.tipo),
  ciclo: b => formCiclo(achar('ciclos', b.dataset.id)),
  nome: formNome,
  novo: escolherNovo,
  fechar: () => folha.close(),
  apagar: () => { if (aoApagar() === false) return; salvar(); folha.close(); desenhar(); },
  'mais-ex': () => { $('#exs').insertAdjacentHTML('beforeend', htmlEx()); $('#exs .item:last-child input').focus(); },
  'mais-hora': () => $('#horas').insertAdjacentHTML('beforeend', htmlHora()),
  tirar: b => b.closest('.item').remove(),
  'tirar-hora': b => b.closest('.item-hora').remove(),
  lembretes: b => {
    const t = gerarIcs(db.itens.filter(i => i.tipo === b.dataset.tipo));
    t ? entregar('darleguia-lembretes.ics', 'text/calendar', t) : avisar('Nenhum horário ativo para lembrar.');
  },
  exportar: () => entregar(`darleguia-${hoje()}.json`, 'application/json', JSON.stringify(db, null, 1)),
  importar
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-act]'); if (!b) return;
  if (b.dataset.ir !== undefined) { location.hash = b.dataset.ir; return; }
  ACOES[b.dataset.act](b);
});
document.addEventListener('change', e => {
  const k = e.target.dataset.topico; if (!k) return;
  const o = new Set(db.ocultos || []); e.target.checked ? o.delete(k) : o.add(k);
  db.ocultos = [...o]; salvar();
});
folha.addEventListener('submit', e => {
  e.preventDefault();
  if (aoSalvar(e.target) === false) return;
  salvar(); folha.close(); desenhar();
});
addEventListener('hashchange', () => { diaSel = hoje(); desenhar(); scrollTo(0, 0); });
function atualizar() {
  if (diaVisto !== hoje()) { diaVisto = diaSel = hoje(); }
  if (!folha.open) desenhar();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
setInterval(() => { if (!document.hidden) atualizar(); }, 60000);

desenhar();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) {
  // Quando chega uma versão nova, recarrega sozinho (menos com um formulário aberto).
  const tinha = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !folha.open) location.reload(); });
  navigator.serviceWorker.register('sw.js');
}
