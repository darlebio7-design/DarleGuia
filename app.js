'use strict';
/* ---------- dados (ficam só neste aparelho) ---------- */
const CHAVE = 'darleguia';
const VAZIO = { versao: 1, treinos: [], cardios: [], itens: [], ciclos: [], compromissos: [], calorias: [], cargas: [], medidas: [], sessoes: [], exames: [], glicemias: [], feitos: {} };

function valido(d) {
  return d && typeof d === 'object' && ['treinos', 'cardios', 'itens', 'ciclos'].every(k => Array.isArray(d[k])) &&
    d.feitos && typeof d.feitos === 'object' && ['ocultos', 'compromissos', 'calorias', 'cargas', 'medidas', 'sessoes', 'exames', 'glicemias'].every(k => d[k] === undefined || Array.isArray(d[k])) &&
    (d.exames || []).every(x => Array.isArray(x.resultados)) &&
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
const decimal = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const porData = (a, b) => a.data.localeCompare(b.data);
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
  sino: '<path d="M6 10a6 6 0 0 1 12 0c0 6 2.500 7 2.500 7h-17S6 16 6 10zM10 20.500h4"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  comprimido: '<circle cx="12" cy="12" r="8.500"/><path d="M18 6L6 18"/><path d="M18 6a8.500 8.500 0 0 1-12 12z" fill="currentColor"/>',
  capsula: '<g transform="rotate(-45 12 12)"><rect x="2" y="7.500" width="20" height="9" rx="4.500"/><path d="M12 7.500H6.500a4.500 4.500 0 0 0 0 9H12z" fill="currentColor"/></g>',
  gotas: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z"/>',
  injecao: '<path d="M15 3l6 6M18 6l-3 3M9 7l8 8-6 5-7-7zM4 20l3-3M12 10l2 2M9.500 12.500l2 2"/>',
  xarope: '<path d="M9 3h6v4H9zM8 7h8l1.500 4v10h-11V11zM6.500 14h11"/>',
  lapis: '<path d="M4 20l1-4.500L16.300 4.200a2 2 0 0 1 2.900 0l.6.6a2 2 0 0 1 0 2.900L8.500 19z"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  grafico: '<path d="M4 4v16h16M7.500 15l3.500-4 3 2.500L19 8"/>',
  bandeira: '<path d="M5 21.500V3.500h13l-3 4.500 3 4.500H5"/>',
  ok: '<path d="M5 12.5l5 5 9-11"/>'
};
const icone = n => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${TRACOS[n]}</svg>`;

let timer;
function avisar(t) {
  const a = $('#aviso'); a.textContent = t; a.classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => a.classList.remove('on'), 3500);
}

/* ---------- rotina inicial de treino ---------- */
// Entra uma única vez; depois disso, tudo pode ser alterado ou apagado no app.
const ROTINA = [
  [1, 'Treino de segunda', ['Elevação lateral em pé com halteres', 'Supino inclinado sentado na máquina', 'Crucifixo reto em pé na polia', 'Tríceps barra na polia alta', 'Rosca de punho posterior em pé no cabo', 'Rosca de punho inversa com halteres', 'Abdominal crunch sentado na máquina', 'Panturrilha em pé na máquina']],
  [2, 'Treino de terça', ['Cadeira extensora', 'Hack horizontal', 'Mesa flexora', 'Cadeira adutora', 'Cadeira abdutora', 'Prancha abdominal frontal']],
  [3, 'Treino de quarta', ['Supino reto com barra', 'Supino inclinado com halteres', 'Elevação frontal com barra na polia', 'Rosca bíceps na máquina', 'Rosca scott na máquina', 'Crucifixo em pé na polia']],
  [4, 'Treino de quinta', ['Barra fixa fechada no graviton', 'Barra fixa com pegada supinada', 'Agachamento no Smith', 'Afundo', 'Levantamento terra sumô com barra', 'Stiff com barra', 'Cadeira flexora', 'Cadeira extensora']],
  [5, 'Treino de sexta', ['Elevação lateral em pé com halteres', 'Crucifixo inverso em pé na polia alta', 'Remada sentado na máquina com pegada supinada', 'Tríceps francês sentado com halteres', 'Rosca martelo com corda', 'Hiperextensão lombar no banco romano', 'Encolhimento no Smith']],
  [6, 'Treino de sábado', ['Barra fixa no graviton', 'Barra fixa com pegada supinada', 'Supino inclinado sentado na máquina', 'Remada baixa pronada com pegada aberta', 'Puxada pronada na polia', 'Pulldown com barra', 'Crucifixo sentado na máquina', 'Tríceps barra na polia alta']]
];
// O mesmo exercício em dias diferentes usa o mesmo id, para somar na mesma evolução.
function idDoExercicio(nome) {
  const n = semAcento(nome);
  return db.treinos.flatMap(t => t.exercicios).find(e => semAcento(e.nome) === n)?.id || db.cargas.find(c => semAcento(c.nome || '') === n)?.ex || novoId();
}
function incluirRotina() {
  if (db.rotina) return;
  for (const [dia, nome, exs] of ROTINA) {
    db.treinos.push({ id: novoId(), desde: hoje(), nome, dias: [dia], exercicios: exs.map(n => ({ id: idDoExercicio(n), nome: n, reps: '', carga: '' })) });
  }
  db.rotina = 1; salvar();
}
incluirRotina();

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
  ['treinos', 'Treino', '#f08a1d', () => { const t = treinosDo(hoje()); return db.treinoAtivo ? 'Em andamento' : t.length ? t.map(x => x.nome).join(', ') : db.treinos.length ? 'Sem treino hoje' : 'Criar treinos'; }],
  ['cardio', 'Cardio', '#1f9d63', () => { const m = metaCardio(hoje()); return `${minCardio(hoje())}${m ? ` de ${m}` : ''} min hoje`; }],
  ['med', 'Medicamentos', '#e0487f', () => resumoDoses('med')],
  ['ciclos', 'Ciclo', '#2583d8', () => { const n = db.ciclos.filter(c => cicloAtivo(c, hoje())).length; return n ? `${n} em andamento` : 'Nenhum ativo'; }],
  ['sup', 'Suplementos', '#1f9d63', () => resumoDoses('sup')],
  ['calorias', 'Contagem de Calorias', '#f08a1d', () => `${num(kcalDo(hoje()))}${db.metaKcal ? ` de ${num(db.metaKcal)}` : ''} kcal`],
  ['medidas', 'Peso e Medidas', '#2583d8', () => { const p = db.medidas.filter(m => m.peso).sort(porData).at(-1); return p ? `${num(p.peso)} kg em ${curta(p.data)}` : 'Registrar peso'; }],
  ['resultados', 'Resultados', '#e0487f', () => { const g = glicemias()[0]; return g ? `Glicemia ${num(g.valor)} em ${curta(g.data)}` : 'Exames e glicemia'; }]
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
  resultados: '<rect x="10" y="8" width="44" height="52" rx="8" fill="var(--i)"/><rect x="16" y="15" width="32" height="39" rx="3" fill="#fff"/><rect x="22" y="4" width="20" height="10" rx="5" fill="var(--i)"/><path d="M20 42l6-8 6 5 5-11 7 7" fill="none" stroke="var(--i)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 48h16M21 22h9" stroke="var(--i)" stroke-width="3" stroke-linecap="round" opacity=".45"/>',
  exames: '<path d="M9 6h20v36a10 10 0 0 1-20 0z" fill="var(--i)" opacity=".3"/><path d="M9 26h20v16a10 10 0 0 1-20 0z" fill="var(--i)"/><rect x="6" y="4" width="26" height="7" rx="3.500" fill="var(--i)"/><circle cx="16" cy="35" r="2.500" fill="#fff"/><circle cx="22" cy="43" r="2" fill="#fff"/><rect x="36" y="20" width="24" height="38" rx="5" fill="var(--i)"/><path d="M42 30h12M42 38h12M42 46h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  glicemia: '<rect x="24" y="12" width="35" height="48" rx="10" fill="var(--i)"/><rect x="30" y="19" width="23" height="18" rx="4" fill="#fff"/><path d="M33 29h4l3-5 3 8 2-3h5" stroke="var(--i)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="41.500" cy="48" r="5" fill="#fff"/><path d="M14 5s10 11 10 19a10 10 0 0 1-20 0C4 16 14 5 14 5z" fill="#dc2f2f" stroke="var(--papel)" stroke-width="2.500"/><path d="M9.500 24a4.500 4.500 0 0 0 4 4.500" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>',
  medidas: '<rect x="5" y="8" width="54" height="50" rx="10" fill="var(--i)"/><path d="M14 30a18 18 0 0 1 36 0z" fill="#fff"/><path d="M32 29l7-9" stroke="var(--i)" stroke-width="3.500" stroke-linecap="round"/><path d="M16 44h32M22 50h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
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
function telaSaude(aba, id, id2) {
  if (aba === 'exercicio') { const t = achar('treinos', id), e = t?.exercicios.find(x => x.id === id2); if (e) return telaExercicio(t, e); aba = 'treinos'; }
  if (aba === 'registro') { const x = achar('sessoes', id); if (x) return telaRegistro(x); aba = 'treinos'; id = 'registro'; }
  if (aba === 'evolucao') return telaEvolucao(id);
  if (aba === 'treino' && db.treinos.some(t => t.id === id)) return telaTreino(id);
  if (aba === 'treino') aba = 'treinos';
  if (aba === 'cardio') return CARDIOS[id] ? telaCardio(id) : telaCardios(id === 'registro');
  if (aba === 'treinos') return telaTreinos(id === 'registro');
  if (aba === 'resultados') return `${cabecalho('Resultados', 'saude')}<div class="corpo"></div>${painelResultados()}`;
  if (aba === 'exames') return telaExames();
  if (aba === 'glicemia') return telaGlicemia();
  const sub = SAUDE.find(x => x[0] === aba);
  if (sub) {
    const corpo = { med: abaMed, ciclos: abaCiclos, sup: () => abaItens('sup'), calorias: abaCalorias, medidas: abaMedidas }[aba];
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
    const sub = f ? `<small>Tomado${f === true ? '' : ' às ' + esc(f)}</small>` : `<small>${esc(juntar(i.momentos?.[hr], i.dose))}${atraso ? `${i.dose || i.momentos?.[hr] ? ' · ' : ''}<span class="atraso">não marcado</span>` : ''}</small>`;
    return marcar(dia, chave, i.nome, sub, `<span class="hora">${esc(hr)}</span>`);
  }).join('');
}
/* Séries: são sempre 3. Um registro guarda as 3 séries do dia; kg é a maior carga. */
const SERIES = [0, 1, 2];
const cargaDe = (dia, ex) => db.cargas.find(c => c.data === dia && c.ex === ex);
const seriesDe = c => c?.series || (c ? [{ kg: c.kg, reps: c.reps }] : []);
const ultimaAntes = (dia, ex) => cargasDe(ex).filter(c => c.data < dia).at(-1);
const igualOuLista = l => new Set(l).size === 1 ? l[0] : l.join('/');
function textoCarga(c) {
  const ss = seriesDe(c), kg = ss.map(x => x.kg).filter(Boolean), rp = ss.map(x => x.reps).filter(Boolean);
  return juntar(kg.length && `${igualOuLista(kg.map(num))} kg`, rp.length && `${igualOuLista(rp)} reps`) || 'sem carga';
}
function linhaExercicio(dia, t, e) {
  const ch = chaveEx(t, e), f = !!feito(dia, ch), c = cargaDe(dia, e.id);
  const abre = dia === hoje() ? `data-ir="saude/treino/${esc(t.id)}"` : `data-act="carga" data-id="${esc(e.id)}" data-treino="${esc(t.id)}"`;
  return `<div class="linha comp ${f ? 'feito' : ''}"><button class="abre" ${abre}><span class="txt"><b>${esc(e.nome)}</b><small>${esc(c ? textoCarga(c) : detEx(e))}</small></span></button>${checaEx(dia, t, e)}</div>`;
}
const checaEx = (dia, t, e) => `<button class="checa" data-act="marcar" data-dia="${dia}" data-chave="${esc(chaveEx(t, e))}" aria-pressed="${!!feito(dia, chaveEx(t, e))}" aria-label="Marcar ${esc(e.nome)} como feito"><span class="marca">${icone('ok')}</span></button>`;
const blocosTreino = dia => treinosDo(dia).map(t => `<section><h2>${esc(t.nome)}</h2>${t.exercicios.length
  ? `<div class="lista">${t.exercicios.map(e => linhaExercicio(dia, t, e)).join('')}</div>`
  : '<p class="vazio">Este treino ainda não tem exercícios.</p>'}${dia === hoje() ? botaoTreino(t) : ''}</section>`).join('');

/* ---------- treino em andamento ---------- */
// db.treinoAtivo = { id, data, inicio }. O tempo sai do horário de início,
// então continua certo com a tela bloqueada ou o app fechado.
const crono = () => { const s = Math.max(0, Math.floor((Date.now() - db.treinoAtivo.inicio) / 1000)); return `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`; };
const duracao = seg => { const m = Math.max(1, Math.round(seg / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${p2(m % 60)} min`; };
const ativo = t => db.treinoAtivo?.id === t.id;
const botaoTreino = t => ativo(t) ? `<button class="botao" data-ir="saude/treino/${esc(t.id)}">Continuar treino · <span data-crono>${crono()}</span></button>`
  : `<button class="botao" data-act="iniciar" data-id="${esc(t.id)}">Iniciar treino</button>`;

