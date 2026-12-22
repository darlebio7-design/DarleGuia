/* Finanças: contas do mês. Tudo fica só neste aparelho.
   db.contas = o que existe todo mês (com valores que se repetem); db.contasMes[AAAA-MM][id] = o que foi anotado naquele mês. */
const CONTAS_INICIAIS = [['aluguel', 'Aluguel', 'casa', true], ['bb', 'Banco do Brasil', 'banco'], ['nubank', 'Nu Bank', 'nubank'], ['emprestimos', 'Empréstimos', 'emprestimo', true],
  ...[1, 2, 3, 4, 5].map(n => [`super${n}`, `Supermercado Semana ${n}`, 'mercado'])];
const DESENHOS_FIN = {
  casa: '<path d="M10 30v24h44V30L32 12z" fill="#ffd9a0"/><path d="M5 32L32 8l27 24-4 5-23-20L9 37z" fill="#dc2f2f"/><path d="M26 38h12v16H26z" fill="#8a5a3c"/><circle cx="35" cy="47" r="1.500" fill="#ffc24d"/><path d="M43 36h7v7h-7zM14 36h7v7h-7z" fill="#2684d9"/>',
  banco: '<path d="M32 7l27 15v5H5v-5z" fill="#e0a21b"/><circle cx="32" cy="18" r="4" fill="#fff3d1"/><path d="M10 29h7v19h-7zM23 29h7v19h-7zM34 29h7v19h-7zM47 29h7v19h-7z" fill="#ffc24d"/><path d="M7 48h50v4H7zM4 52h56v5H4z" fill="#b97f0f"/>',
  nubank: '<rect x="12" y="10" width="46" height="31" rx="5" fill="#c9a6ea" transform="rotate(8 35 25)"/><rect x="5" y="21" width="48" height="33" rx="5" fill="#8a3fc4"/><path d="M5 29h48v6H5z" fill="#5f2590"/><rect x="11" y="41" width="10" height="7" rx="1.500" fill="#ffc24d"/><path d="M35 45h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  emprestimo: '<rect x="8" y="9" width="48" height="26" rx="4" fill="#1f9d61"/><circle cx="32" cy="22" r="7" fill="#c8f0db"/><path d="M14 15h4M46 29h4" stroke="#c8f0db" stroke-width="3" stroke-linecap="round"/><path d="M6 43h9l9-3c4 0 8 3 12 4 4 0 5 5 0 5h-8 9l13-6c4-1 6 3 3 5L38 59H22l-7-3H6z" fill="#f0b58c"/><path d="M4 41h9v17H4z" fill="#2684d9"/>',
  mercado: '<path d="M17 21h40l-5 21H22z" fill="#ff9f43"/><path d="M27 21l2 21M37 21v21M47 21l-2 21M19 31h36" stroke="#fff" stroke-width="2"/><path d="M6 11h7l9 38h30" stroke="#4b4b5c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="55" r="4" fill="#dc2f2f"/><circle cx="47" cy="55" r="4" fill="#dc2f2f"/><circle cx="28" cy="15" r="6" fill="#dc2f2f"/><path d="M38 20c0-8 4-12 8-13 1 6 1 10-1 13z" fill="#1f9d61"/>',
  outra: '<path d="M12 6h40v52l-7-5-6 5-7-5-7 5-6-5-7 5z" fill="#eaf1fa"/><path d="M12 6h40v9H12z" fill="#2684d9"/><path d="M20 24h24M20 32h24" stroke="#8d8d9c" stroke-width="3" stroke-linecap="round"/><path d="M20 42h10" stroke="#8d8d9c" stroke-width="3" stroke-linecap="round"/><path d="M36 42h8" stroke="#dc2f2f" stroke-width="4" stroke-linecap="round"/>'
};
const desenhoFin = (k, c = '') => `<svg class="${c}" viewBox="0 0 64 64" fill="none" aria-hidden="true">${DESENHOS_FIN[k] || DESENHOS_FIN.outra}</svg>`;
const CENA_CONTAS = `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true"><path d="M24 142C6 84 62 26 126 34c42 5 60-22 108-12 60 13 78 74 60 122z" fill="#f8dcdc"/><path d="M20 156h280" stroke="#c9a3a3" stroke-width="3" stroke-linecap="round"/>
  <path d="M52 154c-12-16-12-34-4-46 10 12 12 30 4 46zM52 154c-14-2-24-12-26-26 14 2 24 12 26 26zM54 154c2-14 10-24 22-28 0 14-8 26-22 28z" fill="#1f9d61"/>
  <rect x="84" y="62" width="104" height="88" rx="10" fill="#4b4b5c"/><rect x="93" y="71" width="86" height="70" rx="6" fill="#6b6b80"/><rect x="92" y="149" width="16" height="8" rx="2" fill="#38384a"/><rect x="164" y="149" width="16" height="8" rx="2" fill="#38384a"/><circle cx="136" cy="106" r="22" fill="#dc2f2f"/><circle cx="136" cy="106" r="13" fill="#fff"/><path d="M136 88v36M118 106h36" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="136" cy="106" r="6" fill="#4b4b5c"/><path d="M86 80h7M86 130h7" stroke="#ffc24d" stroke-width="6" stroke-linecap="round"/>
  <rect x="100" y="22" width="72" height="28" rx="6" fill="#1f9d61"/><circle cx="136" cy="36" r="8" fill="#c8f0db"/><path d="M108 30h6M158 42h6" stroke="#c8f0db" stroke-width="3" stroke-linecap="round"/>
  <path d="M204 52h58v92l-10-7-9 7-10-7-9 7-10-7-10 7z" fill="#fff"/><path d="M204 52h58v14h-58z" fill="#2684d9"/><path d="M214 78h38M214 90h38M214 102h22" stroke="#b9c3d2" stroke-width="4" stroke-linecap="round"/><path d="M214 118h12M238 118h14" stroke="#dc2f2f" stroke-width="5" stroke-linecap="round"/><circle cx="262" cy="50" r="15" fill="#1f9d61"/><path d="M255 50l5 6 9-11" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  ${[[196, 150], [196, 142], [196, 134], [272, 150], [272, 142]].map(([x, y]) => `<ellipse cx="${x + 8}" cy="${y}" rx="17" ry="6" fill="#e0a21b"/><ellipse cx="${x + 8}" cy="${y - 3}" rx="17" ry="6" fill="#ffc24d"/>`).join('')}</svg>`;

