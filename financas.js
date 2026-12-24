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

const OUTRAS_INICIAIS = {
  cartao: [['nu-claude', 'Claude IA', 'n-ia', true], ['nu-youtube', 'YouTube Premium', 'n-video', true], ['nu-academia', 'Academia', 'n-halter', true], ['nu-chatgpt', 'Chat GPT', 'n-chat', true], ['nu-viagem', 'Viagem', 'n-aviao', 'parcelas']],
  compras: [['cp-tiktok', 'Tik Tok Shop', 'sacola'], ['cp-shein', 'Shein', 'vestido'], ['cp-shopee', 'Shopee', 'pacote'], ['cp-suplementos', 'Suplementos', 'pote'], ['cp-jogos', 'Jogos', 'controle'], ['cp-pc', 'PC', 'pc'], ['cp-medicamentos', 'Medicamentos', 'remedio']],
  casa: [['cs-ar', 'Ar Condicionado', 'ar'], ['cs-poltrona', 'Poltrona Reclinável', 'poltrona'], ['cs-cama', 'Cama Box', 'cama'], ['cs-cadeira', 'Cadeira Gamer', 'cadeira'], ['cs-mesa', 'Mesa para Estudo', 'mesa'], ['cs-micro', 'Microondas', 'micro'], ['cs-cozinha', 'Item Cozinha', 'panela'], ['cs-banheiro', 'Item Banheiro', 'chuveiro']]
};
const quadroNu = d => `<rect x="2" y="2" width="60" height="60" rx="16" fill="#7436d8"/><g stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
Object.assign(DESENHOS_FIN, {
  'n-ia': quadroNu('<path d="M29 15l4 12 12 4-12 4-4 12-4-12-12-4 12-4zM47 40v9M42.500 44.500h9"/>'),
  'n-video': quadroNu('<rect x="13" y="18" width="38" height="28" rx="8"/><path d="M28 26l11 6-11 6z" fill="#fff"/>'),
  'n-halter': quadroNu('<path d="M23 32h18M23 20v24M41 20v24M15 25v14M49 25v14"/>'),
  'n-chat': quadroNu('<path d="M14 17h36v25H32l-9 8v-8h-9z"/><path d="M24 30h.1M32 30h.1M40 30h.1"/>'),
  'n-aviao': quadroNu('<path d="M32 12c3 0 4 4 4 8v6l15 9v5l-15-4v8l5 4v3l-9-2-9 2v-3l5-4v-8l-15 4v-5l15-9v-6c0-4 1-8 4-8z" stroke-width="3"/>'),
  'n-outro': quadroNu('<rect x="13" y="19" width="38" height="27" rx="5"/><path d="M13 28h38M20 38h8"/>'),
  celular: '<rect x="17" y="4" width="30" height="56" rx="7" fill="#4b4b5c"/><rect x="20" y="11" width="24" height="40" rx="2" fill="#8cc8f7"/><circle cx="32" cy="55.500" r="2" fill="#c9c9d6"/><path d="M28 7.500h8" stroke="#c9c9d6" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="42" r="12" fill="#1f9d61"/><path d="M37.500 42l4 4 7-8" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
  sacola: '<path d="M11 21h42l4 38H7z" fill="#4b4b5c"/><path d="M22 27v-9a10 10 0 0 1 20 0v9" stroke="#8d8d9c" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="47" r="6" fill="#ff4d6d"/><path d="M34 47V32c1 5 4 7 9 7" stroke="#3fd0d8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  vestido: '<path d="M32 13V9a4 4 0 1 1 4 4" stroke="#8d8d9c" stroke-width="3" stroke-linecap="round"/><path d="M24 13c2 6 14 6 16 0l6 4-5 13 11 27c-13 4-27 4-40 0l11-27-5-13z" fill="#e0609a"/><path d="M23 30h18v5H23z" fill="#a83268"/>',
  pacote: '<path d="M6 20l26-11 26 11v29L32 60 6 49z" fill="#ff9f43"/><path d="M6 20l26 11 26-11L32 9z" fill="#ffc27d"/><path d="M32 31v29l26-11V20z" fill="#e8822a"/><path d="M19 14.500l26 11V35l6-2.500V23L25 12z" fill="#dc2f2f"/>',
  pote: '<rect x="15" y="5" width="34" height="11" rx="3" fill="#dc2f2f"/><path d="M13 16h38l3 6v33a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V22z" fill="#4b4b5c"/><path d="M10 28h44v21H10z" fill="#ffc24d"/><path d="M22 38.500h20M22 33v11M42 33v11M17 35.500v6M47 35.500v6" stroke="#4b4b5c" stroke-width="3.500" stroke-linecap="round"/>',
  controle: '<path d="M19 17h26c10 0 16 11 16 23 0 12-10 13-16 5l-3-4H22l-3 4c-6 8-16 7-16-5 0-12 6-23 16-23z" fill="#7a45c4"/><path d="M20 24v11M14.500 29.500h11" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="25" r="3" fill="#ffc24d"/><circle cx="49" cy="31" r="3" fill="#ff6b6b"/><circle cx="37" cy="31" r="3" fill="#5fd39c"/>',
  pc: '<rect x="3" y="9" width="42" height="30" rx="4" fill="#4b4b5c"/><rect x="7" y="13" width="34" height="22" rx="1.500" fill="#2684d9"/><path d="M13 20l5 4-5 4M22 28h8" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 39h8l2 11H18z" fill="#8d8d9c"/><path d="M12 50h24v5H12z" fill="#6b6b80"/><rect x="48" y="13" width="13" height="42" rx="3" fill="#6b6b80"/><circle cx="54.500" cy="22" r="3" fill="#5fd39c"/><path d="M51.500 40h6M51.500 46h6" stroke="#c9c9d6" stroke-width="2.500" stroke-linecap="round"/>',
  remedio: '<rect x="6" y="15" width="37" height="44" rx="4" fill="#eaf1fa"/><path d="M6 19a4 4 0 0 1 4-4h29a4 4 0 0 1 4 4v7H6z" fill="#dc2f2f"/><path d="M24.500 33v16M16.500 41h16" stroke="#1f9d61" stroke-width="6" stroke-linecap="round"/><g transform="rotate(-45 48 40)"><rect x="33" y="33" width="30" height="14" rx="7" fill="#ffc24d"/><path d="M48 33h8a7 7 0 0 1 0 14h-8z" fill="#2684d9"/></g>',
  ar: '<rect x="4" y="11" width="56" height="25" rx="6" fill="#eaf1fa"/><path d="M4 28h56v2a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#c3d3e6"/><path d="M11 31.500h42" stroke="#6b6b80" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="19" r="2.500" fill="#1f9d61"/><path d="M11 18h14" stroke="#b9c3d2" stroke-width="3" stroke-linecap="round"/><path d="M17 42c4 4-4 8 0 13M32 42c4 4-4 8 0 13M47 42c4 4-4 8 0 13" stroke="#2f9ae0" stroke-width="4" stroke-linecap="round"/>',
  poltrona: '<path d="M15 12c0-5 4-7 8-7h13c5 0 8 3 8 7v24H15z" fill="#b5673a"/><path d="M8 27c4-2 9 0 9 5v5h25v-5c0-5 5-7 9-5 4 2 4 6 3 9l-3 15H11L6 36c-1-3-1-7 2-9z" fill="#8a4a26"/><path d="M17 35h25v8H17z" fill="#cf8350"/><path d="M44 43l15 5-2 6-14-3z" fill="#cf8350"/><path d="M15 51v7M44 51v7" stroke="#4b4b5c" stroke-width="4" stroke-linecap="round"/>',
  cama: '<path d="M8 10h48a4 4 0 0 1 4 4v24H4V14a4 4 0 0 1 4-4z" fill="#8a5a3c"/><rect x="10" y="21" width="19" height="12" rx="4" fill="#fff"/><rect x="35" y="21" width="19" height="12" rx="4" fill="#fff"/><path d="M4 31c18-4 38-4 56 0v12H4z" fill="#2684d9"/><path d="M4 42h56v11H4z" fill="#c3d3e6"/><path d="M10 53v6M54 53v6" stroke="#4b4b5c" stroke-width="5" stroke-linecap="round"/>',
  cadeira: '<path d="M22 7c2-4 18-4 20 0l3 27H19z" fill="#4b4b5c"/><path d="M26 9h12l2 25H24z" fill="#dc2f2f"/><rect x="26" y="9" width="12" height="7" rx="3" fill="#4b4b5c"/><path d="M15 35h34v5a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5z" fill="#dc2f2f"/><path d="M12 25v11h6M52 25v11h-6" stroke="#6b6b80" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 45v9M32 53l-14 4M32 53l14 4" stroke="#6b6b80" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="58" r="3" fill="#4b4b5c"/><circle cx="47" cy="58" r="3" fill="#4b4b5c"/>',
  mesa: '<path d="M4 33h56v6H4z" fill="#8a5a3c"/><path d="M9 39v20M55 39v20" stroke="#6b4329" stroke-width="5" stroke-linecap="round"/><path d="M35 39h20v13H35z" fill="#cf8350"/><path d="M42 45h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M10 27h20v6H10z" fill="#2684d9"/><path d="M13 21h18v6H13z" fill="#1f9d61"/><path d="M50 33V20l-8-8" stroke="#4b4b5c" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 6L34 14l7 6z" fill="#dc2f2f"/><path d="M45 33h10" stroke="#4b4b5c" stroke-width="4" stroke-linecap="round"/>',
  micro: '<rect x="3" y="13" width="58" height="38" rx="5" fill="#6b6b80"/><rect x="8" y="18" width="35" height="28" rx="3" fill="#ffe3a8"/><path d="M15 38h21" stroke="#8d8d9c" stroke-width="3" stroke-linecap="round"/><path d="M18 36a7.500 7.500 0 0 1 15 0z" fill="#dc2f2f"/><rect x="47" y="19" width="10" height="7" rx="1.500" fill="#5fd39c"/><path d="M49 32h.1M55 32h.1M49 38h.1M55 38h.1" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M48 45h8" stroke="#dc2f2f" stroke-width="3.500" stroke-linecap="round"/><path d="M11 51v4M53 51v4" stroke="#4b4b5c" stroke-width="5" stroke-linecap="round"/>',
  panela: '<path d="M25 6c4 4-4 6 0 10M38 6c4 4-4 6 0 10" stroke="#b9c3d2" stroke-width="3.500" stroke-linecap="round"/><path d="M11 28c0-6 10-9 21-9s21 3 21 9z" fill="#ff8a80"/><circle cx="32" cy="18" r="3.500" fill="#4b4b5c"/><path d="M11 30h42v18a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9z" fill="#dc2f2f"/><path d="M11 36H4M53 36h7" stroke="#4b4b5c" stroke-width="5" stroke-linecap="round"/><path d="M8 29h48" stroke="#4b4b5c" stroke-width="3.500" stroke-linecap="round"/><path d="M18 38v9" stroke="#ff8a80" stroke-width="4" stroke-linecap="round"/>',
  chuveiro: '<path d="M12 60V15a9 9 0 0 1 18 0v3" stroke="#8d8d9c" stroke-width="5" stroke-linecap="round"/><path d="M15 29a15 11 0 0 1 30 0z" fill="#6b6b80"/><path d="M19 36v5M30 36v5M41 36v5M22 47v5M33 47v5M44 47v5" stroke="#2f9ae0" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="42" r="5" fill="#dc2f2f"/><circle cx="53" cy="17" r="6" fill="#bfe3fa"/><circle cx="46" cy="9" r="3" fill="#bfe3fa"/>'
});
const CENA_COMPRAS = `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true"><path d="M22 146C2 92 48 34 112 44c40 6 66-32 116-14 58 20 88 72 62 116z" fill="#f8dcdc"/><path d="M20 156h280" stroke="#c9a3a3" stroke-width="3" stroke-linecap="round"/>
  <rect x="118" y="24" width="76" height="132" rx="14" fill="#4b4b5c"/><rect x="125" y="36" width="62" height="106" rx="5" fill="#fff"/><path d="M125 41a5 5 0 0 1 5-5h52a5 5 0 0 1 5 5v14h-62z" fill="#dc2f2f"/><path d="M134 46h26" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="132" y="63" width="22" height="24" rx="4" fill="#bfe0fa"/><rect x="159" y="63" width="22" height="24" rx="4" fill="#ffe3a8"/><rect x="132" y="93" width="22" height="24" rx="4" fill="#c8f0db"/><rect x="159" y="93" width="22" height="24" rx="4" fill="#f3cde0"/><rect x="138" y="124" width="36" height="11" rx="5.500" fill="#1f9d61"/>
  <path d="M46 92h56l6 64H40z" fill="#2684d9"/><path d="M60 102v-14a14 14 0 0 1 28 0v14" stroke="#1a5f9f" stroke-width="5" stroke-linecap="round"/><path d="M62 128l9 8 15-17" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M208 112l38-14 38 14v32l-38 12-38-12z" fill="#ff9f43"/><path d="M208 112l38 13 38-13-38-14z" fill="#ffc27d"/><path d="M246 125v31l38-12v-32z" fill="#e8822a"/><path d="M226 105l38 14v12l9-3v-13l-38-14z" fill="#fff" opacity=".85"/>
  <path d="M212 50l22-12 20 20-4 26-24 2z" fill="#ffc24d"/><circle cx="230" cy="52" r="4" fill="#fff"/><path d="M230 72l14-9" stroke="#8a5a00" stroke-width="4" stroke-linecap="round"/></svg>`;
const CENA_CASA = `<svg viewBox="0 0 320 180" fill="none" aria-hidden="true"><path d="M20 148C6 86 60 30 128 36c44 4 66-24 112-8 56 20 80 74 58 120z" fill="#f8dcdc"/><path d="M20 156h280" stroke="#c9a3a3" stroke-width="3" stroke-linecap="round"/>
  <rect x="52" y="42" width="62" height="56" rx="4" fill="#fff"/><rect x="57" y="47" width="52" height="46" rx="2" fill="#bfe0fa"/><circle cx="96" cy="60" r="7" fill="#ffc24d"/><path d="M83 47v46M57 70h52" stroke="#fff" stroke-width="4"/>
  <rect x="142" y="34" width="84" height="26" rx="6" fill="#fff"/><path d="M142 51h84v3a6 6 0 0 1-6 6h-72a6 6 0 0 1-6-6z" fill="#c3d3e6"/><circle cx="216" cy="43" r="3" fill="#1f9d61"/><path d="M164 66c4 4-4 7 0 12M184 66c4 4-4 7 0 12M204 66c4 4-4 7 0 12" stroke="#2f9ae0" stroke-width="4" stroke-linecap="round"/>
  <path d="M112 108a14 14 0 0 1 14-14h92a14 14 0 0 1 14 14v28H112z" fill="#c22a35"/><path d="M172 95v32" stroke="#96202c" stroke-width="3"/><path d="M96 118a11 11 0 0 1 22 0v10h108v-10a11 11 0 0 1 22 0v28H96z" fill="#dc2f2f"/><path d="M118 126h108v11H118z" fill="#f0625f"/><path d="M108 146v9M236 146v9" stroke="#4b4b5c" stroke-width="6" stroke-linecap="round"/><rect x="126" y="104" width="26" height="24" rx="5" fill="#ffc24d" transform="rotate(-10 139 116)"/>
  <path d="M274 154V84" stroke="#4b4b5c" stroke-width="5"/><path d="M262 56h24l10 30h-44z" fill="#ffc24d"/><path d="M260 154h28" stroke="#4b4b5c" stroke-width="6" stroke-linecap="round"/>
  <path d="M46 128h28l-4 27H50z" fill="#b5673a"/><path d="M60 128c-16-6-20-18-18-28 12 4 18 14 18 28zM60 128c0-16 6-26 18-30 2 14-4 26-18 30z" fill="#1f9d61"/></svg>`;

const mesDe = d => d.slice(0, 7);
const mesMais = (m, n) => { const [a, b] = m.split('-').map(Number); return mesDe(iso(new Date(a, b - 1 + n, 1))); };
const mesesEntre = (a, b) => { const [x, y] = [a, b].map(m => { const [p, q] = m.split('-').map(Number); return p * 12 + q; }); return y - x; };
const mesNome = (m, f = { month: 'long', year: 'numeric' }) => deIso(m + '-01').toLocaleDateString('pt-BR', f).replace('.', '').replace(/^./, c => c.toUpperCase());
const mesSo = m => mesNome(m, { month: 'long' }).toLowerCase();
const ultimoDia = m => new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate();
const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Aceita 1500 / 1.500 / 1500,50 / 1.500,50 / 1500.50. Devolve null quando não dá para entender.
function dinheiro(t) {
  t = String(t).replace(/[R$\s\u00a0]/gi, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t) || /^\d+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (!/^\d+\.\d{1,2}$/.test(t)) return null;
  const n = Math.round(Number(t) * 100) / 100; return n < 1e8 ? n : null;
}
const somaReais = l => Math.round(l.reduce((a, b) => a + b * 100, 0)) / 100;

const GRUPOS_FIN = {
  contas: { nome: 'Contas', um: 'conta', pago: 'Paga', cena: () => CENA_CONTAS, ex: 'Internet', volta: 'financas' },
  compras: { nome: 'Compras', um: 'compra', pago: 'Paga', cena: () => CENA_COMPRAS, ex: 'Mercado Livre', volta: 'financas' },
  casa: { nome: 'Casa', um: 'item', pago: 'Pago', cena: () => CENA_CASA, ex: 'Geladeira', volta: 'financas' },
  cartao: { nome: 'Cartão Nu Bank', um: 'gasto', pago: 'Pago', ex: 'Streaming', volta: 'financas/contas/nubank' }
};
const grupoDe = c => GRUPOS_FIN[c.grupo] ? c.grupo : 'contas';
const semanaDe = c => /^super[1-5]$/.test(c.id) ? Number(c.id.slice(5)) : 0;
const contaExiste = (c, m) => semanaDe(c) !== 5 || ultimoDia(m) > 28;
const contasDo = (m, g = 'contas') => db.contas.filter(c => grupoDe(c) === g && contaExiste(c, m));
const totalCartao = m => somaReais(contasDo(m, 'cartao').map(c => contaNo(c, m).valor));
/* c.valores = [{ mes, valor, ini, n }]: vale de "mes" em diante; com ini e n, só enquanto houver parcela. */
const baseDe = (c, m) => { const v = (c.valores || []).filter(v => v.mes <= m).at(-1); return v && v.valor && !(v.n && mesesEntre(v.ini, m) >= v.n) ? v : null; };
function contaNo(c, m) {
  const x = db.contasMes[m]?.[c.id] || {}, base = baseDe(c, m), dia = x.dia ?? c.dia ?? 0;
  // O valor do Nu Bank vem da soma do cartão, até a pessoa escrever outro.
  const cartao = c.id === 'nubank' && x.valor === undefined ? totalCartao(m) : 0;
  const valor = x.valor ?? (cartao || base?.valor || 0), vence = dia ? `${m}-${p2(Math.min(dia, ultimoDia(m)))}` : '';
  return { valor, dia, vence, pago: x.pago || '', obs: x.obs || '', anotado: x.valor !== undefined, auto: cartao > 0, parcela: base?.n ? `Parcela ${mesesEntre(base.ini, m) + 1} de ${base.n}` : '', atrasada: grupoDe(c) !== 'cartao' && !x.pago && valor > 0 && !!vence && vence < hoje() };
}
function resumoMes(m, g = 'contas') {
  const l = contasDo(m, g).map(c => contaNo(c, m)), total = somaReais(l.map(x => x.valor)), pago = somaReais(l.filter(x => x.pago).map(x => x.valor));
  return { total, pago, falta: somaReais([total, -pago]), abertas: l.filter(x => x.valor && !x.pago).length, atrasadas: l.filter(x => x.atrasada).length, pct: total ? Math.min(pago < total ? 99 : 100, Math.round(pago / total * 100)) : 0 };
}
function prepararContas() {
  mesFin ||= mesDe(hoje()); db.contasMes ||= {};
  const v = db.contasProntas || 0; if (v >= 2) return;
  const por = ([id, nome, des, fixo], grupo, depois) => {
    if (db.contas.some(c => c.id === id)) return;
    const n = { id, nome, des, ...(grupo && { grupo }), ...(fixo && { fixo }), valores: [] }, i = depois ? db.contas.findIndex(c => c.id === depois) : -1;
    i < 0 ? db.contas.push(n) : db.contas.splice(i + 1, 0, n);
  };
  if (v < 1) CONTAS_INICIAIS.forEach(x => por(x));
  por(['celular', 'Parcela Celular', 'celular', 'parcelas'], '', 'emprestimos');
  for (const [g, l] of Object.entries(OUTRAS_INICIAIS)) l.forEach(x => por(x, g));
  db.contasProntas = 2; salvar();
}
const contasValidas = d => (d.contas || []).every(c => c && typeof c.id === 'string' && typeof c.nome === 'string' && (c.valores === undefined || Array.isArray(c.valores))) &&
  (d.contasMes === undefined || d.contasMes && typeof d.contasMes === 'object' && !Array.isArray(d.contasMes));

let mesFin = '', visaoCartao = 'gastos'; // mesFin é definido em prepararContas
const atrasadasTxt = n => `${n} ${n === 1 ? 'atrasada' : 'atrasadas'}`;
const fraseGrupo = (g, m = mesDe(hoje())) => { const r = resumoMes(m, g); return r.atrasadas ? atrasadasTxt(r.atrasadas) : r.falta ? `${reais(r.falta)} a pagar` : r.total ? 'Tudo pago' : { contas: 'Contas do mês', compras: 'Anotar compras', casa: 'Itens para casa' }[g]; };
function fraseFin() {
  const r = ['contas', 'compras', 'casa'].map(g => resumoMes(mesDe(hoje()), g)), s = k => r.reduce((a, x) => a + x[k], 0);
  return s('atrasadas') ? atrasadasTxt(s('atrasadas')) : s('abertas') ? `${s('abertas')} a pagar` : s('total') ? 'Tudo pago' : 'Contas e compras';
}
const semanaTxt = (c, m) => { const n = semanaDe(c), a = n * 7 - 6, b = n === 5 ? ultimoDia(m) : n * 7; return a === b ? `Dia ${a}` : `Dias ${a} a ${b}`; };
function situacaoConta(c, m, x = contaNo(c, m)) {
  const g = grupoDe(c);
  if (g === 'cartao') return juntar(x.parcela, x.valor && x.dia && `Dia ${x.dia}`) || (x.valor ? baseDe(c, m) ? 'Todo mês' : 'Só este mês' : 'Colocar valor');
  if (x.pago) return juntar(x.parcela, `${GRUPOS_FIN[g].pago} em ${curta(x.pago)}`);
  if (semanaDe(c)) return semanaTxt(c, m);
  if (!x.valor) return x.dia ? `Vence dia ${x.dia}` : 'Colocar valor';
  return juntar(x.parcela, !x.vence ? 'A pagar' : x.atrasada ? `Venceu em ${curta(x.vence)}` : x.vence === hoje() ? 'Vence hoje' : `Vence em ${curta(x.vence)}`);
}
const seta = '<svg class="icone seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const trocaMes = () => `<nav class="troca-mes" aria-label="Mês"><button data-act="fin-mes" data-n="-1" aria-label="Mês anterior"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b aria-live="polite">${mesNome(mesFin)}</b><button data-act="fin-mes" data-n="1" aria-label="Próximo mês">${seta}</button></nav>`;
function barrasFin(l, atual, rotulo) { // l = [[mês, valor]]
  const max = Math.max(...l.map(x => x[1])), k = v => v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : num(Math.round(v));
  return `<div class="barras-fin" role="img" aria-label="${esc(rotulo)}: ${l.map(([m, v]) => `${mesSo(m)}, ${reais(v)}`).join('; ')}">${l.map(([m, v]) => `<div class="${m === atual ? 'atual' : ''}"><small>${v ? k(v) : ''}</small><i style="height:${max ? Math.max(v ? 3 : 0, v / max * 110) : 0}px"></i><span>${mesNome(m, { month: 'short' })}</span></div>`).join('')}</div>`;
}
const seisMeses = m => [-5, -4, -3, -2, -1, 0].map(n => mesMais(m, n));
const irConta = c => `financas/${grupoDe(c)}/${esc(c.id)}`;
const linhaConta = (c, m) => { const x = contaNo(c, m), k = grupoDe(c) === 'cartao'; return `<button class="linha" data-ir="${irConta(c)}">${desenhoFin(c.des)}<span class="txt"><b>${esc(c.nome)}</b><small class="${x.atrasada ? 'atraso' : x.pago ? 'paga' : ''}">${esc(situacaoConta(c, m, x))}</small></span><span class="valor">${x.valor ? (k ? '- ' : '') + reais(x.valor) : '–'}</span>${k ? '' : seta}</button>`; };

function telaGrupoFin(g) {
  const m = mesFin, G = GRUPOS_FIN[g], r = resumoMes(m, g), raio = 40, volta = 2 * Math.PI * raio;
  return `${cabecalho(G.nome, 'financas')}<div class="corpo">${trocaMes()}
    <div class="saldo"><small>Total do mês</small><strong>${reais(r.total)}</strong><span class="trilho"><i style="width:${r.pct}%"></i></span><div><span><small>Pago</small><b>${reais(r.pago)}</b></span><span><small>Falta pagar</small><b>${reais(r.falta)}</b></span></div></div>
    <div class="cena-fin">${G.cena()}</div>
    <div class="titulo"><h2>Detalhes</h2><button class="link" data-act="conta-nova" data-g="${g}">Adicionar</button></div>
    ${contasDo(m, g).length ? `<div class="lista contas">${contasDo(m, g).map(c => linhaConta(c, m)).join('')}</div>` : '<p class="vazio">Nada aqui ainda. Toque em Adicionar.</p>'}
    <section><h2>Painel do mês</h2><div class="painel-fin"><div class="quadro"><small>Já pago</small><svg viewBox="0 0 100 100" role="img" aria-label="${r.pct}% pago"><circle cx="50" cy="50" r="${raio}" class="fundo"/>${r.pct ? `<circle cx="50" cy="50" r="${raio}" class="cheio" stroke-dasharray="${volta * r.pct / 100} ${volta}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="57" text-anchor="middle">${r.pct}%</text></svg></div>
      <div class="quadro"><small>Em aberto</small><strong>${r.abertas}</strong><small>${r.atrasadas ? atrasadasTxt(r.atrasadas) : r.abertas ? 'Nada atrasado' : r.total ? 'Tudo pago' : 'Sem valores ainda'}</small></div></div>
      <div class="quadro"><small>Total dos últimos 6 meses (R$)</small>${barrasFin(seisMeses(m).map(k => [k, resumoMes(k, g).total]), m, 'Total por mês')}</div></section></div>`;
}
/* cartão Nu Bank: tela escura e roxa, como no modelo enviado */
const cartaoDesenho = m => { const n = db.contas.find(c => c.id === 'nubank'), x = n && contaNo(n, m); return `<div class="cartao-nu"><span><b>Nu Bank</b><small>${x?.vence ? `Vence ${x.vence.slice(8)}/${x.vence.slice(5, 7)}` : 'Crédito'}</small></span><svg viewBox="0 0 64 24" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="22" rx="5" fill="#ffd37a"/><path d="M1 9h10v7H1M31 9H21v7h10M11 1v22M21 1v22" stroke="#b98524" stroke-width="1.500"/><path d="M42 7c3 3 3 7 0 10M48 4c5 5 5 11 0 16M54 1c7 7 7 15 0 22" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></svg><span><span><small>Titular</small><b>${esc(db.nome || 'Meu cartão')}</b></span><i aria-hidden="true"></i></span></div>`; };
function telaCartao() {
  const m = mesFin, total = totalCartao(m), l = contasDo(m, 'cartao').map(c => ({ c, v: contaNo(c, m).valor })), com = l.filter(x => x.v).sort((a, b) => b.v - a.v);
  const abas = `<nav class="chave-nu" aria-label="Ver">${[['gastos', 'Gastos'], ['grafico', 'Gráfico']].map(([k, n]) => `<button data-act="fin-visao" data-k="${k}" aria-current="${k === visaoCartao}">${n}</button>`).join('')}</nav>`;
  return `${cabecalho('Cartão', GRUPOS_FIN.cartao.volta)}<div class="corpo tela-nu"><p class="total-nu"><small>Fatura de ${mesSo(m)}</small><strong>${reais(total)}</strong></p>${cartaoDesenho(m)}${trocaMes()}${abas}
    ${visaoCartao === 'gastos' ? `<div class="lista contas gastos-nu">${l.map(({ c }) => linhaConta(c, m)).join('') || '<p class="vazio">Nenhum gasto ainda.</p>'}</div>`
    : `<section><h2>Gastos por mês (R$)</h2>${barrasFin(seisMeses(m).map(k => [k, totalCartao(k)]), m, 'Fatura por mês')}</section>
      <section><h2>Divisão da fatura</h2>${com.length ? `<div class="divide-nu">${com.map(({ c, v }) => { const p = v / total * 100; return `<div><b>${p < 1 ? '<1' : Math.round(p)}%</b><small>${esc(c.nome)}</small></div>`; }).join('')}</div>` : '<p class="vazio">Coloque os valores em Gastos para ver a divisão.</p>'}</section>`}
    <div class="pe-nu"><span><small>Total da fatura</small><b>${reais(total)}</b></span><button data-act="conta-nova" data-g="cartao">Adicionar gasto</button></div></div>`;
}
function telaConta(g, id) {
  const c = db.contas.find(x => x.id === id && grupoDe(x) === g); if (!c) return g === 'cartao' ? telaCartao() : telaGrupoFin(g);
  const m = mesFin, s = semanaDe(c), k = g === 'cartao', volta = `financas/${g}`, topo = `${cabecalho(esc(c.nome), volta)}<div class="corpo ${k ? 'tela-nu' : ''}">${trocaMes()}`;
  if (!contaExiste(c, m)) return `${topo}<p class="vazio">Este mês tem só 28 dias, então não há semana 5.</p></div>`;
  const x = contaNo(c, m), meses = Object.keys(db.contasMes).filter(q => db.contasMes[q][id]).sort().reverse(), pg = GRUPOS_FIN[g].pago.toLowerCase(), somaC = id === 'nubank' ? totalCartao(m) : 0;
  return `${topo}<div class="quadro conta-topo">${desenhoFin(c.des)}<span><small>${s ? semanaTxt(c, m) : 'Valor do mês'}</small><strong>${reais(x.valor)}</strong><small class="${x.atrasada ? 'atraso' : x.pago ? 'paga' : ''}">${esc(situacaoConta(c, m, x))}</small></span></div>
    ${x.obs ? `<p class="dica cola">${esc(x.obs)}</p>` : ''}
    ${x.auto ? '<p class="dica cola">Este valor é a soma dos gastos do cartão.</p>' : somaC && somaC !== x.valor ? `<p class="dica cola">Os gastos do cartão somam ${reais(somaC)}. Para usar essa soma, apague o valor em Editar valor.</p>` : ''}
    <button class="botao" data-act="conta-valor" data-id="${esc(id)}">${x.valor ? 'Editar valor' : 'Colocar valor'}</button>
    ${x.valor && !k ? `<button class="botao claro" data-act="conta-pagar" data-id="${esc(id)}">${x.pago ? 'Desfazer pagamento' : `Marcar como ${pg}`}</button>` : ''}
    ${id === 'nubank' ? `<section><h2>Cartões</h2><button class="abre-cartao" data-ir="financas/cartao" aria-label="Abrir cartão Nu Bank, fatura de ${reais(somaC)}">${cartaoDesenho(m)}<span><small>Gastos de ${mesSo(m)}</small><b>${reais(somaC)}</b></span></button></section>` : ''}
    <section><h2>Últimos 6 meses (R$)</h2><div class="quadro">${barrasFin(seisMeses(m).map(q => [q, contaExiste(c, q) ? contaNo(c, q).valor : 0]), m, c.nome)}</div></section>
    ${meses.length ? `<section><h2>Histórico</h2><div class="lista contas">${meses.map(q => { const y = contaNo(c, q); return `<button class="linha" data-act="fin-ver" data-m="${q}" aria-current="${q === m}"><span class="txt"><b>${mesNome(q)}</b><small>${esc(situacaoConta(c, q, y))}</small></span><span class="valor">${reais(y.valor)}</span></button>`; }).join('')}</div></section>` : ''}
    <button class="link" data-act="conta-nome" data-id="${esc(id)}">Mudar nome ou apagar</button></div>`;
}
function telaFinancas(aba, id) {
  if (aba === 'cartao') return id ? telaConta(aba, id) : telaCartao();
  if (aba === 'lista') return telaLista();
  if (GRUPOS_FIN[aba]) return id ? telaConta(aba, id) : telaGrupoFin(aba);
  return `${cabecalho('Finanças')}<div class="corpo"><nav class="painel painel-largo" aria-label="Opções de finanças"><div>${['contas', 'compras', 'casa'].map(g => `<button data-ir="financas/${g}"><b>${GRUPOS_FIN[g].nome}</b>${GRUPOS_FIN[g].cena()}<small>${fraseGrupo(g)}</small></button>`).join('')}<button class="larga" data-ir="financas/lista"><b>Lista de Compras</b>${CENA_LISTA}<small>${fraseLista()}</small></button></div></nav></div>`;
}

