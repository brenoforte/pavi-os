// =========================================================
// NOVA OS
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import { db }
from "./firebase-config.js";

import {
  registrarHistorico
}
from "./historico.js";

// =========================================================
// BAIRROS
// =========================================================

import {
  encontrarBairroSimilar
}
from "./bairros.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  runTransaction,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const form =
  document.getElementById(
    "osForm"
  );

const saveBtn =
  document.getElementById(
    "saveBtn"
  );

const dataInput =
  document.getElementById(
    "data"
  );

const nomeInput =
  document.getElementById(
    "nome"
  );

const telefoneInput =
  document.getElementById(
    "telefone"
  );

const enderecoInput =
  document.getElementById(
    "endereco"
  );

const bairroInput =
  document.getElementById(
    "bairro"
  );

const materialInput =
  document.getElementById(
    "material"
  );

const outroMaterialInput =
  document.getElementById(
    "outroMaterial"
  );

const observacaoInput =
  document.getElementById(
    "observacao"
  );

// =========================================================
// LOADING
// =========================================================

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
// COLLECTION
// =========================================================

const osRef =
  collection(
    db,
    "os"
  );

// =========================================================
// DATA ATUAL
// =========================================================

const hoje =
  new Date()
    .toISOString()
    .split("T")[0];

// =========================================================
// DATA PADRÃO
// =========================================================

dataInput.value =
  hoje;

// =========================================================
// CONTROLE RETROATIVO
// =========================================================

setTimeout(() => {

  const usuario =
    window.usuarioLogado;

  // =======================================================
  // CLIENTE
  // =======================================================

  if(
    !usuario
    ||
    usuario.role !== "admin"
  ){

    dataInput.min =
      hoje;

    console.log(
      "Retroativo bloqueado."
    );

  }

  // =======================================================
  // ADMIN
  // =======================================================

  else{

    console.log(
      "Retroativo liberado para admin."
    );

  }

}, 500);



// =========================================================
// SUGESTÃO DE BAIRRO — LEVENSHTEIN
// =========================================================

const bairroSugestaoBox =
  document.createElement("div");

bairroSugestaoBox.id =
  "bairroSugestao";

bairroSugestaoBox.style.cssText = `
  display:none;
  margin-top:8px;
  padding:10px 14px;
  background:#fffbeb;
  border:1px solid #fde68a;
  border-radius:8px;
  font-size:13px;
  color:#92400e;
  display:none;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
`;

bairroInput.parentElement.appendChild(
  bairroSugestaoBox
);

bairroInput.addEventListener("blur", () => {

  const texto =
    bairroInput.value.trim();

  bairroSugestaoBox.style.display =
    "none";

  if(!texto) return;

  const resultado =
    encontrarBairroSimilar(texto);

  if(
    !resultado ||
    resultado.exato ||
    resultado.distancia === 0
  ) return;

  bairroSugestaoBox.innerHTML = `
    <span>
      ⚠️ Você quis dizer
      <strong>${resultado.bairro}</strong>?
    </span>
    <button
      type="button"
      id="btnAceitarBairro"
      style="
        height:28px;padding:0 12px;
        border:none;border-radius:6px;
        background:#004b3a;color:#fff;
        font-size:12px;font-weight:700;
        cursor:pointer;font-family:'Inter',sans-serif;
      "
    >
      Sim, corrigir
    </button>
    <button
      type="button"
      id="btnManterBairro"
      style="
        height:28px;padding:0 12px;
        border:none;border-radius:6px;
        background:#f1f5f9;color:#334155;
        font-size:12px;font-weight:700;
        cursor:pointer;font-family:'Inter',sans-serif;
      "
    >
      Manter
    </button>
  `;

  bairroSugestaoBox.style.display =
    "flex";

  document
    .getElementById("btnAceitarBairro")
    .addEventListener("click", () => {

      bairroInput.value =
        resultado.bairro;

      bairroSugestaoBox.style.display =
        "none";

    });

  document
    .getElementById("btnManterBairro")
    .addEventListener("click", () => {

      bairroSugestaoBox.style.display =
        "none";

    });

});

