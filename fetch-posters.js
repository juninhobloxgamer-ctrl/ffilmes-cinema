const fs = require('fs');
const path = require('path');
const db = require('./database');

const POSTERS_DIR = path.join(__dirname, 'public', 'posters');
const UA = { headers: { 'User-Agent': 'FfilmesCatalogo/1.0 (projeto academico de demonstracao; contato admin@ffilmes.com)' } };
const DELAY_MS = 700;

// titulo -> [wiki, nome do arquivo exato na wiki]
const FILES = {
  // ---------- FILMES (60) ----------
  'Titanic': ['pt', 'Titanic poster.jpg'],
  'Matrix': ['en', 'The Matrix.png'],
  'Vingadores: Ultimato': ['en', 'Avengers Endgame poster.jpg'],
  'Batman: O Cavaleiro das Trevas': ['en', 'The Dark Knight (2008 film).jpg'],
  'Interestelar': ['en', 'Interstellar film poster.jpg'],
  'A Origem': ['en', 'Inception (2010) theatrical poster.jpg'],
  'Forrest Gump': ['en', 'Forrest Gump poster.jpg'],
  'O Poderoso Chefão': ['en', 'Godfather ver1.jpg'],
  'O Poderoso Chefão: Parte II': ['en', 'Godfather part ii.jpg'],
  'Pulp Fiction': ['en', 'Pulp Fiction (1994) poster.jpg'],
  'Gladiador': ['en', 'Gladiator (2000 film poster).png'],
  'O Senhor dos Anéis: A Sociedade do Anel': ['en', 'Fellowship.JPG'],
  'O Senhor dos Anéis: As Duas Torres': ['en', 'Lord Rings Two Towers.jpg'],
  'O Senhor dos Anéis: O Retorno do Rei': ['en', 'Lord Rings Return King.jpg'],
  'Harry Potter e a Pedra Filosofal': ['en', 'Harry Potter and the Philosopher\'s Stone banner.jpg'],
  'Harry Potter e as Relíquias da Morte: Parte 2': ['en', 'Harry Potter and the Deathly Hallows – Part 2.jpg'],
  'Star Wars: Uma Nova Esperança': ['en', 'StarWarsMoviePoster1977.jpg'],
  'Star Wars: O Império Contra-Ataca': ['en', 'The Empire Strikes Back (1980 film).jpg'],
  'Jurassic Park': ['en', 'Jurassic Park poster.jpg'],
  'O Rei Leão': ['en', 'The Lion King poster.jpg'],
  'Toy Story': ['en', 'Toy Story.jpg'],
  'Shrek': ['en', 'Shrek (2001 animated feature film).jpg'],
  'Procurando Nemo': ['en', 'Finding Nemo.jpg'],
  'Frozen: Uma Aventura Congelante': ['en', 'Frozen (2013 film) poster.jpg'],
  'Avatar': ['en', 'Avatar (2009 film) poster.jpg'],
  'Oppenheimer': ['en', 'Oppenheimer (film).jpg'],
  'Barbie': ['en', 'Barbie 2023 poster.jpg'],
  'Coringa': ['en', 'Joker (2019 film) poster.jpg'],
  'Homem-Aranha: Sem Volta Para Casa': ['en', 'Spider-Man No Way Home poster.jpg'],
  'Duna': ['en', 'Dune (2021 film).jpg'],
  '1917': ['en', '1917 (2019) Film Poster.jpeg'],
  'Parasita': ['en', 'Parasite (2019 film).png'],
  'De Volta para o Futuro': ['en', 'Back to the Future.jpg'],
  'E.T. — O Extraterrestre': ['en', 'ET 2002 re-release poster.jpg'],
  'O Exterminador do Futuro 2': ['en', 'Terminator 2-Judgment Day.png'],
  'O Silêncio dos Inocentes': ['en', 'The Silence of the Lambs poster.jpg'],
  'Clube da Luta': ['en', 'Fight Club poster.jpg'],
  'O Resgate do Soldado Ryan': ['en', 'Saving Private Ryan poster.jpg'],
  'A Lista de Schindler': ['en', 'Schindler\'s List movie.jpg'],
  'Um Sonho de Liberdade': ['en', 'ShawshankRedemptionMoviePoster.jpg'],
  'V de Vingança': ['en', 'V for Vendetta film.jpg'],
  'Mad Max: Estrada da Fúria': ['en', 'Mad Max Fury Road.jpg'],
  'John Wick': ['pt', 'John wick ver3.jpg'],
  'Rocky: Um Lutador': ['en', 'Rocky poster.jpg'],
  'Dirty Dancing': ['en', 'Dirty Dancing.jpg'],
  'Grease: Nos Tempos da Brilhantina': ['en', 'Grease ver2.jpg'],
  'Mamma Mia!': ['en', 'Mamma Mia (2008) US poster.jpg'],
  'La La Land: Cantando Estações': ['en', 'La La Land (film).png'],
  'Whiplash: Em Busca da Perfeição': ['en', 'Whiplash poster.jpg'],
  'A Culpa É das Estrelas': ['en', 'The Fault in Our Stars (Official Film Poster).png'],
  'Como Eu Era Antes de Você': ['en', 'Me Before You (film).jpg'],
  'O Rei do Show': ['en', 'The Greatest Showman poster.png'],
  'Cidade de Deus': ['pt', 'CidadedeDeus.jpg'],
  'Tropa de Elite': ['pt', 'TropaDeElitePoster.jpg'],
  'O Auto da Compadecida': ['pt', 'O auto da compadecida.jpg'],
  'Central do Brasil': ['en', 'Central-do-brasil-poster04.jpg'],
  '2 Filhos de Francisco': ['pt', '2 Filhos de Francisco.jpg'],
  'Minha Mãe É uma Peça': ['pt', 'Minha Mãe é uma Peça.jpg'],
  'Django Livre': ['en', 'Django Unchained Poster.jpg'],
  'It: A Coisa': ['en', 'It (2017) poster.jpg'],
  // ---------- SÉRIES (40) ----------
  'Game of Thrones': ['en', 'Game of Thrones title card.jpg'],
  'Breaking Bad': ['en', 'BreakingBadS1DVD.jpg'],
  'Stranger Things': ['en', 'Stranger Things season 1.jpg'],
  'Friends': ['en', 'Friends season one cast.jpg'],
  'The Office': ['en', 'The office US.jpg'],
  'The Big Bang Theory': ['en', 'The Big Bang Theory Poster.jpg'],
  'How I Met Your Mother': ['en', 'How I Met Your Mother Season 1 DVD Cover.jpg'],
  'Grey\'s Anatomy': ['en', 'GreysAnatomysSeason1Cast.jpg'],
  'The Walking Dead': ['en', 'TheWalkingDeadPoster.jpg'],
  'La Casa de Papel': ['pt', 'La Casa de Papel.jpg'],
  'Narcos': ['en', 'Narcos title card.jpg'],
  'Peaky Blinders': ['en', 'Peaky Bliders.jpg'],
  'Dark': ['pt', 'Dark (série).jpg'],
  'The Witcher': ['pt', 'The Witcher Title Card.png'],
  'The Mandalorian': ['en', 'The Mandalorian season 1 poster.jpg'],
  'Loki': ['en', 'Loki (TV series) logo.png'],
  'WandaVision': ['en', 'WandaVision main-on-end title sequence.jpg'],
  'The Last of Us': ['en', 'The Last of Us season 1 Blu-ray.png'],
  'Succession': ['pt', 'Succession.png'],
  'Chernobyl': ['en', 'Chernobyl 2019 Miniseries.jpg'],
  'Vikings': ['en', 'Vikings Title.png'],
  'The Crown': ['en', 'The Crown Title Card.jpg'],
  'Sex Education': ['en', 'Sex Education.jpg'],
  'Elite': ['en', 'Elite.jpg'],
  'Chaves': ['en', 'El chavo.jpg'],
  'A Grande Família': ['pt', 'A GRANDE FAMÍLIA..jpg'],
  'Todo Mundo Odeia o Chris': ['pt', 'Todo Mundo Odeia o Chris.png'],
  'Supernatural': ['en', 'Supernatural Season 1.jpg'],
  'Doctor Who': ['en', 'Doctor Who Series 1.jpg'],
  'Sherlock': ['en', 'Sherlock titlecard.jpg'],
  'House': ['en', 'HouseCastSeason1.jpg'],
  'Prison Break': ['en', 'Prison Break Cast.jpg'],
  'Lost': ['pt', 'LOSTDock.jpg'],
  'Dexter': ['en', 'Dexter season 1 DVD.png'],
  'The Simpsons': ['pt', 'The Simpsons promo.png'],
  'Rick and Morty': ['en', 'Rick and Morty season 1.png'],
  'Round 6': ['pt', 'Squid Game poster.jpg'],
  'Better Call Saul': ['en', 'Better Call Saul.jpg'],
  'Ozark': ['en', 'Ozark.jpg'],
  'Gambito da Rainha': ['en', 'The Queen\'s Gambit (miniseries).png'],
};