function telaTreino(id) {
  const t = db.treinos.find(x => x.id === id), on = ativo(t), dia = on ? db.treinoAtivo.data : hoje();
  const fim = db.sessoes.filter(s => s.treino === id && s.data === dia).at(-1);
  const topo = on ? `<div class="crono"><div><b data-crono>${crono()}</b><small>Começou às ${new Date(db.treinoAtivo.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></div><button class="botao" data-act="finalizar">Finalizar treino</button></div>`
    : `${fim ? `<p class="vazio">Treino finalizado hoje em <b>${duracao(fim.seg)}</b>.</p>` : ''}<button class="botao ${fim ? 'claro' : ''}" data-act="iniciar" data-id="${esc(id)}">${fim ? 'Iniciar de novo' : 'Iniciar treino'}</button>`;
  const cartoes = t.exercicios.map((e, n) => {
    const c = cargaDe(dia, e.id), ss = seriesDe(c), u = ultimaAntes(dia, e.id), us = seriesDe(u);
    const cel = (k, i, rot, prev) => `<input data-serie="${i}" data-campo="${k}" type="number" min="0" step="any" inputmode="decimal" value="${esc(decimal(ss[i]?.[k]) ?? '')}" placeholder="${esc(us[i]?.[k] || prev || '')}" aria-label="${rot} da série ${i + 1}, ${esc(e.nome)}">`;
    return `<section class="exe ${feito(dia, chaveEx(t, e)) ? 'feito' : ''}" data-ex="${esc(e.id)}" data-dia="${dia}" data-chave-ex="${esc(chaveEx(t, e))}">
      <div class="exe-topo"><button class="abre" data-ir="saude/exercicio/${esc(id)}/${esc(e.id)}">${mini(e)}<span class="txt"><b>${n + 1}. ${esc(e.nome)}</b><small>${u ? `Última vez: ${esc(textoCarga(u))}` : 'Ver como fazer'}</small></span></button>${checaEx(dia, t, e)}</div>
      <div class="series"><small>Série</small><small>Peso (kg)</small><small>Repetições</small>${SERIES.map(i => `<b>${i + 1}</b>${cel('kg', i, 'Peso', e.carga)}${cel('reps', i, 'Repetições', e.reps)}`).join('')}</div></section>`;
  }).join('');
  return `${cabecalho(esc(t.nome), 'saude/treinos')}<div class="corpo">${topo}
    <div class="exes">${cartoes || '<p class="vazio">Este treino ainda não tem exercícios.</p>'}</div>
    ${on ? '<button class="botao" data-act="finalizar">Finalizar treino</button>' : ''}
    <button class="botao claro" data-act="treino" data-id="${esc(id)}">Editar exercícios</button>
    ${on ? '<button class="botao apagar" data-act="descartar">Descartar cronômetro</button>' : ''}</div>`;
}
function gravarSeries(ex, dia, series, auto) {
  const vale = series.some(x => x.kg || x.reps), c = cargaDe(dia, ex);
  if (!vale) { db.cargas = db.cargas.filter(x => x !== c); return; }
  const d = { series, kg: Math.max(0, ...series.map(x => x.kg || 0)), reps: String(Math.max(0, ...series.map(x => decimal(x.reps) || 0)) || ''), auto };
  if (c) Object.assign(c, d);
  else db.cargas.push({ id: novoId(), ex, nome: nomeEx(ex), data: dia, ...d });
}
// Cada número digitado é salvo na hora; com as 3 repetições preenchidas, o exercício fica feito.
document.addEventListener('input', e => {
  const x = e.target; if (x.dataset.serie === undefined) return;
  const cx = x.closest('.exe'), { ex, dia, chaveEx: ch } = cx.dataset;
  const series = SERIES.map(i => Object.fromEntries(['kg', 'reps'].map(k => [k, decimal($(`[data-serie="${i}"][data-campo="${k}"]`, cx).value) || 0])));
  gravarSeries(ex, dia, series, false);
  if (series.every(s => s.reps) && !feito(dia, ch)) {
    (db.feitos[dia] ||= {})[ch] = agora();
    cx.classList.add('feito'); $('.checa', cx).setAttribute('aria-pressed', 'true'); atualizarSino();
  }
  salvar();
});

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

const detEx = e => juntar(`3 séries${e.reps ? ` de ${e.reps}` : ''}`, e.carga && `${e.carga} kg`);
const linha = (act, id, nome, sub, extra = '') => `<button class="linha" data-act="${act}" data-id="${esc(id)}"><span class="txt"><b>${esc(nome)}</b><small>${esc(sub)}</small>${extra}</span></button>`;

/* Desenho e músculos de cada exercício vêm de exercicios.js. */
const MODELO_POR_NOME = new Map(Object.entries(CATALOGO).flatMap(([k, c]) => [c.t, ...Object.keys(c.nomes)].map(n => [semAcento(n), k])));
const modeloDe = e => e.modelo === 'nenhum' ? null : CATALOGO[e.modelo] ? e.modelo : MODELO_POR_NOME.get(semAcento(e.nome)) || null;
const avisoDesenho = e => { const c = CATALOGO[modeloDe(e)], n = c && Object.keys(c.nomes).find(x => semAcento(x) === semAcento(e.nome)); return n ? c.nomes[n] : ''; };
const mini = e => { const k = modeloDe(e); return k ? `<span class="mini" style="background-image:url(exercicios/${k}.webp)"></span>` : `<svg class="mini sem" viewBox="0 0 64 64" aria-hidden="true" style="--i:var(--suave)">${DESENHOS.treinos}</svg>`; };
const DIAS_LONGOS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const seletor = (itens, attr, atual, nome) => `<nav class="seletor" aria-label="${nome}">${itens.map(([k, n]) => `<button ${attr}="${k}" aria-current="${k === atual}">${n}</button>`).join('')}</nav>`;

function telaTreinos(registro) {
  return `${cabecalho('Treino', 'saude')}<div class="corpo">${seletor([['saude/treinos', 'Plano'], ['saude/treinos/registro', 'Registro']], 'data-ir', registro ? 'saude/treinos/registro' : 'saude/treinos', 'Treino')}${registro ? listaRegistros() : planoSemana()}</div>`;
}
function planoSemana() {
  // O dia de hoje vem primeiro e a semana segue dele; sem dia fixo, por último.
  const h = new Date().getDay(), falta = t => t.dias.length ? Math.min(...t.dias.map(d => (d - h + 7) % 7)) : 9;
  const ts = [...db.treinos].sort((a, b) => falta(a) - falta(b));
  const grupo = t => {
    const f = falta(t), dia = f === 9 ? 'Sem dia fixo' : f === 0 ? `Hoje, ${DIAS_LONGOS[h].toLowerCase()}` : t.dias.length === 1 ? DIAS_LONGOS[t.dias[0]] : diasTexto(t.dias);
    return `<section class="plano ${f === 0 ? 'eh-hoje' : ''}"><div class="plano-topo"><button class="nome-dia" data-ir="saude/treino/${esc(t.id)}"><small>${dia}</small><b>${esc(t.nome)}</b></button>
      ${ativo(t) ? `<button class="iniciar" data-ir="saude/treino/${esc(t.id)}"><span data-crono>${crono()}</span></button>` : `<button class="iniciar" data-act="iniciar" data-id="${esc(t.id)}" aria-label="Iniciar ${esc(t.nome)}">${icone('play')}Iniciar</button>`}</div>
      <div class="exercicios">${t.exercicios.map(e => { const u = cargasDe(e.id).at(-1); return `<div class="ex"><button class="abre" data-ir="saude/exercicio/${esc(t.id)}/${esc(e.id)}">${mini(e)}<span class="txt"><b>${esc(e.nome)}</b><small>${esc(u ? `3 séries · ${textoCarga(u)}` : detEx(e))}</small></span></button>
        <button class="lapis" data-act="exercicio" data-treino="${esc(t.id)}" data-id="${esc(e.id)}" aria-label="Editar ${esc(e.nome)}">${icone('lapis')}</button></div>`; }).join('') || '<p class="vazio">Sem exercícios.</p>'}
      <button class="ex-mais" data-act="exercicio" data-treino="${esc(t.id)}">Adicionar exercício</button></div></section>`;
  };
  return `${ts.length ? ts.map(grupo).join('') : '<p class="vazio">Crie seus treinos e escolha os dias da semana. No dia certo, eles também aparecem em Hoje.</p>'}
    <button class="botao claro" data-act="treino">Novo treino</button>`;
}
function listaRegistros() {
  const l = [...db.sessoes].sort((a, b) => b.inicio - a.inicio);
  return `<section>${l.length ? `<div class="lista">${l.slice(0, 60).map(s => `<button class="linha" data-ir="saude/registro/${esc(s.id)}"><span class="txt"><b>${esc(s.nome)}</b><small>${juntar(`${SEM[deIso(s.data).getDay()]}, ${curta(s.data)}`, duracao(s.seg), `${s.feitos} de ${s.total} feitos`)}</small></span><span class="seta">›</span></button>`).join('')}</div>`
    : '<p class="vazio">Cada treino iniciado e finalizado aparece aqui, com tempo, carga total e músculos trabalhados.</p>'}</section>${listaEvolucao()}`;
}