const mesDe = d => d.slice(0, 7);
const mesMais = (m, n) => { const [a, b] = m.split('-').map(Number); return mesDe(iso(new Date(a, b - 1 + n, 1))); };
const mesNome = (m, f = { month: 'long', year: 'numeric' }) => deIso(m + '-01').toLocaleDateString('pt-BR', f).replace('.', '').replace(/^./, c => c.toUpperCase());
const fimDoMes = m => deIso(mesMais(m, 1) + '-01').getTime() - 1;
const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Aceita 1500 / 1.500 / 1500,50 / 1.500,50 / 1500.50. Devolve null quando não dá para entender.
function dinheiro(t) {
  t = String(t).replace(/[R$\s\u00a0]/gi, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t) || /^\d+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (!/^\d+\.\d{1,2}$/.test(t)) return null;
  const n = Math.round(Number(t) * 100) / 100; return n < 1e8 ? n : null;
}
const somaReais = l => Math.round(l.reduce((a, b) => a + b * 100, 0)) / 100;
const semanaDe = c => /^super[1-5]$/.test(c.id) ? Number(c.id.slice(5)) : 0;
const ultimoDia = m => new Date(fimDoMes(m)).getDate();
const contaExiste = (c, m) => semanaDe(c) !== 5 || ultimoDia(m) > 28;
const contasDo = m => db.contas.filter(c => contaExiste(c, m));
function contaNo(c, m) {
  const x = db.contasMes[m]?.[c.id] || {}, base = (c.valores || []).filter(v => v.mes <= m).at(-1), dia = x.dia ?? c.dia ?? 0;
  const valor = x.valor ?? base?.valor ?? 0, vence = dia ? `${m}-${p2(Math.min(dia, ultimoDia(m)))}` : '';
  return { valor, dia, vence, pago: x.pago || '', obs: x.obs || '', anotado: x.valor !== undefined, atrasada: !x.pago && valor > 0 && !!vence && vence < hoje() };
}
function resumoMes(m) {
  const l = contasDo(m).map(c => contaNo(c, m)), total = somaReais(l.map(x => x.valor)), pago = somaReais(l.filter(x => x.pago).map(x => x.valor));
  return { total, pago, falta: somaReais([total, -pago]), abertas: l.filter(x => x.valor && !x.pago).length, atrasadas: l.filter(x => x.atrasada).length, pct: total ? Math.min(pago < total ? 99 : 100, Math.round(pago / total * 100)) : 0 };
}
function prepararContas() {
  mesFin ||= mesDe(hoje()); db.contasMes ||= {};
  if (db.contasProntas) return;
  for (const [id, nome, des, fixo] of CONTAS_INICIAIS) if (!db.contas.some(c => c.id === id)) db.contas.push({ id, nome, des, ...(fixo && { fixo }), valores: [] });
  db.contasProntas = 1; salvar();
}
const contasValidas = d => (d.contas || []).every(c => c && typeof c.id === 'string' && typeof c.nome === 'string' && (c.valores === undefined || Array.isArray(c.valores))) &&
  (d.contasMes === undefined || d.contasMes && typeof d.contasMes === 'object' && !Array.isArray(d.contasMes));

