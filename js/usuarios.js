// =========================================================
// USUÁRIOS
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import {
  app,
  db
}
from "./firebase-config.js";

// =========================================================
// FIREBASE APP
// =========================================================

import {
  initializeApp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

// =========================================================
// FIREBASE AUTH
// =========================================================

import {
  getAuth,
  createUserWithEmailAndPassword,
  signOut
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// AUTH PRINCIPAL
// =========================================================

const auth =
  getAuth(app);

// =========================================================
// AUTH SECUNDÁRIA
// EVITA TROCA DE SESSÃO
// =========================================================

const secondaryApp =
  initializeApp(
    app.options,
    "Secondary"
  );

const secondaryAuth =
  getAuth(secondaryApp);

// =========================================================
// ELEMENTOS
// =========================================================

const userForm =
  document.getElementById(
    "userForm"
  );

const usersTableBody =
  document.getElementById(
    "usersTableBody"
  );

const adminSwitch =
  document.getElementById(
    "adminSwitch"
  );

// =========================================================
// COLLECTION
// =========================================================

const usuariosRef =
  collection(db, "usuarios");

// =========================================================
// FECHAR MODAL
// =========================================================

function closeModal(){

  document
    .getElementById("modalOverlay")
    .classList.remove("show");

}

window.closeModal =
  closeModal;

// =========================================================
// ABRIR MODAL
// =========================================================

function openModal(){

  document
    .getElementById("modalOverlay")
    .classList.add("show");

}

window.openModal =
  openModal;

// =========================================================
// AVATAR
// =========================================================

function gerarIniciais(nome){

  if(!nome) return "?";

  const partes =
    nome.trim().split(" ");

  if(partes.length === 1){

    return partes[0]
      .substring(0,2)
      .toUpperCase();

  }

  return (
    partes[0][0] +
    partes[partes.length - 1][0]
  ).toUpperCase();

}

// =========================================================
// CARREGAR USUÁRIOS
// =========================================================

async function carregarUsuarios(){

  try {

    usersTableBody.innerHTML = `
      <tr>
        <td colspan="4"
          style="
            text-align:center;
            padding:40px;
            color:#64748b;
          "
        >
          Carregando usuários...
        </td>
      </tr>
    `;

    const snapshot =
      await getDocs(usuariosRef);

    usersTableBody.innerHTML = "";

    // =====================================================
    // VAZIO
    // =====================================================

    if(snapshot.empty){

      usersTableBody.innerHTML = `
        <tr>
          <td colspan="4"
            style="
              text-align:center;
              padding:40px;
              color:#64748b;
            "
          >
            Nenhum usuário cadastrado.
          </td>
        </tr>
      `;

      return;

    }

    // =====================================================
    // LOOP
    // =====================================================

    snapshot.forEach((docItem) => {

      const data =
        docItem.data();

      const tr =
        document.createElement("tr");

      const roleLabel =
        data.role === "admin"
          ? "Administrador"
          : "Cliente";

      const statusClass =
        data.ativo
          ? "status-active"
          : "status-inactive";

      const statusLabel =
        data.ativo
          ? "Ativo"
          : "Inativo";

      const checked =
        data.role === "admin"
          ? "checked"
          : "";

      tr.innerHTML = `

        <td>

          <div class="user-cell">

            <div class="user-avatar">

              ${gerarIniciais(data.nome)}

            </div>

            <div>

              <div class="user-name">

                ${data.nome || "-"}

              </div>

              <div class="user-email">

                ${data.email || "-"}

              </div>

            </div>

          </div>

        </td>

        <td>

          <span class="status-badge ${statusClass}">

            ${statusLabel}

          </span>

        </td>

        <td>

          <label class="switch">

            <input
              type="checkbox"
              ${checked}
              onchange="alterarRole(
                '${docItem.id}',
                this.checked
              )"
            >

            <span class="slider"></span>

          </label>

          <div class="role-text">

            ${roleLabel}

          </div>

        </td>

        <td>

          <button
            class="action-btn"
            onclick="toggleStatus(
              '${docItem.id}',
              ${data.ativo}
            )"
            title="Ativar / Desativar"
          >
            🔒
          </button>

          <button
            class="action-btn"
            onclick="removerUsuario(
              '${docItem.id}'
            )"
            title="Remover"
          >
            🗑️
          </button>

        </td>

      `;

      usersTableBody.appendChild(tr);

    });

  } catch (error) {

    console.error(error);

    usersTableBody.innerHTML = `
      <tr>
        <td colspan="4"
          style="
            text-align:center;
            padding:40px;
            color:#ef4444;
          "
        >
          Erro ao carregar usuários.
        </td>
      </tr>
    `;

  }

}

// =========================================================
// CRIAR USUÁRIO
// =========================================================

userForm.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    try {

      // ===================================================
      // FORM
      // ===================================================

      const nome =
        document
          .getElementById("nome")
          .value
          .trim();

      const email =
        document
          .getElementById("email")
          .value
          .trim();

      const senha =
        document
          .getElementById("senha")
          .value
          .trim();

      // ===================================================
      // ROLE
      // ===================================================

      const role =
        adminSwitch.checked
          ? "admin"
          : "cliente";

      // ===================================================
      // AUTH
      // ===================================================

      const cred =
        await createUserWithEmailAndPassword(
          secondaryAuth,
          email,
          senha
        );

      const uid =
        cred.user.uid;

      // ===================================================
      // LOGOUT AUTH SECUNDÁRIA
      // ===================================================

      await secondaryAuth.signOut();

      // ===================================================
      // FIRESTORE
      // ===================================================

      await setDoc(
        doc(db, "usuarios", uid),
        {

          nome,
          email,

          role,

          ativo:true,

          createdAt:
            serverTimestamp()

        }
      );

      // ===================================================
      // RESET
      // ===================================================

      userForm.reset();

      adminSwitch.checked = false;

      document
        .getElementById("roleText")
        .innerText = "Cliente";

      closeModal();

      // ===================================================
      // RELOAD
      // ===================================================

      await carregarUsuarios();

      alert(
        "Usuário criado com sucesso."
      );

    } catch (error) {

      console.error(error);

      let mensagem =
        "Erro ao criar usuário.";

      // ===================================================
      // ERROS
      // ===================================================

      if(
        error.code ===
        "auth/email-already-in-use"
      ){

        mensagem =
          "Este e-mail já está em uso.";

      }

      if(
        error.code ===
        "auth/weak-password"
      ){

        mensagem =
          "A senha deve ter pelo menos 6 caracteres.";

      }

      if(
        error.code ===
        "permission-denied"
      ){

        mensagem =
          "Sem permissão para criar usuário.";

      }

      alert(mensagem);

    }

  }
);

