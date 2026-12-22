/* Estudo: Preparação IFMG. Conteúdo do edital em edital.js; usa as funções de app.js.
   db.ifmg guarda a área, as datas e a lista de conteúdos; db.estudos e db.simulados, o que a pessoa registrou. */
const DESENHOS_ESTUDO = {
  // capelo sobre livros
  ifmg: '<rect x="12" y="50" width="42" height="9" rx="2.500" fill="#1f9d63"/><path d="M17 54.500h30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><rect x="9" y="40" width="42" height="9" rx="2.500" fill="#ffc24d"/><path d="M14 44.500h30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M18 20v11c0 4 6 7 13 7s13-3 13-7V20z" fill="#b02222"/><path d="M31 5L4 17l27 12 27-12z" fill="#dc2f2f"/><path d="M31 17l20 5v11" stroke="#ffc24d" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="35" r="3.500" fill="#ffc24d"/>',
  // calendário com dias marcados
  cronograma: '<rect x="6" y="9" width="52" height="50" rx="9" fill="#2583d8"/><path d="M11 25h42v24a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" fill="#fff"/><path d="M19 4v10M45 4v10" stroke="#8b8b9b" stroke-width="5" stroke-linecap="round"/><g fill="#bcd9f3"><rect x="16" y="30" width="8" height="7" rx="2"/><rect x="28" y="30" width="8" height="7" rx="2"/><rect x="16" y="42" width="8" height="7" rx="2"/><rect x="40" y="30" width="8" height="7" rx="2"/></g><path d="M29 45l5 5 12-13" stroke="#dc2f2f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  // livro aberto com marca-texto
  conteudo: '<path d="M32 18C25 12 15 11 4 13v38c11-2 21-1 28 5 7-6 17-7 28-5V13c-11-2-21-1-28 5z" fill="#1f9d63"/><path d="M32 17c-6-5-14-6-23-5v34c9-1 17 0 23 5 6-5 14-6 23-5V12c-9-1-17 0-23 5z" fill="#fff"/><path d="M32 17v34" stroke="#c9d6cf" stroke-width="2"/><path d="M14 20c5 0 9 1 13 3M14 34c5 0 9 1 13 3M37 23c4-2 8-3 13-3" stroke="#8b8b9b" stroke-width="2.500" stroke-linecap="round"/><path d="M14 27c5 0 9 1 13 3" stroke="#ffc24d" stroke-width="5" stroke-linecap="round"/><path d="M56 26L43 43l-3 7 7-3 13-17z" fill="#f08a1d"/><path d="M43 43l-3 7 7-3z" fill="#4b4b5c"/>',
  // cronômetro
  horas: '<path d="M27 3h10v8H27zM50 12l5 5" fill="#8b8b9b" stroke="#8b8b9b" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="36" r="25" fill="#8a4fd3"/><circle cx="32" cy="36" r="18.500" fill="#fff"/><path d="M32 36V17.500A18.500 18.500 0 0 1 48 45.200z" fill="#d6c2f0"/><path d="M32 21v2.500M32 48.500V51M17 36h2.500M44.500 36H47" stroke="#8b8b9b" stroke-width="2.500" stroke-linecap="round"/><path d="M32 25v11l8 5" stroke="#4b4b5c" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
  // folha de respostas com lápis
  simulados: '<rect x="8" y="5" width="40" height="54" rx="6" fill="#dc2f2f"/><rect x="13" y="12" width="30" height="42" rx="2.500" fill="#fff"/><rect x="19" y="2" width="18" height="9" rx="4" fill="#8b8b9b"/><g stroke="#8b8b9b" stroke-width="1.800"><circle cx="20" cy="21" r="3"/><circle cx="28" cy="21" r="3"/><circle cx="36" cy="21" r="3"/><circle cx="20" cy="31" r="3"/><circle cx="28" cy="31" r="3"/><circle cx="36" cy="31" r="3"/><circle cx="20" cy="41" r="3"/><circle cx="28" cy="41" r="3"/><circle cx="36" cy="41" r="3"/></g><g fill="#1f9d63"><circle cx="28" cy="21" r="3.800"/><circle cx="20" cy="31" r="3.800"/><circle cx="36" cy="41" r="3.800"/></g><path d="M58 22L42 46l-2 9 8-5 15-24z" fill="#ffc24d"/><path d="M42 46l-2 9 8-5z" fill="#4b4b5c"/>'
};
const desenhoEstudo = k => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS_ESTUDO[k]}</svg>`;
const ilustraEstudo = k => desenhoEstudo(k).replace('<svg', '<svg class="ilustra"');

const PARTES_PROVA = { leg: 'Legislação', esp: 'Conhecimentos específicos', dis: 'Dissertação', outro: 'Outro' };
const PONTOS = { leg: 2, esp: 4, qLeg: 10, qEsp: 20, minimo: 60 };
const pontosGeral = s => s.leg * PONTOS.leg + s.esp * PONTOS.esp;
const aprovado = s => pontosGeral(s) >= PONTOS.minimo && s.leg > 0 && s.esp > 0;
const pctSim = s => Math.round(s.acertos / s.total * 100);
const horasTxt = min => min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${p2(min % 60)} min` : ''}`;
const horasCurto = min => min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? p2(min % 60) : ''}`;
const faltam = () => diasEntre(hoje(), db.ifmg.prova);
const fraseProva = () => { const n = faltam(); return n > 1 ? `Faltam ${n} dias` : n === 1 ? 'A prova é amanhã' : n === 0 ? 'A prova é hoje' : 'Prova realizada'; };

