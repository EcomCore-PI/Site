var express = require("express");
var router = express.Router();

var alertaController = require("../controllers/alertaController");

router.get("/:idServidor", function (req, res) {
    alertaController.listar(req, res);
});

router.post("/", function (req, res) {
    alertaController.criar(req, res);
});

router.put("/:id", function (req, res) {
    alertaController.atualizar(req, res);
});

router.delete("/servidor/:idServidor", function (req, res) {
    alertaController.limparServidor(req, res);
});

router.delete("/:id", function (req, res) {
    alertaController.excluir(req, res);
});

module.exports = router;