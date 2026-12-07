const oracledb = require('oracledb');

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING || process.env.DB_CONNECTION,
};

let pool;

async function initializeDatabase() {
    if (pool) return pool;

    if (!dbConfig.user || !dbConfig.password || !dbConfig.connectString) {
        throw new Error('Configuração Oracle incompleta: defina DB_USER, DB_PASSWORD e DB_CONNECTION');
    }

    try {
        pool = await oracledb.createPool({
            ...dbConfig,
            poolMin: Number(process.env.DB_POOL_MIN || 1),
            poolMax: Number(process.env.DB_POOL_MAX || 10),
            poolIncrement: Number(process.env.DB_POOL_INCREMENT || 1),
        });
        console.log('OracleDB connection pool created successfully');
        return pool;
    } catch (error) {
        console.error('Error creating OracleDB connection pool:', error);
        throw error;
    }
}

async function getConnection() {
    if (!pool) await initializeDatabase();
    return pool.getConnection();
}

async function closeConnection(connection) {
    if (connection) {
        try {
            await connection.close();
        } catch (error) {
            console.error('Error closing OracleDB connection:', error);
        }
    }
}

async function closePool() {
    if (pool) {
        await pool.close(10);
        pool = null;
    }
}

module.exports = {
    initialize: initializeDatabase,
    initializeDatabase,
    getConnection,
    closeConnection,
    closePool,
    oracledb,
};