/* ---------- cronograma ---------- */
// Cada dia recebe uma fatia dos conteúdos; quando a lista acaba, recomeça como revisão.
function fatia(lista, d, dias) {
  const n = lista.length; if (!n) return { itens: [], volta: 0 };
  if (n >= dias) return { itens: lista.slice(Math.floor(d * n / dias), Math.floor((d + 1) * n / dias)), volta: 0 };
  return { itens: [lista[d % n]], volta: Math.floor(d / n) };
}
function planoDo(dia) {
  const p = db.ifmg, total = diasEntre(p.inicio, p.prova), d = diasEntre(p.inicio, dia);
  if (d < 0 || d > total) return null;
  if (d === total) return { dia, prova: true };
  const finais = total > 14 ? 2 : 0, dias = total - finais, par = deIso(dia).getDate() % 2 === 0, aj = p.ajustes?.[dia] || {};
  const parte = k => {
    if (aj[k] !== undefined) return aj[k];
    if (d >= dias) return k === 'leg' ? 'Revisão geral da legislação' : 'Revisão geral: erros dos simulados e pontos fracos';
    const { itens, volta } = fatia(p[k], d, dias);
    return itens.length ? `${volta ? 'Revisão: ' : ''}${itens.join('; ')}` : '';
  };
  const leg = parte('leg'), esp = parte('esp'), sim = aj.sim || (par ? 'geral' : 'especifico');
  // Nos específicos, um de cada três é de legislação; os outros cobram o conteúdo do dia.
  const vez = Math.floor(d / 2) % 3 === 2 ? 'leg' : 'esp', parteSim = (vez === 'leg' ? leg : esp) ? vez : vez === 'leg' ? 'esp' : 'leg';
  const domingo = deIso(dia).getDay() === 0, semana = Math.floor(d / 7);
  const dis = aj.dis ?? (domingo && p.temas.length ? p.temas[semana % p.temas.length] : '');
  return { dia, leg, esp, dis, sim, parteSim, foco: (parteSim === 'leg' ? leg : esp).replace(/^Revisão: /, '') };
}
const itensDoPlano = x => x.prova ? [] : ['leg', 'esp', 'dis', 'sim'].filter(k => x[k]);
// Está feito se foi marcado ou se há registro daquela parte no dia.
const temRegistro = (dia, k) => k === 'sim' ? db.simulados.some(s => s.data === dia) : db.estudos.some(e => e.data === dia && e.parte === k);
const feitoEstudo = (dia, k) => temRegistro(dia, k) || !!feito(dia, `est:${k}`);
const andamento = x => { const i = itensDoPlano(x); return [i.filter(k => feitoEstudo(x.dia, k)).length, i.length]; };
const nomeSim = x => x.sim === 'geral' ? 'Simulado geral' : 'Simulado específico';
const todosDias = () => { const p = db.ifmg, r = []; for (let d = p.inicio; d <= p.prova; d = iso(somar(deIso(d), 1))) r.push(planoDo(d)); return r; };

