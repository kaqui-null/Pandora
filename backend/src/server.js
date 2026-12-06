require('dotenv').config();

const http = require("http")
const { Server } = require("socket.io")

const app = require('./app');
const db = require('./config/database');

const PORT = process.env.PORT || 3000;

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ['GET', 'POST']
    }
})

require('./sockets/chatSocket')(io);

async function startServer() {
    try {

        await db.initialize();

        console.log('database connected');

        server.listen(PORT, () => {
            console.log(`Server running on port: ${PORT}`);
        });
    } catch (e) {
        console.error('Server initialization failed:', e);
        process.exit(1);
    }
}

startServer();
