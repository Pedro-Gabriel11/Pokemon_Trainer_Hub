let corPetroleo = "#1d4e5f";
let corCoral = "#d9534f";
let corTurquesa = "#2ec4b6";
let corMostarda = "#e9b44c";

function carregarPainel() {
    painel_nome.textContent = sessionStorage.NOME_TREINADOR;
    painel_usuario.textContent = "@" + sessionStorage.USUARIO_TREINADOR;

    fetch("/api/treinadores/painel/" + sessionStorage.ID_TREINADOR)
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("erro no servidor");
            }
            return resposta.json();
        })
        .then(function (dados) {
            mostrarNumeros(dados.estatisticas);
            criarGraficoPontos(dados.tentativas);
            criarGraficoAcertos(dados.estatisticas.totalAcertos, dados.estatisticas.totalErros);
            criarGraficoTipos(dados.colecao);
            mostrarUltimos(dados.colecao);
            mostrarFavoritos(dados.colecao);
        })
        .catch(function () {
            mensagem_painel.textContent = "Não foi possível carregar o painel.";
        });
}

function mostrarNumeros(estatisticas) {
    let progresso = 0;
    if (estatisticas.totalCatalogo > 0) {
        progresso = Math.round(estatisticas.desbloqueados / estatisticas.totalCatalogo * 100);
    }

    let totalRespostas = estatisticas.totalAcertos + estatisticas.totalErros;
    let precisao = 0;
    if (totalRespostas > 0) {
        precisao = Math.round(estatisticas.totalAcertos / totalRespostas * 100);
    }

    numero_desbloqueados.textContent = estatisticas.desbloqueados;
    numero_total_catalogo.textContent = "de " + estatisticas.totalCatalogo;
    numero_progresso.textContent = progresso + "%";
    numero_favoritos.textContent = estatisticas.favoritos;
    numero_quizzes.textContent = estatisticas.quizzes;
    numero_precisao.textContent = precisao + "%";
    numero_melhor.textContent = estatisticas.melhorPontuacao;
}

function mostrarVazio(canvas, mensagem) {
    canvas.parentElement.style.display = "none";
    mensagem.style.display = "block";
}

function criarGraficoPontos(tentativas) {
    if (tentativas.length == 0) {
        mostrarVazio(grafico_pontos, vazio_pontos);
        return;
    }

    let rotulos = [];
    let pontos = [];

    for (let i = tentativas.length - 1; i >= 0; i--) {
        let data = new Date(tentativas[i].dt_tentativa);
        rotulos.push(data.toLocaleDateString("pt-BR") + " " + data.toLocaleTimeString("pt-BR").slice(0, 5));
        pontos.push(tentativas[i].pontos);
    }

    let ctx = grafico_pontos.getContext("2d");
    new Chart(ctx, {
        type: "line",
        data: {
            labels: rotulos,
            datasets: [{
                label: "Pontos",
                data: pontos,
                borderColor: corCoral,
                backgroundColor: corCoral,
                borderWidth: 3
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: { y: { min: 0, suggestedMax: 500 } }
        }
    });
}

function criarGraficoAcertos(totalAcertos, totalErros) {
    if (totalAcertos + totalErros == 0) {
        mostrarVazio(grafico_acertos, vazio_acertos);
        return;
    }

    let ctx = grafico_acertos.getContext("2d");
    new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Acertos", "Erros"],
            datasets: [{
                data: [totalAcertos, totalErros],
                backgroundColor: [corTurquesa, corCoral]
            }]
        },
        options: {
            maintainAspectRatio: false
        }
    });
}

function criarGraficoTipos(colecao) {
    if (colecao.length == 0) {
        mostrarVazio(grafico_tipos, vazio_tipos);
        return;
    }

    let nomesTipos = [];
    let quantidades = [];

    for (let i = 0; i < colecao.length; i++) {
        contarTipo(colecao[i].tipo1, nomesTipos, quantidades);
        if (colecao[i].tipo2 != null) {
            contarTipo(colecao[i].tipo2, nomesTipos, quantidades);
        }
    }

    let ctx = grafico_tipos.getContext("2d");
    new Chart(ctx, {
        type: "bar",
        data: {
            labels: nomesTipos,
            datasets: [{
                label: "Pokémon",
                data: quantidades,
                backgroundColor: corTurquesa,
                borderColor: corPetroleo,
                borderWidth: 1
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
}

function contarTipo(tipo, nomesTipos, quantidades) {
    let posicao = nomesTipos.indexOf(tipo);
    if (posicao == -1) {
        nomesTipos.push(tipo);
        quantidades.push(1);
    } else {
        quantidades[posicao]++;
    }
}

function preencherMiniLista(lista, destino) {
    let molde = molde_mini;

    for (let i = 0; i < lista.length; i++) {
        let item = molde.content.cloneNode(true);
        item.querySelector(".mini-imagem").src = "images/pokemon/" + lista[i].imagem;
        item.querySelector(".mini-nome").textContent = lista[i].nome;
        destino.appendChild(item);
    }
}

function mostrarUltimos(colecao) {
    if (colecao.length == 0) {
        vazio_ultimos.style.display = "block";
        return;
    }
    let ultimos = [];
    for (let i = 0; i < colecao.length && i < 4; i++) {
        ultimos.push(colecao[i]);
    }
    preencherMiniLista(ultimos, lista_ultimos);
}

function mostrarFavoritos(colecao) {
    let favoritos = [];
    for (let i = 0; i < colecao.length; i++) {
        if (colecao[i].favorito == 1 && favoritos.length < 8) {
            favoritos.push(colecao[i]);
        }
    }
    if (favoritos.length == 0) {
        vazio_favoritos.style.display = "block";
        return;
    }
    preencherMiniLista(favoritos, lista_favoritos);
}

if (validarSessao()) {
    carregarPainel();
}
