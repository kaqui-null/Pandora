const oracledb = require('oracledb');

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
};

let pool;

async const initializeDatabase = async () => {
    try {
        pool = await oracledb.createPool({
            ...dbConfig,
            poolMin: Number(process.env.DB_POOL_MIN || 1),
            poolMax: Number(process.env.DB_POOL_MAX || 10),
            poolIncrement: Number(process.env.DB_POOL_ICREMENT || 1)
        });

        console.log('OracleDB connection pool created successfully');
        return pool
    } catch (error) {
        console.error('Error creating OracleDB connection pool:', error);
        throw error;
    }
}

async const getConnection = async () => {
    try {
        const connection = await oracledb.getConnection();
        return connection;
    } catch (error) {
        console.error('Error getting OracleDB connection:', error);
        throw error;
    }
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

async function closePool(pool){
    if (pool) {await pool.close(10); pool = null}
}

module.exports = {
    initializeDatabase,
    getConnection,
    closeConnection,
    closePool,
    oracledb
};