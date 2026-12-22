/* Contagem de calorias: tela do dia, descrição da refeição, foto e formulário de um alimento. Usa as funções de app.js. */
const REFEICOES = ['Café da manhã', 'Almoço', 'Jantar', 'Lanches'];
const META = { kcal: 1500, macros: { carb: 50, prot: 20, gord: 30 }, ref: [30, 40, 25, 5] }; // macros e refeições em % das calorias
const metaKcal = () => db.metaKcal || META.kcal;
const metaMacro = m => Math.round(metaKcal() * (db.metaMacros || META.macros)[m] / 100 / (m === 'gord' ? 9 : 4));
const metaRef = n => Math.round(metaKcal() * (db.metaRef || META.ref)[n] / 100);
const refDe = c => REFEICOES.includes(c.refeicao) ? c.refeicao : 'Lanches';
const refDaHora = () => { const h = new Date().getHours(); return h >= 4 && h < 10 ? REFEICOES[0] : h >= 11 && h < 15 ? REFEICOES[1] : h >= 18 && h < 23 ? REFEICOES[2] : REFEICOES[3]; };
const umaCasa = n => num(Math.round(n * 10) / 10);

/* ---------- nutrientes ---------- */
const COMIDA_POR = new Map(ALIMENTOS.map(a => [a[2], a]));
const nutrientesDe = ref => COMIDA_POR.get(ref)?.[3].split(',').map(v => v === '' ? null : Number(v));
const macrosDe = (ref, g) => { const v = nutrientesDe(ref); return v ? Object.fromEntries(['prot', 'carb', 'gord'].map((k, i) => [k, Math.round((v[i] || 0) * g) / 100])) : {}; };
const comidasDe = dia => db.calorias.filter(c => c.data === dia);
const somaMacro = (cs, m) => cs.reduce((t, c) => t + (Number(c[m]) || 0), 0);
// Soma cada vitamina e mineral; "falta" conta os alimentos sem aquele dado (menos temperos e porções bem pequenas).
function micros(cs) {
  const t = NUTRIENTES.map(() => ({ v: 0, falta: 0 }));
  for (const c of cs) {
    const v = c.g ? nutrientesDe(c.ref) : null;
    t.forEach((x, i) => { if (v && v[i] !== null) x.v += v[i] * c.g / 100; else if (!(c.g < 25)) x.falta++; });
  }
  return t;
}
// Anotações antigas ganham os nutrientes quando o alimento está na tabela.
function prepararCalorias() {
  let mudou = false;
  if (!db.metaInicial) { db.metaKcal = META.kcal; db.metaInicial = 1; mudou = true; }
  const nomes = new Map(ALIMENTOS.map(a => [a[0], a]));
  for (const c of db.calorias) {
    const a = !c.ref && c.k100 && nomes.get(c.nome);
    if (a && a[1] === Number(c.k100)) { c.ref = a[2]; Object.assign(c, macrosDe(a[2], c.g || 0)); mudou = true; }
  }
  if (mudou) salvar();
}

/* ---------- gasto estimado: MET × peso × horas ---------- */
const MET = { esteira: 5, bicicleta: 7, escada: 9, step: 7.5, caminhada: 3.5, corrida: 8.3 };
function metDoCardio(c) {
  const k = chaveCardio(c), ms = c.km > 0 && c.min > 0 ? c.km * 1000 / c.min : 0;
  // Equações do ACSM para caminhar e correr no plano.
  return ms && (k === 'caminhada' || k === 'corrida') ? ((ms > 134 || k === 'corrida' ? .2 : .1) * ms + 3.5) / 3.5 : MET[k] || 5;
}
function gastoDo(dia) {
  const peso = db.medidas.filter(m => m.peso).sort(porData).filter((m, n) => n === 0 || m.data <= dia).at(-1)?.peso;
  const cs = db.cardios.filter(c => c.data === dia), ts = db.sessoes.filter(s => s.data === dia);
  if (!peso) return cs.length || ts.length ? null : 0;
  return Math.round(peso * (cs.reduce((t, c) => t + metDoCardio(c) * Number(c.min) / 60, 0) + ts.reduce((t, s) => t + 3.5 * (s.seg || 0) / 3600, 0)));
}