let mesFin = ''; // definido em prepararContas
const fraseFin = () => { const r = resumoMes(mesDe(hoje())); return r.atrasadas ? `${r.atrasadas} ${r.atrasadas === 1 ? 'atrasada' : 'atrasadas'}` : r.abertas ? `${r.abertas} a pagar` : r.total ? 'Tudo pago' : 'Contas do mês'; };
const semanaTxt = (c, m) => { const n = semanaDe(c), a = n * 7 - 6, b = n === 5 ? ultimoDia(m) : n * 7; return a === b ? `Dia ${a}` : `Dias ${a} a ${b}`; };
function situacaoConta(c, m, x = contaNo(c, m)) {
  if (x.pago) return `Paga em ${curta(x.pago)}`;
  if (semanaDe(c)) return semanaTxt(c, m);
  if (!x.valor) return x.dia ? `Vence dia ${x.dia}` : 'Colocar valor';
  return !x.vence ? 'A pagar' : x.atrasada ? `Venceu em ${curta(x.vence)}` : x.vence === hoje() ? 'Vence hoje' : `Vence em ${curta(x.vence)}`;
}
const seta = '<svg class="icone seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const trocaMes = () => `<nav class="troca-mes" aria-label="Mês"><button data-act="fin-mes" data-n="-1" aria-label="Mês anterior"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b aria-live="polite">${mesNome(mesFin)}</b><button data-act="fin-mes" data-n="1" aria-label="Próximo mês">${seta}</button></nav>`;
function barrasFin(l, atual, rotulo) { // l = [[mês, valor]]
  const max = Math.max(...l.map(x => x[1])), k = v => v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : num(Math.round(v));
  return `<div class="barras-fin" role="img" aria-label="${esc(rotulo)}: ${l.map(([m, v]) => `${mesNome(m, { month: 'long' })}, ${reais(v)}`).join('; ')}">${l.map(([m, v]) => `<div class="${m === atual ? 'atual' : ''}"><small>${v ? k(v) : ''}</small><i style="height:${max ? Math.max(v ? 3 : 0, v / max * 110) : 0}px"></i><span>${mesNome(m, { month: 'short' })}</span></div>`).join('')}</div>`;
}
const seisMeses = m => [-5, -4, -3, -2, -1, 0].map(n => mesMais(m, n));

