// gera db/seed_outras_midias.sql com os jogos, livros e musicas do catalogo + a url da capa de cada um
// as capas vem de apis publicas que nao pedem chave: open library (livros), itunes (musicas),
// steam (jogos) e wikipedia (reserva). uso, na pasta backend:  node scripts/gerar-capas-sql.js

const fs = require('fs');
const path = require('path');

const UA = 'PandoraProjetoUniversitario/1.0 (trabalho de banco de dados)';

// titulos/anos/sinopses iguais aos do catalog.ts do front, pra capas.ts achar a obra pelo titulo
const itens = [
  { tipo: 'LIVRO', titulo: 'O Último Desejo', ano: 1993, busca: { title: 'The Last Wish', author: 'Sapkowski' },
    sinopse: 'Contos que apresentam Geralt de Rívia, o bruxo caçador de monstros, e as escolhas difíceis entre o mal menor e o mal maior.' },
  { tipo: 'LIVRO', titulo: 'Duna', ano: 1965, busca: { title: 'Dune', author: 'Frank Herbert' },
    sinopse: 'No deserto de Arrakis, o jovem Paul Atreides se vê no centro da disputa pela especiaria mais valiosa do universo.' },
  { tipo: 'LIVRO', titulo: 'A Sociedade do Anel (livro)', ano: 1954, busca: { title: 'The Fellowship of the Ring', author: 'Tolkien' },
    sinopse: 'Frodo recebe o Um Anel e parte com a Sociedade numa jornada para destruí-lo.' },
  { tipo: 'LIVRO', titulo: 'Androides Sonham com Ovelhas Elétricas?', ano: 1968, busca: { title: 'Do Androids Dream of Electric Sheep?', author: 'Philip K. Dick' },
    sinopse: 'Um caçador de androides questiona o que torna alguém humano num mundo pós-apocalíptico.' },

  { tipo: 'JOGO', titulo: 'The Witcher 3: Wild Hunt', ano: 2015, autor: 'CD Projekt RED', busca: 'The Witcher 3: Wild Hunt',
    sinopse: 'Em mundo aberto, Geralt procura a filha adotiva Ciri enquanto a Caçada Selvagem ameaça o continente.' },
  { tipo: 'JOGO', titulo: 'League of Legends', ano: 2009, autor: 'Riot Games', busca: 'League of Legends',
    sinopse: 'Partidas rápidas entre dois times de campeões. Ideal para sessões curtas.' },
  { tipo: 'JOGO', titulo: 'Cyberpunk 2077', ano: 2020, autor: 'CD Projekt RED', busca: 'Cyberpunk 2077',
    sinopse: 'V busca um implante que promete imortalidade em Night City.' },
  { tipo: 'JOGO', titulo: 'Stardew Valley', ano: 2016, autor: 'ConcernedApe', busca: 'Stardew Valley',
    sinopse: 'Herde uma fazenda, cultive, pesque e conheça os moradores da vila.' },
  { tipo: 'JOGO', titulo: 'Hollow Knight', ano: 2017, autor: 'Team Cherry', busca: 'Hollow Knight',
    sinopse: 'Explore o reino subterrâneo de Hallownest como um pequeno cavaleiro.' },
  { tipo: 'JOGO', titulo: 'Florence', ano: 2018, autor: 'Mountains', busca: 'Florence',
    sinopse: 'Uma história de amor interativa, contada em pequenos quebra-cabeças.' },
  { tipo: 'JOGO', titulo: 'Journey', ano: 2012, autor: 'thatgamecompany', busca: 'Journey',
    sinopse: 'Uma travessia silenciosa pelo deserto rumo a uma montanha distante.' },

  { tipo: 'MUSICA', titulo: 'The Witcher 3 — Trilha Sonora', ano: 2015, minutos: 68, busca: 'The Witcher 3 Wild Hunt soundtrack Marcin Przybylowicz',
    sinopse: 'Música de inspiração folk eslava que dá identidade às estradas, tavernas e batalhas do jogo.' },
  { tipo: 'MUSICA', titulo: 'Dune: Part Two (Soundtrack)', ano: 2024, minutos: 92, busca: 'Dune Part Two soundtrack Hans Zimmer',
    sinopse: 'Texturas graves, vozes e percussão que transformam o deserto em personagem.' },
  { tipo: 'MUSICA', titulo: 'Arcane: League of Legends (Trilha)', ano: 2021, minutos: 54, busca: 'Arcane League of Legends soundtrack',
    sinopse: 'Coletânea que mistura rock, eletrônica e orquestra para embalar a série.' },
  { tipo: 'MUSICA', titulo: 'O Senhor dos Anéis (Trilha)', ano: 2001, minutos: 70, busca: 'The Lord of the Rings The Fellowship of the Ring soundtrack Howard Shore',
    sinopse: 'Temas marcantes do Condado, de Rivendell e das Minas de Moria.' },
  { tipo: 'MUSICA', titulo: 'Interstellar (Trilha)', ano: 2014, minutos: 72, busca: 'Interstellar soundtrack Hans Zimmer',
    sinopse: 'Órgão, cordas e silêncio para a vastidão do espaço.' },
  { tipo: 'MUSICA', titulo: 'In Rainbows', ano: 2007, minutos: 42, busca: 'In Rainbows Radiohead',
    sinopse: 'Álbum intimista que combina guitarras delicadas e eletrônica.' },
  { tipo: 'MUSICA', titulo: 'Kind of Blue', ano: 1959, minutos: 46, busca: 'Kind of Blue Miles Davis',
    sinopse: 'Um marco do jazz modal, gravado quase todo em primeira tomada.' },
];