function cartaoDia(x) {
  const t = deIso(x.dia).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (x.prova) return `<section class="plano"><div class="plano-topo"><span class="nome-dia"><small>${t}</small><b>Dia da prova</b></span></div><p class="nota">Prova objetiva e dissertativa. Confira local e horário no cartão de inscrição.</p></section>`;
  const [ok, n] = andamento(x);
  const l = (k, nome, sub) => `<button class="linha" data-act="est-marcar" data-dia="${x.dia}" data-k="${k}" data-chave="est:${k}" aria-pressed="${feitoEstudo(x.dia, k)}"><span class="txt"><b>${nome}</b><small>${esc(sub)}</small></span><span class="marca">${icone('ok')}</span></button>`;
  return `<section class="plano"><div class="plano-topo"><span class="nome-dia"><small>${x.dia === hoje() ? 'Hoje · ' : ''}${t}</small><b>${ok} de ${n} feitos</b></span><button class="editar" data-act="est-dia" data-dia="${x.dia}" aria-label="Editar este dia">${icone('lapis')}</button></div>
    ${x.leg ? l('leg', 'Legislação', x.leg) : ''}${x.esp ? l('esp', 'Conhecimentos específicos', x.esp) : ''}${x.dis ? l('dis', 'Treinar dissertação', x.dis) : ''}
    ${l('sim', nomeSim(x), x.sim === 'geral' ? `${PONTOS.qLeg} de legislação e ${PONTOS.qEsp} específicas` : x.foco)}</section>
    ${x.dia <= hoje() ? `<div class="dupla"><button class="botao claro" data-act="estudo" data-dia="${x.dia}">Anotar estudo</button><button class="botao claro" data-act="simulado" data-dia="${x.dia}">Anotar simulado</button></div>` : ''}`;
}
function telaCronograma(dia) {
  const p = db.ifmg, dias = todosDias(), h = hoje(), sel = dias.find(x => x.dia === dia) || dias.find(x => x.dia === h) || (h < p.inicio ? dias[0] : dias.at(-1));
  const soma = dias.map(andamento), ok = soma.reduce((t, a) => t + a[0], 0), n = soma.reduce((t, a) => t + a[1], 0), pct = n ? Math.round(ok / n * 100) : 0;
  const linhaDia = x => { const [a, b] = andamento(x);
    return `<button class="linha" data-ir="estudo/ifmg/cronograma/${x.dia}" ${x === sel ? 'aria-current="true"' : ''}><span class="hora dia-est">${SEM[deIso(x.dia).getDay()]}<b>${x.dia.slice(8)}/${x.dia.slice(5, 7)}</b></span><span class="txt"><b>${x.prova ? 'Dia da prova' : nomeSim(x)}</b><small>${x.prova ? 'Objetiva e dissertativa' : esc(juntar(x.leg, x.esp))}</small></span>${b ? `<span class="conta-est ${a === b ? 'tudo' : ''}">${a}/${b}</span>` : ''}</button>`; };
  const antes = dias.filter(x => x.dia < h), depois = dias.filter(x => x.dia >= h);
  return `${cabecalho('Cronograma', 'estudo/ifmg')}<div class="corpo">${ilustraEstudo('cronograma')}
    <div class="quadro"><div class="titulo"><h2>${fraseProva()}</h2><button class="link" data-act="est-config">Editar conteúdo</button></div><p class="nota-est">Prova em ${dataLonga(p.prova)} · ${esc(p.area)}</p><div class="barra"><i style="width:${pct}%"></i></div><p class="dica">${ok} de ${n} tarefas feitas. Dias pares: simulado geral. Dias ímpares: simulado específico.</p></div>
    ${cartaoDia(sel)}
    ${depois.length ? `<section><h2>Próximos dias</h2><div class="lista">${depois.map(linhaDia).join('')}</div></section>` : ''}
    ${antes.length ? `<section><h2>Dias anteriores</h2><div class="lista">${antes.reverse().map(linhaDia).join('')}</div></section>` : ''}</div>`;
}
function formDiaEstudo(dia) {
  const x = planoDo(dia), area = (n, k) => `<label>${n}<textarea name="${k}">${esc(x[k])}</textarea></label>`;
  abrir(`Editar ${curta(dia)}`, `${area('Legislação', 'leg')}${area('Conhecimentos específicos', 'esp')}${area('Dissertação (opcional)', 'dis')}
    <label>Simulado<select name="sim">${['geral', 'especifico'].map(s => `<option value="${s}" ${s === x.sim ? 'selected' : ''}>${nomeSim({ sim: s })}</option>`).join('')}</select></label>
    ${db.ifmg.ajustes?.[dia] ? '<button type="button" class="link" data-act="est-original">Voltar ao cronograma original</button>' : ''}`,
  f => { (db.ifmg.ajustes ||= {})[dia] = { leg: val(f, 'leg'), esp: val(f, 'esp'), dis: val(f, 'dis'), sim: val(f, 'sim') }; });
  folha.dataset.dia = dia;
}
const linhasDe = t => [...new Set(t.split('\n').map(x => x.trim()).filter(Boolean))];
function formConfigEstudo() {
  const p = db.ifmg, area = (n, k, d) => `<label>${n}<textarea name="${k}" class="alta">${esc(p[k].join('\n'))}</textarea><small class="dica">${d}</small></label>`;
  abrir('Conteúdo e datas', `<div class="dupla">${campo('Início', 'inicio', p.inicio, 'type="date" required')}${campo('Prova', 'prova', p.prova, 'type="date" required')}</div>
    <p class="dica cola">Um conteúdo por linha. Ao salvar, o app distribui tudo de novo entre os dias.</p>
    ${area('Legislação', 'leg', '')}${area('Conhecimentos específicos', 'esp', '')}${area('Temas da dissertação', 'temas', 'Entram aos domingos.')}
    <button type="button" class="link" data-act="est-area">Trocar de área</button>`, f => {
    const inicio = val(f, 'inicio'), prova = val(f, 'prova'), n = diasEntre(inicio, prova);
    if (!(n > 0 && n <= 730)) return erro('A prova precisa ser depois do início, em até dois anos.');
    const novo = { leg: linhasDe(val(f, 'leg')), esp: linhasDe(val(f, 'esp')), temas: linhasDe(val(f, 'temas')) };
    if (!novo.leg.length && !novo.esp.length) return erro('Escreva pelo menos um conteúdo.');
    Object.assign(p, novo, { inicio, prova });
  });
}
function escolherArea(area) {
  const a = EDITAL.areas[area] || { esp: [], temas: [] }, velho = db.ifmg;
  db.ifmg = { area, prova: velho?.prova || EDITAL.prova, inicio: velho?.inicio || (hoje() < EDITAL.prova ? hoje() : EDITAL.inicio), leg: [...EDITAL.leg], esp: [...a.esp], temas: [...a.temas], ajustes: {} };
  salvar(); folha.open && folha.close(); desenhar(); scrollTo(0, 0);
}
function telaArea() {
  return `${cabecalho('Preparação IFMG', 'estudo')}<div class="corpo">${ilustraEstudo('ifmg')}<section><h2>Qual é a sua área?</h2><p class="dica" style="margin:0 0 12px">O cronograma é montado com o conteúdo dela no Edital ${EDITAL.numero}.</p>
    <div class="lista">${Object.keys(EDITAL.areas).map(a => `<button class="linha" data-act="est-escolher" data-area="${esc(a)}"><b>${esc(a)}</b></button>`).join('')}<button class="linha" data-act="est-escolher" data-area="Outra área"><span class="txt"><b>Outra área</b><small>Eu mesmo escrevo o conteúdo específico</small></span></button></div></section></div>`;
}

