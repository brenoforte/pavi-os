// =========================================================
// LOGIN
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import {
  auth,
  db
}
from "./firebase-config.js";

// =========================================================
// AUTH
// =========================================================

import {
  signInWithEmailAndPassword
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  doc,
  getDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// FORM
// =========================================================

const loginForm =
  document.getElementById(
    "loginForm"
  );

// =========================================================
// LOGIN
// =========================================================

loginForm.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    try {

      // ===================================================
      // CAMPOS
      // ===================================================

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
      // LOGIN FIREBASE
      // ===================================================

      const cred =
        await signInWithEmailAndPassword(
          auth,
          email,
          senha
        );

      const uid =
        cred.user.uid;

      // ===================================================
      // FIRESTORE
      // ===================================================

      const usuarioRef =
        doc(db, "usuarios", uid);

      const usuarioSnap =
        await getDoc(usuarioRef);

      // ===================================================
      // USUÁRIO NÃO EXISTE
      // ===================================================

      if(
        !usuarioSnap.exists()
      ){

        alert(
          "Usuário sem permissão."
        );

        return;

      }

      // ===================================================
      // DATA
      // ===================================================

      const usuario =
        usuarioSnap.data();

      // ===================================================
      // INATIVO
      // ===================================================

      if(
        usuario.ativo !== true
      ){

        alert(
          "Usuário desativado."
        );

        return;

      }

      // ===================================================
      // SALVA GLOBAL
      // ===================================================

      window.usuarioLogado =
        usuario;

      // ===================================================
      // REDIRECT
      // ===================================================

      window.location.href =
        "painel.html";

    } catch (error) {

      console.error(error);

      let mensagem =
        "Erro ao fazer login.";

      // ===================================================
      // ERROS
      // ===================================================

      if(
        error.code ===
        "auth/invalid-credential"
      ){

        mensagem =
          "E-mail ou senha inválidos.";

      }

      if(
        error.code ===
        "auth/user-not-found"
      ){

        mensagem =
          "Usuário não encontrado.";

      }

      if(
        error.code ===
        "auth/wrong-password"
      ){

        mensagem =
          "Senha incorreta.";

      }

      if(
        error.code ===
        "auth/too-many-requests"
      ){

        mensagem =
          "Muitas tentativas. Tente novamente mais tarde.";

      }

      const erroModal =
  document.getElementById(
    "erroModal"
  );

const erroTexto =
  document.getElementById(
    "erroTexto"
  );

erroTexto.innerText =
  mensagem;

erroModal.classList.add(
  "active"
);

    }

  }
);
// =========================================================
// MODAL ERRO
// =========================================================

const fecharErro =
  document.getElementById(
    "fecharErro"
  );

const erroModal =
  document.getElementById(
    "erroModal"
  );

fecharErro.addEventListener(
  "click",
  () => {

    erroModal.classList.remove(
      "active"
    );

  }
);