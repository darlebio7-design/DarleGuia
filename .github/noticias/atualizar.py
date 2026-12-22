"""Escolhe 5 notícias recentes, de assuntos diferentes, nos canais RSS dos sites, e acrescenta uma edição ao arquivo.
Guarda só título, resumo curto, imagem e link; a matéria é lida no site de origem."""
import concurrent.futures as cf
import datetime as dt
import email.utils
import html
import json
import re
import sys
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET

ASSUNTOS = ['ciencia', 'academico', 'saude', 'concursos', 'educacao', 'jogos']
POR_EDICAO, GUARDAR = 5, 14
FONTES = [  # assunto, nome do site, canal
    ('ciencia', 'Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/pesquisa-e-inovacao/feed.xml'),
    ('ciencia', 'Folha de S.Paulo', 'https://feeds.folha.uol.com.br/ciencia/rss091.xml'),
    ('ciencia', 'G1', 'https://g1.globo.com/rss/g1/ciencia/'),
    ('ciencia', 'Superinteressante', 'https://super.abril.com.br/feed/'),
    ('academico', 'Pesquisa FAPESP', 'https://revistapesquisa.fapesp.br/feed/'),
    ('academico', 'The Conversation', 'https://theconversation.com/br/articles.atom'),
    ('academico', 'Jornal da Unesp', 'https://jornal.unesp.br/feed/'),
    ('academico', 'Jornal da Unicamp', 'https://jornal.unicamp.br/feed/'),
    ('saude', 'Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/saude/feed.xml'),
    ('saude', 'G1', 'https://g1.globo.com/rss/g1/saude/'),
    ('saude', 'Folha de S.Paulo', 'https://feeds.folha.uol.com.br/equilibrioesaude/rss091.xml'),
    ('saude', 'Agência Fiocruz', 'https://agencia.fiocruz.br/rss.xml'),
    ('saude', 'Veja Saúde', 'https://saude.abril.com.br/feed/'),
    ('concursos', 'G1', 'https://g1.globo.com/rss/g1/concursos-e-emprego/'),
    ('concursos', 'Gran Concursos', 'https://blog.grancursosonline.com.br/feed/'),
    ('concursos', 'Estratégia Concursos', 'https://www.estrategiaconcursos.com.br/blog/feed/'),
    ('concursos', 'Concursos no Brasil', 'https://concursosnobrasil.com/feed/'),
    ('educacao', 'Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/educacao/feed.xml'),
    ('educacao', 'G1', 'https://g1.globo.com/rss/g1/educacao/'),
    ('educacao', 'Folha de S.Paulo', 'https://feeds.folha.uol.com.br/educacao/rss091.xml'),
    ('educacao', 'Porvir', 'https://porvir.org/feed/'),
    ('jogos', 'IGN Brasil', 'https://br.ign.com/feed.xml'),
    ('jogos', 'G1', 'https://g1.globo.com/rss/g1/pop-arte/games/'),
    ('jogos', 'Adrenaline', 'https://www.adrenaline.com.br/games/feed/'),
    ('jogos', 'MeuPlayStation', 'https://meups.com.br/feed/'),
    ('jogos', 'Nintendo Blast', 'https://www.nintendoblast.com.br/feeds/posts/default?alt=rss'),
    ('jogos', 'Canaltech', 'https://canaltech.com.br/rss/games/'),
]
# Horas aceitas desde a publicação: o que passa da primeira só entra se faltar notícia.
IDADES = (24, 72, 168)
FORA = re.compile(r'promoc|descont|oferta|cupom|\bpor r\$|barat|black friday|mega-?sena|lotofacil|quina\b|loteria|horoscopo|sorteio|bolao|aulao|curso gratis|e-?book|apostila|assinatura|patrocinad|publi(editorial|cidade)|ao vivo|onde assistir|podcast|quiz\b|famos|celebridad|\bbbb\b|novela|\bpf\b|policia|bolsonaro|\blula\b|senador|deputad|ministro do stf|eleic|assassin|homicid|estupr|\bpres[oa]s?\b|prisao|trafico|lavagem de dinheiro|livros lidos')
ACADEMICO = re.compile(r'universi|pesquisador|cientista|mestrado|doutor(ado|and)|pos-gradua|\bcapes\b|\bcnpq\b|fapesp|bolsas? de|bolsista|academic|graduacao|instituto federal|\bifs?\b|estudo (mostra|revela|aponta|indica)|professor(es)? universit')
# Um pouco de preferência para o que alcança mais gente ou combina com a área de educação e Minas Gerais.
INTERESSE = re.compile(r'federal|federais|\bcnu\b|\bifmg\b|instituto federal|professor|docente|minas gerais|\bmg\b|universi|enem|sisu')
# Alguns canais misturam assuntos: nestes sites, a matéria precisa estar na seção certa.
SECOES = {'Agência Brasil': {'ciencia': '/pesquisa-e-inovacao/', 'saude': '/saude/', 'educacao': '/educacao/'},
          'G1': {'ciencia': '/ciencia/', 'saude': '/saude/', 'educacao': '/educacao/', 'concursos': '/concursos|/trabalho-e-carreira/', 'jogos': '/games/|/pop-arte/'}}
