// Sem acentos e em minúsculas, para comparar textos.
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Nutrientes, na ordem usada em alimentos.js: [nome, unidade, referência diária para rótulos (Anvisa, IN 75/2020), é limite?].
// Os três primeiros são os macronutrientes, com meta própria no app.
const NUTRIENTES = [
  ['Proteína', 'g'], ['Carboidratos', 'g'], ['Gordura', 'g'],
  ['Fibras', 'g', 25], ['Sódio', 'mg', 2000, 1], ['Gordura saturada', 'g', 20, 1], ['Colesterol', 'mg', 300, 1],
  ['Cálcio', 'mg', 1000], ['Ferro', 'mg', 14], ['Magnésio', 'mg', 420], ['Fósforo', 'mg', 700], ['Potássio', 'mg', 3500], ['Zinco', 'mg', 11],
  ['Vit. A', 'µg', 800], ['Vit. C', 'mg', 100], ['Vit. B1', 'mg', 1.2], ['Vit. B2', 'mg', 1.2], ['Vit. B3', 'mg', 15], ['Vit. B6', 'mg', 1.3]
];
// Pesos médios em gramas de cada medida caseira, quando o alimento não tem o seu. São aproximações.
const PESO_MEDIDA = { p: 100, cs: 15, cc: 5, cb: 10, cv: 45, es: 80, co: 100, fa: 30, cp: 200, xi: 200, pr: 250, fi: 100, pd: 80, pg: 50, la: 350, gf: 600, tc: 150, sc: 30, pt: 170, tg: 300, pn: 30, pc: 100 };
const NOMES_MEDIDA = { cs: 'colher de sopa', cc: 'colher de chá', cb: 'colher de sobremesa', cv: 'colher de servir', es: 'escumadeira', co: 'concha', fa: 'fatia', cp: 'copo', xi: 'xícara', pr: 'prato', fi: 'filé', pd: 'pedaço', pg: 'pegador', la: 'lata', gf: 'garrafa', tc: 'taça', sc: 'medida', pt: 'pote', tg: 'tigela', pn: 'punhado', pc: 'pacote' };
// Uma comida por linha: código em alimentos.js | gramas por medida (p: unidade ou porção comum) | como a pessoa pode escrever.
const COMIDAS = `
t3|p120 cs25 co90 es90 pr200|arroz, arroz branco
t1|p120 cs25 co90 es90 pr200|arroz integral
t561|p100 cs20 co100|feijao, feijao carioca, feijao marrom
t567|p100 cs20 co100|feijao preto
t563|p100 cs20 co100|feijao fradinho
t577|p100 cs20 co100|lentilha
t540|p250 co150 cs25|feijoada
t539|p120 cs25|feijao tropeiro
t527|p150 cs25|baiao de dois
t526|p200 cs25|arroz carreteiro
u20121|p200 cs25 pg110 pr250 es110|macarrao, massa, espaguete, talharim, penne, macarrao alho e oleo
u20125|p200 cs25 pg110 pr250 es110|macarrao integral, massa integral
t542|p250 cs25 pg110 pr300 es110|macarrao a bolonhesa, macarrao bolonhesa, macarrao com molho, macarrao com carne moida, espaguete a bolonhesa
t39|p80 pc80|miojo, macarrao instantaneo
t136|p200|nhoque
u22916|p250 pd250 fa250|lasanha
t556|p300|yakisoba
t533|p120 fa100 pd100|cuscuz
r8|p70|tapioca, goma de tapioca, massa de tapioca, beiju
t551|p80|tapioca com manteiga
t131|p40 cs15|farofa
t122|p30 cs15|farinha, farinha de mandioca
t62|p120 fa60 pd80|polenta, angu
u20137|p100 cs25|quinoa
t53|p50|pao, pao frances, paozinho, pao de sal, cacetinho, pao carioquinha
r12|p58|pao na chapa
t52|p50 fa25|pao integral, pao de forma integral
t54|p50 fa25|pao de forma, pao doce, bisnaguinha, pao de leite, pao sovado
t48|p50 fa25|pao de aveia
u18350|p50|pao de hamburguer, pao de cachorro quente
u18970|p45|wrap, tortilha, rap 10, pao folha, pao sirio, pao arabe
t140|p40|pao de queijo
t63|p10 fa10|torrada
t13|p6 pc100|biscoito, bolacha, biscoito salgado, biscoito de sal, cream cracker, bolacha de agua e sal, biscoito de agua e sal, bolacha salgada
t8|p5 pc100|biscoito maisena, bolacha maisena, bolacha maria, biscoito doce, bolacha doce
t9|p13 pc130|biscoito recheado, bolacha recheada
u19052|p8|biscoito de arroz
t99|p20 pc100|biscoito de polvilho
t16|p60 fa60 pd60|bolo, bolo de chocolate, bolo de cenoura com chocolate
t18|p60 fa60 pd60|bolo de milho, bolo de fuba, bolo de cenoura, bolo simples, bolo de laranja
t17|p60 fa60 pd60|bolo de coco
u18239|p60|croissant
u18367|p75|waffle
u18288|p60|panqueca, panqueca americana
t7|p30 cs15 xi90|aveia, farelo de aveia, flocos de aveia
r9|p230 pr300|mingau, mingau de aveia
u08037|p40 cs15 xi120|granola
t26|p30 xi30 tg40|sucrilhos, cereal, cereal matinal
u19015|p25|barra de cereal, barrinha de cereal, barrinha
u25067|p45|barra de proteina, barrinha de proteina
u14066|p30 cs15 sc30|whey, whey protein, proteina em po
t488|p50|ovo, ovo cozido, ovo inteiro
t490|p50|ovo frito
u01132|p50 cs25|ovo mexido
t484|p120|omelete, omelete com queijo, omelete de queijo
t486|p33|clara, clara de ovo
t487|p17|gema, gema de ovo
t485|p10|ovo de codorna
t410|p100 cs20 fi100|frango, frango grelhado, peito de frango, peito de frango grelhado, file de frango, file de frango grelhado, frango assado sem pele, bife de frango
t408|p100 cs20|frango desfiado, frango cozido, peito de frango cozido, frango ensopado
t401|p120 fi120|frango a milanesa, file de frango a milanesa, frango empanado, frango frito
u21401|p17|nugget, nuggets, empanado de frango
t411|p65|sobrecoxa, sobrecoxa de frango, sobrecoxa assada, frango assado
t396|p50|coxa, coxa de frango, coxa assada
t538|p150 cs25 co130|estrogonofe, strogonoff, estrogonofe de frango, strogonoff de frango
t537|p150 cs25 co130|estrogonofe de carne, strogonoff de carne
t425|p100 fa15|peru, peito de peru, blanquet de peru
t377|p100 fi100 cs25|carne, bife, bife grelhado, carne bovina, carne vermelha, patinho, bife de patinho, carne assada
t326|p100 cs25|carne moida
t370|p100 fi100 fa40|alcatra, bife de alcatra
t346|p100 fi100|contra file, contrafile, bife de contra file
t358|p100 fi100|file mignon
t381|p100 fa50|picanha, churrasco
t368|p100 fa50|maminha
t361|p100 fa50|fraldinha
t347|p100|costela, costela bovina
t353|p100 fa50|cupim
t371|p100|musculo, carne cozida, carne de panela
t384|p60 cs25|carne seca, carne de sol, charque
r11|p250 cs40|escondidinho, escondidinho de carne seca
t340|p120 fi120|bife a milanesa, carne a milanesa, bife empanado
t331|p50|almondega
t529|p200|bife a cavalo
t356|p100 fi100|figado, bife de figado
t417|p80|hamburguer grelhado, carne de hamburguer
u21109|p150|hamburguer, sanduiche de hamburguer
u21091|p160|x burguer, cheeseburguer, xburguer, cheeseburger, x burger, hamburguer com queijo
r14|p215|x salada, xsalada
r6|p150|cachorro quente, hot dog
r2|p110|misto quente, misto, sanduiche de presunto e queijo, sanduiche
t429|p100|bisteca, bisteca de porco, carne de porco
t432|p100 fa50|lombo, lombo de porco
t435|p100 fa50|pernil
t430|p100|costelinha, costela de porco, costelinha de porco
t423|p60|linguica, linguica assada, linguica toscana, linguica de porco
t420|p60|linguica de frango
u07939|p50|salsicha
u10862|p8 fa8|bacon
t439|p15 fa15|presunto
t424|p15 fa15|mortadela
t443|p5 fa5|salame
u15262|p100 fi100|tilapia, peixe, peixe grelhado, file de peixe, file de tilapia, peixe assado
t306|p100 fi100|peixe frito, peixe empanado
t317|p100 fi100|salmao, salmao grelhado, salmao assado
t316|p15 fa15|sashimi, salmao cru
r7|p25|sushi, niguiri, sushi de salmao
r7|p120|temaki
r15|p25|hot roll, hot holl
t277|p60 la120 cs15|atum, atum em lata
t319|p60 la85|sardinha em lata, sardinha
t320|p50|sardinha frita
t280|p100|bacalhau
t284|p80|camarao, camarao ao alho e oleo
t584|p80 fa40|tofu
t88|p100 fa30 pd80 cs30|batata doce, batata doce cozida
t91|p100 cs30|batata, batata cozida, batata inglesa
t93|p100|batata frita, fritas
t90|p45 pc45|batata chips, batata palha, chips
u21139|p120 cs35|pure, pure de batata
t86|p80 cs35|mandioquinha, batata baroa, batata salsa
t129|p100 pd80 cs30|mandioca, aipim, macaxeira, mandioca cozida, macaxeira cozida
t132|p100|mandioca frita, aipim frito, macaxeira frita
t102|p100 pd80 cs30|cara, cara cozido, inhame
t45|p50 cs20 la200|milho, milho verde
t560|p40 cs15|ervilha
u16057|p100 cs25 co100|grao de bico
r10|p80 pr100 pt80|salada, salada verde, salada de alface e tomate
t546|p100 cs25|legumes, salada de legumes, legumes cozidos, legumes no vapor
t545|p100 cs30|maionese de batata, salada de maionese
t78|p30 fa10|alface
t157|p80 fa15|tomate
t110|p50 cs12|cenoura, cenoura crua, cenoura ralada
t109|p50 cs25|cenoura cozida
t100|p60 pn60 cs15|brocolis
t118|p60 cs25|couve flor
t116|p40 cs20|couve, couve refogada, couve manteiga
t97|p50 cs20 fa15|beterraba
t142|p50 fa8|pepino
t149|p40 cs15|repolho
t152|p20|rucula
t75|p20|agriao
t107|p20 cs10|cebola
t64|p80 cs35|abobora, jerimum
t70|p60 cs30|abobrinha
t112|p60 cs20|chuchu
t95|p60 cs25|berinjela
t162|p50 cs20|vagem
t147|p50 cs20|quiabo
t120|p50 cs25|espinafre
u11261|p50 cs20|cogumelo, champignon
u06468|p300 pr300 co130 tg300|sopa, sopa de legumes, caldo de legumes
t182|p70|banana, banana prata
t179|p90|banana nanica
t175|p100|banana da terra
t222|p130|maca
t243|p130|pera
t214|p140|laranja
t251|p130|tangerina, mexerica, bergamota
t226|p150 fa150 pd100|mamao, mamao papaia
t231|p150 fa50|manga
t235|p200 fa200 pd150|melancia
t236|p100 fa100|melao
t164|p80 fa80|abacaxi
t239|p12 xi150|morango
t256|p80 xi150 pn60|uva
t163|p120 cs30 fa40|abacate
t207|p75|kiwi
t200|p150|goiaba
t189|p110|caqui
t244|p100|pessego
t172|p45|ameixa
u09291|p8|ameixa seca
u09298|p20 cs15|uva passa, passas
u09087|p8|tamara
u09050|p60 xi150|mirtilo, blueberry
t590|p30 pd30 cs10|coco
t168|p100|polpa de acai, acai puro
t167|p300 tg300 cp300|acai, acai na tigela
t471|p50 xi50 cp200|cafe, cafezinho, cafe preto, cafe puro
r3|p200 xi200 cp200|cafe com leite, pingado, media
u01077|p200 xi200 cp200 cs15|leite, leite integral
u01079|p200 xi200 cp200|leite semidesnatado, leite semi desnatado
u01085|p200 xi200 cp200|leite desnatado, leite zero
t459|p26 cs13|leite em po, leite ninho
t455|p200 cp200 xi200|achocolatado, toddynho, leite com chocolate, leite com achocolatado, nescau pronto
t491|p20 cs10|nescau, toddy, achocolatado em po, chocolate em po
t582|p200 cp200|leite de soja
r4|p300 cp250|vitamina, vitamina de banana
u01110|p300 cp300|milk shake, milkshake
t448|p170 cp200|iogurte, iogurte natural
t449|p170 cp200|iogurte desnatado, iogurte natural desnatado
t451|p170 cp200|iogurte de morango, iogurte com sabor, danone
u01256|p170|iogurte grego, iogurte proteico
u01116|p170|coalhada
t460|p80|yakult, leite fermentado
t463|p30 fa20|queijo, mussarela, mozarela, queijo mussarela, queijo mucarela, mucarela
t467|p30 fa20|queijo prato
t461|p30 fa30 pd30|queijo branco, queijo minas, queijo fresco, queijo coalho
t469|p30 fa30 cs20|ricota, queijo cottage, cottage
t464|p10 cs10|parmesao, queijo ralado
r1|p25 cs25 cc10|requeijao, requeijao light
u01017|p25 cs20|cream cheese
t261|p8 cs15 cc5|manteiga
t263|p8 cs15 cc5|margarina
t447|p20 cs15|creme de leite
t524|p15 cs15 cc5|maionese
u11935|p15 cs15|ketchup, catchup
u02046|p5 cs15|mostarda
t159|p40 cs20|molho de tomate, molho
t260|p8 cs8 cc3 cb5|azeite, azeite de oliva
t272|p8 cs8 cc3 cb5|oleo
u16098|p15 cs15|pasta de amendoim
u19297|p15 cs20|geleia
t507|p15 cs20 cc8|mel
t494|p5 cs12 cc5 cb8|acucar
u19918|p1 cs1 cc1|adocante, stevia, sucralose
t493|p5 cs12|acucar mascavo
t501|p20 cs20|doce de leite
t453|p20 cs20|leite condensado
t593|p10 cs10|gergelim
t594|p10 cs10|linhaca
u12006|p12 cs12|chia
t588|p2.5 pn30|castanha de caju, castanha, caju torrado
t589|p4 pn30|castanha do para, castanha do brasil
t587|p1.2 pn30|amendoa
t558|p30 pn30 cs15|amendoim
t597|p5 pn30|noz, nozes
u12151|p20 pn30|pistache
t495|p25 pd10|chocolate, chocolate ao leite, bombom
t498|p25 pd10|chocolate amargo, chocolate meio amargo, chocolate 70
u19125|p20 cs20|nutella, creme de avela
r5|p15 cs20|brigadeiro
r13|p120 fa120|pudim, pudim de leite
u19095|p60|sorvete, sorvete de creme, sorvete de baunilha
u19270|p60|sorvete de chocolate
t579|p20|pacoca
t580|p20|pe de moleque
t499|p40|cocada
t510|p25|rapadura
u19173|p100|gelatina, gelatina pronta
t386|p100|coxinha, coxinha de frango
t56|p80|pastel, pastel de carne
t58|p80|pastel de queijo
t389|p70|empada, empadinha
t442|p80|quibe, quibe frito, kibe
t440|p100|quibe assado, kibe assado
u21299|p110 fa110 pd110|pizza, pizza de mussarela, pizza de queijo, pizza de frango
u21302|p110 fa110 pd110|pizza de calabresa, pizza de pepperoni
t61|p20 xi15 cp15|pipoca
t525|p100|acaraje
t554|p100|vatapa
t530|p25|bolinho de arroz
t215|p250 cp250|suco, suco de laranja
u09135|p250 cp250|suco de uva
t252|p250 cp250|suco de tangerina
t478|p250 cp250|agua de coco
t473|p300 cp300|caldo de cana, garapa
t480|p350 cp200|refrigerante, coca, coca cola, pepsi, refri
t481|p350 cp200|guarana
t482|p350 cp200|fanta, fanta laranja, refrigerante de laranja
u14416|p350 cp200|coca zero, coca cola zero, refrigerante zero, refrigerante diet, guarana zero, pepsi zero, coca diet, refri zero
t470|p500|isotonico, gatorade
t476|p200 xi200 cp200|cha, cha mate
t475|p200 xi200 cp200|cha de erva doce, cha de camomila
t474|p350 cp250|cerveja, chopp, chope
u14096|p150 cp150|vinho, vinho tinto
u14550|p50|vodca, vodka, uisque, whisky, gim, gin
t472|p50|cachaca, pinga
a1|p250 cp250 gf500|agua, agua com gas
`.trim().split('\n').map(l => { const [ref, ms, nomes] = l.split('|'); return { ref, g: Object.fromEntries(ms.split(' ').map(m => [m.match(/^[a-z]+/)[0], parseFloat(m.replace(/^[a-z]+/, ''))])), nomes: nomes.split(',').map(n => n.trim()) }; });
