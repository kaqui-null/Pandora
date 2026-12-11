SET DEFINE OFF
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'LIVRO' AND titulo = 'O ' || UNISTR('\00DA') || 'ltimo Desejo';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('O ' || UNISTR('\00DA') || 'ltimo Desejo', 'LIVRO', 1993, 'Contos que apresentam Geralt de R' || UNISTR('\00ED') || 'via, o bruxo ca' || UNISTR('\00E7') || 'ador de monstros, e as escolhas dif' || UNISTR('\00ED') || 'ceis entre o mal menor e o mal maior.', 'https://upload.wikimedia.org/wikipedia/en/1/14/Andrzej_Sapkowski_-_The_Last_Wish.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Livro (idMidia) VALUES (v);
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://upload.wikimedia.org/wikipedia/en/1/14/Andrzej_Sapkowski_-_The_Last_Wish.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled' WHERE tipoMidia = 'LIVRO' AND titulo = 'O ' || UNISTR('\00DA') || 'ltimo Desejo' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'LIVRO' AND titulo = 'Duna';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Duna', 'LIVRO', 1965, 'No deserto de Arrakis, o jovem Paul Atreides se v' || UNISTR('\00EA') || ' no centro da disputa pela especiaria mais valiosa do universo.', 'https://covers.openlibrary.org/b/id/11481354-L.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Livro (idMidia) VALUES (v);
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://covers.openlibrary.org/b/id/11481354-L.jpg' WHERE tipoMidia = 'LIVRO' AND titulo = 'Duna' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'LIVRO' AND titulo = 'A Sociedade do Anel (livro)';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('A Sociedade do Anel (livro)', 'LIVRO', 1954, 'Frodo recebe o Um Anel e parte com a Sociedade numa jornada para destru' || UNISTR('\00ED') || '-lo.', 'https://covers.openlibrary.org/b/id/14627060-L.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Livro (idMidia) VALUES (v);
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://covers.openlibrary.org/b/id/14627060-L.jpg' WHERE tipoMidia = 'LIVRO' AND titulo = 'A Sociedade do Anel (livro)' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'LIVRO' AND titulo = 'Androides Sonham com Ovelhas El' || UNISTR('\00E9') || 'tricas?';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Androides Sonham com Ovelhas El' || UNISTR('\00E9') || 'tricas?', 'LIVRO', 1968, 'Um ca' || UNISTR('\00E7') || 'ador de androides questiona o que torna algu' || UNISTR('\00E9') || 'm humano num mundo p' || UNISTR('\00F3') || 's-apocal' || UNISTR('\00ED') || 'ptico.', 'https://covers.openlibrary.org/b/id/207515-L.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Livro (idMidia) VALUES (v);
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://covers.openlibrary.org/b/id/207515-L.jpg' WHERE tipoMidia = 'LIVRO' AND titulo = 'Androides Sonham com Ovelhas El' || UNISTR('\00E9') || 'tricas?' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'The Witcher 3: Wild Hunt';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('The Witcher 3: Wild Hunt', 'JOGO', 2015, 'Em mundo aberto, Geralt procura a filha adotiva Ciri enquanto a Ca' || UNISTR('\00E7') || 'ada Selvagem amea' || UNISTR('\00E7') || 'a o continente.', 'https://cdn.akamai.steamstatic.com/steam/apps/292030/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'CD Projekt RED');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/292030/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'The Witcher 3: Wild Hunt' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'League of Legends';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('League of Legends', 'JOGO', 2009, 'Partidas r' || UNISTR('\00E1') || 'pidas entre dois times de campe' || UNISTR('\00F5') || 'es. Ideal para sess' || UNISTR('\00F5') || 'es curtas.', 'https://cdn.akamai.steamstatic.com/steam/apps/1276800/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'Riot Games');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/1276800/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'League of Legends' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'Cyberpunk 2077';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Cyberpunk 2077', 'JOGO', 2020, 'V busca um implante que promete imortalidade em Night City.', 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'CD Projekt RED');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/1091500/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'Cyberpunk 2077' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'Stardew Valley';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Stardew Valley', 'JOGO', 2016, 'Herde uma fazenda, cultive, pesque e conhe' || UNISTR('\00E7') || 'a os moradores da vila.', 'https://cdn.akamai.steamstatic.com/steam/apps/413150/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'ConcernedApe');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/413150/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'Stardew Valley' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'Hollow Knight';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Hollow Knight', 'JOGO', 2017, 'Explore o reino subterr' || UNISTR('\00E2') || 'neo de Hallownest como um pequeno cavaleiro.', 'https://cdn.akamai.steamstatic.com/steam/apps/367520/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'Team Cherry');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/367520/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'Hollow Knight' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'Florence';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Florence', 'JOGO', 2018, 'Uma hist' || UNISTR('\00F3') || 'ria de amor interativa, contada em pequenos quebra-cabe' || UNISTR('\00E7') || 'as.', 'https://cdn.akamai.steamstatic.com/steam/apps/1102130/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'Mountains');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/1102130/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'Florence' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'JOGO' AND titulo = 'Journey';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Journey', 'JOGO', 2012, 'Uma travessia silenciosa pelo deserto rumo a uma montanha distante.', 'https://cdn.akamai.steamstatic.com/steam/apps/638230/library_600x900.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Jogo (idMidia, desenvolvedor) VALUES (v, 'thatgamecompany');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://cdn.akamai.steamstatic.com/steam/apps/638230/library_600x900.jpg' WHERE tipoMidia = 'JOGO' AND titulo = 'Journey' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'The Witcher 3 ' || UNISTR('\2014') || ' Trilha Sonora';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('The Witcher 3 ' || UNISTR('\2014') || ' Trilha Sonora', 'MUSICA', 2015, 'M' || UNISTR('\00FA') || 'sica de inspira' || UNISTR('\00E7') || UNISTR('\00E3') || 'o folk eslava que d' || UNISTR('\00E1') || ' identidade ' || UNISTR('\00E0') || 's estradas, tavernas e batalhas do jogo.', 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/6d/dc/ff/6ddcff60-e6b8-a8e2-d048-0557611cf330/0000411611116.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 4080, 'The Witcher 3 ' || UNISTR('\2014') || ' Trilha Sonora');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/6d/dc/ff/6ddcff60-e6b8-a8e2-d048-0557611cf330/0000411611116.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'The Witcher 3 ' || UNISTR('\2014') || ' Trilha Sonora' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'Dune: Part Two (Soundtrack)';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Dune: Part Two (Soundtrack)', 'MUSICA', 2024, 'Texturas graves, vozes e percuss' || UNISTR('\00E3') || 'o que transformam o deserto em personagem.', 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/fd/b2/76/fdb276e7-ac61-856a-3eeb-36007e9fba7c/794043220425.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 5520, 'Dune: Part Two (Soundtrack)');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/fd/b2/76/fdb276e7-ac61-856a-3eeb-36007e9fba7c/794043220425.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'Dune: Part Two (Soundtrack)' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'Arcane: League of Legends (Trilha)';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Arcane: League of Legends (Trilha)', 'MUSICA', 2021, 'Colet' || UNISTR('\00E2') || 'nea que mistura rock, eletr' || UNISTR('\00F4') || 'nica e orquestra para embalar a s' || UNISTR('\00E9') || 'rie.', 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/60/cf/da/60cfdaed-e33d-4f11-dae6-12ab04b75a8c/00196922993985_Cover.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 3240, 'Arcane: League of Legends (Trilha)');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/60/cf/da/60cfdaed-e33d-4f11-dae6-12ab04b75a8c/00196922993985_Cover.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'Arcane: League of Legends (Trilha)' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'O Senhor dos An' || UNISTR('\00E9') || 'is (Trilha)';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('O Senhor dos An' || UNISTR('\00E9') || 'is (Trilha)', 'MUSICA', 2001, 'Temas marcantes do Condado, de Rivendell e das Minas de Moria.', 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/cd/de/f5/cddef582-a63b-1119-8983-53105a8f494d/mzi.bwecfgra.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 4200, 'O Senhor dos An' || UNISTR('\00E9') || 'is (Trilha)');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/cd/de/f5/cddef582-a63b-1119-8983-53105a8f494d/mzi.bwecfgra.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'O Senhor dos An' || UNISTR('\00E9') || 'is (Trilha)' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'Interstellar (Trilha)';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Interstellar (Trilha)', 'MUSICA', 2014, UNISTR('\00D3') || 'rg' || UNISTR('\00E3') || 'o, cordas e sil' || UNISTR('\00EA') || 'ncio para a vastid' || UNISTR('\00E3') || 'o do espa' || UNISTR('\00E7') || 'o.', 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/f4/5b/73/f45b735a-8d7a-9713-b217-0f8e1593c28b/794043201943.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 4320, 'Interstellar (Trilha)');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/f4/5b/73/f45b735a-8d7a-9713-b217-0f8e1593c28b/794043201943.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'Interstellar (Trilha)' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'In Rainbows';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('In Rainbows', 'MUSICA', 2007, UNISTR('\00C1') || 'lbum intimista que combina guitarras delicadas e eletr' || UNISTR('\00F4') || 'nica.', 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/dd/50/c7/dd50c790-99ac-d3d0-5ab8-e3891fb8fd52/634904032463.png/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 2520, 'In Rainbows');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/dd/50/c7/dd50c790-99ac-d3d0-5ab8-e3891fb8fd52/634904032463.png/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'In Rainbows' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
DECLARE
  v NUMBER;
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM pandora.Midia WHERE tipoMidia = 'MUSICA' AND titulo = 'Kind of Blue';
  IF n = 0 THEN
    INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
    VALUES ('Kind of Blue', 'MUSICA', 1959, 'Um marco do jazz modal, gravado quase todo em primeira tomada.', 'https://is1-ssl.mzstatic.com/image/thumb/Music/7f/9f/d6/mzi.vtnaewef.jpg/600x600bb.jpg')
    RETURNING idMidia INTO v;
    INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album) VALUES (v, 2760, 'Kind of Blue');
  ELSE
    UPDATE pandora.Midia SET capaUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music/7f/9f/d6/mzi.vtnaewef.jpg/600x600bb.jpg' WHERE tipoMidia = 'MUSICA' AND titulo = 'Kind of Blue' AND capaUrl IS NULL;
  END IF;
  COMMIT;
END;
/
EXIT;
