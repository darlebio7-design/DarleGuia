/* Peso e medidas: peso diário, medidas antropométricas e bioimpedância. Um registro por dia em db.medidas. Usa as funções de app.js. */
// Campo: [chave, nome, unidade, máximo aceito]. "antigo" só aparece em quem já anotou sem separar os lados.
const PESO = ['peso', 'Peso', 'kg', 400];
const lados = (k, n) => [[`${k}D`, `${n} direito`, 'cm', 200], [`${k}E`, `${n} esquerdo`, 'cm', 200]], ladas = (k, n) => lados(k, n).map(([c, t, ...r]) => [c, t.replace('direito', 'direita').replace('esquerdo', 'esquerda'), ...r]);
const ANTRO = [
  ['Tronco', [['altura', 'Altura', 'cm', 250], ['pescoco', 'Pescoço', 'cm', 100], ['ombros', 'Ombros', 'cm', 250], ['peito', 'Tórax', 'cm', 250], ['cintura', 'Cintura', 'cm', 250], ['abdomen', 'Abdômen', 'cm', 250], ['quadril', 'Quadril', 'cm', 250]]],
  ['Braços', [['braco', 'Braço', 'cm', 200, 'antigo'], ...lados('braco', 'Braço'), ...lados('antebraco', 'Antebraço')]],
  ['Pernas', [['coxa', 'Coxa', 'cm', 200, 'antigo'], ['panturrilha', 'Panturrilha', 'cm', 200, 'antigo'], ...ladas('coxa', 'Coxa'), ...ladas('panturrilha', 'Panturrilha')]],
  ['Dobras cutâneas', [['dTriceps', 'Tríceps', 'mm', 150], ['dSubescapular', 'Subescapular', 'mm', 150], ['dPeitoral', 'Peitoral', 'mm', 150], ['dAxilar', 'Axilar média', 'mm', 150], ['dSupraIliaca', 'Suprailíaca', 'mm', 150], ['dAbdominal', 'Abdominal', 'mm', 150], ['dCoxa', 'Dobra da coxa', 'mm', 150]], 'fechado']
];
const BIO = [
  ['Composição', [PESO, ['gordura', 'Gordura', '%', 80], ['massaGorda', 'Massa gorda', 'kg', 300], ['massaMagra', 'Massa magra', 'kg', 200], ['musculo', 'Massa muscular', 'kg', 150], ['musculoPct', 'Músculo', '%', 100], ['visceral', 'Gordura visceral', 'nível', 300]]],
  ['Água e outros', [['agua', 'Água corporal', '%', 100], ['aguaL', 'Água corporal', 'L', 150], ['proteina', 'Proteína', 'kg', 50], ['ossea', 'Massa óssea', 'kg', 20], ['basal', 'Metabolismo basal', 'kcal', 6000], ['idadeMet', 'Idade metabólica', 'anos', 120], ['fase', 'Ângulo de fase', '°', 20]]]
];
const GRUPOS = {
  antro: { nome: 'Antropometria', blocos: ANTRO, obs: 'obsAntro', vazio: 'Registre com a fita métrica. Preencha só o que medir no dia.' },
  bio: { nome: 'Bioimpedância', blocos: BIO, obs: 'obsBio', vazio: 'Copie os números do resultado do aparelho. Preencha só os que ele mostrar.' }
};
const camposDe = g => GRUPOS[g].blocos.flatMap(b => b[1]);
// O peso é do dia: aparece na bioimpedância, mas sozinho não conta como uma.
const proprios = g => camposDe(g).filter(([k]) => k !== 'peso');
const registros = g => db.medidas.filter(m => g === 'peso' ? m.peso : proprios(g).some(([k]) => m[k])).sort(porData);
const rotulo = ([, n, u]) => u === '%' || u === 'L' ? `${n} (${u})` : n;
const comUnidade = (v, u) => u === 'nível' ? `nível ${num(v)}` : `${num(v)}${u === '%' || u === '°' ? '' : ' '}${u}`;
const visto = { antro: 'cintura', bio: 'gordura' };