/* ---------- registros de estudo ---------- */
const estudosDesc = () => [...db.estudos].sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
const somaMin = l => l.reduce((t, e) => t + e.min, 0);
const linhaEstudo = e => linha('estudo', e.id, e.conteudo, juntar(`${SEM[deIso(e.data).getDay()]}, ${curta(e.data)}`, PARTES_PROVA[e.parte], horasTxt(e.min), e.obs));
const porParte = () => Object.keys(PARTES_PROVA).map(k => [k, db.estudos.filter(e => e.parte === k)]).filter(([, l]) => l.length);
function telaConteudo() {
  const l = estudosDesc(), p = db.ifmg, textos = l.map(e => `; ${semAcento(e.conteudo)}; `), visto = c => textos.some(t => t.includes(`; ${semAcento(c)}; `));
  const cobertura = [['leg', p.leg], ['esp', p.esp]].filter(([, x]) => x.length).map(([k, x]) => { const n = x.filter(c => visto(c)).length;
    return `<details class="quadro"><summary><span class="titulo"><b>${PARTES_PROVA[k]}</b><small>${n} de ${x.length}</small></span><span class="barra"><i style="width:${n / x.length * 100}%"></i></span></summary>${x.map((c, i) => { const v = visto(c); return `<button class="linha topico" data-act="estudo" data-k="${k}" data-n="${i}" aria-pressed="${v}"><span class="txt"><b>${esc(c)}</b></span><span class="marca">${icone('ok')}</span></button>`; }).join('')}</details>`; }).join('');
  return `${cabecalho('Conteúdo Estudado', 'estudo/ifmg')}<div class="corpo">${ilustraEstudo('conteudo')}<button class="botao" data-act="estudo" style="margin:0 0 16px">Registrar estudo</button>
    ${cobertura ? `<section><h2>Conteúdo do edital</h2><p class="dica" style="margin:0 0 10px">Toque para ver a lista. Tocar em um conteúdo registra o estudo dele.</p>${cobertura}</section>` : ''}
    ${l.length ? `<section><h2>Registros</h2><div class="lista">${l.map(linhaEstudo).join('')}</div></section>` : '<p class="vazio">Anote o que estudou, a parte do conteúdo e as horas líquidas.</p>'}</div>`;
}
function telaHoras() {
  const h = hoje(), l = estudosDesc(), dia = d => somaMin(db.estudos.filter(e => e.data === d)), sete = [...Array(7)].map((_, i) => iso(somar(new Date(), i - 6))), semana = sete.map(dia), tot = somaMin(l), dd = new Set(l.map(e => e.data)).size;
  const quatorze = [...Array(14)].map((_, i) => iso(somar(new Date(), i - 13))), ini = l.length ? l.at(-1).data : h, pts = quatorze.filter(d => d >= ini).map(d => ({ data: d, v: Math.round(dia(d) / 6) / 10 }));
  return `${cabecalho('Horas Líquidas', 'estudo/ifmg')}<div class="corpo">${ilustraEstudo('horas')}<button class="botao" data-act="estudo" style="margin:0 0 16px">Registrar horas</button>
    <div class="numeros calculados">${caixa('Hoje', horasCurto(dia(h)))}${caixa('7 dias', horasCurto(semana.reduce((a, b) => a + b, 0)))}${caixa('Total', horasCurto(tot))}</div>
    ${l.length ? `<section>${grafico(pts, 'h', 'Horas líquidas por dia', false)}</section>
    <section><h2>Por matéria</h2><div class="plano exame ultimos"><dl>${porParte().map(([k, x]) => `<div><dt>${PARTES_PROVA[k]}<small>${Math.round(somaMin(x) / tot * 100)}% do tempo</small></dt><dd>${horasTxt(somaMin(x))}</dd></div>`).join('')}<div><dt>Média por dia estudado<small>${dd} ${dd === 1 ? 'dia' : 'dias'} com estudo</small></dt><dd>${horasTxt(Math.round(tot / dd))}</dd></div></dl></div></section>
    <section><h2>Registros</h2><div class="lista">${l.map(linhaEstudo).join('')}</div></section>` : '<p class="vazio">Horas líquidas são só o tempo de estudo de verdade, sem as pausas.</p>'}</div>`;
}
function formEstudo(e, b = {}) {
  const p = db.ifmg, pl = b.dia && planoDo(b.dia), k0 = e?.parte || b.k || (pl ? ['leg', 'esp', 'dis'].find(k => pl[k] && !feitoEstudo(b.dia, k)) : '') || 'esp';
  const sugestao = e?.conteudo ?? (b.n !== undefined ? p[b.k][b.n] : pl ? (pl[k0] || '').replace(/^Revisão: /, '') : '');
  const data = e?.data || b.dia || hoje();
  abrir(e ? 'Editar estudo' : 'Registrar estudo', `${campo('Dia', 'data', data, `type="date" max="${hoje()}" required`)}
    <label>Matéria<select name="parte">${Object.entries(PARTES_PROVA).map(([k, n]) => `<option value="${k}" ${k === k0 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    ${campo('Parte do conteúdo', 'conteudo', sugestao, 'required list="conteudos" placeholder="Ex.: Lei 8.112, arts. 116 a 142"')}<datalist id="conteudos">${[...p.leg, ...p.esp, ...p.temas].map(c => `<option>${esc(c)}</option>`).join('')}</datalist>
    <div class="campo">Horas líquidas<div class="dupla">${campo('Horas', 'h', e ? Math.floor(e.min / 60) || '' : '', 'inputmode="numeric" placeholder="0"')}${campo('Minutos', 'm', e ? e.min % 60 || '' : '', 'inputmode="numeric" placeholder="0"')}</div></div>${obs(e?.obs)}`,
  f => {
    const h = val(f, 'h') || '0', m = val(f, 'm') || '0', min = Math.round(decimal(h) * 60) + Number(m);
    if (!/^\d+([.,]\d+)?$/.test(h) || !/^\d+$/.test(m) || min < 1 || min > 1440) return erro('Confira as horas líquidas. Exemplo: 1 hora e 30 minutos.');
    if (val(f, 'data') > hoje()) return erro('O dia não pode ser no futuro.');
    gravar('estudos', e, { data: val(f, 'data'), parte: val(f, 'parte'), conteudo: val(f, 'conteudo'), min, obs: val(f, 'obs') });
  }, e && (() => { if (!confirm(`Apagar o estudo de ${curta(e.data)}?`)) return false; db.estudos = db.estudos.filter(x => x !== e); }));
}

/* ---------- simulados ---------- */
let simVisto = 'geral';
const simsDe = t => db.simulados.filter(s => s.tipo === t).sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
function telaSimulados() {
  const outro = simVisto === 'geral' ? 'especifico' : 'geral'; if (!simsDe(simVisto).length && simsDe(outro).length) simVisto = outro;
  const g = simVisto === 'geral', l = simsDe(simVisto), v = g ? pontosGeral : pctSim, un = g ? 'pontos' : '%', vs = l.map(v), t = x => g ? `${x}` : `${x}%`, media = x => Math.round(x.reduce((a, b) => a + b, 0) / x.length);
  const partes = g ? [['Legislação', media(l.map(s => s.leg / PONTOS.qLeg * 100))], ['Conhecimentos específicos', media(l.map(s => s.esp / PONTOS.qEsp * 100))]]
    : ['leg', 'esp'].map(k => [PARTES_PROVA[k], l.filter(s => s.parte === k)]).filter(([, x]) => x.length).map(([n, x]) => [n, media(x.map(pctSim))]);
  return `${cabecalho('Simulados', 'estudo/ifmg')}<div class="corpo">${ilustraEstudo('simulados')}<button class="botao" data-act="simulado" style="margin:0 0 16px">Registrar simulado</button>
    ${db.simulados.length ? `<nav class="abas" aria-label="Tipo de simulado">${[['geral', 'Gerais'], ['especifico', 'Específicos']].map(([k, n]) => `<button data-act="ver-sim" data-k="${k}" aria-current="${k === simVisto}">${n} (${simsDe(k).length})</button>`).join('')}</nav>
    <div class="numeros calculados">${caixa('Último', t(vs.at(-1)))}${caixa('Média', t(media(vs)))}${caixa('Melhor', t(Math.max(...vs)))}</div>
    <section>${grafico(l.slice(-40).map(s => ({ data: s.data, v: v(s) })), un, g ? 'Nota de 0 a 100' : 'Acertos', l.length > 1, g ? PONTOS.minimo : 0, 'Mínimo para passar:')}</section>
    <section><h2>Acertos por matéria</h2><div class="plano exame ultimos"><dl>${partes.map(([n, x]) => `<div><dt>${n}</dt><dd>${x}%</dd></div>`).join('')}</dl></div></section>
    <section><h2>Registros</h2><div class="lista">${l.map(s => linha('simulado', s.id, g ? `${pontosGeral(s)} pontos` : `${s.acertos} de ${s.total} (${pctSim(s)}%)`, juntar(`${SEM[deIso(s.data).getDay()]}, ${curta(s.data)}`, g ? `Legislação ${s.leg}/${PONTOS.qLeg}` : PARTES_PROVA[s.parte], g ? `Específicas ${s.esp}/${PONTOS.qEsp}` : s.foco, s.min && horasTxt(s.min), s.obs), g ? `<small class="sit ${aprovado(s) ? '' : 'fora'}">${aprovado(s) ? 'Atingiu o mínimo' : pontosGeral(s) >= PONTOS.minimo ? 'Zerou uma parte' : 'Abaixo do mínimo'}</small>` : '')).reverse().join('')}</div></section>`
    : `<p class="vazio">No simulado geral, anote os acertos de cada parte e o app calcula a nota como no edital: legislação vale ${PONTOS.leg} pontos por questão, e específicas, ${PONTOS.esp}. O mínimo é ${PONTOS.minimo}, sem zerar nenhuma parte.</p>`}</div>`;
}
function camposSim(tipo, s = {}) {
  const n = 'inputmode="numeric" required';
  return tipo === 'geral' ? `<div class="dupla">${campo(`Legislação (de ${PONTOS.qLeg})`, 'leg', s.leg ?? '', n)}${campo(`Específicas (de ${PONTOS.qEsp})`, 'esp', s.esp ?? '', n)}</div><p class="dica cola">Escreva quantas você acertou em cada parte.</p>`
    : `<label>Matéria<select name="parte">${['leg', 'esp'].map(k => `<option value="${k}" ${k === (s.parte || 'esp') ? 'selected' : ''}>${PARTES_PROVA[k]}</option>`).join('')}</select></label>${campo('Conteúdo cobrado', 'foco', s.foco, '')}<div class="dupla">${campo('Acertos', 'acertos', s.acertos ?? '', n)}${campo('Total de questões', 'total', s.total ?? '', n)}</div>`;
}
let simBase = {};
function formSimulado(s, b = {}) {
  const data = s?.data || b.dia || hoje(), pl = planoDo(data), tipo = s?.tipo || (pl && !pl.prova ? pl.sim : deIso(data).getDate() % 2 ? 'especifico' : 'geral');
  simBase = s || (pl && !pl.prova ? { parte: pl.parteSim, foco: pl.foco } : {});
  abrir(s ? 'Editar simulado' : 'Registrar simulado', `${campo('Dia', 'data', data, `type="date" max="${hoje()}" required`)}
    <label>Tipo<select name="tipo-sim">${['geral', 'especifico'].map(k => `<option value="${k}" ${k === tipo ? 'selected' : ''}>${nomeSim({ sim: k })}</option>`).join('')}</select></label>
    <div id="campos-sim">${camposSim(tipo, simBase)}</div>${campo('Tempo de prova em minutos (opcional)', 'min', s?.min || '', 'inputmode="numeric"')}${obs(s?.obs)}`,
  f => {
    const tipo = val(f, 'tipo-sim'), int = (k, max) => { const t = val(f, k); return /^\d+$/.test(t) && +t <= max ? +t : null; }, min = val(f, 'min') ? int('min', 1440) : 0;
    if (val(f, 'data') > hoje()) return erro('O dia não pode ser no futuro.');
    if (min === null) return erro('Confira o tempo em minutos.');
    let v;
    if (tipo === 'geral') {
      v = { leg: int('leg', PONTOS.qLeg), esp: int('esp', PONTOS.qEsp) };
      if (v.leg === null || v.esp === null) return erro(`Confira os acertos: até ${PONTOS.qLeg} de legislação e até ${PONTOS.qEsp} específicas.`);
    } else {
      const total = int('total', 500), acertos = total ? int('acertos', total) : null;
      if (acertos === null) return erro('Confira os acertos e o total de questões.');
      v = { parte: val(f, 'parte'), foco: val(f, 'foco'), acertos, total };
    }
    if (s) for (const k of ['leg', 'esp', 'parte', 'foco', 'acertos', 'total']) delete s[k];
    gravar('simulados', s, { data: val(f, 'data'), tipo, ...v, min, obs: val(f, 'obs') }); simVisto = tipo;
  }, s && (() => { if (!confirm(`Apagar o simulado de ${curta(s.data)}?`)) return false; db.simulados = db.simulados.filter(x => x !== s); }));
}

/* ---------- entrada ---------- */
const painelEstudo = l => `<nav class="painel" aria-label="Opções de estudo"><div>${l.map(([ir, nome, des, info]) => `<button data-ir="${ir}"><b>${nome}</b>${desenhoEstudo(des)}<small>${esc(info)}</small></button>`).join('')}</div></nav>`;
function telaEstudo(aba, id, dia) {
  if (aba !== 'ifmg') return `${cabecalho('Estudo')}<div class="corpo">${painelEstudo([['estudo/ifmg', 'Preparação IFMG', 'ifmg', db.ifmg ? fraseProva() : 'Montar cronograma']])}</div>`;
  if (!db.ifmg) return telaArea();
  const t = { cronograma: () => telaCronograma(dia), conteudo: telaConteudo, horas: telaHoras, simulados: telaSimulados }[id];
  if (t) return t();
  const x = planoDo(hoje()), a = x && !x.prova && andamento(x), g = simsDe('geral').at(-1), n = new Set(db.estudos.map(e => semAcento(e.conteudo))).size;
  return `${cabecalho('Preparação IFMG', 'estudo')}<div class="corpo"><div class="quadro prova-est">${desenhoEstudo('ifmg')}<span><b>${fraseProva()}</b><small>${dataLonga(db.ifmg.prova)} · ${esc(db.ifmg.area)}</small></span></div>
    ${painelEstudo([['estudo/ifmg/cronograma', 'Cronograma', 'cronograma', a ? `Hoje: ${a[0]} de ${a[1]} feitos` : 'Ver dias'], ['estudo/ifmg/conteudo', 'Conteúdo Estudado', 'conteudo', n ? `${n} ${n === 1 ? 'conteúdo' : 'conteúdos'}` : 'Registrar'], ['estudo/ifmg/horas', 'Horas Líquidas', 'horas', db.estudos.length ? `${horasTxt(somaMin(db.estudos))} no total` : 'Registrar'], ['estudo/ifmg/simulados', 'Simulados', 'simulados', g ? `Último geral: ${pontosGeral(g)}` : 'Registrar']])}</div>`;
}
const semPreparo = () => { if (db.ifmg) return false; folha.open && folha.close(); location.hash = 'estudo/ifmg'; avisar('Escolha sua área primeiro.'); return true; };
const ACOES_ESTUDO = {
  estudo: b => semPreparo() || formEstudo(achar('estudos', b.dataset.id), b.dataset),
  simulado: b => semPreparo() || formSimulado(achar('simulados', b.dataset.id), b.dataset),
  'ver-sim': b => { simVisto = b.dataset.k; desenhar(); },
  'est-marcar': b => {
    const { dia, k } = b.dataset; if (temRegistro(dia, k)) return avisar('Já está feito, pelo que você registrou neste dia.');
    if (dia > hoje()) return avisar('Este dia ainda não chegou.');
    const d = db.feitos[dia] ||= {}, c = `est:${k}`; if (d[c]) delete d[c]; else d[c] = true;
    salvar(); desenhar(); $(`[data-chave="${c}"]`)?.focus({ preventScroll: true });
  },
  'est-dia': b => formDiaEstudo(b.dataset.dia),
  'est-original': () => { delete db.ifmg.ajustes[folha.dataset.dia]; salvar(); folha.close(); desenhar(); },
  'est-config': formConfigEstudo,
  'est-area': () => { if (!confirm('Trocar de área refaz a lista de conteúdos e o cronograma. Seus registros continuam.')) return; const p = db.ifmg; folha.close(); db.ifmg = null; $('#app').innerHTML = telaArea(); db.ifmg = p; scrollTo(0, 0); },
  'est-escolher': b => escolherArea(b.dataset.area)
};