// fallback: artigos para os 4 titulos cujo arquivo exato nao foi encontrado
const FALLBACK_ARTICLES = {
  'Loki': [['en', 'Loki (season 1)'], ['en', 'Loki (TV series)']],
  'Better Call Saul': [['en', 'Better Call Saul (season 1)'], ['en', 'Better Call Saul (TV series)']],
  'Sex Education': [['en', 'Sex Education (TV series)'], ['es', 'Sex Education (serie de televisión)'], ['it', 'Sex Education (serie televisiva)']],
  'Elite': [['en', 'Élite (TV series)'], ['es', 'Élite (serie de televisión)'], ['it', 'Élite (serie televisiva)']],
  'Ozark': [['en', 'Ozark (TV series)'], ['en', 'Ozark (season 1)'], ['de', 'Ozark (Fernsehserie)'], ['fr', 'Ozark (série télévisée)']],
  'Duna: Parte 2': [['en', 'Dune: Part Two']],
  'Deadpool & Wolverine': [['en', 'Deadpool & Wolverine']],
  'Inside Out 2': [['en', 'Inside Out 2']],
  'Furiosa: Uma História de Mad Max': [['en', 'Furiosa: A Mad Max Saga']],
  'Alien: Romulus': [['en', 'Alien: Romulus']],
  'Gladiador 2': [['en', 'Gladiator II']],
  'Wicked': [['en', 'Wicked (2024 film)']],
  'Moana 2': [['en', 'Moana 2']],
  'Sonic 3': [['en', 'Sonic the Hedgehog 3']],
  'Mufasa: O Rei Leão': [['en', 'Mufasa: The Lion King']],
  'O Corvo': [['en', 'The Crow (2024 film)']],
  'Captain America: Brave New World': [['en', 'Captain America: Brave New World']],
  'Thunderbolts*': [['en', 'Thunderbolts*']],
  'Smile 2': [['en', 'Smile 2']],
  'Trap': [['en', 'Trap (2024 film)']],
  'Civil War': [['en', 'Civil War (2024 film)']],
  'Abigail': [['en', 'Abigail (2024 film)']],
  'Monkey Man': [['en', 'Monkey Man (film)']],
  'Kung Fu Panda 4': [['en', 'Kung Fu Panda 4']],
  'Ghostbusters: Frozen Empire': [['en', 'Ghostbusters: Frozen Empire']],
  'Godzilla x Kong: O Novo Império': [['en', 'Godzilla x Kong: The New Empire']],
  'Rebel Moon: Parte 2 - A Escrava do Crime': [['en', 'Rebel Moon – Part 2: The Scargiver']],
  'The Fall Guy': [['en', 'The Fall Guy (2024 film)']],
  'IF - Amigos Imaginários': [['en', 'IF (film)']],
  'Atlas': [['en', 'Atlas (2024 film)']],
  'Kingdom of the Planet of the Apes': [['en', 'Kingdom of the Planet of the Apes']],
  'Bad Boys: Ride or Die': [['en', 'Bad Boys: Ride or Die']],
  'Beverly Hills Cop: Axel F': [['en', 'Beverly Hills Cop: Axel F']],
  'Twisters': [['en', 'Twisters (film)']],
  'Blink Twice': [['en', 'Blink Twice']],
  'The Substance': [['en', 'The Substance']],
  'Nosferatu': [['en', 'Nosferatu (2024 film)']],
  'A Complete Unknown': [['en', 'A Complete Unknown']],
  'Anora': [['en', 'Anora (film)']],
  'Emilia Pérez': [['en', 'Emilia Pérez']],
  'The Brutalist': [['en', 'The Brutalist']],
  'Conclave': [['en', 'Conclave (film)']],
  'September 5': [['en', 'September 5 (film)']],
  'Nickel Boys': [['en', 'Nickel Boys (film)']],
  'Sing Sing': [['en', 'Sing Sing (film)']],
  'Shōgun': [['en', 'Shōgun (2024 TV series)'], ['en', 'Shōgun (2024 miniseries)']],
  'The Bear': [['en', 'The Bear (TV series)']],
  'House of the Dragon': [['en', 'House of the Dragon']],
  'Fallout': [['en', 'Fallout (American TV series)'], ['en', 'Fallout (TV series)']],
  'The Penguin': [['en', 'The Penguin (TV series)']],
  'Severance': [['en', 'Severance (TV series)']],
  'The White Lotus': [['en', 'The White Lotus']],
  'Baby Reindeer': [['en', 'Baby Reindeer']],
  '3 Body Problem': [['en', '3 Body Problem (TV series)']],
  'Reacher': [['en', 'Reacher (TV series)']],
};

