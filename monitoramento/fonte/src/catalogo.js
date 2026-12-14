/* ===== catalogo.js ===== */
/* Monitoramento · catalogo.js — v0.6.13: catálogo de pragas por cultura (perenes e anuais), para cadastrar com um toque.
   Montado em 29/11/2026 a partir de publicações da Embrapa (uma por cultura, link em `fonte`). Os nomes científicos foram
   conferidos com essa literatura, mas a lista é um ponto de partida: o agrônomo confirma o que fica e define os limites.
   Cada praga entra com UM indicador de presença e SEM limite: é contada na visita, mas não pinta o mapa até ter Controle e
   Dano (regra C8). Inimigo natural não pinta nunca (C10). Sem fotos: o dono coloca as dele.
   Prefixo: Catalogo. */
const Catalogo = (function () {
  const CAT = { I: 'Inseto', A: 'Ácaro', D: 'Doença', N: 'Nematoide', E: 'Inimigo natural' };
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const EMB = 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/', ALI = 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/';
  /* pragas que aparecem em várias culturas: o mesmo nome em todas, para virar um cadastro só */
  const MOSCA_BRANCA = ['Mosca-branca', 'Bemisia tabaci', 'I'], ACARO_RAJADO = ['Ácaro-rajado', 'Tetranychus urticae', 'A'], ACARO_BRANCO = ['Ácaro-branco', 'Polyphagotarsonemus latus', 'A'],
    PULGAO_ALG = ['Pulgão-do-algodoeiro', 'Aphis gossypii', 'I'], PULGAO_VERDE = ['Pulgão-verde', 'Myzus persicae', 'I'], MEDITERRANEO = ['Mosca-do-mediterrâneo', 'Ceratitis capitata', 'I'],
    ANASTREPHA = ['Mosca-das-frutas', 'Anastrepha spp.', 'I'], GALHAS = ['Nematoide-das-galhas', 'Meloidogyne spp.', 'N'], ANTRAC = ['Antracnose', 'Colletotrichum gloeosporioides', 'D'],
    VAQUINHA = ['Vaquinha (larva-alfinete)', 'Diabrotica speciosa', 'I'], ELASMO = ['Lagarta-elasmo', 'Elasmopalpus lignosellus', 'I'], ROSCA = ['Lagarta-rosca', 'Agrotis ipsilon', 'I'],
    CARTUCHO = ['Lagarta-do-cartucho', 'Spodoptera frugiperda', 'I'], HELICO = ['Helicoverpa', 'Helicoverpa armigera', 'I'], MINADORA = ['Mosca-minadora', 'Liriomyza sativae', 'I'],
    TRIPES_F = ['Tripes', 'Frankliniella schultzei', 'I'], TRIPES_P = ['Tripes-do-melão', 'Thrips palmi', 'I'], TRIPES_V = ['Tripes-do-cinturão-vermelho', 'Selenothrips rubrocinctus', 'I'],
    LASIO = ['Morte-descendente (resinose)', 'Lasiodiplodia theobromae', 'D'], CIGARRINHA = ['Cigarrinha-verde', 'Empoasca kraemeri', 'I'], ORTEZIA = ['Ortézia (cochonilha)', 'Praelongorthezia praelonga', 'I'],
    MANDAROVA = ['Mandarová', 'Erinnyis ello', 'I'], BROCA_CANA = ['Broca-da-cana', 'Diatraea saccharalis', 'I'], NEZARA = ['Percevejo-verde', 'Nezara viridula', 'I'],
    BROCA_GIGANTE = ['Broca-gigante', 'Telchin licus', 'I'], MACROPH = ['Podridão-cinzenta-do-caule', 'Macrophomina phaseolina', 'D'], MOFO_BRANCO = ['Mofo-branco', 'Sclerotinia sclerotiorum', 'D'],
    PERC_BARRIGA = ['Percevejo-barriga-verde', 'Dichelops melacanthus', 'I'], DIAPHANIA_N = ['Broca-das-cucurbitáceas', 'Diaphania nitidalis', 'I'], DIAPHANIA_H = ['Lagarta-das-folhas-das-cucurbitáceas', 'Diaphania hyalinata', 'I'],
    OIDIO_CUC = ['Oídio', 'Podosphaera xanthii', 'D'], MILDIO_CUC = ['Míldio', 'Pseudoperonospora cubensis', 'D'], GOMOSO = ['Crestamento-gomoso', 'Didymella bryoniae', 'D'], MANCHA_AQUOSA = ['Mancha-aquosa', 'Acidovorax citrulli', 'D'],
    BROCA_PEQ = ['Broca-pequena-do-fruto', 'Neoleucinodes elegantalis', 'I'], PERC_VERMELHO = ['Percevejo-vermelho', 'Crinocerus sanctus', 'I'];
  /* [cultura, tipo, título da fonte, link, [[nome, científico, categoria]...]]; tipo: perene, anual ou geral */
  const LISTA = [
    ['Abacaxi', 'perene', 'Embrapa · Manejo integrado de pragas e doenças do abacaxi', ALI + '1028854/1/ManejoIntegradoPragas.pdf', [
      ['Broca-do-fruto', 'Strymon megarus', 'I'], ['Cochonilha-do-abacaxi', 'Dysmicoccus brevipes', 'I'], ['Ácaro-alaranjado', 'Dolichotetranychus floridanus', 'A'], ['Percevejo-do-abacaxizeiro', 'Thlastocoris laetus', 'I'],
      ['Fusariose', 'Fusarium guttiforme', 'D'], ['Podridão-do-olho', 'Phytophthora nicotianae var. parasitica', 'D'], ['Murcha associada à cochonilha', 'Pineapple mealybug wilt-associated virus', 'D'], ['Podridão-negra', 'Thielaviopsis paradoxa', 'D'], GALHAS]],
    ['Acerola', 'perene', 'Embrapa Meio-Norte · Ocorrências fitossanitárias da aceroleira', EMB + '1131602/1/Folder-Ocorrecias-fitossanitarias-.pdf', [
      ['Pulgão-da-acerola', 'Aphis spp. e Toxoptera spp.', 'I'], ORTEZIA, ['Membracídeo (carneirinho)', 'Membracis foliata', 'I'], ['Cigarrinha-da-acerola', 'Aethalion reticulatum', 'I'], ['Bicudo-da-acerola', 'Anthonomus tomentosus', 'I'],
      MEDITERRANEO, ANASTREPHA, TRIPES_V, ANTRAC, ['Cercosporiose-da-acerola', 'Cercospora bunchosiae', 'D'], GALHAS]],
    ['Banana', 'perene', 'Embrapa · Manual de identificação de doenças e pragas da bananeira', EMB + '1055945/1/35822-p77.pdf', [
      ['Broca-do-rizoma (moleque)', 'Cosmopolites sordidus', 'I'], ['Tripes-da-ferrugem', 'Chaetanaphothrips signipennis', 'I'], ['Tripes-da-erupção', 'Frankliniella spp.', 'I'], ['Traça-da-bananeira', 'Opogona sacchari', 'I'],
      ['Lagarta-desfolhadora', 'Caligo spp.', 'I'], ['Pulgão-da-bananeira', 'Pentalonia nigronervosa', 'I'], BROCA_GIGANTE, ['Sigatoka-amarela', 'Pseudocercospora musae', 'D'], ['Sigatoka-negra', 'Pseudocercospora fijiensis', 'D'],
      ['Mal-do-panamá', 'Fusarium oxysporum f. sp. cubense', 'D'], ['Moko', 'Ralstonia solanacearum raça 2', 'D'], ['Antracnose-da-banana', 'Colletotrichum musae', 'D'], ['Nematoide-cavernícola', 'Radopholus similis', 'N']]],
    ['Café', 'perene', 'Embrapa Café · Manejo integrado de pragas', 'https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1167902/1/Circular-Tecnica-8-Manejo-integrado-de-pragas.pdf', [
      ['Broca-do-café', 'Hypothenemus hampei', 'I'], ['Bicho-mineiro', 'Leucoptera coffeella', 'I'], ['Ácaro-vermelho-do-cafeeiro', 'Oligonychus ilicis', 'A'], ['Ácaro-da-mancha-anular', 'Brevipalpus phoenicis', 'A'],
      ['Cochonilha-farinhenta', 'Planococcus spp. e Dysmicoccus spp.', 'I'], ['Cigarra-do-cafeeiro', 'Quesada gigas', 'I'], ['Lagarta-dos-cafezais', 'Eacles imperialis', 'I'],
      ['Ferrugem-do-cafeeiro', 'Hemileia vastatrix', 'D'], ['Cercosporiose-do-cafeeiro', 'Cercospora coffeicola', 'D'], ['Mancha-de-phoma', 'Phoma spp.', 'D'], ['Mancha-aureolada', 'Pseudomonas syringae pv. garcae', 'D'], GALHAS]],
    ['Caju', 'perene', 'Embrapa Agroindústria Tropical · Monitoramento de pragas na cultura do cajueiro', EMB + '427039/1/Dc048.pdf', [
      ['Broca-das-pontas', 'Anthistarcha binocularis', 'I'], ['Traça-da-castanha', 'Anacampsis phytomiella', 'I'], TRIPES_V, ['Mosca-branca-do-cajueiro', 'Aleurodicus cocois', 'I'], ['Lagarta-saia-justa', 'Cicinnus callipius', 'I'],
      PULGAO_ALG, PERC_VERMELHO, ANTRAC, ['Oídio-do-cajueiro', 'Pseudoidium anacardii', 'D'], ['Mofo-preto', 'Pilgeriella anacardii', 'D'], LASIO, ['Mancha-angular', 'Septoria anacardii', 'D']]],
    ['Citros', 'perene', 'Embrapa Tabuleiros Costeiros · Principais pragas dos citros (BA e SE)', 'https://www.infoteca.cnptia.embrapa.br/bitstream/doc/1009290/1/CaracteristicasemedidasCot142.pdf', [
      ['Ácaro-da-leprose', 'Brevipalpus yothersi', 'A'], ['Ácaro-da-falsa-ferrugem', 'Phyllocoptruta oleivora', 'A'], ['Minador-dos-citros', 'Phyllocnistis citrella', 'I'], ['Psilídeo-dos-citros', 'Diaphorina citri', 'I'],
      ORTEZIA, ['Mosca-negra-dos-citros', 'Aleurocanthus woglumi', 'I'], ['Pulgão-preto-dos-citros', 'Toxoptera citricida', 'I'], ['Bicho-furão', 'Gymnandrosoma aurantianum', 'I'], ANASTREPHA, MEDITERRANEO,
      ['Greening (HLB)', 'Candidatus Liberibacter spp.', 'D'], ['Cancro-cítrico', 'Xanthomonas citri subsp. citri', 'D'], ['Clorose-variegada (CVC)', 'Xylella fastidiosa', 'D'], ['Leprose', 'Citrus leprosis virus', 'D'],
      ['Verrugose-dos-citros', 'Elsinoë fawcettii', 'D'], ['Pinta-preta', 'Phyllosticta citricarpa', 'D'], ['Gomose', 'Phytophthora spp.', 'D'], ['Nematoide-dos-citros', 'Tylenchulus semipenetrans', 'N']]],
    ['Coco', 'perene', 'Embrapa · Coco: o produtor pergunta, a Embrapa responde (Pragas)', EMB + '1106575/1/5.Pragas.pdf', [
      ['Ácaro-da-necrose', 'Aceria guerreronis', 'A'], ['Ácaro-da-mancha-anelar', 'Amrineus cocofolius', 'A'], ['Broca-do-olho', 'Rhynchophorus palmarum', 'I'], ['Pulgão-preto-do-coqueiro', 'Cerataphis lataniae', 'I'],
      ['Cochonilha-transparente', 'Aspidiotus destructor', 'I'], ['Mosca-branca-do-coqueiro', 'Aleurodicus pseudugesii', 'I'], ['Lagarta-das-folhas-do-coqueiro', 'Brassolis sophorae', 'I'], ['Broca-do-pedúnculo-floral', 'Homalinotus coriaceus', 'I'],
      ['Traça-das-flores', 'Hyalospila ptychis', 'I'], ['Barata-do-coqueiro', 'Coraliomela brunnea', 'I'], ['Broca-do-estipe', 'Rhinostomus barbirostris', 'I'], ['Broca-da-ráquis-foliar', 'Amerrhinus ynca', 'I'],
      ['Lixa-pequena', 'Camarotella torrendiella', 'D'], ['Lixa-grande', 'Camarotella acrocomiae', 'D'], ['Queima-das-folhas', 'Lasiodiplodia theobromae', 'D'], ['Resinose-do-coqueiro', 'Thielaviopsis paradoxa', 'D'], ['Anel-vermelho', 'Bursaphelenchus cocophilus', 'N']]],
    ['Goiaba', 'perene', 'Embrapa · Goiaba Fitossanidade (Pragas)', EMB + '150645/1/Pragas..pdf', [
      ANASTREPHA, MEDITERRANEO, ['Gorgulho-da-goiaba', 'Conotrachelus psidii', 'I'], ['Psilídeo-da-goiabeira', 'Triozoida limbata', 'I'], ['Besouro-amarelo', 'Costalimaita ferruginea', 'I'], ['Broca-da-goiabeira', 'Timocratica albella', 'I'],
      ['Percevejo (Holymenia)', 'Holymenia clavigera', 'I'], ['Cochonilha-da-goiabeira', 'Capulinia linarosae', 'I'], ['Ferrugem-da-goiabeira', 'Austropuccinia psidii', 'D'], ANTRAC, ['Bacteriose (seca-dos-ponteiros)', 'Erwinia psidii', 'D'],
      ['Nematoide-da-goiabeira', 'Meloidogyne enterolobii', 'N']]],
    ['Mamão', 'perene', 'Embrapa · A cultura do mamoeiro (Pragas)', EMB + '1136666/1/A-CULTURA-MAMOEIRO-p-309-339-1.pdf', [
      ACARO_BRANCO, ACARO_RAJADO, ['Cochonilha-do-tronco-e-do-fruto', 'Aonidiella comperei', 'I'], ['Broca-do-caule-do-mamoeiro', 'Pseudopiazurus papayanus', 'I'], MANDAROVA, ['Mosca-branca-do-mamoeiro', 'Trialeurodes variabilis', 'I'],
      ['Cigarrinha-verde-do-mamoeiro', 'Empoasca spp.', 'I'], PULGAO_ALG, MEDITERRANEO, ['Varíola (pinta-preta)', 'Asperisporium caricae', 'D'], ANTRAC, ['Oídio-do-mamoeiro', 'Oidium caricae', 'D'],
      ['Mosaico (mancha-anelar)', 'Papaya ringspot virus', 'D'], ['Meleira', 'Papaya meleira virus', 'D'], ['Podridão-do-pé', 'Phytophthora palmivora', 'D'], ['Tombamento', 'Pythium spp. e Rhizoctonia solani', 'D'], GALHAS]],
    ['Manga', 'perene', 'Embrapa Semiárido · Manejo integrado de pragas da mangueira', ALI + '156389/1/OPB136.pdf', [
      ['Mosca-das-frutas-da-manga', 'Anastrepha obliqua', 'I'], MEDITERRANEO, TRIPES_V, ['Cochonilha-branca-da-mangueira', 'Aulacaspis tubercularis', 'I'], ['Ácaro-da-malformação', 'Aceria mangiferae', 'A'], ['Ácaro-vermelho-da-mangueira', 'Oligonychus punicae', 'A'],
      ['Mosquinha-da-manga', 'Erosomyia mangiferae', 'I'], ['Broca-da-mangueira', 'Hypocryphalus mangiferae', 'I'], ['Oídio-da-mangueira', 'Oidium mangiferae', 'D'], ANTRAC, ['Seca-da-mangueira', 'Ceratocystis fimbriata', 'D'],
      ['Malformação', 'Fusarium mangiferae', 'D'], LASIO, ['Mancha-angular-da-mangueira', 'Xanthomonas citri pv. mangiferaeindicae', 'D']]],
    ['Maracujá', 'perene', 'Embrapa · Guia de identificação e controle de pragas do maracujazeiro', ALI + '1084614/1/CartilhaGuiadeidentificacaoecontroledepragasnaculturadomaracujazeiro.pdf', [
      ['Lagarta-do-maracujazeiro', 'Dione juno juno', 'I'], ['Lagarta-do-maracujá (Agraulis)', 'Agraulis vanillae vanillae', 'I'], ['Percevejo-do-maracujá', 'Diactor bilineatus', 'I'], ['Percevejo (Holymenia)', 'Holymenia clavigera', 'I'],
      ['Broca-da-haste', 'Philonis spp.', 'I'], ['Mosca-do-botão-floral', 'Dasiops inedulis', 'I'], ANASTREPHA, ['Abelha-irapuá', 'Trigona spinipes', 'I'], ['Verrugose-do-maracujá', 'Cladosporium herbarum', 'D'], ANTRAC,
      ['Bacteriose-do-maracujá', 'Xanthomonas axonopodis pv. passiflorae', 'D'], ['Endurecimento-dos-frutos (virose)', 'Cowpea aphid-borne mosaic virus', 'D'], ['Fusariose (murcha)', 'Fusarium oxysporum f. sp. passiflorae', 'D'], GALHAS]],
    ['Uva', 'perene', 'Embrapa Semiárido · Pragas e alternativas de controle (videira)', EMB + '513977/1/PragaseAlternativasdeControle.pdf', [
      ACARO_BRANCO, ACARO_RAJADO, ['Tripes-da-videira', 'Frankliniella spp.', 'I'], ['Traça-dos-cachos', 'Cryptoblabes gnidiella', 'I'], MOSCA_BRANCA, ['Cochonilha-farinhenta-da-videira', 'Planococcus citri', 'I'],
      ['Cochonilha-rosada', 'Maconellicoccus hirsutus', 'I'], ['Pérola-da-terra', 'Eurhizococcus brasiliensis', 'I'], MEDITERRANEO, ['Broca-dos-ramos', 'Paramadarus complexus', 'I'], ['Míldio-da-videira', 'Plasmopara viticola', 'D'],
      ['Oídio-da-videira', 'Erysiphe necator', 'D'], ['Antracnose-da-videira', 'Elsinoë ampelina', 'D'], ['Cancro-bacteriano', 'Xanthomonas campestris pv. viticola', 'D'], ['Podridão-cinzenta', 'Botrytis cinerea', 'D'], ['Ferrugem-da-videira', 'Phakopsora euvitis', 'D']]],
    ['Algodão', 'anual', 'Embrapa Algodão · Sugestões técnicas para o manejo integrado de pragas do algodoeiro', EMB + '985506/1/Folder2013.pdf', [
      ['Bicudo-do-algodoeiro', 'Anthonomus grandis', 'I'], ['Curuquerê-do-algodoeiro', 'Alabama argillacea', 'I'], PULGAO_ALG, MOSCA_BRANCA, ['Lagarta-rosada', 'Pectinophora gossypiella', 'I'], ['Lagarta-das-maçãs', 'Chloridea virescens', 'I'],
      HELICO, CARTUCHO, ACARO_RAJADO, ACARO_BRANCO, ['Percevejo-manchador', 'Dysdercus spp.', 'I'], ['Broca-da-raiz', 'Eutinobothrus brasiliensis', 'I'], TRIPES_F, ['Mancha-de-ramulária', 'Ramulariopsis gossypii', 'D'],
      ['Doença-azul', 'Cotton leafroll dwarf virus', 'D'], ['Murcha-de-fusário', 'Fusarium oxysporum f. sp. vasinfectum', 'D'], ['Nematoide-das-galhas-do-algodoeiro', 'Meloidogyne incognita', 'N'], ['Nematoide-reniforme', 'Rotylenchulus reniformis', 'N']]],
    ['Cana-de-açúcar', 'anual', 'Embrapa · Sistema de produção da cana-de-açúcar (Bioecologia e manejo de pragas)', EMB + '1076617/1/SistemadeProducao23Incluido4.pdf', [
      BROCA_CANA, ['Cigarrinha-das-raízes', 'Mahanarva fimbriolata', 'I'], ['Cigarrinha-da-folha', 'Mahanarva posticata', 'I'], ['Bicudo-da-cana', 'Sphenophorus levis', 'I'], BROCA_GIGANTE, ['Migdolus', 'Migdolus fryanus', 'I'],
      ['Pulgão-amarelo', 'Sipha flava', 'I'], ELASMO, ['Ferrugem-marrom', 'Puccinia melanocephala', 'D'], ['Ferrugem-alaranjada', 'Puccinia kuehnii', 'D'], ['Carvão', 'Sporisorium scitamineum', 'D'], ['Escaldadura-das-folhas', 'Xanthomonas albilineans', 'D'],
      ['Raquitismo-da-soqueira', 'Leifsonia xyli subsp. xyli', 'D'], ['Podridão-vermelha', 'Colletotrichum falcatum', 'D'], ['Nematoide-das-lesões (P. zeae)', 'Pratylenchus zeae', 'N']]],
    ['Cebola', 'anual', 'Embrapa Hortaliças · Reconhecimento e controle de pragas da cebola', EMB + '941591/1/ct1101.pdf', [
      ['Tripes-da-cebola', 'Thrips tabaci', 'I'], ['Mosca-minadora (riscador)', 'Liriomyza trifolii', 'I'], ['Lagarta-da-espiga', 'Helicoverpa zea', 'I'], ROSCA, ['Larva-arame', 'Conoderus spp.', 'I'], ['Ácaro-da-cebola', 'Aceria tulipae', 'A'],
      ['Mancha-púrpura', 'Alternaria porri', 'D'], ['Míldio-da-cebola', 'Peronospora destructor', 'D'], ['Mal-de-sete-voltas', 'Colletotrichum gloeosporioides', 'D'], ['Raiz-rosada', 'Setophoma terrestris', 'D'], ['Podridão-branca', 'Stromatinia cepivora', 'D']]],
    ['Feijão', 'anual', 'Embrapa Arroz e Feijão · Manejo integrado de pragas do feijoeiro-comum', EMB + '1131913/1/ci-tec-93.pdf', [
      MOSCA_BRANCA, VAQUINHA, ['Vaquinha-preta-e-amarela', 'Cerotoma arcuata', 'I'], CIGARRINHA, ELASMO, ROSCA, CARTUCHO, ['Lagarta-das-vagens (Maruca)', 'Maruca vitrata', 'I'], ACARO_BRANCO, ['Caruncho-do-feijão', 'Zabrotes subfasciatus', 'I'],
      ['Caruncho (Acanthoscelides)', 'Acanthoscelides obtectus', 'I'], ['Mosaico-dourado', 'Bean golden mosaic virus', 'D'], ['Antracnose-do-feijoeiro', 'Colletotrichum lindemuthianum', 'D'], ['Mancha-angular-do-feijoeiro', 'Pseudocercospora griseola', 'D'],
      ['Ferrugem-do-feijoeiro', 'Uromyces appendiculatus', 'D'], ['Crestamento-bacteriano', 'Xanthomonas axonopodis pv. phaseoli', 'D'], MOFO_BRANCO]],
    ['Feijão-caupi', 'anual', 'Embrapa Meio-Norte · Guia prático das principais pragas do feijão-caupi', EMB + '1114699/1/Doc260GuiaPraticoPragasFeijaoCaupiAINFO1.pdf', [
      ELASMO, VAQUINHA, ['Vaquinha-preta-e-amarela', 'Cerotoma arcuata', 'I'], ['Pulgão-preto', 'Aphis craccivora', 'I'], CIGARRINHA, MOSCA_BRANCA, MINADORA, TRIPES_F, ['Lagarta-das-vagens (Etiella)', 'Etiella zinckenella', 'I'],
      ['Manhoso', 'Chalcodermus bimaculatus', 'I'], PERC_VERMELHO, NEZARA, ['Caruncho-do-caupi', 'Callosobruchus maculatus', 'I'], ['Mosaico-transmitido-por-pulgão', 'Cowpea aphid-borne mosaic virus', 'D'],
      ['Mosaico-severo', 'Cowpea severe mosaic virus', 'D'], ['Mela', 'Rhizoctonia solani', 'D'], ['Oídio-do-caupi', 'Erysiphe polygoni', 'D'], MACROPH]],
    ['Mandioca', 'anual', 'Embrapa · Manejo das principais pragas da cultura da mandioca', ALI + '1056659/1/LVMandiocacap10.pdf', [
      MANDAROVA, ['Ácaro-verde-da-mandioca', 'Mononychellus tanajoa', 'A'], ['Mosca-branca-da-mandioca', 'Aleurothrixus aepim', 'I'], ['Mosca-branca (Bemisia tuberculata)', 'Bemisia tuberculata', 'I'], ['Percevejo-de-renda', 'Vatiga illudens', 'I'],
      ['Broca-do-caule', 'Sternocoelus spp.', 'I'], ['Cochonilha-da-mandioca', 'Phenacoccus herreni', 'I'], ['Cochonilha-das-raízes', 'Protortonia navesi', 'I'], ['Mosca-do-broto', 'Neosilba perezi', 'I'], ['Bacteriose-da-mandioca', 'Xanthomonas phaseoli pv. manihotis', 'D'],
      ['Podridão-radicular', 'Phytophthora spp.', 'D'], ['Superalongamento', 'Sphaceloma manihoticola', 'D'], ['Antracnose-da-mandioca', 'Colletotrichum gloeosporioides f. sp. manihotis', 'D']]],
    ['Melancia', 'anual', 'Embrapa Hortaliças · Pragas da melancia e seu controle', EMB + '886607/1/ct92.pdf', [
      PULGAO_ALG, PULGAO_VERDE, TRIPES_P, DIAPHANIA_N, DIAPHANIA_H, MOSCA_BRANCA, MINADORA, VAQUINHA, ACARO_RAJADO, OIDIO_CUC, MILDIO_CUC, GOMOSO, MANCHA_AQUOSA, ['Antracnose-das-cucurbitáceas', 'Colletotrichum orbiculare', 'D'],
      ['Mosaico (viroses)', 'Papaya ringspot virus tipo W e Zucchini yellow mosaic virus', 'D']]],
    ['Melão', 'anual', 'Embrapa Agroindústria Tropical · Manejo das principais pragas do meloeiro no Semiárido', EMB + '426400/1/Ci024.pdf', [
      MOSCA_BRANCA, MINADORA, PULGAO_ALG, DIAPHANIA_N, DIAPHANIA_H, TRIPES_P, ACARO_RAJADO, VAQUINHA, ['Mosca-das-cucurbitáceas', 'Anastrepha grandis', 'I'], OIDIO_CUC, MILDIO_CUC, GOMOSO, MANCHA_AQUOSA, MACROPH,
      ['Mosaico (viroses)', 'Papaya ringspot virus tipo W e Zucchini yellow mosaic virus', 'D'], GALHAS]],
    ['Milho', 'anual', 'Embrapa Milho e Sorgo · Manejo integrado de pragas na cultura do milho', EMB + '1017489/1/circ208.pdf', [
      CARTUCHO, ['Lagarta-da-espiga', 'Helicoverpa zea', 'I'], ELASMO, ROSCA, ['Cigarrinha-do-milho', 'Dalbulus maidis', 'I'], ['Pulgão-do-milho', 'Rhopalosiphum maidis', 'I'], PERC_BARRIGA, BROCA_CANA, ['Corós', 'Phyllophaga spp.', 'I'], VAQUINHA,
      ['Curuquerê-dos-capinzais', 'Mocis latipes', 'I'], ['Enfezamentos', 'Fitoplasma e Spiroplasma kunkelii', 'D'], ['Cercosporiose-do-milho', 'Cercospora zeae-maydis', 'D'], ['Ferrugem-polissora', 'Puccinia polysora', 'D'], ['Helmintosporiose', 'Exserohilum turcicum', 'D'],
      ['Mancha-branca', 'Pantoea ananatis', 'D']]],
    ['Pimentão', 'anual', 'Embrapa Hortaliças · Guia para identificação de pragas do pimentão', EMB + '1124198/1/DOC-176.pdf', [
      PULGAO_VERDE, PULGAO_ALG, TRIPES_F, TRIPES_P, MOSCA_BRANCA, ACARO_BRANCO, ACARO_RAJADO, BROCA_PEQ, ['Lagartas (Spodoptera)', 'Spodoptera spp.', 'I'], MINADORA, ['Antracnose-do-pimentão', 'Colletotrichum spp.', 'D'],
      ['Oídio-do-pimentão', 'Leveillula taurica', 'D'], ['Murcha-de-fitóftora', 'Phytophthora capsici', 'D'], ['Mancha-bacteriana', 'Xanthomonas spp.', 'D'], ['Viroses (mosaico e vira-cabeça)', 'Potyvirus e Tospovirus', 'D'], GALHAS]],
    ['Soja', 'anual', 'Embrapa Soja · Pragas da soja no Brasil e seu manejo integrado', EMB + '449719/1/ID6173.pdf', [
      ['Lagarta-da-soja', 'Anticarsia gemmatalis', 'I'], ['Lagarta-falsa-medideira', 'Chrysodeixis includens', 'I'], HELICO, ['Lagartas (Spodoptera)', 'Spodoptera spp.', 'I'], ['Percevejo-marrom', 'Euschistus heros', 'I'], NEZARA,
      ['Percevejo-verde-pequeno', 'Piezodorus guildinii', 'I'], PERC_BARRIGA, MOSCA_BRANCA, ['Ácaros-da-soja', 'Tetranychus spp.', 'A'], ['Tamanduá-da-soja', 'Sternechus subsignatus', 'I'], ELASMO, ['Ferrugem-asiática', 'Phakopsora pachyrhizi', 'D'],
      ['Antracnose-da-soja', 'Colletotrichum truncatum', 'D'], ['Mancha-alvo', 'Corynespora cassiicola', 'D'], MOFO_BRANCO, ['Oídio-da-soja', 'Erysiphe diffusa', 'D'], ['Nematoide-de-cisto', 'Heterodera glycines', 'N'], ['Nematoide-das-lesões (P. brachyurus)', 'Pratylenchus brachyurus', 'N']]],
    ['Tomate', 'anual', 'Embrapa Hortaliças · Guia para identificação de pragas do tomateiro', EMB + '1124115/1/DOC-175.pdf', [
      ['Traça-do-tomateiro', 'Tuta absoluta', 'I'], MOSCA_BRANCA, TRIPES_F, ['Mosca-minadora-do-tomateiro', 'Liriomyza spp.', 'I'], BROCA_PEQ, HELICO, PULGAO_VERDE, ['Pulgão-do-tomateiro', 'Macrosiphum euphorbiae', 'I'],
      ['Ácaro-do-bronzeamento', 'Aculops lycopersici', 'A'], ACARO_RAJADO, ROSCA, ['Requeima', 'Phytophthora infestans', 'D'], ['Pinta-preta-do-tomateiro', 'Alternaria spp.', 'D'], ['Septoriose', 'Septoria lycopersici', 'D'],
      ['Murcha-bacteriana', 'Ralstonia spp.', 'D'], ['Mancha-bacteriana', 'Xanthomonas spp.', 'D'], ['Geminivírus', 'Begomovirus', 'D'], ['Vira-cabeça', 'Tospovirus', 'D'], GALHAS]],
    ['Todas as culturas', 'geral', 'Embrapa · Manejo de pragas em hortaliças na transição agroecológica', EMB + '957535/1/ct119.pdf', [
      ['Formiga-cortadeira (saúva)', 'Atta spp. e Acromyrmex spp.', 'I'], ['Cupins', 'Isoptera', 'I'], ['Gafanhotos', 'Orthoptera (Acrididae)', 'I'], ['Cochonilhas (escamas)', 'Diaspididae e Coccidae', 'I']]],
    ['Inimigos naturais', 'geral', 'Embrapa · Manejo de pragas em hortaliças na transição agroecológica', EMB + '957535/1/ct119.pdf', [
      ['Joaninhas', 'Coccinellidae', 'E'], ['Crisopídeo (bicho-lixeiro)', 'Chrysoperla spp. e Ceraeochrysa spp.', 'E'], ['Sirfídeos', 'Syrphidae', 'E'], ['Percevejo predador (Orius)', 'Orius spp.', 'E'],
      ['Percevejo predador (Podisus)', 'Podisus nigrispinus', 'E'], ['Ácaros predadores', 'Phytoseiidae', 'E'], ['Tesourinha', 'Doru luteipes', 'E'], ['Vespinha parasitoide de ovos', 'Trichogramma spp.', 'E'],
      ['Vespinha parasitoide de pulgões', 'Aphidiinae', 'E'], ['Aranhas', 'Araneae', 'E']]]
  ];
  /* revisor I3 (b): o mesmo nome escrito de outro jeito (hífen ou espaço) e os nomes do dia a dia caem na cultura do catálogo */
  const SINONIMOS = { 'Citros': ['laranja', 'limao', 'tangerina', 'lima', 'lima acida', 'citrus'], 'Feijão-caupi': ['feijao de corda', 'caupi', 'feijao verde'], 'Cana-de-açúcar': ['cana'], 'Banana': ['bananeira'],
    'Coco': ['coqueiro'], 'Mamão': ['mamoeiro', 'papaya'], 'Manga': ['mangueira'], 'Goiaba': ['goiabeira'], 'Acerola': ['aceroleira'], 'Caju': ['cajueiro'], 'Maracujá': ['maracujazeiro'], 'Uva': ['videira'], 'Café': ['cafeeiro'], 'Tomate': ['tomateiro'], 'Feijão': ['feijao comum', 'feijoeiro'], 'Milho': ['milho verde'] };
  const ALIAS = {}; Object.keys(SINONIMOS).forEach(k => SINONIMOS[k].forEach(s => { ALIAS[s] = k; }));
  /* chave de comparação das culturas: sem acento, sem maiúscula, hífen = espaço, sinônimo = a cultura do catálogo */
  const canon = s => { const n = norm(s).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim(); return ALIAS[n] ? norm(ALIAS[n]).replace(/-/g, ' ') : n; };
  const CULTURAS = LISTA.map(c => ({ nome: c[0], tipo: c[1], fonte: { titulo: c[2], url: c[3] }, pragas: c[4].map(p => ({ nome: p[0], cientifico: p[1], categoria: CAT[p[2]] })) }));
  /* "Todas as culturas" e "Inimigos naturais" não são culturas: a praga deles vale para todas (sem lista de culturas) */
  const geral = c => c && c.tipo === 'geral';
  const cultura = nome => CULTURAS.find(c => canon(c.nome) === canon(nome)) || null;
  const nomesCulturas = () => CULTURAS.filter(c => !geral(c)).map(c => c.nome);
  /* a mesma praga no cadastro: o mesmo nome popular (a regra do cadastro: o nome não repete, ITEM 20). O mesmo fungo pode
     ter nomes de doença diferentes em cada cultura (ex.: Lasiodiplodia é resinose no caju e queima-das-folhas no coco). */
  const mesma = (p, q) => norm(p.nome) === norm(q.nome);
  const acha = (pragas, q) => (pragas || []).find(p => mesma(p, q)) || null;
  /* praga vale para a cultura: sem lista de culturas = vale para todas (os cadastros antigos continuam aparecendo) */
  const daCultura = (p, cult) => { const l = (p && p.culturas) || []; return !l.length || l.some(c => canon(c) === canon(cult)); };
  /* o cadastro já "tem" a praga do catálogo para esta cultura? */
  const jaTem = (pragas, q, cult) => { const p = acha(pragas, q); return !!p && (geral(cultura(cult)) || daCultura(p, cult)); };
  const indicadorPadrao = (id, cat) => ({ id: id + '_1', nome: cat === 'Doença' || cat === 'Nematoide' ? 'Plantas com sintoma' : cat === 'Inimigo natural' ? 'Plantas com o inimigo natural' : 'Plantas com a praga', tipo: 'presenca', mapa: cat !== 'Inimigo natural' });
  return { CULTURAS, CAT, norm, canon, geral, cultura, nomesCulturas, mesma, acha, daCultura, jaTem, indicadorPadrao };
})();
if (typeof module !== 'undefined') module.exports = Catalogo;

