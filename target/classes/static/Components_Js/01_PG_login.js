// ============================
// login.js
// ============================
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha-login");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const senha = senhaInput.value;

        if (!email || !senha) {
            alert("⚠️ Por favor, preencha todos os campos.");
            return;
        }

        const loginData = { email: email, password: senha };

        try {
            const response = await fetch("http://localhost:8080/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(loginData)
            });

            if (!response.ok) {
                const errorMsg = await response.text();
                throw new Error(errorMsg || "Erro na autenticação");
            }

            const data = await response.json();

            // Salva token, usuário e timestamp da sessão
            localStorage.setItem("token", data.token);
            localStorage.setItem("usuarioId", data.usuarioId);
            localStorage.setItem("usuarioNome", data.nome);
            localStorage.setItem("tokenCriadoEm", Date.now()); // timestamp do login

            alert(`Login realizado com sucesso! ✔ Bem-vindo(a), ${data.nome}`);
            window.location.href = "/API_html/07_PG_workspace.html";

        } catch (error) {
            console.error("Erro na autenticação:", error);
            alert(error.message);
        }
    });

    // Mostrar / ocultar senha
    const toggleSenhaLogin = document.getElementById("toggleSenhaLogin");
    if (toggleSenhaLogin && senhaInput) {
        toggleSenhaLogin.addEventListener("click", () => {
            const icone = toggleSenhaLogin.querySelector("i");
            if (senhaInput.type === "password") {
                senhaInput.type = "text";
                icone.classList.replace("bi-eye-fill", "bi-eye-slash-fill");
            } else {
                senhaInput.type = "password";
                icone.classList.replace("bi-eye-slash-fill", "bi-eye-fill");
            }
        });
    }
});

// ============================
// workspace.js (formulário interno)
// ============================
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("NomeForm");
    const token = localStorage.getItem("token");
    const tokenCriadoEm = localStorage.getItem("tokenCriadoEm");
    const cpfInput = document.getElementById("Cpf");

    if (!form) {
        console.error("⚠️Formulário não encontrado!");
        return;
    }

    // Controle de sessão
    const TEMPO_SESSAO = 2 * 60 * 1000; // 2 minutos
    const AVISO_ANTES = 30 * 1000; // 30 segundos antes
    const expiracao = parseInt(tokenCriadoEm) + TEMPO_SESSAO;
    const agora = Date.now();
    const tempoRestante = expiracao - agora;

    if (!token || !tokenCriadoEm || tempoRestante <= 0) {
        localStorage.removeItem("token");
        localStorage.removeItem("tokenCriadoEm");
        alert("⚠️Sua sessão expirou. Faça login novamente.");
        window.location.href = "/API_html/01_PG_login.html";
        return;
    }

    // Aviso antes de expirar
    setTimeout(() => {
        alert("⚠️Sua sessão vai expirar em 30 segundos. Salve seu trabalho!");
    }, tempoRestante - AVISO_ANTES);

    // Logout automático
    setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("tokenCriadoEm");
        alert("⚠️Sua sessão expirou. Faça login novamente.");
        window.location.href = "/API_html/01_PG_login.html";
    }, tempoRestante);

    // Máscara de CPF: 000.000.000-00
    cpfInput.addEventListener("input", () => {
        let valor = cpfInput.value.replace(/\D/g, "");
        if (valor.length > 11) valor = valor.slice(0, 11);

        if (valor.length > 9) {
            valor = valor.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, "$1.$2.$3-$4");
        } else if (valor.length > 6) {
            valor = valor.replace(/(\d{3})(\d{3})(\d+)/, "$1.$2.$3");
        } else if (valor.length > 3) {
            valor = valor.replace(/(\d{3})(\d+)/, "$1.$2");
        }

        cpfInput.value = valor;
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!token) {
            alert("⚠️Sessão expirada. Faça login novamente.");
            window.location.href = "/API_html/01_PG_login.html";
            return;
        }

        const nome = document.getElementById("Nome")?.value.trim();
        const telefone = document.getElementById("Telefone")?.value.trim();
        const endereco = document.getElementById("Endereco")?.value.trim();
        const complemento = document.getElementById("Complemento")?.value.trim();
        const cpfNumeros = cpfInput.value.replace(/\D/g, "");

        if (!nome || !cpfNumeros || !telefone || !endereco || !complemento) {
            alert("⚠️Todos os campos do formulário são obrigatórios.");
            return;
        }

        if (cpfNumeros.length !== 11) {
            alert("O CPF deve conter exatamente 11 números.");
            return;
        }

        const contato = { nome, cpf: cpfNumeros, telefone, endereco, complemento };

        try {
            const response = await fetch("http://localhost:8080/usuario/contato", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(contato)
            });

            const respostaTexto = await response.text();
            if (!response.ok) throw new Error(respostaTexto || "Erro ao cadastrar contato.");

            alert(respostaTexto || "Contato cadastrado com sucesso!");
            window.location.href = "/API_html/08_PG_burgers.html";

        } catch (error) {
            console.error("Erro ao cadastrar contato:", error);
            alert(error.message || "⚠️Erro ao cadastrar contato. Tente novamente.");
        }
    });
});

// Função logout manual
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenCriadoEm");
    window.location.href = "/API_html/01_PG_login.html";
}

// ============================
// cadastroCategoria.js
// ============================
document.addEventListener("DOMContentLoaded", function() {
    const form = document.querySelector("#form-categoria");
    const nomeInput = document.querySelector("#nome");

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const nomeCategoria = nomeInput.value.trim();
        if (!nomeCategoria) {
            alert("⚠️ Por favor, preencha o nome da categoria.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            alert("⚠️ Sua sessão expirou. Faça login novamente.");
            window.location.href = "/API_html/01_PG_login.html";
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
                alert("⚠️ Sua sessão expirou. Faça login novamente.");
                localStorage.removeItem("token");
                localStorage.removeItem("tokenCriadoEm");
                window.location.href = "/API_html/01_PG_login.html";
                return;
            }

            let responseData;
            try { responseData = await response.json(); } catch (e) { responseData = await response.text(); }

            if (!response.ok) {
                let msgErro = typeof responseData === "string" ? responseData : responseData?.message || "Erro ao cadastrar categoria.";
                if (msgErro.includes("já existe") || msgErro.includes("Existe")) msgErro = "⚠️ Essa categoria já foi cadastrada!";
                throw new Error(msgErro);
            }

            alert(`Categoria "${responseData.nome}" cadastrada com sucesso!✔`);
            nomeInput.value = "";

        } catch (error) {
            alert(error.message);
            console.error("Erro ao cadastrar categoria:", error);
        }
    });
});
