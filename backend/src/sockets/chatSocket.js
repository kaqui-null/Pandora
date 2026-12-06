const jwt = require('jsonwebtoken');
const chatService = require('../../services/chatService');

module.exports = (io) => {

    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Token não fornecido'));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.user = {
                idUsuario: decoded.idUsuario,
                tipoPerfil: decoded.tipoPerfil
            };

            next();

        } catch (error) {
            next(new Error('Token inválido ou expirado'));
        }
    });

    io.on('connection', (socket) => {

        console.log(`Usuário ${socket.user.idUsuario} conectado`);

        socket.on('entrar-chat', async (idChat) => {
            try {
                const id = Number(idChat);

                if (!Number.isSafeInteger(id) || id <= 0) {
                    return socket.emit('erro-chat', {
                        message: 'ID de chat inválido'
                    });
                }

                const autorizado = await chatService.isParticipant(
                    id,
                    socket.user.idUsuario
                );

                if (!autorizado) {
                    return socket.emit('erro-chat', {
                        message: 'Você não participa deste chat'
                    });
                }

                socket.join(`chat-${id}`);

            } catch (error) {
                console.error(error);

                socket.emit('erro-chat', {
                    message: 'Erro ao entrar no chat'
                });
            }
        });

        socket.on('sair-chat', (idChat) => {
            socket.leave(`chat-${Number(idChat)}`);
        });

        socket.on('disconnect', () => {
            console.log(`Usuário ${socket.user.idUsuario} desconectado`);
        });
    });
};
