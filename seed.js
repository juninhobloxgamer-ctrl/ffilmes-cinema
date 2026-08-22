const fs = require('fs');
const path = require('path');
const db = require('./database');

// ---------------------------------------------------------------
// CATALOGO: 100 filmes + 50 series
// (title, type, synopsis, year, genre, rating, duration)
// ---------------------------------------------------------------
const TITLES = [
  // ============================ FILMES (100) ============================
  { title: 'Titanic', type: 'movie', year: 1997, genre: 'Romance', rating: 7.9, duration: '3h 14min',
    synopsis: 'Jack e Rose se apaixonam a bordo do luxuoso navio Titanic, que afunda em sua viagem inaugural.' },
  { title: 'Matrix', type: 'movie', year: 1999, genre: 'Ficção Científica', rating: 8.7, duration: '2h 16min',
    synopsis: 'Um hacker descobre que a realidade é uma simulação criada por máquinas e se junta à resistência.' },
  { title: 'Vingadores: Ultimato', type: 'movie', year: 2019, genre: 'Ação', rating: 8.4, duration: '3h 1min',
    synopsis: 'Os heróis sobreviventes unem forças para reverter o estalo de Thanos e salvar o universo.' },
  { title: 'Batman: O Cavaleiro das Trevas', type: 'movie', year: 2008, genre: 'Ação', rating: 9, duration: '2h 32min',
    synopsis: 'Batman enfrenta o Coringa, um criminoso anárquico que quer mergulhar Gotham no caos.' },
  { title: 'Interestelar', type: 'movie', year: 2014, genre: 'Ficção Científica', rating: 8.7, duration: '2h 49min',
    synopsis: 'Um grupo de astronautas atravessa um buraco de minhoca em busca de um novo lar para a humanidade.' },
  { title: 'A Origem', type: 'movie', year: 2010, genre: 'Ficção Científica', rating: 8.8, duration: '2h 28min',
    synopsis: 'Um ladrão especializado em roubar segredos dos sonhos precisa plantar uma ideia na mente de um alvo.' },
  { title: 'Forrest Gump', type: 'movie', year: 1994, genre: 'Drama', rating: 8.8, duration: '2h 22min',
    synopsis: 'A jornada improvável de um homem simples pelos grandes momentos da história americana.' },
  { title: 'O Poderoso Chefão', type: 'movie', year: 1972, genre: 'Crime', rating: 9.2, duration: '2h 55min',
    synopsis: 'A saga da família Corleone e o peso do poder no submundo do crime em Nova York.' },
  { title: 'O Poderoso Chefão: Parte II', type: 'movie', year: 1974, genre: 'Crime', rating: 9, duration: '3h 22min',
    synopsis: 'Michael Corleone expande o império da família enquanto a origem de Vito é revelada.' },
  { title: 'Pulp Fiction', type: 'movie', year: 1994, genre: 'Crime', rating: 8.9, duration: '2h 34min',
    synopsis: 'Histórias entrelaçadas de criminosos, boxeadores e um caso perdido em Los Angeles.' },
  { title: 'Gladiador', type: 'movie', year: 2000, genre: 'Ação', rating: 8.5, duration: '2h 35min',
    synopsis: 'Um general romano traído vira gladiador e busca vingança contra o imperador Cômodo.' },
  { title: 'O Senhor dos Anéis: A Sociedade do Anel', type: 'movie', year: 2001, genre: 'Fantasia', rating: 8.9, duration: '2h 58min',
    synopsis: 'Frodo inicia a jornada para destruir o Um Anel e salvar a Terra-média da escuridão.' },
  { title: 'O Senhor dos Anéis: As Duas Torres', type: 'movie', year: 2002, genre: 'Fantasia', rating: 8.8, duration: '2h 59min',
    synopsis: 'A sociedade se divide enquanto a guerra contra Sauron se espalha pela Terra-média.' },
  { title: 'O Senhor dos Anéis: O Retorno do Rei', type: 'movie', year: 2003, genre: 'Fantasia', rating: 9, duration: '3h 21min',
    synopsis: 'A batalha final pela Terra-média decide o destino do Um Anel e de Frodo.' },
  { title: 'Harry Potter e a Pedra Filosofal', type: 'movie', year: 2001, genre: 'Fantasia', rating: 7.6, duration: '2h 32min',
    synopsis: 'Harry descobre que é bruxo e entra na escola de magia de Hogwarts.' },
  { title: 'Harry Potter e as Relíquias da Morte: Parte 2', type: 'movie', year: 2011, genre: 'Fantasia', rating: 8.1, duration: '2h 10min',
    synopsis: 'A batalha final entre Harry e Lord Voldemort decide o destino do mundo bruxo.' },
  { title: 'Star Wars: Uma Nova Esperança', type: 'movie', year: 1977, genre: 'Ficção Científica', rating: 8.6, duration: '2h 1min',
    synopsis: 'Luke Skywalker se junta à Aliança Rebelde para destruir a Estrela da Morte.' },
  { title: 'Star Wars: O Império Contra-Ataca', type: 'movie', year: 1980, genre: 'Ficção Científica', rating: 8.7, duration: '2h 4min',
    synopsis: 'O Império contra-ataca e Luke descobre a verdade sobre seu pai.' },
  { title: 'Jurassic Park', type: 'movie', year: 1993, genre: 'Aventura', rating: 8.2, duration: '2h 7min',
    synopsis: 'Dinossauros clonados escapam em um parque temático e transformam a visita em um pesadelo.' },
  { title: 'O Rei Leão', type: 'movie', year: 1994, genre: 'Animação', rating: 8.5, duration: '1h 28min',
    synopsis: 'O jovem leão Simba foge após a morte do pai e precisa reivindicar seu lugar no reino.' },
  { title: 'Toy Story', type: 'movie', year: 1995, genre: 'Animação', rating: 8.3, duration: '1h 21min',
    synopsis: 'Brinquedos ganham vida quando os humanos não estão por perto, e Woody precisa lidar com Buzz.' },
  { title: 'Shrek', type: 'movie', year: 2001, genre: 'Animação', rating: 7.9, duration: '1h 30min',
    synopsis: 'Um ogro mal-humorado parte em busca da princesa Fiona e acaba se apaixonando.' },
  { title: 'Procurando Nemo', type: 'movie', year: 2003, genre: 'Animação', rating: 8.2, duration: '1h 40min',
    synopsis: 'O peixe-palhaço Marlin atravessa o oceano para resgatar seu filho Nemo.' },
  { title: 'Frozen: Uma Aventura Congelante', type: 'movie', year: 2013, genre: 'Animação', rating: 7.4, duration: '1h 42min',
    synopsis: 'Elsa esconde seus poderes de gelo, e Anna parte para trazê-la de volta ao reino.' },
  { title: 'Avatar', type: 'movie', year: 2009, genre: 'Ficção Científica', rating: 7.9, duration: '2h 42min',
    synopsis: 'Um ex-fuzileiro é enviado a Pandora, onde precisa escolher entre a humanidade e o povo Na\'vi.' },
  { title: 'Oppenheimer', type: 'movie', year: 2023, genre: 'Drama', rating: 8.4, duration: '3h 0min',
    synopsis: 'A história do físico que liderou o projeto da bomba atômica e lidou com seu peso moral.' },
  { title: 'Barbie', type: 'movie', year: 2023, genre: 'Comédia', rating: 7, duration: '1h 54min',
    synopsis: 'Barbie sai do mundo cor-de-rosa e descobre o que é ser humana no mundo real.' },
  { title: 'Coringa', type: 'movie', year: 2019, genre: 'Drama', rating: 8.4, duration: '2h 2min',
    synopsis: 'A queda de um comediante fracassado que se transforma no vilão mais icônico de Gotham.' },
  { title: 'Homem-Aranha: Sem Volta Para Casa', type: 'movie', year: 2021, genre: 'Ação', rating: 8.2, duration: '2h 28min',
    synopsis: 'Peter Parker abre o multiverso e enfrenta vilões de outras realidades.' },
  { title: 'Duna', type: 'movie', year: 2021, genre: 'Ficção Científica', rating: 8, duration: '2h 35min',
    synopsis: 'Paul Atreides assume o destino do deserto de Arrakis, o planeta da especiaria.' },
  { title: '1917', type: 'movie', year: 2019, genre: 'Guerra', rating: 8.2, duration: '1h 59min',
    synopsis: 'Dois soldados britânicos cruzam o front em uma missão desesperada contra o tempo.' },
  { title: 'Parasita', type: 'movie', year: 2019, genre: 'Drama', rating: 8.5, duration: '2h 12min',
    synopsis: 'Uma família pobre se infiltra na casa de uma família rica, com consequências imprevisíveis.' },
  { title: 'De Volta para o Futuro', type: 'movie', year: 1985, genre: 'Ficção Científica', rating: 8.5, duration: '1h 56min',
    synopsis: 'Marty McFly viaja ao passado e precisa garantir que seus pais se apaixonem.' },
  { title: 'E.T. — O Extraterrestre', type: 'movie', year: 1982, genre: 'Ficção Científica', rating: 7.9, duration: '1h 55min',
    synopsis: 'Um garoto faz amizade com um alienígena perdido e tenta ajudá-lo a voltar para casa.' },
  { title: 'O Exterminador do Futuro 2', type: 'movie', year: 1991, genre: 'Ação', rating: 8.6, duration: '2h 17min',
    synopsis: 'Um cyborg é enviado do futuro para proteger o jovem John Connor.' },
  { title: 'O Silêncio dos Inocentes', type: 'movie', year: 1991, genre: 'Suspense', rating: 8.6, duration: '1h 58min',
    synopsis: 'A agente Clarice Starling busca a ajuda de Hannibal Lecter para caçar um serial killer.' },
  { title: 'Clube da Luta', type: 'movie', year: 1999, genre: 'Drama', rating: 8.8, duration: '2h 19min',
    synopsis: 'Um homem entediado cria um clube de luta secreto que cresce além do controle.' },
  { title: 'O Resgate do Soldado Ryan', type: 'movie', year: 1998, genre: 'Guerra', rating: 8.6, duration: '2h 49min',
    synopsis: 'Um pelotão é enviado para resgatar o soldado Ryan atrás das linhas inimigas.' },
  { title: 'A Lista de Schindler', type: 'movie', year: 1993, genre: 'Drama', rating: 9, duration: '3h 15min',
    synopsis: 'O empresário Oskar Schindler salva centenas de judeus durante o Holocausto.' },
  { title: 'Um Sonho de Liberdade', type: 'movie', year: 1994, genre: 'Drama', rating: 9.3, duration: '2h 22min',
    synopsis: 'Um banqueiro preso injustamente constrói uma amizade e um plano de fuga ao longo de décadas.' },
  { title: 'V de Vingança', type: 'movie', year: 2005, genre: 'Ação', rating: 8.2, duration: '2h 12min',
    synopsis: 'Um misterioso vigilante luta contra um governo totalitário em uma Londres distópica.' },
  { title: 'Mad Max: Estrada da Fúria', type: 'movie', year: 2015, genre: 'Ação', rating: 8.1, duration: '2h 0min',
    synopsis: 'Em um deserto pós-apocalíptico, Max ajuda Furiosa a fugir com as esposas de Immortan Joe.' },
  { title: 'John Wick', type: 'movie', year: 2014, genre: 'Ação', rating: 7.4, duration: '1h 41min',
    synopsis: 'Um assassino aposentado volta à ativa para vingar o cachorro que era seu último presente.' },
  { title: 'Rocky: Um Lutador', type: 'movie', year: 1976, genre: 'Drama', rating: 8.1, duration: '1h 59min',
    synopsis: 'Um boxeador desconhecido da Filadélfia ganha a chance de lutar pelo título mundial.' },
  { title: 'Dirty Dancing', type: 'movie', year: 1987, genre: 'Romance', rating: 7, duration: '1h 40min',
    synopsis: 'Em um resort, uma jovem descobre o amor e a dança nos braços do instrutor Johnny.' },
  { title: 'Grease: Nos Tempos da Brilhantina', type: 'movie', year: 1978, genre: 'Musical', rating: 7.2, duration: '1h 50min',
    synopsis: 'Um romance de verão entre Sandy e Danny enfrenta a vida escolar dos anos 50.' },
  { title: 'Mamma Mia!', type: 'movie', year: 2008, genre: 'Musical', rating: 6.5, duration: '1h 48min',
    synopsis: 'Às vésperas do casamento, Sophie tenta descobrir qual dos três ex-namorados da mãe é seu pai.' },
  { title: 'La La Land: Cantando Estações', type: 'movie', year: 2016, genre: 'Musical', rating: 8, duration: '2h 8min',
    synopsis: 'Uma atriz e um músico se apaixonam em Los Angeles enquanto perseguem seus sonhos.' },
  { title: 'Whiplash: Em Busca da Perfeição', type: 'movie', year: 2014, genre: 'Drama', rating: 8.5, duration: '1h 47min',
    synopsis: 'Um jovem baterista é levado ao limite por um professor de música implacável.' },
  { title: 'A Culpa É das Estrelas', type: 'movie', year: 2014, genre: 'Romance', rating: 7.7, duration: '2h 6min',
    synopsis: 'Dois adolescentes com câncer se apaixonam e vivem uma história intensa e emocionante.' },
  { title: 'Como Eu Era Antes de Você', type: 'movie', year: 2016, genre: 'Romance', rating: 7.4, duration: '1h 50min',
    synopsis: 'Uma jovem cuidadora se apaixona pelo paciente tetraplégico que deve cuidar.' },
  { title: 'O Rei do Show', type: 'movie', year: 2017, genre: 'Musical', rating: 7.6, duration: '1h 45min',
    synopsis: 'A história de P.T. Barnum, criador de um circo que celebrava o diferente.' },
  { title: 'Cidade de Deus', type: 'movie', year: 2002, genre: 'Crime', rating: 8.6, duration: '2h 10min',
    synopsis: 'A violência e a guerra pelo tráfico moldam a vida de jovens na Cidade de Deus.' },
  { title: 'Tropa de Elite', type: 'movie', year: 2007, genre: 'Ação', rating: 8, duration: '1h 55min',
    synopsis: 'O capitão Nascimento enfrenta o crime no Rio de Janeiro ao lado do BOPE.' },
  { title: 'O Auto da Compadecida', type: 'movie', year: 2000, genre: 'Comédia', rating: 8.6, duration: '1h 44min',
    synopsis: 'Chicó e João Grilo vivem aventuras de fé e esperteza no sertão nordestino.' },
  { title: 'Central do Brasil', type: 'movie', year: 1998, genre: 'Drama', rating: 8, duration: '1h 53min',
    synopsis: 'Uma ex-professora cínica ajuda um menino a encontrar o pai pelo Brasil afora.' },
  { title: '2 Filhos de Francisco', type: 'movie', year: 2005, genre: 'Drama', rating: 7.8, duration: '2h 12min',
    synopsis: 'A história da dupla Zezé Di Camargo & Luciano e o sonho do pai de vê-los famosos.' },
  { title: 'Minha Mãe É uma Peça', type: 'movie', year: 2013, genre: 'Comédia', rating: 6.5, duration: '1h 24min',
    synopsis: 'Dona Hermínia vive confusões com os filhos e a vida de mãe dedicada.' },
  { title: 'Django Livre', type: 'movie', year: 2012, genre: 'Faroeste', rating: 8.4, duration: '2h 45min',
    synopsis: 'Um escravo liberto se une a um caçador de recompensas para resgatar sua esposa.' },
  { title: 'It: A Coisa', type: 'movie', year: 2017, genre: 'Terror', rating: 7.3, duration: '2h 15min',
    synopsis: 'Um grupo de crianças enfrenta um palhaço maligno que assombra a cidade de Derry.' },
  { title: 'Duna: Parte 2', type: 'movie', year: 2024, genre: 'Ficção Científica', rating: 8.5, duration: '2h 46min',
    synopsis: 'Paul Atreides se une aos Fremen e busca vingança contra os conspiradores que destruíram sua família.' },
  { title: 'Deadpool & Wolverine', type: 'movie', year: 2024, genre: 'Ação', rating: 7.7, duration: '2h 8min',
    synopsis: 'Deadpool recruta um Wolverine relutante para salvar seu universo em uma aventura multiversal.' },
  { title: 'Inside Out 2', type: 'movie', year: 2024, genre: 'Animação', rating: 7.6, duration: '1h 36min',
    synopsis: 'Riley entra na adolescência e novas emoções como Ansiedade e Inveja bagunçam o quartel-general.' },
  { title: 'Furiosa: Uma História de Mad Max', type: 'movie', year: 2024, genre: 'Ação', rating: 7.8, duration: '2h 28min',
    synopsis: 'A jovem Furiosa é capturada e luta para sobreviver enquanto traça seu plano de vingança no deserto.' },
  { title: 'Alien: Romulus', type: 'movie', year: 2024, genre: 'Terror', rating: 7.3, duration: '1h 59min',
    synopsis: 'Um grupo de jovens coloniza uma estação espacial abandonada e enfrenta a criatura mais letal do universo.' },
  { title: 'Gladiador 2', type: 'movie', year: 2024, genre: 'Ação', rating: 7, duration: '2h 28min',
    synopsis: 'Lucius, neto de Marco Aurélio, é forçado a lutar no Coliseu após sua terra ser conquistada por Roma.' },
  { title: 'Wicked', type: 'movie', year: 2024, genre: 'Musical', rating: 7.5, duration: '2h 8min',
    synopsis: 'A amizade entre Elphaba e Glinda é forjada na escola de magia de Oz antes de uma separação dramática.' },
  { title: 'Moana 2', type: 'movie', year: 2024, genre: 'Animação', rating: 6.8, duration: '1h 40min',
    synopsis: 'Moana embarca em uma nova jornada pelo Oceano para encontrar uma ilha perdida e salvar seu povo.' },
  { title: 'Sonic 3', type: 'movie', year: 2024, genre: 'Aventura', rating: 7.2, duration: '1h 50min',
    synopsis: 'Sonic e seus amigos enfrentam Shadow, um poderoso inimigo com habilidades que desafiam seus limites.' },
  { title: 'Mufasa: O Rei Leão', type: 'movie', year: 2024, genre: 'Animação', rating: 6.5, duration: '1h 58min',
    synopsis: 'A origem de Mufasa é revelada enquanto ele e Taka, seu irmão adotivo, enfrentam uma ameaça mortal.' },
  { title: 'O Corvo', type: 'movie', year: 2024, genre: 'Ação', rating: 5.5, duration: '1h 50min',
    synopsis: 'Eric Draven ressuscita do além para vingar a morte de sua noiva em uma cidade sombria.' },
  { title: 'Captain America: Brave New World', type: 'movie', year: 2025, genre: 'Ação', rating: 6.8, duration: '1h 58min',
    synopsis: 'Sam Wilson assume o escudo de Capitão América e enfrenta uma conspiração global que ameaça a humanidade.' },
  { title: 'Thunderbolts*', type: 'movie', year: 2025, genre: 'Ação', rating: 7, duration: '2h 6min',
    synopsis: 'Um grupo de anti-heróis recrutados pelo governo enfrenta uma missão perigosa com motivações ocultas.' },
  { title: 'Smile 2', type: 'movie', year: 2024, genre: 'Terror', rating: 6.9, duration: '2h 7min',
    synopsis: 'Uma cantora pop é assombrada por uma entidade sinistra que se manifesta através de sorrisos perturbadores.' },
  { title: 'Trap', type: 'movie', year: 2024, genre: 'Suspense', rating: 5.8, duration: '1h 45min',
    synopsis: 'Um pai leva sua filha a um show e descobre que o evento é uma armadilha montada para capturá-lo.' },
  { title: 'Civil War', type: 'movie', year: 2024, genre: 'Drama', rating: 7, duration: '1h 49min',
    synopsis: 'Jornalistas viajam por um Estados Unidos devastado pela guerra civil para alcançar Washington antes do fim.' },
  { title: 'Abigail', type: 'movie', year: 2024, genre: 'Terror', rating: 6.4, duration: '1h 49min',
    synopsis: 'Sequestradores descobrem que a garota que mantêm refém é uma vampira com sede de sangue.' },
  { title: 'Monkey Man', type: 'movie', year: 2024, genre: 'Ação', rating: 6.8, duration: '1h 53min',
    synopsis: 'Um jovem lutador underground busca vingança contra a elite corrupta que destruiu sua família.' },
  { title: 'Kung Fu Panda 4', type: 'movie', year: 2024, genre: 'Animação', rating: 6.5, duration: '1h 34min',
    synopsis: 'Po precisa treinar um novo dragão guerreiro enquanto enfrenta uma vilã que copia os poderes dos vilões derrotados.' },
  { title: 'Ghostbusters: Frozen Empire', type: 'movie', year: 2024, genre: 'Comédia', rating: 6.3, duration: '1h 55min',
    synopsis: 'Os Caçadores de Fantasmas enfrentam uma antiga entidade que ameaça congelar Nova York para sempre.' },
  { title: 'Godzilla x Kong: O Novo Império', type: 'movie', year: 2024, genre: 'Ação', rating: 6.1, duration: '1h 55min',
    synopsis: 'Godzilla e Kong unem forças contra uma enorme ameaça subterrânea que coloca o mundo em perigo.' },
  { title: 'Rebel Moon: Parte 2 - A Escrava do Crime', type: 'movie', year: 2024, genre: 'Ficção Científica', rating: 5, duration: '2h 2min',
    synopsis: 'Kora e os sobreviventes preparam sua última batalha contra as forças imperiais.' },
  { title: 'The Fall Guy', type: 'movie', year: 2024, genre: 'Ação', rating: 7, duration: '2h 6min',
    synopsis: 'Um dublê veterano precisa encontrar um astro desaparecido enquanto se reconcilia com seu passado amoroso.' },
  { title: 'IF - Amigos Imaginários', type: 'movie', year: 2024, genre: 'Fantasia', rating: 6, duration: '1h 44min',
    synopsis: 'Uma menina descobre que pode ver amigos imaginários e ajuda reconectá-los com crianças que já cresceram.' },
  { title: 'Atlas', type: 'movie', year: 2024, genre: 'Ficção Científica', rating: 5.5, duration: '1h 58min',
    synopsis: 'Uma analista de inteligência entra em uma armadura mecanizada para deter um ex-militar que ameaça a humanidade.' },
  { title: 'Kingdom of the Planet of the Apes', type: 'movie', year: 2024, genre: 'Ficção Científica', rating: 6.9, duration: '2h 25min',
    synopsis: 'Gerações após a queda da humanidade, um jovem chimpanzé desafia um tirano para salvar seu clã.' },
  { title: 'Bad Boys: Ride or Die', type: 'movie', year: 2024, genre: 'Ação', rating: 6.5, duration: '1h 55min',
    synopsis: 'Mike e Marcus são forçados a fugir da lei enquanto investigam uma conspiração que ameaça suas vidas.' },
  { title: 'Beverly Hills Cop: Axel F', type: 'movie', year: 2024, genre: 'Comédia', rating: 6.2, duration: '1h 58min',
    synopsis: 'Axel Foley retorna a Beverly Hills para investigar uma ameaça contra seu velho amigo Taggart.' },
  { title: 'Twisters', type: 'movie', year: 2024, genre: 'Ação', rating: 6.7, duration: '2h 2min',
    synopsis: 'Caçadores de furacões se unem para enfrentar uma série de tornados devastadores no Meio-Oeste americano.' },
  { title: 'Blink Twice', type: 'movie', year: 2024, genre: 'Suspense', rating: 6.3, duration: '1h 42min',
    synopsis: 'Uma garçonete é convidada para uma ilha particular e descobre que nada é o que parece naquele paraíso.' },
  { title: 'The Substance', type: 'movie', year: 2024, genre: 'Terror', rating: 7.4, duration: '2h 21min',
    synopsis: 'Uma atriz famosa usa uma substância experimental que cria uma versão mais jovem de si mesma, mas com consequências terríveis.' },
  { title: 'Nosferatu', type: 'movie', year: 2024, genre: 'Terror', rating: 7.2, duration: '2h 12min',
    synopsis: 'Uma jovem é atormentada por um vampiro antigo e obscuro cujo desejo consumidor ameaça toda a cidade.' },
  { title: 'A Complete Unknown', type: 'movie', year: 2024, genre: 'Drama', rating: 7.5, duration: '2h 20min',
    synopsis: 'A ascensão de Bob Dylan no cenário musical dos anos 60 e o impacto de suas canções na cultura americana.' },
  { title: 'Anora', type: 'movie', year: 2024, genre: 'Drama', rating: 7.8, duration: '2h 18min',
    synopsis: 'Uma stripper de Las Vegas se casa por diversão com o filho de um oligarca russo, mas a família não aprova.' },
  { title: 'Emilia Pérez', type: 'movie', year: 2024, genre: 'Drama', rating: 6.5, duration: '2h 12min',
    synopsis: 'Um advogado é contratado por um chefão do narcotráfico que deseja desaparecer e viver como mulher.' },
  { title: 'The Brutalist', type: 'movie', year: 2024, genre: 'Drama', rating: 7.6, duration: '3h 35min',
    synopsis: 'Um arquiteto húngaro sobrevivente do Holocausto imigra para os EUA e enfrenta a corrupção do sonho americano.' },
  { title: 'Conclave', type: 'movie', year: 2024, genre: 'Drama', rating: 7.5, duration: '2h 0min',
    synopsis: 'O cardeal Lawrence preside a eleição de um novo papa e descobre segredos que abalam os pilares da Igreja.' },
  { title: 'September 5', type: 'movie', year: 2024, genre: 'Drama', rating: 6.8, duration: '1h 35min',
    synopsis: 'A equipe de transmissão esportiva da ABC cobre o sequestro de atletas israelenses nos Jogos de Munique em 1972.' },
  { title: 'Nickel Boys', type: 'movie', year: 2024, genre: 'Drama', rating: 7, duration: '2h 0min',
    synopsis: 'Dois adolescentes negros forjam uma amizade em um reformatório brutal na Flórida dos anos 60.' },

  { title: 'Sing Sing', type: 'movie', year: 2024, genre: 'Drama', rating: 7.3, duration: '1h 47min',
    synopsis: 'Detentos de uma prisão encontram redenção através de um programa de teatro que transforma suas vidas.' },
  { title: 'Game of Thrones', type: 'series', year: 2011, genre: 'Fantasia', rating: 9.2, duration: '8 temporadas',
    synopsis: 'Famílias nobres disputam o Trono de Ferro enquanto uma ameaça ancestral desperta no norte.' },
  { title: 'Breaking Bad', type: 'series', year: 2008, genre: 'Drama', rating: 9.5, duration: '5 temporadas',
    synopsis: 'Um professor de química vira produtor de metanfetamina para sustentar a família.' },
  { title: 'Stranger Things', type: 'series', year: 2016, genre: 'Ficção Científica', rating: 8.6, duration: '4 temporadas',
    synopsis: 'Crianças dos anos 80 enfrentam criaturas do Mundo Invertido para salvar o amigo.' },
  { title: 'Friends', type: 'series', year: 1994, genre: 'Comédia', rating: 8.9, duration: '10 temporadas',
    synopsis: 'Seis amigos lidam com trabalho, amor e a vida em Nova York com muito humor.' },
  { title: 'The Office', type: 'series', year: 2005, genre: 'Comédia', rating: 9, duration: '9 temporadas',
    synopsis: 'O cotidiano hilário dos funcionários de uma empresa de papel em Scranton.' },
  { title: 'The Big Bang Theory', type: 'series', year: 2007, genre: 'Comédia', rating: 8.1, duration: '12 temporadas',
    synopsis: 'Físicos nerds e sua vizinha Penny protagonizam situações cômicas.' },
  { title: 'How I Met Your Mother', type: 'series', year: 2005, genre: 'Comédia', rating: 8.3, duration: '9 temporadas',
    synopsis: 'Ted conta aos filhos como conheceu a mãe deles, com os amigos sempre por perto.' },
  { title: 'Grey\'s Anatomy', type: 'series', year: 2005, genre: 'Drama', rating: 7.6, duration: '20 temporadas',
    synopsis: 'Residentes e médicos lidam com casos complexos e dramas pessoais em Seattle.' },
  { title: 'The Walking Dead', type: 'series', year: 2010, genre: 'Terror', rating: 8.1, duration: '11 temporadas',
    synopsis: 'Sobreviventes lutam contra zumbis e contra outros humanos em um mundo em ruínas.' },
  { title: 'La Casa de Papel', type: 'series', year: 2017, genre: 'Crime', rating: 8.2, duration: '5 temporadas',
    synopsis: 'Um grupo de ladrões com máscaras de Dalí planeja o maior assalto da história.' },
  { title: 'Narcos', type: 'series', year: 2015, genre: 'Crime', rating: 8.8, duration: '3 temporadas',
    synopsis: 'A ascensão e queda do traficante Pablo Escobar contadas pela DEA.' },
  { title: 'Peaky Blinders', type: 'series', year: 2013, genre: 'Crime', rating: 8.8, duration: '6 temporadas',
    synopsis: 'A família Shelby expande seu império criminoso em Birmingham após a Primeira Guerra.' },
  { title: 'Dark', type: 'series', year: 2017, genre: 'Ficção Científica', rating: 8.7, duration: '3 temporadas',
    synopsis: 'O desaparecimento de crianças revela segredos e viagens no tempo na cidade de Winden.' },
  { title: 'The Witcher', type: 'series', year: 2019, genre: 'Fantasia', rating: 8, duration: '3 temporadas',
    synopsis: 'O caçador de monstros Geralt de Rivia navega por um mundo em guerra.' },
  { title: 'The Mandalorian', type: 'series', year: 2019, genre: 'Ficção Científica', rating: 8.6, duration: '3 temporadas',
    synopsis: 'Um caçador de recompensas solitário protege uma misteriosa criança na galáxia distante.' },
  { title: 'Loki', type: 'series', year: 2021, genre: 'Ação', rating: 8.2, duration: '2 temporadas',
    synopsis: 'O deus da trapaça é recrutado para consertar a linha do tempo da Autoridade de Variação Temporal.' },
  { title: 'WandaVision', type: 'series', year: 2021, genre: 'Ficção Científica', rating: 7.9, duration: '1 temporada',
    synopsis: 'Wanda e Visão vivem uma vida perfeita em uma sitcom que esconde um mistério.' },
  { title: 'The Last of Us', type: 'series', year: 2023, genre: 'Drama', rating: 8.7, duration: '2 temporadas',
    synopsis: 'Joel e a jovem Ellie atravessam um país devastado por um fungo mortal.' },
  { title: 'Succession', type: 'series', year: 2018, genre: 'Drama', rating: 8.8, duration: '4 temporadas',
    synopsis: 'A disputa pelo controle do império de mídia da família Roy.' },
  { title: 'Chernobyl', type: 'series', year: 2019, genre: 'Drama', rating: 9.3, duration: '1 temporada',
    synopsis: 'A recriação da pior catástrofe nuclear da história e suas consequências.' },
  { title: 'Vikings', type: 'series', year: 2013, genre: 'Ação', rating: 8.5, duration: '6 temporadas',
    synopsis: 'O lendário Ragnar Lothbrok lidera incursões vikings por mares desconhecidos.' },
  { title: 'The Crown', type: 'series', year: 2016, genre: 'Drama', rating: 8.6, duration: '6 temporadas',
    synopsis: 'A vida da rainha Elizabeth II e os bastidores da monarquia britânica.' },
  { title: 'Sex Education', type: 'series', year: 2019, genre: 'Comédia', rating: 8.3, duration: '4 temporadas',
    synopsis: 'O adolescente Otis dá conselhos amorosos secretamente com ajuda da colega Maeve.' },
  { title: 'Elite', type: 'series', year: 2018, genre: 'Drama', rating: 7.3, duration: '8 temporadas',
    synopsis: 'Estudantes bolsistas entram em uma escola de elite espanhola cheia de segredos.' },
  { title: 'Chaves', type: 'series', year: 1972, genre: 'Comédia', rating: 8.9, duration: '8 temporadas',
    synopsis: 'As confusões do menino mais querido da vila ao lado de seus vizinhos.' },
  { title: 'A Grande Família', type: 'series', year: 2001, genre: 'Comédia', rating: 8.5, duration: '14 temporadas',
    synopsis: 'O cotidiano da família Silva, com Lineu, Nenê, Tuco e Agostinho.' },
  { title: 'Todo Mundo Odeia o Chris', type: 'series', year: 2005, genre: 'Comédia', rating: 8.2, duration: '4 temporadas',
    synopsis: 'Chris cresce no Brooklyn dos anos 80 enfrentando a escola, o trabalho e a família.' },
  { title: 'Supernatural', type: 'series', year: 2005, genre: 'Fantasia', rating: 8.4, duration: '15 temporadas',
    synopsis: 'Os irmãos Winchester caçam criaturas sobrenaturais pelas estradas dos EUA.' },
  { title: 'Doctor Who', type: 'series', year: 2005, genre: 'Ficção Científica', rating: 8.5, duration: '13 temporadas',
    synopsis: 'O Doutor viaja no tempo e no espaço em sua TARDIS junto com companheiros.' },
  { title: 'Sherlock', type: 'series', year: 2010, genre: 'Crime', rating: 9.1, duration: '4 temporadas',
    synopsis: 'O detetive Sherlock Holmes resolve crimes na Londres moderna ao lado de Watson.' },
  { title: 'House', type: 'series', year: 2004, genre: 'Drama', rating: 8.7, duration: '8 temporadas',
    synopsis: 'O brilhante e cínico médico Gregory House diagnostica casos impossíveis.' },
  { title: 'Prison Break', type: 'series', year: 2005, genre: 'Ação', rating: 8.3, duration: '5 temporadas',
    synopsis: 'Michael Scofield se infiltra em uma prisão para tirar o irmão de lá.' },
  { title: 'Lost', type: 'series', year: 2004, genre: 'Mistério', rating: 8.3, duration: '6 temporadas',
    synopsis: 'Sobreviventes de um acidente aéreo descobrem os segredos de uma ilha misteriosa.' },
  { title: 'Dexter', type: 'series', year: 2006, genre: 'Crime', rating: 8.6, duration: '8 temporadas',
    synopsis: 'Um perito forense que é serial killer de criminosos segue seu código de conduta.' },
  { title: 'The Simpsons', type: 'series', year: 1989, genre: 'Animação', rating: 8.7, duration: '36 temporadas',
    synopsis: 'A família mais famosa de Springfield vive as sátiras mais ácidas da TV.' },
  { title: 'Rick and Morty', type: 'series', year: 2013, genre: 'Animação', rating: 9.1, duration: '7 temporadas',
    synopsis: 'Um cientista genial e seu neto viajam por dimensões absurdas.' },
  { title: 'Round 6', type: 'series', year: 2021, genre: 'Suspense', rating: 8, duration: '3 temporadas',
    synopsis: 'Endividados disputam jogos mortais infantis pelo prêmio bilionário.' },
  { title: 'Better Call Saul', type: 'series', year: 2015, genre: 'Drama', rating: 8.9, duration: '6 temporadas',
    synopsis: 'A transformação do advogado Jimmy McGill no picareta Saul Goodman.' },
  { title: 'Ozark', type: 'series', year: 2017, genre: 'Drama', rating: 8.5, duration: '4 temporadas',
    synopsis: 'Um consultor financeiro lava dinheiro para um cartel em uma cidade turística.' },
  { title: 'Gambito da Rainha', type: 'series', year: 2020, genre: 'Drama', rating: 8.5, duration: '1 temporada',
    synopsis: 'A órfã Beth Harmon se torna uma lenda do xadrez mundial nos anos 60.' },
  { title: 'Shōgun', type: 'series', year: 2024, genre: 'Drama', rating: 8.7, duration: '1 temporada',
    synopsis: 'Um piloto inglês chega ao Japão feudal e se envolve nas intrigas políticas de um poderoso lord.' },
  { title: 'The Bear', type: 'series', year: 2022, genre: 'Drama', rating: 8.6, duration: '3 temporadas',
    synopsis: 'Um chef de elite retorna a Chicago para gerenciar a lanchonete de sua família após uma tragédia.' },
  { title: 'House of the Dragon', type: 'series', year: 2022, genre: 'Fantasia', rating: 8.4, duration: '2 temporadas',
    synopsis: 'A guerra civil dos Targaryen pelo Trono de Ferro se desenrola duas décadas antes de Game of Thrones.' },
  { title: 'Fallout', type: 'series', year: 2024, genre: 'Ficção Científica', rating: 8.2, duration: '1 temporada',
    synopsis: 'Sobreviventes de um refúgio pós-nuclear saem à superfície e descobrem um mundo perigoso e mutante.' },
  { title: 'The Penguin', type: 'series', year: 2024, genre: 'Crime', rating: 8, duration: '1 temporada',
    synopsis: 'O Penguin sobe ao poder no submundo do crime de Gotham após a queda do Coringa.' },
  { title: 'Severance', type: 'series', year: 2022, genre: 'Ficção Científica', rating: 8.7, duration: '2 temporadas',
    synopsis: 'Funcionários de uma empresa ligam seus cérebros entre vida pessoal e profissional em uma divisão perturbadora.' },
  { title: 'The White Lotus', type: 'series', year: 2021, genre: 'Drama', rating: 7.9, duration: '3 temporadas',
    synopsis: 'Hóspedes privilegiados e funcionários de um resort de luxo vivem dramas que culminam em tragédia.' },
  { title: 'Baby Reindeer', type: 'series', year: 2024, genre: 'Drama', rating: 8.1, duration: '1 temporada',
    synopsis: 'Um comediante é atormentado por uma stalker obsessiva enquanto lida com seus próprios traumas do passado.' },
  { title: '3 Body Problem', type: 'series', year: 2024, genre: 'Ficção Científica', rating: 7.6, duration: '1 temporada',
    synopsis: 'Um grupo de cientistas enfrenta a maior ameaça da história da humanidade com origens em um evento no passado da China.' },
  { title: 'Reacher', type: 'series', year: 2022, genre: 'Ação', rating: 8.1, duration: '3 temporadas',
    synopsis: 'Jack Reacher, um ex-militar itinerante, investiga conspirações e enfrenta criminosos com sua força brutal.' },
];

