const db = require("../src/config/database");
const oracledb = require("oracledb")

async function getUserChatHistory(userId) {
    const connection = await db.getConnection();

    try {
        const result = await connection.execute(
            `
            SELECT 
                c.idChat,
                c.tipo,
                c.nomeGrupo,
                c.dataCriacao,
                (
                    SELECT MAX(m.dataEnvio)
                    FROM pandora.Mensagem m
                    WHERE m.idChat = c.idChat
                ) AS ultimaMensagem
            FROM pandora.Chat c
            JOIN pandora.ParticipanteChat p
                ON p.idChat = c.idChat
            WHERE p.idUsuario = :idUsuario
            ORDER BY ultimaMensagem DESC NULLS LAST
            `,
            { idUsuario },
            { outFormat: db.oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    } finally {
        await connection.close();
    }
}

async function createChat(tipo, nomeGrupo, participantes) {
    const connection = await db.getConnection()

    try {
        await connection.execute(
            `
            INSERT INTO pandora.Chat (tipo, nomeGrupo)
            VALUES (:tipo, :nome)
            `,
            { tipo, nomeGrupo },
            { autoCommit: false }
        );

        const chatResult = await connection.execute(
            `
            SELECT idChat
            FROM pandora.Chat
            WHERE idChat = (
                SELECT MAX(idChat)
                FROM pandora.Chat
            )
            `,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const idChat = chatResult.rows[0].IDCHAT

        for (const idUsuario of participantes) {
            await connection.execute(
                `
                INSERT INTO pandora.ParticipanteChat
                    (idChat, idUsuario)
                VALUES (:idChat, :idUsuario)
                `,
                { idChat, idUsuario },
                { autoCommit: false }
            );
        }

        await connection.commit();
        return idChat
    } catch (error) {
        await connection.rollback();
        throw error
    } finally {
        await connection.close();
    }
}

async function isParticipant(idChat, idUsuario) {
    const connection = await db.getConnection();
    
    try {
        const result = await connection.execute(
            `
            SELECT 1
            FROM pandora.ParticipanteChat
            WHERE idChat = :idChat
            AND idUsuario = :idUsuario
            `,
            { idChat, idUsuario }
        );

        return result.rows.length > 0
    } finally {
        await connection.close()
    }
}

async function getMessage(idChat) {
    const connection = await db.getConnection()

    try {
        const result = await connection.execute(
            `
            SELECT
                m.idMenssagem,
                m.idChat,
                m.idRemetente,
                u.nomeUsuario,
                m.idMidiaCompartilhada,
                m.conteudo,
                m.dataEnvio
            FROM pandora.Mensagem m
            JOIN pandora.Usuario u
                ON u.idUsuarion = m.idRemetente
            WHERE m.idChat = :idChat
            ORDER BY m.dataEnvio ASC
            `,
            { idChat },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        )

        return result.rows
    } finally {
        await connection.close()
    }
}

async function sendMessage(
    idChat,
    idRemetente,
    conteudo,
    idMidiaCompartilhada,
    idAvaliacaoCompartilhada
) {
    const connection = await db.getConnection()

    try {
        const result = await connection.execute(
            `
            INSERT INTO pandora.Mensagem (
                idChat,
                idRemetente,
                conteudo,
                idMidiaCompartilhada,
                idAvaliacaoCompartilhada
            ) VALUES (
                :idChat,
                :idRemetente,
                :conteudo,
                :idMidiaCompartilhada,
                :idAvaliacaoCompartilhada
            )
            RETURNING idMensagem INTO :idMensagem
            `,
            {
                idChat,
                idRemetente,
                conteudo: connection || null,
                idMidiaCompartilhada: idMidiaCompartilhada || null,
                idAvaliacaoCompartilhada: idAvaliacaoCompartilhada || null,
                idMensagem: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER
                }
            },
            { autoCommit: true }
        )

        return result.outBinds.idMensagem[0]
    } finally {
        await connection.close()
    }
}

module.exports = {
    getUserChatHistory,
    createChat,
    isParticipant,
    getMessage,
    sendMessage
}


