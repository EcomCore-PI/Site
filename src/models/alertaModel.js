var database = require("../database/config");

function listarPorServidor(idServidor, recurso) {
    var filtroRecurso = "";
    var parametros = [idServidor];

    if (recurso && recurso.trim() !== "") {
        filtroRecurso = " AND UPPER(tc.nome) = UPPER(?)";
        parametros.push(recurso.trim());
    }

    var instrucaoSql = `
        SELECT 
            a.id,
            a.nivel,
            DATE_FORMAT(a.data, '%d/%m/%Y %H:%i:%s') AS data_formatada,
            a.data,
            COALESCE(NULLIF(c.descricao, ''), tc.nome) AS componente,
            m.nome AS metrica,
            cap.valor
        FROM alerta a
        JOIN captura cap ON cap.id = a.fk_captura
        JOIN especificacao_tecnica et ON et.id = cap.fk_especificacao_tecnica
        JOIN componente c ON c.id = et.fk_componente
        JOIN tipo_componente tc ON tc.id = c.fk_tipo_componente
        JOIN metrica m ON m.id = et.fk_metrica
        WHERE et.fk_servidor = ? ${filtroRecurso}
        ORDER BY a.data DESC
        LIMIT 100;
    `;
    return database.executar(instrucaoSql, parametros);
}

function criarAlertaManual(idServidor, nivel, recurso) {
    var filtroRecurso = "";
    var parametros = [nivel, idServidor];

   if (recurso && recurso.trim() !== "") {
        if (recurso.trim().toUpperCase() === "CPU") {
            filtroRecurso = " AND (UPPER(tc.nome) LIKE 'CPU%' OR tc.nome IN ('load_1min', 'agente_cpu_percent', 'ctx_switches_seg') OR c.descricao LIKE 'cpu_%')";
        } else {
            filtroRecurso = " AND UPPER(tc.nome) LIKE UPPER(?)";
            parametros.push(recurso.trim() + "%");
        }
    }

    var instrucaoSql = `
        INSERT INTO alerta (fk_captura, nivel, data)
        SELECT cap.id, ?, NOW()
        FROM captura cap
        JOIN especificacao_tecnica et ON et.id = cap.fk_especificacao_tecnica
        JOIN componente c ON c.id = et.fk_componente
        JOIN tipo_componente tc ON tc.id = c.fk_tipo_componente
        WHERE et.fk_servidor = ? ${filtroRecurso}
        ORDER BY cap.id DESC
        LIMIT 1;
    `;
    return database.executar(instrucaoSql, parametros);
}

function atualizarNivel(idAlerta, novoNivel) {
    var instrucaoSql = `
        UPDATE alerta
        SET nivel = ?
        WHERE id = ?;
    `;
    return database.executar(instrucaoSql, [novoNivel, idAlerta]);
}

function excluirAlerta(idAlerta) {
    var instrucaoSql = `
        DELETE FROM alerta
        WHERE id = ?;
    `;
    return database.executar(instrucaoSql, [idAlerta]);
}

function limparHistoricoServidor(idServidor, recurso) {
    var filtroRecurso = "";
    var parametros = [idServidor];

    if (recurso && recurso.trim() !== "") {
        filtroRecurso = " AND UPPER(tc.nome) = UPPER(?)";
        parametros.push(recurso.trim());
    }

    var instrucaoSql = `
        DELETE a
        FROM alerta a
        JOIN captura cap ON cap.id = a.fk_captura
        JOIN especificacao_tecnica et ON et.id = cap.fk_especificacao_tecnica
        JOIN componente c ON c.id = et.fk_componente
        JOIN tipo_componente tc ON tc.id = c.fk_tipo_componente
        WHERE et.fk_servidor = ? ${filtroRecurso};
    `;
    return database.executar(instrucaoSql, parametros);
}

module.exports = {
    listarPorServidor,
    criarAlertaManual,
    atualizarNivel,
    excluirAlerta,
    limparHistoricoServidor
};