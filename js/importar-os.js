// =========================================================
// IMPORTAR OS
// PAVI OS
// =========================================================

import { db }
from "./firebase-config.js";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  runTransaction,
  serverTimestamp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// MAPEAMENTO DE MATERIAL
// =========================================================

function mapearMaterial(texto){

  if(!texto) return { material: "outros", outroMaterial: "" };

  const t = texto.toString().toLowerCase().trim();

  if(
    t.includes("galho") ||
    t.includes("árvore") ||
    t.includes("arvore") ||
    t.includes("capim") ||
    t.includes("tronco")
  ){
    return { material: "galhos", outroMaterial: "" };
  }

  if(t.includes("entulho")){
    return { material: "entulho", outroMaterial: "" };
  }

  if(
    t.includes("móvel") ||
    t.includes("movel") ||
    t.includes("móveis") ||
    t.includes("moveis") ||
    t.includes("sofá") ||
    t.includes("sofa") ||
    t.includes("colch") ||
    t.includes("cama") ||
    t.includes("guarda") ||
    t.includes("estante") ||
    t.includes("cadeira") ||
    t.includes("mesa")
  ){
    return { material: "moveis", outroMaterial: "" };
  }

  if(
    t.includes("recicl") ||
    t.includes("metal") ||
    t.includes("plástico") ||
    t.includes("plastico") ||
    t.includes("vidro") ||
    t.includes("ferro")
  ){
    return { material: "reciclavel", outroMaterial: "" };
  }

  if(
    (
      t.includes("madeira") ||
      t.includes("madeiras") ||
      t.includes("tábua") ||
      t.includes("tabua") ||
      t.includes("rack") ||
      t.includes("porta") ||
      t.includes("casinha")
    ) &&
    !t.includes("sofá") &&
    !t.includes("sofa") &&
    !t.includes("colch") &&
    !t.includes("movel") &&
    !t.includes("móvel") &&
    !t.includes("cama") &&
    !t.includes("guarda")
  ){
    return { material: "madeira", outroMaterial: "" };
  }

  return { material: "outros", outroMaterial: texto.toString().trim() };

}

// =========================================================
// FORMATAR DATA
// =========================================================

function formatarData(valor){

  if(!valor) return "";

  if(typeof valor === "string"){

    const partes = valor.split(/[-\/]/);

    if(partes.length === 3){

      if(partes[0].length === 4){
        return valor.substring(0, 10);
      }

      return `${partes[2]}-${partes[1].padStart(2,"0")}-${partes[0].padStart(2,"0")}`;

    }

    return valor;

  }

  if(typeof valor === "number"){

    const data = new Date(
      Math.round((valor - 25569) * 86400 * 1000)
    );

    return data.toISOString().substring(0, 10);

  }

  if(valor instanceof Date){
    return valor.toISOString().substring(0, 10);
  }

  return "";

}

// =========================================================
// VALIDAR LINHA
// =========================================================

function validarLinha(linha, osExistentes){

  const numeroOS =
    String(parseInt(linha.numeroOS || 0, 10));

  if(!numeroOS || numeroOS === "0" || numeroOS === "NaN"){
    return { status: "erro", motivo: "Número da O.S inválido" };
  }

  if(osExistentes.has(numeroOS)){
    return { status: "aviso", motivo: `O.S #${numeroOS} já existe no banco` };
  }

  if(!linha.nome?.trim()){
    return { status: "erro", motivo: "Nome não informado" };
  }

  if(!linha.endereco?.trim()){
    return { status: "erro", motivo: "Endereço não informado" };
  }

  if(!linha.bairro?.trim()){
    return { status: "erro", motivo: "Bairro não informado" };
  }

  if(!linha.material){
    return { status: "erro", motivo: "Material não informado" };
  }

  return { status: "ok", motivo: "" };

}

// =========================================================
// ESTADO
// =========================================================

let linhasProcessadas = [];