async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`http ${r.status}`);
  return r.json();
}

async function capaLivro({ title, author }) {
  const d = await getJson(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=1&fields=title,cover_i`);
  const b = d.docs?.[0];
  return b?.cover_i ? { url: `https://covers.openlibrary.org/b/id/${b.cover_i}-L.jpg`, achou: b.title } : null;
}

async function capaMusica(termo) {
  const d = await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(termo)}&entity=album&limit=1`);
  const a = d.results?.[0];
  // a url vem em 100x100, trocando o tamanho no final da url sai em 600x600
  return a ? { url: a.artworkUrl100.replace('100x100bb', '600x600bb'), achou: `${a.collectionName} - ${a.artistName}` } : null;
}

async function capaJogo(termo) {
  const d = await getJson(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(termo)}&cc=us&l=en`);
  const lista = d.items || [];
  const it = lista.find((x) => x.name.toLowerCase() === termo.toLowerCase());
  if (!it) return null;
  const base = `https://cdn.akamai.steamstatic.com/steam/apps/${it.id}`;
  // pega o pôster vertical; se o jogo nao tiver, usa o banner horizontal
  const vertical = `${base}/library_600x900.jpg`;
  const ok = await fetch(vertical, { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
  return { url: ok ? vertical : `${base}/header.jpg`, achou: it.name };
}

async function capaWiki(titulo) {
  const d = await getJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo)}`);
  return d.thumbnail?.source ? { url: d.thumbnail.source, achou: `wikipedia: ${d.title}` } : null;
}

async function resolverCapa(it) {
  try {
    const r = it.tipo === 'LIVRO' ? await capaLivro(it.busca)
      : it.tipo === 'MUSICA' ? await capaMusica(it.busca)
      : await capaJogo(it.busca);
    if (r) return r;
  } catch (e) { /* cai na wikipedia */ }
  try { return await capaWiki(it.tipo === 'JOGO' ? it.titulo : it.busca.title || it.titulo); } catch (e) { return null; }
}

// o sql sai so com ascii: acento vira UNISTR('\00E9'), assim nao quebra no pipe do powershell/docker
function lit(s) {
  if (s == null) return 'NULL';
  const partes = [];
  let buf = '';
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if (c < 128) {
      buf += ch === "'" ? "''" : ch;
    } else {
      if (buf) { partes.push("'" + buf + "'"); buf = ''; }
      partes.push("UNISTR('\\" + c.toString(16).toUpperCase().padStart(4, '0') + "')");
    }
  }
  if (buf) partes.push("'" + buf + "'");
  return partes.length ? partes.join(' || ') : "''";
}

function bloco(it, capa) {
  const t = lit(it.titulo);
  const sub = it.tipo === 'LIVRO'
    ? 'INSERT INTO pandora.Livro (idMidia) VALUES (v);'
    : it.tipo === 'JOGO'
      ? `INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, ${lit(it.autor)});`
      : `INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, ${it.minutos * 60}, ${t});`;
  // se a midia ja existe, so preenche a capa quando estiver vazia (da pra rodar mais de uma vez)
  return [
    'DECLARE',
    '  v NUMBER;',
    '  n NUMBER;',
    'BEGIN',
    `  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = '${it.tipo}' AND titulo = ${t};`,
    '  IF n = 0 THEN',
    '    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)',
    `    VALUES (${t}, '${it.tipo}', ${it.ano}, ${lit(it.sinopse)}, ${lit(capa)})`,
    '    RETURNING idMidia INTO v;',
    `    ${sub}`,
    '  ELSE',
    `    UPDATE pandora.Midia SET capaUrl = ${lit(capa)} WHERE tipoMidia = '${it.tipo}' AND titulo = ${t} AND capaUrl IS NULL;`,
    '  END IF;',
    '  COMMIT;',
    'END;',
    '/',
  ].join('\n');
}

async function main() {
  const blocos = [];
  for (const it of itens) {
    const r = await resolverCapa(it);
    console.log(r ? 'ok    ' : 'SEM CAPA', it.tipo.padEnd(6), it.titulo, '->', r ? `${r.achou} | ${r.url}` : '-');
    blocos.push(bloco(it, r?.url ?? null));
  }
  const sql = ['SET DEFINE OFF', ...blocos, 'EXIT;', ''].join('\n');
  const destino = path.join(__dirname, '..', '..', 'db', 'seed_outras_midias.sql');
  fs.writeFileSync(destino, sql, 'utf8');
  console.log('\nsql gerado em', destino);
}

main().catch((e) => { console.error(e.message); process.exit(1); });