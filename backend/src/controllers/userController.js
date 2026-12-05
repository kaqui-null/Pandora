const client = require('../backend');
const db = require('../config/database');
const updateEntity = require('../utils/updateEntity');
const bcrypt = require('bcrypt');
const oracledb = require('oracledb');

// POST /users
const createUser = async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection();

        const { 
                nomeUsuario,
                nomeExibicao,
                email,
                senhaHash,
                fotoPerfil,
                bio,
            } = req.body;

        if (!nomeUsuario || !nomeExibicao || !email || !senhaHash) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const hashedPassword = await bcrypt.hash(senhaHash, 10);
        
        const result = await connection.execute(
            `INSERT INTO USUARIO (NOME_USUARIO, NOME_EXIBICAO, EMAIL, SENHA_HASH, FOTO_PERFIL, BIO)
             VALUES (:nomeUsuario, :nomeExibicao, :email, :senhaHash, :fotoPerfil, :bio) RETURNING ID INTO :idUsuario`,
            {
                nomeUsuario,
                nomeExibicao,
                email,
                senhaHash: hashedPassword,
                fotoPerfil: fotoPerfil || null,
                bio: bio || null,
                idUsuario: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            },
            { autoCommit: true }
        );

        res.status(201).json({ message: 'User created successfully', idUsuario: result.outBinds.idUsuario[0] });
    } catch (error) {
        console.error('Error connecting to OracleDB:', error);

        if (error.NUMBER === 1) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        return res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeError) {
                console.error('Error closing OracleDB connection:', closeError);
            }
        }
    }
    
}


// PUT /users/:id
const updateUser = async (req, res) => {
    const { idUsuario } = req.params;
    const { nomeUsuario, nomeExibicao, email, senhaHash, fotoPerfil, bio } = req.body;

    if (!idUsuario) {
        return res.status(400).json({ error: 'Missing user ID' });
    }

    try {
        const updatedFields = {};
        if (nomeUsuario) updatedFields.NOME_USUARIO = nomeUsuario;
        if (nomeExibicao) updatedFields.NOME_EXIBICAO = nomeExibicao;
        if (email) updatedFields.EMAIL = email;
        if (senhaHash) {
            const hashedPassword = await bcrypt.hash(senhaHash, 10);
            updatedFields.SENHA_HASH = hashedPassword;
        }
        if (fotoPerfil) updatedFields.FOTO_PERFIL = fotoPerfil;
        if (bio) updatedFields.BIO = bio;

        const result = await updateEntity('USUARIO', 'ID', idUsuario, updatedFields);

        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.status(200).json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeError) {
                console.error('Error closing OracleDB connection:', closeError);
            }
        }
    }
}

// GET /users
const getUser = async (req, res) => {
    const { idUsuario } = req.params;

    if (!idUsuario) {
        return res.status(400).json({ error: 'Missing user ID' });
    }

    let connection;

    try {
        connection = await oracledb.getConnection();

        const result = await connection.execute(
            `SELECT ID, NOME_USUARIO, NOME_EXIBICAO, EMAIL, FOTO_PERFIL, BIO
             FROM USUARIO
             WHERE ID = :idUsuario`,
            { idUsuario }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];
        res.status(200).json({
            idUsuario: user[0],
            nomeUsuario: user[1],
            nomeExibicao: user[2],
            email: user[3],
            fotoPerfil: user[4],
            bio: user[5]
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeError) {
                console.error('Error closing OracleDB connection:', closeError);
            }
        }
    }
}

// GET /users/:id
const getUserById = async (req, res) => {
    const { idUsuario } = req.params;

    if (!idUsuario) {
        return res.status(400).json({ error: 'Missing user ID' });
    }

    let connection;

    try {
        connection = await oracledb.getConnection();

        const result = await connection.execute(
            `SELECT ID, NOME_USUARIO, NOME_EXIBICAO, EMAIL, FOTO_PERFIL, BIO
             FROM USUARIO
             WHERE ID = :idUsuario`,
            { idUsuario }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];
        res.status(200).json({
            idUsuario: user[0],
            nomeUsuario: user[1],
            nomeExibicao: user[2],
            email: user[3],
            fotoPerfil: user[4],
            bio: user[5]
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeError) {
                console.error('Error closing OracleDB connection:', closeError);
            }
        }
    }
}

// DELETE /users/:id
const deleteUser = async (req, res) => {
    const { idUsuario } = req.params;

    if (!idUsuario) {
        return res.status(400).json({ error: 'Missing user ID' });
    }

    let connection;

    try {
        connection = await oracledb.getConnection();

        const result = await connection.execute(
            `DELETE FROM USUARIO WHERE ID = :idUsuario`,
            { idUsuario },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeError) {
                console.error('Error closing OracleDB connection:', closeError);
            }
        }
    }
}
