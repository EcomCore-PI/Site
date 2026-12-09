var database = require("../database/config");

function autenticar(email) {
    var instrucaoSql = `
        SELECT u.id, u.nome, u.email, u.senha, u.fk_empresa AS empresaId,
               tc.nome_cargo AS cargo
        FROM usuario u
        JOIN tipo_cargo tc ON tc.id = u.fk_cargo
        WHERE LOWER(u.email) = LOWER(?)
          AND u.ativo = 1
        LIMIT 1;
    `;
    return database.executar(instrucaoSql, [email]);
}

function cadastrarConvite(nome, email, cargo, fk_empresa, tokenHash, expiracao) {
    return database.transacao(async conexao => {
        const [resultado] = await conexao.query(`
            INSERT INTO usuario (nome, email, senha, enviou_email, fk_empresa, fk_cargo)
            VALUES (?, ?, NULL, 1, ?, (SELECT id FROM tipo_cargo WHERE nome_cargo = ?))
        `, [nome, email, fk_empresa, cargo]);
        await inserirToken(conexao, resultado.insertId, tokenHash, expiracao);
        return resultado;
    });
}

function inserirToken(conexao, id, tokenHash, expiracao) {
    return conexao.query(
        "INSERT INTO usuario_token (fk_usuario, token_hash, expira_em) VALUES (?, ?, ?)",
        [id, tokenHash, expiracao]
    );
}

function buscarPorToken(hash) {
    return database.executar(`
        SELECT fk_usuario AS id FROM usuario_token
        WHERE token_hash = ? AND expira_em > NOW()
        LIMIT 1;
    `, [hash]);
}

function buscarPorEmail(email) {
    return database.executar(`SELECT id, nome, email FROM usuario WHERE LOWER(email) = LOWER(?) LIMIT 1`, [email]);
}

function buscarConvitePendente(id, fk_empresa) {
    return database.executar(`
        SELECT id, nome, email FROM usuario
        WHERE id = ? AND fk_empresa = ? AND senha IS NULL
        LIMIT 1;
    `, [id, fk_empresa]);
}

function atualizarToken(id, tokenHash, expiracao) {
    return database.transacao(async conexao => {
        // Trava o usuário antes de alterar o token, como na definição de senha.
        const [usuarios] = await conexao.query("SELECT id FROM usuario WHERE id = ? FOR UPDATE", [id]);
        if (!usuarios.length) throw new Error("Usuário não encontrado ao emitir token.");
        await conexao.query("DELETE FROM usuario_token WHERE fk_usuario = ?", [id]);
        await inserirToken(conexao, id, tokenHash, expiracao);
    });
}

function definirSenha(id, senhaHash, tokenHash) {
    return database.transacao(async conexao => {
        await conexao.query("SELECT id FROM usuario WHERE id = ? FOR UPDATE", [id]);
        const [token] = await conexao.query(`
            DELETE FROM usuario_token
            WHERE fk_usuario = ? AND token_hash = ? AND expira_em > NOW()
        `, [id, tokenHash]);
        if (!token.affectedRows) return token;

        const [resultado] = await conexao.query("UPDATE usuario SET senha = ? WHERE id = ?", [senhaHash, id]);
        return resultado;
    });
}

function atualizarSenha(id, senhaHash) {
    return database.executar(`UPDATE usuario SET senha = ? WHERE id = ?`, [senhaHash, id]);
}

function atualizar(id, nova_senha, fk_empresa) {
    return database.transacao(async conexao => {
        const [resultado] = await conexao.query(
            "UPDATE usuario SET senha = ? WHERE id = ? AND fk_empresa = ?",
            [nova_senha, id, fk_empresa]
        );
        if (resultado.affectedRows) {
            await conexao.query("DELETE FROM usuario_token WHERE fk_usuario = ?", [id]);
        }
        return resultado;
    });
}

function remover(id, fk_empresa) {
    return database.executar(
        `UPDATE usuario
         SET ativo = 0,
             token_ativacao_hash = NULL,
             token_ativacao_expira = NULL
         WHERE id = ? AND fk_empresa = ? AND ativo = 1`,
        [id, fk_empresa]
    );
}

function listar(fk_empresa) {
    return database.executar(`
        SELECT u.id, u.nome, u.email, tc.nome_cargo AS cargo,
               (u.senha IS NULL) AS convite_pendente
        FROM usuario u
        JOIN tipo_cargo tc ON tc.id = u.fk_cargo
        WHERE u.fk_empresa = ?
        ORDER BY FIELD(tc.nome_cargo, 'rh', 'gestor', 'analista', 'admin'), u.nome;
    `, [fk_empresa]);
}

module.exports = {
    autenticar,
    cadastrarConvite,
    buscarPorToken,
    buscarPorEmail,
    buscarConvitePendente,
    atualizarToken,
    definirSenha,
    atualizarSenha,
    atualizar,
    remover,
    listar
};
