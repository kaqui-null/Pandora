SET DEFINE OFF

-- usuarios de demonstracao (senhaHash invalido de proposito: nao fazem login)
INSERT INTO Usuario (nomeUsuario, email, senhaHash, nomeExibicao) VALUES ('ana_lima', 'ana@pandora.demo', 'DEMO_SEM_LOGIN', 'Ana Lima');
INSERT INTO Usuario (nomeUsuario, email, senhaHash, nomeExibicao) VALUES ('lucas_melo', 'lucas@pandora.demo', 'DEMO_SEM_LOGIN', 'Lucas Melo');
INSERT INTO Usuario (nomeUsuario, email, senhaHash, nomeExibicao) VALUES ('bia_rocha', 'bia@pandora.demo', 'DEMO_SEM_LOGIN', 'Bia Rocha');
INSERT INTO Usuario (nomeUsuario, email, senhaHash, nomeExibicao, tipoPerfil) VALUES ('mod_carlos', 'carlos@pandora.demo', 'DEMO_SEM_LOGIN', 'Carlos Andrade', 'MODERADOR');

-- preferencias (mod_carlos fica sem, para demonstrar o LEFT JOIN)
INSERT INTO PreferenciasUsuario (idUsuario, tempoDisponivelPadraoMinutos, perfilPublico) SELECT idUsuario, 90, 'S' FROM Usuario WHERE nomeUsuario = 'ana_lima';
INSERT INTO PreferenciasUsuario (idUsuario, tempoDisponivelPadraoMinutos, perfilPublico) SELECT idUsuario, 45, 'S' FROM Usuario WHERE nomeUsuario = 'lucas_melo';
INSERT INTO PreferenciasUsuario (idUsuario, tempoDisponivelPadraoMinutos, perfilPublico) SELECT idUsuario, 120, 'N' FROM Usuario WHERE nomeUsuario = 'bia_rocha';

-- avaliacoes (nota 0 a 5)
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.5, 'Visual impecavel.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'Dune: Part Two';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 5.0, 'Obra-prima.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'Interstellar';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.0, 'Otima continuacao.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'Blade Runner 2049';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.5, 'Animacao incrivel.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'Arcane';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.0, 'Muito bom.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'lucas_melo' AND m.titulo = 'Dune: Part Two';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 3.5, 'Classico, mas lento.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'lucas_melo' AND m.titulo = 'Blade Runner';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 3.0, 'Irregular.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'lucas_melo' AND m.titulo = 'The Witcher';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.5, 'Emocionante.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Interstellar';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 5.0, 'Educativo e lindo.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Cosmos: A Spacetime Odyssey';
INSERT INTO Avaliacao (idUsuario, idMidia, nota, comentario) SELECT u.idUsuario, m.idMidia, 4.0, 'Envolvente.' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Arcane';

-- backlog (Para Depois)
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'QUERO_VER' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'Blade Runner';
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'JOGANDO' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'ana_lima' AND m.titulo = 'League of Legends';
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'QUERO_VER' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'lucas_melo' AND m.titulo = 'Cosmos: A Spacetime Odyssey';
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'CONCLUIDO' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'lucas_melo' AND m.titulo = 'Arcane';
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'QUERO_VER' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Dune: Part Two';
INSERT INTO Backlog (idUsuario, idMidia, statusItem) SELECT u.idUsuario, m.idMidia, 'QUERO_VER' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Cyberpunk: Edgerunners';

-- seguidores
INSERT INTO Seguidor (idSeguidor, idSeguido) SELECT a.idUsuario, b.idUsuario FROM Usuario a, Usuario b WHERE a.nomeUsuario = 'lucas_melo' AND b.nomeUsuario = 'ana_lima';
INSERT INTO Seguidor (idSeguidor, idSeguido) SELECT a.idUsuario, b.idUsuario FROM Usuario a, Usuario b WHERE a.nomeUsuario = 'bia_rocha' AND b.nomeUsuario = 'ana_lima';
INSERT INTO Seguidor (idSeguidor, idSeguido) SELECT a.idUsuario, b.idUsuario FROM Usuario a, Usuario b WHERE a.nomeUsuario = 'ana_lima' AND b.nomeUsuario = 'lucas_melo';

-- comentario e resposta (hierarquia pelo idComentarioPai)
INSERT INTO Comentario (idUsuario, idMidia, conteudo) SELECT u.idUsuario, m.idMidia, 'Alguem mais achou a trilha sonora perfeita?' FROM Usuario u, Midia m WHERE u.nomeUsuario = 'bia_rocha' AND m.titulo = 'Interstellar';
INSERT INTO Comentario (idUsuario, idMidia, idComentarioPai, conteudo) SELECT u.idUsuario, c.idMidia, c.idComentario, 'Com certeza, o orgao ficou marcante.' FROM Usuario u, Comentario c WHERE u.nomeUsuario = 'ana_lima' AND c.conteudo = 'Alguem mais achou a trilha sonora perfeita?';

-- denuncia aberta (sem moderador)
INSERT INTO Denuncia (idDenunciante, motivo) SELECT idUsuario, 'Comentario com spoiler sem aviso.' FROM Usuario WHERE nomeUsuario = 'bia_rocha';

COMMIT;