PRECISA = {'academico': ACADEMICO, 'concursos': re.compile(r'concurso|edital|seletiv|vagas|\bcnu\b|servidor|banca|inscric')}


def sem_acento(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))


def texto(s, limite):
    s = re.sub(r'(?s)^\s*<img[^>]*>\s*<br ?/?>[^<]{0,250}<br ?/?>', '', html.unescape(s or ''))  # legenda da foto
    s = html.unescape(html.unescape(re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>', ' ', html.unescape(s or ''))))
    s = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s)).strip()
    s = re.sub(r'\s*(O post .* apareceu primeiro|The post .* appeared first|\[…\]|\[\.\.\.\]|Leia mais).*$', '', s).strip()
    if len(s) <= limite:
        return s if limite > 175 or not s or s[-1] in '.!?…"”)' else s.rsplit(' ', 1)[0] + '…' if len(s) > 120 else s
    return s[:limite].rsplit(' ', 1)[0].rstrip(' ,;:.-–') + '…'


def quando(s):
    s = (s or '').strip()
    try:
        d = email.utils.parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
        except ValueError:
            return None
    return (d if d.tzinfo else d.replace(tzinfo=dt.timezone(dt.timedelta(hours=-3)))).astimezone(dt.timezone.utc)


def nome(e):
    return e.tag.rsplit('}', 1)[-1].lower() if isinstance(e.tag, str) else ''


def imagem(item, bruto):
    for e in item.iter():
        u = (e.get('url') or e.get('href') or '').strip()
        tipo, n = e.get('type') or '', nome(e)
        if u and (n == 'thumbnail' or (n in ('content', 'enclosure', 'link') and (tipo.startswith('image') or e.get('medium') == 'image' or re.search(r'\.(jpe?g|png|webp)(\?|$)', u, re.I)))):
            return u
        if n in ('imagem-destaque', 'image') and (e.text or '').strip().startswith('http'):
            return e.text.strip()
    for m in re.finditer(r'<img[^>]+?src=["\']([^"\']+)', html.unescape(bruto), re.I):
        if not re.search(r'pixel|counter|feedburner|gravatar|logo|\.gif|1x1', m[1], re.I):
            return m[1]
    return ''


def seguro(u):
    u = html.unescape((u or '').strip())
    u = 'https://' + u[7:] if u.startswith('http://') else u
    return u if re.match(r'https://[^\s"\'<>]+$', u) and len(u) < 900 else ''


