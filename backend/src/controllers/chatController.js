const chatService = require("../../services/chatService")

async function getChats(req, res) {
    try {
        const chats = await chatService.getUserChatHistory(req.user.idUsuario)
        res.json(chats)
    } catch (error) {
        console.error();
        res.status(500).json({ message: "Erro ao buscar chats" })
    }
}

async function createChat(req, res) {
    try {
        const { tipo, nomeGrupo, participantes } = req.body

        if (!['PRIVADO', 'GRUPO'].includes(tipo)) {
            return res.status(400).json({
                message: "Tipo de chat inválido"
            })
        }

        if (!Array.isArray(participantes) || participantes.length === 0) {
            return res.status(400).json({
                message: "Informe os participantes"
            })
        }

        if (tipo == "GRUPO" && !nomeGrupo?.trim()) {
            return res.status(400).json({
                message: "O grupo precisa de um nome"
            })
        }

        if (tipo === 'PRIVADO' && participantes.length !== 1) {
            return res.status(400).json({
                message: 'Chat privado deve ter apenas outro participante'
            });
        }

        const usuarios = [
            ...new Set([
                req.user.idUsuario,
                ...participantes.map(Number)
            ])
        ];

        const idChat = await chatService.createChat(
            tipo, 
            tipo == 'GRUPO' ? nomeGrupo.trim() : null,
            usuarios
        );

        res.status(201).json({
            message: "Chat criado",
            idChat
        })
    } catch (error) {
        console.error();
        res.status(500).json({ message: "Erro ao criar chat" })
    }
}

async function getMessages(req, res) {
    try {
        const idChat = Number(req.params.id);

        if (!Number.isSafeInteger(idChat) || idChat <= 0) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const autorizado = await chatService.isParticipant(
            idChat,
            req.user.idUsuario
        );

        if (!autorizado) {
            return res.status(403).json({
                message: 'Você não participa deste chat'
            });
        }

        const messages = await chatService.getMessages(idChat);

        res.json(messages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar mensagens' });
    }
}

async function sendMessage(req, res) {
    try {
        const idChat = Number(req.params.id);
        const idRemetente = req.user.idUsuario;

        const {
            conteudo,
            idMidiaCompartilhada,
            idAvaliacaoCompartilhada
        } = req.body;

        if (!Number.isSafeInteger(idChat) || idChat <= 0) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        if (
            !conteudo?.trim() &&
            !idMidiaCompartilhada &&
            !idAvaliacaoCompartilhada
        ) {
            return res.status(400).json({
                message: 'Mensagem vazia'
            });
        }

        if (conteudo && conteudo.length > 2000) {
            return res.status(400).json({
                message: 'Mensagem excede o limite de caracteres'
            });
        }

        const autorizado = await chatService.isParticipant(
            idChat,
            idRemetente
        );

        if (!autorizado) {
            return res.status(403).json({
                message: 'Você não participa deste chat'
            });
        }

        const idMensagem = await chatService.sendMessage(
            idChat,
            idRemetente,
            conteudo,
            idMidiaCompartilhada,
            idAvaliacaoCompartilhada
        );

        res.status(201).json({
            message: 'Mensagem enviada',
            idMensagem
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao enviar mensagem' });
    }
}

module.exports = {
    getChats,
    createChat,
    getMessages,
    sendMessage
};