function mapaMuscular(p, s) {
  const cls = m => !m ? 'sil' : p.includes(m) ? 'm1' : s.includes(m) ? 'm2' : 'm0';
  const nomes = l => [...new Set(l.map(m => MUSCULOS[m]))].join(', ');
  return `<svg class="mapa" viewBox="30 15 1190 1140" role="img" aria-label="Músculos principais: ${nomes(p) || 'nenhum'}. Auxiliares: ${nomes(s) || 'nenhum'}.">${MAPA_MUSCULAR.map(([, m, t, d]) => `<path class="${cls(m)}" transform="${t}" d="${d}"/>`).join('')}</svg>`;
}
const legendaMusculos = (p, s) => { const n = l => [...new Set(l.map(m => MUSCULOS[m]))].join(', '); return `<p class="legenda"><span><i class="m1"></i><b>Principais:</b> ${n(p)}</span>${s.length ? `<span><i class="m2"></i><b>Auxiliares:</b> ${n(s)}</span>` : ''}</p>`; };

let vistaEx = 'imagem', origemEx = 'saude/treinos';
function telaExercicio(t, e) {
  const k = modeloDe(e), c = CATALOGO[k], aviso = avisoDesenho(e), l = [...cargasDe(e.id)].reverse().slice(0, 3);
  const vista = !c ? '<p class="vazio">Este exercício ainda não tem desenho. Toque em Editar exercício e escolha um parecido na lista.</p>'
    : vistaEx === 'musculo' ? `<div class="quadro">${mapaMuscular(c.p, c.s)}${legendaMusculos(c.p, c.s)}</div>`
    : vistaEx === 'descricao' ? `<ol class="quadro passos">${c.como.map(x => `<li>${x}</li>`).join('')}</ol>`
    : `<div class="quadro"><div class="desenho" style="background-image:url(exercicios/${k}.webp)" role="img" aria-label="Desenho do exercício: posição inicial e final"></div>${aviso ? `<p class="dica">${aviso}</p>` : ''}</div>`;
  return `${cabecalho('Detalhes do Exercício', origemEx)}<div class="corpo"><div class="ficha"><b>${esc(e.nome)}</b><span>${c ? c.g : 'Exercício próprio'}</span></div>
    ${c ? seletor([['imagem', 'Imagem'], ['musculo', 'Músculo'], ['descricao', 'Descrição']], 'data-vista', vistaEx, 'Detalhes') : ''}${vista}
    ${l.length ? `<section style="margin-top:20px"><div class="titulo"><h2>Últimos registros</h2><button class="link" data-ir="saude/evolucao/${esc(e.id)}">Ver evolução</button></div><div class="lista">${l.map(x => `<div class="linha"><span class="txt"><b>${esc(textoCarga(x))}</b><small>${curta(x.data)}</small></span></div>`).join('')}</div></section>` : ''}
    <button class="botao claro" data-act="exercicio" data-treino="${esc(t.id)}" data-id="${esc(e.id)}">Editar exercício</button></div>`;
}

function telaRegistro(s) {
  // Treinos antigos não guardavam a lista de exercícios; usa a do treino atual.
  const exs = s.exs || achar('treinos', s.treino)?.exercicios || [];
  const feitos = exs.map(e => ({ e, c: cargaDe(s.data, e.id) })).filter(x => x.c || feito(s.data, `ex:${s.treino}:${x.e.id}`));
  const series = feitos.flatMap(x => seriesDe(x.c)).filter(x => x.kg || x.reps), reps = series.reduce((n, x) => n + (decimal(x.reps) || 0), 0);
  const carga = series.reduce((n, x) => n + (x.kg || 0) * (decimal(x.reps) || 0), 0);
  const cs = feitos.map(x => CATALOGO[modeloDe(x.e)]).filter(Boolean), p = [...new Set(cs.flatMap(c => c.p))], aux = [...new Set(cs.flatMap(c => c.s))].filter(m => !p.includes(m));
  // Estimativa: musculação a 3,5 MET × peso corporal × horas.
  const peso = db.medidas.filter(m => m.peso).sort(porData).filter((m, n) => n === 0 || m.data <= s.data).at(-1)?.peso;
  const tempo = `${p2(Math.floor(s.seg / 3600))}:${p2(Math.floor(s.seg / 60) % 60)}:${p2(s.seg % 60)}`;
  const n = (rot, v) => `<div><small>${rot}</small><b>${v}</b></div>`;
  return `${cabecalho(deIso(s.data).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }), 'saude/treinos/registro')}<div class="corpo">
    <h2 class="nome-registro">${esc(s.nome)}</h2>
    <div class="numeros">${n('Exercícios', feitos.length)}${n('Séries', series.length)}${n('Repetições', num(reps))}${n('Carga de treino', `${num(Math.round(carga))} kg`)}${n('Tempo', tempo)}${n('Calorias (estim.)', peso ? `${num(Math.round(3.5 * peso * s.seg / 3600))} kcal` : '–')}</div>
    ${peso ? '' : '<p class="dica">Registre seu peso em Peso e Medidas para estimar as calorias.</p>'}
    ${p.length ? `<div class="quadro">${mapaMuscular(p, aux)}${legendaMusculos(p, aux)}</div>` : ''}
    ${feitos.map(({ e, c }) => `<section class="reg"><div class="reg-topo">${mini(e)}<b>${esc(e.nome)}</b>${c ? `<button data-ir="saude/evolucao/${esc(e.id)}" aria-label="Evolução de ${esc(e.nome)}">${icone('grafico')}</button>` : ''}</div>
      ${c ? seriesDe(c).map((x, i) => x.kg || x.reps ? `<p>#${i + 1}: ${juntar(x.kg && `${num(x.kg)} kg`, x.reps && `${esc(x.reps)} reps`).replace(' · ', ' × ')}</p>` : '').join('') : '<p>Feito, sem carga anotada</p>'}</section>`).join('') || '<p class="vazio">Nenhum exercício anotado neste treino.</p>'}
    <button class="botao claro" data-act="sessao" data-id="${esc(s.id)}">Editar ou apagar registro</button></div>`;
}

/* ---------- cardio ---------- */
const CARDIOS = { esteira: 'Esteira', bicicleta: 'Bicicleta', escada: 'Escada', step: 'Step', caminhada: 'Caminhada', corrida: 'Corrida' };
const chaveCardio = c => Object.keys(CARDIOS).find(k => k === semAcento(c.tipo));
const COM_DISTANCIA = ['caminhada', 'corrida'];
const semZero = (n, casas) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const velocidade = (min, km) => min > 0 && km > 0 ? `${semZero(km / (min / 60), 1)}\u00a0km/h` : '';
// Pace: minutos e segundos para cada km.
const pace = (min, km) => { if (!(min > 0 && km > 0)) return ''; const s = Math.round(min * 60 / km); return `${Math.floor(s / 60)}:${p2(s % 60)}\u00a0/km`; };
const ritmo = c => c.km && juntar(`${num(c.km)} km`, velocidade(c.min, c.km), pace(c.min, c.km));
const calculo = (min, km) => `<div class="numeros calculo" aria-live="polite"><div><small>Velocidade</small><b>${velocidade(min, km) || '–'}</b></div><div><small>Pace</small><b>${pace(min, km) || '–'}</b></div></div>`;
const camposDistancia = c => campo('Distância (km)', 'km', c.km ? String(c.km).replace('.', ',') : '', 'inputmode="decimal" placeholder="Ex.: 5,2"') + calculo(Number(c.min), decimal(c.km));
function recalcular(f) { const x = $('.calculo', f); if (x) x.outerHTML = calculo(Number(f.elements.min.value), decimal(f.elements.km.value)); }
// Aceita vazio; texto que não é número maior que zero é recusado.
const kmInvalido = f => f.elements.km && val(f, 'km') && !(decimal(val(f, 'km')) > 0);
const miniCardio = k => `<span class="mini" style="background-image:url(exercicios/cardio-${k}.webp)"></span>`;
const quandoCardio = c => juntar(`${SEM[deIso(c.data).getDay()]}, ${curta(c.data)}`, c.hora);
const cardiosDe = k => db.cardios.filter(c => !k || chaveCardio(c) === k).sort((a, b) => (b.data + (b.hora || '')).localeCompare(a.data + (a.hora || '')));
const linhaCardio = c => linha('cardio', c.id, c.tipo, juntar(`${c.min} min`, quandoCardio(c), ritmo(c), c.obs));
const minSemana = l => { const ini = iso(somar(new Date(), -6)); return l.filter(c => c.data >= ini && c.data <= hoje()).reduce((t, c) => t + Number(c.min), 0); };