// =========================================================
// ALTERAR ROLE
// =========================================================

async function alterarRole(
  uid,
  isAdmin
){

  try {

    await updateDoc(
      doc(db, "usuarios", uid),
      {

        role:
          isAdmin
            ? "admin"
            : "cliente"

      }
    );

    await carregarUsuarios();

  } catch (error) {

    console.error(error);

    alert(
      "Erro ao alterar permissão."
    );

  }

}

window.alterarRole =
  alterarRole;

// =========================================================
// STATUS
// =========================================================

async function toggleStatus(
  uid,
  statusAtual
){

  try {

    await updateDoc(
      doc(db, "usuarios", uid),
      {

        ativo: !statusAtual

      }
    );

    await carregarUsuarios();

  } catch (error) {

    console.error(error);

    alert(
      "Erro ao alterar status."
    );

  }

}

window.toggleStatus =
  toggleStatus;

// =========================================================
// REMOVER
// =========================================================

async function removerUsuario(uid){

  const confirmar =
    confirm(
      "Deseja remover este usuário?"
    );

  if(!confirmar) return;

  try {

    await deleteDoc(
      doc(db, "usuarios", uid)
    );

    await carregarUsuarios();

  } catch (error) {

    console.error(error);

    alert(
      "Erro ao remover usuário."
    );

  }

}

window.removerUsuario =
  removerUsuario;

// =========================================================
// INIT
// =========================================================

window.addEventListener(
  "load",
  () => {

    setTimeout(async () => {

      // ===============================================
      // AGUARDA AUTH-GUARD
      // ===============================================

      if(
        !window.usuarioLogado
      ){

        console.warn(
          "Usuário ainda não carregado."
        );

        return;

      }

      // ===============================================
      // SOMENTE ADMIN
      // ===============================================

      if(
        window.usuarioLogado.role !==
        "admin"
      ){

        console.warn(
          "Sem permissão."
        );

        return;

      }

      // ===============================================
      // LOAD
      // ===============================================

      await carregarUsuarios();

      console.log(
        "Usuários carregados."
      );

    }, 1200);

  }
);