const DESENHOS_MEDIDAS = {
  // balança de banheiro, vista de cima
  peso: '<rect x="6" y="6" width="52" height="54" rx="12" fill="#1b6bb5"/><rect x="6" y="4" width="52" height="52" rx="12" fill="#2583d8"/><rect x="19" y="9" width="26" height="13" rx="4" fill="#17171e"/><path d="M24 12.500v6M29 12.500h4v3h-4v3h4M37.500 12.500h3.500v6h-3.500z" stroke="#7ff0c0" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 33c0-4 2.500-6 5.500-6s5.500 3 5.500 7c0 3-1.500 4.500-1.500 7.500 0 2 .8 3 .8 5 0 2.500-1.800 4-4 4-2.500 0-4.300-2-4.300-5 0-4-2-8-2-12.500zM47 33c0-4-2.500-6-5.500-6S36 30 36 34c0 3 1.500 4.500 1.500 7.500 0 2-.8 3-.8 5 0 2.500 1.800 4 4 4 2.500 0 4.300-2 4.300-5 0-4 2-8 2-12.500z" fill="#fff"/>',
  // tronco com fita métrica na cintura
  antro: '<circle cx="32" cy="9" r="6.500" fill="#e2a67c"/><path d="M28.500 13h7v6h-7z" fill="#e2a67c"/><path d="M20 19h24c5 0 8 3 9 8l3 14-6 1.500-4-13-1 9 2 21H17l2-21-1-9-4 13L8 41l3-14c1-5 4-8 9-8z" fill="#e2a67c"/><path d="M20 19c4 3 20 3 24 0l2 10-1 9 2 21H17l2-21-1-9z" fill="#4b4b5c"/><path d="M17.500 38c9 4 20 4 29 0l1 9c-10 4-21 4-31 0z" fill="#ffc24d"/><path d="M21 40.500v3.500M25 41.500v5.500M29 42v3.500M33 42v5.500M37 41.800V45.300M41 41.200v5" stroke="#17171e" stroke-width="1.600" stroke-linecap="round"/><path d="M46 45.500l8 9" stroke="#ffc24d" stroke-width="7"/><path d="M49.500 47.500l-3 2.700M53 51.500l-3 2.700" stroke="#4b4b5c" stroke-width="1.400"/>',
  // pessoa sobre o aparelho, segurando os eletrodos
  bio: '<rect x="10" y="53" width="36" height="7" rx="3.500" fill="#4b4b5c"/><path d="M46 56h6V17" stroke="#4b4b5c" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><rect x="43" y="6" width="18" height="13" rx="3.500" fill="#8a4fd3"/><path d="M46 13h3l1.500-3 2.500 5 1.500-2h3" stroke="#fff" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27" cy="10" r="6.500" fill="#b99be6"/><path d="M20 19h14c3 0 4.500 1.500 5.500 4l4.500 12-4 1.800-5-9V52h-6.500V38h-3v14H19V27.800l-5 9L10 35l4.500-12c1-2.500 2.500-4 5.500-4z" fill="#b99be6"/><circle cx="11.500" cy="37" r="3.500" fill="#4b4b5c"/><circle cx="42.500" cy="37" r="3.500" fill="#4b4b5c"/><path d="M29 20l-7 10h4.500L25 38l7.500-10.500H28z" fill="#ffc24d"/>'
};
const ilustraMedida = k => `<svg class="ilustra" viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS_MEDIDAS[k]}</svg>`;

function painelMedidas() {
  const p = registros('peso').at(-1), info = g => { const l = registros(g); return l.length ? `Último em ${curta(l.at(-1).data)}` : 'Registrar'; };
  return `<nav class="painel" aria-label="Peso e medidas"><div>${[['peso', 'Peso Diário', p ? `${num(p.peso)} kg em ${curta(p.data)}` : 'Registrar peso'], ['antro', 'Medidas Antropométricas', info('antro')], ['bio', 'Bioimpedância', info('bio')]]
    .map(([k, nome, inf]) => `<button data-ir="saude/${k}"><b>${nome}</b><svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS_MEDIDAS[k]}</svg><small>${inf}</small></button>`).join('')}</div></nav>`;
}

