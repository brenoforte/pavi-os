// =========================================================
// NOVO TRABALHADOR
// PAVI OS
// =========================================================

// FIREBASE
import { db }
from "./firebase-config.js";

// FIRESTORE
import {
  collection,
  addDoc,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const form =
  document.getElementById("workerForm");

const saveBtn =
  document.getElementById("saveBtn");

// =========================================================
// SUBMIT
// =========================================================

form.addEventListener("submit", async (e) => {

  e.preventDefault();

  // =========================================================
  // CAPTURA CAMPOS
  // =========================================================

  const nome =
    document.getElementById("nome").value.trim();

  const telefone =
    document.getElementById("telefone").value.trim();

  const email =
    document.getElementById("email").value.trim();

  const senha =
    document.getElementById("senha").value.trim();

  const funcao =
    document.getElementById("funcao").value;

  // =========================================================
  // VALIDAÇÃO
  // =========================================================

  if(
    !nome ||
    !telefone ||
    !email ||
    !senha ||
    !funcao
  ){

    showAlert(
      "Campos obrigatórios",
      "Preencha todos os campos do formulário.",
      "⚠️"
    );

    return;
  }

  try {

    // =========================================================
    // BLOQUEIA BOTÃO
    // =========================================================

    saveBtn.disabled = true;

    saveBtn.innerText =
      "Salvando...";

    // =========================================================
    // SALVA FIRESTORE
    // =========================================================

    await addDoc(
      collection(db, "trabalhadores"),
      {

        nome,
        telefone,
        email,
        senha,
        funcao,

        ativo: true,

        createdAt:
          serverTimestamp()

      }
    );

    // =========================================================
    // MODAL LOADING
    // =========================================================

    const loadingOverlay =
      document.getElementById("loadingOverlay");

    const loadingGif =
      document.getElementById("loadingGif");

    const loadingText =
      document.getElementById("loadingText");

    loadingOverlay.classList.add("show");

    // =========================================================
    // GIF ATUALIZANDO
    // =========================================================

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Salvando trabalhador...";

    await new Promise(resolve =>
      setTimeout(resolve, 4000)
    );

    // =========================================================
    // TROCA PARA OK
    // =========================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Trabalhador cadastrado com sucesso!";

    // =========================================================
    // AGUARDA
    // =========================================================

    await new Promise(resolve =>
      setTimeout(resolve, 3000)
    );

    // =========================================================
    // REDIRECIONA
    // =========================================================

    window.location.href =
      "equipes.html";

  } catch (error) {

    console.error(error);

    showAlert(
      "Erro",
      "Não foi possível cadastrar o trabalhador.",
      "❌"
    );

    // =========================================================
    // RESTAURA BOTÃO
    // =========================================================

    saveBtn.disabled = false;

    saveBtn.innerText =
      "Salvar trabalhador";

  }

});