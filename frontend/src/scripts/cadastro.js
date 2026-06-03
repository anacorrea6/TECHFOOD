/* ==========================================================
   CADASTRO.JS — Lógica com conversão de arquivo local para Base64.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("form-cadastro-prato");

  // Só executa a lógica se o formulário de cadastro estiver na página atual
  if (!formulario) return;

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault(); // Impede a página de recarregar automaticamente com o submit

    const inputArquivo = document.getElementById("arquivo-imagem");
    const arquivo = inputArquivo.files[0]; // Captura o arquivo físico de imagem selecionado

    // Validação extra caso o usuário consiga burlar o 'required' do HTML
    if (!arquivo) {
      alert("Por favor, selecione uma foto para o prato.");
      return;
    }

    /**
     * Função auxiliar utilizando Promise para converter o arquivo físico
     * em uma string longa de texto (Base64). Isso permite que a imagem
     * seja salva direto no banco de dados e lida pela tag <img src="..."> no index.html.
     */
    const converterParaBase64 = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
      });
    };

    try {
      // Executa a conversão do arquivo de imagem local e aguarda o resultado terminar
      const imagemBase64 = await converterParaBase64(arquivo);

      // Constrói o objeto do produto com a imagem convertida para enviar à API
      const novoPrato = {
        nome: document.getElementById("nome-prato").value.trim(),
        categoria: document.getElementById("categoria-prato").value.trim(),
        preco: parseFloat(document.getElementById("preco-prato").value),
        imagem: imagemBase64 // Aqui vai a string contendo os dados codificados da foto
      };

      // Realiza a requisição assíncrona POST para cadastrar no servidor local
      const resposta = await fetch("http://localhost:3000/produtos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(novoPrato)
      });

      // Se o servidor aceitar e registrar o prato com sucesso
      if (resposta.ok) {
        alert("✨ Prato cadastrado com sucesso com o seu arquivo local!");
        formulario.reset(); // Limpa as caixas de texto e desmarca o arquivo
        
        // Redireciona de volta para a Home (index.html) para ver o prato renderizado no cardápio
        window.location.href = "index.html"; 
      } else {
        throw new Error("Erro interno do servidor ao tentar salvar.");
      }

    } catch (erro) {
      console.error("Falha na requisição de cadastro:", erro);
      alert("⚠️ Erro ao salvar o prato! Certifique-se de que a API do seu servidor local está rodando.");
    }
  });
});