// =========================================================
// NOVA OS PÚBLICA
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import { db }
from "./firebase-config.js";

import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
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

const modalSucesso =
  document.getElementById(
    "modalSucesso"
  );

const modalNumeroOS =
  document.getElementById(
    "modalNumeroOS"
  );

// =========================================================
// GERAR PRÓXIMA OS
// =========================================================

async function gerarProximaOS(){

  const snap =
    await getDocs(
      collection(db, "os")
    );

  if(snap.empty) return "1";

  let maior = 0;

  snap.forEach((docItem) => {

    const num =
      parseInt(
        docItem.data().numeroOS || 0,
        10
      );

    if(num > maior){
      maior = num;
    }

  });

  return String(maior + 1);

}

// =========================================================
// SUBMIT
// =========================================================

form.addEventListener(

  "submit",

  async (e) => {

    e.preventDefault();

    // =====================================================
    // CAPTCHA
    // =====================================================

    const captchaResponse =
      grecaptcha.getResponse();

    if(!captchaResponse){

      loadingOverlay.classList.add("show");
      loadingGif.src = "img/erro.gif";
      loadingText.innerText =
        "Confirme que você não é um robô.";

      setTimeout(() => {
        loadingOverlay.classList.remove("show");
      }, 3000);

      return;

    }

    // =====================================================
    // CAPTURA
    // =====================================================

    const nome =
      document.getElementById("nome")
        .value.trim();

    const telefone =
      document.getElementById("telefone")
        .value.trim();

    const bairro =
      document.getElementById("bairro")
        .value.trim();

    const endereco =
      document.getElementById("endereco")
        .value.trim();

    const material =
      document.getElementById("material")
        .value;

    const outroMaterial =
      document.getElementById("outroMaterial")
        ?.value.trim() || "";

    const observacao =
      document.getElementById("observacao")
        .value.trim();

    const data =
      new Date()
        .toISOString()
        .split("T")[0];

    // =====================================================
    // VALIDAÇÃO
    // =====================================================

    if(
      !nome ||
      !telefone ||
      !bairro ||
      !endereco ||
      !material
    ){

      loadingOverlay.classList.add("show");
      loadingGif.src = "img/erro.gif";
      loadingText.innerText =
        "Preencha todos os campos obrigatórios.";

      setTimeout(() => {
        loadingOverlay.classList.remove("show");
      }, 3500);

      return;

    }

    try {

      // ===================================================
      // LOADING
      // ===================================================

      loadingOverlay.classList.add("show");
      loadingGif.src = "img/atualizando.gif";
      loadingText.innerText =
        "Registrando solicitação...";

      // ===================================================
      // GERA NÚMERO
      // ===================================================

      const numeroOS =
        await gerarProximaOS();

      // ===================================================
      // SETOR AUTOMÁTICO (GALHOS)
      // ===================================================

      const setor =
        material === "galhos"
          ? "13"
          : null;

      // ===================================================
      // SALVA NA COLEÇÃO OS
      // ===================================================

      await addDoc(
        collection(db, "os"),
        {

          numeroOS,

          data,

          nome,

          telefone,

          bairro,

          endereco,

          material,

          outroMaterial,

          observacao,

          ...(setor && { setor }),

          status:   "aberta",

          origem:   "publica",

          createdAt: serverTimestamp(),

          createdBy: "Solicitação Pública"

        }
      );

      // ===================================================
      // FECHA LOADING
      // ===================================================

      loadingOverlay.classList.remove("show");

      // ===================================================
      // ABRE MODAL COM NÚMERO
      // ===================================================

      modalNumeroOS.innerText =
        numeroOS;

      modalSucesso.classList.add("show");

      // ===================================================
      // RESET FORM
      // ===================================================

      form.reset();

      grecaptcha.reset();

    } catch(error){

      console.error(error);

      loadingGif.src = "img/erro.gif";
      loadingText.innerText =
        "Erro ao registrar solicitação. Tente novamente.";

      setTimeout(() => {
        loadingOverlay.classList.remove("show");
      }, 4000);

    }

  }

);
