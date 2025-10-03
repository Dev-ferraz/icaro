document.addEventListener("DOMContentLoaded", () => {
  const emailInput = document.getElementById("email-reset");
  const botaoEnviar = document.getElementById("botao-enviar-link");

  if (!emailInput || !botaoEnviar) {
    console.error("Elementos de redefinição de senha não encontrados.");
    return;
  }

  botaoEnviar.addEventListener("click", async () => {
    const email = emailInput.value.trim();

    if (!email) {
      alert("⚠️Por favor, insira seu e-mail.");
      return;
    }

    console.log("Solicitando redefinição de senha para o e-mail:", email);

    try {
      const response = await fetch("http://localhost:8080/usuario/solicitar-reset-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }) // garante que o back-end receba { email: "..." }
      });

      if (response.ok) {
        alert("E-mail de redefinição enviado! Verifique sua caixa de entrada.📩✔️");
        emailInput.value = "";
      } else {
        // Tenta tratar resposta JSON ou fallback para texto
        let errorMessage = "⚠️Não foi possível enviar o e-mail.";
        const contentType = response.headers.get("content-type");

        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json().catch(() => ({}));
          errorMessage = errorData.message || errorMessage;
        } else {
          const errorText = await response.text().catch(() => "");
          if (errorText) errorMessage = errorText;
        }

        alert("Erro: " + errorMessage);
      }

    } catch (error) {
      console.error("Erro ao enviar requisição:", error);
      alert("Erro de conexão. Tente novamente mais tarde.");
    }
  });
});
