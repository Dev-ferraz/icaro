document.addEventListener("DOMContentLoaded", () => {
  // ==========================
  // CONFIGURAÇÃO DE SESSÃO
  // ==========================
  const token = localStorage.getItem("token");
  const tokenCriadoEm = localStorage.getItem("tokenCriadoEm");
  const usuarioId = localStorage.getItem("usuarioId");
  const TEMPO_SESSAO = 60 * 60 * 1000; // 1 hora
  const AVISO_ANTES = 30 * 1000; // 30 segundos antes

  function encerrarSessao(mensagem = "⚠️ Sua sessão expirou. Faça login novamente.") {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenCriadoEm");
    alert(mensagem);
    window.location.href = "/API_html/01_PG_login.html";
  }

  if (!token || !tokenCriadoEm) return encerrarSessao();
  const expiracao = parseInt(tokenCriadoEm) + TEMPO_SESSAO;
  const agora = Date.now();
  const tempoRestante = expiracao - agora;

  if (tempoRestante <= 0) return encerrarSessao();

  setTimeout(() => alert("⚠️ Sua sessão vai expirar em 30 segundos!"), Math.max(0, tempoRestante - AVISO_ANTES));
  setTimeout(() => encerrarSessao(), tempoRestante);

  // ==========================
  // ELEMENTOS DOM
  // ==========================
  const formProduto = document.querySelector("#form-produto");
  const nomeProdutoInput = document.querySelector("#nome-produto");
  const precoProdutoInput = document.querySelector("#preco-produto");
  const descricaoProdutoInput = document.querySelector("#descricao-produto");
  const contadorDescricao = document.querySelector("#contador-descricao");

  const categoriaInput = document.querySelector("#categoria");
  const categoriaContainer = document.querySelector(".categoria-selecionada");
  const categoriaExibida = document.querySelector("#categoria-exibida");

  const modal = document.querySelector("#modal-categoria");
  const listaCategorias = document.querySelector("#lista-categorias");
  const btnSelecionarTodos = document.querySelector("#btn-selecionar-todos");
  const btnDeselecionarTodos = document.querySelector("#btn-deselecionar-todos");
  const btnExcluirSelecionados = document.querySelector("#btn-excluir-selecionados");
  const btnConfirmarCategorias = document.querySelector("#btn-confirmar-categorias");
  const btnFecharModal = document.querySelector("#btn-fechar-modal");

  const blocoListaProdutos = document.querySelector("#bloco-lista-produtos");
  const produtosContainer = document.querySelector("#produtos-container");
  const btnToggleLista = document.querySelector("#btn-toggle-lista");
  const btnSelecionarTodosProdutos = document.querySelector("#btn-selecionar-todos-produtos");
  const btnDeselecionarTodosProdutos = document.querySelector("#btn-deselecionar-todos-produtos");
  const btnExcluirSelecionadosProdutos = document.querySelector("#btn-excluir-selecionados-produtos");
  const checkTodosProdutos = document.querySelector("#check-todos-produtos");

  // ==========================
  // FUNÇÕES AUXILIARES
  // ==========================
  const converterPrecoParaFloat = valorStr => {
    if (!valorStr) return 0;
    valorStr = valorStr.replace(/\./g, '').replace(',', '.');
    const preco = parseFloat(valorStr);
    return isNaN(preco) ? 0 : preco;
  };

  const primeiraLetraMaiuscula = texto => texto
    ? texto.split(" ").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ")
    : "";

  const atualizarInputCategorias = () => {
    const ids = Array.from(categoriaExibida.querySelectorAll(".tag")).map(t => t.dataset.id);
    categoriaInput.value = ids.join(",");
  };

  const adicionarTag = (id, nome) => {
    if (Array.from(categoriaExibida.querySelectorAll(".tag")).some(t => t.dataset.id === id)) return;

    const tag = document.createElement("span");
    tag.classList.add("tag");
    tag.dataset.id = id;
    tag.textContent = nome;

    const btnRemover = document.createElement("span");
    btnRemover.textContent = " ✖";
    btnRemover.style.cursor = "pointer";
    btnRemover.addEventListener("click", () => {
      tag.remove();
      const checkbox = document.querySelector(`.categoria-checkbox[value="${id}"]`);
      if (checkbox) checkbox.checked = false;
      if (!categoriaExibida.querySelectorAll(".tag").length) categoriaContainer.classList.remove("ativa");
      atualizarInputCategorias();
    });

    tag.appendChild(btnRemover);
    categoriaExibida.appendChild(tag);
    categoriaContainer.classList.add("ativa");
    atualizarInputCategorias();
  };

  // ==========================
  // INPUTS
  // ==========================
  nomeProdutoInput.addEventListener("input", () => {
    const cursor = nomeProdutoInput.selectionStart;
    nomeProdutoInput.value = primeiraLetraMaiuscula(nomeProdutoInput.value);
    nomeProdutoInput.setSelectionRange(cursor, cursor);
  });

  descricaoProdutoInput.addEventListener("input", () => {
    const cursor = descricaoProdutoInput.selectionStart;
    descricaoProdutoInput.value = primeiraLetraMaiuscula(descricaoProdutoInput.value);
    descricaoProdutoInput.setSelectionRange(cursor, cursor);

    const max = descricaoProdutoInput.getAttribute("maxlength") || 255;
    const atual = descricaoProdutoInput.value.length;
    contadorDescricao.textContent = `${atual} / ${max}`;
    contadorDescricao.style.color = (atual >= 220) ? "red" : "#888";
  });

  precoProdutoInput.addEventListener("input", e => {
    let numeros = e.target.value.replace(/\D/g, "");
    let numero = (parseInt(numeros || "0") / 100).toFixed(2);
    let partes = numero.split(".");
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    e.target.value = partes.join(",");
    e.target.setSelectionRange(e.target.value.length, e.target.value.length);
  });

  // ==========================
  // MODAL DE CATEGORIAS
  // ==========================
  window.abrirModalCategoria = async () => {
    modal.style.display = "block";
    await carregarCategorias();
  };
  window.fecharModal = () => modal.style.display = "none";

  const carregarCategorias = async () => {
    listaCategorias.innerHTML = "";
    if (!token) return alert("⚠️ Você precisa estar logado.");
    try {
      const res = await fetch("http://localhost:8080/api/categorias", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Erro ao carregar categorias.");
      const categorias = await res.json();

      categorias.forEach(cat => {
        const li = document.createElement("li");
        li.classList.add("categoria-item");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = cat.id;
        checkbox.classList.add("categoria-checkbox");

        const tagExistente = Array.from(categoriaExibida.querySelectorAll(".tag"))
          .find(t => t.dataset.id == cat.id);
        checkbox.checked = !!tagExistente;

        const spanNome = document.createElement("span");
        spanNome.textContent = cat.nome;
        spanNome.classList.add("categoria-nome");
        spanNome.style.cursor = "pointer";
        spanNome.classList.toggle("selecionado", checkbox.checked);

        spanNome.addEventListener("click", () => {
          checkbox.checked = !checkbox.checked;
          spanNome.classList.toggle("selecionado", checkbox.checked);
        });
        checkbox.addEventListener("change", () => spanNome.classList.toggle("selecionado", checkbox.checked));

        const btnEditar = document.createElement("button");
        btnEditar.textContent = "✏️";
        btnEditar.title = "Editar categoria";
        btnEditar.addEventListener("click", async e => {
          e.stopPropagation();
          const novoNome = prompt("Digite o novo nome da categoria:", cat.nome);
          if (novoNome?.trim()) await atualizarCategoria(cat.id, novoNome.trim());
        });

        const btnExcluir = document.createElement("button");
        btnExcluir.textContent = "🗑️";
        btnExcluir.title = "Excluir categoria";
        btnExcluir.addEventListener("click", async e => {
          e.stopPropagation();
          if (confirm(`Deseja realmente excluir "${cat.nome}"?`)) await excluirCategoria(cat.id);
        });

        li.append(checkbox, spanNome, btnEditar, btnExcluir);
        listaCategorias.appendChild(li);
      });
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  btnSelecionarTodos?.addEventListener("click", () => {
    document.querySelectorAll(".categoria-checkbox").forEach(cb => cb.checked = true);
    document.querySelectorAll(".categoria-nome").forEach(span => span.classList.add("selecionado"));
  });

  btnDeselecionarTodos?.addEventListener("click", () => {
    document.querySelectorAll(".categoria-checkbox").forEach(cb => cb.checked = false);
    document.querySelectorAll(".categoria-nome").forEach(span => span.classList.remove("selecionado"));
  });

  btnExcluirSelecionados?.addEventListener("click", async () => {
    const selecionados = Array.from(document.querySelectorAll(".categoria-checkbox:checked")).map(cb => cb.value);
    if (!selecionados.length) return alert("⚠️ Nenhuma categoria selecionada.");
    if (!confirm(`Deseja realmente excluir ${selecionados.length} categorias?`)) return;

    try {
      await Promise.all(selecionados.map(id => fetch(`http://localhost:8080/api/categorias/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })));
      await carregarCategorias();
      selecionados.forEach(id => {
        const tag = categoriaExibida.querySelector(`.tag[data-id="${id}"]`);
        tag?.remove();
      });
      if (!categoriaExibida.querySelectorAll(".tag").length) categoriaContainer.classList.remove("ativa");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  });

  btnConfirmarCategorias?.addEventListener("click", () => {
    aplicarCategoriasSelecionadas();
    fecharModal();
    listarProdutosFiltrados();
  });
  btnFecharModal?.addEventListener("click", fecharModal);

  const aplicarCategoriasSelecionadas = () => {
    const selecionadas = Array.from(document.querySelectorAll(".categoria-checkbox:checked"));
    categoriaExibida.querySelectorAll(".tag").forEach(tag => tag.remove());

    if (selecionadas.length) {
      categoriaContainer.classList.add("ativa");
      selecionadas.forEach(cb => adicionarTag(cb.value, cb.nextSibling.textContent));
    } else {
      categoriaContainer.classList.remove("ativa");
    }
    atualizarInputCategorias();
  };


 // ==========================
// FUNÇÃO CADASTRO DE PRODUTO
// ==========================
formProduto?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = nomeProdutoInput.value.trim();
  const preco = converterPrecoParaFloat(precoProdutoInput.value);
  const descricao = descricaoProdutoInput.value.trim();

  // valida categoria
  let categoriaId = parseInt(categoriaInput.value);
  if (isNaN(categoriaId)) {
    alert("⚠️ Selecione uma categoria antes de cadastrar o produto.");
    return;
  }

  if (!nome || isNaN(preco)) {
    alert("⚠️ Preencha o nome e o preço corretamente.");
    return;
  }

  const payload = {
    nome,
    preco,
    descricao,
    categoria: { id: categoriaId },
    usuario: { id: parseInt(usuarioId) }
  };

  try {
    const res = await fetch("http://localhost:8080/api/produtos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const erroMsg = await res.text(); // mostra erro real vindo do backend
      throw new Error("Erro ao cadastrar produto: " + erroMsg);
    }

    alert("✅ Produto cadastrado com sucesso!");
    formProduto.reset();
    contadorDescricao.textContent = `0 / 255`;

    // limpa categoria exibida
    categoriaExibida.innerHTML = `<span class="placeholder">Nenhuma categoria selecionada</span>`;
    categoriaInput.value = "";

    listarProdutosFiltrados();
  } catch (error) {
    alert(error.message);
    console.error(error);
  }
});




  // ==========================
  // FUNÇÕES PRODUTOS
  // ==========================
  const criarProdutoItem = (prod) => {
    const item = document.createElement("div");
    item.className = "produto-item";
    item.innerHTML = `
      <div><input type="checkbox" class="produto-checkbox" value="${prod.id}"></div>
      <div>${prod.id}</div>
      <div>${prod.nome}</div>
      <div>R$ ${prod.preco.toFixed(2).replace('.', ',')}</div>
      <div>${prod.descricao || "-"}</div>
      <div>${prod.categoria?.nome || "Sem categoria"}</div>
      <div class="acoes">
        <button class="btn-editar" data-id="${prod.id}">✏️</button>
        <button class="btn-excluir" data-id="${prod.id}">🗑️</button>
      </div>
    `;
    return item;
  };

  const listarProdutosFiltrados = async () => {
    if (!produtosContainer) return;
    const categoriaIds = categoriaInput.value.split(",").filter(Boolean);

    try {
      const res = await fetch("http://localhost:8080/api/produtos", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Erro ao carregar produtos.");
      let produtos = await res.json();

      if (categoriaIds.length) produtos = produtos.filter(p => categoriaIds.includes(String(p.categoria?.id)));

      produtosContainer.innerHTML = "";
      produtos.forEach(prod => produtosContainer.appendChild(criarProdutoItem(prod)));

      // Eventos editar/excluir
      produtosContainer.querySelectorAll(".btn-editar").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.id;
          const prod = produtos.find(p => p.id == id);
          if (!prod) return;

          const novoNome = prompt("Digite o novo nome do produto:", prod.nome);
          if (!novoNome?.trim()) return;
          const novoPreco = parseFloat(prompt("Digite o novo preço:", prod.preco));
          if (isNaN(novoPreco)) return alert("Preço inválido.");
          const novaDescricao = prompt("Digite a nova descrição:", prod.descricao);

          const payload = { nome: novoNome.trim(), preco: novoPreco, descricao: novaDescricao, categoria: { id: prod.categoria?.id || 1 }, usuario: { id: parseInt(usuarioId) } };
          try {
            const res = await fetch(`http://localhost:8080/api/produtos/${id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
              body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error("Erro ao atualizar produto.");
            alert("✅ Produto atualizado com sucesso!");
            listarProdutosFiltrados();
          } catch (error) {
            alert(error.message);
            console.error(error);
          }
        });
      });

      produtosContainer.querySelectorAll(".btn-excluir").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.id;
          const prod = produtos.find(p => p.id == id);
          if (!prod) return;
          if (!confirm(`Deseja realmente excluir "${prod.nome}"?`)) return;

          try {
            const res = await fetch(`http://localhost:8080/api/produtos/${id}`, {
              method: "DELETE",
              headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Erro ao excluir produto.");
            alert("✅ Produto excluído com sucesso!");
            listarProdutosFiltrados();
          } catch (error) {
            alert(error.message);
            console.error(error);
          }
        });
      });

    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  // ==========================
  // BOTÕES GLOBAIS PRODUTOS
  // ==========================
  const selecionarTodosProdutosFunc = () => document.querySelectorAll(".produto-checkbox").forEach(cb => cb.checked = true);
  const desmarcarTodosProdutosFunc = () => document.querySelectorAll(".produto-checkbox").forEach(cb => cb.checked = false);
  const excluirSelecionadosProdutosFunc = async () => {
    const selecionados = Array.from(document.querySelectorAll(".produto-checkbox:checked")).map(cb => cb.value);
    if (!selecionados.length) return alert("⚠️ Nenhum produto selecionado.");
    if (!confirm(`Deseja realmente excluir ${selecionados.length} produtos?`)) return;

    try {
      await Promise.all(selecionados.map(id => fetch(`http://localhost:8080/api/produtos/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })));
      alert("✅ Produtos excluídos com sucesso!");
      listarProdutosFiltrados();
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  btnSelecionarTodosProdutos?.addEventListener("click", selecionarTodosProdutosFunc);
  btnDeselecionarTodosProdutos?.addEventListener("click", desmarcarTodosProdutosFunc);
  btnExcluirSelecionadosProdutos?.addEventListener("click", excluirSelecionadosProdutosFunc);
  checkTodosProdutos?.addEventListener("change", e => e.target.checked ? selecionarTodosProdutosFunc() : desmarcarTodosProdutosFunc());

  btnToggleLista?.addEventListener("click", () => {
    blocoListaProdutos.classList.toggle("ativo");
    blocoListaProdutos.style.display = blocoListaProdutos.classList.contains("ativo") ? "block" : "none";
    btnToggleLista.textContent = blocoListaProdutos.classList.contains("ativo")
      ? "❌ Fechar Produtos"
      : "📦 Mostrar Produtos";
  });

  // ==========================
  // INICIALIZAÇÃO
  // ==========================
  listarProdutosFiltrados();




});