// ---------------------------------------------------------------
// GERADOR DE CAPAS SVG (estilo Ffilmes)
// ---------------------------------------------------------------
const POSTERS_DIR = path.join(__dirname, 'public', 'posters');

const PALETTES = [
  ['#ff6b6b', '#4ecdc4'],
  ['#a55eea', '#f7d154'],
  ['#4dabf7', '#ffa94d'],
  ['#51cf66', '#f783ac'],
  ['#22b8cf', '#da77f2'],
  ['#f59f00', '#3b5bdb'],
  ['#c92a2a', '#63e6be'],
  ['#5c7cfa', '#ffd43b'],
  ['#94d82d', '#e64980'],
  ['#e64980', '#1864ab'],
  ['#e67700', '#a61e4d'],
  ['#0ca678', '#ff8787'],
  ['#845ef7', '#ffe066'],
  ['#ff922b', '#495057'],
  ['#15aabf', '#fcc2d7'],
  ['#fa5252', '#fab005'],
];

function slugify(name) {
  return name
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapTitle(title, maxChars) {
  const words = title.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length <= maxChars) {
      line = (line + ' ' + w).trim();
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

function posterSvg(t, idx) {
  const [P, A] = PALETTES[idx % PALETTES.length];
  const label = t.type === 'movie' ? 'FILME' : 'SÉRIE';
  const lines = wrapTitle(t.title.toUpperCase(), 24);
  const n = lines.length;
  const y0 = 486 - (n - 1) * 19;
  const text = lines.map((l, i) =>
    '<text x="20" y="' + (y0 + i * 38) + '" font-family="Arial, sans-serif" font-size="30" font-weight="900" letter-spacing="0.5" fill="#f2f1ee">' + escapeXml(l) + '</text>'
  ).join('\n  ');

  const peaks = [15, 30, 47, 62, 78, 93, 110, 128].map((x, i) =>
    x + ' ' + (300 + ((idx * 37 + i * 53) % 90))
  ).join(' ');

  return '<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg">' +
  '<defs>' +
  '<linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(134 .5 .5)">' +
  '<stop offset="0%" stop-color="#101820"/>' +
  '<stop offset="55%" stop-color="' + P + '" stop-opacity="0.8"/>' +
  '<stop offset="100%" stop-color="#101820"/>' +
  '</linearGradient>' +
  '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0%" stop-color="#000" stop-opacity="0"/>' +
  '<stop offset="60%" stop-color="#000" stop-opacity="0"/>' +
  '<stop offset="100%" stop-color="#000" stop-opacity="0.88"/>' +
  '</linearGradient>' +
  '</defs>' +
  '<rect width="400" height="600" fill="#101820"/>' +
  '<rect width="400" height="600" fill="url(#g)"/>' +
  '<path d="M0 330 L61 348 L118 386 L154 284 L231 320 L273 332 L307 339 L340 300 L415 315 L400 600 L0 600 Z" fill="' + A + '" opacity="0.35"/>' +
  '<path d="M0 250 L' + peaks + ' L0 340 Z" fill="' + A + '" opacity="0.18"/>' +
  '<rect width="400" height="600" fill="url(#fade)"/>' +
  '<g fill="#101820" opacity="0.9">' +
  [12,36,60,84,108,132,156,180,204,228,252,276,300,324,348,372].map(cx => '<circle cx="' + cx + '" cy="10" r="4.2"/>').join('') +
  '</g>' +
  '<rect x="0" y="0" width="400" height="18" fill="' + A + '" opacity="0.9"/>' +
  '<g fill="#101820">' +
  [12,36,60,84,108,132,156,180,204,228,252,276,300,324,348,372].map(cx => '<circle cx="' + cx + '" cy="9" r="4.2"/>').join('') +
  '</g>' +
  '<text x="16" y="38" font-family="Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="' + A + '">' + label + '</text>' +
  '<text x="384" y="38" text-anchor="end" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#e8b84b">★ ' + t.rating.toFixed(1) + '</text>' +
  text +
  '<text x="20" y="' + (y0 + n * 38 + 14) + '" font-family="Arial, sans-serif" font-size="12" font-weight="600" letter-spacing="1.5" fill="' + A + '">' + escapeXml((t.genre || '').toUpperCase()) + ' • ' + t.year + '</text>' +
  '</svg>';
}

// ---------------------------------------------------------------
// EXECUCAO
// ---------------------------------------------------------------
const moviesCount = TITLES.filter(t => t.type === 'movie').length;
const seriesCount = TITLES.filter(t => t.type === 'series').length;
console.log(`Catalogo: ${TITLES.length} titulos (${moviesCount} filmes + ${seriesCount} series)`);

if (!fs.existsSync(POSTERS_DIR)) fs.mkdirSync(POSTERS_DIR, { recursive: true });

const insert = db.prepare(`
  INSERT INTO titles (type, title, synopsis, year, genre, rating, duration, poster_url, banner_url, video_url, featured)
  VALUES (?,?,?,?,?,?,?,?,?,?,0)
`);

const run = db.transaction(() => {
  db.prepare('DELETE FROM episodes').run();
  db.prepare('DELETE FROM favorites').run();
  db.prepare('DELETE FROM titles').run();

  TITLES.forEach((t, i) => {
    const slug = slugify(t.title);
    const jpgFile = path.join(POSTERS_DIR, slug + '.jpg');
    const pngFile = path.join(POSTERS_DIR, slug + '.png');
    const svgFile = path.join(POSTERS_DIR, slug + '.svg');

    let url;
    if (fs.existsSync(jpgFile)) {
      url = '/posters/' + slug + '.jpg';
    } else if (fs.existsSync(pngFile)) {
      url = '/posters/' + slug + '.png';
    } else {
      fs.writeFileSync(svgFile, posterSvg(t, i));
      url = '/posters/' + slug + '.svg';
    }
    insert.run(t.type, t.title, t.synopsis, t.year, t.genre, t.rating, t.duration, url, url, '');
  });
});

run();

const count = db.prepare('SELECT type, COUNT(*) n FROM titles GROUP BY type').all();
console.log('Banco atualizado:', JSON.stringify(count));
console.log('Concluido! Rode "npm start" e abra http://localhost:3000');
