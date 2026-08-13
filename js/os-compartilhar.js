// =========================================================
// OS COMPARTILHAR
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
  getDocs,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  query,
  where
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ESTADO
// =========================================================

let osPrincipal = null;

let osPendente = null;

let osAssociadas = [];

let todasOS = [];

// =========================================================
// ELEMENTOS
// =========================================================

const buscaInicial =
  document.getElementById(
    "buscaInicial"
  );

const workspace =
  document.getElementById(
    "workspace"
  );

const buscaPrincipalInput =
  document.getElementById(
    "buscaPrincipalInput"
  );

const buscaPrincipalBtn =
  document.getElementById(
    "buscaPrincipalBtn"
  );

const buscaErro =
  document.getElementById(
    "buscaErro"
  );

const buscaLateralInput =
  document.getElementById(
    "buscaLateralInput"
  );

const listaLateral =
  document.getElementById(
    "listaLateral"
  );

const dropZona =
  document.getElementById(
    "dropZona"
  );

const modalOverlay =
  document.getElementById(
    "modalOverlay"
  );

const modalOsNum =
  document.getElementById(
    "modalOsNum"
  );

const modalOsEnd =
  document.getElementById(
    "modalOsEnd"
  );

const btnCancelar =
  document.getElementById(
    "btnCancelar"
  );

