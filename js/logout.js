// =========================================================
// LOGOUT
// =========================================================

import {
  auth
}
from "./firebase-config.js";

import {
  signOut
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =========================================================
// BOTÃO
// =========================================================

const logoutBtn =
  document.getElementById(
    "logoutBtn"
  );

// =========================================================
// LOGOUT
// =========================================================

if(logoutBtn){

  logoutBtn.addEventListener(
    "click",
    async () => {

      try {

        await signOut(auth);

        window.location.href =
          "login.html";

      } catch (error) {

        console.error(error);

        alert(
          "Erro ao sair."
        );

      }

    }
  );

}