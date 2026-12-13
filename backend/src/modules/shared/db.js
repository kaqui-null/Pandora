const db = require("../../config/database")
const oracledb = require('oracledb')

async function withConnection(f) {
    const connection = await db.getConnection()
    try {
        return await f(connection)
    } finally {
        await db.closeConnection(connection)
    }
}

async function query(connection, sql, binds = {}) {
    const result = await connection.execute(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT })
    return result.rows || []
}

function positiveId(value, field = 'id') {
    const n = Number(value) 
    if (!Number.isSafeInteger(n) || n <= 0) {
        const error = new Error(`${field} inválido`)
        error.status = 400
        throw error
    }
    return n
}

function requiredText(value, field, max) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
        const error = new Error(`${field} é obrigatório e/ou deve ter até ${max} characteres`)
        error.status = 400
        throw error
    }
    return value.trim()
}

module.exports = {
    withConnection,
    query,
    positiveId,
    requiredText,
    oracledb
}