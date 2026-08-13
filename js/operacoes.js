// =========================================================
// OPERAÇÕES
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import { db }
from "./firebase-config.js";

// =========================================================
// BAIRROS
// =========================================================

import {
  encontrarBairroSimilar,
  BAIRROS_CONHECIDOS
}
from "./bairros.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  collection,
  getDocs,
  doc,
  setDoc,
  getDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// SETORES FIXOS
// =========================================================

const SETORES_FIXOS = {

  10: ["Chapada", "Capela Velha", "Thomaz Coelho"],

  11: ["Centro", "Iguaçu", "Campina da Barra"],

  12: ["Costeira", "Cachoeira", "Tindiquera"]

};

// =========================================================
// ESTADO
// =========================================================

let todasOS = [];

let mapaSetores = {};

let bairroParaReferenciar = null;

// =========================================================
// ESTADO DOS FILTROS
// =========================================================

const filtros = {

  setores:        new Set(),   // números de setor selecionados
  materiais:      new Set(),   // materiais selecionados
  naoRef:         false,       // mostrar só não referenciadas
  status:         "",          // "" = todos
  bairro:         "",          // texto livre
  dataDe:         "",          // YYYY-MM-DD
  dataAte:        "",          // YYYY-MM-DD
  usuario:        ""           // nome do criador

};

// =========================================================
// ELEMENTOS
// =========================================================

const setoresContainer =
  document.getElementById("setoresContainer");

const btnExcel =
  document.getElementById("btnExcel");

const modalOverlay =
  document.getElementById("modalOverlay");

const modalBairroNome =
  document.getElementById("modalBairroNome");

const modalSetorInput =
  document.getElementById("modalSetorInput");

const modalCancelar =
  document.getElementById("modalCancelar");

const modalSalvar =
  document.getElementById("modalSalvar");

const loadingOverlay =
  document.getElementById("loadingOverlay");

const loadingGif =
  document.getElementById("loadingGif");

const loadingText =
  document.getElementById("loadingText");

// =========================================================
// ELEMENTOS DE FILTRO
// =========================================================

const setorPills =
  document.getElementById("setorPills");

const filtroStatus =
  document.getElementById("filtroStatus");

const filtroBairro =
  document.getElementById("filtroBairro");

const filtroDataDe =
  document.getElementById("filtroDataDe");

const filtroDataAte =
  document.getElementById("filtroDataAte");

const filtrosResumo =
  document.getElementById("filtrosResumo");

const filtroUsuario =
  document.getElementById("filtroUsuario");

const btnLimparFiltros =
  document.getElementById("btnLimparFiltros");

// =========================================================
// CARREGAR MAPA DE SETORES DO FIRESTORE
// =========================================================

async function carregarMapaSetores(){

  try {

    mapaSetores = {};

    Object.entries(SETORES_FIXOS).forEach(([setor, bairros]) => {

      bairros.forEach((bairro) => {

        mapaSetores[
          bairro.toLowerCase().trim()
        ] = Number(setor);

      });

    });

    const snap =
      await getDocs(collection(db, "setores"));

    snap.forEach((docItem) => {

      const data = docItem.data();

      if(data.bairro && data.setor){

        mapaSetores[
          data.bairro.toLowerCase().trim()
        ] = Number(data.setor);

      }

    });

  } catch (error) {

    console.error("Erro ao carregar setores:", error);

  }

}

// =========================================================
// RESOLVER SETOR DE UM BAIRRO
// =========================================================

function resolverSetor(os){

  // Prioridade: campo setor direto > mapa por bairro
  if(os.setor) return Number(os.setor);

  if(!os.bairro) return null;

  return mapaSetores[
    os.bairro.toLowerCase().trim()
  ] || null;

}

// =========================================================
// CARREGAR TODAS AS OS (SEM FILTRO DE STATUS)
// =========================================================

async function carregarOS(){

  try {

    const snap =
      await getDocs(collection(db, "os"));

    todasOS = [];

    snap.forEach((docItem) => {

      todasOS.push({
        id: docItem.id,
        ...docItem.data()
      });

    });

    todasOS.sort((a, b) =>
      parseInt(a.numeroOS || 0) -
      parseInt(b.numeroOS || 0)
    );

  } catch (error) {

    console.error("Erro ao carregar OS:", error);

  }

}

// =========================================================
// FORMATAR DATA
// =========================================================

