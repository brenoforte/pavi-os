// =========================================================
// DETALHES OS
// PAVI OS
// =========================================================

// =========================================================
// COMPONENTS
// =========================================================

import {
  loadComponent
}
from "./components.js";

// =========================================================
// HISTÓRICO
// =========================================================

import {
  registrarHistorico,
  carregarHistorico
}
from "./historico.js";

// =========================================================
// UPLOAD
// =========================================================

import {

  initUploadAnexos,

  validarArquivos,

  uploadArquivos,

  bloquearUpload

}
from "./upload-anexos.js";

// =========================================================
// DOWNLOADS
// =========================================================

import {
  renderDownloads
}
from "./downloads.js";

// =========================================================
// LAUDO PDF
// =========================================================

import {
  gerarPDF
}
from "./laudo-pdf.js";

// =========================================================
// FIREBASE
// =========================================================

import {
  db,
  storage
}
from "./firebase-config.js";

// =========================================================
// STORAGE
// =========================================================

import {
  ref,
  uploadBytes,
  getDownloadURL
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
  addDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  query,
  where
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// LOAD COMPONENTS
// =========================================================

await loadComponent(
  "uploadAnexosComponent",
  "components/upload-anexos.html"
);

// =========================================================
// INIT UPLOAD
// =========================================================

initUploadAnexos();

// =========================================================
// PARAMS
// =========================================================

const params =
  new URLSearchParams(
    window.location.search
  );

const osId =
  params.get("id");

// =========================================================
// USER
// =========================================================

async function esperarUsuario(){

  return new Promise((resolve) => {

    const interval =
      setInterval(() => {

        if(window.usuarioLogado){

          clearInterval(interval);

          resolve(
            window.usuarioLogado
          );

        }

      }, 100);

  });

}

const usuario =
  await esperarUsuario();

const isAdmin =
  usuario.role === "admin";

// =========================================================
// ELEMENTOS OS
// =========================================================

const osNumero =
  document.getElementById(
    "osNumero"
  );

const osStatus =
  document.getElementById(
    "osStatus"
  );

const osNome =
  document.getElementById(
    "osNome"
  );

const osTelefone =
  document.getElementById(
    "osTelefone"
  );

const osEndereco =
  document.getElementById(
    "osEndereco"
  );

const osBairro =
  document.getElementById(
    "osBairro"
  );

const osMaterial =
  document.getElementById(
    "osMaterial"
  );

// =========================================================
// ANEXOS
// =========================================================

const anexosLista =
  document.getElementById(
    "anexosLista"
  );

const pdfAnexos =
  document.getElementById(
    "pdfAnexos"
  );

// =========================================================
// FINALIZAÇÃO
// =========================================================

const dataColeta =
  document.getElementById(
    "dataColeta"
  );

const observacaoColeta =
  document.getElementById(
    "observacaoColeta"
  );

const finalizarBtn =
  document.getElementById(
    "finalizarBtn"
  );

const pdfBtn =
  document.getElementById(
    "pdfBtn"
  );

// =========================================================
// ANEXO AVULSO
// =========================================================

const anexoAvulsoCard =
  document.getElementById(
    "anexoAvulsoCard"
  );

const anexoAvulsoInput =
  document.getElementById(
    "anexoAvulsoInput"
  );

const anexoAvulsoNome =
  document.getElementById(
    "anexoAvulsoNome"
  );

const anexoAvulsoBtn =
  document.getElementById(
    "anexoAvulsoBtn"
  );

// =========================================================
// MODAL CONFIRMAR DELETAR ANEXO
// =========================================================

const confirmDeleteModal =
  document.getElementById(
    "confirmDeleteModal"
  );

const confirmDeleteNome =
  document.getElementById(
    "confirmDeleteNome"
  );

const confirmDeleteCancelar =
  document.getElementById(
    "confirmDeleteCancelar"
  );

const confirmDeleteConfirmar =
  document.getElementById(
    "confirmDeleteConfirmar"
  );

// =========================================================
// COMPARTILHAR PDF
// =========================================================

const compartilharCard =
  document.getElementById(
    "compartilharCard"
  );

const compartilharBuscaInput =
  document.getElementById(
    "compartilharBuscaInput"
  );

const compartilharBuscarBtn =
  document.getElementById(
    "compartilharBuscarBtn"
  );

const compartilharResultado =
  document.getElementById(
    "compartilharResultado"
  );

const compartilharOsInfo =
  document.getElementById(
    "compartilharOsInfo"
  );

const compartilharConfirmarBtn =
  document.getElementById(
    "compartilharConfirmarBtn"
  );

const compartilharErro =
  document.getElementById(
    "compartilharErro"
  );

// =========================================================
// POSTAR ATUALIZAÇÃO — ELEMENTOS
// =========================================================

const atualizacaoCard =
  document.getElementById(
    "atualizacaoCard"
  );

const postarAtualizacaoBtn =
  document.getElementById(
    "postarAtualizacaoBtn"
  );

const editarBtn =
  document.getElementById(
    "editarBtn"
  );

const cancelarEditBtn =
  document.getElementById(
    "cancelarEditBtn"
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
// ANEXOS EXISTENTES
// =========================================================

let anexosExistentes = [];

// =========================================================
// BLOQUEIO CLIENTE
// =========================================================

function aplicarRestricoesCliente(){

  if(isAdmin) return;

  dataColeta.disabled = true;

  observacaoColeta.disabled = true;

  if(finalizarBtn){

    finalizarBtn.style.display =
      "none";

  }

  bloquearUpload();

}

// =========================================================
// MATERIAL EXIBIÇÃO
// =========================================================

function getMaterialExibicao(data){

  if(data.material === "outros"){

    return (
      data.outroMaterial ||
      "Outros"
    );

  }

  return data.material || "-";

}

// =========================================================
// BLOQUEAR OPERAÇÃO
// =========================================================

function bloquearOperacao(){

  // =====================================================
  // UPLOAD BLOQUEADO APENAS PARA NÃO-ADMIN
  // =====================================================

  if(!isAdmin){

    bloquearUpload();

  }

  if(finalizarBtn){

    finalizarBtn.disabled =
      true;

    finalizarBtn.innerText =
      "O.S Concluída";

  }

  // =====================================================
  // EDIÇÃO PERMITIDA PARA ADMIN MESMO CONCLUÍDA
  // =====================================================

  if(editarBtn && !isAdmin){

    editarBtn.style.display =
      "none";

  }

}

// =========================================================
// CARREGA OS
// =========================================================

async function carregarOS(){

  try {

    if(!osId){

      alert(
        "ID da O.S não encontrado."
      );

      return;

    }

    const osRef =
      doc(db, "os", osId);

    const snapshot =
      await getDoc(osRef);

    if(!snapshot.exists()){

      alert(
        "O.S não encontrada."
      );

      return;

    }

    const data =
      snapshot.data();

    osNumero.innerText =
      `O.S ${data.numeroOS || "-"}`;

    // =====================================================
    // DATA DE ABERTURA
    // =====================================================

    const osDataAberturaEl =
      document.getElementById("osDataAbertura");

    if(osDataAberturaEl && data.data){

      const [ano, mes, dia] =
        data.data.split("-");

      osDataAberturaEl.innerText =
        `${dia}/${mes}/${ano}`;

      // Guarda valor raw YYYY-MM-DD para o modo edição
      osDataAberturaEl.dataset.raw =
        data.data;

    } else if(osDataAberturaEl){

      osDataAberturaEl.innerText = "-";
      osDataAberturaEl.dataset.raw = "";

    }

    osNome.innerText =
      data.nome || "-";

    osTelefone.innerText =
      data.telefone || "-";

    osEndereco.innerText =
      data.endereco || "-";

    osBairro.innerText =
      data.bairro || "-";

    osMaterial.innerText =
      getMaterialExibicao(data);

    osMaterial.dataset.material =
      data.material || "";

    osMaterial.dataset.outroMaterial =
      data.outroMaterial || "";

    const status =
      data.status || "aberta";

    switch(status){

      case "aberta":
      case "execucao":

        osStatus.innerText =
          "Aberta";

        osStatus.style.background =
          "#dbeafe";

        osStatus.style.color =
          "#1e40af";

      break;

      case "concluida":

        osStatus.innerText =
          "Concluída";

        osStatus.style.background =
          "#dcfce7";

        osStatus.style.color =
          "#166534";

        bloquearOperacao();

      break;

      // ===================================================
      // CANCELADA
      // ===================================================

      case "cancelada":

        osStatus.innerText =
          "Cancelada";

        osStatus.style.background =
          "#fef2f2";

        osStatus.style.color =
          "#dc2626";

        bloquearOperacao();

      break;

    }

    if(data.dataColeta){

      dataColeta.value =
        data.dataColeta;

    }

    if(data.observacaoColeta){

      observacaoColeta.value =
        data.observacaoColeta;

    }

    // =====================================================
    // SALVA ANEXOS EXISTENTES
    // =====================================================

    anexosExistentes =
      data.anexosFinalizacao || [];

    // =====================================================
    // DOWNLOADS
    // =====================================================

    renderDownloads({

      anexos:
        data.anexosFinalizacao,

      anexosLista,

      pdfAnexos

    });

    // =====================================================
    // BOTÕES DELETAR ANEXO (ADMIN)
    // =====================================================

    if(isAdmin){

      renderBotoesDeletarAnexo(
        data.anexosFinalizacao || []
      );

    }

  } catch (error) {

    console.error(error);

    alert(
      "Erro ao carregar O.S."
    );

  }

}

// =========================================================
// CANCELAR OS — SOMENTE ADMIN
// =========================================================

async function cancelarOS(){

  const motivo =
    document.getElementById("motivoCancelamento")
      ?.value.trim();

  if(!motivo){
    return;
  }

  try {

    // =====================================================
    // BLOQUEIA BOTÃO
    // =====================================================

    const btnConfirmar =
      document.getElementById("btnConfirmarCancelamento");

    if(btnConfirmar){
      btnConfirmar.disabled  = true;
      btnConfirmar.innerText = "Cancelando...";
    }

    // =====================================================
    // LOADING
    // =====================================================

    loadingOverlay.classList.add("show");
    loadingGif.src        = "img/atualizando.gif";
    loadingText.innerText = "Cancelando O.S...";

    // =====================================================
    // ATUALIZA STATUS NO FIRESTORE
    // =====================================================

    const osRef = doc(db, "os", osId);

    await updateDoc(osRef, {

      status:         "cancelada",
      motivoCancelamento: motivo,
      canceladaEm:    new Date().toISOString(),
      canceladaPor:   usuario.nome || "Administrador"

    });

    // =====================================================
    // REGISTRA NO HISTÓRICO
    // =====================================================

    await registrarHistorico({

      osId,

      tipo: "cancelamento",

      texto: `O.S cancelada. Motivo: ${motivo}`,

      usuario: usuario.nome || "Administrador"

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src        = "img/ok.gif";
    loadingText.innerText = "O.S cancelada com sucesso!";

    await new Promise(r => setTimeout(r, 2500));

    window.location.reload();

  } catch(err){

    console.error("Erro ao cancelar O.S:", err);

    loadingGif.src        = "img/erro.gif";
    loadingText.innerText = "Erro ao cancelar. Tente novamente.";

    setTimeout(() => {
      loadingOverlay.classList.remove("show");
    }, 3000);

  }

}

// =========================================================
// FINALIZAR OS
// =========================================================

async function finalizarOS(){

  if(!isAdmin) return;

  try {

    if(!dataColeta.value){

      alert(
        "Informe a data da coleta."
      );

      return;

    }

    // =====================================================
    // SE JÁ TEM ANEXOS ASSOCIADOS,
    // NÃO EXIGE NOVO UPLOAD
    // =====================================================

    let anexos;

    if(anexosExistentes.length > 0){

      // ===================================================
      // USA OS ANEXOS JÁ EXISTENTES
      // ===================================================

      anexos = anexosExistentes;

    } else {

      // ===================================================
      // EXIGE UPLOAD NORMAL
      // ===================================================

      validarArquivos();

      loadingGif.src =
        "img/atualizando.gif";

      loadingText.innerText =
        "Enviando anexos...";

      loadingOverlay.classList.add(
        "show"
      );

      anexos =
        await uploadArquivos(osId);

    }

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Finalizando ordem de serviço...";

    loadingOverlay.classList.add(
      "show"
    );

    const osRef =
      doc(db, "os", osId);

    await updateDoc(osRef, {

      status:
        "concluida",

      dataColeta:
        dataColeta.value,

      observacaoColeta:
        observacaoColeta.value,

      anexosFinalizacao:
        anexos,

      finalizadoEm:
        new Date().toISOString(),

      finalizadoPor:
        usuario.nome || "Administrador"

    });

    await registrarHistorico({

      osId,

      tipo:
        "finalizacao",

      texto:
        `Ordem de serviço finalizada.`,

      usuario:
        usuario.nome || "Administrador"

    });

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Ordem de serviço finalizada!";

    await new Promise(resolve =>
      setTimeout(resolve, 2200)
    );

    loadingOverlay.classList.remove(
      "show"
    );

    window.location.reload();

  } catch (error) {

    console.error(error);

    loadingOverlay.classList.remove(
      "show"
    );

    alert(
      error.message ||
      "Erro ao finalizar O.S."
    );

  }

}

// =========================================================
// ESTADO DE EDIÇÃO
// =========================================================

let modoEdicao = false;

let dadosOriginais = {};

// =========================================================
// EXIBIR BOTÃO EDITAR (SOMENTE ADMIN)
// =========================================================

function exibirBotaoEditar(){

  if(!isAdmin) return;

  if(editarBtn){

    editarBtn.style.display =
      "block";

  }

}

// =========================================================
// ENTRAR NO MODO EDIÇÃO
// =========================================================

function entrarModoEdicao(){

  modoEdicao = true;

  // =====================================================
  // SALVA VALORES ORIGINAIS
  // =====================================================

  dadosOriginais = {

    nome:
      osNome.innerText,

    telefone:
      osTelefone.innerText,

    endereco:
      osEndereco.innerText,

    bairro:
      osBairro.innerText,

    material:
      osMaterial.dataset.material || "",

    outroMaterial:
      osMaterial.dataset.outroMaterial || "",

    dataAbertura:
      document.getElementById("osDataAbertura")?.dataset.raw || ""

  };

  // =====================================================
  // DATA DE ABERTURA
  // =====================================================

  const osDataAberturaEl =
    document.getElementById("osDataAbertura");

  if(osDataAberturaEl){

    osDataAberturaEl.innerHTML = `
      <input
        type="date"
        id="editDataAbertura"
        value="${dadosOriginais.dataAbertura}"
      />
    `;

  }

  // =====================================================
  // NOME
  // =====================================================

  osNome.innerHTML = `
    <input
      type="text"
      id="editNome"
      value="${dadosOriginais.nome}"
    />
  `;

  // =====================================================
  // TELEFONE
  // =====================================================

  osTelefone.innerHTML = `
    <input
      type="text"
      id="editTelefone"
      value="${dadosOriginais.telefone !== '-' ? dadosOriginais.telefone : ''}"
      placeholder="(41) 99999-9999"
    />
  `;

  // =====================================================
  // ENDEREÇO
  // =====================================================

  osEndereco.innerHTML = `
    <input
      type="text"
      id="editEndereco"
      value="${dadosOriginais.endereco}"
    />
  `;

  // =====================================================
  // BAIRRO
  // =====================================================

  osBairro.innerHTML = `
    <input
      type="text"
      id="editBairro"
      value="${dadosOriginais.bairro}"
      list="bairrosList"
      autocomplete="off"
    />
    <datalist id="bairrosList">
      <option value="Barigui">
      <option value="Boqueirão">
      <option value="Cachoeira">
      <option value="Campina da Barra">
      <option value="Capela Velha">
      <option value="Centro">
      <option value="Chapada">
      <option value="Costeira">
      <option value="Estação">
      <option value="Fazenda Velha">
      <option value="Iguaçu">
      <option value="Passaúna">
      <option value="Porto das Laranjeiras">
      <option value="Sabiá">
      <option value="São Miguel">
      <option value="Thomaz Coelho">
      <option value="Tietê">
      <option value="Tindiquera">
      <option value="Vila Nova">
      <option value="Guajuvira">
      <option value="Campestrinho">
      <option value="Capinzal">
      <option value="Colônia Cristina">
      <option value="Área Rural de Araucária">
      <option value="Mato Dentro">
      <option value="Palmital">
      <option value="Roça Nova">
      <option value="Rio Verde">
      <option value="Lagoa Grande">
      <option value="Espigão Alto">
      <option value="Faxinal">
      <option value="Botiatuva">
      <option value="Campina das Pedras">
      <option value="Formigueiro">
    </datalist>
  `;

  // =====================================================
  // MATERIAL
  // =====================================================

  const materialAtual =
    dadosOriginais.material;

  osMaterial.innerHTML = `
    <select id="editMaterial">
      <option value="entulho"  ${materialAtual==="entulho"  ? "selected":""}>Entulho</option>
      <option value="madeira"  ${materialAtual==="madeira"  ? "selected":""}>Madeira</option>
      <option value="galhos"   ${materialAtual==="galhos"   ? "selected":""}>Galhos</option>
      <option value="reciclavel" ${materialAtual==="reciclavel"? "selected":""}>Reciclável</option>
      <option value="outros"   ${materialAtual==="outros"   ? "selected":""}>Outros</option>
    </select>
    <input
      type="text"
      id="editOutroMaterial"
      class="outro-material-edit"
      placeholder="Descreva o material"
      value="${dadosOriginais.outroMaterial}"
      style="display:${materialAtual==='outros'?'block':'none'}; margin-top:8px;"
    />
  `;

  // =====================================================
  // EVENTO MATERIAL OUTROS
  // =====================================================

  document
    .getElementById("editMaterial")
    .addEventListener("change", (e) => {

      const outro =
        document.getElementById(
          "editOutroMaterial"
        );

      if(outro){

        outro.style.display =
          e.target.value === "outros"
            ? "block"
            : "none";

      }

    });

  // =====================================================
  // ATUALIZA BOTÕES
  // =====================================================

  editarBtn.innerText =
    "💾 Salvar alterações";

  editarBtn.classList.add(
    "modo-salvar"
  );

  if(cancelarEditBtn){

    cancelarEditBtn.style.display =
      "block";

  }

}

// =========================================================
// SAIR DO MODO EDIÇÃO (CANCELAR)
// =========================================================

function sairModoEdicao(){

  modoEdicao = false;

  // =====================================================
  // RESTAURA VALORES ORIGINAIS
  // =====================================================

  osNome.innerText =
    dadosOriginais.nome;

  osTelefone.innerText =
    dadosOriginais.telefone;

  osEndereco.innerText =
    dadosOriginais.endereco;

  osBairro.innerText =
    dadosOriginais.bairro;

  osMaterial.innerText =
    dadosOriginais.material === "outros"
      ? dadosOriginais.outroMaterial || "Outros"
      : dadosOriginais.material;

  // =====================================================
  // RESTAURA BOTÕES
  // =====================================================

  editarBtn.innerText =
    "✏️ Editar O.S";

  editarBtn.classList.remove(
    "modo-salvar"
  );

  if(cancelarEditBtn){

    cancelarEditBtn.style.display =
      "none";

  }

}

// =========================================================
// SALVAR EDIÇÃO
// =========================================================

async function salvarEdicao(){

  try {

    // =====================================================
    // CAPTURA VALORES
    // =====================================================

    const novaDataAbertura =
      document.getElementById("editDataAbertura")?.value
      || dadosOriginais.dataAbertura
      || "";

    const novoNome =
      document.getElementById("editNome")?.value.trim()
      || dadosOriginais.nome;

    const novoTelefone =
      document.getElementById("editTelefone")?.value.trim()
      || "";

    const novoEndereco =
      document.getElementById("editEndereco")?.value.trim()
      || dadosOriginais.endereco;

    const novoBairro =
      document.getElementById("editBairro")?.value.trim()
      || dadosOriginais.bairro;

    const novoMaterial =
      document.getElementById("editMaterial")?.value
      || dadosOriginais.material;

    const novoOutroMaterial =
      document.getElementById("editOutroMaterial")?.value.trim()
      || "";

    const novaDataColeta =
      document.getElementById("dataColeta")?.value
      || dadosOriginais.dataColeta
      || "";

    // =====================================================
    // VALIDAÇÃO BÁSICA
    // =====================================================

    if(!novoNome || !novoEndereco || !novoBairro || !novoMaterial){

      loadingOverlay.classList.add("show");

      loadingGif.src =
        "img/erro.gif";

      loadingText.innerText =
        "Preencha todos os campos obrigatórios.";

      setTimeout(() => {

        loadingOverlay.classList.remove("show");

      }, 3000);

      return;

    }

    // =====================================================
    // DETECTA CAMPOS ALTERADOS PARA O HISTÓRICO
    // =====================================================

    const alteracoes = [];

    if(novoNome !== dadosOriginais.nome){
      alteracoes.push(`Nome: "${dadosOriginais.nome}" → "${novoNome}"`);
    }

    if(novoTelefone !== dadosOriginais.telefone && dadosOriginais.telefone !== "-"){
      alteracoes.push(`Telefone alterado`);
    }

    if(novoEndereco !== dadosOriginais.endereco){
      alteracoes.push(`Endereço: "${dadosOriginais.endereco}" → "${novoEndereco}"`);
    }

    if(novoBairro !== dadosOriginais.bairro){
      alteracoes.push(`Bairro: "${dadosOriginais.bairro}" → "${novoBairro}"`);
    }

    if(novoMaterial !== dadosOriginais.material){
      alteracoes.push(`Material: "${dadosOriginais.material}" → "${novoMaterial}"`);
    }

    if(novaDataColeta && novaDataColeta !== dadosOriginais.dataColeta){

      const fmt = (d) => {
        if(!d) return "—";
        const [a,m,dia] = d.split("-");
        return `${dia}/${m}/${a}`;
      };

      alteracoes.push(
        `Data da coleta: "${fmt(dadosOriginais.dataColeta)}" → "${fmt(novaDataColeta)}"`
      );

    }

    if(novaDataAbertura && novaDataAbertura !== dadosOriginais.dataAbertura){

      const fmt = (d) => {
        if(!d) return "—";
        const [a,m,dia] = d.split("-");
        return `${dia}/${m}/${a}`;
      };

      alteracoes.push(
        `Data de abertura: "${fmt(dadosOriginais.dataAbertura)}" → "${fmt(novaDataAbertura)}"`
      );

    }

    // =====================================================
    // LOADING
    // =====================================================

    loadingOverlay.classList.add("show");

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Salvando alterações...";

    // =====================================================
    // ATUALIZA FIRESTORE
    // =====================================================

    const osRef =
      doc(db, "os", osId);

    await updateDoc(osRef, {

      nome:          novoNome,
      telefone:      novoTelefone,
      endereco:      novoEndereco,
      bairro:        novoBairro,
      material:      novoMaterial,
      outroMaterial: novoOutroMaterial,
      dataColeta:    novaDataColeta,
      data:          novaDataAbertura

    });

    // =====================================================
    // REGISTRA HISTÓRICO
    // =====================================================

    const textoHistorico =
      alteracoes.length > 0
        ? `O.S editada. Alterações: ${alteracoes.join(" | ")}`
        : "O.S editada sem alterações detectadas.";

    await registrarHistorico({

      osId,

      tipo:
        "edicao",

      texto:
        textoHistorico,

      usuario:
        usuario.nome || "Administrador"

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Alterações salvas com sucesso!";

    await new Promise(resolve =>
      setTimeout(resolve, 2000)
    );

    loadingOverlay.classList.remove(
      "show"
    );

    // =====================================================
    // RECARREGA
    // =====================================================

    window.location.reload();

  } catch (error) {

    console.error(
      "Erro ao salvar edição:",
      error
    );

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao salvar alterações.";

    setTimeout(() => {

      loadingOverlay.classList.remove(
        "show"
      );

    }, 3500);

  }

}

// =========================================================
// EVENTO BOTÃO EDITAR / SALVAR
// =========================================================

if(editarBtn){

  editarBtn.addEventListener(
    "click",
    () => {

      if(!modoEdicao){

        entrarModoEdicao();

      } else {

        salvarEdicao();

      }

    }
  );

}

// =========================================================
// EVENTO BOTÃO CANCELAR
// =========================================================

if(cancelarEditBtn){

  cancelarEditBtn.addEventListener(
    "click",
    sairModoEdicao
  );

}

// =========================================================
// POSTAR ATUALIZAÇÃO
// =========================================================

async function postarAtualizacao(){

  const texto =
    atualizacaoTexto?.value.trim();

  // =====================================================
  // VALIDAÇÃO
  // =====================================================

  if(!texto){

    loadingOverlay.classList.add(
      "show"
    );

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Digite um comentário antes de postar.";

    setTimeout(() => {

      loadingOverlay.classList.remove(
        "show"
      );

    }, 2500);

    return;

  }

  try {

    // =====================================================
    // LOADING
    // =====================================================

    postarAtualizacaoBtn.disabled =
      true;

    loadingOverlay.classList.add(
      "show"
    );

    loadingGif.src =
      "img/atualizando.gif";

    loadingText.innerText =
      "Postando atualização...";

    // =====================================================
    // SALVA NO HISTÓRICO
    // =====================================================

    await registrarHistorico({

      osId,

      tipo:
        "comentario",

      texto,

      usuario:
        usuario.nome || "Administrador"

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src =
      "img/ok.gif";

    loadingText.innerText =
      "Atualização postada!";

    await new Promise(resolve =>
      setTimeout(resolve, 1800)
    );

    loadingOverlay.classList.remove(
      "show"
    );

    // =====================================================
    // LIMPA TEXTAREA
    // =====================================================

    atualizacaoTexto.value = "";

    postarAtualizacaoBtn.disabled =
      false;

  } catch (error) {

    console.error(
      "Erro ao postar atualização:",
      error
    );

    loadingGif.src =
      "img/erro.gif";

    loadingText.innerText =
      "Erro ao postar atualização.";

    setTimeout(() => {

      loadingOverlay.classList.remove(
        "show"
      );

    }, 3000);

    postarAtualizacaoBtn.disabled =
      false;

  }

}

// =========================================================
// EXIBIR CARD ATUALIZAÇÃO (ADMIN)
// =========================================================

function exibirCardAtualizacao(){

  if(!isAdmin) return;

  if(atualizacaoCard){

    atualizacaoCard.style.display =
      "block";

  }

}

// =========================================================
// EVENTO POSTAR ATUALIZAÇÃO
// =========================================================

if(postarAtualizacaoBtn){

  postarAtualizacaoBtn.addEventListener(
    "click",
    postarAtualizacao
  );

}

// =========================================================
// EVENTOS
// =========================================================

if(isAdmin){

  finalizarBtn.addEventListener(
    "click",
    finalizarOS
  );

}

// =========================================================
// BOTÃO PDF
// =========================================================

pdfBtn.addEventListener(
  "click",
  () => gerarPDF({

    osId,

    osNumero,

    osStatus,

    osNome,

    osTelefone,

    osEndereco,

    osBairro,

    osMaterial,

    dataColeta,

    observacaoColeta,

    anexosLista,

    anexosExistentes

  })
);

// =========================================================
// ANEXO AVULSO — SELEÇÃO
// =========================================================

let arquivoAvulso = null;

if(anexoAvulsoInput){

  anexoAvulsoInput.addEventListener(
    "change",
    (e) => {

      const arquivo =
        e.target.files?.[0];

      if(!arquivo){

        arquivoAvulso = null;

        anexoAvulsoNome.innerText =
          "Nenhum arquivo selecionado.";

        if(anexoAvulsoBtn){
          anexoAvulsoBtn.disabled = true;
        }

        return;

      }

      // ===================================================
      // VALIDA TIPO
      // ===================================================

      if(!arquivo.name.toLowerCase().endsWith(".pdf")){

        loadingOverlay.classList.add("show");
        loadingGif.src = "img/erro.gif";
        loadingText.innerText = "Apenas arquivos PDF são permitidos.";

        setTimeout(() => {
          loadingOverlay.classList.remove("show");
        }, 3000);

        anexoAvulsoInput.value = "";
        arquivoAvulso = null;
        return;

      }

      // ===================================================
      // VALIDA TAMANHO (3MB)
      // ===================================================

      if(arquivo.size > 3 * 1024 * 1024){

        loadingOverlay.classList.add("show");
        loadingGif.src = "img/erro.gif";
        loadingText.innerText = `${arquivo.name} ultrapassa 3MB.`;

        setTimeout(() => {
          loadingOverlay.classList.remove("show");
        }, 3000);

        anexoAvulsoInput.value = "";
        arquivoAvulso = null;
        return;

      }

      // ===================================================
      // OK
      // ===================================================

      arquivoAvulso = arquivo;

      anexoAvulsoNome.innerText =
        arquivo.name;

      anexoAvulsoNome.style.color =
        "#004b3a";

      anexoAvulsoNome.style.fontStyle =
        "normal";

      if(anexoAvulsoBtn){
        anexoAvulsoBtn.disabled = false;
      }

    }
  );

}

// =========================================================
// ANEXO AVULSO — ENVIAR
// =========================================================

async function enviarAnexoAvulso(){

  if(!arquivoAvulso) return;

  try {

    // =====================================================
    // LOADING
    // =====================================================

    if(anexoAvulsoBtn){
      anexoAvulsoBtn.disabled = true;
    }

    loadingOverlay.classList.add("show");
    loadingGif.src = "img/atualizando.gif";
    loadingText.innerText = "Enviando anexo...";

    // =====================================================
    // UPLOAD STORAGE
    // =====================================================

    const storageRef =
      ref(
        storage,
        `os/${osId}/${Date.now()}-${arquivoAvulso.name}`
      );

    await uploadBytes(storageRef, arquivoAvulso);

    const url =
      await getDownloadURL(storageRef);

    // =====================================================
    // SALVA NO FIRESTORE
    // =====================================================

    const osRef =
      doc(db, "os", osId);

    await updateDoc(osRef, {

      anexosFinalizacao: arrayUnion({
        nome:  arquivoAvulso.name,
        url,
        tipo:  "pdf"
      })

    });

    // =====================================================
    // REGISTRA HISTÓRICO
    // =====================================================

    await registrarHistorico({

      osId,

      tipo: "anexo",

      texto:
        `PDF anexado: "${arquivoAvulso.name}"`,

      usuario:
        usuario.nome || "Administrador"

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src = "img/ok.gif";
    loadingText.innerText = "Anexo enviado com sucesso!";

    await new Promise(resolve =>
      setTimeout(resolve, 2000)
    );

    loadingOverlay.classList.remove("show");

    // =====================================================
    // LIMPA
    // =====================================================

    arquivoAvulso = null;
    anexoAvulsoInput.value = "";
    anexoAvulsoNome.innerText = "Nenhum arquivo selecionado.";
    anexoAvulsoNome.style.color = "#64748b";
    anexoAvulsoNome.style.fontStyle = "italic";

    if(anexoAvulsoBtn){
      anexoAvulsoBtn.disabled = true;
    }

    // =====================================================
    // RECARREGA ANEXOS
    // =====================================================

    window.location.reload();

  } catch(error){

    console.error("Erro ao enviar anexo avulso:", error);

    loadingGif.src = "img/erro.gif";
    loadingText.innerText = "Erro ao enviar anexo.";

    setTimeout(() => {
      loadingOverlay.classList.remove("show");
    }, 3500);

    if(anexoAvulsoBtn){
      anexoAvulsoBtn.disabled = false;
    }

  }

}

// =========================================================
// EVENTO ANEXO AVULSO
// =========================================================

if(anexoAvulsoBtn){

  anexoAvulsoBtn.addEventListener(
    "click",
    enviarAnexoAvulso
  );

}

// =========================================================
// EXIBIR CARD ANEXO AVULSO (ADMIN)
// =========================================================

function exibirCardAnexoAvulso(){

  if(!isAdmin) return;

  if(anexoAvulsoCard){

    anexoAvulsoCard.style.display =
      "block";

  }

}

// =========================================================
// COMPARTILHAR — ESTADO
// =========================================================

let osOrigem = null;

// =========================================================
// COMPARTILHAR — BUSCAR OS ORIGEM
// =========================================================

async function buscarOSOrigem(){

  const numero =
    compartilharBuscaInput?.value.trim();

  // =====================================================
  // LIMPA ESTADO
  // =====================================================

  osOrigem = null;

  if(compartilharResultado){
    compartilharResultado.style.display = "none";
  }

  if(compartilharErro){
    compartilharErro.style.display = "none";
  }

  // =====================================================
  // VALIDAÇÃO
  // =====================================================

  if(!numero){

    mostrarErroCompartilhar(
      "Digite o número da O.S com o PDF."
    );

    return;

  }

  // =====================================================
  // NÃO PODE SER A MESMA OS
  // =====================================================

  const numAtual =
    document.getElementById("osNumero")
      ?.innerText
      .replace(/O\.S\s*#?/i, "")
      .trim();

  if(numero === numAtual){

    mostrarErroCompartilhar(
      "Não é possível buscar a própria O.S."
    );

    return;

  }

  try {

    compartilharBuscarBtn.disabled = true;
    compartilharBuscarBtn.innerText = "Buscando...";

    // ===================================================
    // QUERY
    // ===================================================

    const q =
      query(
        collection(db, "os"),
        where("numeroOS", "==", numero)
      );

    const snap =
      await getDocs(q);

    if(snap.empty){

      mostrarErroCompartilhar(
        `O.S ${numero} não encontrada.`
      );

      return;

    }

    const docItem =
      snap.docs[0];

    const dadosOrigem =
      docItem.data();

    // ===================================================
    // VERIFICA SE TEM ANEXOS
    // ===================================================

    const anexosOrigem =
      dadosOrigem.anexosFinalizacao || [];

    if(anexosOrigem.length === 0){

      mostrarErroCompartilhar(
        `A O.S ${numero} não possui PDF anexado.`
      );

      return;

    }

    // ===================================================
    // OK
    // ===================================================

    osOrigem = {
      id:     docItem.id,
      anexos: anexosOrigem,
      ...dadosOrigem
    };

    // ===================================================
    // EXIBE RESULTADO
    // ===================================================

    if(compartilharOsInfo){

      compartilharOsInfo.innerHTML = `
        <strong>O.S #${osOrigem.numeroOS}</strong>
        — ${osOrigem.nome || ""}
        ${osOrigem.bairro ? " • " + osOrigem.bairro : ""}
        <br/>
        <span style="color:#004b3a;font-weight:600;">
          ${anexosOrigem.length} anexo(s) disponível(is)
        </span>
      `;

    }

    if(compartilharResultado){
      compartilharResultado.style.display = "block";
    }

  } catch(error){

    console.error("Erro ao buscar OS origem:", error);

    mostrarErroCompartilhar(
      "Erro ao buscar O.S. Tente novamente."
    );

  } finally {

    compartilharBuscarBtn.disabled = false;
    compartilharBuscarBtn.innerText = "Buscar";

  }

}

// =========================================================
// COMPARTILHAR — CONFIRMAR
// =========================================================

async function confirmarCompartilhar(){

  if(!osOrigem) return;

  try {

    compartilharConfirmarBtn.disabled = true;

    loadingOverlay.classList.add("show");
    loadingGif.src = "img/atualizando.gif";
    loadingText.innerText =
      `Copiando PDF da O.S #${osOrigem.numeroOS}...`;

    // ===================================================
    // COPIA ANEXOS PARA A OS ATUAL
    // ===================================================

    const osAtualRef =
      doc(db, "os", osId);

    for(const anexo of osOrigem.anexos){

      await updateDoc(osAtualRef, {

        anexosFinalizacao: arrayUnion({
          ...anexo,
          compartilhadoDe:  osOrigem.numeroOS,
          compartilhadoEm:  new Date().toISOString(),
          compartilhadoPor: usuario.nome || "Administrador"
        })

      });

    }

    // ===================================================
    // HISTÓRICO
    // ===================================================

    await registrarHistorico({

      osId,

      tipo: "anexo",

      texto:
        `PDF copiado da O.S #${osOrigem.numeroOS}.`,

      usuario:
        usuario.nome || "Administrador"

    });

    // ===================================================
    // SUCESSO
    // ===================================================

    loadingGif.src = "img/ok.gif";
    loadingText.innerText =
      `PDF copiado com sucesso da O.S #${osOrigem.numeroOS}!`;

    await new Promise(resolve =>
      setTimeout(resolve, 2200)
    );

    loadingOverlay.classList.remove("show");

    // ===================================================
    // LIMPA E RECARREGA
    // ===================================================

    osOrigem = null;
    compartilharBuscaInput.value = "";
    compartilharResultado.style.display = "none";
    compartilharErro.style.display = "none";
    compartilharConfirmarBtn.disabled = false;

    window.location.reload();

  } catch(error){

    console.error("Erro ao compartilhar:", error);

    loadingGif.src = "img/erro.gif";
    loadingText.innerText = "Erro ao copiar PDF. Tente novamente.";

    setTimeout(() => {
      loadingOverlay.classList.remove("show");
    }, 3500);

    compartilharConfirmarBtn.disabled = false;

  }

}

// =========================================================
// COMPARTILHAR — MOSTRAR ERRO
// =========================================================

function mostrarErroCompartilhar(msg){

  if(!compartilharErro) return;

  compartilharErro.innerText = msg;
  compartilharErro.style.display = "block";

}

// =========================================================
// COMPARTILHAR — EVENTOS
// =========================================================

if(compartilharBuscarBtn){

  compartilharBuscarBtn.addEventListener(
    "click",
    buscarOSOrigem
  );

}

if(compartilharBuscaInput){

  compartilharBuscaInput.addEventListener(
    "keydown",
    (e) => {
      if(e.key === "Enter") buscarOSOrigem();
    }
  );

}

if(compartilharConfirmarBtn){

  compartilharConfirmarBtn.addEventListener(
    "click",
    confirmarCompartilhar
  );

}

// =========================================================
// EXIBIR CARD COMPARTILHAR (ADMIN — SEMPRE)
// =========================================================

function exibirCardCompartilhar(){

  if(!isAdmin) return;

  if(compartilharCard){

    compartilharCard.style.display =
      "block";

  }

}

// =========================================================
// RENDERIZAR BOTÕES DELETAR ANEXO
// =========================================================

function renderBotoesDeletarAnexo(anexos){

  if(
    !anexos ||
    anexos.length === 0
  ) return;

  // =====================================================
  // BUSCA TODOS OS ITENS DE ANEXO RENDERIZADOS
  // =====================================================

  const itens =
    anexosLista.querySelectorAll(
      "div[style]"
    );

  anexos.forEach((anexo, index) => {

    const wrapper =
      itens[index];

    if(!wrapper) return;

    // ===================================================
    // BOTÃO DELETAR
    // ===================================================

    const btnDel =
      document.createElement("button");

    btnDel.type = "button";

    btnDel.innerText = "🗑️";

    btnDel.title =
      "Remover anexo";

    btnDel.style.cssText = `
      border:none;
      background:#fee2e2;
      color:#dc2626;
      border-radius:6px;
      width:32px;
      height:32px;
      cursor:pointer;
      font-size:14px;
      margin-left:8px;
      flex-shrink:0;
      transition:0.2s;
    `;

    btnDel.addEventListener(
      "mouseenter",
      () => { btnDel.style.background = "#fecaca"; }
    );

    btnDel.addEventListener(
      "mouseleave",
      () => { btnDel.style.background = "#fee2e2"; }
    );

    btnDel.addEventListener(
      "click",
      () => deletarAnexo(anexo)
    );

    // ===================================================
    // INJETA NO WRAPPER
    // ===================================================

    const btn =
      wrapper.querySelector("button");

    if(btn){

      btn.style.display =
        "flex";

      btn.parentElement.style.display =
        "flex";

      btn.parentElement.style.alignItems =
        "center";

      btn.after(btnDel);

    }

  });

}

// =========================================================
// DELETAR ANEXO
// =========================================================

// =========================================================
// DELETAR ANEXO — ESTADO
// =========================================================

let anexoPendenteDeletar = null;

// =========================================================
// DELETAR ANEXO — ABRIR MODAL
// =========================================================

function deletarAnexo(anexo){

  anexoPendenteDeletar = anexo;

  confirmDeleteNome.innerText =
    anexo.nome || "arquivo";

  confirmDeleteModal.classList.add(
    "show"
  );

}

// =========================================================
// DELETAR ANEXO — FECHAR MODAL
// =========================================================

function fecharConfirmDelete(){

  confirmDeleteModal.classList.remove(
    "show"
  );

  anexoPendenteDeletar = null;

}

// =========================================================
// DELETAR ANEXO — CONFIRMAR
// =========================================================

async function executarDeletarAnexo(){

  if(!anexoPendenteDeletar) return;

  const anexo = anexoPendenteDeletar;

  fecharConfirmDelete();

  try {

    // =====================================================
    // LOADING
    // =====================================================

    loadingOverlay.classList.add("show");
    loadingGif.src = "img/atualizando.gif";
    loadingText.innerText = "Removendo anexo...";

    // =====================================================
    // REMOVE DO FIRESTORE — FILTRA O ARRAY
    // =====================================================

    const osRef =
      doc(db, "os", osId);

    const novaLista =
      anexosExistentes.filter(
        (a) => a.url !== anexo.url
      );

    await updateDoc(osRef, {

      anexosFinalizacao: novaLista

    });

    // =====================================================
    // HISTÓRICO
    // =====================================================

    await registrarHistorico({

      osId,

      tipo: "evento",

      texto:
        `Anexo removido: "${anexo.nome}"`,

      usuario:
        usuario.nome || "Administrador"

    });

    // =====================================================
    // SUCESSO
    // =====================================================

    loadingGif.src = "img/ok.gif";
    loadingText.innerText = "Anexo removido!";

    await new Promise(resolve =>
      setTimeout(resolve, 1800)
    );

    loadingOverlay.classList.remove("show");

    window.location.reload();

  } catch(error){

    console.error(
      "Erro ao remover anexo:",
      error
    );

    loadingGif.src = "img/erro.gif";
    loadingText.innerText = "Erro ao remover anexo.";

    setTimeout(() => {
      loadingOverlay.classList.remove("show");
    }, 3000);

  }

}

// =========================================================
// DELETAR ANEXO — EVENTOS DO MODAL
// =========================================================

if(confirmDeleteCancelar){

  confirmDeleteCancelar.addEventListener(
    "click",
    fecharConfirmDelete
  );

}

if(confirmDeleteConfirmar){

  confirmDeleteConfirmar.addEventListener(
    "click",
    executarDeletarAnexo
  );

}

if(confirmDeleteModal){

  confirmDeleteModal.addEventListener(
    "click",
    (e) => {

      if(e.target === confirmDeleteModal){

        fecharConfirmDelete();

      }

    }
  );

}

// =========================================================
// INIT
// =========================================================

await carregarOS();

aplicarRestricoesCliente();

exibirBotaoEditar();

exibirCardAtualizacao();

exibirCardAnexoAvulso();

exibirCardCompartilhar();

carregarHistorico(osId);
// =========================================================
// CANCELAMENTO — BIND DE ELEMENTOS
// =========================================================

const cancelarOsBtn =
  document.getElementById("cancelarOsBtn");

const cancelamentoCard =
  document.getElementById("cancelamentoCard");

const motivoCancelamento =
  document.getElementById("motivoCancelamento");

const btnConfirmarCancelamento =
  document.getElementById("btnConfirmarCancelamento");

// =========================================================
// EXIBE BOTÃO SOMENTE PARA ADMIN
// =========================================================

function exibirBotaoCancelar(){

  if(!cancelarOsBtn) return;

  // Não exibe se já estiver cancelada ou concluída
  const statusAtual =
    osStatus?.innerText?.toLowerCase() || "";

  if(
    statusAtual.includes("cancelada") ||
    statusAtual.includes("concluída")
  ){
    return;
  }

  cancelarOsBtn.style.display = "flex";

}

exibirBotaoCancelar();

// =========================================================
// TOGGLE CARD CANCELAMENTO
// =========================================================

if(cancelarOsBtn){

  cancelarOsBtn.addEventListener("click", () => {

    if(!cancelamentoCard) return;

    const aberto =
      cancelamentoCard.style.display === "block";

    cancelamentoCard.style.display =
      aberto ? "none" : "block";

    if(!aberto && motivoCancelamento){
      motivoCancelamento.focus();
    }

  });

}

// =========================================================
// HABILITA BOTÃO CONFIRMAR AO DIGITAR MOTIVO
// =========================================================

if(motivoCancelamento){

  motivoCancelamento.addEventListener("input", () => {

    if(btnConfirmarCancelamento){

      btnConfirmarCancelamento.disabled =
        motivoCancelamento.value.trim().length === 0;

    }

  });

}

// =========================================================
// CONFIRMAR CANCELAMENTO
// =========================================================

if(btnConfirmarCancelamento){

  btnConfirmarCancelamento.addEventListener(
    "click",
    cancelarOS
  );

}
