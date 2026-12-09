var alertaModel = require("../models/alertaModel");

function listar(req, res) {
    var idServidor = req.params.idServidor;
    var recurso = req.query.recurso || "";

    if (!idServidor) {
        return res.status(400).json({ erro: "idServidor é obrigatório." });
    }

    alertaModel.listarPorServidor(idServidor, recurso)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.error("Erro ao listar alertas:", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function criar(req, res) {
    var idServidor = req.body.idServidor;
    var nivel = req.body.nivel || "ATENCAO";
    var recurso = req.body.recurso || "";

    if (!idServidor) {
        return res.status(400).json({ erro: "idServidor é obrigatório." });
    }

    alertaModel.criarAlertaManual(idServidor, nivel, recurso)
        .then(function (resultado) {
            res.status(201).json({ mensagem: "Alerta registrado com sucesso.", resultado });
        })
        .catch(function (erro) {
            console.error("Erro ao criar alerta:", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function atualizar(req, res) {
    var idAlerta = req.params.id;
    var novoNivel = req.body.nivel;

    if (!idAlerta || !novoNivel) {
        return res.status(400).json({ erro: "ID do alerta e novo nível são obrigatórios." });
    }

    alertaModel.atualizarNivel(idAlerta, novoNivel)
        .then(function (resultado) {
            res.status(200).json({ mensagem: "Nível do alerta atualizado.", resultado });
        })
        .catch(function (erro) {
            console.error("Erro ao atualizar alerta:", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function excluir(req, res) {
    var idAlerta = req.params.id;

    if (!idAlerta) {
        return res.status(400).json({ erro: "ID do alerta é obrigatório." });
    }

    alertaModel.excluirAlerta(idAlerta)
        .then(function (resultado) {
            res.status(200).json({ mensagem: "Alerta excluído.", resultado });
        })
        .catch(function (erro) {
            console.error("Erro ao excluir alerta:", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function limparServidor(req, res) {
    var idServidor = req.params.idServidor;
    var recurso = req.query.recurso || "";

    if (!idServidor) {
        return res.status(400).json({ erro: "idServidor é obrigatório." });
    }

    alertaModel.limparHistoricoServidor(idServidor, recurso)
        .then(function (resultado) {
            res.status(200).json({ mensagem: "Histórico de alertas limpo.", resultado });
        })
        .catch(function (erro) {
            console.error("Erro ao limpar alertas:", erro.sqlMessage || erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

module.exports = {
    listar,
    criar,
    atualizar,
    excluir,
    limparServidor
};