const PICK_WORDS = /poster|title card|key art|logo|promo|cover|blu-ray|dvd|season [0-9].*\.(jpe?g|png)$/i;

function slugify(name) {
  return name.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function api(lang, params) {
  const u = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&` + params;
  const r = await fetch(u, UA);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function listFiles(lang, article) {
  const j = await api(lang, `prop=images&imlimit=100&redirects=1&titles=${encodeURIComponent(article)}`);
  const p = j.query.pages[0];
  if (p.missing) return [];
  return (p.images || []).map(i => i.title.replace(/^File:/, ''));
}

async function searchWikipedia(title) {
  const cleanTitle = title.replace(/[:\-–—].*$/, '').trim();
  for (const lang of ['en', 'pt']) {
    try {
      const u = `https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(cleanTitle)}&limit=3&format=json`;
      const r = await fetch(u, UA);
      if (!r.ok) continue;
      const [, , names] = await r.json();
      if (!names || !names.length) continue;
      const article = names[0];
      const files = await listFiles(lang, article);
      const arts = files.filter(f => /\.(jpe?g|png|jpeg)$/i.test(f));
      const named = arts.filter(f => PICK_WORDS.test(f) && !/skidmore|headshot|cropped|icon|flag|commons|symbol|logo_only|svg|wikia|imdb/i.test(f));
      if (named.length) return [lang, named[0].replace(/^Ficheiro:|^Datei:|^Fichier:|^Archivo:/, '')];
      if (arts.length) return [lang, arts[0].replace(/^Ficheiro:|^Datei:|^Fichier:|^Archivo:/, '')];
    } catch (e) { /* next lang */ }
  }
  return null;
}

async function pickFallback(title) {
  for (const [lang, article] of (FALLBACK_ARTICLES[title] || [])) {
    const files = await listFiles(lang, article);
    const arts = files.filter(f => /\.(jpe?g|png|jpeg)$/i.test(f));
    const named = arts.filter(f => PICK_WORDS.test(f) && !/skidmore|headshot|cropped|icon|flag|commons|symbol/i.test(f));
    if (named.length) return named[0].replace(/^Ficheiro:|^Datei:|^Fichier:|^Archivo:/, '');
    if (arts.length) return arts[0].replace(/^Ficheiro:|^Datei:|^Fichier:|^Archivo:/, '');
  }
  const result = await searchWikipedia(title);
  return result ? result[1] : null;
}

async function downloadPoster(lang, filename) {
  const url = `https://${lang}.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(filename.replace(/\s+/g, '_'))}?width=800`;
  const r = await fetch(url, UA);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length <= 8000) throw new Error('arquivo pequeno (' + buf.length + 'B)');
  return buf;
}