/* ---------- peso diário ---------- */
const caixa = (rot, v) => `<div><small>${rot}</small><b>${v}</b></div>`;
const campoPeso = v => campo('Peso (kg)', 'peso', v ? String(v).replace('.', ',') : '', 'inputmode="decimal" required placeholder="Ex.: 82,4"');
const lerPeso = f => { const v = decimal(val(f, 'peso')); return v >= 20 && v <= PESO[3] ? v : erro('Confira o peso. Exemplo: 82,4'); };
function telaPeso() {
  const l = registros('peso'), h = hoje(), r = rascunho || { data: diaSel, peso: db.medidas.find(m => m.data === diaSel)?.peso };
  const desde = n => l.filter(m => m.data >= iso(somar(new Date(), -n)) && m.data <= h), sete = desde(6), mes = desde(30);
  return `${cabecalho('Peso Diário', 'saude/medidas')}<div class="corpo">${ilustraMedida('peso')}
    ${faixaDias(d => { const m = db.medidas.find(x => x.data === d && x.peso); return [m ? 'tudo' : '', m ? `${num(m.peso)} kg` : 'sem peso']; })}
    <form class="quadro" data-peso><div class="dupla">${campoPeso(r.peso)}${campo('Dia', 'data', r.data, `type="date" max="${h}" required`)}</div><button class="botao">Salvar</button></form>
    ${l.length ? `<div class="numeros">${caixa('Último', `${num(l.at(-1).peso)} kg`)}${caixa('Média 7 dias', sete.length ? `${num(Math.round(sete.reduce((t, m) => t + m.peso, 0) / sete.length * 10) / 10)} kg` : '–')}${caixa('Em 30 dias', mes.length > 1 ? variacao(mes[0].peso, mes.at(-1).peso, 'kg') : '–')}</div>
    <section>${grafico(l.slice(-90).map(m => ({ data: m.data, v: m.peso })), 'kg', 'Peso')}</section>
    <section><h2>Registros</h2><div class="lista">${l.map((m, i) => linha('peso', m.id, `${num(m.peso)} kg`, juntar(`${SEM[deIso(m.data).getDay()]}, ${dataLonga(m.data)}`, i && variacao(l[i - 1].peso, m.peso, 'kg')))).reverse().join('')}</div></section>`
    : '<p class="dica">Pese-se sempre no mesmo horário e com roupas parecidas, para comparar melhor.</p>'}</div>`;
}
// Guarda no registro do dia, sem mexer nas outras medidas.
function guardarMedida(data, v) {
  const m = db.medidas.find(x => x.data === data);
  if (m) Object.assign(m, v); else db.medidas.push({ id: novoId(), data, ...v });
}
function limparMedida(m, chaves) {
  for (const k of chaves) delete m[k];
  if (!Object.entries(m).some(([k, v]) => !['id', 'data', 'desde'].includes(k) && v)) db.medidas = db.medidas.filter(x => x !== m);
}
function salvarPesoTela(f) {
  const peso = lerPeso(f), data = val(f, 'data'); if (!peso) return;
  if (data > hoje()) return erro('O dia não pode ser no futuro.');
  const tinha = db.medidas.some(m => m.data === data && m.peso);
  guardarMedida(data, { peso }); rascunho = null; salvar(); document.activeElement.blur(); desenhar(); avisar(tinha ? 'Peso do dia atualizado' : 'Peso salvo');
}
function formPeso(m) {
  abrir(m ? 'Editar peso' : 'Registrar peso', `<div class="dupla">${campoPeso(m?.peso)}${campo('Dia', 'data', m?.data || hoje(), `type="date" max="${hoje()}" required`)}</div>`, f => {
    const peso = lerPeso(f), data = val(f, 'data'); if (!peso) return false;
    if (data > hoje()) return erro('O dia não pode ser no futuro.');
    if (m && m.data !== data) { if (db.medidas.some(x => x.data === data && x.peso)) return erro('Já existe um peso neste dia.'); limparMedida(m, ['peso']); }
    guardarMedida(data, { peso });
  }, m && (() => { if (!confirm(`Apagar o peso de ${curta(m.data)}?`)) return false; limparMedida(m, ['peso']); }));
}