const anotar = (id, m, novo) => { const x = (db.contasMes[m] ||= {})[id] ||= {}; Object.assign(x, novo); };
function formConta(c) {
  const m = mesFin, x = contaNo(c, m), s = semanaDe(c), g = grupoDe(c), k = g === 'cartao', nu = c.id === 'nubank', base = baseDe(c, m), prox = mesMais(m, 1);
  const para = base && !base.n && (c.valores || []).some(v => v.mes === prox && v.fim);
  const modo = para ? 'parar' : base ? base.valor === x.valor ? base.n ? 'parcelas' : 'sempre' : 'mes' : x.anotado ? 'mes' : c.fixo === 'parcelas' ? 'parcelas' : c.fixo ? 'sempre' : 'mes';
  const modos = [['mes', 'Só este mês'], ['sempre', 'Todos os meses'], ['parcelas', 'Em parcelas'], ...(base && !base.n ? [['parar', 'Este é o último mês']] : [])];
  abrir(`${esc(c.nome)}: ${mesSo(m)}`, `${campo(nu ? 'Valor (vazio usa a soma do cartão)' : 'Valor (R$)', 'valor', x.valor && !x.auto ? x.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '', `inputmode="decimal" ${nu ? '' : 'required'} placeholder="Ex.: 250,00"`)}
    ${s || nu ? '' : `<label>Repetição<select name="modo">${modos.map(([v, n]) => `<option value="${v}" ${v === modo ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div id="parcelas-fin" ${modo === 'parcelas' ? '' : 'hidden'}><div class="dupla">${campo('Parcela deste mês', 'atual', base?.n ? mesesEntre(base.ini, m) + 1 : 1, 'inputmode="numeric"')}${campo('Total de parcelas', 'total', base?.n || '', 'inputmode="numeric" placeholder="Ex.: 12"')}</div><p class="dica cola">No valor, coloque o de cada parcela.</p></div>`}
    ${s ? '' : campo(k ? 'Dia da cobrança (opcional)' : 'Dia do vencimento (opcional)', 'dia', x.dia || '', 'inputmode="numeric" placeholder="Ex.: 10"')}
    ${k ? '' : campo('Pago em (deixe vazio se ainda não pagou)', 'pago', s && !x.anotado ? hoje() : x.pago, `type="date" max="${hoje()}"`)}${obs(x.obs)}`,
  f => {
    const vazio = nu && !val(f, 'valor'), valor = vazio ? 0 : dinheiro(val(f, 'valor')), int = n => /^\d{1,3}$/.test(val(f, n)) ? Number(val(f, n)) : 0, pago = k ? '' : val(f, 'pago'), modo = f.elements.modo ? val(f, 'modo') : 'mes';
    const dia = s || !val(f, 'dia') ? 0 : int('dia');
    if (valor === null) return erro('Confira o valor. Exemplo: 1.250,00');
    if (!s && val(f, 'dia') && (dia < 1 || dia > 31)) return erro('O dia vai de 1 a 31.');
    if (pago > hoje()) return erro('O dia do pagamento não pode ser no futuro.');
    if (pago && !valor && !(vazio && totalCartao(m))) return erro('Coloque o valor antes de marcar o pagamento.');
    let parc;
    if (modo === 'parcelas') {
      const a = int('atual'), n = int('total');
      if (n < 2 || n > 420) return erro('Coloque o total de parcelas. Exemplo: 12');
      if (a < 1 || a > n) return erro(`A parcela deste mês vai de 1 a ${n}.`);
      parc = { ini: mesMais(m, 1 - a), n };
    }
    anotar(c.id, m, { valor, dia, pago, obs: val(f, 'obs') });
    if (vazio) { delete db.contasMes[m][c.id].valor; c.valores = []; }
    if (!s) c.dia = dia;
    const outros = (c.valores || []).filter(v => v.mes !== m && !v.fim), novo = { mes: m, valor, ...parc };
    if (modo === 'sempre' || modo === 'parcelas') c.valores = [...outros, novo];
    else if (modo === 'parar') c.valores = [...outros.filter(v => v.mes < m), novo, { mes: prox, valor: 0, fim: 1 }];
    else if (base?.mes === m) c.valores = (c.valores || []).filter(v => v.mes !== m);
    c.valores?.sort((a, b) => a.mes.localeCompare(b.mes));
  }, db.contasMes[m]?.[c.id] && (() => { if (!confirm(`Apagar o que foi anotado em ${mesNome(m)} para ${c.nome}?`)) return false; delete db.contasMes[m][c.id]; c.valores = (c.valores || []).filter(v => v.mes !== m); }));
}
function formNomeConta(c, g = c && grupoDe(c)) {
  const G = GRUPOS_FIN[g];
  abrir(c ? 'Mudar nome' : `Adicionar ${G.um}`, `${campo('Nome', 'nome', c?.nome, `required maxlength="40" placeholder="Ex.: ${G.ex}"`)}${c ? '' : '<p class="dica cola">Depois, toque no nome para colocar o valor.</p>'}`,
    f => {
      const nome = val(f, 'nome'); if (!nome) return erro('Escreva o nome.');
      if (db.contas.some(x => x !== c && grupoDe(x) === g && semAcento(x.nome) === semAcento(nome))) return erro('Já existe um com esse nome.');
      if (c) c.nome = nome; else { db.contas.push({ id: novoId(), nome, des: g === 'cartao' ? 'n-outro' : 'outra', grupo: g, valores: [] }); if (g === 'cartao') visaoCartao = 'gastos'; }
    }, c && (() => {
      if (!confirm(`Apagar "${c.nome}" e todos os valores anotados, em todos os meses?`)) return false;
      db.contas = db.contas.filter(x => x !== c); for (const k in db.contasMes) delete db.contasMes[k][c.id];
      history.replaceState(null, '', `#financas/${g}`);
    }));
}
document.addEventListener('change', e => { if (e.target.name === 'modo' && $('#parcelas-fin')) $('#parcelas-fin').hidden = e.target.value !== 'parcelas'; });
const contaDo = b => db.contas.find(c => c.id === b.dataset.id);
const ACOES_FIN = {
  'fin-mes': b => { const n = b.dataset.n; mesFin = mesMais(mesFin, Number(n)); desenhar(); $(`[data-act=fin-mes][data-n="${n}"]`)?.focus({ preventScroll: true }); },
  'fin-ver': b => { mesFin = b.dataset.m; desenhar(); scrollTo(0, 0); },
  'fin-visao': b => { visaoCartao = b.dataset.k; desenhar(); $('.chave-nu [aria-current=true]')?.focus({ preventScroll: true }); },
  'conta-valor': b => formConta(contaDo(b)),
  'conta-nova': b => formNomeConta(null, b.dataset.g),
  'conta-nome': b => formNomeConta(contaDo(b)),
  'conta-pagar': b => {
    const c = contaDo(b), x = contaNo(c, mesFin);
    anotar(c.id, mesFin, { ...(!x.auto && { valor: x.valor }), dia: x.dia, pago: x.pago ? '' : hoje() }); salvar(); desenhar(); avisar(x.pago ? 'Pagamento desfeito.' : 'Pagamento anotado.');
    $('[data-act=conta-pagar]')?.focus({ preventScroll: true });
  }
};
