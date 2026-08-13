// =========================================================
// EDITAR EQUIPE
// PAVI OS
// =========================================================

// FIREBASE
import { db }
from "./firebase-config.js";

// FIRESTORE
import {
  doc,
  getDoc,
  updateDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// URL PARAMS
// =========================================================

const params =
  new URLSearchParams(window.location.search);

const id =
  params.get("id");

// =========================================================
// ELEMENTOS
// =========================================================

const form =
  document.getElementById("editForm");

const saveBtn =
  document.getElementById("saveBtn");

const nomeInput =
  document.getElementById("nome");

const telefoneInput =
  document.getElementById("telefone");

const emailInput =
  document.getElementById("email");

const senhaInput =
  document.getElementById("senha");

const funcaoInput =
  document.getElementById("funcao");

// =========================================================
// LOADING
// =========================================================

const loadingOverlay =
  document.getElementById("loadingOverlay");

const loadingGif =
  document.getElementById("loadingGif");

const loadingText =
  document.getElementById("loadingText");

// =========================================================
// VALIDA ID
// =========================================================

if(!id){

  loadingOverlay.classList.add("show");

  loadingGif.src =
    "img/erro.gif";

  loadingText.innerText =
    "ID do trabalhador não encontrado.";

  setTimeout(() => {

    window.location.href =
      "equipes.html";

  }, 3000);

}

// =========================================================
// REFERÊNCIA
// =========================================================

const usuarioRef =
  doc(db, "trabalhadores", id);

// =========================================================
// CARREGA DADOS
// =========================================================

async function carregarDados(){

  try {

    const snapshot =
      await getDoc(usuarioRef);

    // =====================================================
    // NÃO EXISTE
    // =====================================================

    if(!snapshot.exists()){

      loadingOverlay.classList.add("show");

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerText =
        "Trabalhador não encontrado.";

      setTimeout(() => {

        window.location.href =
          "equipes.html";

      }, 3000);

      return;

    }

    // =====================================================
    // DADOS
    // =====================================================

    const data =
      snapshot.data();

    nomeInput.value =
      data.nome || "";

    telefoneInput.value =
      data.telefone || "";

    emailInput.value =
      data.email || "";

    senhaInput.value =
      data.senha || "";

    funcaoInput.value =
      data.funcao || "";

  } catch (error) {

    console.error(error);

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao carregar trabalhador.";

    setTimeout(() => {

      loadingOverlay.classList.remove("show");

    }, 3000);

  }

}

// =========================================================
// INIT
// =========================================================

carregarDados();

// =========================================================
// SUBMIT
// =========================================================

form.addEventListener("submit", async (e) => {

  e.preventDefault();

  // =======================================================
  // CAPTURA
  // =======================================================

  const nome =
    nomeInput.value.trim();

  const telefone =
    telefoneInput.value.trim();

  const email =
    emailInput.value.trim();

  const senha =
    senhaInput.value.trim();

  const funcao =
    funcaoInput.value;

  // =======================================================
  // VALIDAÇÃO
  // =======================================================

  if(
    !nome ||
    !telefone ||
    !email ||
    !senha ||
    !funcao
  ){

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Preencha todos os campos.";

    setTimeout(() => {

      loadingOverlay.classList.remove("show");

    }, 2500);

    return;

  }

  try {

    // =====================================================
    // BLOQUEIA BOTÃO
    // =====================================================

    saveBtn.disabled = true;

    saveBtn.innerText =
      "Salvando...";

    // =====================================================
    // GIF ATUALIZANDO
    // =====================================================

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Salvando alterações...";

    await new Promise(resolve =>
      setTimeout(resolve, 4000)
    );

    // =====================================================
    // UPDATE
    // =====================================================

    await updateDoc(usuarioRef, {

      nome,
      telefone,
      email,
      senha,
      funcao

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Trabalhador atualizado!";

    // =====================================================
    // AGUARDA
    // =====================================================

    await new Promise(resolve =>
      setTimeout(resolve, 3000)
    );

    // =====================================================
    // REDIRECIONA
    // =====================================================

    window.location.href =
      "equipes.html";

  } catch (error) {

    console.error(error);

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao atualizar trabalhador.";

    setTimeout(() => {

      loadingOverlay.classList.remove("show");

    }, 3000);

    // =====================================================
    // RESTAURA BOTÃO
    // =====================================================

    saveBtn.disabled = false;

    saveBtn.innerText =
      "Salvar alterações";

  }

});