function entrar() {
    let conta = ipt_conta.value;
    let senha = ipt_senha.value;
    let mensagem = mensagem_login;

    if (conta == "" || senha == "") {
        mensagem.textContent = "Informe seu e-mail ou nome de treinador e sua senha.";
        return;
    }

    mensagem.textContent = "Entrando...";

    fetch("/api/treinadores/autenticar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conta: conta, senha: senha })
    })
        .then(function (resposta) {
            if (resposta.ok) {
                return resposta.json().then(function (treinador) {
                    sessionStorage.ID_TREINADOR = treinador.id;
                    sessionStorage.NOME_TREINADOR = treinador.nome;
                    sessionStorage.USUARIO_TREINADOR = treinador.usuario;
                    window.location = "painel.html";
                });
            } else {
                return resposta.json().then(function (erro) {
                    mensagem.textContent = erro.mensagem;
                });
            }
        })
        .catch(function () {
            mensagem.textContent = "Não foi possível conectar ao servidor.";
        });
}
