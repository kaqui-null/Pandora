const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('../config/database');

function getPublicUser(row) {
    return {
        id: row.IDUSUARIO,
        nomeUsuario: row.NOMEUSUARIO,
        nomeExibicao: row.NOMEEXIBICAO,
        email: row.EMAIL,
        fotoPerfil: row.FOTOPERFIL,
        bio: row.BIO,
        tipoPerfil: row.TIPOPERFIL,
    };
}

exports.register = async (req, res) => {
    let connection;
    try {
        const { nome, nomeExibicao, usuario, nomeUsuario, email, senha, senhaHash } = req.body;
        const password = senha || senhaHash;
        const displayName = nomeExibicao || nome;
        const username = nomeUsuario || usuario;

        if (!displayName || !username || !email || !password) {
            return res.status(400).json({ error: 'Informe nome, nome de usuário, e-mail e senha' });
        }

        connection = await db.getConnection();
        const hashed = await bcrypt.hash(password, 10);
        const result = await connection.execute(
            `INSERT INTO pandora.Usuario (nomeUsuario, nomeExibicao, email, senhaHash)
             VALUES (:nomeUsuario, :nomeExibicao, :email, :senhaHash)
             RETURNING idUsuario INTO :idUsuario`,
            {
                nomeUsuario: username,
                nomeExibicao: displayName,
                email,
                senhaHash: hashed,
                idUsuario: { dir: db.oracledb.BIND_OUT, type: db.oracledb.NUMBER },
            },
        );
        await connection.commit();

        const id = result.outBinds.idUsuario[0];
        const token = jwt.sign({ idUsuario: id, tipoPerfil: 'PADRAO' }, process.env.JWT_SECRET || 'pandora-dev-secret', { expiresIn: '1h' });
        return res.status(201).json({
            message: 'Conta criada',
            token,
            usuario: { id, nomeUsuario: username, nomeExibicao: displayName, email, tipoPerfil: 'PADRAO' },
        });
    } catch (error) {
        if (connection) await connection.rollback();
        if (error.errorNum === 1) return res.status(409).json({ error: 'Nome de usuário ou e-mail já cadastrado' });
        console.error('Error during registration:', error);
        return res.status(500).json({ error: 'Erro ao criar conta' });
    } finally {
        await db.closeConnection(connection);
    }
};

exports.login = async (req, res) => {
    let connection;
    try {
        const { email, senha, senhaHash } = req.body;
        const password = senha || senhaHash;
        if (!email || !password) return res.status(400).json({ error: 'Informe e-mail e senha' });

        connection = await db.getConnection();
        const result = await connection.execute(
            `SELECT idUsuario, nomeUsuario, nomeExibicao, email, senhaHash, fotoPerfil, bio, tipoPerfil, statusConta
             FROM pandora.Usuario
             WHERE LOWER(email) = LOWER(:identifier) OR LOWER(nomeUsuario) = LOWER(:identifier)`,
            { identifier: email.trim() },
            { outFormat: db.oracledb.OUT_FORMAT_OBJECT },
        );

        const row = result.rows[0];
        if (!row || row.STATUSCONTA !== 'ATIVO') return res.status(401).json({ error: 'E-mail ou senha incorretos' });
        const valid = await bcrypt.compare(password, row.SENHAHASH);
        if (!valid) return res.status(401).json({ error: 'E-mail ou senha incorretos' });

        const usuario = getPublicUser(row);
        const token = jwt.sign(
            { idUsuario: usuario.id, tipoPerfil: usuario.tipoPerfil },
            process.env.JWT_SECRET || 'pandora-dev-secret',
            { expiresIn: '1h' },
        );
        return res.status(200).json({ message: 'Login realizado', token, usuario });
    } catch (error) {
        console.error('Error during login:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    } finally {
        await db.closeConnection(connection);
    }
};