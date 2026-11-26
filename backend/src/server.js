require('dotenv').config();

const app = require('./app');
const oracledb = require('oracledb');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {

        await oracledb.createPool({
            user: process.env.USER,
            password: process.env.PASSWORD,
            connectString: process.env.DB_CONNECT_STRING
        });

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