function formatarData(data){

  if(!data) return "-";

  const partes = data.split("-");

  if(partes.length === 3){
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  return data;

}

// =========================================================
// APLICAR FILTROS
// =========================================================

function aplicarFiltros(){

  return todasOS.filter((os) => {

    const setor = resolverSetor(os);

    // =====================================================
    // FILTRO SETOR / NÃO-REF
    // =====================================================

    const temSetorSelecionado =
      filtros.setores.size > 0;

    if(filtros.naoRef){

      // Só não referenciadas
      if(setor !== null) return false;

    } else if(temSetorSelecionado){

      // Pelo menos um setor selecionado
      if(!filtros.setores.has(setor)) return false;

    }

    // =====================================================
    // FILTRO MATERIAL
    // =====================================================

    if(filtros.materiais.size > 0){

      const mat = os.material || "outros";

      if(!filtros.materiais.has(mat)) return false;

    }

    // =====================================================
    // FILTRO STATUS
    // =====================================================

    if(filtros.status){

      const statusReal =
        (os.status === "execucao")
          ? "aberta"
          : (os.status || "aberta");

      if(statusReal !== filtros.status) return false;

    }

    // =====================================================
    // FILTRO BAIRRO
    // =====================================================

    if(filtros.bairro){

      const termo = filtros.bairro.toLowerCase();

      const bairroOS = (os.bairro || "").toLowerCase();

      if(!bairroOS.includes(termo)) return false;

    }

    // =====================================================
    // FILTRO DATA DE
    // =====================================================

    if(filtros.dataDe && os.data){

      if(os.data < filtros.dataDe) return false;

    }

    // =====================================================
    // FILTRO DATA ATÉ
    // =====================================================

    if(filtros.dataAte && os.data){

      if(os.data > filtros.dataAte) return false;

    }

    return true;

  });

}

// =========================================================
// ATUALIZAR RESUMO DOS FILTROS
// =========================================================

function atualizarResumo(osFiltradas){

  const total = todasOS.length;
  const visiveis = osFiltradas.length;

  const partes = [];

  if(filtros.setores.size > 0){

    const nums = [...filtros.setores].sort((a,b)=>a-b);
    partes.push(`Setor ${nums.join(", ")}`);

  }

  if(filtros.naoRef){
    partes.push("Não referenciadas");
  }

  if(filtros.status){

    const labels = {
      aberta: "Abertas",
      execucao: "Em execução",
      concluida: "Concluídas"
    };

    partes.push(labels[filtros.status] || filtros.status);

  }

  if(filtros.bairro){
    partes.push(`Bairro: "${filtros.bairro}"`);
  }

  if(filtros.usuario){
    partes.push(`Usuário: "${filtros.usuario}"`);
  }

  if(filtros.materiais.size > 0){

    const LABELS = {
      entulho:   "Entulho",
      madeira:   "Madeira",
      galhos:    "Galhos",
      reciclavel:"Reciclável",
      moveis:    "Móveis",
      outros:    "Outros"
    };

    const nomes = [...filtros.materiais]
      .map(m => LABELS[m] || m)
      .join(", ");

    partes.push(`Material: ${nomes}`);

  }

  if(filtros.dataDe || filtros.dataAte){

    const de = filtros.dataDe
      ? formatarData(filtros.dataDe)
      : "início";

    const ate = filtros.dataAte
      ? formatarData(filtros.dataAte)
      : "hoje";

    partes.push(`${de} → ${ate}`);

  }

  const filtroAtivo = partes.length > 0;

  if(filtroAtivo){

    filtrosResumo.innerHTML =
      `Exibindo <strong>${visiveis}</strong> de ${total} O.S` +
      ` &nbsp;·&nbsp; ` +
      partes.join(" &nbsp;·&nbsp; ");

  } else {

    filtrosResumo.innerHTML =
      `<strong>${total}</strong> O.S no total — sem filtros ativos`;

  }

}

// =========================================================
// CONSTRUIR PILLS DE SETOR
// =========================================================

function construirPills(){

  // =====================================================
  // COLETA TODOS OS SETORES EXISTENTES NAS OS
  // =====================================================

  const setoresExistentes = new Set();

  todasOS.forEach((os) => {

    const s = resolverSetor(os);

    if(s) setoresExistentes.add(s);

  });

  const setoresOrdenados =
    [...setoresExistentes].sort((a,b) => a - b);

  setorPills.innerHTML = "";

  // =====================================================
  // POPULA SELECT DE USUÁRIOS
  // =====================================================

  if(filtroUsuario){

    const usuarios =
      [...new Set(
        todasOS
          .map(os => (os.createdBy || "").trim())
          .filter(Boolean)
      )].sort();

    filtroUsuario.innerHTML =
      '<option value="">Todos os usuários</option>';

    usuarios.forEach(u => {

      const opt =
        document.createElement("option");

      opt.value   = u;
      opt.innerText = u;

      filtroUsuario.appendChild(opt);

    });

  }

  // =====================================================
  // PILL DE CADA SETOR
  // =====================================================

  setoresOrdenados.forEach((num) => {

    const pill =
      document.createElement("button");

    pill.type = "button";
    pill.className = "pill-setor";
    pill.dataset.setor = num;
    pill.innerText = `Setor ${num}`;

    pill.addEventListener("click", () => {

      // Desativa não-ref ao selecionar setor
      filtros.naoRef = false;
      atualizarPillNaoRef();

      if(filtros.setores.has(num)){

        filtros.setores.delete(num);
        pill.classList.remove("ativo");

      } else {

        filtros.setores.add(num);
        pill.classList.add("ativo");

      }

      aplicarEAtualizar();

    });

    setorPills.appendChild(pill);

  });

  // =====================================================
  // PILL NÃO REFERENCIADAS
  // =====================================================

  const pillNaoRef =
    document.createElement("button");

  pillNaoRef.type = "button";
  pillNaoRef.className = "pill-setor pill-nao-ref";
  pillNaoRef.id = "pillNaoRef";
  pillNaoRef.innerText = "Não referenciadas";

  pillNaoRef.addEventListener("click", () => {

    filtros.naoRef = !filtros.naoRef;

    if(filtros.naoRef){

      // Limpa setores ao selecionar não-ref
      filtros.setores.clear();
      setorPills
        .querySelectorAll(".pill-setor:not(.pill-nao-ref)")
        .forEach(p => p.classList.remove("ativo"));

    }

    atualizarPillNaoRef();
    aplicarEAtualizar();

  });

  setorPills.appendChild(pillNaoRef);

}

// =========================================================
// CONSTRUIR PILLS DE MATERIAL
// =========================================================

function construirPillsMaterial(){

  const MATERIAIS_ORDEM = [
    "entulho",
    "madeira",
    "galhos",
    "reciclavel",
    "moveis",
    "outros"
  ];

  const MATERIAIS_LABELS = {
    entulho:   "Entulho",
    madeira:   "Madeira",
    galhos:    "Galhos",
    reciclavel:"Reciclável",
    moveis:    "Móveis",
    outros:    "Outros"
  };

  // =====================================================
  // COLETA MATERIAIS QUE EXISTEM NAS OS
  // =====================================================

  const materiaisExistentes = new Set();

  todasOS.forEach((os) => {
    materiaisExistentes.add(os.material || "outros");
  });

  const materialPills =
    document.getElementById("materialPills");

  if(!materialPills) return;

  materialPills.innerHTML = "";

  MATERIAIS_ORDEM
    .filter(m => materiaisExistentes.has(m))
    .forEach((mat) => {

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "pill-setor";
      pill.dataset.material = mat;
      pill.innerText = MATERIAIS_LABELS[mat] || mat;

      pill.addEventListener("click", () => {

        if(filtros.materiais.has(mat)){
          filtros.materiais.delete(mat);
          pill.classList.remove("ativo");
        } else {
          filtros.materiais.add(mat);
          pill.classList.add("ativo");
        }

        aplicarEAtualizar();

      });

      materialPills.appendChild(pill);

    });

}

function atualizarPillNaoRef(){

  const pill = document.getElementById("pillNaoRef");

  if(!pill) return;

  if(filtros.naoRef){
    pill.classList.add("ativo");
  } else {
    pill.classList.remove("ativo");
  }

}

// =========================================================
// APLICAR E ATUALIZAR TUDO
// =========================================================

function aplicarEAtualizar(){

  const osFiltradas = aplicarFiltros();

  atualizarResumo(osFiltradas);

  renderizar(osFiltradas);

}

// =========================================================
// RENDERIZAR TABELAS
// =========================================================

function renderizar(lista){

  setoresContainer.innerHTML = "";

  // =======================================================
  // AGRUPA POR SETOR
  // =======================================================

  const grupos = {};
  const naoReferenciadas = [];

  lista.forEach((os) => {

    const setor = resolverSetor(os);

    if(setor){

      if(!grupos[setor]) grupos[setor] = [];
      grupos[setor].push(os);

    } else {

      naoReferenciadas.push(os);

    }

  });

  const setoresOrdenados =
    Object.keys(grupos)
      .map(Number)
      .sort((a, b) => a - b);

  // =======================================================
  // RENDERIZA SETORES
  // =======================================================

  setoresOrdenados.forEach((numSetor) => {

    const listaSetor = grupos[numSetor];

    const bairrosDoSetor =
      Object.entries(mapaSetores)
        .filter(([, s]) => s === numSetor)
        .map(([b]) => b.charAt(0).toUpperCase() + b.slice(1))
        .join(" / ");

    const bloco = document.createElement("div");
    bloco.className = "setor-block";

    bloco.innerHTML = `
      <div class="setor-header">
        <span class="setor-badge">Setor ${numSetor}</span>
        <span class="setor-bairros">${bairrosDoSetor}</span>
        <span class="setor-count">${listaSetor.length} O.S</span>
      </div>
      <div class="table-card">
        <div class="table-wrapper">
          ${buildTabela(listaSetor, false)}
        </div>
      </div>
    `;

    setoresContainer.appendChild(bloco);

  });

  // =======================================================
  // RENDERIZA NÃO REFERENCIADAS
  // =======================================================

  if(naoReferenciadas.length > 0){

    const bloco = document.createElement("div");
    bloco.className = "setor-block";

    bloco.innerHTML = `
      <div class="setor-header">
        <span class="setor-badge setor-badge--nao-ref">Não referenciadas</span>
        <span class="setor-count">${naoReferenciadas.length} O.S</span>
      </div>
      <div class="table-card">
        <div class="table-wrapper">
          ${buildTabela(naoReferenciadas, true)}
        </div>
      </div>
    `;

    setoresContainer.appendChild(bloco);

    bloco
      .querySelectorAll(".btn-ref")
      .forEach((btn) => {

        btn.addEventListener("click", () => {
          abrirModalReferenciar(btn.dataset.bairro);
        });

      });

  }

  // =======================================================
  // VAZIO
  // =======================================================

  if(
    setoresOrdenados.length === 0 &&
    naoReferenciadas.length === 0
  ){

    setoresContainer.innerHTML = `
      <div style="
        text-align:center;
        padding:60px;
        color:#94a3b8;
        font-size:14px;
      ">
        Nenhuma O.S encontrada para os filtros selecionados.
      </div>
    `;

  }

}

// =========================================================
// BUILD TABELA HTML
// =========================================================

function buildTabela(lista, comBotaoRef){

  if(lista.length === 0){
    return `<div class="table-empty">Nenhuma O.S neste setor.</div>`;
  }

  const statusLabel = {
    aberta:   '<span style="color:#1e40af;font-weight:700;">Aberta</span>',
    execucao: '<span style="color:#1e40af;font-weight:700;">Aberta</span>',
    concluida:'<span style="color:#166534;font-weight:700;">Concluída</span>',
    cancelada:'<span style="color:#dc2626;font-weight:700;">Cancelada</span>'
  };

  const linhas = lista.map((os) => {

    const material =
      os.material === "outros"
        ? (os.outroMaterial || "Outros")
        : (os.material || "-");

    const status =
      statusLabel[os.status || "aberta"] ||
      statusLabel.aberta;

    const botaoRef =
      comBotaoRef
        ? `<td>
             <button class="btn-ref" data-bairro="${os.bairro || ""}">
               Referenciar
             </button>
           </td>`
        : "";

    return `
      <tr>
        <td><span class="os-num">${os.numeroOS || "-"}</span></td>
        <td>${formatarData(os.data)}</td>
        <td>${os.nome || "-"}</td>
        <td>${os.endereco || "-"}</td>
        <td>${os.bairro || "-"}</td>
        <td>${os.telefone || '<span class="td-muted">-</span>'}</td>
        <td>${material}</td>
        <td>${status}</td>
        <td>${os.observacao || '<span class="td-muted">-</span>'}</td>
        ${botaoRef}
      </tr>
    `;

  }).join("");

  const thRef = comBotaoRef ? `<th>Setor</th>` : "";

  return `
    <table>
      <thead>
        <tr>
          <th>O.S</th>
          <th>Data</th>
          <th>Nome</th>
          <th>Endereço</th>
          <th>Bairro</th>
          <th>Telefone</th>
          <th>Material</th>
          <th>Status</th>
          <th>Observação</th>
          ${thRef}
        </tr>
      </thead>
      <tbody>${linhas}</tbody>
    </table>
  `;

}

// =========================================================
// MODAL REFERENCIAR BAIRRO
// =========================================================

function abrirModalReferenciar(bairro){

  bairroParaReferenciar = bairro;

  modalBairroNome.innerText =
    bairro || "não identificado";

  const modalBairroInput =
    document.getElementById("modalBairroInput");

  if(modalBairroInput){
    modalBairroInput.value = bairro || "";
  }

  modalSetorInput.value = "";

  const modalSugestao =
    document.getElementById("modalSugestao");

  const modalSugestaoTexto =
    document.getElementById("modalSugestaoTexto");

  const modalAceitarSugestao =
    document.getElementById("modalAceitarSugestao");

  if(modalSugestao && modalSugestaoTexto){

    const resultado = encontrarBairroSimilar(bairro);

    if(resultado && !resultado.exato && resultado.distancia > 0){

      modalSugestaoTexto.innerText = resultado.bairro;
      modalSugestao.style.display = "block";

      if(modalAceitarSugestao){

        modalAceitarSugestao.onclick = () => {

          if(modalBairroInput){
            modalBairroInput.value = resultado.bairro;
          }

          modalSugestao.style.display = "none";

        };

      }

    } else {

      modalSugestao.style.display = "none";

    }

  }

  modalOverlay.classList.add("show");

  setTimeout(() => { modalSetorInput.focus(); }, 200);

}

function fecharModal(){

  modalOverlay.classList.remove("show");
  bairroParaReferenciar = null;

}

// =========================================================
// SALVAR REFERÊNCIA DE SETOR
// =========================================================

async function salvarReferencia(){

  const setor = modalSetorInput.value.trim();

  if(!setor){
    modalSetorInput.focus();
    return;
  }

  if(!bairroParaReferenciar) return;

  const modalBairroInput =
    document.getElementById("modalBairroInput");

  const bairro =
    modalBairroInput?.value.trim() ||
    bairroParaReferenciar;

  fecharModal();

  loadingOverlay.classList.add("show");
  loadingGif.src = "img/atualizando.gif";
  loadingText.innerText = "Salvando referência de setor...";

  try {

    const id =
      bairro.toLowerCase().trim().replace(/\s+/g, "-");

    await setDoc(
      doc(db, "setores", id),
      {
        bairro: bairro,
        setor: Number(setor),
        criadoEm: new Date().toISOString(),
        criadoPor: window.usuarioLogado?.nome || "Sistema"
      }
    );

    loadingGif.src = "img/ok.gif";
    loadingText.innerText = `Bairro "${bairro}" vinculado ao Setor ${setor}!`;

    await new Promise(resolve => setTimeout(resolve, 2500));

    loadingOverlay.classList.remove("show");

    await init();

  } catch (error) {

    console.error("Erro ao salvar setor:", error);

    loadingGif.src = "img/erro.gif";
    loadingText.innerText = "Erro ao salvar. Tente novamente.";

    setTimeout(() => {
      loadingOverlay.classList.remove("show");
    }, 3000);

  }

}

// =========================================================
// EXPORTAR EXCEL — USA OS FILTRADAS
// =========================================================

function exportarExcel(){

  const osFiltradas = aplicarFiltros();

  if(osFiltradas.length === 0){

    alert("Nenhuma O.S para exportar com os filtros atuais.");
    return;

  }

  // =======================================================
  // MONTA LINHAS
  // =======================================================

  const linhas = [];

  linhas.push([
    "O.S",
    "Data",
    "Nome",
    "Endereço",
    "Bairro",
    "Setor",
    "Telefone",
    "Material",
    "Status",
    "Cadastrado por",
    "Observação"
  ]);

  const statusTexto = {
    aberta:   "Aberta",
    execucao: "Aberta",
    concluida:"Concluída",
    cancelada:"Cancelada"
  };

  // Ordena por setor depois por número
  const ordenadas = [...osFiltradas].sort((a, b) => {

    const sa = resolverSetor(a) || 999;
    const sb = resolverSetor(b) || 999;

    return sa - sb ||
      parseInt(a.numeroOS || 0) - parseInt(b.numeroOS || 0);

  });

  ordenadas.forEach((os) => {

    const setor = resolverSetor(os);

    const setorTexto =
      setor ? `Setor ${setor}` : "Não referenciado";

    const material =
      os.material === "outros"
        ? (os.outroMaterial || "Outros")
        : (os.material || "");

    linhas.push([
      os.numeroOS    || "",
      formatarData(os.data),
      os.nome        || "",
      os.endereco    || "",
      os.bairro      || "",
      setorTexto,
      os.telefone    || "",
      material,
      statusTexto[os.status] || "Aberta",
      os.createdBy   || "",
      os.observacao  || ""
    ]);

  });

  // =======================================================
  // GERA XLSX
  // =======================================================

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(linhas);

  ws["!cols"] = [
    { wch: 8  },  // O.S
    { wch: 12 },  // Data
    { wch: 28 },  // Nome
    { wch: 36 },  // Endereço
    { wch: 20 },  // Bairro
    { wch: 14 },  // Setor
    { wch: 18 },  // Telefone
    { wch: 22 },  // Material
    { wch: 14 },  // Status
    { wch: 22 },  // Cadastrado por
    { wch: 36 }   // Observação
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Operações");

  // =======================================================
  // NOME DO ARQUIVO COM FILTROS ATIVOS
  // =======================================================

  const partes = ["operacoes"];

  if(filtros.setores.size > 0){
    partes.push(`setor-${[...filtros.setores].sort().join("-")}`);
  }

  if(filtros.materiais.size > 0){
    partes.push(`mat-${[...filtros.materiais].sort().join("-")}`);
  }

  if(filtros.naoRef){
    partes.push("nao-ref");
  }

  if(filtros.status){
    partes.push(filtros.status);
  }

  if(filtros.usuario){
    partes.push(filtros.usuario.split(" ")[0]);
  }

  if(filtros.dataDe){
    partes.push(`de-${filtros.dataDe}`);
  }

  if(filtros.dataAte){
    partes.push(`ate-${filtros.dataAte}`);
  }

  const hoje =
    new Date()
      .toLocaleDateString("pt-BR")
      .replace(/\//g, "-");

  partes.push(hoje);

  XLSX.writeFile(wb, `${partes.join("_")}.xlsx`);

}

// =========================================================
// EVENTOS DOS FILTROS
// =========================================================

filtroUsuario?.addEventListener("change", () => {
  filtros.usuario = filtroUsuario.value;
  aplicarFiltros();
});

filtroStatus.addEventListener("change", () => {
  filtros.status = filtroStatus.value;
  aplicarEAtualizar();
});

filtroBairro.addEventListener("input", () => {
  filtros.bairro = filtroBairro.value.trim();
  aplicarEAtualizar();
});

filtroDataDe.addEventListener("change", () => {
  filtros.dataDe = filtroDataDe.value;
  aplicarEAtualizar();
});

filtroDataAte.addEventListener("change", () => {
  filtros.dataAte = filtroDataAte.value;
  aplicarEAtualizar();
});

btnLimparFiltros.addEventListener("click", () => {

  filtros.setores.clear();
  filtros.materiais.clear();
  filtros.naoRef   = false;
  filtros.status   = "";
  if(filtroUsuario) filtroUsuario.value = "";
  filtros.usuario  = "";
  filtros.bairro   = "";
  filtros.dataDe   = "";
  filtros.dataAte  = "";

  filtroStatus.value  = "";
  filtroBairro.value  = "";
  filtroDataDe.value  = "";
  filtroDataAte.value = "";

  document
    .querySelectorAll(".pill-setor")
    .forEach(p => p.classList.remove("ativo"));

  aplicarEAtualizar();

});

// =========================================================
// EVENTOS DO MODAL
// =========================================================

modalCancelar.addEventListener("click", fecharModal);

modalSalvar.addEventListener("click", salvarReferencia);

modalSetorInput.addEventListener("keydown", (e) => {
  if(e.key === "Enter") salvarReferencia();
});

modalOverlay.addEventListener("click", (e) => {
  if(e.target === modalOverlay) fecharModal();
});

btnExcel.addEventListener("click", exportarExcel);

// =========================================================
// INIT
// =========================================================

async function init(){

  loadingOverlay.classList.add("show");
  loadingGif.src = "img/atualizando.gif";
  loadingText.innerText = "Carregando operações...";

  await carregarMapaSetores();
  await carregarOS();

  loadingOverlay.classList.remove("show");

  construirPills();
  construirPillsMaterial();
  aplicarEAtualizar();

}

await init();

console.log("Módulo Operações carregado.");
