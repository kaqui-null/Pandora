CREATE TABLE pandora.Usuario (
    idUsuario     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nomeUsuario   VARCHAR2(50)  NOT NULL UNIQUE,
    email         VARCHAR2(120) NOT NULL UNIQUE,
    senhaHash     VARCHAR2(255) NOT NULL,
    nomeExibicao  VARCHAR2(100) NOT NULL,
    fotoPerfil    VARCHAR2(500),
    bio           VARCHAR2(500),
    tipoPerfil    VARCHAR2(20)  DEFAULT 'PADRAO' NOT NULL,
    statusConta   VARCHAR2(20)  DEFAULT 'ATIVO' NOT NULL,
    dataCadastro  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP NOT NULL,
    ultimoAcesso  TIMESTAMP
);

CREATE TABLE pandora.Seguidor (
    idSeguidor NUMBER NOT NULL,
    idSeguido  NUMBER NOT NULL,
    dataInicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pk_seguidor PRIMARY KEY (idSeguidor, idSeguido),
    CONSTRAINT fk_seguidor_origem FOREIGN KEY (idSeguidor) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_seguidor_alvo FOREIGN KEY (idSeguido) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT chk_nao_auto_seguir CHECK (idSeguidor <> idSeguido)
);

CREATE TABLE pandora.PreferenciasUsuario (
    idUsuario                      NUMBER PRIMARY KEY,
    tempoDisponivelPadraoMinutos   NUMBER(6) DEFAULT 60 NOT NULL,
    perfilPublico                  CHAR(1)   DEFAULT 'S' NOT NULL CHECK (perfilPublico IN ('S', 'N')),
    receberNotificacoes            CHAR(1)   DEFAULT 'S' NOT NULL CHECK (receberNotificacoes IN ('S', 'N')),
    CONSTRAINT fk_pref_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario)
);

CREATE TABLE pandora.Midia (
    idMidia        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo         VARCHAR2(200) NOT NULL,
    tipoMidia      VARCHAR2(20)  NOT NULL CHECK (tipoMidia IN ('FILME', 'SERIE', 'JOGO', 'LIVRO', 'MUSICA')),
    anoLancamento  NUMBER(4),
    sinopse        VARCHAR2(2000),
    capaUrl        VARCHAR2(500),
    CONSTRAINT uq_midia_id_tipo UNIQUE (idMidia, tipoMidia)
);

