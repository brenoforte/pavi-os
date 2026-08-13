// =========================================================
// ABRIR OS PÚBLICA
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import {
  db
}
from "./firebase-config.js";

import {
  collection,
  addDoc,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// FORM
// =========================================================

const form =
  document.getElementById(
    "publicOsForm"
  );

const loadingOverlay =
  document.getElementById(
    "loadingOverlay"
  );

const loadingGif =
  document.getElementById(
    "loadingGif"
  );

const loadingText =
  document.getElementById(
    "loadingText"
  );

// =========================================================
// DATA
// =========================================================

const dataInput =
  document.getElementById(
    "data"
  );

// =========================================================
// BLOQUEIO RETROATIVO
// =========================================================

if(dataInput){

  const hoje =
    new Date()
      .toISOString()
      .split("T")[0];

  dataInput.min =
    hoje;

  dataInput.value =
    hoje;

}

// =========================================================
// SUBMIT
// =========================================================

form.addEventListener(

  "submit",

  async (e) => {

    e.preventDefault();

    try {

      // ===================================================
      // CAPTCHA
      // ===================================================

      const captchaResponse =
        grecaptcha.getResponse();

      if(!captchaResponse){

        alert(
          "Confirme o captcha."
        );

        return;

      }

      // ===================================================
      // LOADING
      // ===================================================

      loadingOverlay.classList.add(
        "show"
      );

      loadingGif.src =
        "img/atualizando.gif";

      loadingText.innerText =
        "Processando solicitação...";

      // ===================================================
      // FORM
      // ===================================================

      const nome =
        document.getElementById(
          "nome"
        ).value.trim();

      const telefone =
        document.getElementById(
          "telefone"
        ).value.trim();

      const bairro =
        document.getElementById(
          "bairro"
        ).value.trim();

      const endereco =
        document.getElementById(
          "endereco"
        ).value.trim();

      let material =
        document.getElementById(
          "material"
        ).value;

      const outroMaterial =
        document.getElementById(
          "outroMaterial"
        )?.value
          .trim();

      const observacao =
        document.getElementById(
          "observacao"
        ).value.trim();

      const data =
        dataInput?.value || null;

      // ===================================================
      // VALIDAÇÃO
      // ===================================================

      if(
        !nome
        ||
        !telefone
        ||
        !bairro
        ||
        !endereco
        ||
        !material
      ){

        loadingGif.src =
          "img/erro.gif";

        loadingText.innerText =
          "Preencha todos os campos obrigatórios.";

        setTimeout(() => {

          loadingOverlay.classList.remove(
            "show"
          );

        }, 3500);

        return;

      }

      // ===================================================
      // OUTROS
      // ===================================================

      if(
        material === "outros"
        &&
        outroMaterial
      ){

        material =
          outroMaterial;

      }

      // ===================================================
      // PROTOCOLO
      // ===================================================

      const protocolo =
        `SOL-${Date.now()}`;

      // ===================================================
      // FIRESTORE
      // ===================================================

      await addDoc(

        collection(
          db,
          "solicitacoes_publicas"
        ),

        {

          protocolo,

          nome,

          telefone,

          bairro,

          endereco,

          material,

          observacao,

          data,

          status:
            "pendente",

          origem:
            "publica",

          createdAt:
            serverTimestamp()

        }

      );

      // ===================================================
      // SUCCESS
      // ===================================================

      loadingGif.src =
        "img/ok.gif";

      loadingText.innerHTML =
        `
          Solicitação enviada com sucesso.
          <br><br>
          Protocolo:
          <strong>${protocolo}</strong>
        `;

      // ===================================================
      // RESET
      // ===================================================

      form.reset();

      // ===================================================
      // RESET CAPTCHA
      // ===================================================

      grecaptcha.reset();

      // ===================================================
      // RESTAURA DATA
      // ===================================================

      if(dataInput){

        dataInput.value =
          new Date()
            .toISOString()
            .split("T")[0];

      }

      // ===================================================
      // CLOSE
      // ===================================================

      setTimeout(() => {

        loadingOverlay.classList.remove(
          "show"
        );

        loadingGif.src =
          "img/atualizando.gif";

        loadingText.innerText =
          "Processando solicitação...";

      }, 5000);

    } catch (error) {

      console.error(error);

      // ===================================================
      // ERROR
      // ===================================================

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerHTML =
        `
          Erro ao enviar solicitação.
        `;

      setTimeout(() => {

        loadingOverlay.classList.remove(
          "show"
        );

        loadingGif.src =
          "img/atualizando.gif";

        loadingText.innerText =
          "Processando solicitação...";

      }, 4000);

    }

  }

);