let osExistentesNoBanco = new Set();

let filtroAtivo = "todos";

// =========================================================
// ELEMENTOS
// =========================================================

const excelInput     = document.getElementById("excelInput");
const uploadArea     = document.getElementById("uploadArea");
const arquivoNome    = document.getElementById("arquivoNome");
const cardPreview    = document.getElementById("cardPreview");
const previewStats   = document.getElementById("previewStats");
const previewBody    = document.getElementById("previewBody");
const btnImportar    = document.getElementById("btnImportar");
const btnLimpar      = document.getElementById("btnLimpar");
const logContainer   = document.getElementById("logContainer");
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingGif     = document.getElementById("loadingGif");
const loadingText    = document.getElementById("loadingText");

// =========================================================
// DRAG & DROP
// =========================================================

uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("drag-over");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("drag-over");
});

uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.classList.remove("drag-over");
  const file = e.dataTransfer.files?.[0];
  if(file) processarArquivo(file);
});

excelInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if(file) processarArquivo(file);
});

// =========================================================
// PROCESSAR ARQUIVO
// =========================================================

async function processarArquivo(file){

  const nome = file.name.toLowerCase();

  if(!nome.endsWith(".xls") && !nome.endsWith(".xlsx")){
    mostrarErroLoading("Apenas arquivos .xls e .xlsx são suportados.");
    return;
  }

  loadingOverlay.classList.add("show");
  loadingGif.src = "img/atualizando.gif";
  loadingText.innerText = "Lendo planilha...";

  try {

    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const dados = XLSX.utils.sheet_to_json(ws, { defval: "", raw: true });

    if(dados.length === 0){
      mostrarErroLoading("Planilha vazia ou formato inválido.");
      return;
    }

    // =====================================================
    // BUSCA OS EXISTENTES
    // =====================================================

    loadingText.innerText = "Verificando O.S existentes...";

    const snap = await getDocs(collection(db, "os"));

    osExistentesNoBanco = new Set();

    snap.forEach((d) => {
      osExistentesNoBanco.add(
        String(parseInt(d.data().numeroOS || 0, 10))
      );
    });

    // =====================================================
    // PROCESSA LINHAS
    // =====================================================

    loadingText.innerText = "Processando linhas...";

    linhasProcessadas = dados.map((row, idx) => {

      const numeroOS =
        String(parseInt(row["O.S"] || row["OS"] || 0, 10));

      const nome =
        String(row["Nome"] || "").trim();

      const endereco =
        String(row["Endereço"] || row["Endereco"] || "").trim();

      const bairro =
        String(row["Bairro"] || "").trim();

      const materialRaw =
        String(row["Material"] || "").trim();

      const { material, outroMaterial } =
        mapearMaterial(materialRaw);

      const telefone =
        String(row["Telefone"] || "").trim().replace(/^-$/, "");

      const observacao =
        String(row["Observação"] || row["Observacao"] || "").trim();

      const data =
        formatarData(row["Data"]);

      const setor =
        material === "galhos" ? "13" : null;

      const linha = {
        _idx: idx,
        numeroOS,
        nome,
        telefone,
        endereco,
        bairro,
        material,
        outroMaterial,
        observacao,
        data,
        setor,
        materialOriginal: materialRaw
      };

      const { status, motivo } =
        validarLinha(linha, osExistentesNoBanco);

      linha.status = status;
      linha.motivo = motivo;

      return linha;

    });

    loadingOverlay.classList.remove("show");

    arquivoNome.innerText = file.name;
    arquivoNome.style.display = "block";
    uploadArea.classList.add("arquivo-selecionado");

    filtroAtivo = "todos";

    renderizarPreview();

  } catch(error){

    console.error("Erro ao processar planilha:", error);
    mostrarErroLoading("Erro ao ler o arquivo. Verifique o formato.");

  }

}

