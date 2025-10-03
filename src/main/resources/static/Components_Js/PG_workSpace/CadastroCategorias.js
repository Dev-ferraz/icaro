document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector("#form-categoria");
    const nomeInput = document.querySelector("#nome");

    // ==========================
    // CONFIGURAÇÃO DE SESSÃO
    // ==========================
    const token = localStorage.getItem("token");
    const tokenCriadoEm = localStorage.getItem("tokenCriadoEm");
    const TEMPO_SESSAO = 60 * 60 * 1000; // 1 hora
    const AVISO_ANTES = 30 * 1000; // 30 segundos antes

    function encerrarSessao(mensagem = "⚠️ Sua sessão expirou. Faça login novamente.") {
        localStorage.removeItem("token");
        localStorage.removeItem("tokenCriadoEm");
        alert(mensagem);
        window.location.href = "/API_html/01_PG_login.html";
    }

    if (!token || !tokenCriadoEm) {
        encerrarSessao();
        return;
    }

    const expiracao = parseInt(tokenCriadoEm) + TEMPO_SESSAO;
    const agora = Date.now();
    const tempoRestante = expiracao - agora;

    if (tempoRestante <= 0) {
        encerrarSessao();
        return;
    }

    // Aviso 30 segundos antes de expirar
    if (tempoRestante > AVISO_ANTES) {
        setTimeout(() => {
            alert("⚠️Sua sessão vai expirar em 30 segundos!");
        }, tempoRestante - AVISO_ANTES);
    }

    // Expiração automática
    setTimeout(() => {
        encerrarSessao();
    }, tempoRestante);

    // ==========================
    // BOTÃO DE LOGOUT MANUAL
    // ==========================
    const logoutBtn = document.querySelector("#logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            encerrarSessao("✅ Você saiu da sessão com sucesso.");
        });
    }

    // ==========================
    // Função para primeira letra maiúscula
    // ==========================
    function primeiraLetraMaiuscula(texto) {
        if (!texto) return "";
        return texto
            .split(" ")
            .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1))
            .join(" ");
    }

    // Capitaliza o nome da categoria enquanto digita
    nomeInput.addEventListener("input", () => {
        const cursorPos = nomeInput.selectionStart;
        nomeInput.value = primeiraLetraMaiuscula(nomeInput.value);
        nomeInput.setSelectionRange(cursorPos, cursorPos);
    });

    // ==========================
    // Submit do formulário
    // ==========================
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const nomeCategoria = nomeInput.value.trim();
        if (!nomeCategoria) {
            alert("⚠️ Por favor, preencha o nome da categoria.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/categorias", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ nome: nomeCategoria })
            });

            if (response.status === 401) {
                encerrarSessao();
                return;
            }

            let responseData;
            try {
                responseData = await response.json();
            } catch (e) {
                responseData = await response.text();
            }

            if (!response.ok) {
                let msgErro = typeof responseData === "string" ? responseData : responseData?.message || "Erro ao cadastrar categoria.";
                if (msgErro.includes("já existe") || msgErro.includes("Existe")) {
                    msgErro = "⚠️ Essa categoria já foi cadastrada!";
                }
                throw new Error(msgErro);
            }

            alert(`Categoria "${responseData.nome}" cadastrada com sucesso! ✔`);
            nomeInput.value = "";

        } catch (error) {
            alert(error.message);
            console.error("Erro ao cadastrar categoria:", error);
        }
    });

    // ==========================
// Validação: impedir números no input
// ==========================
nomeInput.addEventListener("input", () => {
    // remove tudo que não for letra ou espaço
    const somenteTexto = nomeInput.value.replace(/[^a-zA-ZÀ-ÿ\s]/g, "");

    if (nomeInput.value !== somenteTexto) {
        alert("⚠️ Digite apenas caracteres (sem números).");
        nomeInput.value = somenteTexto;
    }

    // Capitaliza mantendo cursor na posição
    const cursorPos = nomeInput.selectionStart;
    nomeInput.value = primeiraLetraMaiuscula(nomeInput.value);
    nomeInput.setSelectionRange(cursorPos, cursorPos);
});

});