/* ---------- tela ---------- */
const DESENHO_REF = {
  'Café da manhã': '<ellipse cx="29" cy="50" rx="22" ry="5" fill="#d9c3ae"/><path d="M12 25h34v11a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill="#f3efe9" stroke="#b7a899" stroke-width="2"/><path d="M46 29h4a6 6 0 0 1 0 12h-5" stroke="#b7a899" stroke-width="3" fill="none"/><ellipse cx="29" cy="25" rx="17" ry="5" fill="#6b3f22" stroke="#b7a899" stroke-width="2"/><path d="M23 16c-3-4 3-5 0-9M33 16c-3-4 3-5 0-9" stroke="#9a9aa3" stroke-width="2.500" stroke-linecap="round" fill="none"/>',
  'Almoço': '<circle cx="32" cy="32" r="25" fill="#f3efe9" stroke="#b7a899" stroke-width="2"/><path d="M32 13a19 19 0 0 0-19 19h19z" fill="#fff" stroke="#e2dace" stroke-width="1.500"/><path d="M13 33a19 19 0 0 0 19 18V33z" fill="#7a3d22"/><path d="M36 14c9 1 15 8 15 16-6 4-14 2-16-4-1-5-2-9 1-12z" fill="#3fa35b"/><path d="M36 36c5-3 13-3 14 1-1 7-7 13-14 14-3-5-3-11 0-15z" fill="#c9743a"/><circle cx="22" cy="40" r="2" fill="#a55a35"/><circle cx="27" cy="45" r="2" fill="#a55a35"/><circle cx="44" cy="22" r="3.500" fill="#dc2f2f"/><path d="M40 40l7 1M39 45l5 1" stroke="#8a4a1f" stroke-width="2" stroke-linecap="round"/>',
  'Jantar': '<path d="M14 30c-2-9 6-13 11-10 2-8 14-8 15 0 7-3 13 3 10 10z" fill="#3fa35b"/><circle cx="24" cy="25" r="5" fill="#dc2f2f"/><circle cx="41" cy="25" r="5" fill="#ffc24d"/><circle cx="41" cy="25" r="2" fill="#fff3cf"/><path d="M29 29c0-6 6-8 9-4" stroke="#2b7a42" stroke-width="2.500" fill="none"/><path d="M8 30h48c0 13-9 22-19 22H27C17 52 8 43 8 30z" fill="#2583d8"/><path d="M14 36c2 5 5 8 9 10" stroke="#fff" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".7"/>',
  'Lanches': '<path d="M32 20c-6-5-20-3-20 12 0 12 8 23 14 23 3 0 4-1 6-1s3 1 6 1c6 0 14-11 14-23 0-15-14-17-20-12z" fill="#dc2f2f"/><path d="M32 20c0-6 1-9 4-13" stroke="#6b3f22" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M36 13c3-6 9-7 13-6-1 6-6 9-13 6z" fill="#3fa35b"/><path d="M18 29c1-4 4-6 7-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>'
};
const TRACO_CAMERA = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/></svg>';
const pctDe = (v, m) => m ? Math.max(0, Math.min(100, v / m * 100)) : 0;
let refAberta = '';
function abaCalorias() {
  const cs = comidasDe(diaSel), v = Math.round(kcalDo(diaSel)), m = metaKcal(), falta = m - v, gasto = gastoDo(diaSel);
  const arco = 'M23.2 96.8A52 52 0 1 1 96.8 96.8', titulo = diaSel === hoje() ? 'Hoje' : deIso(diaSel).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<div class="cal-topo"><h2>${titulo}</h2><button class="link" data-act="meta-kcal">Editar metas</button></div>
  <div class="cartao-cal">
    <div class="placar"><div><b>${num(v)}</b><small>Consumidas</small></div>
      <div class="arco" role="img" aria-label="${num(v)} de ${num(m)} kcal consumidas"><svg viewBox="0 0 120 112" aria-hidden="true"><path d="${arco}"/>${v ? `<path class="cheio" d="${arco}" pathLength="100" stroke-dasharray="${pctDe(v, m)} 200"/>` : ''}</svg><span><b>${num(Math.abs(falta))}</b><small>${falta < 0 ? 'Acima da meta' : 'Restantes'}</small><small>de ${num(m)} kcal</small></span></div>
      <div><b>${gasto === null ? '–' : num(gasto)}</b><small>Gastas</small></div></div>
    <div class="macros">${[['carb', 'Carboidratos'], ['prot', 'Proteína'], ['gord', 'Gordura']].map(([k, n]) => { const t = somaMacro(cs, k), mt = metaMacro(k); return `<div><small>${n}</small><span class="barra"><i style="width:${pctDe(t, mt)}%"></i></span><b>${num(Math.round(t))} / ${num(mt)} g</b></div>`; }).join('')}</div>
    ${gasto === null ? '<p class="dica">Registre seu peso em Peso e Medidas para estimar as calorias gastas.</p>' : ''}
  </div>
  <div class="cartao-cal refeicoes">${REFEICOES.map((r, n) => linhaRefeicao(r, n, cs)).join('')}</div>
  ${faixaDias(d => [kcalDo(d) ? 'tudo' : '', `${num(Math.round(kcalDo(d)))} kcal`])}
  ${cartaoMicros(cs)}
  <button class="botao claro" data-act="caloria">Buscar um alimento na tabela</button>
  <p class="dica">Valores aproximados. As calorias gastas são uma estimativa dos treinos e cardios do dia e não entram na conta das restantes.</p>`;
}
function linhaRefeicao(r, n, cs) {
  const l = cs.filter(c => refDe(c) === r), fs = (db.fotos || []).filter(f => f.data === diaSel && refDe(f) === r), v = Math.round(l.reduce((t, c) => t + Number(c.kcal), 0)), mt = metaRef(n), aberta = refAberta === r;
  const foto = fs.at(-1);
  return `<div class="refeicao"><button class="abre-ref" data-act="abrir-ref" data-r="${r}" aria-expanded="${aberta}"><span class="anel-ref"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/>${v ? `<circle class="cheio" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="${pctDe(v, mt)} 200" transform="rotate(-90 24 24)"/>` : ''}</svg>
      ${foto ? `<img data-foto="${esc(foto.id)}" alt="">` : ''}<svg class="arte" viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHO_REF[r]}</svg></span>
      <span class="txt"><b>${r}</b><small>${num(v)} / ${num(mt)} kcal</small></span></button>
    <button class="soma-ref" data-act="refeicao" data-r="${r}" aria-label="Adicionar em ${r}"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button>
    ${aberta ? `<div class="itens-ref">${fs.length ? `<div class="fotos">${fs.map(f => `<button data-act="ver-foto" data-id="${esc(f.id)}" aria-label="Ver foto"><img data-foto="${esc(f.id)}" alt=""></button>`).join('')}</div>` : ''}
      ${l.map(c => linha('caloria', c.id, c.nome, juntar(`${num(c.kcal)} kcal`, c.qtd))).join('') || `<p class="dica">${fs.length ? 'Foto guardada, mas ainda sem calorias. Toque no + e descreva o prato.' : 'Nada anotado. Toque no + para descrever o que você comeu.'}</p>`}</div>` : ''}</div>`;
}
function cartaoMicros(cs) {
  const t = micros(cs), algum = t.slice(3).some(x => x.falta) && cs.length;
  const bloco = limite => NUTRIENTES.map(([n, un, ref, lim], i) => i < 3 || !!lim !== limite ? '' : `<div><small>${n} (${un})</small><span class="barra"><i style="width:${pctDe(t[i].v, ref)}%"></i></span><b>${t[i].v < 100 ? umaCasa(t[i].v) : num(Math.round(t[i].v))}${t[i].falta ? '*' : ''} / ${num(ref)}</b></div>`).join('');
  return `<section class="micros"><h2>Fibras, vitaminas e minerais</h2><div class="cartao-cal"><div class="macros">${bloco(false)}</div><h3>Limites do dia</h3><div class="macros">${bloco(true)}</div>
    <p class="dica">${algum ? '* Soma parcial: a tabela não traz esse dado para algum alimento do dia. ' : ''}Referências gerais de rótulos da Anvisa para adultos.</p></div></section>`;
}

/* ---------- entender a descrição ---------- */
const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12, quinze: 15, vinte: 20, meio: .5, meia: .5 };
const TAMANHOS = { pequeno: .7, pequena: .7, medio: 1, media: 1, grande: 1.35, cheio: 1.2, cheia: 1.2, raso: .8, rasa: .8 };
const singular = w => w.length < 4 ? w : w.replace(/(oes|aes)$/, 'ao').replace(/(r|z)es$/, '$1').replace(/eis$/, 'el').replace(/ns$/, 'm').replace(/([^s])s$/, '$1');
const LIGA = new Set(['de', 'da', 'do', 'das', 'dos']);
const PULA = new Set(['o', 'a', 'os', 'as', 'uns', 'umas', 'eu', 'comi', 'tomei', 'bebi', 'almocei', 'jantei', 'no', 'na', 'ao', 'hoje', 'cerca', 'aproximadamente', 'uns', 'pouco', 'pouquinho', 'tipo', 'foi', 'foram', 'depois', 'tambem', 'so', 'meu', 'minha', 'cafe-da-manha']);
const SEPARA = new Set(['e', 'com', 'mais', ',', 'junto', 'acompanhado']);
const partir = t => semAcento(t).split(/\s+/).filter(Boolean);
// Nomes das comidas em palavras, dos mais longos para os mais curtos, agrupados pela primeira palavra.
const VOCABULO = new Map();
for (const c of COMIDAS) for (const n of c.nomes) {
  const ps = partir(n).filter(p => !LIGA.has(p)).map(singular);
  if (!VOCABULO.has(ps[0])) VOCABULO.set(ps[0], []);
  VOCABULO.get(ps[0]).push([ps, c]);
}
for (const l of VOCABULO.values()) l.sort((a, b) => b[0].length - a[0].length);
const CAIXAS = { xicara: 'xi', copo: 'cp', concha: 'co', fatia: 'fa', escumadeira: 'es', prato: 'pr', file: 'fi', bife: 'fi', pedaco: 'pd', pegador: 'pg', lata: 'la', latinha: 'la', garrafa: 'gf', taca: 'tc', scoop: 'sc', dose: 'sc', medida: 'sc', pote: 'pt', potinho: 'pt', tigela: 'tg', cumbuca: 'tg', punhado: 'pn', pacote: 'pc', unidade: 'un', porcao: 'p', posta: 'fi', rodela: 'fa' };
function palavras(texto) {
  let t = semAcento(texto).replace(/(\d)[.,](\d)/g, '$1.$2').replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => +b ? +a / +b : m)
    .replace(/\bcafe da manha\b|\bpor cento\b/g, ' ').replace(/(\d)\s*(kg|quilos?|g|gr|grs|gramas?|ml|l|litros?)\b/g, '$1 $2 ').replace(/(\d)(?=[a-z])/g, '$1 ').replace(/\bx[\s-]+(?=[a-z])/g, 'x ')
    .replace(/\bomelete (?:de|com) (\S+) ovos?\b/g, '$1 ovo mexido');
  t = t.replace(/[\n;:()+•*]|,|\.(?!\d)|(^|\s)-+(?=\s)/g, ' , ').replace(/-/g, ' ');
  return t.split(/\s+/).filter(Boolean);
}
function acharComida(ws, i) {
  if (LIGA.has(ws[i])) return null;
  for (const [ps, c] of VOCABULO.get(singular(ws[i])) || []) {
    let j = i, k = 0;
    while (k < ps.length && j < ws.length) {
      if (k && LIGA.has(ws[j])) { j++; continue; }
      if (singular(ws[j]) !== ps[k]) break;
      j++; k++;
    }
    if (k === ps.length) return { c, fim: j };
  }
  return null;
}
// Devolve [{ nome, ref, g, qtd, estimado }] e, para o que não reconhece, { nome, ref: '' }.
function entender(texto) {
  const ws = palavras(texto), itens = [];
  let n = null, med = null, peso = null, tam = 1, soltas = [], noTrecho = null;
  const limpar = () => { n = med = peso = null; tam = 1; };
  // Fecha um trecho: quantidade dita depois do nome ("arroz 100 g") ou palavras não reconhecidas.
  const fechar = () => {
    if (noTrecho && noTrecho.estimado && (n !== null || peso || med)) aplicar(noTrecho);
    else if (!noTrecho && soltas.length) {
      const a = procurar(soltas);
      const it = a ? { nome: a[0], ref: a[2], c: { g: { p: 100 } } } : { nome: soltas.join(' '), ref: '', g: 0 };
      if (a) aplicar(it); else if (peso) it.g = peso * (n ?? 1);
      it.duvida = true; itens.push(it);
    }
    if (noTrecho && soltas.length) noTrecho.resto = [noTrecho.resto, ...soltas].filter(Boolean).join(' ');
    limpar(); soltas = []; noTrecho = null;
  };
  const aplicar = it => {
    const m = it.c.g, q = n ?? 1, unid = med === 'un' || !med ? m.un || m.p : m[med] || PESO_MEDIDA[med];
    it.g = Math.round((peso ? peso * q : unid * q * tam) * 10) / 10;
    it.vezes = !peso && !med ? n : null;
    it.estimado = n === null && !peso && !med;
    it.qtd = peso ? '' : med && NOMES_MEDIDA[med] ? `${num(Math.round(q * 100) / 100)} ${q > 1 ? NOMES_MEDIDA[med].replace(/^\S+/, w => /l$/.test(w) ? 'filés' : /r$/.test(w) ? w + 'es' : w + 's') : NOMES_MEDIDA[med]}` : n !== null ? `${num(Math.round(q * 100) / 100)} un.` : '';
    if (med === 'fi') it.qtd = `${num(q)} ${q > 1 ? 'filés' : 'filé'}`;
    limpar();
  };
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], s = singular(w);
    if (w === 'sem') { while (i + 1 < ws.length && ws[i + 1] !== ',' && ws[i + 1] !== 'e' && ws[i + 1] !== 'com') i++; continue; } // "sem açúcar" não soma açúcar
    if (/^\d+(\.\d+)?$/.test(w) || (w in NUMEROS && !(w === 'media' ))) {
      const v = w in NUMEROS ? NUMEROS[w] : +w, un = ws[i + 1];
      if (/^(kg|quilos?|g|gr|grs|gramas?|ml|l|litros?)$/.test(un || '')) {
        const g = v * (/^(kg|quilos?|l|litros?)$/.test(un) ? 1000 : 1); i++;
        // "arroz 100 g feijão 80 g": o peso é do que veio antes, a não ser que siga "de".
        if (noTrecho && noTrecho.estimado && !LIGA.has(ws[i + 1])) { peso = g; aplicar(noTrecho); } else peso = g;
      } else if (/^duzias?$/.test(un || '')) { n = v * 12; i++; }
      else if (v === .5 && n !== null) n += .5; else n = n !== null && med && !peso ? n : v;
      continue;
    }
    // "um pão e meio", mas não "pão e meia maçã".
    if (w === 'e' && /^mei[oa]$/.test(ws[i + 1] || '') && noTrecho && noTrecho.vezes && !noTrecho.estimado && (!ws[i + 2] || SEPARA.has(ws[i + 2]))) {
      const q = noTrecho.vezes; noTrecho.g = Math.round(noTrecho.g * (q + .5) / q * 10) / 10; noTrecho.qtd = `${num(q + .5)} un.`; i++; continue;
    }
    if (w === 'duzia') { n = (n ?? 1) * 12; continue; }
    if (w === 'e' && /^mei[oa]$/.test(ws[i + 1] || '') && n !== null) { n += .5; i++; continue; }
    if (s === 'colher') {
      let j = i + 1; while (LIGA.has(ws[j]) || ws[j] in TAMANHOS) j++;
      const t = { sopa: 'cs', cha: 'cc', cafe: 'cc', sobremesa: 'cb', servir: 'cv' }[ws[j]];
      med = t || 'cs'; if (t) i = j; continue;
    }
    const comida = acharComida(ws, i);
    // "filé de frango" e "bife" são comidas; "2 filés de tilápia" também cai no nome completo.
    if (!comida && s in CAIXAS || s in CAIXAS && comida && comida.fim === i + 1 && LIGA.has(ws[i + 1])) {
      med = CAIXAS[s];
      if (s === 'xicara' && LIGA.has(ws[i + 1]) && ['cha', 'cafe'].includes(ws[i + 2]) && LIGA.has(ws[i + 3])) i += 2; // xícara de chá de...
      continue;
    }
    if (comida) {
      const it = { nome: COMIDA_POR.get(comida.c.ref)[0], ref: comida.c.ref, c: comida.c };
      if (it.ref === 'r10' && comida.fim === i + 1 && LIGA.has(ws[i + 1])) { limpar(); continue; } // "salada de tomate e pepino": contam os ingredientes
      // Palavra desconhecida antes do nome ("risoto de cogumelo") muda o prato: pede conferência.
      if (noTrecho) { if (soltas.length) noTrecho.resto = soltas.join(' '); } else if (soltas.length) { it.resto = soltas.join(' '); it.duvida = true; }
      soltas = []; aplicar(it); itens.push(it); noTrecho = it; i = comida.fim - 1; continue;
    }
    if (SEPARA.has(w)) { fechar(); continue; }
    if (w in TAMANHOS) { if (noTrecho && n === null && !peso) { if (!med) noTrecho.g = Math.round(noTrecho.g * TAMANHOS[w]); } else tam = TAMANHOS[w]; continue; }
    if (LIGA.has(w) || PULA.has(w)) continue;
    soltas.push(w);
  }
  fechar();
  return itens.map(({ c, vezes, ...x }) => x);
}
// Último recurso: todas as palavras no começo de alguma palavra de um nome da tabela.
function procurar(ps) {
  const ks = ps.map(singular).filter(p => p.length > 2); if (!ks.length) return null;
  const tem = ALIMENTOS.filter(a => { const n = semAcento(a[0]).split(/[^a-z0-9]+/).map(singular); return ks.every(k => n.includes(k)); });
  return tem.sort((a, b) => /\bcr[ua]s?\b/.test(a[0]) - /\bcr[ua]s?\b/.test(b[0]) || a[0].length - b[0].length)[0] || null;
}

/* ---------- registrar uma refeição ---------- */
let prato = [], textoLido = '', fotoNova = null;
// Um item vem da tabela (ref) ou, se ela não tem a comida, da estimativa da IA (m100: valores em 100 g).
const k100De = x => x.ref ? COMIDA_POR.get(x.ref)[1] : x.m100?.kcal || 0;
const kcalItem = x => Math.round(k100De(x) * (x.g || 0) / 100);
const macros100 = (m, g) => Object.fromEntries(['prot', 'carb', 'gord'].map(k => [k, Math.round(m[k] * g) / 100]));
const macrosItem = (x, g) => x.m100 ? macros100(x.m100, g) : macrosDe(x.ref, g);
function formRefeicao(r = refDaHora()) {
  prato = []; textoLido = ''; fotoNova = null;
  abrir('Adicionar refeição', `<label>Refeição<select name="refeicao">${REFEICOES.map(x => `<option ${x === r ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>O que você comeu?<textarea name="descricao" rows="4" placeholder="Ex.: 2 ovos mexidos, 1 pão francês com manteiga e café com leite"></textarea></label>
    <p class="dica cola">Para falar em vez de digitar, toque no microfone do teclado.</p>
    <div id="foto-nova"></div>
    <label class="botao claro por-foto">${TRACO_CAMERA}<span>Adicionar foto</span><input type="file" name="foto" accept="image/*"></label>
    <button type="button" class="botao" data-act="calcular">Calcular</button>
    <div id="prato"></div>`,
  f => {
    const t = val(f, 'descricao');
    if (t !== textoLido) { calcularPrato(); return false; }
    if (!prato.length && !fotoNova) return erro('Descreva o que você comeu.');
    const ruim = prato.find(x => !x.ref && !x.m100); if (ruim) return erro(`Escolha um alimento para "${ruim.nome}" ou remova essa linha.`);
    if (prato.some(x => !(x.g > 0))) return erro('Coloque a quantidade em gramas de cada alimento.');
    const refeicao = f.elements.refeicao.value;
    for (const x of prato) gravar('calorias', null, { nome: x.nome, ref: x.ref, k100: k100De(x), m100: x.m100 || null, g: x.g, qtd: juntar(x.qtd, `${num(x.g)} g`), kcal: kcalItem(x), ...macrosItem(x, x.g), refeicao, data: diaSel });
    if (fotoNova) { const id = novoId(); (db.fotos ||= []).push({ id, nome: 'Foto', data: diaSel, refeicao }); guardarFoto(id, fotoNova.url); }
    refAberta = refeicao;
  });
  $('form', folha).classList.add('form-ref');
}
function calcularPrato() {
  const t = val($('form', folha), 'descricao');
  if (!t) return fotoNova ? avisar('Descreva o prato para calcular.') : erro('Descreva o que você comeu.');
  textoLido = t; prato = entender(t); desenharPrato(); document.activeElement.blur();
  $('#prato').scrollIntoView({ block: 'start' });
}
function desenharPrato() {
  $('form', folha).classList.toggle('pronto', !!prato.length || !!fotoNova);
  $('#prato').innerHTML = !prato.length ? (textoLido ? '<p class="dica">Nenhum alimento na lista. Descreva de novo e calcule.</p>' : '') : `<h3>Confira antes de salvar</h3><div class="lista">${prato.map((x, i) => `<div class="prato-item"><div class="prato-linha"><button type="button" class="txt" data-act="trocar" data-n="${i}"><b>${esc(x.nome)}</b><small>${x.m100 ? 'Não está na tabela: valores estimados pela IA' : !x.ref ? '<span class="atraso">Não encontrei. Toque para escolher</span>' : x.duvida ? `<span class="atraso">${x.resto ? `Não conheço "${esc(x.resto)}". ` : ''}Confira ou toque para trocar</span>` : esc(juntar(x.qtd || (x.ia ? 'Estimado pela foto' : x.estimado ? 'Porção comum, ajuste se precisar' : 'Toque para trocar'), x.resto && `sem considerar "${x.resto}"`))}</small></button>
      <label class="gr"><input inputmode="decimal" data-prato="${i}" value="${x.g ? String(x.g).replace('.', ',') : ''}" aria-label="Gramas de ${esc(x.nome)}"><span>g</span></label><b class="kc" id="kc-${i}">${num(kcalItem(x))}</b>
      <button type="button" class="tirar" data-act="tirar-prato" data-n="${i}" aria-label="Remover ${esc(x.nome)}">✕</button></div>
      ${x.troca ? `<input class="busca-troca" data-troca="${i}" placeholder="Buscar alimento" aria-label="Buscar alimento" value="${esc(x.busca || '')}"><div class="trocas" id="trocas-${i}">${opcoesTroca(i)}</div>` : ''}</div>`).join('')}</div><div id="total-prato">${totalPrato()}</div>`;
}
function totalPrato() {
  const t = { carb: 0, prot: 0, gord: 0 }; for (const x of prato) { const m = macrosItem(x, x.g || 0); for (const k in t) t[k] += m[k] || 0; }
  return `<div class="numeros calculo quatro"><div><small>Calorias</small><b>${num(prato.reduce((s, x) => s + kcalItem(x), 0))}</b></div><div><small>Carbo.</small><b>${num(Math.round(t.carb))} g</b></div><div><small>Proteína</small><b>${num(Math.round(t.prot))} g</b></div><div><small>Gordura</small><b>${num(Math.round(t.gord))} g</b></div></div>`;
}
const opcoesTroca = i => { const x = prato[i]; x.op = buscarAlimentos(x.busca || '').filter(a => a.ref).slice(0, 8); return x.op.map((a, n) => `<button type="button" class="linha" data-act="usar-troca" data-n="${i}" data-o="${n}"><span class="txt"><b>${esc(a.nome)}</b><small>${num(a.k100)} kcal em 100 g</small></span></button>`).join(''); };
document.addEventListener('input', e => {
  const x = e.target;
  if (x.dataset.prato) { const i = +x.dataset.prato; prato[i].g = decimal(x.value) || 0; prato[i].estimado = false; prato[i].qtd = ''; $(`#kc-${i}`).textContent = num(kcalItem(prato[i])); $('#total-prato').innerHTML = totalPrato(); }
  if (x.dataset.troca) { const i = +x.dataset.troca; prato[i].busca = x.value; $(`#trocas-${i}`).innerHTML = opcoesTroca(i); }
});

