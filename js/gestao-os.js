// =========================================================
// GESTÃO OS
// PAVI OS
// =========================================================

// FIREBASE
import { db }
from "./firebase-config.js";

// FIRESTORE
import {
  collection,
  onSnapshot,
  query,
  orderBy
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const tableBody =
  document.getElementById("osTableBody");

const totalOS =
  document.getElementById("totalOS");

const searchInput =
  document.getElementById("searchInput");

const statusFilter =
  document.getElementById("statusFilter");

const materialFilter =
  document.getElementById("materialFilter");

// =========================================================
// LOADING
// =========================================================

const loadingOverlay =
  document.getElementById("loadingOverlay");

const loadingGif =
  document.getElementById("loadingGif");

const loadingText =
  document.getElementById("loadingText");

// =========================================================
// COLLECTION
// =========================================================

const osRef =
  collection(db, "os");

// =========================================================
// DADOS
// =========================================================

let allOS = [];

// =========================================================
// PAGINAÇÃO
// =========================================================

const PAGE_SIZE = 10;

let currentPage = 1;

let currentFiltered = [];

const paginationContainer =
  document.getElementById("paginationContainer");

// =========================================================
// LOADING INICIAL
// =========================================================

loadingOverlay.classList.add("show");

loadingGif.src =
  "img/atualizando.gif";

loadingText.innerText =
  "Carregando ordens de serviço...";

// =========================================================
// FORMATA DATA
// =========================================================

function formatarData(dataISO){

  if(!dataISO) return "-";

  // Evita problema de fuso horário (UTC-3 voltava 1 dia)
  const partes = dataISO.split("-");

  if(partes.length === 3){
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  return dataISO;

}

// =========================================================
// MATERIAL EXIBIÇÃO
// =========================================================

function getMaterialExibicao(osItem){

  // =======================================================
  // OUTROS
  // =======================================================

  if(osItem.material === "outros"){

    return (
      osItem.outroMaterial ||
      "Outros"
    );

  }

  // =======================================================
  // PADRÃO
  // =======================================================

  return osItem.material || "-";

}

// =========================================================
// STATUS CLASS
// =========================================================

function getStatusClass(status){

  switch(status){

    case "aberta":
      return "aberta";

    case "execucao":
      return "aberta";

    case "concluida":
      return "concluida";

    case "cancelada":
      return "cancelada";

    default:
      return "aberta";

  }

}

// =========================================================
// STATUS LABEL
// =========================================================

function getStatusLabel(status){

  switch(status){

    case "aberta":
      return "Aberta";

    case "execucao":
      return "Aberta";

    case "concluida":
      return "Concluída";

    case "cancelada":
      return "Cancelada";

    default:
      return "Aberta";

  }

}

// =========================================================
// RENDER
// =========================================================

function renderTable(data){

  // =======================================================
  // LIMPA
  // =======================================================

  tableBody.innerHTML = "";

  // =======================================================
  // TOTAL
  // =======================================================

  totalOS.innerText =
    `${data.length} ordens cadastradas`;

  // =======================================================
  // SEM RESULTADOS
  // =======================================================

  if(data.length === 0){

    tableBody.innerHTML = `

      <tr>

        <td
          colspan="9"
          style="
            text-align:center;
            padding:40px;
            color:#64748b;
            font-size:14px;
          "
        >

          Nenhuma O.S encontrada.

        </td>

      </tr>

    `;

    renderPagination(0, 1);

    return;

  }

  // =======================================================
  // RECORTE DA PÁGINA ATUAL
  // =======================================================

  const totalPages =
    Math.max(1, Math.ceil(data.length / PAGE_SIZE));

  if(currentPage > totalPages){
    currentPage = totalPages;
  }

  const startIndex =
    (currentPage - 1) * PAGE_SIZE;

  const pageData =
    data.slice(startIndex, startIndex + PAGE_SIZE);

  // =======================================================
  // LOOP
  // =======================================================

  pageData.forEach((osItem, index) => {

    const tr =
      document.createElement("tr");

    // =====================================================
    // ANIMAÇÃO
    // =====================================================

    tr.style.opacity = "0";

    tr.style.transform =
      "translateY(8px)";

    tr.style.transition =
      "0.25s ease";

    tr.innerHTML = `

      <td>
        ${osItem.numeroOS || "-"}
      </td>

      <td>
        ${formatarData(osItem.data)}
      </td>

      <td>
        ${osItem.nome || "-"}
      </td>

      <td>
        ${osItem.endereco || "-"}
      </td>

      <td>
        ${osItem.bairro || "-"}
      </td>

      <td>
        ${osItem.telefone || "-"}
      </td>

      <td>
        ${getMaterialExibicao(osItem)}
      </td>

      <td>

        <span class="status ${getStatusClass(osItem.status)}">

          ${getStatusLabel(osItem.status)}

        </span>

      </td>

      <td>

        <a href="detalhes.html?id=${osItem.id}">

          <button class="view-btn">
            Visualizar
          </button>

        </a>

      </td>

    `;

    tableBody.appendChild(tr);

    // =====================================================
    // ENTRADA SUAVE
    // =====================================================

    setTimeout(() => {

      tr.style.opacity = "1";

      tr.style.transform =
        "translateY(0)";

    }, index * 35);

  });

  renderPagination(data.length, totalPages);

}

// =========================================================
// RENDER PAGINAÇÃO
// =========================================================

function renderPagination(totalItems, totalPages){

  if(!paginationContainer) return;

  if(totalItems === 0){

    paginationContainer.innerHTML = "";

    return;

  }

  paginationContainer.innerHTML = `

    <button
      id="prevPageBtn"
      class="page-btn"
      ${currentPage === 1 ? "disabled" : ""}
    >
      ‹ Anterior
    </button>

    <span class="page-info">
      Página ${currentPage} de ${totalPages}
    </span>

    <button
      id="nextPageBtn"
      class="page-btn"
      ${currentPage === totalPages ? "disabled" : ""}
    >
      Próxima ›
    </button>

  `;

  document
    .getElementById("prevPageBtn")
    .addEventListener("click", () => {

      if(currentPage > 1){

        currentPage--;

        renderTable(currentFiltered);

      }

    });

  document
    .getElementById("nextPageBtn")
    .addEventListener("click", () => {

      if(currentPage < totalPages){

        currentPage++;

        renderTable(currentFiltered);

      }

    });

}

// =========================================================
// FILTROS
// =========================================================

function applyFilters(){

  const search =
    searchInput.value.toLowerCase();

  const status =
    statusFilter.value.toLowerCase();

  const material =
    materialFilter.value.toLowerCase();

  const filtered =
    allOS.filter((osItem) => {

      // ===================================================
      // MATERIAL EXIBIÇÃO
      // ===================================================

      const materialExibicao =
        getMaterialExibicao(osItem)
        .toLowerCase();

      // ===================================================
      // BUSCA
      // ===================================================

      const matchesSearch =

        (osItem.numeroOS || "")
        .toLowerCase()
        .includes(search)

        ||

        (osItem.nome || "")
        .toLowerCase()
        .includes(search)

        ||

        (osItem.endereco || "")
        .toLowerCase()
        .includes(search)

        ||

        (osItem.bairro || "")
        .toLowerCase()
        .includes(search)

        ||

        materialExibicao.includes(search);

      // ===================================================
      // STATUS
      // ===================================================

      const matchesStatus =

        !status ||

        (osItem.status || "")
        .toLowerCase()
        ===
        status;

      // ===================================================
      // MATERIAL
      // ===================================================

      const matchesMaterial =

        !material ||

        (osItem.material || "")
        .toLowerCase()
        ===
        material;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMaterial
      );

    });

  currentFiltered = filtered;

  currentPage = 1;

  renderTable(currentFiltered);

}

// =========================================================
// QUERY
// =========================================================

const q =
  query(
    osRef,
    orderBy("createdAt", "desc")
  );

// =========================================================
// REALTIME
// =========================================================

onSnapshot(q, async (snapshot) => {

  try {

    allOS = [];

    snapshot.forEach((docItem) => {

      allOS.push({

        id: docItem.id,

        ...docItem.data()

      });

    });

    // =====================================================
    // GIF OK
    // =====================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Ordens carregadas com sucesso!";

    await new Promise(resolve =>
      setTimeout(resolve, 1800)
    );

    // =====================================================
    // FECHA MODAL
    // =====================================================

    loadingOverlay.classList.remove("show");

    // =====================================================
    // RENDER
    // =====================================================

    applyFilters();

  } catch (error) {

    console.error(error);

    // =====================================================
    // ERRO
    // =====================================================

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao carregar ordens.";

    setTimeout(() => {

      loadingOverlay.classList.remove("show");

    }, 3000);

  }

});

// =========================================================
// EVENTOS
// =========================================================

searchInput.addEventListener(
  "input",
  applyFilters
);

statusFilter.addEventListener(
  "change",
  applyFilters
);

materialFilter.addEventListener(
  "change",
  applyFilters
);