// =========================================================
// RENDERIZAR PREVIEW
// =========================================================

function renderizarPreview(){

  const total  = linhasProcessadas.length;
  const ok     = linhasProcessadas.filter(l => l.status === "ok").length;
  const aviso  = linhasProcessadas.filter(l => l.status === "aviso").length;
  const erro   = linhasProcessadas.filter(l => l.status === "erro").length;

  // =======================================================
  // STATS — PILLS CLICÁVEIS
  // =======================================================

  previewStats.innerHTML = `
    <span class="stat-pill total ${filtroAtivo==="todos"?"ativo":""}" data-filtro="todos">
      📊 Total: ${total}
    </span>
    <span class="stat-pill ok ${filtroAtivo==="ok"?"ativo":""}" data-filtro="ok">
      ✅ Importar: ${ok}
    </span>
    ${aviso > 0 ? `
    <span class="stat-pill aviso ${filtroAtivo==="aviso"?"ativo":""}" data-filtro="aviso">
      ⚠️ Já existem: ${aviso}
    </span>` : ""}
    ${erro > 0 ? `
    <span class="stat-pill erro ${filtroAtivo==="erro"?"ativo":""}" data-filtro="erro">
      ❌ Inválidas: ${erro}
    </span>` : ""}
  `;

  // =======================================================
  // BIND FILTROS
  // =======================================================

  previewStats.querySelectorAll(".stat-pill").forEach((pill) => {

    pill.addEventListener("click", () => {

      filtroAtivo = pill.dataset.filtro;
      renderizarPreview();

    });

  });

  // =======================================================
  // FILTRA
  // =======================================================

  const visiveis =
    filtroAtivo === "todos"
      ? linhasProcessadas
      : linhasProcessadas.filter(l => l.status === filtroAtivo);

  // =======================================================
  // TABELA
  // =======================================================

  previewBody.innerHTML = "";

  if(visiveis.length === 0){

    previewBody.innerHTML = `
      <tr>
        <td colspan="9" style="text-align:center;padding:32px;color:#94a3b8;font-size:13px;">
          Nenhuma linha com este status.
        </td>
      </tr>
    `;

  } else {

    visiveis.forEach((linha) => {
      previewBody.appendChild(
        criarLinha(linha)
      );
    });

  }

  // =======================================================
  // BOTÃO IMPORTAR
  // =======================================================

  const totalOk =
    linhasProcessadas.filter(l => l.status === "ok").length;

  btnImportar.disabled = totalOk === 0;

  // =======================================================
  // EXIBE CARD
  // =======================================================

  cardPreview.style.display = "block";
  logContainer.innerHTML = "";
  logContainer.classList.remove("visivel");

}

// =========================================================
// CRIAR LINHA DA TABELA
// =========================================================

function criarLinha(linha){

  const tr = document.createElement("tr");
  tr.className = `row-${linha.status}`;
  tr.dataset.idx = linha._idx;

  const materialExib =
    linha.material === "outros" && linha.outroMaterial
      ? `outros (${linha.outroMaterial})`
      : linha.material || "-";

  tr.innerHTML = `
    <td><strong>${linha.numeroOS || "-"}</strong></td>
    <td>${linha.data || "-"}</td>
    <td>${linha.nome || "-"}</td>
    <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
      ${linha.endereco || "-"}
    </td>
    <td>${linha.bairro || "-"}</td>
    <td>${linha.telefone || "-"}</td>
    <td>${materialExib}</td>
    <td>
      <span class="status-pill ${linha.status}">
        ${linha.status === "ok"    ? "✅ OK" : ""}
        ${linha.status === "aviso" ? "⚠️ Já existe" : ""}
        ${linha.status === "erro"  ? "❌ Inválida" : ""}
      </span>
      ${linha.motivo ? `<div class="motivo">${linha.motivo}</div>` : ""}
    </td>
    <td></td>
  `;

  return tr;

}

