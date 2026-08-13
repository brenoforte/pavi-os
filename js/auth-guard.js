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

  "bi.html",

  // =====================================================
  // NOVIDADES E ATENDIMENTO
  // =====================================================

  "novidades.html",

  "notificacoes.html",

  "atendimento.html",

  // =====================================================
  // DENÚNCIAS
  // =====================================================

  "notificacoes.html"

];

// =========================================================
// AUTH
// =========================================================
//
// IMPORTANTE:
// Antes usávamos apenas onAuthStateChanged para decidir o
// redirect. O problema é que, logo após uma navegação de
// página (login.html -> página seguinte), o Firebase pode
// disparar o primeiro callback com user = null ANTES de
// terminar de restaurar a sessão salva (sessionStorage),
// e só um instante depois disparar de novo já com o user
// certo. Isso causava o "pisca e volta pro login" relatado.
//
// A correção é aguardar auth.authStateReady() antes de
// tomar qualquer decisão: essa Promise só resolve quando o
// Firebase JÁ TERMINOU de determinar o estado real (com ou
// sem usuário), eliminando esse "flash" de null.
// =========================================================

await auth.authStateReady();

await verificarAcesso(auth.currentUser);

// =========================================================
// MANTÉM UM LISTENER LEVE PARA MUDANÇAS FUTURAS
// (ex: logout em outra aba, expiração de sessão)
// Como authStateReady() já resolveu acima, este callback
// só vai disparar de novo em mudanças reais, não no load.
// =========================================================

onAuthStateChanged(
  auth,
  async (user) => {

    if(!user){

      window.location.href =
        "login.html";

    }

  }
);

async function verificarAcesso(user){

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

}