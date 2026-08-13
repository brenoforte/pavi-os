// =========================================================
// AUTH GUARD
// PAVI OS
// =========================================================

import {
  auth,
  db
}
from "./firebase-config.js";

import {
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  doc,
  getDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// PERSISTÊNCIA DE SESSÃO
// Deve vir ANTES do check de versão para evitar
// conflito de timing no login
// =========================================================

await setPersistence(
  auth,
  browserSessionPersistence
);

// =========================================================
// VERSÃO DO APP
// Altere a data ao fazer deploy para forçar logout geral
// =========================================================

const APP_VERSION = "2026.06.12";

const versaoSalva =
  sessionStorage.getItem("appVersion");

if(versaoSalva !== APP_VERSION){

  sessionStorage.setItem(
    "appVersion",
    APP_VERSION
  );

  await auth.signOut();

  const _pagina =
    window.location.pathname
      .split("/").pop()
      .split("?")[0]
      .split("#")[0];

  if(
    _pagina !== "login.html" &&
    _pagina !== "cadastro-usuario.html" &&
    _pagina !== "inicio.html"
  ){

    window.location.href = "login.html";

  }

}

// =========================================================
// PÁGINA ATUAL
// =========================================================

const paginaAtual =
  window.location.pathname
    .split("/")
    .pop()
    .split("?")[0]
    .split("#")[0];

// =========================================================
// IGNORA LOGIN
// =========================================================

if(
  paginaAtual === "login.html" ||
  paginaAtual === "cadastro-usuario.html" ||
  paginaAtual === "inicio.html"
){

  console.log(
    "PAGINA PUBLICA"
  );

} else {

// =========================================================
// PÁGINAS LIBERADAS PARA CLIENTE
// =========================================================

const paginasCliente = [

  // =====================================================
  // PAINEL
  // =====================================================

  "painel.html",

  // =====================================================
  // INÍCIO
  // =====================================================

  "inicio.html",

  // =====================================================
  // MÓDULO O.S
  // =====================================================

  "modulo-os.html",

  "nova-os.html",

  "gestao-os.html",

  "historico.html",

  "detalhes.html",

  "os.html",

  // =====================================================
  // BI
  // =====================================================

  "bi.html"

];

// =========================================================
// AUTH
// =========================================================

onAuthStateChanged(
  auth,
  async (user) => {

    try {

      // ===================================================
      // SEM LOGIN
      // ===================================================

      if(!user){

        window.location.href =
          "login.html";

        return;

      }

      // ===================================================
      // USER REF
      // ===================================================

      const userRef =
        doc(
          db,
          "usuarios",
          user.uid
        );

      // ===================================================
      // USER SNAP
      // ===================================================

      const userSnap =
        await getDoc(userRef);

      // ===================================================
      // NÃO EXISTE
      // ===================================================

      if(!userSnap.exists()){

        alert(
          "Usuário sem permissão."
        );

        await auth.signOut();

        window.location.href =
          "login.html";

        return;

      }

      // ===================================================
      // DATA
      // ===================================================

      const data =
        userSnap.data();

      // ===================================================
      // INATIVO
      // ===================================================

      if(data.ativo !== true){

        alert(
          "Usuário inativo."
        );

        await auth.signOut();

        window.location.href =
          "login.html";

        return;

      }

      // ===================================================
      // GLOBAL
      // ===================================================

      window.usuarioLogado =
        data;

      // ===================================================
      // ADMIN
      // ===================================================

      if(data.role === "admin"){

        console.log(
          "ADMIN AUTORIZADO"
        );

        return;

      }

      // ===================================================
      // CLIENTE
      // ===================================================

      if(data.role === "cliente"){

        // ===============================================
        // PÁGINA NÃO PERMITIDA
        // ===============================================

        if(
          !paginasCliente.includes(
            paginaAtual
          )
        ){

          window.location.href =
            "acesso-negado.html";

          return;

        }

        console.log(
          "CLIENTE AUTORIZADO"
        );

        return;

      }

      // ===================================================
      // ROLE DESCONHECIDA
      // ===================================================

      window.location.href =
        "acesso-negado.html";

    } catch (error) {

      console.error(
        "AUTH GUARD ERROR:",
        error
      );

      await auth.signOut();

      window.location.href =
        "login.html";

    }

  }
);

}