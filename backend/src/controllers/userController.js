const db = require('../config/database');
const bcrypt = require('bcrypt');
const oracledb = require('oracledb');

exports.createUser = async (req, res) => {
  let connection;
  try {
    const { nomeUsuario, nomeExibicao, email, senha, senhaHash, fotoPerfil, bio } = req.body;
    const password = senha || senhaHash;
    if (!nomeUsuario || !nomeExibicao || !email || !password) {
      return res.status(400).json({ error: 'Informe nomeUsuario, nomeExibicao, email e senha' });
    }
    connection = await db.getConnection();
    const hashed = await bcrypt.hash(password, 10);
    const result = await connection.execute(
      `INSERT INTO pandora.Usuario (nomeUsuario,nomeExibicao,email,senhaHash,fotoPerfil,bio)
       VALUES (:nomeUsuario,:nomeExibicao,:email,:senhaHash,:fotoPerfil,:bio)
       RETURNING idUsuario INTO :idUsuario`,
      {
        nomeUsuario, nomeExibicao, email, senhaHash: hashed,
        fotoPerfil: fotoPerfil || null, bio: bio || null,
        idUsuario: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    await connection.commit();
    res.status(201).json({ idUsuario: result.outBinds.idUsuario[0] });
  } catch (error) {
    if (connection) await connection.rollback();
    if (error.errorNum === 1) return res.status(409).json({ error: 'Nome de usuário ou email já cadastrado' });
    console.error(error); res.status(500).json({ error: 'Erro ao criar usuário' });
  } finally { await db.closeConnection(connection); }
};

exports.getUserById = async (req, res) => {
  let connection;
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido' });
    connection = await db.getConnection();
    const result = await connection.execute(
      `SELECT idUsuario,nomeUsuario,nomeExibicao,email,fotoPerfil,bio,tipoPerfil,dataCadastro
       FROM pandora.Usuario WHERE idUsuario=:id`,
      { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(result.rows[0]);
  } catch (error) { console.error(error); res.status(500).json({ error: 'Erro ao buscar usuário' }); }
  finally { await db.closeConnection(connection); }
};

exports.updateUser = async (req, res) => {
  let connection;
  try {
    const id = Number(req.params.id);
    if (id !== Number(req.user.idUsuario)) return res.status(403).json({ error: 'Você só pode atualizar sua própria conta' });
    const allowed = ['nomeUsuario','nomeExibicao','email','fotoPerfil','bio'];
    const sets = [], binds = { id };
    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        sets.push(`${field}=:${field}`); binds[field] = req.body[field] ?? null;
      }
    }
    if (req.body.senha || req.body.senhaHash) {
      sets.push('senhaHash=:senhaHash');
      binds.senhaHash = await bcrypt.hash(req.body.senha || req.body.senhaHash, 10);
    }
    if (!sets.length) return res.status(400).json({ error: 'Nenhum campo válido informado' });
    connection = await db.getConnection();
    const result = await connection.execute(`UPDATE pandora.Usuario SET ${sets.join(',')} WHERE idUsuario=:id`, binds);
    await connection.commit();
    if (!result.rowsAffected) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json({ updated: true });
  } catch (error) {
    if (connection) await connection.rollback();
    if (error.errorNum === 1) return res.status(409).json({ error: 'Nome de usuário ou email já cadastrado' });
    console.error(error); res.status(500).json({ error: 'Erro ao atualizar usuário' });
  } finally { await db.closeConnection(connection); }
};

exports.deleteUser = async (req, res) => {
  let connection;
  try {
    const id = Number(req.params.id);
    if (id !== Number(req.user.idUsuario)) return res.status(403).json({ error: 'Você só pode excluir sua própria conta' });
    connection = await db.getConnection();
    await connection.execute(`UPDATE pandora.Usuario SET statusConta='INATIVO' WHERE idUsuario=:id`, { id }, { autoCommit: true });
    res.status(204).end();
  } catch (error) { console.error(error); res.status(500).json({ error: 'Erro ao desativar usuário' }); }
  finally { await db.closeConnection(connection); }
};
