// =========================================================
// PAINEL OPERACIONAL
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import { db }
from "./firebase-config.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  collection,
  onSnapshot
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const osAtivas =
  document.getElementById(
    "osAtivas"
  );

const totalOSBI =
  document.getElementById(
    "totalOSBI"
  );

const usuariosAtivos =
  document.getElementById(
    "usuariosAtivos"
  );

// =========================================================
// COLLECTIONS
// =========================================================

const osRef =
  collection(
    db,
    "os"
  );

const usuariosRef =
  collection(
    db,
    "usuarios"
  );

// =========================================================
// FORMATAR NÚMERO
// =========================================================

function formatarNumero(valor){

  return Number(valor || 0)
    .toLocaleString("pt-BR");

}

// =========================================================
// CARREGAR O.S
// =========================================================

function carregarOS(){

  onSnapshot(

    osRef,

    (snapshot) => {

      // ===================================================
      // FILTRA ATIVAS
      // ===================================================

      const ativas =
        snapshot.docs.filter(
          (docItem) => {

            const data =
              docItem.data();

            return (
              data.status !==
              "concluida"
            );

          }
        );

      // ===================================================
      // RENDER
      // ===================================================

      osAtivas.innerText =
        formatarNumero(
          ativas.length
        );

    }

  );

}

// =========================================================
// CARREGAR TOTAL BI
// =========================================================

function carregarTotalBI(){

  onSnapshot(

    osRef,

    (snapshot) => {

      if(totalOSBI){

        totalOSBI.innerText =
          formatarNumero(
            snapshot.size
          );

      }

    }

  );

}

// =========================================================
// CARREGAR USUÁRIOS
// =========================================================

function carregarUsuarios(){

  onSnapshot(

    usuariosRef,

    (snapshot) => {

      usuariosAtivos.innerText =
        formatarNumero(
          snapshot.size
        );

    }

  );

}

// =========================================================
// INIT
// =========================================================

carregarOS();

carregarTotalBI();

carregarUsuarios();

console.log(
  "Painel operacional carregado."
);

// =========================================================
// CONTROLE VISUAL CLIENTE
// =========================================================

function esperarUsuario(){

  return new Promise((resolve) => {

    const interval =
      setInterval(() => {

        if(window.usuarioLogado){

          clearInterval(interval);

          resolve(
            window.usuarioLogado
          );

        }

      }, 100);

  });

}

esperarUsuario().then((usuario) => {

  if(
    usuario &&
    usuario.role === "cliente"
  ){

    const equipesCard =
      document.getElementById(
        "equipesCard"
      );

    const usuariosCard =
      document.getElementById(
        "usuariosCard"
      );

    if(equipesCard){
      equipesCard.style.display = "none";
    }

    if(usuariosCard){
      usuariosCard.style.display = "none";
    }

    // =====================================================
    // AJUSTA GRID PARA 1 CARD
    // =====================================================

    const grid =
      document.querySelector(
        ".modules-grid"
      );

    if(grid){
      grid.classList.add("grid-cliente");
    }

    console.log("Modo cliente ativado.");

  }

});