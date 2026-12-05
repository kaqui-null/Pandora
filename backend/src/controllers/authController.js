const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const oracledb = require('oracledb');


exports.login = async (req, res) => {
    let connection;

    try {
        connection = await oracledb.getConnection();

        const { email, senhaHash } = req.body;

        if (!email || !senhaHash) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const result = await connection.execute(
            `SELECT ID_USUARIO , NOME_USUARIO, NOME_EXIBICAO, EMAIL, SENHA_HASH FROM USUARIO WHERE EMAIL = :identifier OR NOME_USUARIO = :identifier`,
            { identifier: email },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = result.rows[0];
        const isPasswordValid = await bcrypt.compare(senhaHash, user.SENHA_HASH);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.ID_USUARIO, nomeUsuario: user.NOME_USUARIO, nomeExibicao: user.NOME_EXIBICAO, email: user.EMAIL },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ 
            message: 'Login successful',
            token,
            usuario: {
                id: user.ID_USUARIO,
                nomeUsuario: user.NOME_USUARIO,
                nomeExibicao: user.NOME_EXIBICAO,
                email: user.EMAIL,
                tipoPerfil: user.TIPO_PERFIL
            }
        });
    } catch (error) {
        console.error('Error during login:', error);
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