// =========================================================
// IMPORTAR
// =========================================================

btnImportar.addEventListener("click", async () => {

  // =======================================================
  // REVALIDA TUDO ANTES DE IMPORTAR
  // =======================================================

  loadingOverlay.classList.add("show");
  loadingGif.src = "img/atualizando.gif";
  loadingText.innerText = "Revalidando O.S...";

  const snap = await getDocs(collection(db, "os"));

  osExistentesNoBanco = new Set();

  snap.forEach((d) => {
    osExistentesNoBanco.add(
      String(parseInt(d.data().numeroOS || 0, 10))
    );
  });

  let novosErros = 0;

  linhasProcessadas.forEach((linha) => {

    const { status, motivo } =
      validarLinha(linha, osExistentesNoBanco);

    if(linha.status === "ok" && status !== "ok"){
      novosErros++;
    }

    linha.status = status;
    linha.motivo = motivo;

  });

  if(novosErros > 0){

    loadingOverlay.classList.remove("show");

    filtroAtivo = "todos";

    renderizarPreview();

    log(
      `⚠️ ${novosErros} O.S mudaram de status após revalidação. Revise antes de importar.`,
      "aviso"
    );

    logContainer.classList.add("visivel");

    btnImportar.disabled =
      linhasProcessadas.filter(l => l.status === "ok").length === 0;

    return;

  }

  const validas =
    linhasProcessadas.filter(l => l.status === "ok");

  if(validas.length === 0){
    loadingOverlay.classList.remove("show");
    return;
  }

  btnImportar.disabled = true;

  loadingText.innerText = `Importando ${validas.length} O.S...`;

  logContainer.innerHTML = "";
  logContainer.classList.add("visivel");

  const osRef = collection(db, "os");

  let importadas = 0;
  let erros = 0;

  for(const linha of validas){

    try {

      const docData = {
        numeroOS:      linha.numeroOS,
        data:          linha.data,
        nome:          linha.nome,
        telefone:      linha.telefone,
        endereco:      linha.endereco,
        bairro:        linha.bairro,
        material:      linha.material,
        outroMaterial: linha.outroMaterial,
        observacao:    linha.observacao,
        status:        "aberta",
        createdAt:     serverTimestamp(),
        createdBy:     window.usuarioLogado?.nome || "Importação"
      };

      if(linha.setor){
        docData.setor = linha.setor;
      }

      await addDoc(osRef, docData);

      importadas++;

      log(
        `O.S #${linha.numeroOS} — ${linha.nome} importada`,
        "sucesso"
      );

    } catch(err){

      erros++;

      log(
        `Erro na O.S #${linha.numeroOS}: ${err.message}`,
        "erro"
      );

    }

  }

  const puladas =
    linhasProcessadas.filter(l => l.status === "aviso");

  puladas.forEach((l) => {
    log(`O.S #${l.numeroOS} pulada — ${l.motivo}`, "aviso");
  });

  const invalidas =
    linhasProcessadas.filter(l => l.status === "erro");

  invalidas.forEach((l) => {
    log(`O.S #${l.numeroOS} inválida — ${l.motivo}`, "erro");
  });

  // =====================================================
  // ATUALIZA CONTADOR APÓS IMPORTAÇÃO
  // Garante que nova-os.js continue do número correto
  // =====================================================

  try {

    const contadorRef =
      doc(db, "config", "contadores");

    await runTransaction(db, async (transaction) => {

      const snap =
        await transaction.get(contadorRef);

      const atual =
        parseInt(snap.exists() ? snap.data().ultimaOS || 0 : 0, 10);

      // Pega o maior número das linhas importadas com sucesso
      const maiorImportado =
        linhasProcessadas
          .filter(l => l.status === "sucesso")
          .reduce((max, l) => {
            const n = parseInt(l.numeroOS || 0, 10);
            return n > max ? n : max;
          }, 0);

      const novoContador =
        Math.max(atual, maiorImportado);

      if(novoContador > atual){

        transaction.set(
          contadorRef,
          { ultimaOS: novoContador },
          { merge: true }
        );

      }

    });

    console.log("Contador atualizado após importação.");

  } catch(err){

    console.warn("Falha ao atualizar contador:", err.message);

  }

  loadingGif.src = "img/ok.gif";
  loadingText.innerText = `${importadas} O.S importadas!`;

  await new Promise(resolve => setTimeout(resolve, 2500));

  loadingOverlay.classList.remove("show");

  log(
    `Concluído! ${importadas} importadas${erros > 0 ? ` | ${erros} erro(s)` : ""}${puladas.length > 0 ? ` | ${puladas.length} já existiam` : ""}${invalidas.length > 0 ? ` | ${invalidas.length} inválidas` : ""}.`,
    "resumo"
  );

  // =======================================================
  // BAIXA EXCEL COM ERRADAS
  // =======================================================

  const naoImportadas = [...puladas, ...invalidas];

  if(naoImportadas.length > 0){

    exportarErradasExcel(naoImportadas);

    log(
      `📥 Baixando planilha com ${naoImportadas.length} O.S não importadas...`,
      "info"
    );

  }

});

