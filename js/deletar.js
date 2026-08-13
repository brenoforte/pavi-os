// =========================================================
// DELETAR OS
// PAVI OS — exclusão definitiva de ordens de serviço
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
  getDocs,
  getDoc,
  doc,
  deleteDoc,
  query,
  orderBy
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const tableBody      = document.getElementById("osTableBody");
const totalOS        = document.getElementById("totalOS");
const searchInput    = document.getElementById("searchInput");
const statusFilter   = document.getElementById("statusFilter");
const materialFilter = document.getElementById("materialFilter");

const modalOverlay   = document.getElementById("modalOverlay");
const modalOsNum     = document.getElementById("modalOsNum");
const modalOsDetalhe = document.getElementById("modalOsDetalhe");
const inputConfirm   = document.getElementById("inputConfirmacao");
const btnCancelar    = document.getElementById("btnCancelar");
const btnConfirmar   = document.getElementById("btnConfirmar");

const loadingOverlay = document.getElementById("loadingOverlay");
const loadingGif     = document.getElementById("loadingGif");
const loadingText    = document.getElementById("loadingText");

// =========================================================
// ESTADO
// =========================================================

let allOS = [];

let osSelecionada = null; // { id, numeroOS, nome, ... }

// =========================================================
// AGUARDAR USUÁRIO — só admin acessa
// =========================================================

function esperarUsuario(){

  return new Promise((resolve) => {

    if(window.usuarioLogado){ resolve(window.usuarioLogado); return; }

    const iv = setInterval(() => {

      if(window.usuarioLogado){
        clearInterval(iv);
        resolve(window.usuarioLogado);
      }

    }, 100);

  });

}

// =========================================================
// FORMATAR DATA
// =========================================================

function formatarData(data){

  if(!data) return "-";

  const p = data.split("-");

  return p.length === 3
    ? `${p[2]}/${p[1]}/${p[0]}`
    : data;

}

// =========================================================
// MATERIAL EXIBIÇÃO
// =========================================================

function getMaterial(os){

  if(os.material === "outros") return os.outroMaterial || "Outros";
  return os.material || "-";

}

// =========================================================
// CARREGAR OS
// =========================================================

async function carregarOS(){

  loadingOverlay.classList.add("show");
  loadingGif.src        = "img/atualizando.gif";
  loadingText.innerText = "Carregando ordens de serviço...";

  try {

    const q =
      query(
        collection(db, "os"),
        orderBy("createdAt", "desc")
      );

    const snap = await getDocs(q);

    allOS = [];

    snap.forEach((d) => {
      allOS.push({ id: d.id, ...d.data() });
    });

    loadingOverlay.classList.remove("show");

    aplicarFiltros();

  } catch(err){

    console.error(err);

    loadingGif.src        = "img/erro.gif";
    loadingText.innerText = "Erro ao carregar ordens.";

    setTimeout(() => loadingOverlay.classList.remove("show"), 3000);

  }

}

// =========================================================
// RENDERIZAR TABELA
// =========================================================

