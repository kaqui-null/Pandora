require('dotenv').config();

const http = require("http")
const { Server } = require("socket.io")

const app = require('./app');
const db = require('./config/database');

const PORT = process.env.PORT || 3000;
const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
})

require('./sockets/chatSocket')(io);

async function startServer() {
    try {

        await db.initialize();

        console.log('database connected');

        server.listen(PORT, () => {
            console.log(`Pandora's API running on port: ${PORT}`);
        });
    } catch (e) {
        console.error('Server initialization failed:', e);
        process.exit(1);
    }
}

async function shutdown() {
    io.close()
    server.close( async () => {
        await db.closePool()
        process.exit(0)
    })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

startServer();