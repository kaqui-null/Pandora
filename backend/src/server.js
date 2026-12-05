require('dotenv').config();

const app = require('./app');
const oracledb = require('oracledb');
const db = require('./config/database');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {

        await db.initialize();

        console.log('database connected');

        // Express server
        app.listen(PORT, () => {
            console.log('Server running on port: ${PORT}');
        });
    } catch (e) {
        console.error('Server initialization failed:', e);
        process.exit(1);
    }
}

startServer();