/* ---------- fotos: ficam no banco de dados do aparelho, fora da cópia de segurança ---------- */
const bancoFotos = () => new Promise((ok, ruim) => { const r = indexedDB.open('darleguia-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = () => ruim(r.error); });
async function noBanco(modo, fn) {
  const b = await bancoFotos();
  try { return await new Promise((ok, ruim) => { const t = b.transaction('fotos', modo), r = fn(t.objectStore('fotos')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ruim(t.error); }); } finally { b.close(); }
}
async function guardarFoto(id, url) {
  try { await noBanco('readwrite', s => s.put(url, id)); mostrarFotos(); }
  catch { db.fotos = db.fotos.filter(f => f.id !== id); salvar(); desenhar(); avisar('Não deu para guardar a foto.'); }
}
async function mostrarFotos() {
  const vistas = {};
  for (const im of $$('img[data-foto]:not([src])')) {
    const id = im.dataset.foto;
    try { const u = vistas[id] ??= await noBanco('readonly', s => s.get(id)); if (u) { im.src = u; im.classList.add('ok'); } } catch { /* sem a imagem, fica o desenho */ }
  }
}
async function reduzirFoto(arq) {
  const u = URL.createObjectURL(arq);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', .72), blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8));
    return { url, arq: new File([blob], 'refeicao.jpg', { type: 'image/jpeg' }) };
  } finally { URL.revokeObjectURL(u); }
}
/* ---------- reconhecer a foto com o Gemini, do Google ----------
   A chave é da pessoa, fica só no aparelho e não entra na cópia de segurança. */
const CHAVE_IA = 'darleguia-ia', GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models';
// O primeiro nome aponta sempre para a versão atual; os outros são reserva se ele falhar ou acabar o limite.
const MODELOS_IA = ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
const chaveIa = () => localStorage.getItem(CHAVE_IA) || '';
const ESQUEMA_IA = { type: 'object', properties: { itens: { type: 'array', items: { type: 'object', properties: Object.fromEntries([['nome', 'string'], ...['gramas', 'kcal', 'carboidratos', 'proteina', 'gordura'].map(k => [k, 'number'])].map(([k, type]) => [k, { type }])), required: ['nome', 'gramas', 'kcal', 'carboidratos', 'proteina', 'gordura'] } } }, required: ['itens'] };
const instrucaoIa = dica => `Você ajuda num diário alimentar brasileiro. Liste cada alimento e bebida visível nesta foto, separando os componentes do prato, com o peso aproximado em gramas da parte comestível servida (use talheres, prato e copo como escala). Use nomes simples e comuns no Brasil, em português, como "arroz branco", "feijão carioca", "frango grelhado". Em kcal, carboidratos, proteina e gordura, informe os valores por 100 g do alimento como servido. Se não houver comida, devolva a lista vazia. Responda só com JSON: {"itens":[{"nome":"","gramas":0,"kcal":0,"carboidratos":0,"proteina":0,"gordura":0}]}.${dica ? ` A pessoa descreveu a refeição assim; use para acertar nomes e quantidades: ${JSON.stringify(dica)}` : ''}`;
class ErroIa extends Error {}
async function chamarIa(caminho, corpo, chave = chaveIa()) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
  try {
    const r = await fetch(`${GEMINI}${caminho}`, { method: corpo ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-goog-api-key': chave }, body: corpo && JSON.stringify(corpo), signal: c.signal, referrerPolicy: 'strict-origin-when-cross-origin' });
    const d = await r.json().catch(() => ({}));
    if (r.ok) return d;
    const e = new ErroIa(), txt = JSON.stringify(d.error || ''); e.status = r.status;
    e.chave = r.status === 401 || r.status === 403 || /API_KEY|API key/i.test(txt);
    e.message = e.chave ? 'O Google recusou a chave. Confira em Ajustes, Reconhecer fotos.' : r.status === 429 ? 'O limite de uso do Google acabou por agora. Tente mais tarde ou descreva o prato.' : 'O serviço do Google não respondeu bem. Tente de novo ou descreva o prato.';
    throw e;
  } catch (e) {
    if (e instanceof ErroIa) throw e;
    throw new ErroIa(e.name === 'AbortError' ? 'O Google demorou demais. Tente de novo ou descreva o prato.' : 'Sem conexão com a internet. Descreva o prato para calcular.');
  } finally { clearTimeout(t); }
}
async function perguntarIa(foto, dica) {
  const parts = [{ inlineData: { mimeType: 'image/jpeg', data: foto.split(',')[1] } }, { text: instrucaoIa(dica) }];
  let ultimo;
  for (const m of MODELOS_IA) for (const generationConfig of [{ responseMimeType: 'application/json', responseJsonSchema: ESQUEMA_IA }, undefined]) {
    try {
      const d = await chamarIa(`/${m}:generateContent`, { contents: [{ role: 'user', parts }], generationConfig });
      const t = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
      return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).itens;
    } catch (e) {
      ultimo = e instanceof ErroIa ? e : new ErroIa('Não entendi a resposta do Google. Tente de novo ou descreva o prato.');
      if (e.chave || !e.status && e instanceof ErroIa) throw e; // chave ruim ou sem internet: não adianta insistir
      if (e.status !== 400) break; // só o formato (400) pede nova tentativa no mesmo modelo
    }
  }
  throw ultimo;
}
const PREPARO = /^(cozid|grelhad|assad|refogad|picad|fatiad|temperad|desfiad|fresc|natura|simple|cru|rala|em$|ao$|pont|vapor$)/;
// Usa a tabela quando ela tem a comida; se não tem, fica com a estimativa da IA.
function itemDaIa(x) {
  const lim = (v, max) => Math.max(0, Math.min(max, Number(v) || 0)), nome = String(x?.nome || '').trim().slice(0, 60), g = Math.round(lim(x?.gramas, 3000));
  if (!nome || !g) return null;
  const l = entender(nome.replace(/[\d,;()+]/g, ' ')), a = l.length === 1 && l[0].ref && (l[0].resto || '').split(' ').every(p => !p || PREPARO.test(p)) && l[0];
  if (a) return { nome: a.nome, ref: a.ref, g, qtd: '', ia: true };
  return { nome: nome[0].toUpperCase() + nome.slice(1), ref: '', g, qtd: '', ia: true, m100: { kcal: Math.round(lim(x.kcal, 900)), carb: lim(x.carboidratos, 100), prot: lim(x.proteina, 100), gord: lim(x.gordura, 100) } };
}
async function reconhecerFoto() {
  const foto = fotoNova, f = $('form', folha), dica = val(f, 'descricao').slice(0, 500);
  const vale = () => folha.open && fotoNova === foto && f.isConnected;
  foto.lendo = true; mostrarPrevia();
  try {
    const l = await perguntarIa(foto.url, dica); if (!vale()) return;
    const itens = (Array.isArray(l) ? l : []).slice(0, 25).map(itemDaIa).filter(Boolean);
    foto.lendo = false; foto.aviso = itens.length ? '' : 'Não encontrei comida nesta foto. Descreva o prato acima.';
    if (itens.length) { prato = itens; textoLido = val(f, 'descricao'); }
    mostrarPrevia(); desenharPrato(); if (itens.length) $('#prato').scrollIntoView({ block: 'start' });
  } catch (e) { if (vale()) { foto.lendo = false; foto.aviso = e.message; mostrarPrevia(); } }
}
function mostrarPrevia() {
  const f = fotoNova, tem = chaveIa();
  $('#foto-nova').innerHTML = `<img class="previa" src="${f.url}" alt="Foto da refeição"><p class="dica cola" role="status">${f.lendo ? 'Reconhecendo a comida…' : f.aviso ? `<span class="atraso">${esc(f.aviso)}</span>` : tem ? 'Os pesos pela foto são aproximados: confira cada um. Se descrever algo acima, a IA leva em conta.' : 'Descreva o prato acima ou ligue o reconhecimento automático.'}</p>
    ${tem ? `<button type="button" class="botao claro" data-act="reconhecer" ${f.lendo ? 'disabled' : ''}>${f.lendo ? 'Aguarde…' : 'Reconhecer de novo'}</button>` : '<button type="button" class="botao claro" data-act="config-ia">Ligar reconhecimento automático</button><button type="button" class="botao claro" data-act="pedir-ia">Enviar foto a um app de IA</button>'}`;
}
function formIa() {
  const daFoto = folha.open && fotoNova && $('#foto-nova') ? { foto: fotoNova, r: $('[name=refeicao]', folha).value, texto: val($('form', folha), 'descricao') } : null, tem = chaveIa();
  abrir('Reconhecer fotos', `<p class="dica">O app usa o Gemini, a IA do Google, com uma chave gratuita da sua conta. Precisa de internet só na hora da foto.</p>
    <ol class="passos"><li>Abra o <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> e entre com sua conta Google.</li><li>Toque em criar chave de API (Create API key) e copie a chave.</li><li>Volte aqui, cole a chave e salve.</li></ol>
    ${campo('Chave de API', 'chave', '', `${tem ? '' : 'required'} autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${tem ? 'Já há uma chave salva' : 'Cole a chave aqui'}"`)}
    <p class="dica"><b>Privacidade:</b> cada foto escolhida e a descrição que a acompanha vão para o Google assim que você a adiciona. No uso gratuito, o Google usa esse conteúdo para melhorar os produtos dele, e revisores humanos podem vê-lo, sem ligação com a sua conta. Fotografe só a comida, sem pessoas nem documentos, e não escreva dados de saúde na descrição. O local da foto é removido antes do envio.</p>
    <p class="dica">A chave fica só neste iPhone e não entra na cópia de segurança. Não a envie a ninguém.</p>`,
  f => {
    const k = val(f, 'chave').replace(/\s/g, ''), b = $('.botao', f);
    if (!k) return;
    if (!/^[\x21-\x7e]{20,200}$/.test(k)) return erro('Isto não parece uma chave. Copie de novo no Google AI Studio.');
    b.disabled = true; b.textContent = 'Testando a chave…';
    chamarIa('?pageSize=1', null, k).then(() => {
      localStorage.setItem(CHAVE_IA, k); if (!f.isConnected) return;
      folha.close(); desenhar(); avisar('Reconhecimento ligado');
      if (daFoto) { formRefeicao(daFoto.r); fotoNova = daFoto.foto; fotoNova.aviso = ''; $('form', folha).elements.descricao.value = daFoto.texto; $('.por-foto span', folha).textContent = 'Trocar foto'; desenharPrato(); reconhecerFoto(); }
    }, e => { if (!f.isConnected) return; b.disabled = false; b.textContent = 'Salvar'; erro(e.chave ? 'O Google recusou esta chave. Se ela é nova, espere um minuto e tente de novo; senão, copie outra vez no Google AI Studio.' : e.message); });
    return false;
  }, tem && (() => { if (!confirm('Desligar o reconhecimento e apagar a chave deste iPhone?')) return false; localStorage.removeItem(CHAVE_IA); }));
  if (tem) $('.apagar', folha).textContent = 'Desligar';
}
const PEDIDO_IA = 'Liste os alimentos desta foto com a quantidade aproximada em gramas, um por linha, exatamente assim: 150 g de arroz branco. Não escreva mais nada.';
document.addEventListener('change', async e => {
  if (e.target.name !== 'foto' || !e.target.files[0]) return;
  try { fotoNova = await reduzirFoto(e.target.files[0]); } catch { return avisar('Não deu para abrir esta foto.'); }
  if (!folha.open || !$('#foto-nova')) return;
  mostrarPrevia();
  $('.por-foto span', folha).textContent = 'Trocar foto'; e.target.value = ''; desenharPrato();
  if (chaveIa()) reconhecerFoto();
});
async function pedirIa() {
  const copiou = navigator.clipboard?.writeText(PEDIDO_IA).then(() => true, () => false);
  if (navigator.canShare?.({ files: [fotoNova.arq] })) { try { await navigator.share({ files: [fotoNova.arq] }); } catch { /* cancelou */ } }
  else avisar('Este aparelho não compartilha fotos por aqui.');
  if (await copiou) avisar('Pedido copiado: cole no app de IA junto com a foto.');
}
function verFoto(f) {
  abrir('Foto da refeição', `<img class="previa" data-foto="${esc(f.id)}" alt="Foto da refeição"><label>Refeição<select name="refeicao">${REFEICOES.map(x => `<option ${x === refDe(f) ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`,
    x => { f.refeicao = x.elements.refeicao.value; refAberta = f.refeicao; },
    () => { if (!confirm('Apagar esta foto?')) return false; db.fotos = db.fotos.filter(y => y !== f); noBanco('readwrite', s => s.delete(f.id)).catch(() => {}); });
  mostrarFotos();
}

/* ---------- metas ---------- */
function formMetaKcal() {
  const m = db.metaMacros || META.macros, r = db.metaRef || META.ref, pc = (rot, nome, v) => campo(rot, nome, v, 'type="number" min="0" max="100" inputmode="numeric" required');
  abrir('Metas do dia', `${campo('Calorias por dia (kcal)', 'kcal', metaKcal(), 'type="number" min="500" max="10000" inputmode="numeric" required')}
    <h3>Divisão dos nutrientes (%)</h3><div class="trio">${pc('Carboid.', 'carb', m.carb)}${pc('Proteína', 'prot', m.prot)}${pc('Gordura', 'gord', m.gord)}</div>
    <h3>Divisão das refeições (%)</h3><div class="dupla">${REFEICOES.map((x, i) => pc(x, `r${i}`, r[i])).join('')}</div>
    <p class="dica">Cada divisão precisa somar 100%. A sugestão inicial é geral; ajuste com quem acompanha sua alimentação.</p>`,
  f => {
    const v = n => Number(val(f, n)) || 0, mm = { carb: v('carb'), prot: v('prot'), gord: v('gord') }, rr = REFEICOES.map((x, i) => v(`r${i}`)), soma = l => l.reduce((a, b) => a + b, 0);
    if (soma(Object.values(mm)) !== 100) return erro(`Os nutrientes somam ${soma(Object.values(mm))}%. Precisa dar 100%.`);
    if (soma(rr) !== 100) return erro(`As refeições somam ${soma(rr)}%. Precisa dar 100%.`);
    db.metaKcal = v('kcal'); db.metaMacros = mm; db.metaRef = rr;
  });
}

/* ---------- um alimento ---------- */
function formCaloria(c) {
  const rf = c ? refDe(c) : refDaHora(), num1 = v => v || v === 0 ? Math.round(v * 10) / 10 : '';
  abrir(c ? 'Editar alimento' : 'Adicionar alimento', `${campo('Alimento', 'nome', c?.nome, 'required placeholder="Busque: arroz, banana, frango…"')}
    <div id="sugestoes" class="lista"></div>
    <div class="dupla">${campo('Quantidade (g)', 'g', c?.g || (parseInt(c?.qtd) || ''), 'type="number" min="0" step="any" inputmode="decimal"')}${campo('Calorias (kcal)', 'kcal', c?.kcal, 'type="number" min="0" step="any" inputmode="decimal" required')}</div>
    <div class="rapidas">${[50, 100, 150, 200].map(g => `<button type="button" data-act="gramas" data-g="${g}">${g} g</button>`).join('')}</div>
    <div class="trio">${[['Carboid. (g)', 'carb'], ['Proteína (g)', 'prot'], ['Gordura (g)', 'gord']].map(([r, k]) => campo(r, k, num1(c?.[k]), 'type="number" min="0" step="any" inputmode="decimal"')).join('')}</div>
    <input type="hidden" name="k100" value="${esc(c?.k100)}"><input type="hidden" name="ref" value="${esc(c?.ref)}"><input type="hidden" name="m100" value="${esc(c?.m100 ? JSON.stringify(c.m100) : '')}"><p class="dica" id="origem" style="margin:0 0 16px"></p>
    <label>Refeição<select name="refeicao">${REFEICOES.map(x => `<option ${x === rf ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    ${campo('Data', 'data', c?.data || diaSel, 'type="date" required')}`,
  f => {
    const g = Number(val(f, 'g')) || 0, n = k => val(f, k) === '' ? null : Number(val(f, k));
    gravar('calorias', c, { nome: val(f, 'nome'), kcal: Math.round(Number(val(f, 'kcal'))), g, qtd: g ? `${num(g)} g` : '', k100: Number(val(f, 'k100')) || 0, ref: val(f, 'ref'), m100: JSON.parse(val(f, 'm100') || 'null'), carb: n('carb'), prot: n('prot'), gord: n('gord'), refeicao: f.elements.refeicao.value, data: val(f, 'data') });
    refAberta = f.elements.refeicao.value;
  }, remover('calorias', c));
  mostrarOrigem();
}
/* Busca de alimentos: primeiro os que a pessoa já anotou, depois a tabela. */
let achados = [];
function buscarAlimentos(texto) {
  const ps = semAcento(texto).split(/[\s,]+/).filter(Boolean);
  if (ps.join('').length < 2) return [];
  // Palavras sem o "s" final, para "ovos" achar "ovo".
  const bate = n => { const t = semAcento(n); return ps.every(p => t.includes(p.length > 3 ? p.replace(/s$/, '') : p)); };
  const meus = [...new Map(db.calorias.filter(c => bate(c.nome)).map(c => [c.nome.toLowerCase(), c])).values()].reverse()
    .slice(0, 3).map(({ nome, k100, g, kcal, ref, m100, carb, prot, gord }) => ({ nome, k100: k100 || 0, g: g || 0, kcal, ref, m100, carb, prot, gord, meu: true }));
  const ini = n => semAcento(n).startsWith(ps[0].length > 3 ? ps[0].replace(/s$/, '') : ps[0]) ? 0 : 1;
  const tab = ALIMENTOS.filter(([n]) => bate(n) && !meus.some(m => m.nome === n)).sort((a, b) => ini(a[0]) - ini(b[0])).map(([nome, k100, ref]) => ({ nome, k100, ref }));
  return [...meus, ...tab].slice(0, 30);
}
function mostrarSugestoes(texto) {
  achados = buscarAlimentos(texto);
  $('#sugestoes').innerHTML = achados.map((a, n) => `<button type="button" class="linha" data-act="escolher" data-n="${n}"><span class="txt"><b>${esc(a.nome)}</b><small>${a.meu ? juntar('já anotado', a.g && `${num(a.g)} g`, `${num(a.kcal)} kcal`) : `${num(a.k100)} kcal em 100 g`}</small></span></button>`).join('');
}
function mostrarOrigem() {
  const k = Number(folha.querySelector('[name=k100]').value);
  $('#origem').textContent = k ? `${num(k)} kcal em 100 g. Os valores mudam com a quantidade.` : 'Se o alimento não estiver na lista, digite os valores do rótulo.';
}
function calcularKcal() {
  const f = $('form', folha).elements, k = Number(f.k100.value), g = Number(f.g.value) || 0;
  if (k) f.kcal.value = Math.round(k * g / 100);
  for (const [n, v] of Object.entries(f.m100.value ? macros100(JSON.parse(f.m100.value), g) : macrosDe(f.ref.value, g))) f[n].value = Math.round(v * 10) / 10;
}
document.addEventListener('input', e => {
  const f = e.target.form?.elements; if (!f?.k100) return;
  if (e.target.name === 'nome') { if (f.k100.value) for (const n of ['kcal', 'carb', 'prot', 'gord']) f[n].value = ''; f.k100.value = f.ref.value = f.m100.value = ''; mostrarSugestoes(e.target.value); }
  else if (e.target.name === 'g') calcularKcal();
  else if (e.target.name === 'kcal') f.k100.value = '';
  mostrarOrigem();
});

const ACOES_COMIDA = {
  gramas: b => { $('form', folha).elements.g.value = b.dataset.g; calcularKcal(); mostrarOrigem(); },
  escolher: b => {
    const a = achados[b.dataset.n], f = $('form', folha).elements;
    f.nome.value = a.nome; f.k100.value = a.k100 || ''; f.ref.value = a.ref || ''; f.m100.value = a.m100 ? JSON.stringify(a.m100) : ''; f.g.value = a.g || (a.k100 ? 100 : '');
    for (const n of ['carb', 'prot', 'gord']) f[n].value = a[n] ?? '';
    if (a.k100) calcularKcal(); else f.kcal.value = a.kcal;
    $('#sugestoes').innerHTML = ''; mostrarOrigem();
  },
  caloria: b => formCaloria(achar('calorias', b.dataset.id)),
  refeicao: b => formRefeicao(b.dataset.r),
  'abrir-ref': b => { refAberta = refAberta === b.dataset.r ? '' : b.dataset.r; desenhar(); $(`.abre-ref[data-r="${b.dataset.r}"]`)?.focus({ preventScroll: true }); },
  'meta-kcal': formMetaKcal,
  calcular: calcularPrato,
  trocar: b => { const x = prato[b.dataset.n]; x.troca = !x.troca; x.busca ??= x.ref ? '' : x.nome; desenharPrato(); $(`[data-troca="${b.dataset.n}"]`)?.focus(); },
  'usar-troca': b => { const x = prato[b.dataset.n], a = x.op[b.dataset.o]; Object.assign(x, { nome: a.nome, ref: a.ref, m100: null, g: x.g || 100, troca: false, duvida: false, resto: '', estimado: !x.g || x.estimado }); desenharPrato(); },
  'tirar-prato': b => { prato.splice(b.dataset.n, 1); desenharPrato(); },
  'pedir-ia': pedirIa,
  'config-ia': formIa,
  reconhecer: reconhecerFoto,
  'ver-foto': b => verFoto(achar('fotos', b.dataset.id))
};