// =========================================================
// GEOCODIFICAR VIA NOMINATIM — CASCATA
// (silencioso, em background)
// =========================================================

function limparEndereco(endereco){

  if(!endereco) return "";

  return endereco
    .replace(/,.*$/i, "")
    .replace(/(apto?|apartamento|casa|bloco|bl|sala|andar|lote|lt|quadra|qd|conj|conjunto|próximo|proximo|em frente|defronte|esquina|s\/n|sn).*/gi, "")
    .replace(/\(.*?\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

}

function extrairRua(endereco){

  if(!endereco) return "";

  return endereco
    .replace(/,?\s*\d+\s*(-\s*\d+)?/g, "")
    .replace(/\s+/g, " ")
    .trim();

}

async function buscarNominatim(texto){

  if(!texto) return null;

  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${encodeURIComponent(texto)}&format=json&limit=1&countrycodes=br` +
    `&viewbox=-49.5,-25.7,-49.3,-25.5&bounded=0`;

  const resp = await fetch(url, {
    headers: {
      "Accept-Language": "pt-BR",
      "User-Agent":      "PAVI-OS/1.0 (sistema municipal Araucária-PR)"
    }
  });

  if(!resp.ok) return null;

  const data = await resp.json();

  if(!data || data.length === 0) return null;

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon)
  };

}

async function geocodificarEndereco(endereco, bairro){

  try {

    const endLimpo  = limparEndereco(endereco);
    const ruaSemNum = extrairRua(endLimpo);
    const cidade    = "Araucária, Paraná, Brasil";
    const bairroLimpo = (bairro || "").trim();

    const tentativas = [
      endLimpo  && bairroLimpo ? `${endLimpo}, ${bairroLimpo}, ${cidade}`  : null,
      ruaSemNum && bairroLimpo ? `${ruaSemNum}, ${bairroLimpo}, ${cidade}` : null,
      ruaSemNum                ? `${ruaSemNum}, ${cidade}`                  : null,
      bairroLimpo              ? `${bairroLimpo}, ${cidade}`                : null
    ].filter(Boolean);

    for(const tentativa of tentativas){

      const res = await buscarNominatim(tentativa);

      if(res) return res;

      await new Promise(r => setTimeout(r, 1100));

    }

    return null;

  } catch(err){

    console.warn("Geocodificação falhou:", err.message);
    return null;

  }

}

// =========================================================
// FLAG ANTI-DUPLO-SUBMIT
// =========================================================

let salvando = false;

// =========================================================
// SUBMIT
// =========================================================

form.addEventListener(

  "submit",

  async (e) => {

    e.preventDefault();

    // =====================================================
    // BLOQUEIA RE-ENTRADA
    // =====================================================

    if(salvando) return;

    salvando = true;

    // =====================================================
    // CAPTURA
    // =====================================================

    const data =
      dataInput.value;

    const nome =
      nomeInput.value.trim();

    const telefone =
      telefoneInput.value.trim();

    const endereco =
      enderecoInput.value.trim();

    const bairro =
      bairroInput.value.trim();

    const material =
      materialInput.value;

    const outroMaterial =
      outroMaterialInput?.value
        .trim() || "";

    const observacao =
      observacaoInput.value.trim();

    // =====================================================
    // VALIDAÇÃO
    // =====================================================

    if(
      !data
      ||
      !nome
      ||
      !endereco
      ||
      !bairro
      ||
      !material
    ){

      loadingOverlay.classList.add(
        "show"
      );

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerText =
        "Preencha todos os campos obrigatórios.";

      setTimeout(() => {

        loadingOverlay.classList.remove(
          "show"
        );

      }, 3000);

      salvando = false;

      return;

    }

    try {

      // ===================================================
      // BLOQUEIA BOTÃO
      // ===================================================

      saveBtn.disabled = true;

      saveBtn.innerText =
        "Salvando...";

      // ===================================================
      // LOADING
      // ===================================================

      loadingOverlay.classList.add(
        "show"
      );

      loadingGif.src =
        "img/atualizando.gif";

      loadingText.innerText =
        "Registrando O.S...";

      // ===================================================
      // SETOR AUTOMÁTICO
      // ===================================================

      const setor =
        material === "galhos"
          ? "13"
          : null;

      // ===================================================
      // TRANSACTION ATÔMICA COM DOCUMENTO CONTADOR
      // /config/contadores → { ultimaOS: N }
      // transaction.get + transaction.update são suportados
      // getDocs dentro de runTransaction NÃO é suportado
      // ===================================================

      let numeroOS = "";
      let novoDocId = "";

      const contadorRef =
        doc(db, "config", "contadores");

      const novoRef =
        doc(osRef);

      novoDocId = novoRef.id;

      await runTransaction(db, async (transaction) => {

        // ===============================================
        // LÊ O CONTADOR ATUAL
        // ===============================================

        const contadorSnap =
          await transaction.get(contadorRef);

        let ultimaOS = 0;

        if(contadorSnap.exists()){

          ultimaOS =
            parseInt(
              contadorSnap.data().ultimaOS || 0,
              10
            );

        }

        numeroOS =
          String(ultimaOS + 1);

        // ===============================================
        // ATUALIZA CONTADOR
        // ===============================================

        transaction.set(
          contadorRef,
          { ultimaOS: ultimaOS + 1 },
          { merge: true }
        );

        // ===============================================
        // SALVA A O.S
        // ===============================================

        transaction.set(novoRef, {

          numeroOS,

          data,

          nome,

          telefone,

          endereco,

          bairro,

          material,

          outroMaterial,

          observacao,

          ...(setor && { setor }),

          status:
            "aberta",

          createdAt:
            serverTimestamp(),

          createdBy:
            window.usuarioLogado?.nome
            || "Sistema"

        });

      });

      // ===================================================
      // REGISTRA NO HISTÓRICO
      // ===================================================

      await registrarHistorico({

        osId:    novoDocId,
        tipo:    "evento",
        texto:   "O.S cadastrada.",
        usuario: window.usuarioLogado?.nome || "Sistema"

      });

      // ===================================================
      // GEOCODIFICAÇÃO EM BACKGROUND
      // ===================================================

      geocodificarEndereco(endereco, bairro)
        .then(async (coords) => {

          if(!coords) return;

          await updateDoc(
            doc(db, "os", novoDocId),
            { coords }
          );

        })
        .catch(() => {});

      // ===================================================
      // FECHA LOADING
      // ===================================================

      loadingOverlay.classList.remove("show");

      // ===================================================
      // EXIBE MODAL DE SUCESSO
      // ===================================================

      const modalSucesso =
        document.getElementById("modalSucesso");

      const modalNumeroOS =
        document.getElementById("modalNumeroOS");

      const modalInfoOS =
        document.getElementById("modalInfoOS");

      const btnNovaOs =
        document.getElementById("btnNovaOs");

      const btnVerOs =
        document.getElementById("btnVerOs");

      if(modalNumeroOS){
        modalNumeroOS.innerText = `O.S #${numeroOS}`;
      }

      if(modalInfoOS){
        modalInfoOS.innerHTML =
          `<strong>${nome}</strong><br>` +
          `${bairro} · ${material}`;
      }

      if(modalSucesso){
        modalSucesso.classList.add("show");
      }

      // ===================================================
      // BOTÃO + NOVA O.S — limpa formulário
      // ===================================================

      if(btnNovaOs){

        btnNovaOs.addEventListener("click", () => {

          modalSucesso.classList.remove("show");
          form.reset();
          dataInput.value = new Date().toISOString().split("T")[0];
          saveBtn.disabled  = false;
          saveBtn.innerText = "Registrar O.S";
          salvando = false;

        });

      }

      // ===================================================
      // BOTÃO VER DETALHES
      // ===================================================

      if(btnVerOs){

        btnVerOs.addEventListener("click", () => {

          window.location.href =
            `detalhes.html?id=${novoDocId}`;

        });

      }

    } catch (error) {

      console.error(error);

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerText =
        "Erro ao registrar O.S.";

      setTimeout(() => {

        loadingOverlay.classList.remove(
          "show"
        );

      }, 3500);

      saveBtn.disabled = false;

      saveBtn.innerText =
        "Registrar O.S";

      salvando = false;

    }

  }

);