function telaContas() {
  const m = mesFin, r = resumoMes(m), raio = 40, volta = 2 * Math.PI * raio;
  return `${cabecalho('Contas', 'financas')}<div class="corpo">${trocaMes()}
    <div class="saldo"><small>Total do mês</small><strong>${reais(r.total)}</strong><span class="trilho"><i style="width:${r.pct}%"></i></span><div><span><small>Pago</small><b>${reais(r.pago)}</b></span><span><small>Falta pagar</small><b>${reais(r.falta)}</b></span></div></div>
    <div class="cena-fin">${CENA_CONTAS}</div>
    <div class="titulo"><h2>Detalhes</h2><button class="link" data-act="conta-nova">Adicionar</button></div>
    <div class="lista contas">${contasDo(m).map(c => { const x = contaNo(c, m); return `<button class="linha" data-ir="financas/contas/${esc(c.id)}">${desenhoFin(c.des)}<span class="txt"><b>${esc(c.nome)}</b><small class="${x.atrasada ? 'atraso' : x.pago ? 'paga' : ''}">${esc(situacaoConta(c, m, x))}</small></span><span class="valor">${x.valor ? reais(x.valor) : '–'}</span>${seta}</button>`; }).join('')}</div>
    <section><h2>Painel do mês</h2><div class="painel-fin"><div class="quadro"><small>Já pago</small><svg viewBox="0 0 100 100" role="img" aria-label="${r.pct}% pago"><circle cx="50" cy="50" r="${raio}" class="fundo"/>${r.pct ? `<circle cx="50" cy="50" r="${raio}" class="cheio" stroke-dasharray="${volta * r.pct / 100} ${volta}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="57" text-anchor="middle">${r.pct}%</text></svg></div>
      <div class="quadro"><small>Contas em aberto</small><strong>${r.abertas}</strong><small>${r.atrasadas ? `${r.atrasadas} ${r.atrasadas === 1 ? 'atrasada' : 'atrasadas'}` : r.abertas ? 'Nenhuma atrasada' : r.total ? 'Tudo pago' : 'Sem valores ainda'}</small></div></div>
      <div class="quadro"><small>Total dos últimos 6 meses (R$)</small>${barrasFin(seisMeses(m).map(k => [k, resumoMes(k).total]), m, 'Total por mês')}</div></section></div>`;
}
function telaConta(id, sub) {
  const c = db.contas.find(x => x.id === id); if (!c) return telaContas();
  const m = mesFin, s = semanaDe(c);
  if (!contaExiste(c, m)) return `${cabecalho(esc(c.nome), 'financas/contas')}<div class="corpo">${trocaMes()}<p class="vazio">Este mês tem só 28 dias, então não há semana 5.</p></div>`;
  const x = contaNo(c, m), meses = [...new Set([...Object.keys(db.contasMes).filter(k => db.contasMes[k][id]), m])].sort().reverse();
  return `${cabecalho(esc(c.nome), 'financas/contas')}<div class="corpo">${trocaMes()}
    <div class="quadro conta-topo">${desenhoFin(c.des)}<span><small>${s ? semanaTxt(c, m) : 'Valor do mês'}</small><strong>${reais(x.valor)}</strong><small class="${x.atrasada ? 'atraso' : x.pago ? 'paga' : ''}">${esc(situacaoConta(c, m, x))}</small></span></div>
    ${x.obs ? `<p class="dica cola">${esc(x.obs)}</p>` : ''}
    <button class="botao" data-act="conta-valor" data-id="${esc(id)}">${x.valor ? 'Editar valor' : 'Colocar valor'}</button>
    ${x.valor ? `<button class="botao claro" data-act="conta-pagar" data-id="${esc(id)}">${x.pago ? 'Desfazer pagamento' : 'Marcar como paga'}</button>` : ''}
    ${id === 'nubank' ? `<section><h2>Cartões</h2><div class="quadro cartoes-fin">${desenhoFin('nubank')}<span><b>Em breve</b><small>Esta parte será montada com as suas orientações.</small></span></div></section>` : ''}
    <section><h2>Últimos 6 meses (R$)</h2><div class="quadro">${barrasFin(seisMeses(m).map(k => [k, contaExiste(c, k) ? contaNo(c, k).valor : 0]), m, c.nome)}</div></section>
    ${Object.keys(db.contasMes).some(k => db.contasMes[k][id]) ? `<section><h2>Histórico</h2><div class="lista contas">${meses.filter(k => db.contasMes[k]?.[id]).map(k => { const y = contaNo(c, k); return `<button class="linha" data-act="fin-ver" data-m="${k}" aria-current="${k === m}"><span class="txt"><b>${mesNome(k)}</b><small>${esc(situacaoConta(c, k, y))}</small></span><span class="valor">${reais(y.valor)}</span></button>`; }).join('')}</div></section>` : ''}
    <button class="link" data-act="conta-nome" data-id="${esc(id)}">Mudar nome ou apagar conta</button></div>`;
}
function telaFinancas(aba, id) {
  if (aba === 'contas') return id ? telaConta(id) : telaContas();
  const r = resumoMes(mesDe(hoje()));
  return `${cabecalho('Finanças')}<div class="corpo"><nav class="painel painel-largo" aria-label="Opções de finanças"><div><button data-ir="financas/contas"><b>Contas</b>${CENA_CONTAS}<small>${r.total ? `${reais(r.falta)} a pagar em ${mesNome(mesDe(hoje()), { month: 'long' }).toLowerCase()}` : 'Contas do mês'}</small></button></div></nav></div>`;
}

const anotar = (id, m, novo) => { const x = (db.contasMes[m] ||= {})[id] ||= {}; Object.assign(x, novo); };
function formConta(c) {
  const m = mesFin, x = contaNo(c, m), s = semanaDe(c), base = (c.valores || []).filter(v => v.mes <= m).at(-1);
  const repete = base?.valor ? base.valor === x.valor : !!c.fixo && !x.anotado;
  abrir(`${esc(c.nome)}: ${mesNome(m, { month: 'long' }).toLowerCase()}`, `${campo('Valor (R$)', 'valor', x.valor ? x.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '', 'inputmode="decimal" required placeholder="Ex.: 1.250,00"')}
    ${s ? '' : campo('Dia do vencimento (opcional)', 'dia', x.dia || '', 'inputmode="numeric" placeholder="Ex.: 10"')}
    ${campo('Pago em (deixe vazio se ainda não pagou)', 'pago', s && !x.anotado ? hoje() : x.pago, `type="date" max="${hoje()}"`)}
    ${s ? '' : `<label class="repete"><input type="checkbox" name="repete" ${repete ? 'checked' : ''}><span>Usar este valor também nos próximos meses</span></label>`}${obs(x.obs)}`,
  f => {
    const valor = dinheiro(val(f, 'valor')), dia = s || !val(f, 'dia') ? 0 : /^\d{1,2}$/.test(val(f, 'dia')) ? Number(val(f, 'dia')) : 99, pago = val(f, 'pago');
    if (valor === null) return erro('Confira o valor. Exemplo: 1.250,00');
    if (dia > 31 || !s && val(f, 'dia') && !dia) return erro('O dia do vencimento vai de 1 a 31.');
    if (pago > hoje()) return erro('O dia do pagamento não pode ser no futuro.');
    if (pago && !valor) return erro('Coloque o valor antes de marcar como paga.');
    anotar(c.id, m, { valor, dia, pago, obs: val(f, 'obs') });
    if (!s) c.dia = dia;
    if (f.elements.repete?.checked) c.valores = [...(c.valores || []).filter(v => v.mes !== m), { mes: m, valor }].sort((a, b) => a.mes.localeCompare(b.mes));
  }, db.contasMes[m]?.[c.id] && (() => { if (!confirm(`Apagar o que foi anotado em ${mesNome(m)} para ${c.nome}?`)) return false; delete db.contasMes[m][c.id]; c.valores = (c.valores || []).filter(v => v.mes !== m); }));
}
function formNomeConta(c) {
  abrir(c ? 'Mudar conta' : 'Nova conta', `${campo('Nome', 'nome', c?.nome, 'required maxlength="40" placeholder="Ex.: Internet"')}${c ? '' : '<p class="dica cola">Depois, toque na conta para colocar o valor e o vencimento.</p>'}`,
    f => {
      const nome = val(f, 'nome'); if (!nome) return erro('Escreva o nome da conta.');
      if (db.contas.some(x => x !== c && semAcento(x.nome) === semAcento(nome))) return erro('Já existe uma conta com esse nome.');
      if (c) c.nome = nome; else db.contas.push({ id: novoId(), nome, des: 'outra', valores: [] });
    }, c && (() => {
      if (!confirm(`Apagar "${c.nome}" e todos os valores anotados nela, em todos os meses?`)) return false;
      db.contas = db.contas.filter(x => x !== c); for (const k in db.contasMes) delete db.contasMes[k][c.id];
      history.replaceState(null, '', '#financas/contas');
    }));
}
const contaDo = b => db.contas.find(c => c.id === b.dataset.id);
const ACOES_FIN = {
  'fin-mes': b => { const n = b.dataset.n; mesFin = mesMais(mesFin, Number(n)); desenhar(); $(`[data-act=fin-mes][data-n="${n}"]`)?.focus({ preventScroll: true }); },
  'fin-ver': b => { mesFin = b.dataset.m; desenhar(); scrollTo(0, 0); },
  'conta-valor': b => formConta(contaDo(b)),
  'conta-nova': () => formNomeConta(),
  'conta-nome': b => formNomeConta(contaDo(b)),
  'conta-pagar': b => {
    const c = contaDo(b), x = contaNo(c, mesFin);
    anotar(c.id, mesFin, { valor: x.valor, dia: x.dia, pago: x.pago ? '' : hoje() }); salvar(); desenhar(); avisar(x.pago ? 'Pagamento desfeito.' : 'Conta paga.');
    $('[data-act=conta-pagar]')?.focus({ preventScroll: true });
  }
};
