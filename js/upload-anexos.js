// =========================================================
// UPLOAD ANEXOS
// =========================================================

import {
  storage
}
from "./firebase-config.js";

import {
  ref,
  uploadBytes,
  getDownloadURL
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// =========================================================
// STATE
// =========================================================

let anexosInput;

let arquivosLista;

let arquivosSelecionados = [];

// =========================================================
// INIT
// =========================================================

export function initUploadAnexos(){

  anexosInput =
    document.getElementById(
      "anexosInput"
    );

  arquivosLista =
    document.getElementById(
      "arquivosLista"
    );

  // =======================================================
  // NÃO ENCONTROU
  // =======================================================

  if(
    !anexosInput ||
    !arquivosLista
  ){

    console.error(
      "Upload componentes não encontrados."
    );

    return;

  }

  // =======================================================
  // INPUT
  // =======================================================

  anexosInput.addEventListener(
    "change",
    (e) => {

      const novosArquivos =
        Array.from(
          e.target.files
        );

      arquivosSelecionados = [

        ...arquivosSelecionados,

        ...novosArquivos

      ];

      renderArquivos();

      anexosInput.value = "";

    }
  );

}

// =========================================================
// RENDER
// =========================================================

function renderArquivos(){

  arquivosLista.innerHTML = "";

  // =======================================================
  // EMPTY
  // =======================================================

  if(
    arquivosSelecionados.length === 0
  ){

    arquivosLista.innerHTML = `

      <div class="upload-empty">

        Nenhum arquivo selecionado.

      </div>

    `;

    return;

  }

  // =======================================================
  // LOOP
  // =======================================================

  arquivosSelecionados.forEach((arquivo, index) => {

    const icon = "📄";

    const item =
      document.createElement("div");

    item.className =
      "arquivo-item";

    item.innerHTML = `

      <div class="arquivo-info">

        <div class="arquivo-icon">
          ${icon}
        </div>

        <div class="arquivo-nome">
          ${arquivo.name}
        </div>

      </div>

      <button
        class="arquivo-remove"
      >

        ×

      </button>

    `;

    // =====================================================
    // REMOVE
    // =====================================================

    item
      .querySelector(
        ".arquivo-remove"
      )
      .addEventListener(
        "click",
        () => {

          arquivosSelecionados.splice(
            index,
            1
          );

          renderArquivos();

        }
      );

    arquivosLista.appendChild(
      item
    );

  });

}

// =========================================================
// VALIDAR
// =========================================================

export function validarArquivos(){

  // =======================================================
  // QUANTIDADE
  // =======================================================

  if(
    arquivosSelecionados.length < 1
  ){

    throw new Error(
      "Envie pelo menos 1 PDF."
    );

  }

  if(
    arquivosSelecionados.length > 5
  ){

    throw new Error(
      "Máximo de 5 arquivos."
    );

  }

  // =======================================================
  // VALIDAÇÃO
  // =======================================================

  arquivosSelecionados.forEach((arquivo) => {

    // =====================================================
    // TAMANHO
    // =====================================================

    if(
      arquivo.size >
      3 * 1024 * 1024
    ){

      throw new Error(
        `${arquivo.name} ultrapassa 3MB.`
      );

    }

    // =====================================================
    // EXTENSÃO
    // =====================================================

    const nome =
      arquivo.name.toLowerCase();

    if(
      !nome.endsWith(".pdf")
    ){

      throw new Error(
        "Somente arquivos PDF são permitidos."
      );

    }

  });

}

// =========================================================
// UPLOAD STORAGE
// =========================================================

export async function uploadArquivos(osId){

  const anexos = [];

  for(const arquivo of arquivosSelecionados){

    const storageRef =
      ref(
        storage,
        `os/${osId}/${Date.now()}-${arquivo.name}`
      );

    await uploadBytes(
      storageRef,
      arquivo
    );

    const url =
      await getDownloadURL(
        storageRef
      );

    anexos.push({

      nome:
        arquivo.name,

      tipo:
        arquivo.type,

      url

    });

  }

  return anexos;

}

// =========================================================
// LOCK
// =========================================================

export function bloquearUpload(){

  if(anexosInput){

    anexosInput.disabled = true;

  }

  const uploadBtn =
    document.querySelector(
      ".upload-btn"
    );

  if(uploadBtn){

    uploadBtn.style.display =
      "none";

  }

  document
    .querySelectorAll(
      ".arquivo-remove"
    )
    .forEach((btn) => {

      btn.style.display =
        "none";

    });

}