/* ---------- antropometria e bioimpedância ---------- */
function calculados(l) {
  const ult = k => l.filter(m => m[k]).at(-1)?.[k], peso = registros('peso').at(-1)?.peso, alt = ult('altura'), cin = ult('cintura'), qua = ult('quadril');
  const c = [alt && peso && ['IMC', num(Math.round(peso / (alt / 100) ** 2 * 10) / 10)], cin && qua && ['Cintura/quadril', num(Math.round(cin / qua * 100) / 100)], cin && alt && ['Cintura/altura', num(Math.round(cin / alt * 100) / 100)]].filter(Boolean);
  return c.length ? `<div class="numeros calculados" style="grid-template-columns:repeat(${c.length},1fr)">${c.map(([r, v]) => caixa(r, v)).join('')}</div>` : '';
}
function telaGrupo(g) {
  const G = GRUPOS[g], l = registros(g), cs = camposDe(g), com = cs.filter(([k]) => l.some(m => m[k])), [k, nome, un] = com.find(c => c[0] === visto[g]) || com[0] || [];
  const ultimos = G.blocos.map(([t, bs]) => { const x = bs.map(c => [c, l.filter(m => m[c[0]])]).filter(([, v]) => v.length);
    return x.length ? `<h3>${t}</h3><dl>${x.map(([c, v]) => { const a = v.at(-1), b = v.at(-2); return `<div><dt>${c[1]}<small>${curta(a.data)}${b ? ` · ${variacao(b[c[0]], a[c[0]], c[2] === 'nível' ? '' : c[2]).trim()} desde ${curta(b.data)}` : ''}</small></dt><dd>${comUnidade(a[c[0]], c[2])}</dd></div>`; }).join('')}</dl>` : ''; }).join('');
  return `${cabecalho(G.nome, 'saude/medidas')}<div class="corpo">${ilustraMedida(g)}
    <button class="botao" data-act="medida" data-tipo="${g}" style="margin:0 0 16px">${g === 'bio' ? 'Registrar bioimpedância' : 'Registrar medidas'}</button>
    ${l.length ? `${g === 'antro' ? calculados(l) : ''}<section><h2>Últimos valores</h2><div class="plano exame ultimos">${ultimos}</div></section>
    <section><h2>Evolução</h2>${com.length > 1 ? `<nav class="abas" aria-label="Medida">${com.map(c => `<button data-act="ver-medida" data-tipo="${g}" data-k="${c[0]}" aria-current="${c[0] === k}">${rotulo(c)}</button>`).join('')}</nav>` : ''}
    ${grafico(l.filter(m => m[k]).map(m => ({ data: m.data, v: m[k] })), un === 'nível' ? '' : un, nome)}</section>
    <section><h2>Registros</h2><div class="lista">${[...l].reverse().map(m => linha('medida', m.id, dataLonga(m.data), juntar(...cs.map(([c, n, u]) => m[c] && `${n} ${comUnidade(m[c], u)}`), m[G.obs]), '', g)).join('')}</div></section>` : `<p class="vazio">${G.vazio}</p>`}</div>`;
}
function formMedida(m, g) {
  const G = GRUPOS[g], ps = proprios(g), base = m || {};
  const bloco = ([t, cs, fechado]) => {
    const c = cs.filter(x => x[4] !== 'antigo' || base[x[0]]), corpo = `<div class="dupla">${c.map(([k, n, u]) => campo(`${n} (${u})`, k, base[k] ? String(base[k]).replace('.', ',') : '', `inputmode="decimal"${k === 'altura' && !m ? ` placeholder="${num(registros('antro').filter(x => x.altura).at(-1)?.altura || 175)}"` : ''}`)).join('')}</div>`;
    return fechado ? `<details ${c.some(([k]) => base[k]) ? 'open' : ''}><summary>${t} (opcional)</summary>${corpo}</details>` : `<h3>${t}</h3>${corpo}`;
  };
  abrir(m ? `Editar ${g === 'bio' ? 'bioimpedância' : 'medidas'}` : G.nome, `${campo('Dia', 'data', m?.data || hoje(), `type="date" max="${hoje()}" required`)}<p class="dica cola">Preencha só o que tiver. O resto pode ficar em branco.</p>
    ${G.blocos.map(bloco).join('')}<label>Observações<textarea name="obs" placeholder="${g === 'bio' ? 'Ex.: aparelho usado, em jejum' : 'Ex.: medido pela manhã'}">${esc(base[G.obs])}</textarea></label>`,
  f => {
    const data = val(f, 'data'), v = {};
    if (data > hoje()) return erro('O dia não pode ser no futuro.');
    for (const [k, n, u, max] of camposDe(g)) {
      const t = f.elements[k] ? val(f, k) : ''; if (!t) continue;
      let x = /^\d+([.,]\d+)?$/.test(t) ? decimal(t) : NaN;
      if (k === 'altura' && x < 3) x = Math.round(x * 1000) / 10; // altura digitada em metros
      if (!(x > 0 && x <= max) || k === 'peso' && x < 20) { f.elements[k].closest('details')?.setAttribute('open', ''); f.elements[k].focus(); return erro(`Confira ${n} (${u}).`); }
      v[k] = x;
    }
    if (!ps.some(([k]) => v[k])) return erro(g === 'bio' ? 'Preencha pelo menos um resultado além do peso.' : 'Preencha pelo menos uma medida.');
    const outro = db.medidas.find(x => x.data === data && x !== m);
    if (m && outro && ps.some(([k]) => outro[k])) return erro('Já existe um registro neste dia.');
    if (m) limparMedida(m, [...ps.map(([k]) => k), G.obs]); // o que foi apagado no formulário sai; o peso do dia continua
    if (val(f, 'obs')) v[G.obs] = val(f, 'obs');
    guardarMedida(data, v);
  }, m && (() => { if (!confirm(`Apagar ${g === 'bio' ? 'a bioimpedância' : 'as medidas'} de ${curta(m.data)}?`)) return false; limparMedida(m, [...ps.map(([k]) => k), G.obs]); }));
}
const ACOES_MEDIDAS = {
  peso: b => formPeso(achar('medidas', b.dataset.id) || db.medidas.find(m => m.data === hoje() && m.peso)),
  medida: b => formMedida(achar('medidas', b.dataset.id), b.dataset.tipo),
  'ver-medida': b => { visto[b.dataset.tipo] = b.dataset.k; desenhar(); }
};