function telaCardios(registro) {
  return `${cabecalho('Cardio', 'saude')}<div class="corpo">${seletor([['saude/cardio', 'Opções'], ['saude/cardio/registro', 'Registro']], 'data-ir', registro ? 'saude/cardio/registro' : 'saude/cardio', 'Cardio')}${registro ? registroCardio() : opcoesCardio()}</div>`;
}
const opcoesCardio = () => `${metaDoCardio(hoje())}<section class="plano">${Object.entries(CARDIOS).map(([k, n]) => {
  const u = cardiosDe(k)[0];
  return `<div class="ex"><button class="abre" data-ir="saude/cardio/${k}">${miniCardio(k)}<span class="txt"><b>${n}</b><small>${u ? juntar(`${u.min} min`, quandoCardio(u)) : 'Nenhum registro'}</small></span><span class="seta">›</span></button></div>`;
}).join('')}</section>`;
function registroCardio() {
  const l = cardiosDe();
  return `<section>${l.length ? `<h2>${minSemana(l)} min nos últimos 7 dias</h2><div class="lista">${l.map(linhaCardio).join('')}</div>`
    : '<p class="vazio">Tudo o que você salvar em cada opção de cardio aparece aqui.</p>'}
    <button class="botao claro" data-act="meta-cardio">${db.metaCardio?.min ? 'Alterar meta diária' : 'Definir meta diária'}</button></section>`;
}

let rascunho = null; // o que está sendo preenchido na tela, para não se perder se ela for redesenhada
const camposCardio = c => `${campo('Tempo (minutos)', 'min', c.min, 'type="number" min="1" inputmode="numeric" required')}
  <div class="dupla">${campo('Dia', 'data', c.data, 'type="date" required')}${campo('Horário', 'hora', c.hora, 'type="time"')}</div>`;
function telaCardio(k) {
  const l = cardiosDe(k), comKm = l.filter(x => x.km), km = comKm.reduce((t, x) => t + Number(x.km), 0), minKm = comKm.reduce((t, x) => t + Number(x.min), 0), n = (rot, v) => `<div><small>${rot}</small><b>${v}</b></div>`;
  const c = rascunho || { data: hoje(), hora: agora() };
  return `${cabecalho(CARDIOS[k], 'saude/cardio')}<div class="corpo">
    <div class="quadro"><div class="desenho baixo" style="background-image:url(exercicios/cardio-${k}.webp)" role="img" aria-label="Desenho: ${CARDIOS[k]}"></div></div>
    <form class="quadro" data-cardio="${k}">${camposCardio(c)}${COM_DISTANCIA.includes(k) ? camposDistancia(c) : ''}${obs(c.obs)}<button class="botao">Salvar</button></form>
    ${l.length ? `<div class="numeros">${n('Registros', l.length)}${n('Tempo total', `${num(l.reduce((t, x) => t + Number(x.min), 0))} min`)}${n('Últimos 7 dias', `${minSemana(l)} min`)}${km ? n('Distância total', `${num(km)} km`) + n('Vel. média', velocidade(minKm, km)) + n('Pace médio', pace(minKm, km)) : ''}</div>
    <section><h2>Registros</h2><div class="lista">${l.map(x => linha('cardio', x.id, `${x.min} min`, juntar(quandoCardio(x), ritmo(x), x.obs))).join('')}</div></section>` : ''}</div>`;
}

const FORMAS = { comprimido: 'Comprimido', capsula: 'Cápsula', gotas: 'Gotas', xarope: 'Líquido', injecao: 'Injeção' };
const MOMENTOS = ['Em jejum', 'Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Ao deitar'];
const CAPSULA = '<svg class="capsula" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="88" fill="#dc2f2f" opacity=".2"/><circle cx="90" cy="90" r="67" fill="#dc2f2f"/><g transform="rotate(-45 90 90)"><path d="M90 71H61a19 19 0 0 0 0 38h29z" fill="#fff"/><path d="M90 71h29a19 19 0 0 1 0 38H90z" fill="#8f1717"/></g></svg>';
function abaMed() {
  const dia = hoje(), l = db.itens.filter(i => i.tipo === 'med'), ds = doses(dia).filter(d => d.i.tipo === 'med'), n = ds.filter(d => feito(dia, d.chave)).length;
  const fora = l.filter(i => !ds.some(d => d.i === i));
  const cartao = ({ i, h, chave }, k) => {
    const f = feito(dia, chave), id = esc(i.id), nome = esc(i.nome), quando = juntar(i.momentos?.[h], h);
    return `<div class="dose ${f ? 'tomada' : ''}"><button class="ponto" data-act="marcar" data-dia="${dia}" data-chave="${esc(chave)}" aria-pressed="${!!f}" aria-label="Tomei ${nome}, ${esc(quando)}"><span class="marca">${icone('ok')}</span></button>
      <div class="remedio tom${Math.min(2, Math.floor(k * 3 / ds.length))}">${icone(FORMAS[i.forma] ? i.forma : 'comprimido')}<span class="txt"><b>${nome}</b><span>${esc(quando)}</span>${i.dose ? `<span>${esc(i.dose)}</span>` : ''}${f ? `<span class="st">Tomado${f === true ? '' : ` às ${esc(f)}`}</span>` : h < agora() ? '<span class="st">Não marcado</span>' : ''}</span>
      <span class="botoes"><button data-act="lembretes" data-id="${id}" aria-label="Criar lembrete de ${nome}">${icone('sino')}</button><button data-act="item" data-id="${id}" aria-label="Editar ${nome}">${icone('lapis')}</button></span></div></div>`;
  };
  return `<div class="topo-med">${CAPSULA}<h2>${ds.length ? 'Remédios de hoje' : 'Nenhum remédio para hoje'}</h2>${ds.length ? `<p>${n} de ${ds.length} tomados</p>` : ''}</div>
    ${ds.length ? `<div class="doses">${ds.map(cartao).join('')}</div>` : ''}
    <button class="novo-med" data-act="item" data-tipo="med"><i>${icone('mais')}</i>Adicionar medicamento</button>
    ${fora.length ? `<section><h2>Outros dias e pausados</h2><div class="lista">${fora.map(i => linha('item', i.id, i.nome, juntar(i.pausado && 'pausado', i.dose, i.horarios.join(', '), diasTexto(i.dias), db.ciclos.find(c => c.id === i.ciclo)?.nome))).join('')}</div></section>` : ''}
    <section>${l.some(i => !i.pausado) ? `<button class="botao claro" data-act="lembretes" data-tipo="med">Criar todos os lembretes</button>
    <p class="dica">O sino cria o alarme de um remédio e este botão cria o de todos, no Calendário do iPhone. Se mudar um horário aqui, ajuste lá também.</p>` : ''}
    <button class="botao claro" data-act="colar-med">Colar uma lista</button></section>`;
}
// Uma linha por remédio: nome; dose; horário e momento, separados por vírgula.
function lerLista(texto) {
  return texto.split('\n').map(x => x.trim()).filter(Boolean).map(linha => {
    const [nome, dose = '', hs = ''] = linha.split(';').map(x => x.trim()), momentos = {}, horarios = [];
    for (const p of hs.split(',')) {
      const m = p.trim().match(/^(\d{1,2})[:h](\d{2})\s*(.*)$/i), mo = m?.[3] && MOMENTOS.find(x => semAcento(x) === semAcento(m[3]));
      if (!m || m[1] > 23 || m[2] > 59 || (m[3] && !mo)) throw linha;
      const h = `${m[1].padStart(2, '0')}:${m[2]}`; horarios.push(h); if (mo) momentos[h] = mo;
    }
    if (!nome) throw linha;
    return { tipo: 'med', nome, dose, forma: 'comprimido', horarios: [...new Set(horarios)].sort(), momentos, dias: [0, 1, 2, 3, 4, 5, 6], ciclo: '', obs: '', pausado: false };
  });
}
function formColar() {
  abrir('Colar uma lista', `<p class="dica">Uma linha por remédio, com nome, dose e horários separados por ponto e vírgula. Exemplo:<br>Vitamina; 1 comprimido; 08:00 Café da manhã</p>
    <label>Lista<textarea name="lista" rows="6" required></textarea></label>`, f => {
    let l; try { l = lerLista(val(f, 'lista')); } catch (x) { return erro(`Não entendi esta linha:\n${x}`); }
    const novos = l.filter((x, n) => !db.itens.some(i => i.tipo === 'med' && semAcento(i.nome) === semAcento(x.nome)) && l.findIndex(y => semAcento(y.nome) === semAcento(x.nome)) === n);
    if (!novos.length) return erro('Esses remédios já estão cadastrados.');
    novos.forEach(x => db.itens.push({ id: novoId(), desde: hoje(), ...x }));
    avisar(`${novos.length} ${novos.length === 1 ? 'remédio adicionado' : 'remédios adicionados'}`);
  });
}

