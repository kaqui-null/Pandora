const oracledb = require('oracledb');

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
};

async const initializeDatabase = async () => {
    try {
        await oracledb.createPool({
            ...dbConfig,
            poolMin: 1,
            poolMax: 10,
            poolIncrement: 1
        });

        console.log('OracleDB connection pool created successfully');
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

module.exports = {
    initializeDatabase,
    getConnection,
    closeConnection
};