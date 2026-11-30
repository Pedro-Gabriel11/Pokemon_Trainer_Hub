let listaPokemon = [];
let tipoSelecionado = "Todos";

function formatarNumero(numero) {
    if (numero < 10) {
        return "#00" + numero;
    } else if (numero < 100) {
        return "#0" + numero;
    }
    return "#" + numero;
}

function formatarAltura(altura) {
    return Number(altura).toFixed(1).replace(".", ",") + " m";
}

function carregarPokedex() {
    let idTreinador = sessionStorage.ID_TREINADOR;

    fetch("/api/treinadores/pokedex/" + idTreinador)
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("erro no servidor");
            }
            return resposta.json();
        })
        .then(function (dados) {
            listaPokemon = dados;
            mostrarPokedex();
        })
        .catch(function () {
            mensagem_pokedex.textContent = "Não foi possível carregar a Pokédex.";
        });
}

function mostrarPokedex() {
    let grade = grade_pokemon;
    let molde = molde_card;
    let busca = busca_pokemon.value.trim().toLowerCase();
    let quantidadeMostrada = 0;
    let quantidadeDescobertos = 0;

    grade.textContent = "";

    for (let i = 0; i < listaPokemon.length; i++) {
        let pokemon = listaPokemon[i];

        if (pokemon.desbloqueado == 1) {
            quantidadeDescobertos++;
        }

        if (pokemon.desbloqueado == 0 && (busca != "" || tipoSelecionado != "Todos")) {
            continue;
        }
        if (busca != "" && pokemon.nome.toLowerCase().indexOf(busca) == -1) {
            continue;
        }
        if (tipoSelecionado != "Todos" && pokemon.tipo1 != tipoSelecionado && pokemon.tipo2 != tipoSelecionado) {
            continue;
        }

        let card = molde.content.cloneNode(true);
        let imagem = card.querySelector(".card-imagem");
        let tipo2 = card.querySelector(".card-tipo2");
        let botaoFavorito = card.querySelector(".card-favorito");

        card.querySelector(".card-numero").textContent = formatarNumero(pokemon.numero);
        imagem.src = "images/pokemon/" + pokemon.imagem;

        if (pokemon.desbloqueado == 1) {
            card.querySelector(".card-nome").textContent = pokemon.nome;
            card.querySelector(".card-tipo1").textContent = pokemon.tipo1;
            if (pokemon.tipo2 != null) {
                tipo2.textContent = pokemon.tipo2;
            } else {
                tipo2.style.display = "none";
            }
            card.querySelector(".card-status").style.display = "none";

            if (pokemon.favorito == 1) {
                botaoFavorito.textContent = "♥";
                botaoFavorito.classList.add("selected");
            }
            botaoFavorito.onclick = function () {
                alternarFavorito(pokemon.id);
            };
        } else {
            imagem.classList.add("silhueta");
            card.querySelector(".card-nome").textContent = "???";
            card.querySelector(".type-tags").style.display = "none";
            botaoFavorito.style.display = "none";
        }

        card.querySelector(".card-abrir").onclick = function () {
            abrirDetalhes(pokemon.id);
        };

        grade.appendChild(card);
        quantidadeMostrada++;
    }

    contador_pokedex.textContent =
        quantidadeDescobertos + " / " + listaPokemon.length + " descobertos";

    if (quantidadeMostrada == 0) {
        mensagem_pokedex.textContent = "Nenhum Pokémon descoberto com esse nome ou tipo.";
    } else {
        mensagem_pokedex.textContent = "";
    }
}

function filtrarPorTipo(tipo) {
    tipoSelecionado = tipo;

    let botoes = document.querySelectorAll(".filter-chip");
    for (let i = 0; i < botoes.length; i++) {
        if (botoes[i].textContent == tipo) {
            botoes[i].classList.add("active");
        } else {
            botoes[i].classList.remove("active");
        }
    }

    mostrarPokedex();
}

function buscarPokemonPorId(idPokemon) {
    for (let i = 0; i < listaPokemon.length; i++) {
        if (listaPokemon[i].id == idPokemon) {
            return listaPokemon[i];
        }
    }
    return null;
}

function alternarFavorito(idPokemon) {
    let pokemon = buscarPokemonPorId(idPokemon);
    let novoValor = 1;
    if (pokemon.favorito == 1) {
        novoValor = 0;
    }

    fetch("/api/treinadores/favorito/" + sessionStorage.ID_TREINADOR + "/" + idPokemon, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorito: novoValor })
    })
        .then(function (resposta) {
            if (resposta.ok) {
                pokemon.favorito = novoValor;
                mostrarPokedex();
            } else {
                mensagem_pokedex.textContent = "Não foi possível alterar o favorito.";
            }
        })
        .catch(function () {
            mensagem_pokedex.textContent = "Não foi possível conectar ao servidor.";
        });
}

function abrirDetalhes(idPokemon) {
    let pokemon = buscarPokemonPorId(idPokemon);
    let imagem = detalhe_imagem;

    detalhe_numero.textContent = "Pokédex " + formatarNumero(pokemon.numero);
    imagem.src = "images/pokemon/" + pokemon.imagem;

    if (pokemon.desbloqueado == 1) {
        imagem.classList.remove("silhueta");
        detalhe_nome.textContent = pokemon.nome;
        detalhe_tipo1.textContent = pokemon.tipo1;
        if (pokemon.tipo2 != null) {
            detalhe_tipo2.textContent = pokemon.tipo2;
            detalhe_tipo2.style.display = "inline";
        } else {
            detalhe_tipo2.style.display = "none";
        }
        detalhe_categoria.textContent = pokemon.categoria;
        detalhe_altura.textContent = formatarAltura(pokemon.altura);
        detalhe_descricao.textContent = pokemon.descricao;
        detalhe_conteudo.style.display = "block";
        detalhe_bloqueado.style.display = "none";
    } else {
        imagem.classList.add("silhueta");
        detalhe_nome.textContent = "Pokémon não descoberto";
        detalhe_conteudo.style.display = "none";
        detalhe_bloqueado.style.display = "block";
    }

    detalhes_pokemon.showModal();
}

function fecharDetalhes() {
    detalhes_pokemon.close();
}

if (validarSessao()) {
    carregarPokedex();
}