const btnConfirmar =
  document.getElementById(
    "btnConfirmar"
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

const associadasContainer =
  document.getElementById(
    "associadasContainer"
  );

const associadasLista =
  document.getElementById(
    "associadasLista"
  );

const associadasCount =
  document.getElementById(
    "associadasCount"
  );

// =========================================================
// STATUS HELPERS
// =========================================================

function getStatusLabel(status){

  const labels = {
    aberta:   "Aberta",
    execucao: "Em Execução",
    concluida:"Concluída"
  };

  return labels[status] || status;

}

function getStatusClass(status){

  const classes = {
    aberta:   "status-aberta",
    execucao: "status-execucao",
    concluida:"status-concluida"
  };

  return classes[status] || "";

}

// =========================================================
// BUSCAR OS PRINCIPAL
// =========================================================

async function buscarOSPrincipal(){

  const numero =
    buscaPrincipalInput.value.trim();

  // =======================================================
  // VALIDAÇÃO
  // =======================================================

  if(!numero){

    mostrarErroBusca(
      "Digite o número da O.S."
    );

    return;

  }

  // =======================================================
  // LOADING
  // =======================================================

  buscaPrincipalBtn.disabled = true;

  buscaPrincipalBtn.innerText =
    "Buscando...";

  ocultarErroBusca();

  try {

    // =====================================================
    // QUERY
    // =====================================================

    const q =
      query(
        collection(db, "os"),
        where("numeroOS", "==", numero)
      );

    const snap =
      await getDocs(q);

    // =====================================================
    // NÃO ENCONTROU
    // =====================================================

    if(snap.empty){

      mostrarErroBusca(
        `O.S ${numero} não encontrada.`
      );

      return;

    }

    // =====================================================
    // ENCONTROU
    // =====================================================

    const docItem =
      snap.docs[0];

    osPrincipal = {
      id: docItem.id,
      ...docItem.data()
    };

    // =====================================================
    // VERIFICA SE TEM ANEXOS
    // =====================================================

    const anexos =
      osPrincipal.anexosFinalizacao || [];

    if(anexos.length === 0){

      mostrarErroBusca(
        `A O.S ${numero} não possui anexos. Adicione um PDF antes de compartilhar.`
      );

      return;

    }

    // =====================================================
    // CARREGA TODAS AS OS PARA O PAINEL LATERAL
    // =====================================================

    await carregarTodasOS();

    // =====================================================
    // EXIBE WORKSPACE
    // =====================================================

    renderizarPrincipal();

    buscaInicial.style.display =
      "none";

    workspace.classList.add(
      "ativo"
    );

  } catch (error) {

    console.error(
      "Erro ao buscar O.S:",
      error
    );

    mostrarErroBusca(
      "Erro ao buscar O.S. Tente novamente."
    );

  } finally {

    buscaPrincipalBtn.disabled = false;

    buscaPrincipalBtn.innerText =
      "Buscar";

  }

}

// =========================================================
// CARREGAR TODAS AS OS
// =========================================================

async function carregarTodasOS(){

  const snap =
    await getDocs(
      collection(db, "os")
    );

  todasOS = [];

  snap.forEach((docItem) => {

    // =====================================================
    // EXCLUI A PRINCIPAL
    // =====================================================

    if(docItem.id === osPrincipal.id){
      return;
    }

    todasOS.push({
      id: docItem.id,
      ...docItem.data()
    });

  });

  // =======================================================
  // ORDENA POR NÚMERO DESC
  // =======================================================

  todasOS.sort((a, b) => {

    return (
      parseInt(b.numeroOS || 0) -
      parseInt(a.numeroOS || 0)
    );

  });

}

// =========================================================
// RENDERIZAR OS PRINCIPAL
// =========================================================

function renderizarPrincipal(){

  // =======================================================
  // NÚMERO
  // =======================================================

  document
    .getElementById("principalNumero")
    .innerText =
      `O.S #${osPrincipal.numeroOS}`;

  // =======================================================
  // STATUS
  // =======================================================

  const statusEl =
    document.getElementById(
      "principalStatus"
    );

  statusEl.innerText =
    getStatusLabel(osPrincipal.status);

  statusEl.className =
    "os-status-badge " +
    getStatusClass(osPrincipal.status);

  // =======================================================
  // DADOS
  // =======================================================

  document
    .getElementById("principalNome")
    .innerText =
      osPrincipal.nome || "—";

  document
    .getElementById("principalBairro")
    .innerText =
      osPrincipal.bairro || "—";

  document
    .getElementById("principalEndereco")
    .innerText =
      osPrincipal.endereco || "—";

  // =======================================================
  // ANEXOS
  // =======================================================

  const anexosEl =
    document.getElementById(
      "principalAnexos"
    );

  const anexos =
    osPrincipal.anexosFinalizacao || [];

  if(anexos.length === 0){

    anexosEl.innerHTML = `
      <div class="anexos-vazio">
        Nenhum anexo encontrado.
      </div>
    `;

    return;

  }

  anexosEl.innerHTML = "";

  anexos.forEach((anexo) => {

    const item =
      document.createElement("div");

    item.className =
      "anexo-item";

    item.innerHTML = `

      <span class="anexo-icone">📄</span>

      <span class="anexo-nome">
        ${anexo.nome || "Arquivo"}
      </span>

      <a
        href="${anexo.url}"
        target="_blank"
        class="anexo-abrir"
      >
        Abrir
      </a>

    `;

    anexosEl.appendChild(item);

  });

}

// =========================================================
// BUSCA LATERAL
// =========================================================

buscaLateralInput.addEventListener(
  "input",
  () => {

    const termo =
      buscaLateralInput.value
        .toLowerCase()
        .trim();

    filtrarLateral(termo);

  }
);

function filtrarLateral(termo){

  listaLateral.innerHTML = "";

  // =======================================================
  // SEM TERMO
  // =======================================================

  if(!termo){

    listaLateral.innerHTML = `
      <div class="lateral-vazio">
        <div class="lateral-vazio-icon">🔍</div>
        <p>Digite um número para buscar</p>
      </div>
    `;

    return;

  }

  // =======================================================
  // FILTRA
  // =======================================================

  const resultados =
    todasOS.filter((os) => {

      // ===================================================
      // EXCLUI JÁ ASSOCIADAS
      // ===================================================

      const jaAssociada =
        osAssociadas.some(
          (a) => a.id === os.id
        );

      if(jaAssociada) return false;

      // ===================================================
      // BUSCA POR NÚMERO
      // ===================================================

      return String(os.numeroOS || "")
        .includes(termo);

    });

  // =======================================================
  // VAZIO
  // =======================================================

  if(resultados.length === 0){

    listaLateral.innerHTML = `
      <div class="lateral-vazio">
        <div class="lateral-vazio-icon">📭</div>
        <p>Nenhuma O.S encontrada</p>
      </div>
    `;

    return;

  }

  // =======================================================
  // RENDERIZA
  // =======================================================

  resultados.forEach((os) => {

    const card =
      document.createElement("div");

    card.className =
      "card-lateral";

    card.draggable = true;

    card.dataset.id =
      os.id;

    card.innerHTML = `

      <div class="card-lateral-num">
        O.S #${os.numeroOS}
      </div>

      <div class="card-lateral-info">
        ${os.nome || "—"}<br/>
        ${os.bairro || ""}
        ${os.bairro && os.endereco ? " • " : ""}
        ${os.endereco || ""}
      </div>

      <div class="card-lateral-drag-hint">
        ← Arraste para associar
      </div>

    `;

    // =====================================================
    // DRAG EVENTS
    // =====================================================

    card.addEventListener(
      "dragstart",
      (e) => {

        card.classList.add("dragging");

        e.dataTransfer.setData(
          "osId",
          os.id
        );

        e.dataTransfer.effectAllowed =
          "move";

      }
    );

    card.addEventListener(
      "dragend",
      () => {

        card.classList.remove(
          "dragging"
        );

      }
    );

    listaLateral.appendChild(card);

  });

}

// =========================================================
// DROP ZONA — EVENTOS
// =========================================================

dropZona.addEventListener(
  "dragover",
  (e) => {

    e.preventDefault();

    dropZona.classList.add(
      "drag-over"
    );

    e.dataTransfer.dropEffect =
      "move";

  }
);

dropZona.addEventListener(
  "dragleave",
  () => {

    dropZona.classList.remove(
      "drag-over"
    );

  }
);

dropZona.addEventListener(
  "drop",
  (e) => {

    e.preventDefault();

    dropZona.classList.remove(
      "drag-over"
    );

    const osId =
      e.dataTransfer.getData("osId");

    if(!osId) return;

    const os =
      todasOS.find(
        (o) => o.id === osId
      );

    if(!os) return;

    // =====================================================
    // ABRE MODAL
    // =====================================================

    osPendente = os;

    abrirModal(os);

  }
);

// =========================================================
// MODAL
// =========================================================

function abrirModal(os){

  modalOsNum.innerText =
    `O.S #${os.numeroOS}`;

  modalOsEnd.innerText =
    [os.nome, os.bairro, os.endereco]
      .filter(Boolean)
      .join(" • ");

  modalOverlay.classList.add(
    "show"
  );

}

function fecharModal(){

  modalOverlay.classList.remove(
    "show"
  );

  osPendente = null;

}

btnCancelar.addEventListener(
  "click",
  fecharModal
);

modalOverlay.addEventListener(
  "click",
  (e) => {

    if(e.target === modalOverlay){

      fecharModal();

    }

  }
);

// =========================================================
// CONFIRMAR ASSOCIAÇÃO
// =========================================================

btnConfirmar.addEventListener(
  "click",
  async () => {

    if(!osPendente) return;

    fecharModal();

    // =====================================================
    // LOADING
    // =====================================================

    loadingOverlay.classList.add(
      "show"
    );

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      `Associando O.S #${osPendente.numeroOS}...`;

    try {

      // ===================================================
      // COPIA ANEXOS
      // ===================================================

      const anexos =
        osPrincipal.anexosFinalizacao || [];

      const osRef =
        doc(db, "os", osPendente.id);

      for(const anexo of anexos){

        await updateDoc(osRef, {

          anexosFinalizacao:
            arrayUnion({
              ...anexo,
              associadoDe:
                osPrincipal.numeroOS,
              associadoEm:
                new Date().toISOString(),
              associadoPor:
                window.usuarioLogado?.nome
                || "Sistema"
            })

        });

      }

      // ===================================================
      // SUCESSO
      // ===================================================

      loadingGif.src =
        "img/ok.gif";

      loadingText.innerText =
        `O.S #${osPendente.numeroOS} associada com sucesso!`;

      await new Promise(resolve =>
        setTimeout(resolve, 2000)
      );

      loadingOverlay.classList.remove(
        "show"
      );

      // ===================================================
      // ADICIONA NA LISTA
      // ===================================================

      osAssociadas.push(osPendente);

      renderizarAssociadas();

      // ===================================================
      // REMOVE DO PAINEL LATERAL
      // ===================================================

      filtrarLateral(
        buscaLateralInput.value
          .toLowerCase()
          .trim()
      );

      osPendente = null;

    } catch (error) {

      console.error(
        "Erro ao associar:",
        error
      );

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerText =
        "Erro ao associar a O.S. Tente novamente.";

      setTimeout(() => {

        loadingOverlay.classList.remove(
          "show"
        );

      }, 3500);

    }

  }
);

// =========================================================
// RENDERIZAR ASSOCIADAS
// =========================================================

function renderizarAssociadas(){

  if(osAssociadas.length === 0){

    associadasContainer.style.display =
      "none";

    return;

  }

  associadasContainer.style.display =
    "block";

  associadasCount.innerText =
    osAssociadas.length;

  associadasLista.innerHTML = "";

  osAssociadas.forEach((os) => {

    const item =
      document.createElement("div");

    item.className =
      "associada-item";

    item.innerHTML = `

      <span class="associada-check">✅</span>

      <div class="associada-info">

        <div class="associada-num">
          O.S #${os.numeroOS}
        </div>

        <div class="associada-end">
          ${os.nome || ""}
          ${os.nome && os.bairro ? " • " : ""}
          ${os.bairro || ""}
        </div>

      </div>

    `;

    associadasLista.appendChild(item);

  });

}

// =========================================================
// ERROS DE BUSCA
// =========================================================

function mostrarErroBusca(msg){

  buscaErro.innerText = msg;

  buscaErro.style.display =
    "block";

}

function ocultarErroBusca(){

  buscaErro.style.display =
    "none";

}

// =========================================================
// EVENTOS BUSCA PRINCIPAL
// =========================================================

buscaPrincipalBtn.addEventListener(
  "click",
  buscarOSPrincipal
);

buscaPrincipalInput.addEventListener(
  "keydown",
  (e) => {

    if(e.key === "Enter"){

      buscarOSPrincipal();

    }

  }
);

// =========================================================
// INIT
// =========================================================

console.log(
  "OS Compartilhar carregado."
);
