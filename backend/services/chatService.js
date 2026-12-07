const db = require('../src/config/database');
const { oracledb } = require('../src/config/database');

async function getUserChatHistory(idUsuario) {
  const c = await db.getConnection();
  try {
    const r = await c.execute(`
      SELECT c.idChat,c.tipo,c.nomeGrupo,c.dataCriacao,
             (SELECT MAX(m.dataEnvio) FROM pandora.Mensagem m WHERE m.idChat=c.idChat) ultimaMensagem
      FROM pandora.Chat c JOIN pandora.ParticipanteChat p ON p.idChat=c.idChat
      WHERE p.idUsuario=:idUsuario ORDER BY ultimaMensagem DESC NULLS LAST`,
      { idUsuario }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    return r.rows;
  } finally { await db.closeConnection(c); }
}
async function createChat(tipo,nomeGrupo,participantes) {
  const c=await db.getConnection();
  try {
    const r=await c.execute(`INSERT INTO pandora.Chat(tipo,nomeGrupo) VALUES(:tipo,:nomeGrupo) RETURNING idChat INTO :idChat`,
      { tipo,nomeGrupo,idChat:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER} });
    const idChat=r.outBinds.idChat[0];
    for(const idUsuario of participantes) {
      await c.execute(`INSERT INTO pandora.ParticipanteChat(idChat,idUsuario) VALUES(:idChat,:idUsuario)`,{idChat,idUsuario});
    }
    await c.commit(); return idChat;
  } catch(e) { await c.rollback(); throw e; }
  finally { await db.closeConnection(c); }
}
async function isParticipant(idChat,idUsuario) {
  const c=await db.getConnection();
  try {
    const r=await c.execute(`SELECT 1 FROM pandora.ParticipanteChat WHERE idChat=:idChat AND idUsuario=:idUsuario`,{idChat,idUsuario});
    return r.rows.length>0;
  } finally { await db.closeConnection(c); }
}
async function getMessages(idChat) {
  const c=await db.getConnection();
  try {
    const r=await c.execute(`
      SELECT m.idMensagem,m.idChat,m.idRemetente,u.nomeUsuario,
             m.idMidiaCompartilhada,m.idAvaliacaoCompartilhada,m.conteudo,m.dataEnvio
      FROM pandora.Mensagem m JOIN pandora.Usuario u ON u.idUsuario=m.idRemetente
      WHERE m.idChat=:idChat ORDER BY m.dataEnvio ASC`,
      {idChat},{outFormat:oracledb.OUT_FORMAT_OBJECT});
    return r.rows;
  } finally { await db.closeConnection(c); }
}
async function sendMessage(idChat,idRemetente,conteudo,idMidiaCompartilhada,idAvaliacaoCompartilhada) {
  const c=await db.getConnection();
  try {
    const r=await c.execute(`
      INSERT INTO pandora.Mensagem(idChat,idRemetente,conteudo,idMidiaCompartilhada,idAvaliacaoCompartilhada)
      VALUES(:idChat,:idRemetente,:conteudo,:idMidiaCompartilhada,:idAvaliacaoCompartilhada)
      RETURNING idMensagem INTO :idMensagem`,
      {idChat,idRemetente,conteudo:conteudo||null,idMidiaCompartilhada:idMidiaCompartilhada||null,
       idAvaliacaoCompartilhada:idAvaliacaoCompartilhada||null,
       idMensagem:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});
    await c.commit(); return r.outBinds.idMensagem[0];
  } catch(e) { await c.rollback(); throw e; }
  finally { await db.closeConnection(c); }
}
module.exports={getUserChatHistory,createChat,isParticipant,getMessages,getMessage:getMessages,sendMessage};