def foto_abre(u):
    try:
        r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; LeitorRSS/1.0)', 'Accept': 'image/*'})
        with urllib.request.urlopen(r, timeout=15) as f:
            return (f.headers.get('Content-Type') or '').startswith('image/') and len(f.read(2048)) > 500
    except Exception:
        return False


def ler(fonte):
    assunto, site, canal = fonte
    try:
        r = urllib.request.Request(canal, headers={'User-Agent': 'Mozilla/5.0 (compatible; LeitorRSS/1.0)', 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'})
        with urllib.request.urlopen(r, timeout=25) as f:
            dados = f.read(6_000_000)
        raiz = ET.fromstring(dados.lstrip())
    except Exception as e:  # um site fora do ar não pode derrubar a edição
        return fonte, [], f'{type(e).__name__}: {str(e)[:90]}'
    saida = []
    for item in [e for e in raiz.iter() if nome(e) in ('item', 'entry')][:40]:
        c = {}
        for e in item:
            c.setdefault(nome(e), e)
        t = lambda k: (c[k].text or '') if k in c else ''
        links = [e for e in item if nome(e) == 'link']
        link = t('link').strip() or next((e.get('href') for e in links if e.get('rel') in (None, 'alternate')), '') or ''
        corpo = t('encoded') or t('description') or t('summary') or t('content')
        data = quando(t('pubdate') or t('published') or t('updated') or t('date'))
        titulo, link = texto(t('title'), 180), seguro(link)
        if titulo and link and data:
            saida.append({'assunto': assunto, 'fonte': site, 'titulo': titulo, 'resumo': texto(t('description') or t('summary') or corpo, 170),
                          'link': link, 'imagem': seguro(imagem(item, corpo + t('description'))), 'data': data, 'bruto': t('description')})
    return fonte, saida, 'ok'


def palavras(t):
    return {p for p in re.findall(r'\w{4,}', sem_acento(t))}


def parecida(a, b):
    x, y = palavras(a), palavras(b)
    return bool(x and y) and len(x & y) / min(len(x), len(y)) >= .6


def serve(n):
    chave, secao = sem_acento(n['titulo']), SECOES.get(n['fonte'], {}).get(n['assunto'])
    return not FORA.search(chave) and not (secao and not re.search(secao, n['link'])) and not (n['assunto'] in PRECISA and not PRECISA[n['assunto']].search(chave))


def escolher(todas, edicoes, agora):
    usadas = [n for e in edicoes for n in e['noticias']]
    links, titulos = {n['link'] for n in usadas}, [n['titulo'] for n in usadas]
    ultimas = [n['fonte'] for n in usadas[:POR_EDICAO]]
    livres = []
    for n in todas:
        chave = sem_acento(n['titulo'])
        horas = (agora - n['data']).total_seconds() / 3600
        if n['link'] in links or horas < -2 or horas > IDADES[-1] or any(parecida(n['titulo'], t) for t in titulos):
            continue
        if not serve(n):
            continue
        if n['assunto'] in ('ciencia', 'educacao') and ACADEMICO.search(chave):
            livres.append({**n, 'assunto': 'academico', 'horas': max(0, horas)})
        livres.append({**n, 'horas': max(0, horas)})
    # A cada edição, um dos seis assuntos descansa, em rodízio.
    folga = (ASSUNTOS.index(edicoes[0]['folga']) + 1) % 6 if edicoes and edicoes[0].get('folga') in ASSUNTOS else 0
    ordem = [a for i, a in enumerate(ASSUNTOS) if i != folga]
    dentro = []
    for n in livres:  # assunto que saiu em mais de um site costuma ser o mais importante
        n['peso'] = min(3, len({o['fonte'] for o in livres if o['fonte'] != n['fonte'] and parecida(o['titulo'], n['titulo'])})) \
            + (n['assunto'] in ('concursos', 'educacao') and bool(INTERESSE.search(sem_acento(n['titulo']))))

    def nota(n):
        faixa = next(i for i, h in enumerate(IDADES) if n['horas'] <= h)
        return (faixa, sum(d['fonte'] == n['fonte'] for d in dentro), -n['peso'], not n['imagem'], ultimas.count(n['fonte']), n['horas'])

    for assunto in ordem + [ASSUNTOS[folga]] + ordem:
        if len(dentro) == POR_EDICAO:
            break
        c = [n for n in livres if n['assunto'] == assunto and not any(n['link'] == d['link'] or parecida(n['titulo'], d['titulo']) for d in dentro)]
        if c:
            dentro.append(min(c, key=nota))
    return dentro, ASSUNTOS[folga]


def main(arquivo):
    agora = dt.datetime.now(dt.timezone.utc)
    try:
        with open(arquivo, encoding='utf-8') as f:
            edicoes = json.load(f)['edicoes']
    except (OSError, ValueError, KeyError):
        edicoes = []
    # Refeita pouco depois da anterior (o robô mudou), a edição substitui em vez de somar.
    while edicoes and (agora - quando(edicoes[0]['quando'])).total_seconds() < 2 * 3600:
        edicoes.pop(0)
    with cf.ThreadPoolExecutor(12) as ex:
        lidas = list(ex.map(ler, FONTES))
    todas = []
    for (assunto, site, _), itens, estado in lidas:
        novas = sum((agora - n['data']).total_seconds() < 72 * 3600 for n in itens)
        print(f'{assunto:10} {site:22} itens {len(itens):3} em 72h {novas:3} com imagem {sum(bool(n["imagem"]) for n in itens):3} {estado}')
        todas += itens
    noticias, folga = escolher(todas, edicoes, agora)
    if len(noticias) < POR_EDICAO:
        print(f'::warning::só {len(noticias)} notícias encontradas')
    if not noticias:
        sys.exit('Nenhuma notícia: mantida a edição anterior.')
    for f, itens, _ in lidas:
        if f[1] == 'G1' and itens:
            print('BRUTO', repr(itens[0]['bruto'][:500]))
    for n in noticias:  # foto que não abre dá lugar ao desenho do assunto, no app
        if n['imagem'] and not foto_abre(n['imagem']):
            print('foto não abre:', n['imagem'])
            n['imagem'] = ''
    iso = lambda d: d.strftime('%Y-%m-%dT%H:%M:%SZ')
    nova = {'quando': iso(agora), 'folga': folga, 'noticias': [{**{k: n[k] for k in ('assunto', 'fonte', 'titulo', 'resumo', 'link', 'imagem')}, 'data': iso(n['data'])} for n in noticias]}
    for n in nova['noticias']:
        print(f"-> [{n['assunto']}] {n['titulo']} ({n['fonte']}, {n['data']}) {'com' if n['imagem'] else 'SEM'} imagem | {n['resumo']}")
    with open(arquivo, 'w', encoding='utf-8') as f:
        json.dump({'edicoes': [nova, *edicoes][:GUARDAR]}, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1])