function renderizar(lista){

  tableBody.innerHTML = "";

  totalOS.innerText = `${lista.length} ordens carregadas`;

  if(lista.length === 0){

    tableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:40px;color:#64748b;font-size:14px;">
          Nenhuma O.S encontrada.
        </td>
      </tr>
    `;

    return;

  }

  lista.forEach((os, idx) => {

    const statusClass =
      (os.status === "concluida") ? "concluida" : "aberta";

    const statusLabel =
      (os.status === "concluida") ? "Concluída" : "Aberta";

    const tr = document.createElement("tr");

    tr.style.opacity   = "0";
    tr.style.transform = "translateY(6px)";
    tr.style.transition = "0.2s ease";

    tr.innerHTML = `
      <td><strong>${os.numeroOS || "-"}</strong></td>
      <td>${formatarData(os.data)}</td>
      <td>${os.nome || "-"}</td>
      <td>${os.endereco || "-"}</td>
      <td>${os.bairro || "-"}</td>
      <td>${getMaterial(os)}</td>
      <td><span class="status ${statusClass}">${statusLabel}</span></td>
      <td>
        <button
          class="del-btn"
          data-id="${os.id}"
        >
          🗑️ Excluir
        </button>
      </td>
    `;

    tableBody.appendChild(tr);

    setTimeout(() => {
      tr.style.opacity   = "1";
      tr.style.transform = "translateY(0)";
    }, idx * 30);

  });

  // =====================================================
  // BIND BOTÕES EXCLUIR
  // =====================================================

  tableBody.querySelectorAll(".del-btn").forEach((btn) => {

    btn.addEventListener("click", () => {

      const id = btn.dataset.id;
      const os = allOS.find(o => o.id === id);

      if(!os) return;

      abrirModal(os);

    });

  });

}

// =========================================================
// APLICAR FILTROS
// =========================================================

function aplicarFiltros(){

  const busca    = searchInput.value.toLowerCase().trim();
  const status   = statusFilter.value;
  const material = materialFilter.value;

  const filtradas = allOS.filter((os) => {

    const matchBusca =
      !busca ||
      String(os.numeroOS || "").toLowerCase().includes(busca) ||
      String(os.nome     || "").toLowerCase().includes(busca) ||
      String(os.endereco || "").toLowerCase().includes(busca) ||
      String(os.bairro   || "").toLowerCase().includes(busca);

    const matchStatus =
      !status ||
      (os.status || "aberta") === status ||
      (status === "aberta" && os.status === "execucao");

    const matchMaterial =
      !material ||
      (os.material || "") === material;

    return matchBusca && matchStatus && matchMaterial;

  });

  renderizar(filtradas);

}

// =========================================================
// ABRIR MODAL
// =========================================================

function abrirModal(os){

  osSelecionada = os;

  modalOsNum.innerText =
    `O.S #${os.numeroOS || "-"}`;

  modalOsDetalhe.innerText =
    `${os.nome || "-"} · ${os.bairro || "-"} · ${getMaterial(os)}`;

  inputConfirm.value    = "";
  btnConfirmar.disabled = true;

  modalOverlay.classList.add("show");

  setTimeout(() => inputConfirm.focus(), 200);

}

// =========================================================
// VALIDAR INPUT — habilita botão só se número correto
// =========================================================

inputConfirm.addEventListener("input", () => {

  const digitado  = inputConfirm.value.trim();
  const esperado  = String(osSelecionada?.numeroOS || "");

  btnConfirmar.disabled = digitado !== esperado;

});

// =========================================================
// FECHAR MODAL
// =========================================================

btnCancelar.addEventListener("click", () => {
  modalOverlay.classList.remove("show");
  osSelecionada = null;
});

modalOverlay.addEventListener("click", (e) => {
  if(e.target === modalOverlay){
    modalOverlay.classList.remove("show");
    osSelecionada = null;
  }
});

// =========================================================
// CONFIRMAR EXCLUSÃO
// =========================================================

btnConfirmar.addEventListener("click", async () => {

  if(!osSelecionada) return;

  const { id, numeroOS } = osSelecionada;

  modalOverlay.classList.remove("show");

  loadingOverlay.classList.add("show");
  loadingGif.src        = "img/atualizando.gif";
  loadingText.innerText = `Excluindo O.S #${numeroOS}...`;

  try {

    // =====================================================
    // DELETA SUBCOLEÇÃO HISTÓRICO
    // =====================================================

    const historicoSnap =
      await getDocs(
        collection(db, "os", id, "historico")
      );

    for(const h of historicoSnap.docs){
      await deleteDoc(h.ref);
    }

    // =====================================================
    // DELETA DOCUMENTO PRINCIPAL
    // =====================================================

    await deleteDoc(doc(db, "os", id));

    // =====================================================
    // REMOVE DA LISTA LOCAL
    // =====================================================

    allOS = allOS.filter(o => o.id !== id);

    loadingGif.src        = "img/ok.gif";
    loadingText.innerText = `O.S #${numeroOS} excluída com sucesso!`;

    await new Promise(r => setTimeout(r, 2500));

    loadingOverlay.classList.remove("show");

    osSelecionada = null;

    aplicarFiltros();

  } catch(err){

    console.error("Erro ao excluir:", err);

    loadingGif.src        = "img/erro.gif";
    loadingText.innerText = "Erro ao excluir. Tente novamente.";

    setTimeout(() => loadingOverlay.classList.remove("show"), 3000);

  }

});

// =========================================================
// EVENTOS DE FILTRO
// =========================================================

searchInput.addEventListener("input", aplicarFiltros);
statusFilter.addEventListener("change", aplicarFiltros);
materialFilter.addEventListener("change", aplicarFiltros);

// =========================================================
// INIT — somente admin
// =========================================================

const usuario = await esperarUsuario();

if(usuario.role !== "admin"){

  window.location.href = "acesso-negado.html";

} else {

  await carregarOS();

}

console.log("Deletar OS carregado.");