async function main() {
  const titles = db.prepare('SELECT * FROM titles ORDER BY type, id').all();
  const update = db.prepare('UPDATE titles SET poster_url = ?, banner_url = ? WHERE id = ?');

  let ok = 0;
  const fails = [];

  for (const t of titles) {
    let filename = FILES[t.title] ? FILES[t.title][1] : null;
    let lang = FILES[t.title] ? FILES[t.title][0] : null;

    if (!filename) {
      try {
        for (const [fl, article] of (FALLBACK_ARTICLES[t.title] || [])) {
          const files = await listFiles(fl, article);
          const arts = files.filter(f => /\.(jpe?g|png|jpeg)$/i.test(f));
          const named = arts.filter(f => PICK_WORDS.test(f) && !/skidmore|headshot|cropped|icon|flag|commons|symbol/i.test(f));
          if (named.length) { filename = named[0]; lang = fl; break; }
          if (arts.length) { filename = arts[0]; lang = fl; break; }
        }
        if (!filename) {
          const result = await searchWikipedia(t.title);
          if (result) { lang = result[0]; filename = result[1]; }
        }
      } catch (e) { /* segue */ }
    }

    if (!filename) { fails.push(t.title + ' (sem arquivo)'); continue; }

    try {
      let buf = null, err = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try { buf = await downloadPoster(lang, filename); break; }
        catch (e) { err = e; await sleep(DELAY_MS * 2); }
      }
      if (!buf) { fails.push(t.title + ' (erro: ' + err.message + ')'); continue; }

      const ext = /\.png(\?|$)/i.test(filename) ? 'png' : 'jpg';
      const file = path.join(POSTERS_DIR, slugify(t.title) + '.' + ext);
      fs.writeFileSync(file, buf);
      update.run('/posters/' + path.basename(file), '/posters/' + path.basename(file), t.id);
      ok++;
      console.log(`OK [${t.type}] ${t.title} <- [${lang}] ${filename} (${(buf.length / 1024).toFixed(0)}KB)`);
    } catch (err) {
      fails.push(t.title + ' (erro: ' + err.message + ')');
    }
    await sleep(DELAY_MS);
  }

  console.log('\n=== RESUMO ===');
  console.log(`Baixadas: ${ok} | Falhas: ${fails.length}`);
  if (fails.length) console.log('Falharam: ' + fails.join(' | '));
}

main();