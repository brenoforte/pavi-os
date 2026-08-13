// =========================================================
// CADASTRADOS — Floresta em Movimento
// Lista os registros enviados pelo formulário público
// PAVI OS
// =========================================================

import { db } from "../firebase-config.js";

import {
  collection,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLLECTION_NAME = "floresta_em_movimento";

const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const emptyState = document.getElementById("emptyState");
const dataTable = document.getElementById("dataTable");
const tableBody = document.getElementById("tableBody");
const totalCount = document.getElementById("totalCount");
const searchInput = document.getElementById("searchInput");

let registros = [];

function formatarData(timestamp) {
  if (!timestamp || !timestamp.toDate) return "—";
  const data = timestamp.toDate();
  return data.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function formatarEndereco(endereco) {
  if (!endereco) return { texto: "—", badge: null };
  if (endereco.deAraucaria) {
    return {
      texto: `${endereco.rua || "—"}, ${endereco.numero || "—"}`,
      badge: `<span class="badge">Araucária/PR</span>`
    };
  }
  return {
    texto: endereco.cidade || "—",
    badge: `<span class="badge outra">Outra cidade</span>`
  };
}

function formatarLocalizacao(loc) {
  if (!loc || loc.lat == null || loc.lng == null) return "—";
  const url = `https://www.google.com/maps?q=${loc.lat},${loc.lng}`;
  return `<a class="map-link" href="${url}" target="_blank" rel="noopener">Ver no mapa ↗</a>`;
}

function renderRows(lista) {
  if (lista.length === 0) {
    dataTable.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  dataTable.style.display = "table";

  tableBody.innerHTML = lista.map((item) => {
    const endereco = formatarEndereco(item.endereco);
    return `
      <tr>
        <td class="cell-nome">${item.nome || "—"}</td>
        <td>${item.telefone || "—"}</td>
        <td class="cell-muted">${item.email || "—"}</td>
        <td>${endereco.texto}${endereco.badge ? "<br>" + endereco.badge : ""}</td>
        <td>${formatarLocalizacao(item.localizacao)}</td>
        <td class="cell-muted">${formatarData(item.criadoEm)}</td>
      </tr>
    `;
  }).join("");
}

function aplicarBusca() {
  const termo = searchInput.value.trim().toLowerCase();
  if (!termo) {
    renderRows(registros);
    return;
  }
  const filtrados = registros.filter((item) => {
    const nome = (item.nome || "").toLowerCase();
    const telefone = (item.telefone || "").toLowerCase();
    return nome.includes(termo) || telefone.includes(termo);
  });
  renderRows(filtrados);
}

searchInput.addEventListener("input", aplicarBusca);

async function carregarCadastros() {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy("criadoEm", "desc"));
    const snapshot = await getDocs(q);

    registros = snapshot.docs.map((doc) => doc.data());

    totalCount.textContent = registros.length;
    loadingState.style.display = "none";
    renderRows(registros);
  } catch (err) {
    console.error("Erro ao carregar cadastros:", err);
    loadingState.style.display = "none";
    errorState.style.display = "block";
  }
}

carregarCadastros();