// =========================================================
// EXPORTAR ERRADAS PARA EXCEL
// =========================================================

function exportarErradasExcel(linhas){

  const dados = linhas.map((l) => ({
    "O.S":        l.numeroOS || "",
    "Data":       l.data || "",
    "Nome":       l.nome || "",
    "Endereço":   l.endereco || "",
    "Bairro":     l.bairro || "",
    "Telefone":   l.telefone || "",
    "Material":   l.materialOriginal || l.material || "",
    "Observação": l.observacao || "",
    "Motivo":     l.motivo || ""
  }));

  const ws = XLSX.utils.json_to_sheet(dados);

  ws["!cols"] = [
    { wch: 8  },
    { wch: 12 },
    { wch: 28 },
    { wch: 32 },
    { wch: 18 },
    { wch: 16 },
    { wch: 20 },
    { wch: 30 },
    { wch: 35 },
  ];

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, "Não importadas");

  const data = new Date();

  const nomeArquivo =
    `os-nao-importadas-${data.getFullYear()}${String(data.getMonth()+1).padStart(2,"0")}${String(data.getDate()).padStart(2,"0")}.xlsx`;

  XLSX.writeFile(wb, nomeArquivo);

}

// =========================================================
// LIMPAR
// =========================================================

btnLimpar.addEventListener("click", () => {

  linhasProcessadas = [];
  cardPreview.style.display = "none";
  uploadArea.classList.remove("arquivo-selecionado");
  arquivoNome.style.display = "none";
  arquivoNome.innerText = "";
  excelInput.value = "";
  logContainer.innerHTML = "";
  logContainer.classList.remove("visivel");
  filtroAtivo = "todos";

});

// =========================================================
// LOG
// =========================================================

function log(mensagem, tipo = "info"){

  const item = document.createElement("div");
  item.className = `log-item ${tipo}`;

  const icones = {
    info:   "ℹ️",
    sucesso:"✅",
    erro:   "❌",
    aviso:  "⚠️",
    resumo: "🎉"
  };

  item.innerHTML = `
    <span class="log-icon">${icones[tipo] || "ℹ️"}</span>
    <span>${mensagem}</span>
  `;

  logContainer.appendChild(item);
  logContainer.scrollTop = logContainer.scrollHeight;

}

// =========================================================
// MOSTRAR ERRO LOADING
// =========================================================

function mostrarErroLoading(msg){
  loadingGif.src = "img/erro.gif";
  loadingText.innerText = msg;
  setTimeout(() => {
    loadingOverlay.classList.remove("show");
  }, 3000);
}

// =========================================================
// INIT
// =========================================================

console.log("Importar OS carregado.");
