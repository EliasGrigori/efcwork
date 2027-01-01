/* Vértice Docs · Planilha (v0.6.238): o catálogo das funções do Excel que faltavam (nome em pt-BR, o que faz, argumentos e exemplo).
   Cada linha: INGLÊS|PORTUGUÊS|o que faz|argumentos separados por ; ([opcional], repete...)|exemplo[|v=versão]. */
const L = {
  num: `
SIN|SEN|O seno de um ângulo (em radianos).|núm:ângulo em radianos|=SEN(RADIANOS(30))
COS|COS|O cosseno de um ângulo (em radianos).|núm:ângulo em radianos|=COS(RADIANOS(60))
TAN|TAN|A tangente de um ângulo (em radianos).|núm:ângulo em radianos|=TAN(RADIANOS(45))
ASIN|ASEN|O ângulo (em radianos) que tem este seno.|núm:de -1 a 1|=GRAUS(ASEN(0,5))
ACOS|ACOS|O ângulo (em radianos) que tem este cosseno.|núm:de -1 a 1|=GRAUS(ACOS(0,5))
ATAN|ATAN|O ângulo (em radianos) que tem esta tangente.|núm:a tangente|=GRAUS(ATAN(1))
ATAN2|ATAN2|O ângulo (em radianos) até o ponto x, y.|núm_x:a posição x;núm_y:a posição y|=ATAN2(1;1)
SINH|SENH|O seno hiperbólico.|núm:o número|=SENH(1)
COSH|COSH|O cosseno hiperbólico.|núm:o número|=COSH(1)
TANH|TANH|A tangente hiperbólica.|núm:o número|=TANH(1)
ASINH|ASENH|O inverso do seno hiperbólico.|núm:o número|=ASENH(1)
ACOSH|ACOSH|O inverso do cosseno hiperbólico.|núm:1 ou mais|=ACOSH(2)
ATANH|ATANH|O inverso da tangente hiperbólica.|núm:entre -1 e 1|=ATANH(0,5)
COT|COT|A cotangente de um ângulo.|núm:ângulo em radianos|=COT(1)|13
COTH|COTH|A cotangente hiperbólica.|núm:o número|=COTH(1)|13
SEC|SEC|A secante de um ângulo.|núm:ângulo em radianos|=SEC(1)|13
SECH|SECH|A secante hiperbólica.|núm:o número|=SECH(1)|13
CSC|COSEC|A cossecante de um ângulo.|núm:ângulo em radianos|=COSEC(1)|13
CSCH|COSECH|A cossecante hiperbólica.|núm:o número|=COSECH(1)|13
ACOT|ACOT|O ângulo (em radianos) que tem esta cotangente.|núm:a cotangente|=ACOT(1)|13
ACOTH|ACOTH|O inverso da cotangente hiperbólica.|núm:maior que 1 ou menor que -1|=ACOTH(2)|13
DEGREES|GRAUS|Passa de radianos para graus.|ângulo:em radianos|=GRAUS(PI())
RADIANS|RADIANOS|Passa de graus para radianos.|ângulo:em graus|=RADIANOS(180)
EXP|EXP|O número e (2,718...) elevado à potência.|núm:o expoente|=EXP(1)
LN|LN|O logaritmo natural (na base e).|núm:maior que zero|=LN(10)
LOG|LOG|O logaritmo na base pedida (sem ela, base 10).|núm:maior que zero;[base]:a base, 10 se faltar|=LOG(8;2)
LOG10|LOG10|O logaritmo na base 10.|núm:maior que zero|=LOG10(1000)
FACT|FATORIAL|O fatorial: 5! = 5 x 4 x 3 x 2 x 1.|núm:de 0 a 170|=FATORIAL(5)
FACTDOUBLE|FATDUPLO|O fatorial duplo: pula de 2 em 2.|núm:o número|=FATDUPLO(7)
COMBIN|COMBIN|Quantos grupos dá para formar, sem importar a ordem.|núm:quantos itens há;núm_escolhido:quantos em cada grupo|=COMBIN(10;3)
COMBINA|COMBINA|Quantos grupos dá para formar podendo repetir itens.|núm:quantos itens há;núm_escolhido:quantos em cada grupo|=COMBINA(4;3)|13
MULTINOMIAL|MULTINOMIAL|O fatorial da soma dividido pelos fatoriais.|núm1:número ou faixa;[núm2]...:mais números|=MULTINOMIAL(2;3;4)
GCD|MDC|O máximo divisor comum.|núm1:número ou faixa;[núm2]...:mais números|=MDC(24;36)
LCM|MMC|O mínimo múltiplo comum.|núm1:número ou faixa;[núm2]...:mais números|=MMC(4;6)
EVEN|PAR|Arredonda para o próximo número par, longe do zero.|núm:o número|=PAR(3)
ODD|ÍMPAR|Arredonda para o próximo número ímpar, longe do zero.|núm:o número|=ÍMPAR(4)
MROUND|MARRED|Arredonda para o múltiplo mais perto.|núm:o número;múltiplo:o múltiplo, ex. 0,5|=MARRED(7,3;0,5)
CEILING.MATH|TETO.MAT|Arredonda para cima até o múltiplo; escolhe o que fazer com os negativos.|núm:o número;[significância]:o múltiplo (1 se faltar);[modo]:diferente de 0 leva o negativo para longe do zero|=TETO.MAT(24,3;5)|13
FLOOR.MATH|ARREDMULTB.MAT|Arredonda para baixo até o múltiplo; escolhe o que fazer com os negativos.|núm:o número;[significância]:o múltiplo (1 se faltar);[modo]:diferente de 0 leva o negativo para perto do zero|=ARREDMULTB.MAT(24,3;5)|13
CEILING.PRECISE|TETO.PRECISO|Arredonda sempre para cima até o múltiplo.|núm:o número;[significância]:o múltiplo (1 se faltar)|=TETO.PRECISO(4,3)|10
FLOOR.PRECISE|ARREDMULTB.PRECISO|Arredonda sempre para baixo até o múltiplo.|núm:o número;[significância]:o múltiplo (1 se faltar)|=ARREDMULTB.PRECISO(4,3)|10
ISO.CEILING|ISO.TETO|Arredonda sempre para cima até o múltiplo (norma ISO).|núm:o número;[significância]:o múltiplo (1 se faltar)|=ISO.TETO(4,3)|10
BASE|BASE|Escreve o número em outra base, como texto.|núm:o número;radical:a base, de 2 a 36;[núm_mín]:quantas casas no mínimo|=BASE(15;2;8)|13
DECIMAL|DECIMAL|Lê um texto em outra base e devolve o número.|texto:ex. "FF";radical:a base, de 2 a 36|=DECIMAL("FF";16)|13
ROMAN|ROMANO|Escreve o número em algarismos romanos.|núm:de 0 a 3999;[forma]:0 é a forma clássica, 4 a mais curta|=ROMANO(2026)
ARABIC|ARÁBICO|Lê um número romano.|texto:ex. "MMXXVI"|=ARÁBICO("MMXXVI")|13
SQRTPI|RAIZPI|A raiz quadrada do número vezes pi.|núm:o número|=RAIZPI(2)
SUMSQ|SOMAQUAD|A soma dos quadrados.|núm1:número ou faixa;[núm2]...:mais números|=SOMAQUAD(3;4)
SUMX2MY2|SOMAX2DY2|A soma das diferenças dos quadrados de duas faixas.|matriz_x:primeira faixa;matriz_y:segunda faixa|=SOMAX2DY2(A2:A8;B2:B8)
SUMX2PY2|SOMAX2SY2|A soma das somas dos quadrados de duas faixas.|matriz_x:primeira faixa;matriz_y:segunda faixa|=SOMAX2SY2(A2:A8;B2:B8)
SUMXMY2|SOMAXMY2|A soma dos quadrados das diferenças de duas faixas.|matriz_x:primeira faixa;matriz_y:segunda faixa|=SOMAXMY2(A2:A8;B2:B8)
SERIESSUM|SOMASEQÜÊNCIA|A soma de uma série de potências.|x:o valor;n:a primeira potência;m:de quanto em quanto a potência sobe;coeficientes:a faixa dos multiplicadores|=SOMASEQÜÊNCIA(2;1;1;A2:A5)
MDETERM|MATRIZ.DETERM|O determinante de uma matriz quadrada.|matriz:a faixa, com o mesmo número de linhas e colunas|=MATRIZ.DETERM(A1:C3)`,
  mat: `
MINVERSE|MATRIZ.INVERSO|A matriz inversa (derrama).|matriz:a faixa quadrada|=MATRIZ.INVERSO(A1:B2)
MMULT|MATRIZ.MULT|Multiplica duas matrizes (derrama).|matriz1:a primeira;matriz2:a segunda, com tantas linhas quantas colunas a primeira tem|=MATRIZ.MULT(A1:B2;D1:E2)
MUNIT|MUNIT|A matriz identidade (1 na diagonal, 0 no resto).|dimensão:quantas linhas|=MUNIT(3)|13
RANDARRAY|MATRIZALEATÓRIA|Vários números aleatórios de uma vez (derrama).|[linhas]:quantas linhas;[colunas]:quantas colunas;[mín]:o menor;[máx]:o maior;[inteiro]:VERDADEIRO para números inteiros|=MATRIZALEATÓRIA(5;1;1;100;VERDADEIRO)|21|vol
GROUPBY|AGRUPARPOR|Um resumo por fórmula: junta as linhas iguais e faz a conta de cada grupo, com total (derrama).|campos_linha:a coluna (ou colunas) que forma os grupos;valores:a coluna com os números;função:SOMA, MÉDIA, CONT.VALORES, PORCENTAGEMDE ou uma LAMBDA;[cabeçalhos]:0 não tem, 1 tem e não mostra, 2 não tem e cria, 3 tem e mostra;[profundidade_total]:0 sem total, 1 total, 2 com subtotais (negativo põe em cima);[ordem]:o número da coluna (negativo é do maior para o menor);[filtro]:a condição, ex. C2:C20>0;[relação_campos]:0 em níveis, 1 como tabela|=AGRUPARPOR(A2:A20;C2:C20;SOMA)|24
PIVOTBY|PIVOTAR|Uma tabela dinâmica por fórmula, com grupos nas linhas e nas colunas (derrama).|campos_linha:o que vai nas linhas;campos_coluna:o que vai nas colunas;valores:os números;função:SOMA, MÉDIA, CONT.VALORES, PORCENTAGEMDE ou uma LAMBDA;[cabeçalhos]:0 não tem, 1 tem e não mostra, 2 não tem e cria, 3 tem e mostra;[total_linhas]:0 sem, 1 total, 2 com subtotais;[ordem_linhas]:o número da coluna (negativo inverte);[total_colunas]:0 sem, 1 total, 2 com subtotais;[ordem_colunas]:o número da coluna (negativo inverte);[filtro]:a condição, ex. C2:C20>0;[relativo_a]:para a porcentagem: 0 coluna, 1 linha, 2 total geral|=PIVOTAR(A2:A20;B2:B20;C2:C20;SOMA)|24
PERCENTOF|PORCENTAGEMDE|Quanto uma parte é do total. Muito usada dentro de AGRUPARPOR e PIVOTAR.|parte:os números da parte;total:todos os números|=PORCENTAGEMDE(B2:B5;B2:B20)|24
IMAGE|IMAGEM|Mostra na célula uma imagem da internet. Sem internet, aparece a descrição.|origem:o endereço, começando com https://;[texto_alternativo]:a descrição;[dimensionamento]:0 cabe na célula, 1 enche, 2 tamanho original, 3 tamanho escolhido;[altura]:em pixels;[largura]:em pixels|=IMAGEM("https://exemplo.com.br/logo.png";"Logo")|24
VSTACK|EMPILHARV|Junta faixas uma embaixo da outra (derrama).|matriz1:a primeira faixa;[matriz2]...:mais faixas|=EMPILHARV(A2:C5;A8:C12)|24
HSTACK|EMPILHARH|Junta faixas uma ao lado da outra (derrama).|matriz1:a primeira faixa;[matriz2]...:mais faixas|=EMPILHARH(A2:A9;D2:D9)|24
TAKE|PEGAR|As primeiras (ou últimas, com negativo) linhas e colunas.|matriz:a faixa;linhas:quantas linhas (negativo conta do fim);[colunas]:quantas colunas|=PEGAR(CLASSIFICAR(A2:B30;2;-1);5)|24
DROP|DESCARTAR|Tira as primeiras (ou últimas, com negativo) linhas e colunas.|matriz:a faixa;linhas:quantas linhas tirar;[colunas]:quantas colunas tirar|=DESCARTAR(A1:C30;1)|24
CHOOSECOLS|ESCOLHERCOLS|Só as colunas pedidas, na ordem pedida.|matriz:a faixa;núm_col1:qual coluna;[núm_col2]...:mais colunas|=ESCOLHERCOLS(A2:F30;1;4)|24
CHOOSEROWS|ESCOLHERLINS|Só as linhas pedidas, na ordem pedida.|matriz:a faixa;núm_lin1:qual linha;[núm_lin2]...:mais linhas|=ESCOLHERLINS(A2:F30;1;-1)|24
EXPAND|EXPANDIR|Aumenta a faixa até o tamanho pedido.|matriz:a faixa;[linhas]:quantas linhas;[colunas]:quantas colunas;[preencher_com]:o que pôr no espaço novo|=EXPANDIR(A2:B4;5;3;"")|24
TOCOL|PARACOL|Põe tudo numa coluna só.|matriz:a faixa;[ignorar]:1 pula vazios, 2 pula erros, 3 os dois;[por_coluna]:VERDADEIRO lê coluna por coluna|=PARACOL(A2:D9;1)|24
TOROW|PARALIN|Põe tudo numa linha só.|matriz:a faixa;[ignorar]:1 pula vazios, 2 pula erros, 3 os dois;[por_coluna]:VERDADEIRO lê coluna por coluna|=PARALIN(A2:D9;1)|24
WRAPCOLS|QUEBRARCOLS|Quebra uma lista em colunas.|vetor:a lista;contagem_quebra:quantos itens em cada coluna;[preencher_com]:o que pôr no que faltar|=QUEBRARCOLS(A2:A13;4)|24
WRAPROWS|QUEBRARLINS|Quebra uma lista em linhas.|vetor:a lista;contagem_quebra:quantos itens em cada linha;[preencher_com]:o que pôr no que faltar|=QUEBRARLINS(A2:A13;4)|24`,
  log: `
LAMBDA|LAMBDA|Cria a sua própria função. Guarde num nome definido para usar em qualquer célula.|parâmetro_ou_cálculo...:os nomes dos valores que entram e, por último, a conta|=LAMBDA(x;y;x*y)(3;4)|21
MAP|MAP|Aplica uma LAMBDA a cada item da faixa.|matriz1:a faixa;lambda...:mais faixas e, por último, a LAMBDA|=MAP(A2:A9;LAMBDA(x;x*2))|24
REDUCE|REDUCE|Vai juntando os itens num valor só com uma LAMBDA.|[valor_inicial]:de onde começar;matriz:a faixa;lambda:a LAMBDA com o acumulado e o item|=REDUCE(0;A2:A9;LAMBDA(a;x;a+x))|24
SCAN|SCAN|Como o REDUCE, mas mostra cada passo (bom para saldo acumulado).|[valor_inicial]:de onde começar;matriz:a faixa;lambda:a LAMBDA com o acumulado e o item|=SCAN(0;A2:A9;LAMBDA(a;x;a+x))|24
BYROW|BYROW|Aplica uma LAMBDA a cada linha da faixa.|matriz:a faixa;lambda:a LAMBDA que recebe a linha|=BYROW(A2:C9;LAMBDA(l;MÁXIMO(l)))|24
BYCOL|BYCOL|Aplica uma LAMBDA a cada coluna da faixa.|matriz:a faixa;lambda:a LAMBDA que recebe a coluna|=BYCOL(A2:C9;LAMBDA(c;SOMA(c)))|24
MAKEARRAY|MAKEARRAY|Monta uma tabela, calculando cada célula com uma LAMBDA.|linhas:quantas linhas;colunas:quantas colunas;lambda:a LAMBDA que recebe a linha e a coluna|=MAKEARRAY(9;9;LAMBDA(l;c;l*c))|24`,
  busca: `
LOOKUP|PROC|Procura numa lista em ordem e devolve o valor da mesma posição em outra.|valor_procurado:o que procurar;vetor_proc:a lista em ordem crescente;[vetor_result]:de onde tirar a resposta|=PROC(7,5;A2:A6;B2:B6)
ADDRESS|ENDEREÇO|Escreve o endereço de uma célula como texto.|núm_lin:a linha;núm_col:a coluna;[núm_abs]:1 = $A$1, 2 = A$1, 3 = $A1, 4 = A1;[a1]:FALSO para o jeito L1C1;[texto_planilha]:o nome da aba|=ENDEREÇO(3;2)
TABLE|TABELA|Uma célula da Tabela de Dados (Dados › Teste de Hipóteses): a conta com outro valor na entrada.|fórmula:a célula da conta;célula_de_entrada:a célula que muda;valor:o valor de teste;[célula_de_entrada2]:a segunda célula que muda;[valor2]:o segundo valor|=TABELA(B5;B2;A8)
AREAS|ÁREAS|Quantas áreas a referência tem.|ref:a faixa|=ÁREAS(A2:B5)
FORMULATEXT|FÓRMULATEXTO|Mostra a fórmula de uma célula como texto.|ref:a célula|=FÓRMULATEXTO(C2)|13|vol
HYPERLINK|HIPERLINK|Mostra um texto para um endereço. Para abrir com um clique, use Inserir › Link.|local_vínculo:o endereço;[nome_amigável]:o texto que aparece|=HIPERLINK("https://exemplo.com";"Abrir")
GETPIVOTDATA|INFODADOSTABELADINÂMICA|Lê um valor de uma tabela dinâmica pelo nome dos itens.|campo_dados:o valor, ex. "Soma de Peso";tabela_dinâmica:uma célula da tabela dinâmica;[campo1]...:o nome do campo;[item1]...:o item|=INFODADOSTABELADINÂMICA("Peso";A3;"Talhão";"Talhão 1")||vol`,
  data: `
DAYS360|DIAS360|Dias entre duas datas contando todo mês com 30.|data_inicial:a primeira data;data_final:a segunda data;[método]:VERDADEIRO para o método europeu|=DIAS360(A2;B2)
YEARFRAC|FRAÇÃOANO|Que parte do ano há entre duas datas.|data_inicial:a primeira data;data_final:a segunda data;[base]:0 = 30/360, 1 = dias reais, 3 = 365 dias|=FRAÇÃOANO(A2;B2;1)
ISOWEEKNUM|NÚMSEMANAISO|O número da semana pela norma ISO (começa na segunda).|data:a data|=NÚMSEMANAISO(A2)|13
WORKDAY.INTL|DIATRABALHO.INTL|A data depois de alguns dias úteis, com o seu fim de semana.|data_inicial:a data;dias:quantos dias úteis;[fimdesemana]:11 = só domingo, 1 = sábado e domingo, ou "0000011";[feriados]:faixa com os feriados|=DIATRABALHO.INTL(A2;10;11)
NETWORKDAYS.INTL|DIATRABALHOTOTAL.INTL|Quantos dias úteis entre duas datas, com o seu fim de semana.|data_inicial:início;data_final:fim;[fimdesemana]:11 = só domingo, 1 = sábado e domingo, ou "0000011";[feriados]:faixa com os feriados|=DIATRABALHOTOTAL.INTL(A2;B2;11)`,
  texto: `
REGEXTEST|REGEXTEST|VERDADEIRO se o texto tiver o padrão (expressão regular).|texto:o texto;padrão:ex. "[0-9]+" = números;[maiúsculas]:1 = maiúscula e minúscula dão no mesmo|=REGEXTEST(A2;"^T[0-9]+$")|24
REGEXEXTRACT|REGEXEXTRACT|Tira do texto o pedaço que combina com o padrão (expressão regular).|texto:o texto;padrão:ex. "[0-9]+" = números;[modo]:0 = o primeiro, 1 = todos (para o lado), 2 = as partes entre parênteses;[maiúsculas]:1 = maiúscula e minúscula dão no mesmo|=REGEXEXTRACT(A2;"[0-9]+")|24
REGEXREPLACE|REGEXREPLACE|Troca no texto o que combina com o padrão (expressão regular).|texto:o texto;padrão:ex. "[0-9]+" = números;substituição:o que pôr ($1 é o primeiro parêntese);[ocorrência]:0 = todos, 1 = o primeiro, -1 = o último;[maiúsculas]:1 = maiúscula e minúscula dão no mesmo|=REGEXREPLACE(A2;"[0-9]";"*")|24
TEXTBEFORE|TEXTOANTES|O que vem antes de um pedaço do texto.|texto:o texto;delimitador:o pedaço que marca o corte;[núm_instância]:qual deles (negativo conta do fim);[modo_correspondência]:1 = maiúscula e minúscula dão no mesmo;[fim_correspondência]:1 = o fim do texto também vale;[se_não_encontrado]:o que mostrar se não achar|=TEXTOANTES(A2;"-")|24
TEXTAFTER|TEXTODEPOIS|O que vem depois de um pedaço do texto.|texto:o texto;delimitador:o pedaço que marca o corte;[núm_instância]:qual deles (negativo conta do fim);[modo_correspondência]:1 = maiúscula e minúscula dão no mesmo;[fim_correspondência]:1 = o fim do texto também vale;[se_não_encontrado]:o que mostrar se não achar|=TEXTODEPOIS(A2;"-")|24
TEXTSPLIT|DIVIDIRTEXTO|Divide o texto em várias células (derrama).|texto:o texto;delimitador_col:o que separa as colunas;[delimitador_linha]:o que separa as linhas;[ignorar_vazio]:VERDADEIRO pula os vazios;[modo_correspondência]:1 = maiúscula e minúscula dão no mesmo;[preencher_com]:o que pôr no que faltar|=DIVIDIRTEXTO(A2;";")|24
FIXED|DEF.NÚM.DEC|Arredonda e devolve como texto, com os pontos de milhar.|núm:o número;[decimais]:quantas casas (2 se faltar);[sem_sep_milhar]:VERDADEIRO tira os pontos|=DEF.NÚM.DEC(1234,567;1)
DOLLAR|MOEDA|Devolve o número como texto em dinheiro.|núm:o número;[decimais]:quantas casas (2 se faltar)|=MOEDA(1234,5)
NUMBERVALUE|VALORNUMÉRICO|Lê um número escrito com outro separador.|texto:ex. "1,234.56";[separador_decimal]:ex. ".";[separador_grupo]:ex. ","|=VALORNUMÉRICO("1,234.56";".";",")|13
UNICODE|UNICODE|O número da primeira letra na tabela Unicode.|texto:o texto|=UNICODE("ç")|13
UNICHAR|CARACTUNI|A letra pelo número na tabela Unicode.|núm:o número|=CARACTUNI(176)|13
T|T|Devolve o valor se for texto; senão, vazio.|valor:o valor ou célula|=T(A2)
VALUETOTEXT|VALORPARATEXTO|Passa qualquer valor para texto.|valor:o valor ou faixa;[formato]:1 põe aspas nos textos|=VALORPARATEXTO(A2:A5)|21
ARRAYTOTEXT|MATRIZPARATEXTO|Põe uma faixa inteira num texto só.|matriz:a faixa;[formato]:1 no jeito de matriz, com chaves|=MATRIZPARATEXTO(A2:B4)|21
ENCODEURL|CODIFURL|Prepara um texto para entrar num endereço da internet.|texto:o texto|=CODIFURL("mamão formosa")|13
ASC|ASC|Troca letras de largura dupla (asiáticas) pelas comuns.|texto:o texto|=ASC(A2)
DBCS|DBCS|Troca letras comuns pelas de largura dupla (asiáticas).|texto:o texto|=DBCS(A2)
PHONETIC|FONÉTICA|O texto de leitura (furigana) de uma célula em japonês; em português, o próprio texto.|referência:a célula|=FONÉTICA(A2)
FILTERXML|FILTROXML|Tira um pedaço de um texto em XML (a nota fiscal eletrônica, por exemplo).|xml:o texto em XML;xpath:o caminho, entre aspas, ex. "//item/nome"|=FILTROXML(A2;"//produto/nome")|13
BAHTTEXT|BAHTTEXT|Escreve o número por extenso em tailandês, com a moeda baht.|núm:o número|=BAHTTEXT(100)
LENB|NÚM.CARACTB|Quantos bytes o texto tem (em português, o mesmo que NÚM.CARACT).|texto:o texto|=NÚM.CARACTB(A2)
LEFTB|ESQUERDAB|Os primeiros bytes do texto (em português, o mesmo que ESQUERDA).|texto:o texto;[núm_bytes]:quantos|=ESQUERDAB(A2;3)
RIGHTB|DIREITAB|Os últimos bytes do texto (em português, o mesmo que DIREITA).|texto:o texto;[núm_bytes]:quantos|=DIREITAB(A2;3)
MIDB|EXT.TEXTOB|Um pedaço do meio, em bytes (em português, o mesmo que EXT.TEXTO).|texto:o texto;núm_inicial:a partir de qual;núm_bytes:quantos|=EXT.TEXTOB(A2;2;3)
FINDB|PROCURARB|A posição de um texto dentro de outro, em bytes (o mesmo que PROCURAR).|texto_procurado:o que achar;no_texto:onde procurar;[núm_inicial]:a partir de qual|=PROCURARB("a";A2)
SEARCHB|LOCALIZARB|A posição de um texto dentro de outro, em bytes (o mesmo que LOCALIZAR).|texto_procurado:o que achar;no_texto:onde procurar;[núm_inicial]:a partir de qual|=LOCALIZARB("a";A2)
REPLACEB|MUDARB|Troca letras numa posição, em bytes (o mesmo que MUDAR).|texto_antigo:o texto;núm_inicial:a partir de qual;núm_bytes:quantos trocar;novo_texto:o que pôr|=MUDARB(A2;1;2;"X")`,
  info: `
ISEVEN|ÉPAR|VERDADEIRO se o número for par.|núm:o número|=ÉPAR(LIN())
ISODD|ÉIMPAR|VERDADEIRO se o número for ímpar.|núm:o número|=ÉIMPAR(LIN())
ISNONTEXT|É.NÃO.TEXTO|VERDADEIRO se não for texto.|valor:o valor ou célula|=É.NÃO.TEXTO(A2)
ISREF|ÉREF|VERDADEIRO se for uma referência de célula.|valor:o que testar|=ÉREF(A2)
ISFORMULA|ÉFÓRMULA|VERDADEIRO se a célula tiver fórmula.|ref:a célula|=ÉFÓRMULA(C2)|13|vol
ISOMITTED|ÉOMITIDO|Dentro de uma LAMBDA: VERDADEIRO se o argumento não foi passado.|argumento:o nome do parâmetro|=LAMBDA(x;ÉOMITIDO(x))(1)|24
N|N|Devolve o número; VERDADEIRO vira 1 e texto vira 0.|valor:o valor ou célula|=N(A2)
TYPE|TIPO|O tipo do valor: 1 número, 2 texto, 4 lógico, 16 erro, 64 matriz.|valor:o valor ou célula|=TIPO(A2)
ERROR.TYPE|TIPO.ERRO|O número do erro (2 = #DIV/0!, 3 = #VALOR!, 7 = #N/D).|val_erro:a célula com erro|=TIPO.ERRO(C2)
SHEET|PLAN|O número da aba.|[valor]:uma célula ou o nome da aba|=PLAN()|13
SHEETS|PLANS|Quantas abas o arquivo tem.|[ref]:a referência|=PLANS()|13
CELL|CÉL|Uma informação da célula: endereço, linha, coluna, formato, conteúdo.|tipo_info:"endereço", "lin", "col", "conteúdo", "tipo", "formato";[ref]:a célula|=CÉL("endereço";B3)||vol
INFO|INFORMAÇÃO|Uma informação do programa.|tipo_texto:"numfile", "release", "system"|=INFORMAÇÃO("numfile")||vol`,
  est: `
AVERAGEA|MÉDIAA|A média contando texto como 0 e VERDADEIRO como 1.|valor1:célula ou faixa;[valor2]...:mais valores|=MÉDIAA(B2:B9)
MAXA|MÁXIMOA|O maior valor contando texto como 0 e VERDADEIRO como 1.|valor1:célula ou faixa;[valor2]...:mais valores|=MÁXIMOA(B2:B9)
MINA|MÍNIMOA|O menor valor contando texto como 0 e VERDADEIRO como 1.|valor1:célula ou faixa;[valor2]...:mais valores|=MÍNIMOA(B2:B9)
STDEVA|DESVPADA|Desvio padrão de uma amostra, contando texto como 0.|valor1:célula ou faixa;[valor2]...:mais valores|=DESVPADA(B2:B9)
STDEVPA|DESVPADPA|Desvio padrão da população, contando texto como 0.|valor1:célula ou faixa;[valor2]...:mais valores|=DESVPADPA(B2:B9)
VARA|VARA|Variância de uma amostra, contando texto como 0.|valor1:célula ou faixa;[valor2]...:mais valores|=VARA(B2:B9)
VARPA|VARPA|Variância da população, contando texto como 0.|valor1:célula ou faixa;[valor2]...:mais valores|=VARPA(B2:B9)
AVEDEV|DESV.MÉDIO|A distância média de cada valor até a média.|núm1:número ou faixa;[núm2]...:mais números|=DESV.MÉDIO(B2:B25)
DEVSQ|DESVQ|A soma dos quadrados das distâncias até a média.|núm1:número ou faixa;[núm2]...:mais números|=DESVQ(B2:B25)
GEOMEAN|MÉDIA.GEOMÉTRICA|A média geométrica (boa para taxas de crescimento).|núm1:número ou faixa, tudo maior que zero;[núm2]...:mais números|=MÉDIA.GEOMÉTRICA(B2:B9)
HARMEAN|MÉDIA.HARMÔNICA|A média harmônica (boa para velocidades e rendimentos).|núm1:número ou faixa, tudo maior que zero;[núm2]...:mais números|=MÉDIA.HARMÔNICA(B2:B9)
TRIMMEAN|MÉDIA.INTERNA|A média sem os valores das pontas.|matriz:a faixa;porcentagem:quanto tirar no total, ex. 0,2|=MÉDIA.INTERNA(B2:B25;0,2)
MODE.MULT|MODO.MULT|Todos os números que mais se repetem (derrama).|núm1:número ou faixa;[núm2]...:mais números|=MODO.MULT(B2:B25)|10
RANK.AVG|ORDEM.MÉD|A posição na lista; empate fica com a posição média.|núm:o número;ref:a lista;[ordem]:1 = do menor para o maior|=ORDEM.MÉD(B2;$B$2:$B$25)|10
PERCENTRANK.INC|ORDEM.PORCENTUAL.INC|Em que ponto da lista o valor está, de 0 a 1.|matriz:a faixa;x:o valor;[significância]:quantas casas (3 se faltar)|=ORDEM.PORCENTUAL.INC(B2:B25;B2)|10
PERCENTRANK.EXC|ORDEM.PORCENTUAL.EXC|Em que ponto da lista o valor está, sem chegar a 0 nem a 1.|matriz:a faixa;x:o valor;[significância]:quantas casas (3 se faltar)|=ORDEM.PORCENTUAL.EXC(B2:B25;B2)|10
PERCENTILE.EXC|PERCENTIL.EXC|O valor no percentil pedido, sem contar 0 e 1.|matriz:a faixa;k:entre 0 e 1|=PERCENTIL.EXC(B2:B25;0,9)|10
QUARTILE.EXC|QUARTIL.EXC|O quartil pedido, sem contar as pontas.|matriz:a faixa;quarto:1, 2 ou 3|=QUARTIL.EXC(B2:B25;1)|10
COVARIANCE.P|COVARIAÇÃO.P|A covariância da população: se duas colunas variam juntas.|matriz1:a primeira coluna;matriz2:a segunda coluna|=COVARIAÇÃO.P(A2:A9;B2:B9)|10
COVARIANCE.S|COVARIAÇÃO.S|A covariância de uma amostra.|matriz1:a primeira coluna;matriz2:a segunda coluna|=COVARIAÇÃO.S(A2:A9;B2:B9)|10
PEARSON|PEARSON|A correlação entre duas colunas, de -1 a 1 (igual ao CORREL).|matriz1:a primeira coluna;matriz2:a segunda coluna|=PEARSON(A2:A9;B2:B9)
RSQ|RQUAD|O quanto uma coluna explica a outra (R²), de 0 a 1.|val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=RQUAD(B2:B9;A2:A9)
SLOPE|INCLINAÇÃO|A inclinação da reta que melhor passa pelos pontos.|val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=INCLINAÇÃO(B2:B9;A2:A9)
INTERCEPT|INTERCEPÇÃO|Onde a reta corta o eixo y.|val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=INTERCEPÇÃO(B2:B9;A2:A9)
STEYX|EPADYX|O erro padrão da reta.|val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=EPADYX(B2:B9;A2:A9)
FORECAST.LINEAR|PREVISÃO.LINEAR|Prevê um valor pela reta que melhor passa pelos pontos.|x:para que valor prever;val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=PREVISÃO.LINEAR(13;B2:B13;A2:A13)|16
FORECAST.ETS|PREVISÃO.ETS|Prevê um valor futuro, com tendência e estação do ano.|data_destino:a data a prever;valores:o que já aconteceu;linha_do_tempo:as datas;[sazonalidade]:1 = descobrir sozinho, 0 = sem estação, 12 = ciclo de 12;[conclusão_de_dados]:1 = completa os buracos;[agregação]:1 = média das datas repetidas|=PREVISÃO.ETS(A14;B2:B13;A2:A13)|16
FORECAST.ETS.CONFINT|PREVISÃO.ETS.CONFINT|A margem para mais e para menos da previsão.|data_destino:a data a prever;valores:o que já aconteceu;linha_do_tempo:as datas;[nível_confiança]:0,95 se faltar;[sazonalidade]:1 = descobrir sozinho;[conclusão_de_dados]:1 = completa os buracos;[agregação]:1 = média das datas repetidas|=PREVISÃO.ETS.CONFINT(A14;B2:B13;A2:A13)|16
FORECAST.ETS.SEASONALITY|PREVISÃO.ETS.SAZONALIDADE|De quanto em quanto tempo o desenho se repete.|valores:o que já aconteceu;linha_do_tempo:as datas;[conclusão_de_dados]:1 = completa os buracos;[agregação]:1 = média das datas repetidas|=PREVISÃO.ETS.SAZONALIDADE(B2:B37;A2:A37)|16
FORECAST.ETS.STAT|PREVISÃO.ETS.STAT|Uma medida da previsão (pesos e erros).|valores:o que já aconteceu;linha_do_tempo:as datas;tipo_estatístico:1 a 3 = pesos, 4 a 7 = erros, 8 = passo;[sazonalidade]:1 = descobrir sozinho;[conclusão_de_dados]:1 = completa os buracos;[agregação]:1 = média das datas repetidas|=PREVISÃO.ETS.STAT(B2:B37;A2:A37;7)|16
TREND|TENDÊNCIA|Os valores da reta que melhor passa pelos pontos (derrama).|val_conhecidos_y:os resultados;[val_conhecidos_x]:as causas;[novos_valores_x]:para que valores prever;[constante]:FALSO faz a reta passar pelo zero|=TENDÊNCIA(B2:B9;A2:A9;A10:A12)
GROWTH|CRESCIMENTO|Os valores da curva de crescimento (derrama).|val_conhecidos_y:os resultados;[val_conhecidos_x]:as causas;[novos_valores_x]:para que valores prever;[constante]:FALSO prende o começo em 1|=CRESCIMENTO(B2:B9;A2:A9;A10:A12)
LINEST|PROJ.LIN|Os números da reta: inclinação, ponto inicial e medidas (derrama).|val_conhecidos_y:os resultados;[val_conhecidos_x]:as causas;[constante]:FALSO faz a reta passar pelo zero;[estatística]:VERDADEIRO mostra as medidas|=PROJ.LIN(B2:B9;A2:A9;VERDADEIRO;VERDADEIRO)
LOGEST|PROJ.LOG|Os números da curva de crescimento (derrama).|val_conhecidos_y:os resultados;[val_conhecidos_x]:as causas;[constante]:FALSO prende o começo em 1;[estatística]:VERDADEIRO mostra as medidas|=PROJ.LOG(B2:B9;A2:A9)
STANDARDIZE|PADRONIZAR|A quantos desvios o valor está da média.|x:o valor;média:a média;desv_padrão:o desvio padrão|=PADRONIZAR(B2;MÉDIA(B:B);DESVPAD.A(B:B))
PERMUT|PERMUT|Quantas ordens diferentes dá para formar.|núm:quantos itens há;núm_escolhido:quantos em cada grupo|=PERMUT(10;3)
PERMUTATIONA|PERMUTAS|Quantas ordens dá para formar podendo repetir.|núm:quantos itens há;núm_escolhido:quantos em cada grupo|=PERMUTAS(10;3)|13
PROB|PROB|A chance de cair entre dois limites.|intervalo_x:os valores;intervalo_prob:a chance de cada um;limite_inferior:de;[limite_superior]:até|=PROB(A2:A6;B2:B6;1;3)
NORM.DIST|DIST.NORM.N|A curva normal: chance de ficar até o valor.|x:o valor;média:a média;desv_padrão:o desvio;cumulativo:VERDADEIRO = até o valor, FALSO = altura da curva|=DIST.NORM.N(42;40;1,5;VERDADEIRO)|10
NORM.INV|INV.NORM.N|O valor que deixa esta chance abaixo dele.|probabilidade:entre 0 e 1;média:a média;desv_padrão:o desvio|=INV.NORM.N(0,95;40;1,5)|10
NORM.S.DIST|DIST.NORMP.N|A curva normal padrão (média 0, desvio 1).|z:o valor;cumulativo:VERDADEIRO = até o valor|=DIST.NORMP.N(1,96;VERDADEIRO)|10
NORM.S.INV|INV.NORMP.N|O valor da curva normal padrão para esta chance.|probabilidade:entre 0 e 1|=INV.NORMP.N(0,975)|10
LOGNORM.DIST|DIST.LOGNORMAL.N|A curva log-normal.|x:o valor;média:a média do ln;desv_padrão:o desvio do ln;cumulativo:VERDADEIRO = até o valor|=DIST.LOGNORMAL.N(4;3,5;1,2;VERDADEIRO)|10
LOGNORM.INV|INV.LOGNORMAL|O valor da curva log-normal para esta chance.|probabilidade:entre 0 e 1;média:a média do ln;desv_padrão:o desvio do ln|=INV.LOGNORMAL(0,04;3,5;1,2)|10
BINOM.DIST|DISTR.BINOM|A chance de um número de acertos em várias tentativas.|núm_s:quantos acertos;tentativas:quantas tentativas;probabilidade_s:a chance de cada uma;cumulativo:VERDADEIRO = até este número|=DISTR.BINOM(2;20;0,05;VERDADEIRO)|10
BINOM.DIST.RANGE|INTERV.DISTR.BINOM|A chance de os acertos ficarem entre dois números.|tentativas:quantas tentativas;probabilidade_s:a chance de cada uma;núm_s:de;[núm_s2]:até|=INTERV.DISTR.BINOM(60;0,75;45;50)|13
BINOM.INV|INV.BINOM|O menor número de acertos que chega a esta chance (bom para amostragem).|tentativas:quantas tentativas;probabilidade_s:a chance de cada uma;alfa:a chance desejada|=INV.BINOM(50;0,05;0,95)|10
NEGBINOM.DIST|DIST.BIN.NEG.N|A chance de um número de falhas antes dos acertos pedidos.|núm_f:falhas;núm_s:acertos;probabilidade_s:a chance de cada acerto;cumulativo:VERDADEIRO = até este número|=DIST.BIN.NEG.N(10;5;0,25;VERDADEIRO)|10
POISSON.DIST|DIST.POISSON|A chance de um número de ocorrências (ex.: defeitos por caixa).|x:quantas ocorrências;média:a média;cumulativo:VERDADEIRO = até este número|=DIST.POISSON(2;5;VERDADEIRO)|10
EXPON.DIST|DISTR.EXPON|A chance de o tempo entre ocorrências ficar até o valor.|x:o valor;lambda:quantas por unidade de tempo;cumulativo:VERDADEIRO = até o valor|=DISTR.EXPON(0,2;10;VERDADEIRO)|10
GAMMA.DIST|DIST.GAMA|A distribuição gama.|x:o valor;alfa:forma;beta:escala;cumulativo:VERDADEIRO = até o valor|=DIST.GAMA(10;9;2;VERDADEIRO)|10
GAMMA.INV|INV.GAMA|O valor da distribuição gama para esta chance.|probabilidade:entre 0 e 1;alfa:forma;beta:escala|=INV.GAMA(0,07;9;2)|10
GAMMA|GAMA|A função gama (o fatorial para números quebrados).|x:o número|=GAMA(2,5)|13
GAMMALN.PRECISE|LNGAMA.PRECISO|O logaritmo natural da função gama.|x:maior que zero|=LNGAMA.PRECISO(4)|10
GAMMALN|LNGAMA|O logaritmo natural da função gama.|x:maior que zero|=LNGAMA(4)
GAUSS|GAUSS|A chance entre a média e z desvios.|z:quantos desvios|=GAUSS(2)|13
PHI|PHI|A altura da curva normal padrão.|x:o valor|=PHI(0,75)|13
BETA.DIST|DIST.BETA|A distribuição beta.|x:o valor;alfa:forma;beta:forma;cumulativo:VERDADEIRO = até o valor;[A]:o menor valor possível;[B]:o maior valor possível|=DIST.BETA(2;8;10;VERDADEIRO;1;3)|10
BETA.INV|INV.BETA|O valor da distribuição beta para esta chance.|probabilidade:entre 0 e 1;alfa:forma;beta:forma;[A]:o menor valor possível;[B]:o maior valor possível|=INV.BETA(0,7;8;10;1;3)|10
WEIBULL.DIST|DIST.WEIBULL|A distribuição de Weibull (tempo até a falha).|x:o valor;alfa:forma;beta:escala;cumulativo:VERDADEIRO = até o valor|=DIST.WEIBULL(105;20;100;VERDADEIRO)|10
CHISQ.DIST|DIST.QUIQUA|A distribuição qui-quadrado, até o valor.|x:o valor;graus_liberdade:os graus;cumulativo:VERDADEIRO = até o valor|=DIST.QUIQUA(3;4;VERDADEIRO)|10
CHISQ.DIST.RT|DIST.QUIQUA.CD|A chance de passar do valor na qui-quadrado.|x:o valor;graus_liberdade:os graus|=DIST.QUIQUA.CD(18,3;10)|10
CHISQ.INV|INV.QUIQUA|O valor da qui-quadrado para esta chance abaixo.|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INV.QUIQUA(0,93;1)|10
CHISQ.INV.RT|INV.QUIQUA.CD|O valor da qui-quadrado para esta chance acima.|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INV.QUIQUA.CD(0,05;10)|10
CHISQ.TEST|TESTE.QUIQUA|Testa se o observado combina com o esperado (abaixo de 0,05, não combina).|intervalo_real:o observado;intervalo_esperado:o esperado|=TESTE.QUIQUA(A2:B4;D2:E4)|10
T.DIST|DIST.T|A distribuição t de Student, até o valor.|x:o valor;graus_liberdade:os graus;cumulativo:VERDADEIRO = até o valor|=DIST.T(1,96;60;VERDADEIRO)|10
T.DIST.2T|DIST.T.BC|A chance das duas pontas da t.|x:o valor;graus_liberdade:os graus|=DIST.T.BC(1,96;60)|10
T.DIST.RT|DIST.T.CD|A chance da ponta direita da t.|x:o valor;graus_liberdade:os graus|=DIST.T.CD(1,96;60)|10
T.INV|INV.T|O valor da t para esta chance abaixo.|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INV.T(0,975;20)|10
T.INV.2T|INV.T.BC|O valor da t para esta chance nas duas pontas.|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INV.T.BC(0,05;20)|10
T.TEST|TESTE.T|Testa se duas médias são diferentes (abaixo de 0,05, são).|matriz1:o primeiro grupo;matriz2:o segundo grupo;caudas:1 ou 2;tipo:1 = os mesmos itens antes e depois, 2 = variação igual, 3 = variação diferente|=TESTE.T(A2:A10;B2:B10;2;3)|10
F.DIST|DIST.F|A distribuição F, até o valor.|x:o valor;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo;cumulativo:VERDADEIRO = até o valor|=DIST.F(15;6;4;VERDADEIRO)|10
F.DIST.RT|DIST.F.CD|A chance de passar do valor na F.|x:o valor;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo|=DIST.F.CD(15;6;4)|10
F.INV|INV.F|O valor da F para esta chance abaixo.|probabilidade:entre 0 e 1;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo|=INV.F(0,95;6;4)|10
F.INV.RT|INV.F.CD|O valor da F para esta chance acima.|probabilidade:entre 0 e 1;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo|=INV.F.CD(0,05;6;4)|10
F.TEST|TESTE.F|Testa se dois grupos variam igual (abaixo de 0,05, variam diferente).|matriz1:o primeiro grupo;matriz2:o segundo grupo|=TESTE.F(A2:A10;B2:B10)|10
Z.TEST|TESTE.Z|A chance de a média verdadeira ser maior que a da amostra.|matriz:os dados;x:o valor a testar;[sigma]:o desvio da população, se souber|=TESTE.Z(A2:A11;4)|10
HYPGEOM.DIST|DIST.HIPERGEOM.N|A chance de achar defeitos numa amostra de um lote.|exemplo_s:quantos na amostra;exemplo_núm:o tamanho da amostra;população_s:quantos no lote;núm_população:o tamanho do lote;cumulativo:VERDADEIRO = até este número|=DIST.HIPERGEOM.N(1;13;5;200;VERDADEIRO)|10
CONFIDENCE.NORM|INT.CONFIANÇA.NORM|A margem para mais e para menos da média (curva normal).|alfa:0,05 = 95% de confiança;desv_padrão:o desvio;tamanho:quantos itens|=INT.CONFIANÇA.NORM(0,05;2,5;50)|10
CONFIDENCE.T|INT.CONFIANÇA.T|A margem para mais e para menos da média (t de Student, boa para amostra pequena).|alfa:0,05 = 95% de confiança;desv_padrão:o desvio;tamanho:quantos itens|=INT.CONFIANÇA.T(0,05;1;50)|10
FISHER|FISHER|A transformação de Fisher.|x:entre -1 e 1|=FISHER(0,75)
FISHERINV|FISHERINV|O inverso da transformação de Fisher.|y:o valor|=FISHERINV(0,97)`,
  comp: `
STDEVP|DESVPADP|Desvio padrão da população (nome antigo do DESVPAD.P).|núm1:número ou faixa;[núm2]...:mais números|=DESVPADP(B2:B25)
VAR|VAR|Variância de uma amostra (nome antigo do VAR.A).|núm1:número ou faixa;[núm2]...:mais números|=VAR(B2:B25)
VARP|VARP|Variância da população (nome antigo do VAR.P).|núm1:número ou faixa;[núm2]...:mais números|=VARP(B2:B25)
COVAR|COVAR|A covariância (nome antigo do COVARIAÇÃO.P).|matriz1:a primeira coluna;matriz2:a segunda coluna|=COVAR(A2:A9;B2:B9)
PERCENTRANK|ORDEM.PORCENTUAL|Em que ponto da lista o valor está (nome antigo do ORDEM.PORCENTUAL.INC).|matriz:a faixa;x:o valor;[significância]:quantas casas|=ORDEM.PORCENTUAL(B2:B25;B2)
FORECAST|PREVISÃO|Prevê pela reta (nome antigo do PREVISÃO.LINEAR).|x:para que valor prever;val_conhecidos_y:os resultados;val_conhecidos_x:as causas|=PREVISÃO(13;B2:B13;A2:A13)
NORMDIST|DIST.NORM|A curva normal (nome antigo do DIST.NORM.N).|x:o valor;média:a média;desv_padrão:o desvio;cumulativo:VERDADEIRO = até o valor|=DIST.NORM(42;40;1,5;VERDADEIRO)
NORMINV|INV.NORM|O valor da curva normal (nome antigo do INV.NORM.N).|probabilidade:entre 0 e 1;média:a média;desv_padrão:o desvio|=INV.NORM(0,95;40;1,5)
NORMSDIST|DIST.NORMP|A curva normal padrão, até o valor (nome antigo do DIST.NORMP.N).|z:o valor|=DIST.NORMP(1,96)
NORMSINV|INV.NORMP|O valor da curva normal padrão (nome antigo do INV.NORMP.N).|probabilidade:entre 0 e 1|=INV.NORMP(0,975)
LOGNORMDIST|DIST.LOGNORMAL|A curva log-normal, até o valor (nome antigo).|x:o valor;média:a média do ln;desv_padrão:o desvio do ln|=DIST.LOGNORMAL(4;3,5;1,2)
LOGINV|INVLOG|O valor da curva log-normal (nome antigo do INV.LOGNORMAL).|probabilidade:entre 0 e 1;média:a média do ln;desv_padrão:o desvio do ln|=INVLOG(0,04;3,5;1,2)
BINOMDIST|DISTRBINOM|A chance de acertos (nome antigo do DISTR.BINOM).|núm_s:quantos acertos;tentativas:quantas tentativas;probabilidade_s:a chance de cada uma;cumulativo:VERDADEIRO = até este número|=DISTRBINOM(2;20;0,05;VERDADEIRO)
CRITBINOM|CRIT.BINOM|O menor número de acertos (nome antigo do INV.BINOM).|tentativas:quantas tentativas;probabilidade_s:a chance de cada uma;alfa:a chance desejada|=CRIT.BINOM(50;0,05;0,95)
NEGBINOMDIST|DIST.BIN.NEG|A chance de falhas antes dos acertos (nome antigo).|núm_f:falhas;núm_s:acertos;probabilidade_s:a chance de cada acerto|=DIST.BIN.NEG(10;5;0,25)
POISSON|POISSON|A chance de ocorrências (nome antigo do DIST.POISSON).|x:quantas ocorrências;média:a média;cumulativo:VERDADEIRO = até este número|=POISSON(2;5;VERDADEIRO)
EXPONDIST|DISTEXPON|A distribuição exponencial (nome antigo do DISTR.EXPON).|x:o valor;lambda:quantas por unidade de tempo;cumulativo:VERDADEIRO = até o valor|=DISTEXPON(0,2;10;VERDADEIRO)
GAMMADIST|DISTGAMA|A distribuição gama (nome antigo do DIST.GAMA).|x:o valor;alfa:forma;beta:escala;cumulativo:VERDADEIRO = até o valor|=DISTGAMA(10;9;2;VERDADEIRO)
GAMMAINV|INVGAMA|O valor da gama (nome antigo do INV.GAMA).|probabilidade:entre 0 e 1;alfa:forma;beta:escala|=INVGAMA(0,07;9;2)
BETADIST|DISTBETA|A distribuição beta, até o valor (nome antigo).|x:o valor;alfa:forma;beta:forma;[A]:o menor valor possível;[B]:o maior valor possível|=DISTBETA(2;8;10;1;3)
BETAINV|BETA.ACUM.INV|O valor da beta (nome antigo do INV.BETA).|probabilidade:entre 0 e 1;alfa:forma;beta:forma;[A]:o menor valor possível;[B]:o maior valor possível|=BETA.ACUM.INV(0,7;8;10;1;3)
WEIBULL|WEIBULL|A distribuição de Weibull (nome antigo do DIST.WEIBULL).|x:o valor;alfa:forma;beta:escala;cumulativo:VERDADEIRO = até o valor|=WEIBULL(105;20;100;VERDADEIRO)
CHIDIST|DIST.QUI|A chance de passar do valor (nome antigo do DIST.QUIQUA.CD).|x:o valor;graus_liberdade:os graus|=DIST.QUI(18,3;10)
CHIINV|INV.QUI|O valor para esta chance acima (nome antigo do INV.QUIQUA.CD).|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INV.QUI(0,05;10)
CHITEST|TESTE.QUI|Testa observado e esperado (nome antigo do TESTE.QUIQUA).|intervalo_real:o observado;intervalo_esperado:o esperado|=TESTE.QUI(A2:B4;D2:E4)
TDIST|DISTT|A chance das pontas da t (nome antigo).|x:o valor;graus_liberdade:os graus;caudas:1 ou 2|=DISTT(1,96;60;2)
TINV|INVT|O valor da t nas duas pontas (nome antigo do INV.T.BC).|probabilidade:entre 0 e 1;graus_liberdade:os graus|=INVT(0,05;20)
TTEST|TESTET|Testa duas médias (nome antigo do TESTE.T).|matriz1:o primeiro grupo;matriz2:o segundo grupo;caudas:1 ou 2;tipo:1, 2 ou 3|=TESTET(A2:A10;B2:B10;2;3)
FDIST|DISTF|A chance de passar do valor na F (nome antigo do DIST.F.CD).|x:o valor;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo|=DISTF(15;6;4)
FINV|INVF|O valor da F para esta chance acima (nome antigo do INV.F.CD).|probabilidade:entre 0 e 1;graus_liberdade1:os graus de cima;graus_liberdade2:os graus de baixo|=INVF(0,05;6;4)
FTEST|TESTEF|Testa se dois grupos variam igual (nome antigo do TESTE.F).|matriz1:o primeiro grupo;matriz2:o segundo grupo|=TESTEF(A2:A10;B2:B10)
ZTEST|TESTEZ|A chance de a média ser maior (nome antigo do TESTE.Z).|matriz:os dados;x:o valor a testar;[sigma]:o desvio da população|=TESTEZ(A2:A11;4)
HYPGEOMDIST|DIST.HIPERGEOM|A chance de defeitos na amostra (nome antigo).|exemplo_s:quantos na amostra;exemplo_núm:o tamanho da amostra;população_s:quantos no lote;núm_população:o tamanho do lote|=DIST.HIPERGEOM(1;13;5;200)
CONFIDENCE|INT.CONFIANÇA|A margem da média (nome antigo do INT.CONFIANÇA.NORM).|alfa:0,05 = 95% de confiança;desv_padrão:o desvio;tamanho:quantos itens|=INT.CONFIANÇA(0,05;2,5;50)`,
  fin: `
PMT|PGTO|A prestação de um empréstimo (ou o depósito para juntar um valor).|taxa:a taxa de cada período, ex. 1%;nper:quantas prestações;vp:o valor de hoje;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo do período|=PGTO(1%;24;-10000)
IPMT|IPGTO|Quanto da prestação é juro.|taxa:a taxa do período;período:qual prestação;nper:quantas prestações;vp:o valor de hoje;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo|=IPGTO(1%;1;24;-10000)
PPMT|PPGTO|Quanto da prestação abate a dívida.|taxa:a taxa do período;período:qual prestação;nper:quantas prestações;vp:o valor de hoje;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo|=PPGTO(1%;1;24;-10000)
PV|VP|Quanto vale hoje uma série de pagamentos.|taxa:a taxa do período;nper:quantos pagamentos;pgto:o valor de cada um;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo|=VP(1%;24;-470)
FV|VF|Quanto vai ter no futuro.|taxa:a taxa do período;nper:quantos depósitos;pgto:o valor de cada um;[vp]:quanto já tem hoje;[tipo]:1 = deposita no começo|=VF(0,5%;12;-200;-1000)
NPER|NPER|Em quantos períodos a dívida acaba.|taxa:a taxa do período;pgto:o valor de cada pagamento;vp:o valor de hoje;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo|=NPER(1%;-470;10000)
RATE|TAXA|A taxa de juros de cada período.|nper:quantas prestações;pgto:o valor da prestação;vp:o valor de hoje;[vf]:quanto sobra no fim;[tipo]:1 = paga no começo;[suposição]:um palpite|=TAXA(24;-470;10000)
ISPMT|ÉPGTO|O juro de um período com amortização constante.|taxa:a taxa do período;per:qual período, começando em 0;nper:quantos períodos;vp:o valor de hoje|=ÉPGTO(1%;1;24;10000)
CUMIPMT|PGTOJURACUM|O juro pago entre duas prestações.|taxa:a taxa do período;nper:quantas prestações;vp:o valor de hoje;início_período:da prestação;final_período:até a prestação;tipo_pgto:0 = fim, 1 = começo do período|=PGTOJURACUM(1%;24;10000;1;12;0)
CUMPRINC|PGTOCAPACUM|Quanto da dívida foi abatido entre duas prestações.|taxa:a taxa do período;nper:quantas prestações;vp:o valor de hoje;início_período:da prestação;final_período:até a prestação;tipo_pgto:0 = fim, 1 = começo do período|=PGTOCAPACUM(1%;24;10000;1;12;0)
NPV|VPL|O valor de hoje de ganhos e gastos futuros.|taxa:a taxa do período;valor1:o primeiro valor ou a faixa;[valor2]...:mais valores|=VPL(10%;B3:B7)+B2
IRR|TIR|A taxa de retorno de um investimento.|valores:a faixa, com o gasto negativo e os ganhos positivos;[suposição]:um palpite|=TIR(B2:B7)
MIRR|MTIR|A taxa de retorno com juros diferentes para o que gasta e o que rende.|valores:a faixa;taxa_financ:o juro do que gasta;taxa_reinvest:o juro do que rende|=MTIR(B2:B7;10%;12%)
XNPV|XVPL|O valor de hoje com datas certas.|taxa:a taxa ao ano;valores:os valores;datas:as datas|=XVPL(9%;B2:B6;A2:A6)
XIRR|XTIR|A taxa de retorno ao ano com datas certas.|valores:os valores;datas:as datas;[suposição]:um palpite|=XTIR(B2:B6;A2:A6)
EFFECT|EFETIVA|A taxa efetiva ao ano.|taxa_nominal:a taxa ao ano;núm_por_ano:quantas vezes o juro entra por ano|=EFETIVA(12%;12)
NOMINAL|NOMINAL|A taxa nominal ao ano.|taxa_efetiva:a taxa efetiva;núm_por_ano:quantas vezes o juro entra por ano|=NOMINAL(12,68%;12)
RRI|TAXAJURO|A taxa que leva um valor ao outro.|nper:quantos períodos;vp:o valor de hoje;vf:o valor no fim|=TAXAJURO(8;10000;11000)|13
PDURATION|DURAÇÃOP|Quantos períodos para chegar ao valor.|taxa:a taxa do período;vp:o valor de hoje;vf:o valor desejado|=DURAÇÃOP(1%;1000;2000)|13
FVSCHEDULE|VFPLANO|O valor futuro com taxas diferentes em cada período.|capital:o valor de hoje;plano:a faixa das taxas|=VFPLANO(1000;B2:B13)
SLN|DPD|A depreciação igual em todos os anos.|custo:quanto custou;recuperação:quanto vale no fim;vida_útil:em quantos anos|=DPD(30000;7500;10)
SYD|SDA|A depreciação que vai diminuindo (soma dos dígitos).|custo:quanto custou;recuperação:quanto vale no fim;vida_útil:em quantos anos;per:qual ano|=SDA(30000;7500;10;1)
DDB|BDD|A depreciação acelerada (saldo em dobro).|custo:quanto custou;recuperação:quanto vale no fim;vida_útil:em quantos anos;período:qual ano;[fator]:2 se faltar|=BDD(2400;300;10;1)
DB|BD|A depreciação por saldo decrescente.|custo:quanto custou;recuperação:quanto vale no fim;vida_útil:em quantos anos;período:qual ano;[mês]:quantos meses no primeiro ano|=BD(100000;10000;6;1;7)
VDB|BDV|A depreciação acelerada entre dois períodos.|custo:quanto custou;recuperação:quanto vale no fim;vida_útil:em quantos anos;início_período:de;final_período:até;[fator]:2 se faltar;[sem_mudança]:VERDADEIRO não troca para a linha reta|=BDV(2400;300;10;0;1)
AMORLINC|AMORLINC|A depreciação do jeito contábil francês, em linha reta.|custo:quanto custou;data_aquisição:quando comprou;prim_período:o fim do primeiro período;recuperação:quanto vale no fim;período:qual período;taxa:a taxa;[base]:0, 1, 3 ou 4|=AMORLINC(2400;A2;B2;300;1;15%;1)
AMORDEGRC|AMORDEGRC|A depreciação do jeito contábil francês, acelerada.|custo:quanto custou;data_aquisição:quando comprou;prim_período:o fim do primeiro período;recuperação:quanto vale no fim;período:qual período;taxa:a taxa;[base]:0, 1, 3 ou 4|=AMORDEGRC(2400;A2;B2;300;1;15%;1)
DOLLARDE|MOEDADEC|Passa um preço em fração para decimal.|moeda_fracionária:ex. 1,02;fração:o de baixo da fração|=MOEDADEC(1,02;16)
DOLLARFR|MOEDAFRA|Passa um preço decimal para fração.|moeda_decimal:ex. 1,125;fração:o de baixo da fração|=MOEDAFRA(1,125;16)
PRICE|PREÇO|O preço de um título que paga juros de tempos em tempos.|liquidação:quando comprou;vencimento:quando vence;taxa:o juro ao ano;lcr:o lucro ao ano;resgate:quanto paga por 100;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=PREÇO(A2;B2;5,75%;6,5%;100;2;0)
YIELD|LUCRO|O lucro ao ano de um título que paga juros.|liquidação:quando comprou;vencimento:quando vence;taxa:o juro ao ano;pr:o preço por 100;resgate:quanto paga por 100;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=LUCRO(A2;B2;5,75%;95,04;100;2;0)
DURATION|DURAÇÃO|O prazo médio de um título.|liquidação:quando comprou;vencimento:quando vence;cupom:o juro ao ano;lcr:o lucro ao ano;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=DURAÇÃO(A2;B2;8%;9%;2;1)
MDURATION|MDURAÇÃO|O prazo médio ajustado de um título.|liquidação:quando comprou;vencimento:quando vence;cupom:o juro ao ano;lcr:o lucro ao ano;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=MDURAÇÃO(A2;B2;8%;9%;2;1)
PRICEDISC|PREÇODESC|O preço de um título com desconto.|liquidação:quando comprou;vencimento:quando vence;desconto:a taxa de desconto;resgate:quanto paga por 100;[base]:0 a 4|=PREÇODESC(A2;B2;5,25%;100;2)
DISC|DESC|A taxa de desconto de um título.|liquidação:quando comprou;vencimento:quando vence;pr:o preço por 100;resgate:quanto paga por 100;[base]:0 a 4|=DESC(A2;B2;97,975;100;1)
INTRATE|TAXAJUROS|A taxa de um título investido por inteiro.|liquidação:quando comprou;vencimento:quando vence;investimento:quanto pôs;resgate:quanto recebe;[base]:0 a 4|=TAXAJUROS(A2;B2;1000000;1014420;2)
RECEIVED|RECEBER|Quanto recebe no vencimento de um título investido por inteiro.|liquidação:quando comprou;vencimento:quando vence;investimento:quanto pôs;desconto:a taxa de desconto;[base]:0 a 4|=RECEBER(A2;B2;1000000;5,75%;2)
YIELDDISC|LUCRODESC|O lucro ao ano de um título com desconto.|liquidação:quando comprou;vencimento:quando vence;pr:o preço por 100;resgate:quanto paga por 100;[base]:0 a 4|=LUCRODESC(A2;B2;99,795;100;2)
PRICEMAT|PREÇOVENC|O preço de um título que paga o juro no vencimento.|liquidação:quando comprou;vencimento:quando vence;emissão:quando foi emitido;taxa:o juro;lcr:o lucro ao ano;[base]:0 a 4|=PREÇOVENC(A2;B2;C2;6,1%;6,1%;0)
YIELDMAT|LUCROVENC|O lucro ao ano de um título que paga o juro no vencimento.|liquidação:quando comprou;vencimento:quando vence;emissão:quando foi emitido;taxa:o juro;pr:o preço por 100;[base]:0 a 4|=LUCROVENC(A2;B2;C2;6,25%;100,0123;0)
ACCRINT|JUROSACUM|O juro acumulado de um título que paga de tempos em tempos.|emissão:quando foi emitido;primeiro_juro:a data do primeiro juro;liquidação:quando comprou;taxa:o juro ao ano;valor_nominal:o valor do título;frequência:1, 2 ou 4 por ano;[base]:0 a 4;[método_cálculo]:FALSO conta só do último juro|=JUROSACUM(A2;B2;C2;10%;1000;2;0)
ACCRINTM|JUROSACUMV|O juro acumulado de um título que paga no vencimento.|emissão:quando foi emitido;liquidação:quando vence;taxa:o juro ao ano;[valor_nominal]:o valor do título;[base]:0 a 4|=JUROSACUMV(A2;B2;10%;1000;3)
COUPNCD|CUPDATAPRÓX|A data do próximo pagamento de juro.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPDATAPRÓX(A2;B2;2;1)
COUPPCD|CUPDATAANT|A data do pagamento de juro anterior.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPDATAANT(A2;B2;2;1)
COUPNUM|CUPNÚM|Quantos pagamentos de juro faltam.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPNÚM(A2;B2;2;1)
COUPDAYS|CUPDIAS|Quantos dias tem o período de juro.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPDIAS(A2;B2;2;1)
COUPDAYBS|CUPDIASINLIQ|Dias desde o começo do período de juro.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPDIASINLIQ(A2;B2;2;1)
COUPDAYSNC|CUPDIASPRÓX|Dias até o próximo pagamento de juro.|liquidação:quando comprou;vencimento:quando vence;frequência:1, 2 ou 4 por ano;[base]:0 a 4|=CUPDIASPRÓX(A2;B2;2;1)
ODDFPRICE|PREÇOPRIMINC|O preço de um título com o primeiro período diferente.|liquidação:quando comprou;vencimento:quando vence;emissão:quando foi emitido;prim_cupom:a data do primeiro juro;taxa:o juro;lcr:o lucro ao ano;resgate:quanto paga por 100;frequência:1, 2 ou 4;[base]:0 a 4|=PREÇOPRIMINC(A2;B2;C2;D2;7,85%;6,25%;100;2;1)
ODDFYIELD|LUCROPRIMINC|O lucro de um título com o primeiro período diferente.|liquidação:quando comprou;vencimento:quando vence;emissão:quando foi emitido;prim_cupom:a data do primeiro juro;taxa:o juro;pr:o preço por 100;resgate:quanto paga por 100;frequência:1, 2 ou 4;[base]:0 a 4|=LUCROPRIMINC(A2;B2;C2;D2;5,75%;84,5;100;2;0)
ODDLPRICE|PREÇOÚLTINC|O preço de um título com o último período diferente.|liquidação:quando comprou;vencimento:quando vence;último_juro:a data do último juro;taxa:o juro;lcr:o lucro ao ano;resgate:quanto paga por 100;frequência:1, 2 ou 4;[base]:0 a 4|=PREÇOÚLTINC(A2;B2;C2;3,75%;4,05%;100;2;0)
ODDLYIELD|LUCROÚLTINC|O lucro de um título com o último período diferente.|liquidação:quando comprou;vencimento:quando vence;último_juro:a data do último juro;taxa:o juro;pr:o preço por 100;resgate:quanto paga por 100;frequência:1, 2 ou 4;[base]:0 a 4|=LUCROÚLTINC(A2;B2;C2;3,75%;99,875;100;2;0)
TBILLEQ|OTN|O lucro de um título do Tesouro igualado ao de um título comum.|liquidação:quando comprou;vencimento:até um ano depois;desconto:a taxa de desconto|=OTN(A2;B2;9,14%)
TBILLPRICE|OTNVALOR|O preço de um título do Tesouro.|liquidação:quando comprou;vencimento:até um ano depois;desconto:a taxa de desconto|=OTNVALOR(A2;B2;9%)
TBILLYIELD|OTNLUCRO|O lucro de um título do Tesouro.|liquidação:quando comprou;vencimento:até um ano depois;pr:o preço por 100|=OTNLUCRO(A2;B2;98,45)`,
  eng: `
CONVERT|CONVERTER|Passa de uma unidade para outra (peso, volume, área, temperatura...).|núm:o valor;de_unidade:ex. "lbm", "gal", "uk_acre", "F";para_unidade:ex. "kg", "l", "ha", "C"|=CONVERTER(10;"ha";"m2")
EUROCONVERT|CONVERTEREURO|Troca um valor entre o euro e as moedas que ele substituiu, pela taxa fixa oficial.|número:o valor;origem:a moeda de agora, ex. "DEM";destino:a moeda de destino, ex. "EUR";[precisão_total]:VERDADEIRO = sem arredondar;[precisão_triangulação]:3 ou mais = casas do euro no meio da conta|=CONVERTEREURO(100;"DEM";"EUR")
BIN2DEC|BINADEC|De binário para decimal.|núm:até 10 algarismos|=BINADEC(1100100)
BIN2HEX|BINAHEX|De binário para hexadecimal.|núm:até 10 algarismos;[casas]:quantas casas|=BINAHEX(11111011;4)
BIN2OCT|BINAOCT|De binário para octal.|núm:até 10 algarismos;[casas]:quantas casas|=BINAOCT(1001;3)
DEC2BIN|DECABIN|De decimal para binário.|núm:de -512 a 511;[casas]:quantas casas|=DECABIN(9;4)
DEC2HEX|DECAHEX|De decimal para hexadecimal.|núm:o número;[casas]:quantas casas|=DECAHEX(100;4)
DEC2OCT|DECAOCT|De decimal para octal.|núm:o número;[casas]:quantas casas|=DECAOCT(58;3)
HEX2BIN|HEXABIN|De hexadecimal para binário.|núm:até 10 algarismos;[casas]:quantas casas|=HEXABIN("F";8)
HEX2DEC|HEXADEC|De hexadecimal para decimal.|núm:até 10 algarismos|=HEXADEC("A5")
HEX2OCT|HEXAOCT|De hexadecimal para octal.|núm:até 10 algarismos;[casas]:quantas casas|=HEXAOCT("F";3)
OCT2BIN|OCTABIN|De octal para binário.|núm:até 10 algarismos;[casas]:quantas casas|=OCTABIN(3;3)
OCT2DEC|OCTADEC|De octal para decimal.|núm:até 10 algarismos|=OCTADEC(54)
OCT2HEX|OCTAHEX|De octal para hexadecimal.|núm:até 10 algarismos;[casas]:quantas casas|=OCTAHEX(100;4)
BITAND|BITAND|O E bit a bit.|núm1:o primeiro;núm2:o segundo|=BITAND(13;25)|13
BITOR|BITOR|O OU bit a bit.|núm1:o primeiro;núm2:o segundo|=BITOR(23;10)|13
BITXOR|BITXOR|O OU exclusivo bit a bit.|núm1:o primeiro;núm2:o segundo|=BITXOR(5;3)|13
BITLSHIFT|DESLOCESQBIT|Anda os bits para a esquerda.|núm:o número;valor_deslocamento:quantas casas|=DESLOCESQBIT(4;2)|13
BITRSHIFT|DESLOCDIRBIT|Anda os bits para a direita.|núm:o número;valor_deslocamento:quantas casas|=DESLOCDIRBIT(13;2)|13
DELTA|DELTA|1 se os dois números forem iguais, 0 se não.|núm1:o primeiro;[núm2]:o segundo (0 se faltar)|=DELTA(A2;B2)
GESTEP|DEGRAU|1 se o número chegar ao limite, 0 se não.|núm:o número;[passo]:o limite (0 se faltar)|=DEGRAU(B2;10)
ERF|FUNERRO|A função de erro.|limite_inferior:de;[limite_superior]:até|=FUNERRO(0,745)
ERF.PRECISE|FUNERRO.PRECISO|A função de erro, de 0 até x.|x:o valor|=FUNERRO.PRECISO(1)|10
ERFC|FUNERROCOMPL|O complemento da função de erro.|x:o valor|=FUNERROCOMPL(1)
ERFC.PRECISE|FUNERROCOMPL.PRECISO|O complemento da função de erro.|x:o valor|=FUNERROCOMPL.PRECISO(1)|10
BESSELJ|BESSELJ|A função de Bessel Jn(x).|x:o valor;n:a ordem|=BESSELJ(1,9;2)
BESSELY|BESSELY|A função de Bessel Yn(x).|x:o valor;n:a ordem|=BESSELY(2,5;1)
BESSELI|BESSELI|A função de Bessel modificada In(x).|x:o valor;n:a ordem|=BESSELI(1,5;1)
BESSELK|BESSELK|A função de Bessel modificada Kn(x).|x:o valor;n:a ordem|=BESSELK(1,5;1)
COMPLEX|COMPLEXO|Monta um número complexo.|núm_real:a parte real;i_núm:a parte imaginária;[sufixo]:"i" ou "j"|=COMPLEXO(3;4)
IMREAL|IMREAL|A parte real de um número complexo.|inúm:ex. "3+4i"|=IMREAL("3+4i")
IMAGINARY|IMAGINÁRIO|A parte imaginária de um número complexo.|inúm:ex. "3+4i"|=IMAGINÁRIO("3+4i")
IMABS|IMABS|O tamanho (módulo) de um número complexo.|inúm:ex. "3+4i"|=IMABS("3+4i")
IMARGUMENT|IMARG|O ângulo de um número complexo, em radianos.|inúm:ex. "3+4i"|=IMARG("3+4i")
IMCONJUGATE|IMCONJ|O conjugado de um número complexo.|inúm:ex. "3+4i"|=IMCONJ("3+4i")
IMSUM|IMSOMA|Soma números complexos.|inúm1:o primeiro ou a faixa;[inúm2]...:mais números|=IMSOMA("3+4i";"5-3i")
IMSUB|IMSUBTR|Subtrai números complexos.|inúm1:o primeiro;inúm2:o que tirar|=IMSUBTR("13+4i";"5+3i")
IMPRODUCT|IMPROD|Multiplica números complexos.|inúm1:o primeiro ou a faixa;[inúm2]...:mais números|=IMPROD("3+4i";"5-3i")
IMDIV|IMDIV|Divide números complexos.|inúm1:o de cima;inúm2:o de baixo|=IMDIV("-238+240i";"10+24i")
IMPOWER|IMPOT|Eleva um número complexo a uma potência.|inúm:o número;núm:a potência|=IMPOT("2+3i";3)
IMSQRT|IMRAIZ|A raiz quadrada de um número complexo.|inúm:o número|=IMRAIZ("1+i")
IMEXP|IMEXP|O número e elevado a um número complexo.|inúm:o número|=IMEXP("1+i")
IMLN|IMLN|O logaritmo natural de um número complexo.|inúm:o número|=IMLN("3+4i")
IMLOG10|IMLOG10|O logaritmo na base 10 de um número complexo.|inúm:o número|=IMLOG10("3+4i")
IMLOG2|IMLOG2|O logaritmo na base 2 de um número complexo.|inúm:o número|=IMLOG2("3+4i")
IMSIN|IMSENO|O seno de um número complexo.|inúm:o número|=IMSENO("4+3i")
IMCOS|IMCOS|O cosseno de um número complexo.|inúm:o número|=IMCOS("1+i")
IMTAN|IMTAN|A tangente de um número complexo.|inúm:o número|=IMTAN("4+3i")|13
IMSINH|IMSENH|O seno hiperbólico de um número complexo.|inúm:o número|=IMSENH("4+3i")|13
IMCOSH|IMCOSH|O cosseno hiperbólico de um número complexo.|inúm:o número|=IMCOSH("4+3i")|13
IMSEC|IMSEC|A secante de um número complexo.|inúm:o número|=IMSEC("4+3i")|13
IMSECH|IMSECH|A secante hiperbólica de um número complexo.|inúm:o número|=IMSECH("4+3i")|13
IMCSC|IMCOSEC|A cossecante de um número complexo.|inúm:o número|=IMCOSEC("4+3i")|13
IMCSCH|IMCOSECH|A cossecante hiperbólica de um número complexo.|inúm:o número|=IMCOSECH("4+3i")|13
IMCOT|IMCOT|A cotangente de um número complexo.|inúm:o número|=IMCOT("4+3i")|13`,
};
const BD = 'banco_dados:a tabela com os títulos;campo:o título da coluna, entre aspas;critérios:a faixa com o título e a condição embaixo';
L.bd = [['DSUM', 'BDSOMA', 'Soma uma coluna da tabela, só das linhas que atendem aos critérios.'], ['DAVERAGE', 'BDMÉDIA', 'A média de uma coluna, só das linhas que atendem.'], ['DCOUNT', 'BDCONTAR', 'Conta os números de uma coluna, só das linhas que atendem.'], ['DCOUNTA', 'BDCONTARA', 'Conta o que não está vazio, só das linhas que atendem.'], ['DGET', 'BDEXTRAIR', 'O valor da única linha que atende (erro se houver mais de uma).'], ['DMAX', 'BDMÁX', 'O maior valor das linhas que atendem.'], ['DMIN', 'BDMÍN', 'O menor valor das linhas que atendem.'], ['DPRODUCT', 'BDMULTIPL', 'Multiplica os valores das linhas que atendem.'], ['DSTDEV', 'BDEST', 'Desvio padrão (amostra) das linhas que atendem.'], ['DSTDEVP', 'BDDESVPA', 'Desvio padrão (população) das linhas que atendem.'], ['DVAR', 'BDVAREST', 'Variância (amostra) das linhas que atendem.'], ['DVARP', 'BDVARP', 'Variância (população) das linhas que atendem.']].map(([e, p, d]) => `${e}|${p}|${d}|${BD}|=${p}(A1:D30;"Peso";F1:F2)`).join('\n');

