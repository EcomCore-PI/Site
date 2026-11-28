function validarSessao(cargoPermitido) {
    var email = sessionStorage.EMAIL_USUARIO;
    var nome = sessionStorage.NOME_USUARIO;
    var cargo = String(sessionStorage.CARGO_USUARIO || "").trim().toLowerCase();

    var b_usuario = document.getElementById("b_usuario");

    if (email != null && nome != null) {
        if (b_usuario) {
            b_usuario.innerHTML = nome;
        }

        // Bloqueia acesso cruzado entre perfis (ex: Analista tentando abrir tela do Gestor)
        if (cargoPermitido && cargo !== cargoPermitido.toLowerCase()) {
            alert("Acesso restrito ao perfil: " + cargoPermitido.toUpperCase());
            limparSessao();
            return false;
        }
        return true;
    } else {
        window.location.assign("./login.html");
        return false;
    }
}

function limparSessao() {
    sessionStorage.clear();
    window.location.assign("./login.html");
}

// carregamento (loading)
function aguardar() {
    var divAguardar = document.getElementById("div_aguardar");
    if (divAguardar) divAguardar.style.display = "flex";
}

function finalizarAguardar(texto) {
    var divAguardar = document.getElementById("div_aguardar");
    if (divAguardar) divAguardar.style.display = "none";

    var divErrosLogin = document.getElementById("div_erros_login");
    if (texto && divErrosLogin) {
        divErrosLogin.style.display = "flex";
        divErrosLogin.innerHTML = texto;
    }
}