function abaItens(tipo) {
  const l = db.itens.filter(i => i.tipo === tipo), ds = linhasDoses(hoje(), tipo);
  return `${ds ? `<section><h2>Para tomar hoje</h2><div class="lista">${ds}</div></section>` : ''}
  <section>${l.length ? `<h2>Meus suplementos</h2><div class="lista">${l.map(i => linha('item', i.id, i.nome, juntar(i.pausado && 'pausado', i.dose, i.horarios.join(', '), diasTexto(i.dias), db.ciclos.find(c => c.id === i.ciclo)?.nome))).join('')}</div>`
    : '<p class="vazio">Cadastre o suplemento, a dose e os horários. Ele aparece aqui e em Hoje para você marcar quando tomar.</p>'}
    <button class="botao" data-act="item" data-tipo="${tipo}">Novo suplemento</button>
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

/* ---------- evolução ---------- */
const achaExercicio = id => { for (const t of db.treinos) { const e = t.exercicios.find(x => x.id === id); if (e) return { t, e }; } };
const nomeEx = id => achaExercicio(id)?.e.nome || db.cargas.find(c => c.ex === id)?.nome || 'Exercício';
const cargasDe = id => db.cargas.filter(c => c.ex === id).sort(porData);
const semPeso = l => !l.some(c => c.kg > 0);
const serieEvolucao = l => semPeso(l) ? l.map(c => ({ data: c.data, v: decimal(c.reps) || 0 })).filter(p => p.v) : l.filter(c => c.kg > 0).map(c => ({ data: c.data, v: c.kg }));
const variacao = (a, b, un) => { const d = Math.round((b - a) * 100) / 100; return `${d > 0 ? '+' : ''}${num(d)} ${un}`; };

function listaEvolucao() {
  const ids = [...new Set(db.cargas.map(c => c.ex))];
  return `<section><h2>Evolução</h2>${ids.length ? `<div class="lista">${ids.map(id => {
    const l = cargasDe(id), un = semPeso(l) ? 'reps' : 'kg', ps = serieEvolucao(l), a = ps[0]?.v || 0, b = ps.at(-1)?.v || 0;
    return `<button class="linha" data-ir="saude/evolucao/${esc(id)}"><span class="txt"><b>${esc(nomeEx(id))}</b><small>${ps.length > 1 ? `${num(a)} → ${num(b)} ${un} (${variacao(a, b, un)})` : `${num(b)} ${un}, primeiro registro`}</small></span><span class="seta">›</span></button>`;
  }).join('')}</div>` : '<p class="vazio">Anote o peso e as repetições durante o treino. O progresso de cada exercício aparece aqui.</p>'}</section>`;
}
function telaEvolucao(id) {
  const l = cargasDe(id), ps = serieEvolucao(l);
  return `${cabecalho(esc(nomeEx(id)), 'saude/treinos/registro')}<div class="corpo">${l.length ? `${ps.length ? `<section>${semPeso(l) ? grafico(ps, 'reps', 'Repetições') : grafico(ps, 'kg', 'Maior carga do dia')}</section>` : ''}
    <section><h2>Registros</h2><div class="lista">${[...l].reverse().map(c => linha('registro', c.id, textoCarga(c), deIso(c.data).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }))).join('')}</div></section>` : '<p class="vazio">Nenhuma carga anotada.</p>'}</div>`;
}

const MEDIDAS = [['peso', 'Peso', 'kg'], ['gordura', 'Gordura', '%'], ['cintura', 'Cintura', 'cm'], ['abdomen', 'Abdômen', 'cm'], ['quadril', 'Quadril', 'cm'], ['peito', 'Peito', 'cm'], ['braco', 'Braço', 'cm'], ['coxa', 'Coxa', 'cm'], ['panturrilha', 'Panturrilha', 'cm']];
let medidaVista = 'peso';
/* ---------- resultados: exames e glicemia ---------- */
const glicemias = () => [...db.glicemias].sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
const dataLonga = d => deIso(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
function painelResultados() {
  const n = db.exames.length, g = glicemias()[0];
  return `<nav class="painel" aria-label="Resultados"><div>${[['exames', 'Exames', '#2583d8', n ? `${n} ${n === 1 ? 'registrado' : 'registrados'}` : 'Registrar exame'], ['glicemia', 'Glicemia Capilar', '#1f9d63', g ? `${num(g.valor)} em ${curta(g.data)}` : 'Registrar glicemia']]
    .map(([k, nome, cor, info]) => `<button data-ir="saude/${k}" style="--i:${cor}"><b>${nome}</b><svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS[k]}</svg><small>${info}</small></button>`).join('')}</div></nav>`;
}
function telaExames() {
  const l = [...db.exames].sort((a, b) => b.data.localeCompare(a.data));
  return `${cabecalho('Exames', 'saude/resultados')}<div class="corpo"><button class="botao" data-act="exame" style="margin:0 0 16px">Novo exame</button>
    ${l.length ? l.map(x => `<section class="plano exame"><div class="plano-topo"><span class="nome-dia"><small>${juntar(dataLonga(x.data), esc(x.local))}</small><b>${esc(x.nome)}</b></span><button class="editar" data-act="exame" data-id="${esc(x.id)}" aria-label="Editar ${esc(x.nome)}">${icone('lapis')}</button></div>
      ${x.resultados.length ? `<dl>${x.resultados.map(y => `<div><dt>${esc(y.item || 'Resultado')}${y.ref ? `<small>Referência: ${esc(y.ref)}</small>` : ''}</dt><dd>${esc(juntar(y.valor, y.un).replace(' · ', ' '))}</dd></div>`).join('')}</dl>` : '<p class="nota">Sem resultado anotado</p>'}${x.obs ? `<p class="nota">${esc(x.obs)}</p>` : ''}</section>`).join('')
      : '<p class="vazio">Anote o nome do exame, a data e cada resultado. Um exame pode ter vários resultados, como o hemograma.</p>'}</div>`;
}
const htmlRes = (y = {}) => `<div class="item"><div class="dupla"><label>Item<input data-r="item" value="${esc(y.item)}" placeholder="Ex.: HDL" autocomplete="off"></label><label>Resultado<input data-r="valor" value="${esc(y.valor)}" autocomplete="off"></label></div>
  <div class="dupla"><label>Unidade<input data-r="un" value="${esc(y.un)}" placeholder="Ex.: mg/dL" autocomplete="off"></label><label>Referência<input data-r="ref" value="${esc(y.ref)}" autocomplete="off"></label></div>
  <button type="button" class="tirar" data-act="tirar-res">Remover resultado</button></div>`;
function formExame(x) {
  abrir(x ? 'Editar exame' : 'Novo exame', `${campo('Exame', 'nome', x?.nome, 'required placeholder="Ex.: Colesterol" list="nomes-exames"')}
    <datalist id="nomes-exames">${[...new Set([...db.exames.map(y => y.nome), 'Hemograma', 'Glicemia de jejum', 'Hemoglobina glicada', 'Colesterol e triglicerídeos', 'Creatinina e ureia', 'TGO e TGP', 'TSH e T4 livre', 'Vitamina D', 'Vitamina B12', 'Ácido úrico', 'Urina'])].map(n => `<option>${esc(n)}</option>`).join('')}</datalist>
    <div class="dupla">${campo('Data', 'data', x?.data || hoje(), 'type="date" required')}${campo('Local (opcional)', 'local', x?.local)}</div>
    <div class="campo">Resultados<div id="res" style="margin-top:6px">${(x ? x.resultados : [{}]).map(htmlRes).join('')}</div><button type="button" class="link" data-act="mais-res">Adicionar resultado</button></div>${obs(x?.obs)}`,
  f => {
    const resultados = $$('#res .item', f).map(d => Object.fromEntries($$('[data-r]', d).map(i => [i.dataset.r, i.value.trim()])));
    if (resultados.some(y => !y.valor && (y.item || y.un || y.ref))) return erro('Há um item sem resultado. Preencha o resultado ou remova o item.');
    gravar('exames', x, { nome: val(f, 'nome'), data: val(f, 'data'), local: val(f, 'local'), resultados: resultados.filter(y => y.valor), obs: val(f, 'obs') });
  }, remover('exames', x));
}

const MOMENTOS_GLI = ['Em jejum', 'Depois do café', 'Antes do almoço', 'Depois do almoço', 'Antes do jantar', 'Depois do jantar', 'Ao deitar', 'Madrugada'];
let momentoVisto = '';
// Meta em jejum: valor abaixo de db.metaGli.geral. Depois das refeições só há meta se for definida; nos outros momentos, não há. Menos de 70 nunca conta como "na meta".
const metaGli = m => { const x = db.metaGli || { geral: 99 }; return (m === 'Em jejum' ? x.geral : m?.startsWith('Depois') ? x.depois : 0) || 0; };
const BAIXA = 70;
const naMeta = g => g.valor >= BAIXA && g.valor < metaGli(g.momento);
const situacao = g => g.valor < BAIXA ? `<small class="sit fora">Baixa: menos de ${BAIXA}</small>` : !metaGli(g.momento) ? '' : naMeta(g) ? '<small class="sit">Na meta</small>' : '<small class="sit fora">Fora da meta</small>';
function formMetaGli() {
  const x = db.metaGli || { geral: 99 }, a = 'type="number" min="71" max="400" step="1" inputmode="numeric"';
  abrir('Meta de glicemia', `${campo('Em jejum, abaixo de (mg/dL)', 'geral', x.geral || '', a)}${campo('Depois das refeições, abaixo de (opcional)', 'depois', x.depois || '', a)}
    <p class="dica">A meta usa o momento marcado em cada medição. Deixe um campo em branco para ficar sem aquela meta.</p>`,
  f => { db.metaGli = { geral: Number(val(f, 'geral')) || 0, depois: Number(val(f, 'depois')) || 0 }; });
}
const camposGlicemia = g => `${campo('Glicemia (mg/dL)', 'valor', g.valor, 'type="number" min="10" max="999" step="1" inputmode="numeric" required')}
  <label>Momento<select name="momento"><option value="">Não informar</option>${MOMENTOS_GLI.map(m => `<option ${m === g.momento ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
  <div class="dupla">${campo('Dia', 'data', g.data, 'type="date" required')}${campo('Horário', 'hora', g.hora, 'type="time" required')}</div>${obs(g.obs)}`;
const lerGlicemia = f => ({ valor: Number(val(f, 'valor')), momento: val(f, 'momento'), data: val(f, 'data'), hora: val(f, 'hora'), obs: val(f, 'obs') });
function telaGlicemia() {
  const todas = glicemias(), ms = MOMENTOS_GLI.filter(m => todas.some(g => g.momento === m));
  if (!ms.includes(momentoVisto)) momentoVisto = '';
  const l = todas.filter(g => !momentoVisto || g.momento === momentoVisto), ini = iso(somar(new Date(), -6));
  const sete = l.filter(g => g.data >= ini && g.data <= hoje()), metas = [...new Set(l.map(g => metaGli(g.momento)))], meta = metas.length === 1 ? metas[0] : 0;
  const media = x => x.length ? num(Math.round(x.reduce((t, g) => t + g.valor, 0) / x.length)) : '–', vs = l.map(g => g.valor);
  const n = (rot, v) => `<div><small>${rot}</small><b>${v}</b></div>`;
  const pts = l.slice(0, 60).reverse().map(g => ({ data: g.data, v: g.valor, f: (Number(g.hora.slice(0, 2)) + Number(g.hora.slice(3)) / 60) / 24, rot: juntar(curta(g.data), g.hora, !momentoVisto && g.momento) }));
  return `${cabecalho('Glicemia Capilar', 'saude/resultados')}<div class="corpo">
    <svg class="ilustra" style="--i:#1f9d63" viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS.glicemia}</svg>
    <button class="meta-gli" data-act="meta-gli"><span>${[['Em jejum', 'Meta em jejum'], ['Depois do café', 'Meta depois das refeições']].filter(([m]) => metaGli(m)).map(([m, t]) => `${t}: abaixo de <b>${metaGli(m)} mg/dL</b>`).join('<br>') || 'Definir meta de glicemia'}</span>${icone('lapis')}</button>
    <form class="quadro" data-glicemia>${camposGlicemia(rascunho || { data: hoje(), hora: agora() })}<button class="botao">Salvar</button></form>
    ${todas.length ? `${ms.length > 1 ? `<nav class="abas" aria-label="Momento">${['', ...ms].map(m => `<button data-act="ver-momento" data-m="${m}" aria-current="${m === momentoVisto}">${m || 'Todas'}</button>`).join('')}</nav>` : ''}
    <div class="numeros">${n('Média 7 dias', media(sete))}${n('Menor', num(Math.min(...vs)))}${n('Maior', num(Math.max(...vs)))}</div>
    ${sete.some(g => metaGli(g.momento)) ? `<p class="na-meta">Últimos 7 dias: <b>${sete.filter(naMeta).length} de ${sete.filter(g => metaGli(g.momento)).length}</b> ${momentoVisto || metaGli('Depois do café') ? '' : 'em jejum '}na meta</p>` : ''}
    <section>${grafico(pts, 'mg/dL', momentoVisto || 'Glicemia', !!momentoVisto, meta)}</section>
    <section><h2>Registros</h2><div class="lista">${l.map(g => linha('glicemia', g.id, `${num(g.valor)} mg/dL`, juntar(`${SEM[deIso(g.data).getDay()]}, ${curta(g.data)}`, g.hora, g.momento, g.obs), situacao(g))).join('')}</div></section>` : ''}</div>`;
}
function formGlicemia(g) {
  abrir(g ? 'Editar glicemia' : 'Registrar glicemia', camposGlicemia(g || { data: hoje(), hora: agora() }), f => gravar('glicemias', g, lerGlicemia(f)),
    g && (() => { if (!confirm(`Apagar a glicemia de ${curta(g.data)}, ${g.hora}?`)) return false; db.glicemias = db.glicemias.filter(x => x !== g); }));
}

function abaMedidas() {
  const l = [...db.medidas].sort(porData), com = MEDIDAS.filter(([k]) => l.some(m => m[k]));
  const [k, nome, un] = com.find(m => m[0] === medidaVista) || com[0] || [];
  return `<section>${com.length > 1 ? `<nav class="abas" aria-label="Medida">${com.map(([c, n]) => `<button data-act="ver-medida" data-k="${c}" aria-current="${c === k}">${n}</button>`).join('')}</nav>` : ''}
    ${k ? grafico(l.filter(m => m[k]).map(m => ({ data: m.data, v: m[k] })), un, nome) : '<p class="vazio">Registre seu peso e, se quiser, suas medidas. Preencha só o que medir no dia.</p>'}
    <button class="botao" data-act="medida">Registrar medidas</button></section>
  ${l.length ? `<section><h2>Registros</h2><div class="lista">${l.reverse().map(m => linha('medida', m.id, deIso(m.data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }), juntar(...MEDIDAS.map(([c, n, u]) => m[c] && `${n} ${num(m[c])} ${u}`)))).join('')}</div></section>` : ''}`;
}

// Gráfico de linha de uma série. Tocar ou arrastar mostra o valor de cada data;
// os mesmos valores estão na lista de registros abaixo dele.
let pontosGraf = [];
function grafico(pts, un, nome, compara = true, meta = 0) {
  const L = 340, A = 190, x0 = 40, x1 = L - 16, y0 = A - 26, y1 = 14, vs = pts.map(p => p.v);
  let mi = Math.min(...vs, meta || Infinity), ma = Math.max(...vs, meta);
  if (mi === ma) { mi -= 1; ma += 1; }
  const bruto = (ma - mi) / 3, pot = 10 ** Math.floor(Math.log10(bruto)), passo = [1, 2, 2.5, 5, 10].map(m => m * pot).find(p => p >= bruto);
  mi = Math.max(0, Math.floor(mi / passo) * passo); ma = Math.ceil(ma / passo) * passo;
  const pos = p => diasEntre(pts[0].data, p.data) + (p.f || 0) - (pts[0].f || 0), dias = pos(pts.at(-1)) || 1; // f: fração do dia
  const X = p => pts.length === 1 ? (x0 + x1) / 2 : x0 + pos(p) / dias * (x1 - x0), Y = v => y0 - (v - mi) / (ma - mi) * (y0 - y1);
  pontosGraf = pts.map(p => ({ ...p, x: X(p), y: Y(p.v), un }));
  let grade = '';
  for (let n = 0; n <= Math.round((ma - mi) / passo); n++) { const v = mi + n * passo; grade += `<path class="g" d="M${x0} ${Y(v)}H${x1}"/><text x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end">${num(Math.round(v * 100) / 100)}</text>`; }
  if (meta) grade += `<path class="meta-g" d="M${x0} ${Y(meta)}H${x1}"/>`;
  const u = pontosGraf.at(-1);
  return `<figure class="grafico"><figcaption><span>${nome}</span><b id="leitura">${num(u.v)} ${un}</b><small id="leitura-data">${u.rot || curta(u.data)}</small>${compara && pts.length > 1 ? `<small>${variacao(vs[0], vs.at(-1), un)} desde ${curta(pts[0].data)}</small>` : ''}</figcaption>
    <svg id="graf" viewBox="0 0 ${L} ${A}" tabindex="0" role="img" aria-label="${nome}: de ${num(vs[0])} para ${num(vs.at(-1))} ${un}, ${pts.length} registros. Use as setas para ver cada data.">${grade}
    <text x="${pts.length > 1 ? x0 : (x0 + x1) / 2}" y="${A - 6}" text-anchor="${pts.length > 1 ? 'start' : 'middle'}">${curta(pts[0].data)}</text>${pts.length > 1 ? `<text x="${x1}" y="${A - 6}" text-anchor="end">${curta(u.data)}</text>` : ''}
    <path id="mira" class="mira" d="M${u.x} ${y1}V${y0}"/><path class="l" d="M${pontosGraf.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}"/>
    ${pts.length <= 20 ? pontosGraf.map(p => `<circle class="p" cx="${p.x}" cy="${p.y}" r="4"/>`).join('') : ''}<circle id="foco" class="p" cx="${u.x}" cy="${u.y}" r="6"/></svg>${meta ? `<p class="leg-meta"><i></i>Meta: abaixo de ${num(meta)} ${un}</p>` : ''}</figure>`;
}
let pontoAtual = -1;
function focarPonto(n) {
  const p = pontosGraf[n]; if (!p || !$('#graf')) return;
  pontoAtual = n;
  $('#leitura').textContent = `${num(p.v)} ${p.un}`; $('#leitura-data').textContent = p.rot || curta(p.data);
  $('#mira').setAttribute('d', `M${p.x} 14V164`); $('#foco').setAttribute('cx', p.x); $('#foco').setAttribute('cy', p.y);
}
function apontar(e) {
  const g = e.target.closest?.('#graf'); if (!g) return;
  const c = g.getBoundingClientRect(), x = (e.clientX - c.left) / c.width * 340;
  focarPonto(pontosGraf.reduce((m, p, n) => Math.abs(p.x - x) < Math.abs(pontosGraf[m].x - x) ? n : m, 0));
}
document.addEventListener('pointerdown', apontar);
document.addEventListener('pointermove', apontar);
document.addEventListener('keydown', e => {
  if (e.target.id !== 'graf' || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const n = pontoAtual < 0 || pontoAtual >= pontosGraf.length ? pontosGraf.length - 1 : pontoAtual;
  focarPonto(Math.max(0, Math.min(pontosGraf.length - 1, n + (e.key === 'ArrowLeft' ? -1 : 1))));
});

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
  <button class="botao claro" data-act="importar">Restaurar uma cópia</button></section>
  <p class="dica">Calorias dos alimentos: TACO, Tabela Brasileira de Composição de Alimentos, 4ª edição, NEPA/Unicamp, 2011. Desenhos dos exercícios: <a href="https://github.com/everkinetic/data">Everkinetic</a> e <a href="https://github.com/bryllim/workout-guide">Workout Guide, de Bryl Lim</a>, adaptados, sob <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Mapa muscular: Open Muscle Map, licença MIT.</p></div>`;
}

function atualizarSino() {
  const n = pendentes();
  $('#conta').textContent = n || '';
  $('#sino').setAttribute('aria-label', n ? `${n} pendentes hoje` : 'Nada pendente hoje');
}
function desenhar() {
  const [tela, aba, id, id2] = location.hash.slice(1).split('/');
  $('#app').innerHTML = tela === 'saude' ? telaSaude(aba, id, id2) : tela === 'agenda' ? telaAgenda() : tela === 'ajustes' ? telaAjustes() : telaInicio(tela === 'hoje');
  atualizarSino();
  pontoAtual = -1;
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

const htmlEx = (e = {}) => `<div class="item" data-id="${esc(e.id)}">
  <label>Exercício<input data-c="nome" value="${esc(e.nome)}" autocomplete="off"></label>
  <div class="dupla"><label>Peso previsto (kg)<input data-c="carga" value="${esc(e.carga)}" inputmode="decimal"></label><label>Repetições<input data-c="reps" value="${esc(e.reps)}"></label></div>
  <input type="hidden" data-c="modelo" value="${esc(e.modelo)}">
  <div class="acoes"><button type="button" class="link" data-act="subir">Mover para cima</button><button type="button" class="tirar" data-act="tirar">Remover</button></div></div>`;
const htmlHora = (h = '', m = '') => `<div class="horario item-hora"><input type="time" name="hora" value="${esc(h)}" aria-label="Horário" required><select name="momento" aria-label="Momento"><option value="">Sem momento</option>${MOMENTOS.map(x => `<option ${x === m ? 'selected' : ''}>${x}</option>`).join('')}</select><button type="button" class="tirar" data-act="tirar-hora" aria-label="Remover horário">✕</button></div>`;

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
    salvar(); if (!folha.open && !digitando()) desenhar();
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
    <div class="lista">${[['compromisso', 'Compromisso'], ['item', 'Medicamento', 'med'], ['item', 'Suplemento', 'sup'], ['treino', 'Treino'], ['cardio', 'Cardio'], ['ciclo', 'Ciclo'], ['caloria', 'Alimento (calorias)'], ['medida', 'Peso e medidas'], ['glicemia', 'Glicemia capilar'], ['exame', 'Exame']]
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
function formExercicio(t, e) {
  const grupos = [...new Set(Object.values(CATALOGO).map(c => c.g))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const op = (v, n) => `<option value="${v}" ${v === (e?.modelo || '') ? 'selected' : ''}>${n}</option>`;
  abrir(e ? 'Editar exercício' : 'Adicionar exercício', `${campo('Nome', 'nome', e?.nome, 'required')}
    <label>Desenho e músculos<select name="modelo">${op('', 'Automático, pelo nome')}${op('nenhum', 'Sem desenho')}${grupos.map(g => `<optgroup label="${g}">${Object.entries(CATALOGO).filter(([, c]) => c.g === g).map(([k, c]) => op(k, c.t)).join('')}</optgroup>`).join('')}</select></label>
    <div class="dupla">${campo('Peso previsto (kg)', 'carga', e?.carga, 'inputmode="decimal"')}${campo('Repetições', 'reps', e?.reps)}</div>
    ${e && t.exercicios[0] !== e ? '<label class="chave"><input type="checkbox" name="subir">Mover uma posição para cima</label>' : ''}`,
  f => {
    const nome = val(f, 'nome'), d = { nome, carga: val(f, 'carga'), reps: val(f, 'reps'), modelo: f.elements.modelo.value };
    // Nome trocado é outro exercício: não mistura a evolução dos dois.
    let id = e && semAcento(e.nome) === semAcento(nome) ? e.id : idDoExercicio(nome);
    if (t.exercicios.some(x => x !== e && x.id === id)) id = novoId();
    const daTela = e && location.hash === `#saude/exercicio/${t.id}/${e.id}`;
    if (e) Object.assign(e, d, { id }); else t.exercicios.push({ id, ...d });
    if (f.elements.subir?.checked) { const n = t.exercicios.indexOf(e); t.exercicios.splice(n - 1, 0, t.exercicios.splice(n, 1)[0]); }
    if (daTela) history.replaceState(null, '', `#saude/exercicio/${t.id}/${id}`);
  }, e && (() => { if (!confirm(`Apagar "${e.nome}" deste treino?`)) return false; t.exercicios = t.exercicios.filter(x => x !== e); }));
}
function formTreino(t) {
  abrir(t ? 'Editar treino' : 'Novo treino', `${campo('Nome', 'nome', t?.nome, 'required placeholder="Ex.: Treino A, peito e tríceps"')}${semana(t?.dias || [])}
    <div class="campo">Exercícios (3 séries cada)</div><div id="exs">${(t?.exercicios.length ? t.exercicios : [{}]).map(htmlEx).join('')}</div>
    <button type="button" class="botao claro" data-act="mais-ex">Adicionar exercício</button>`,
  f => {
    const usados = new Set(), exercicios = $$('#exs .item', f).map(el => {
      const e = Object.fromEntries($$('[data-c]', el).map(i => [i.dataset.c, i.value.trim()])), antes = t?.exercicios.find(x => x.id === el.dataset.id);
      // Nome trocado é outro exercício: não mistura a evolução dos dois.
      let id = antes && semAcento(antes.nome) === semAcento(e.nome) ? antes.id : idDoExercicio(e.nome);
      if (usados.has(id)) id = novoId();
      usados.add(id);
      return { id, ...e };
    }).filter(e => e.nome);
    gravar('treinos', t, { nome: val(f, 'nome'), dias: lerDias(f), exercicios });
  }, t && (() => {
    if (remover('treinos', t)() === false) return false;
    if (db.treinoAtivo?.id === t.id) db.treinoAtivo = null;
  }));
}
function formCardio(c) {
  // Registros antigos podem ter outra atividade ou distância; os dois são mantidos.
  const nomes = Object.values(CARDIOS), atual = c && (CARDIOS[chaveCardio(c)] || c.tipo);
  if (atual && !nomes.includes(atual)) nomes.push(atual);
  abrir(c ? 'Editar cardio' : 'Registrar cardio', `<label>Atividade<select name="tipo">${nomes.map(x => `<option ${x === atual ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    ${camposCardio(c || { data: diaSel, hora: diaSel === hoje() ? agora() : '' })}<div id="distancia">${c?.km || COM_DISTANCIA.includes(semAcento(atual || nomes[0])) ? camposDistancia(c || {}) : ''}</div>${obs(c?.obs)}`,
  f => kmInvalido(f) ? erro('Confira a distância. Exemplo: 5,2') : gravar('cardios', c, { tipo: val(f, 'tipo'), min: Number(val(f, 'min')), data: val(f, 'data'), hora: val(f, 'hora'), km: f.elements.km ? decimal(val(f, 'km')) || 0 : 0, obs: val(f, 'obs') }), remover('cardios', c));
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
abrir(c ? 'Editar alimento' : 'Adicionar alimento', `${campo('Alimento', 'nome', c?.nome, 'required placeholder="Busque: arroz, banana, frango…"')}
    <div id="sugestoes" class="lista"></div>
    <div class="dupla">${campo('Quantidade (g)', 'g', c?.g || (parseInt(c?.qtd) || ''), 'type="number" min="0" step="any" inputmode="decimal"')}${campo('Calorias (kcal)', 'kcal', c?.kcal, 'type="number" min="0" step="any" inputmode="decimal" required')}</div>
    <div class="rapidas">${[50, 100, 150, 200].map(g => `<button type="button" data-act="gramas" data-g="${g}">${g} g</button>`).join('')}</div>
    <input type="hidden" name="k100" value="${esc(c?.k100)}"><p class="dica" id="origem" style="margin:0 0 16px"></p>
    <label>Refeição<select name="refeicao">${REFEICOES.map(x => `<option ${x === rf ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    ${campo('Data', 'data', c?.data || diaSel, 'type="date" required')}`,
  f => {
    const g = Number(val(f, 'g')) || 0;
    gravar('calorias', c, { nome: val(f, 'nome'), kcal: Math.round(Number(val(f, 'kcal'))), g, qtd: g ? `${num(g)} g` : '', k100: Number(val(f, 'k100')) || 0, refeicao: f.elements.refeicao.value, data: val(f, 'data') });
  }, remover('calorias', c));
  mostrarOrigem();
}
/* Busca de alimentos: primeiro os que a pessoa já anotou, depois a tabela TACO. */
let achados = [];
function buscarAlimentos(texto) {
  const ps = semAcento(texto).split(/[\s,]+/).filter(Boolean);
  if (ps.join('').length < 2) return [];
  // Palavras sem o "s" final, para "ovos" achar "ovo".
  const bate = n => { const t = semAcento(n); return ps.every(p => t.includes(p.length > 3 ? p.replace(/s$/, '') : p)); };
  const meus = [...new Map(db.calorias.filter(c => bate(c.nome)).map(c => [c.nome.toLowerCase(), c])).values()].reverse()
    .slice(0, 3).map(c => ({ nome: c.nome, k100: c.k100 || 0, g: c.g || 0, kcal: c.kcal, meu: true }));
  const ini = n => semAcento(n).startsWith(ps[0].length > 3 ? ps[0].replace(/s$/, '') : ps[0]) ? 0 : 1;
  const tab = ALIMENTOS.filter(([n]) => bate(n) && !meus.some(m => m.nome === n)).sort((a, b) => ini(a[0]) - ini(b[0])).map(([nome, k100]) => ({ nome, k100 }));
  return [...meus, ...tab].slice(0, 30);
}
function mostrarSugestoes(texto) {
  achados = buscarAlimentos(texto);
  $('#sugestoes').innerHTML = achados.map((a, n) => `<button type="button" class="linha" data-act="escolher" data-n="${n}"><span class="txt"><b>${esc(a.nome)}</b><small>${a.meu ? juntar('já anotado', a.g && `${num(a.g)} g`, `${num(a.kcal)} kcal`) : `${num(a.k100)} kcal em 100 g`}</small></span></button>`).join('');
}
function mostrarOrigem() {
  const k = Number(folha.querySelector('[name=k100]').value);
  $('#origem').textContent = k ? `${num(k)} kcal em 100 g. As calorias mudam com a quantidade.` : 'Se o alimento não estiver na lista, digite as calorias.';
}
function calcularKcal() {
  const f = $('form', folha).elements, k = Number(f.k100.value);
  if (k) f.kcal.value = Math.round(k * (Number(f.g.value) || 0) / 100);
}
folha.addEventListener('input', e => {
  const f = e.target.form?.elements; if (!f?.k100) return;
  if (e.target.name === 'nome') { if (f.k100.value) f.kcal.value = ''; f.k100.value = ''; mostrarSugestoes(e.target.value); }
  else if (e.target.name === 'g') calcularKcal();
  else if (e.target.name === 'kcal') f.k100.value = '';
  mostrarOrigem();
});

/* ---------- cargas e medidas ---------- */
const camposSeries = c => `<div class="series">${'<small>Série</small><small>Peso (kg)</small><small>Repetições</small>'}${SERIES.map(i => { const x = seriesDe(c)[i] || {}; return `<b>${i + 1}</b>${['kg', 'reps'].map(k => `<input name="${k}${i}" value="${esc(decimal(x[k]) || '')}" type="number" min="0" step="any" inputmode="decimal" aria-label="${k === 'kg' ? 'Peso' : 'Repetições'} da série ${i + 1}">`).join('')}`; }).join('')}</div>`;
const lerSeries = f => SERIES.map(i => ({ kg: decimal(val(f, 'kg' + i)) || 0, reps: decimal(val(f, 'reps' + i)) || 0 }));
function formCarga(ex, tid) { // dias anteriores
  const t = achar('treinos', tid), e = t.exercicios.find(x => x.id === ex), dia = diaSel;
  abrir(esc(e.nome), `<p class="dica" style="margin:0 0 12px">${curta(dia)}</p>${camposSeries(cargaDe(dia, ex))}`, f => {
    const ss = lerSeries(f); gravarSeries(ex, dia, ss, false);
    if (ss.some(s => s.kg || s.reps)) (db.feitos[dia] ||= {})[chaveEx(t, e)] ||= true;
  });
}
function formRegistro(c) {
  abrir('Editar registro', `<p class="dica" style="margin:0 0 12px">${curta(c.data)}</p>${camposSeries(c)}`, f => {
    const ss = lerSeries(f);
    if (!ss.some(s => s.kg || s.reps)) return erro('Preencha pelo menos uma série.');
    gravarSeries(c.ex, c.data, ss, false);
  }, () => { if (!confirm(`Apagar o registro de ${curta(c.data)}?`)) return false; db.cargas = db.cargas.filter(x => x !== c); });
}
function formSessao(s) {
  abrir(esc(s.nome), campo('Duração (minutos)', 'min', Math.max(1, Math.round(s.seg / 60)), 'type="number" min="1" inputmode="numeric" required'),
    f => { s.seg = Number(val(f, 'min')) * 60; }, remover('sessoes', s));
}
function formMedida(m) {
  abrir(m ? 'Editar medidas' : 'Registrar medidas', `${campo('Data', 'data', m?.data || hoje(), 'type="date" required')}
    <div class="dupla">${MEDIDAS.map(([k, n, u]) => campo(`${n} (${u})`, k, m?.[k] || '', 'type="number" min="0" step="any" inputmode="decimal"')).join('')}</div>`,
  f => {
    const data = val(f, 'data'), v = Object.fromEntries(MEDIDAS.map(([k]) => [k, Number(val(f, k)) || 0]));
    if (!Object.values(v).some(Boolean)) return erro('Preencha pelo menos uma medida.');
    const igual = db.medidas.find(x => x.data === data && x !== m);
    if (igual && !m) { for (const k in v) if (v[k]) igual[k] = v[k]; } // completa o registro do mesmo dia
    else if (igual) return erro('Já existe um registro nesta data.');
    else gravar('medidas', m, { data, ...v });
  }, m && (() => { if (!confirm(`Apagar as medidas de ${curta(m.data)}?`)) return false; db.medidas = db.medidas.filter(x => x !== m); }));
}
function formItem(i, tipo) {
  tipo = i?.tipo || tipo; const nome = tipo === 'med' ? 'medicamento' : 'suplemento';
  abrir(`${i ? 'Editar' : 'Novo'} ${nome}`, `${campo('Nome', 'nome', i?.nome, 'required')}${campo('Dose', 'dose', i?.dose, 'placeholder="Ex.: 1 comprimido"')}
    ${tipo === 'med' ? `<label>Tipo<select name="forma">${Object.entries(FORMAS).map(([k, n]) => `<option value="${k}" ${k === i?.forma ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
    <div class="campo">Horários<div id="horas">${(i?.horarios || ['08:00']).map(h => htmlHora(h, i?.momentos?.[h])).join('')}</div><button type="button" class="link" data-act="mais-hora">Adicionar horário</button></div>
    ${semana(i?.dias || [0, 1, 2, 3, 4, 5, 6])}
    ${db.ciclos.length ? `<label>Ciclo<select name="ciclo"><option value="">Nenhum (uso contínuo)</option>${db.ciclos.map(c => `<option value="${esc(c.id)}" ${c.id === i?.ciclo ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>` : ''}
    ${obs(i?.obs)}<label class="chave"><input type="checkbox" name="pausado" ${i?.pausado ? 'checked' : ''}>Pausado (não aparece em Hoje)</label>`,
  f => {
    const horarios = [...new Set($$('[name=hora]', f).map(x => x.value).filter(Boolean))].sort(), dias = lerDias(f);
    if (!horarios.length) return erro('Adicione pelo menos um horário.');
    if (!dias.length) return erro('Escolha pelo menos um dia da semana.');
    gravar('itens', i, { tipo, nome: val(f, 'nome'), dose: val(f, 'dose'), forma: f.elements.forma?.value || '', horarios, momentos: Object.fromEntries($$('.item-hora', f).map(x => [$('[name=hora]', x).value, $('[name=momento]', x).value]).filter(x => x[0] && x[1])), dias, ciclo: f.elements.ciclo?.value || '', obs: val(f, 'obs'), pausado: f.elements.pausado.checked });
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
    db = { ...structuredClone(VAZIO), ...d }; salvar(); incluirRotina(); desenhar(); avisar('Cópia restaurada.');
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
    const dia = b.dataset.dia || diaSel, d = db.feitos[dia] ||= {}, c = b.dataset.chave;
    if (d[c]) delete d[c]; else d[c] = dia === hoje() ? agora() : true;
    if (c.startsWith('ex:')) { // marcar sem anotar repete a última carga; desmarcar tira
      const [, tid, ex] = c.split(':'), e = achar('treinos', tid)?.exercicios.find(x => x.id === ex), reg = cargaDe(dia, ex);
      if (d[c] && !reg && e) {
        const u = seriesDe(ultimaAntes(dia, ex));
        gravarSeries(ex, dia, u.length ? structuredClone(u) : SERIES.map(() => ({ kg: decimal(e.carga) || 0, reps: decimal(e.reps) || 0 })), true);
      }
      if (!d[c] && reg?.auto) db.cargas = db.cargas.filter(x => x !== reg);
    }
    salvar(); desenhar(); $(`[data-chave="${CSS.escape(c)}"]`)?.focus({ preventScroll: true });
  },
  treino: b => formTreino(achar('treinos', b.dataset.id)),
  cardio: b => formCardio(achar('cardios', b.dataset.id)),
  carga: b => formCarga(b.dataset.id, b.dataset.treino),
  exercicio: b => { const t = achar('treinos', b.dataset.treino); formExercicio(t, t.exercicios.find(x => x.id === b.dataset.id)); },
  sessao: b => formSessao(achar('sessoes', b.dataset.id)),
  iniciar: b => {
    const outro = db.treinoAtivo && achar('treinos', db.treinoAtivo.id);
    if (outro && outro.id !== b.dataset.id) avisar(`Finalize primeiro: ${outro.nome}.`);
    else if (!outro) { db.treinoAtivo = { id: b.dataset.id, data: hoje(), inicio: Date.now() }; salvar(); }
    const ir = `#saude/treino/${db.treinoAtivo.id}`;
    if (location.hash === ir) { desenhar(); scrollTo(0, 0); } else location.hash = ir;
  },
  finalizar: () => {
    const a = db.treinoAtivo, t = achar('treinos', a.id), total = t.exercicios.length, feitos = t.exercicios.filter(e => feito(a.data, chaveEx(t, e))).length;
    if (feitos < total && !confirm(`${feitos} de ${total} exercícios feitos. Finalizar mesmo assim?`)) return;
    const seg = Math.round((Date.now() - a.inicio) / 1000);
    const sid = novoId();
    db.sessoes.push({ id: sid, exs: t.exercicios.map(({ id, nome, modelo }) => ({ id, nome, modelo })), treino: t.id, nome: t.nome, data: a.data, inicio: a.inicio, seg, feitos, total });
    db.treinoAtivo = null; salvar(); location.hash = `saude/registro/${sid}`; avisar(`Treino finalizado em ${duracao(seg)}.`);
  },
  descartar: () => { if (confirm('Descartar o cronômetro? Os pesos e as repetições anotados continuam salvos.')) { db.treinoAtivo = null; salvar(); desenhar(); scrollTo(0, 0); } },
  subir: b => { const i = b.closest('.item'); i.previousElementSibling?.before(i); },
  registro: b => formRegistro(achar('cargas', b.dataset.id)),
  medida: b => formMedida(achar('medidas', b.dataset.id)),
  'ver-medida': b => { medidaVista = b.dataset.k; desenhar(); },
  gramas: b => { $('form', folha).elements.g.value = b.dataset.g; calcularKcal(); },
  escolher: b => {
    const a = achados[b.dataset.n], f = $('form', folha).elements;
    f.nome.value = a.nome; f.k100.value = a.k100 || ''; f.g.value = a.g || (a.k100 ? 100 : '');
    if (a.k100) calcularKcal(); else f.kcal.value = a.kcal;
    $('#sugestoes').innerHTML = ''; mostrarOrigem();
  },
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
  exame: b => formExame(achar('exames', b.dataset.id)),
  glicemia: b => formGlicemia(achar('glicemias', b.dataset.id)),
  'meta-gli': formMetaGli,
  'ver-momento': b => { momentoVisto = b.dataset.m; desenhar(); },
  'mais-res': () => { $('#res').insertAdjacentHTML('beforeend', htmlRes()); $('#res .item:last-child input').focus(); },
  'tirar-res': b => b.closest('.item').remove(),
  'mais-hora': () => $('#horas').insertAdjacentHTML('beforeend', htmlHora()),
  tirar: b => b.closest('.item').remove(),
  'tirar-hora': b => b.closest('.item-hora').remove(),
  'colar-med': formColar,
  lembretes: b => {
    const t = gerarIcs(db.itens.filter(i => b.dataset.id ? i.id === b.dataset.id : i.tipo === b.dataset.tipo));
    t ? entregar('darleguia-lembretes.ics', 'text/calendar', t) : avisar('Nenhum horário ativo para lembrar.');
  },
  exportar: () => entregar(`darleguia-${hoje()}.json`, 'application/json', JSON.stringify(db, null, 1)),
  importar
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-act],[data-vista]'); if (!b) return;
  if (b.dataset.vista) { vistaEx = b.dataset.vista; desenhar(); return; }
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
folha.addEventListener('input', e => {
  const f = e.target.form, d = $('#distancia', folha); if (!d) return;
  if (e.target.name === 'tipo') {
    const quer = COM_DISTANCIA.includes(semAcento(e.target.value));
    if (quer && !f.elements.km) d.innerHTML = camposDistancia({ min: f.elements.min.value });
    if (!quer && f.elements.km && !val(f, 'km')) d.innerHTML = '';
  }
  recalcular(f);
});
$('#app').addEventListener('input', e => {
  const f = e.target.closest('[data-cardio],[data-glicemia]');
  if (!f) return;
  recalcular(f);
  rascunho = Object.fromEntries(['min', 'data', 'hora', 'km', 'obs', 'valor', 'momento'].filter(k => f.elements[k]).map(k => [k, f.elements[k].value]));
});
$('#app').addEventListener('submit', e => {
  const g = e.target.closest('[data-glicemia]');
  if (g) {
    e.preventDefault(); gravar('glicemias', null, lerGlicemia(g));
    rascunho = null; momentoVisto = ''; salvar(); document.activeElement.blur(); desenhar(); return avisar('Glicemia salva');
  }
  const f = e.target.closest('[data-cardio]'); if (!f) return;
  e.preventDefault();
  if (kmInvalido(f)) return erro('Confira a distância. Exemplo: 5,2');
  gravar('cardios', null, { tipo: CARDIOS[f.dataset.cardio], km: f.elements.km ? decimal(val(f, 'km')) || 0 : 0, min: Number(val(f, 'min')), data: val(f, 'data'), hora: val(f, 'hora'), obs: val(f, 'obs') });
  rascunho = null; salvar(); document.activeElement.blur(); desenhar(); avisar('Cardio salvo');
});
addEventListener('hashchange', e => {
  rascunho = null;
  // Voltar do detalhe leva à tela de onde a pessoa veio.
  const de = new URL(e.oldURL).hash.slice(1);
  if (location.hash.startsWith('#saude/exercicio/') && /^saude\/treinos?(\/|$)/.test(de)) origemEx = de;
  diaSel = hoje(); mesVisto = diaSel.slice(0, 7); desenhar(); scrollTo(0, 0); });
const digitando = () => $('#app').contains(document.activeElement) && document.activeElement.matches('input,textarea,select');
function atualizar() {
  if (diaVisto !== hoje()) { diaVisto = diaSel = hoje(); mesVisto = diaSel.slice(0, 7); }
  if (!folha.open && !digitando()) desenhar();
  localAuto();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
setInterval(() => { if (!document.hidden) atualizar(); }, 60000);
setInterval(() => { const r = $('#relogio'), t = dataHora(); if (r && r.textContent !== t) r.textContent = t;
  if (db.treinoAtivo) $$('[data-crono]').forEach(x => { x.textContent = crono(); }); }, 1000);

desenhar();
localAuto();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) {
  // Quando chega uma versão nova, recarrega sozinho (menos com um formulário aberto).
  const tinha = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !folha.open && !rascunho && !digitando()) location.reload(); });
  navigator.serviceWorker.register('sw.js');
}