CREATE TABLE pandora.Filme (
    idMidia        NUMBER PRIMARY KEY,
    duracaoMinutos NUMBER(5),
    diretor        VARCHAR2(150),
    CONSTRAINT fk_filme_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.Serie (
    idMidia       NUMBER PRIMARY KEY,
    temporadas    NUMBER(4),
    episodios     NUMBER(6),
    statusSerie   VARCHAR2(30),
    CONSTRAINT fk_serie_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.Jogo (
    idMidia       NUMBER PRIMARY KEY,
    plataforma    VARCHAR2(100),
    desenvolvedor VARCHAR2(150),
    CONSTRAINT fk_jogo_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.Livro (
    idMidia    NUMBER PRIMARY KEY,
    isbn       VARCHAR2(20),
    numPaginas NUMBER(6),
    editora    VARCHAR2(120),
    CONSTRAINT fk_livro_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.Musica (
    idMidia         NUMBER PRIMARY KEY,
    duracaoSegundos NUMBER(6),
    album           VARCHAR2(150),
    isrc            VARCHAR2(20),
    CONSTRAINT fk_musica_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.ProducaoAutor (
    idAutor   NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome      VARCHAR2(150) NOT NULL,
    biografia VARCHAR2(1000)
);

CREATE TABLE pandora.Participa (
    idMidia NUMBER NOT NULL,
    idAutor NUMBER NOT NULL,
    papel   VARCHAR2(80),
    CONSTRAINT pk_participa PRIMARY KEY (idMidia, idAutor),
    CONSTRAINT fk_participa_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT fk_participa_autor FOREIGN KEY (idAutor) REFERENCES pandora.ProducaoAutor (idAutor)
);

CREATE TABLE pandora.Universo (
    idUniverso NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome       VARCHAR2(150) NOT NULL UNIQUE,
    descricao  VARCHAR2(1000)
);

CREATE TABLE pandora.ConexaoMidia (
    idConexao      NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUniverso     NUMBER,
    idMidiaOrigem  NUMBER NOT NULL,
    idMidiaDestino NUMBER NOT NULL,
    tipoConexao    VARCHAR2(80),
    CONSTRAINT fk_conexao_universo FOREIGN KEY (idUniverso) REFERENCES pandora.Universo (idUniverso),
    CONSTRAINT fk_conexao_origem FOREIGN KEY (idMidiaOrigem) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT fk_conexao_destino FOREIGN KEY (idMidiaDestino) REFERENCES pandora.Midia (idMidia)
);

CREATE TABLE pandora.Avaliacao (
    idAvaliacao NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario   NUMBER NOT NULL,
    idMidia     NUMBER NOT NULL,
    nota        NUMBER(3,1) NOT NULL,
    comentario  VARCHAR2(1000),
    dataCriacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_avaliacao_nota CHECK (nota BETWEEN 0 AND 5),
    CONSTRAINT fk_avaliacao_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_avaliacao_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT uq_avaliacao_usuario_midia UNIQUE (idUsuario, idMidia)
);

CREATE TABLE pandora.Comentario (
    idComentario    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario       NUMBER NOT NULL,
    idMidia         NUMBER NOT NULL,
    idComentarioPai NUMBER,
    conteudo        VARCHAR2(2000) NOT NULL,
    dataCriacao     TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_comentario_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_comentario_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT fk_comentario_pai FOREIGN KEY (idComentarioPai) REFERENCES pandora.Comentario (idComentario)
);

CREATE TABLE pandora.CurtidaComentario (
    idUsuario    NUMBER NOT NULL,
    idComentario NUMBER NOT NULL,
    dataCurtida  TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pk_curtida_comentario PRIMARY KEY (idUsuario, idComentario),
    CONSTRAINT fk_curtida_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_curtida_comentario FOREIGN KEY (idComentario) REFERENCES pandora.Comentario (idComentario)
);

CREATE TABLE pandora.Backlog (
    idBacklog  NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario  NUMBER NOT NULL,
    idMidia    NUMBER NOT NULL,
    statusItem VARCHAR2(30) DEFAULT 'QUERO_VER' NOT NULL,
    dataAdicao TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_backlog_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_backlog_midia FOREIGN KEY (idMidia) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT uq_backlog_usuario_midia UNIQUE (idUsuario, idMidia)
);

CREATE TABLE pandora.Chat (
    idChat      NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo        VARCHAR2(20) NOT NULL CHECK (tipo IN ('PRIVADO', 'GRUPO')),
    nomeGrupo   VARCHAR2(120),
    dataCriacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE pandora.ParticipanteChat (
    idChat      NUMBER NOT NULL,
    idUsuario   NUMBER NOT NULL,
    dataEntrada TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pk_participante_chat PRIMARY KEY (idChat, idUsuario),
    CONSTRAINT fk_part_chat FOREIGN KEY (idChat) REFERENCES pandora.Chat (idChat),
    CONSTRAINT fk_part_usuario FOREIGN KEY (idUsuario) REFERENCES pandora.Usuario (idUsuario)
);

CREATE TABLE pandora.Mensagem (
    idMensagem              NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idChat                  NUMBER NOT NULL,
    idRemetente             NUMBER NOT NULL,
    idMidiaCompartilhada    NUMBER,
    idAvaliacaoCompartilhada NUMBER,
    conteudo                VARCHAR2(2000),
    dataEnvio               TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_msg_chat FOREIGN KEY (idChat) REFERENCES pandora.Chat (idChat),
    CONSTRAINT fk_msg_remetente FOREIGN KEY (idRemetente) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_msg_midia FOREIGN KEY (idMidiaCompartilhada) REFERENCES pandora.Midia (idMidia),
    CONSTRAINT fk_msg_avaliacao FOREIGN KEY (idAvaliacaoCompartilhada) REFERENCES pandora.Avaliacao (idAvaliacao)
);

CREATE TABLE pandora.Denuncia (
    idDenuncia     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idDenunciante  NUMBER NOT NULL,
    idModerador    NUMBER,
    motivo         VARCHAR2(1000) NOT NULL,
    statusDenuncia VARCHAR2(25) DEFAULT 'ABERTA' NOT NULL,
    dataCriacao    TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_denuncia_denunciante FOREIGN KEY (idDenunciante) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT fk_denuncia_moderador FOREIGN KEY (idModerador) REFERENCES pandora.Usuario (idUsuario),
    CONSTRAINT chk_denunciante_moderador CHECK (idModerador IS NULL OR idDenunciante <> idModerador)
);

COMMIT;