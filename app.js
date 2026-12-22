'use strict';
/* ---------- dados (ficam só neste aparelho) ---------- */
const CHAVE = 'darleguia';
const VAZIO = { versao: 1, treinos: [], cardios: [], itens: [], ciclos: [], compromissos: [], calorias: [], feitos: {} };

function valido(d) {
  return d && typeof d === 'object' && ['treinos', 'cardios', 'itens', 'ciclos'].every(k => Array.isArray(d[k])) &&
    d.feitos && typeof d.feitos === 'object' && ['ocultos', 'compromissos', 'calorias'].every(k => d[k] === undefined || Array.isArray(d[k])) &&
    d.treinos.every(t => Array.isArray(t.dias) && Array.isArray(t.exercicios)) &&
    d.itens.every(i => Array.isArray(i.dias) && Array.isArray(i.horarios));
}
let db = structuredClone(VAZIO);
try {
  const lido = JSON.parse(localStorage.getItem(CHAVE));
  if (valido(lido)) db = { ...db, ...lido };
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
  agenda: '<rect x="3" y="4.500" width="18" height="16.500" rx="2"/><path d="M3 9.500h18M8 2.500v4M16 2.500v4M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2"/>',
  entretenimento: '<path d="M4 10h16v10.500H4zM4 10l-.8-3.500L18.800 3l.8 3.500zM7.500 5.500l2.500 3M12.500 4.400l2.500 3"/><path d="M10.300 13v4.500l4-2.250z"/>',
  estudo: '<path d="M12 6.500C10 4.800 7 4.200 2.500 4.500v14c4.500-.3 7.500.3 9.500 2 2-1.700 5-2.300 9.500-2v-14C17 4.200 14 4.800 12 6.500zM12 6.500v14M5.500 8.500c1.500 0 2.700.2 3.800.7M5.500 12c1.500 0 2.700.2 3.800.7M18.500 8.500c-1.500 0-2.700.2-3.800.7M18.500 12c-1.500 0-2.700.2-3.800.7"/>',
  financas: '<path d="M4 7.500h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2h12v3"/><path d="M21 11.500h-5a2.500 2.500 0 0 0 0 5h5M16.200 14h.1"/>',
  noticias: '<path d="M17.500 8h4v10a2.500 2.500 0 0 1-2.500 2.500H5A2.500 2.500 0 0 1 2.500 18V3.500h15V18a2 2 0 0 0 1.500 2.400"/><path d="M5.500 7h9M5.500 10.500h3.500v4H5.500zM11.500 11h3M11.500 14h3M5.500 17.300h9"/>',
  saude: '<path d="M12 20.500C5.500 16 2.500 12.500 2.500 8.700A4.900 4.900 0 0 1 12 7a4.900 4.900 0 0 1 9.500 1.700c0 3.800-3 7.300-9.500 11.800z"/><path d="M5.500 12h3l1.500-3 2.500 5.500 1.500-2.500h4"/>',
  trabalho: '<rect x="2.500" y="7" width="19" height="13" rx="2"/><path d="M8.500 7V5a1.500 1.500 0 0 1 1.500-1.500h4A1.500 1.500 0 0 1 15.500 5v2M2.500 11.500c3 1.700 5.500 2.300 8 2.400M21.500 11.500c-3 1.700-5.500 2.300-8 2.400M10.500 12.500h3v3h-3z"/>',
  outros: '<rect x="3" y="3" width="7" height="7" rx="1.500"/><rect x="14" y="3" width="7" height="7" rx="1.500"/><rect x="3" y="14" width="7" height="7" rx="1.500"/><path d="M17.500 14v7M14 17.500h7"/>',
  pino: '<path d="M12 21.500c-4.500-5-7-8.300-7-11.500a7 7 0 0 1 14 0c0 3.200-2.500 6.500-7 11.500z"/><circle cx="12" cy="10" r="2.500"/>',
  bandeira: '<path d="M5 21.500V3.500h13l-3 4.500 3 4.500H5"/>',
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
const minCardio = dia => db.cardios.filter(c => c.data === dia).reduce((t, c) => t + Number(c.min), 0);
const metaCardio = dia => { const m = db.metaCardio; return m?.min && dia >= m.desde && m.dias.includes(deIso(dia).getDay()) ? m.min : 0; };
// Tudo o que está programado para o dia; true = já feito.
const tarefas = dia => [...doses(dia).map(d => d.chave), ...treinosDo(dia).flatMap(t => t.exercicios.map(e => chaveEx(t, e)))].map(c => !!feito(dia, c))
  .concat(metaCardio(dia) ? [minCardio(dia) >= metaCardio(dia)] : []);

/* ---------- telas ---------- */
let diaSel = hoje(), diaVisto = hoje(), pctAntes = 0;
// Ordem alfabética, com Outros sempre por último.
const TOPICOS = [['agenda', 'Agenda'], ['entretenimento', 'Entretenimento'], ['estudo', 'Estudo'], ['financas', 'Finanças'],
  ['noticias', 'Notícias'], ['saude', 'Saúde'], ['trabalho', 'Trabalho'], ['outros', 'Outros']];
const PRONTOS = { saude: 'saude', agenda: 'agenda' };
const RESUMO = {
  saude: () => pendentes() ? `${pendentes()} para hoje` : 'Tudo em dia',
  agenda: () => { const n = db.compromissos.filter(c => c.data === hoje() && !c.feito).length; return n ? `${n} para hoje` : 'Nada para hoje'; }
};
const visiveis = () => TOPICOS.filter(([k]) => !(db.ocultos || []).includes(k));
const pendentes = () => tarefas(hoje()).filter(ok => !ok).length;
const saudacao = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Bom Dia' : h >= 12 && h < 18 ? 'Boa Tarde' : 'Boa Noite'; };
const cabecalho = (titulo, volta = '') => `<header class="cab"><button class="volta" data-ir="${volta}" aria-label="Voltar"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${titulo}</h1></header>`;
const dataHora = () => `${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })} · ${agora()}`;

function telaInicio(aba) {
  const topo = `<header class="cab inicio"><h1>${saudacao()}${db.nome ? `, ${esc(db.nome)}` : '!'}</h1><p id="relogio">${dataHora()}</p>
    <button class="local" data-act="local">${icone('pino')}<span>${esc(db.local?.nome || 'Definir localização')}</span></button></header>`;
  const ts = visiveis();
  const grade = ts.map(([k, t]) => PRONTOS[k]
    ? `<button data-ir="${PRONTOS[k]}">${icone(k)}<b>${t}</b><span>${RESUMO[k]()}</span></button>`
    : `<button data-act="breve" data-nome="${t}">${icone(k)}<b>${t}</b><span>Em breve</span></button>`).join('') + (ts.length % 2 ? '<div></div>' : '');
  return `${topo}<div class="corpo">
  <nav class="duo" aria-label="Página inicial"><button data-ir="" aria-current="${!aba}">Menu</button><button data-ir="hoje" aria-current="${!!aba}">Hoje</button></nav>
  ${aba ? prioritarios() + abaHoje() : `<nav class="menu" aria-label="Tópicos">${grade}</nav>`}</div>`;
}

const SAUDE = [
  ['treinos', 'Treino', '#f08a1d', () => { const t = treinosDo(hoje()); return t.length ? `Hoje: ${t.map(x => x.nome).join(', ')}` : db.treinos.length ? 'Sem treino hoje' : 'Criar treinos'; }],
  ['cardio', 'Cardio', '#1f9d63', () => { const m = metaCardio(hoje()); return `${minCardio(hoje())}${m ? ` de ${m}` : ''} min hoje`; }],
  ['med', 'Medicamentos', '#e0487f', () => resumoDoses('med')],
  ['ciclos', 'Ciclo', '#2583d8', () => { const n = db.ciclos.filter(c => cicloAtivo(c, hoje())).length; return n ? `${n} em andamento` : 'Nenhum ativo'; }],
  ['sup', 'Suplementos', '#1f9d63', () => resumoDoses('sup')],
  ['calorias', 'Contagem de Calorias', '#f08a1d', () => `${num(kcalDo(hoje()))}${db.metaKcal ? ` de ${num(db.metaKcal)}` : ''} kcal`]
];
const num = n => Number(n).toLocaleString('pt-BR');
const kcalDo = dia => db.calorias.filter(c => c.data === dia).reduce((t, c) => t + Number(c.kcal), 0);
function resumoDoses(tipo) {
  const ds = doses(hoje()).filter(d => d.i.tipo === tipo);
  return ds.length ? `${ds.filter(d => feito(hoje(), d.chave)).length} de ${ds.length} hoje` : 'Nada para hoje';
}
// Ilustrações dos cartões: --i é a cor do cartão.
const DESENHOS = {
  treinos: '<path fill="var(--i)" d="M14 18h7a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3zM43 18h7a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z"/><path fill="var(--i)" opacity=".55" d="M24 28h16v8H24zM5 25h6v14H5a2 2 0 0 1-2-2V27a2 2 0 0 1 2-2zM53 25h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6z"/>',
  cardio: '<path fill="var(--i)" opacity=".55" d="M26 3h12v5H26zM29.500 8h5v6h-5zM49 13l5 5-4 4-5-5z"/><circle cx="32" cy="36" r="24" fill="var(--i)"/><path d="M15 37h9l4-10 7 19 5-9h9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  med: '<g transform="rotate(-45 26 32)"><path fill="var(--i)" d="M26 21h13a11 11 0 0 1 0 22H26z"/><path fill="var(--i)" opacity=".5" d="M26 21H13a11 11 0 0 0 0 22h13z"/><path d="M30 26h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><circle cx="49" cy="48" r="11" fill="var(--i)"/><path d="M42.500 48h13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  ciclos: '<g fill="none" stroke="var(--i)" stroke-width="7"><path d="M10 34a22 22 0 0 1 37-17.500"/><path d="M54 30a22 22 0 0 1-37 17.500" opacity=".55"/></g><path fill="var(--i)" d="M54 6v18H36z"/><path fill="var(--i)" opacity=".55" d="M10 58V40h18z"/><path d="M32 24v9l6 4" fill="none" stroke="var(--i)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  sup: '<rect x="15" y="5" width="34" height="11" rx="3" fill="var(--i)" opacity=".55"/><path fill="var(--i)" d="M18 18h28c4 2 6 5 6 9v26a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V27c0-4 2-7 6-9z"/><rect x="12" y="29" width="40" height="20" fill="#fff"/><path fill="var(--i)" d="M34.500 31L25 41h6l-1.500 7L39 38h-6z"/>',
  calorias: '<path fill="var(--i)" d="M34 3c2 10 17 17 17 35a19 19 0 0 1-38 2c0-9 5-13 7-20 3 2 5 5 5.500 8C31 22 35 13 34 3z"/><path fill="#fff" opacity=".85" d="M33 31c1 6 8 9 8 17a9 9 0 0 1-18 0c0-5 3-7 4-10 2 1 3 2 3.500 4 2-3 3-6 2.500-11z"/>'
};
const ATLETA = `<svg class="atleta" viewBox="0 0 170 150" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Atleta correndo">
  <path d="M4 48h28M14 66h24M2 86h22" stroke="#fff" stroke-width="4" opacity=".45"/>
  <ellipse cx="88" cy="145" rx="50" ry="4" fill="#000" opacity=".16"/>
  <path d="M97 52l19 16 17-13" stroke="#d99a72" stroke-width="9"/>
  <path d="M79 88l-13 24-29 2" stroke="#d99a72" stroke-width="11"/><path d="M79 88l-9 17" stroke="#101016" stroke-width="17"/>
  <path d="M35 107l-3 15" stroke="#17171e" stroke-width="9"/>
  <path d="M80 88l31 9-7 32" stroke="#f0b48c" stroke-width="12"/><path d="M80 88l22 6" stroke="#22222b" stroke-width="19"/>
  <path d="M103 134h15" stroke="#17171e" stroke-width="10"/>
  <path d="M95 53L81 84" stroke="#fff" stroke-width="23"/>
  <path d="M100 42l4-8" stroke="#f0b48c" stroke-width="9"/>
  <circle cx="109" cy="23" r="12.500" fill="#f0b48c"/><path d="M97 25c-3-12 4-19 14-18 6 0 10 4 11 9-8 0-14 0-17 3-1 3-2 6-8 6z" fill="#22222b"/>
  <path d="M93 53L70 65l5 21" stroke="#f0b48c" stroke-width="9.500"/><path d="M93 53l-11 6" stroke="#fff" stroke-width="14"/></svg>`;

function barraDoDia() {
  const t = tarefas(hoje()), ok = t.filter(Boolean).length, pct = t.length ? Math.round(ok / t.length * 100) : 0;
  const frase = !t.length ? 'Nada programado para hoje. Cadastre seus treinos e horários.' : pct === 100 ? 'Tudo feito hoje. Parabéns!' : `${ok} de ${t.length} feitos`;
  return `<button class="progresso" data-ir="hoje" aria-label="Progresso de hoje: ${pct}%. ${frase}"><span class="cima"><b>Seu dia</b><b>${pct}%</b></span>
    <span class="trilho"><i data-pct="${pct}" style="width:${pctAntes}%"></i></span><small>${frase}</small></button>`;
}
function telaSaude(aba) {
  const sub = SAUDE.find(x => x[0] === aba);
  if (sub) {
    const corpo = { treinos: abaTreinos, cardio: abaCardio, med: () => abaItens('med'), ciclos: abaCiclos, sup: () => abaItens('sup'), calorias: abaCalorias }[aba];
    return `${cabecalho(sub[1], 'saude')}<div class="corpo">${corpo()}</div>`;
  }
  return `<header class="cab capa"><button class="volta" data-ir="" aria-label="Voltar ao menu"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Saúde</h1>${ATLETA}</header>
  <div class="corpo">${barraDoDia()}</div>
  <nav class="painel" aria-label="Opções de saúde"><div>${SAUDE.map(([k, n, cor, info]) => `<button data-ir="saude/${k}" style="--i:${cor}"><b>${n}</b><svg viewBox="0 0 64 64" aria-hidden="true">${DESENHOS[k]}</svg><small>${esc(info())}</small></button>`).join('')}</div></nav>`;
}

const marcar = (dia, chave, nome, sub, antes = '') =>
  `<button class="linha" data-act="marcar" data-chave="${esc(chave)}" aria-pressed="${!!feito(dia, chave)}">${antes}<span class="txt"><b>${esc(nome)}</b>${sub}</span><span class="marca">${icone('ok')}</span></button>`;

function faixaDias(estadoDe) {
  return `<div class="dias">${[-6, -5, -4, -3, -2, -1, 0].map(n => {
    const d = iso(somar(new Date(), n)), [estado, info] = estadoDe(d);
    const fala = `${deIso(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' })}, ${info}`;
    return `<button class="${estado}" data-act="dia" data-dia="${d}" aria-pressed="${d === diaSel}" aria-label="${fala}">${SEM[deIso(d).getDay()]}<b>${deIso(d).getDate()}</b><i></i></button>`;
  }).join('')}</div>`;
}
function linhasDoses(dia, tipo) {
  const h = hoje();
  return doses(dia).filter(d => !tipo || d.i.tipo === tipo).map(({ i, h: hr, chave }) => {
    const f = feito(dia, chave), atraso = !f && (dia < h || hr < agora());
    const sub = f ? `<small>Tomado${f === true ? '' : ' às ' + esc(f)}</small>` : `<small>${esc(i.dose)}${atraso ? `${i.dose ? ' · ' : ''}<span class="atraso">não marcado</span>` : ''}</small>`;
    return marcar(dia, chave, i.nome, sub, `<span class="hora">${esc(hr)}</span>`);
  }).join('');
}
const blocosTreino = dia => treinosDo(dia).map(t => `<section><h2>Treino: ${esc(t.nome)}</h2>${t.exercicios.length
  ? `<div class="lista">${t.exercicios.map(e => marcar(dia, chaveEx(t, e), e.nome, `<small>${esc(detEx(e))}</small>`)).join('')}</div>`
  : '<p class="vazio">Este treino ainda não tem exercícios.</p>'}</section>`).join('');
const barraMeta = (valor, meta) => `<span class="barra" style="display:block"><i style="width:${Math.min(100, valor / meta * 100)}%"></i></span>`;
function metaDoCardio(dia) {
  const m = metaCardio(dia), v = minCardio(dia);
  return m ? `<div class="vazio meta"><b>${v} de ${m} min</b> ${v >= m ? 'Meta do dia cumprida' : `Faltam ${m - v} min`}${barraMeta(v, m)}</div>` : '';
}

function abaHoje() {
  const dia = diaSel, ds = linhasDoses(dia), ts = blocosTreino(dia);
  const cs = db.cardios.filter(c => c.data === dia), ciclos = db.ciclos.filter(c => cicloAtivo(c, dia));
  return `${faixaDias(d => { const t = tarefas(d), f = t.filter(Boolean).length; return [t.length && f === t.length ? 'tudo' : f ? 'parte' : '', `${f} de ${t.length} feitos`]; })}
  <section><h2>Medicamentos e suplementos</h2>${ds ? `<div class="lista">${ds}</div>` : '<p class="vazio">Nada para tomar neste dia. Cadastre em Saúde.</p>'}</section>
  ${ts || '<section><h2>Treino</h2><p class="vazio">Nenhum treino neste dia. Monte os seus em Saúde.</p></section>'}
  <section><h2>Cardio</h2>${metaDoCardio(dia)}${cs.length ? `<div class="lista">${cs.map(linhaCardio).join('')}</div>` : ''}<button class="botao claro" data-act="cardio">Registrar cardio</button></section>
  ${ciclos.length ? `<section><h2>Ciclos em andamento</h2><div class="lista">${ciclos.map(c => linhaCiclo(c, dia)).join('')}</div></section>` : ''}`;
}

const detEx = e => juntar(e.series && e.reps ? `${e.series} × ${e.reps}` : e.series ? `${e.series} séries` : e.reps && `${e.reps} repetições`, e.carga && `${e.carga} kg`);
const linha = (act, id, nome, sub, extra = '') => `<button class="linha" data-act="${act}" data-id="${esc(id)}"><span class="txt"><b>${esc(nome)}</b><small>${esc(sub)}</small>${extra}</span></button>`;

function abaTreinos() {
  return `${blocosTreino(hoje())}<section>${db.treinos.length ? `<h2>Meus treinos</h2><div class="lista">${db.treinos.map(t => linha('treino', t.id, t.nome, `${diasTexto(t.dias)} · ${t.exercicios.length} ${t.exercicios.length === 1 ? 'exercício' : 'exercícios'}`)).join('')}</div>`
    : '<p class="vazio">Crie seus treinos (A, B, C ou por grupo muscular) e escolha os dias da semana. No dia certo, eles aparecem aqui e em Hoje para você marcar.</p>'}
    <button class="botao" data-act="treino">Novo treino</button></section>`;
}

const linhaCardio = c => linha('cardio', c.id, c.tipo, juntar(curta(c.data), `${c.min} min`, c.km && `${String(c.km).replace('.', ',')} km`, c.obs));
function abaCardio() {
  const lista = [...db.cardios].sort((a, b) => b.data.localeCompare(a.data));
  const ini = iso(somar(new Date(), -6)), sete = lista.filter(c => c.data >= ini && c.data <= hoje());
  const min = sete.reduce((s, c) => s + Number(c.min), 0);
  return `<section>${metaDoCardio(hoje())}<button class="botao" data-act="cardio">Registrar cardio</button>
    <button class="botao claro" data-act="meta-cardio">${db.metaCardio?.min ? 'Alterar meta diária' : 'Definir meta diária'}</button></section>
  <section>${lista.length ? `<h2>${min} min nos últimos 7 dias</h2><div class="lista">${lista.map(linhaCardio).join('')}</div>`
    : '<p class="vazio">Registre caminhada, corrida, bike ou o que fizer. O total da semana aparece aqui.</p>'}</section>`;
}

function abaItens(tipo) {
  const l = db.itens.filter(i => i.tipo === tipo), med = tipo === 'med', ds = linhasDoses(hoje(), tipo);
  return `${ds ? `<section><h2>Para tomar hoje</h2><div class="lista">${ds}</div></section>` : ''}
  <section>${l.length ? `<h2>${med ? 'Meus medicamentos' : 'Meus suplementos'}</h2><div class="lista">${l.map(i => linha('item', i.id, i.nome, juntar(i.pausado && 'pausado', i.dose, i.horarios.join(', '), diasTexto(i.dias), db.ciclos.find(c => c.id === i.ciclo)?.nome))).join('')}</div>`
    : `<p class="vazio">Cadastre ${med ? 'o medicamento' : 'o suplemento'}, a dose e os horários. Ele aparece aqui e em Hoje para você marcar quando tomar.</p>`}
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

const REFEICOES = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Outros'];
function abaCalorias() {
  const cs = db.calorias.filter(c => c.data === diaSel), v = kcalDo(diaSel), m = db.metaKcal;
  return `${faixaDias(d => [kcalDo(d) ? 'tudo' : '', `${num(kcalDo(d))} kcal`])}
  <section><div class="vazio meta"><b class="grande">${num(v)} kcal</b> ${m ? `${v > m ? `${num(v - m)} acima da meta de ${num(m)}` : `Restam ${num(m - v)} da meta de ${num(m)}`}${barraMeta(v, m)}` : 'Sem meta diária definida'}</div>
    <button class="botao" data-act="caloria">Adicionar alimento</button>
    <button class="botao claro" data-act="meta-kcal">${m ? 'Alterar meta diária' : 'Definir meta diária'}</button></section>
  ${REFEICOES.map(rf => { const l = cs.filter(c => c.refeicao === rf); return l.length ? `<section><h2>${rf}: ${num(l.reduce((t, c) => t + c.kcal, 0))} kcal</h2><div class="lista">${l.map(c => linha('caloria', c.id, c.nome, juntar(`${num(c.kcal)} kcal`, c.qtd))).join('')}</div></section>` : ''; }).join('')}`;
}

/* ---------- agenda ---------- */
let mesVisto = hoje().slice(0, 7);
const nomeTopico = k => TOPICOS.find(t => t[0] === k)?.[1] || 'Outros';
const iconeTopico = k => icone(TOPICOS.some(t => t[0] === k) ? k : 'outros');
// Prioritários sempre primeiro; depois, por dia e horário.
const porOrdem = (a, b) => (b.prioridade ? 1 : 0) - (a.prioridade ? 1 : 0) || (a.data + a.hora).localeCompare(b.data + b.hora);

function linhaCompromisso(c, comData) {
  const atrasado = c.data < hoje() && !c.feito;
  const data = comData && (c.data === hoje() ? 'hoje' : `${SEM[deIso(c.data).getDay()]}, ${curta(c.data)}`);
  return `<div class="linha comp ${c.feito ? 'feito' : ''}"><button class="abre" data-act="compromisso" data-id="${esc(c.id)}">${iconeTopico(c.tipo)}
    <span class="txt"><b>${esc(c.nome)}</b><small>${esc(juntar(data, c.hora || 'dia todo', nomeTopico(c.tipo)))}</small>${c.prioridade ? `<small class="prio">${icone('bandeira')}Prioritário${atrasado ? ', atrasado' : ''}</small>` : ''}</span></button>
    <button class="checa" data-act="concluir" data-id="${esc(c.id)}" aria-pressed="${!!c.feito}" aria-label="Marcar ${esc(c.nome)} como feito"><span class="marca">${icone('ok')}</span></button></div>`;
}
// Na página inicial: prioritários de hoje em diante e os atrasados ainda não feitos.
function prioritarios() {
  const h = hoje(), l = db.compromissos.filter(c => c.prioridade && (c.data >= h || !c.feito)).sort(porOrdem);
  return `<section class="destaques"><div class="titulo"><h2>Prioritários</h2><button class="link" data-ir="agenda">Ver agenda</button></div>
    ${l.length ? `<div class="lista">${l.map(c => linhaCompromisso(c, true)).join('')}</div>` : '<p class="vazio">Nenhum compromisso prioritário.</p>'}</section>`;
}
function calendario() {
  const pri = deIso(mesVisto + '-01'), mes = pri.getMonth(), ini = somar(pri, -pri.getDay());
  const semanas = Math.ceil((pri.getDay() + new Date(pri.getFullYear(), mes + 1, 0).getDate()) / 7);
  let dias = '';
  for (let n = 0; n < semanas * 7; n++) {
    const d = somar(ini, n), k = iso(d), cs = db.compromissos.filter(c => c.data === k), falta = cs.filter(c => !c.feito);
    const ponto = falta.some(c => c.prioridade) ? 'p-prio' : falta.length ? 'p-tem' : cs.length ? 'p-ok' : '';
    dias += `<button class="${d.getMonth() === mes ? '' : 'fora'} ${k === hoje() ? 'eh-hoje' : ''} ${ponto}" data-act="dia" data-dia="${k}" aria-pressed="${k === diaSel}"
      aria-label="${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}${cs.length ? `, compromissos: ${cs.length}` : ''}"><span>${d.getDate()}</span><i></i></button>`;
  }
  const seta = (n, nome, p) => `<button data-act="mes" data-n="${n}" aria-label="${nome}"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg></button>`;
  return `<div class="cal"><div class="cal-topo">${seta(-1, 'Mês anterior', 'M15 5l-7 7 7 7')}<h2>${pri.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>${seta(1, 'Próximo mês', 'M9 5l7 7-7 7')}</div>
    <div class="cal-grade" aria-hidden="true">${SEM.map(x => `<small>${x}</small>`).join('')}</div><div class="cal-grade">${dias}</div></div>`;
}
function telaAgenda() {
  const h = hoje(), l = [...db.compromissos].sort(porOrdem);
  const lista = (cs, comData) => `<div class="lista">${cs.map(c => linhaCompromisso(c, comData)).join('')}</div>`;
  const doDia = l.filter(c => c.data === diaSel), outros = l.filter(c => c.data !== diaSel);
  const atrasados = outros.filter(c => c.data < h && !c.feito), proximos = outros.filter(c => c.data >= h);
  const titulo = diaSel === h ? 'Compromissos de hoje' : deIso(diaSel).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const longe = diaSel !== h || mesVisto !== h.slice(0, 7);
  return `${cabecalho('Agenda')}<div class="corpo">${calendario()}
  <section><div class="titulo"><h2>${titulo}</h2>${longe ? '<button class="link" data-act="ir-hoje">Voltar para hoje</button>' : ''}</div>
    ${doDia.length ? lista(doDia) : '<p class="vazio">Nenhum compromisso neste dia.</p>'}
    <button class="botao" data-act="compromisso">Novo compromisso</button></section>
  ${atrasados.length ? `<section><h2>Não concluídos de dias anteriores</h2>${lista(atrasados, true)}</section>` : ''}
  ${proximos.length ? `<section><h2>Próximos compromissos</h2>${lista(proximos, true)}</section>` : ''}</div>`;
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
  $('#app').innerHTML = tela === 'saude' ? telaSaude(aba) : tela === 'agenda' ? telaAgenda() : tela === 'ajustes' ? telaAjustes() : telaInicio(tela === 'hoje');
  const n = pendentes();
  $('#conta').textContent = n || '';
  $('#sino').setAttribute('aria-label', n ? `${n} pendentes hoje` : 'Nada pendente hoje');
  const b = $('[data-pct]');
  if (b) { b.getBoundingClientRect(); pctAntes = +b.dataset.pct; b.style.width = pctAntes + '%'; } // corre da última posição até a atual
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
/* ---------- localização ---------- */
// db.local = { nome, auto, em }. As coordenadas não são guardadas; vão arredondadas
// (cerca de 1 km) ao BigDataCloud, que devolve o nome da cidade.
let buscando = false;
async function localizar(pedido) {
  if (buscando) return; buscando = true;
  const antes = db.local;
  try {
    const { coords: c } = await new Promise((ok, erro) => navigator.geolocation.getCurrentPosition(ok, erro, { timeout: 15000, maximumAge: 6e5 }));
    const resp = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${c.latitude.toFixed(2)}&longitude=${c.longitude.toFixed(2)}&localityLanguage=pt`);
    if (!resp.ok) throw new Error('resposta ' + resp.status);
    const d = await resp.json(), cidade = d.city || d.locality;
    if (!cidade) throw new Error('sem cidade');
    if (db.local !== antes) return; // mudou à mão enquanto buscava
    const uf = /^BR-(..)$/.exec(d.principalSubdivisionCode || '')?.[1];
    db.local = { nome: cidade + (uf ? `, ${uf}` : ''), auto: true, em: Date.now() };
    salvar(); if (!folha.open) desenhar();
  } catch (e) {
    if (pedido) avisar(e.code === 1 ? 'Localização não permitida. Você pode digitar a cidade.' : 'Não consegui achar a cidade. Confira a internet ou digite a cidade.');
  } finally { buscando = false; }
}
function localAuto() {
  if (db.local?.auto && navigator.onLine && Date.now() - db.local.em > 36e5) localizar(false);
}
function formLocal() {
  abrir('Localização', `<button type="button" class="botao claro" data-act="achar-local" style="margin:0 0 8px">Usar minha localização</button>
    <p class="dica" style="margin:0 0 20px">Precisa de internet. Sua posição aproximada é enviada ao serviço BigDataCloud só para descobrir a cidade. Sem internet, o app mostra a última cidade encontrada.</p>
    ${campo('Ou digite a cidade', 'cidade', db.local?.nome, 'maxlength="40"')}`,
  f => { const n = val(f, 'cidade'); if (n !== (db.local?.nome || '')) db.local = n ? { nome: n, auto: false, em: 0 } : null; });
}
function escolherNovo() {
  folha.innerHTML = `<form><div class="folha-topo"><h2 id="folha-titulo">Adicionar</h2><button type="button" class="link" data-act="fechar">Cancelar</button></div>
    <div class="lista">${[['compromisso', 'Compromisso'], ['item', 'Medicamento', 'med'], ['item', 'Suplemento', 'sup'], ['treino', 'Treino'], ['cardio', 'Cardio'], ['ciclo', 'Ciclo'], ['caloria', 'Alimento (calorias)']]
    .map(([a, n, t]) => `<button type="button" class="linha" data-act="${a}" ${t ? `data-tipo="${t}"` : ''}><b>${n}</b></button>`).join('')}</div></form>`;
  folha.showModal();
}
function formCompromisso(c) {
  const tipo = c?.tipo || 'agenda';
  abrir(c ? 'Editar compromisso' : 'Novo compromisso', `${campo('Compromisso', 'nome', c?.nome, 'required maxlength="120"')}
    <div class="dupla">${campo('Data', 'data', c?.data || diaSel, 'type="date" required')}${campo('Horário', 'hora', c?.hora, 'type="time"')}</div>
    <p class="dica" style="margin:-8px 0 16px">Sem horário, vale para o dia todo.</p>
    <label class="chave prioridade"><input type="checkbox" name="prioridade" ${c?.prioridade ? 'checked' : ''}>${icone('bandeira')}Prioritário</label>
    <div class="campo" role="radiogroup" aria-label="Tipo">Tipo<div class="tipos">${TOPICOS.map(([k, t]) => `<label><input type="radio" name="tipo" value="${k}" ${k === tipo ? 'checked' : ''}><span>${icone(k)}${t}</span></label>`).join('')}</div></div>
    ${obs(c?.obs)}`,
  f => {
    const data = val(f, 'data');
    gravar('compromissos', c, { nome: val(f, 'nome'), data, hora: val(f, 'hora'), tipo: f.elements.tipo.value, prioridade: f.elements.prioridade.checked, obs: val(f, 'obs') });
    if (location.hash === '#agenda') { diaSel = data; mesVisto = data.slice(0, 7); }
    else avisar('Compromisso salvo na Agenda.');
  }, remover('compromissos', c));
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
function formMetaCardio() {
  const m = db.metaCardio;
  abrir('Meta diária de cardio', `${campo('Minutos por dia', 'min', m?.min, 'type="number" min="0" inputmode="numeric"')}${semana(m?.dias || [1, 2, 3, 4, 5])}
    <p class="dica" style="margin:0 0 8px">A meta entra na barra de progresso nos dias marcados. Deixe os minutos em branco para tirar a meta.</p>`,
  f => {
    const min = Number(val(f, 'min')), dias = lerDias(f);
    if (min && !dias.length) return erro('Escolha pelo menos um dia da semana.');
    db.metaCardio = min ? { min, dias, desde: m?.desde || hoje() } : null;
  });
}
function formMetaKcal() {
  abrir('Meta diária de calorias', campo('Calorias por dia (kcal)', 'kcal', db.metaKcal, 'type="number" min="0" inputmode="numeric" placeholder="Em branco, sem meta"'),
    f => { db.metaKcal = Number(val(f, 'kcal')) || 0; });
}
function formCaloria(c) {
  const h = new Date().getHours(), rf = c?.refeicao || (h >= 4 && h < 11 ? REFEICOES[0] : h >= 11 && h < 15 ? REFEICOES[1] : h >= 15 && h < 18 ? REFEICOES[2] : h >= 18 && h < 23 ? REFEICOES[3] : REFEICOES[4]);
  const usados = [...new Map(db.calorias.map(x => [x.nome.toLowerCase(), x])).values()];
  abrir(c ? 'Editar alimento' : 'Adicionar alimento', `${campo('Alimento', 'nome', c?.nome, 'required list="usados" placeholder="Ex.: Arroz e feijão"')}
    <datalist id="usados">${usados.map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist>
    <div class="dupla">${campo('Calorias (kcal)', 'kcal', c?.kcal, 'type="number" min="0" inputmode="numeric" required')}${campo('Quantidade', 'qtd', c?.qtd, 'placeholder="Ex.: 150 g"')}</div>
    <label>Refeição<select name="refeicao">${REFEICOES.map(x => `<option ${x === rf ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    ${campo('Data', 'data', c?.data || diaSel, 'type="date" required')}`,
  f => gravar('calorias', c, { nome: val(f, 'nome'), kcal: Number(val(f, 'kcal')), qtd: val(f, 'qtd'), refeicao: f.elements.refeicao.value, data: val(f, 'data') }), remover('calorias', c));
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
    db = { ...structuredClone(VAZIO), ...d }; salvar(); desenhar(); avisar('Cópia restaurada.');
  };
  inp.click();
}

/* ---------- ações ---------- */
const achar = (col, id) => db[col].find(x => x.id === id);
const ACOES = {
  dia: b => { diaSel = b.dataset.dia; mesVisto = diaSel.slice(0, 7); desenhar(); $(`[data-dia="${diaSel}"]`)?.focus({ preventScroll: true }); },
  mes: b => { mesVisto = iso(new Date(+mesVisto.slice(0, 4), +mesVisto.slice(5) - 1 + +b.dataset.n, 1)).slice(0, 7); desenhar(); $(`[data-n="${b.dataset.n}"]`).focus({ preventScroll: true }); },
  'ir-hoje': () => { diaSel = hoje(); mesVisto = diaSel.slice(0, 7); desenhar(); },
  compromisso: b => formCompromisso(achar('compromissos', b.dataset.id)),
  concluir: b => {
    const c = achar('compromissos', b.dataset.id); c.feito = !c.feito;
    salvar(); desenhar(); $(`.checa[data-id="${CSS.escape(c.id)}"]`)?.focus({ preventScroll: true });
  },
  marcar: b => {
    const d = db.feitos[diaSel] ||= {}, c = b.dataset.chave;
    if (d[c]) delete d[c]; else d[c] = diaSel === hoje() ? agora() : true;
    salvar(); desenhar(); $(`[data-chave="${CSS.escape(c)}"]`)?.focus({ preventScroll: true });
  },
  treino: b => formTreino(achar('treinos', b.dataset.id)),
  cardio: b => formCardio(achar('cardios', b.dataset.id)),
  caloria: b => formCaloria(achar('calorias', b.dataset.id)),
  'meta-cardio': formMetaCardio,
  'meta-kcal': formMetaKcal,
  item: b => formItem(achar('itens', b.dataset.id), b.dataset.tipo),
  ciclo: b => formCiclo(achar('ciclos', b.dataset.id)),
  nome: formNome,
  novo: escolherNovo,
  local: formLocal,
  'achar-local': () => { folha.close(); avisar('Procurando sua cidade…'); localizar(true); },
  breve: b => avisar(`${b.dataset.nome} ainda não está pronto. Vamos criar em breve.`),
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
  if (e.target.getAttribute('list') === 'usados') { // repete as calorias de um alimento já anotado
    const x = [...db.calorias].reverse().find(c => c.nome.toLowerCase() === e.target.value.trim().toLowerCase()), f = e.target.form.elements;
    if (x && !f.kcal.value) { f.kcal.value = x.kcal; f.qtd.value ||= x.qtd; }
    return;
  }
  const k = e.target.dataset.topico; if (!k) return;
  const o = new Set(db.ocultos || []); e.target.checked ? o.delete(k) : o.add(k);
  db.ocultos = [...o]; salvar();
});
folha.addEventListener('submit', e => {
  e.preventDefault();
  if (aoSalvar(e.target) === false) return;
  salvar(); folha.close(); desenhar();
});
addEventListener('hashchange', () => { diaSel = hoje(); mesVisto = diaSel.slice(0, 7); desenhar(); scrollTo(0, 0); });
function atualizar() {
  if (diaVisto !== hoje()) { diaVisto = diaSel = hoje(); mesVisto = diaSel.slice(0, 7); }
  if (!folha.open) desenhar();
  localAuto();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
setInterval(() => { if (!document.hidden) atualizar(); }, 60000);
setInterval(() => { const r = $('#relogio'), t = dataHora(); if (r && r.textContent !== t) r.textContent = t; }, 1000);

desenhar();
localAuto();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) {
  // Quando chega uma versão nova, recarrega sozinho (menos com um formulário aberto).
  const tinha = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !folha.open) location.reload(); });
  navigator.serviceWorker.register('sw.js');
}