/** [en, pt, categoria, o que faz, [args], exemplo, extra] para o F() do nomesFuncoes.js */
export const MAIS = Object.entries(L).flatMap(([cat, t]) => t.trim().split('\n').map((l) => { const [en, pt, d, a, ex, v, vol] = l.split('|'); return [en, pt, cat, d, a ? a.split(';').map((x) => { const i = x.indexOf(':'); return x.slice(0, i) + '|' + x.slice(i + 1); }) : [], ex, { ...(v === '21' || v === '19' || v === '24' ? { v } : {}), ...(vol ? { vol: true } : {}) }]; }));
/** outros nomes que também valem (jeitos novos e antigos de escrever) */
export const APELIDOS_MAIS = { TESTEREGEX: 'REGEXTEST', TESTREGEX: 'REGEXTEST', 'REGEX.TESTAR': 'REGEXTEST', REGEXTESTE: 'REGEXTEST', EXTRAIRREGEX: 'REGEXEXTRACT', REGEXEXTRAIR: 'REGEXEXTRACT', 'REGEX.EXTRAIR': 'REGEXEXTRACT', SUBSTITUIRREGEX: 'REGEXREPLACE', REGEXSUBSTITUIR: 'REGEXREPLACE', 'REGEX.SUBSTITUIR': 'REGEXREPLACE', DINAMIZARPOR: 'PIVOTBY', PIVOTARPOR: 'PIVOTBY', 'SOMASEQUÊNCIA': 'SERIESSUM', TOMAR: 'TAKE', MAPA: 'MAP', MAPEAR: 'MAP', REDUZIR: 'REDUCE', PORLINHA: 'BYROW', PORCOLUNA: 'BYCOL', CRIARMATRIZ: 'MAKEARRAY', 'ÉÍMPAR': 'ISODD', 'ÁRABE': 'ARABIC', 'COVARIÂNCIA.P': 'COVARIANCE.P', 'COVARIÂNCIA.S': 'COVARIANCE.S', ORGANIZARCOLS: 'WRAPCOLS', ORGANIZARLINS: 'WRAPROWS', PARALINHA: 'TOROW', PERMUTAR: 'PERMUT', 'ARRED.MULT': 'MROUND', 'ANO.FRAÇÃO': 'YEARFRAC', 'ÉNÃOTEXTO': 'ISNONTEXT', 'ORDEM.MED': 'RANK.AVG', FIXO: 'FIXED', JIS: 'DBCS', FI: 'PHI' };
