// =========================================================
// EQUIPES
// PAVI OS
// =========================================================

// FIREBASE
import { db }
from "./firebase-config.js";

// FIRESTORE
import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  query,
  orderBy
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const teamsGrid =
  document.getElementById("teamsGrid");

// =========================================================
// MODAIS
// =========================================================

const confirmOverlay =
  document.getElementById("confirmOverlay");

const confirmDeleteBtn =
  document.getElementById("confirmDeleteBtn");

const loadingOverlay =
  document.getElementById("loadingOverlay");

const loadingGif =
  document.getElementById("loadingGif");

const loadingText =
  document.getElementById("loadingText");

// =========================================================
// ID TEMPORÁRIO
// =========================================================

let selectedUserId = null;

// =========================================================
// COLLECTION
// =========================================================

const trabalhadoresRef =
  collection(db, "trabalhadores");

// =========================================================
// QUERY
// =========================================================

const q =
  query(
    trabalhadoresRef,
    orderBy("createdAt", "desc")
  );

// =========================================================
// REALTIME
// =========================================================

onSnapshot(q, (snapshot) => {

  // =======================================================
  // LIMPA GRID
  // =======================================================

  teamsGrid.innerHTML = "";

  // =======================================================
  // SEM USUÁRIOS
  // =======================================================

  if(snapshot.empty){

    teamsGrid.innerHTML = `

      <div
        style="
          background:#fff;
          border:1px solid #e2e8f0;
          border-radius:12px;
          padding:40px;
          text-align:center;
          color:#64748b;
          font-size:14px;
        "
      >

        Nenhum trabalhador cadastrado.

      </div>

    `;

    return;

  }

  // =======================================================
  // LOOP
  // =======================================================

  snapshot.forEach((docItem) => {

    const data =
      docItem.data();

    const id =
      docItem.id;

    // =====================================================
    // CARD
    // =====================================================

    const card =
      document.createElement("div");

    card.className =
      "team-card";

    card.innerHTML = `

      <div class="team-name">
        ${data.nome || "-"}
      </div>

      <div class="team-role">
        ${data.funcao || "-"}
      </div>

      <div class="team-info">

        <div class="team-info-item">
          📞 ${data.telefone || "-"}
        </div>

        <div class="team-info-item">
          ✅ ${data.ativo ? "Ativo" : "Inativo"}
        </div>

      </div>

      <div class="team-actions">

        <a href="editar-equipe.html?id=${id}">

          <button class="btn btn-edit">
            Editar
          </button>

        </a>

        <button
          class="btn btn-delete"
          data-id="${id}"
        >
          Remover
        </button>

      </div>

    `;

    // =====================================================
    // ADICIONA GRID
    // =====================================================

    teamsGrid.appendChild(card);

  });

  // =======================================================
  // REMOVE
  // =======================================================

  const deleteButtons =
    document.querySelectorAll(".btn-delete");

  deleteButtons.forEach((button) => {

    button.addEventListener("click", () => {

      selectedUserId =
        button.dataset.id;

      confirmOverlay.classList.add("show");

    });

  });

});

// =========================================================
// FECHAR MODAL
// =========================================================

window.closeConfirmModal = function(){

  confirmOverlay.classList.remove("show");

  selectedUserId = null;

}

// =========================================================
// CONFIRMAR REMOÇÃO
// =========================================================

confirmDeleteBtn.addEventListener("click", async () => {

  if(!selectedUserId) return;

  try {

    // =====================================================
    // FECHA MODAL
    // =====================================================

    confirmOverlay.classList.remove("show");

    // =====================================================
    // ABRE LOADING
    // =====================================================

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Removendo trabalhador...";

    // =====================================================
    // AGUARDA
    // =====================================================

    await new Promise(resolve =>
      setTimeout(resolve, 4000)
    );

    // =====================================================
    // REMOVE FIRESTORE
    // =====================================================

    await deleteDoc(
      doc(db, "trabalhadores", selectedUserId)
    );

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Trabalhador removido!";

    // =====================================================
    // AGUARDA
    // =====================================================

    await new Promise(resolve =>
      setTimeout(resolve, 3000)
    );

    // =====================================================
    // FECHA MODAL
    // =====================================================

    loadingOverlay.classList.remove("show");

    // =====================================================
    // LIMPA
    // =====================================================

    selectedUserId = null;

  } catch (error) {

    console.error(error);

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao remover trabalhador.";

    setTimeout(() => {

      loadingOverlay.classList.remove("show");

    }, 3000);

  }

});