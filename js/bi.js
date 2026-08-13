// =========================================================
// BI — BUSINESS INTELLIGENCE
// PAVI OS
// =========================================================

import { db }
from "./firebase-config.js";

import {
  collection,
  getDocs
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";



// =========================================================
// CONSTANTES
// =========================================================

const SETORES_FIXOS = {
  10: ["Chapada", "Capela Velha", "Thomaz Coelho"],
  11: ["Centro", "Iguaçu", "Campina da Barra"],
  12: ["Costeira", "Cachoeira", "Tindiquera"]
};

const MATERIAL_LABELS = {
  entulho:   "Entulho",
  madeira:   "Madeira",
  galhos:    "Galhos",
  reciclavel:"Reciclável",
  moveis:    "Móveis",
  outros:    "Outros"
};

const DIAS_NOMES = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

const CORES_SETOR    = ["metrica-teal","metrica-azul","metrica-roxo","metrica-laranja","metrica-cinza"];
const CORES_MATERIAL = ["metrica-verde","metrica-azul","metrica-amarelo","metrica-roxo","metrica-laranja","metrica-cinza","metrica-verme"];
const CORES_DIAS     = ["metrica-verme","metrica-azul","metrica-azul","metrica-azul","metrica-azul","metrica-azul","metrica-amarelo"];

const COORDS_BAIRROS = {
  "centro":                   [-25.5932, -49.4009],
  "iguaçu":                  [-25.5975, -49.3921],
  "campina da barra":        [-25.5820, -49.4050],
  "chapada":                 [-25.5610, -49.3850],
  "capela velha":            [-25.5680, -49.3780],
  "thomaz coelho":           [-25.5540, -49.3700],
  "costeira":                [-25.6080, -49.4120],
  "cachoeira":               [-25.6150, -49.4200],
  "tindiquera":              [-25.6220, -49.4280],
  "barigui":                 [-25.5890, -49.3850],
  "boqueirão":              [-25.5750, -49.4150],
  "estação":                [-25.5960, -49.4080],
  "fazenda velha":           [-25.5700, -49.4300],
  "passaúna":               [-25.5500, -49.4100],
  "porto das laranjeiras":   [-25.5450, -49.3950],
  "sabiá":                  [-25.6050, -49.3750],
  "são miguel":             [-25.5800, -49.3650],
  "tietê":                 [-25.6100, -49.3900],
  "vila nova":               [-25.5870, -49.4180],
  "guajuvira":               [-25.5300, -49.3600],
  "campestrinho":            [-25.6300, -49.4400],
  "capinzal":                [-25.6400, -49.4100],
  "colônia cristina":       [-25.5200, -49.4500],
  "mato dentro":             [-25.5100, -49.4200],
  "palmital":                [-25.6500, -49.3800],
  "roça nova":              [-25.5050, -49.3700],
  "rio verde":               [-25.6600, -49.4000],
  "área rural de araucária": [-25.5700, -49.5000]
};

// =========================================================
// ESTADO GLOBAL
// =========================================================

let todasOS      = [];
let mapaSetores  = {};
let mapaLeaflet  = null;
let heatLayer    = null;
let globalDe     = "";
let globalAte    = "";

// =========================================================
// HELPERS
// =========================================================

function pct(valor, total){
  if(!total) return "0%";
  return `${Math.round((valor / total) * 100)}% do total`;
}

function criarCard(label, valor, sub, cor){
  const div = document.createElement("div");
  div.className = `metrica ${cor}`;
  div.innerHTML = `
    <span class="metrica-label">${label}</span>
    <span class="metrica-valor">${valor}</span>
    <span class="metrica-sub">${sub}</span>
  `;
  return div;
}

function resolverSetor(os){
  if(os.setor) return Number(os.setor);
  if(!os.bairro) return null;
  return mapaSetores[os.bairro.toLowerCase().trim()] || null;
}

function cortarData(diasAtras){
  if(!diasAtras) return null;
  const d = new Date();
  d.setDate(d.getDate() - Number(diasAtras));
  return d.toISOString().split("T")[0];
}

function filtrarPorPeriodo(lista, corte){
  if(!corte) return lista;
  return lista.filter(os => os.data && os.data >= corte);
}

function filtrarGlobal(lista){

  let r = lista;

  if(globalDe) r = r.filter(os => os.data && os.data >= globalDe);
  if(globalAte) r = r.filter(os => os.data && os.data <= globalAte);

  return r;

}

// =========================================================
// FILTRO GLOBAL DE DATA — aplicado em todas as seções
// =========================================================

function filtrarPorStatus(lista, status){
  if(!status) return lista;
  return lista.filter(os => (os.status || "aberta") === status);
}

function filtrarPorDia(lista, dia){
  if(dia === "" || dia === null || dia === undefined) return lista;
  return lista.filter(os => {
    if(!os.data) return false;
    const [a, m, d] = os.data.split("-").map(Number);
    return new Date(a, m-1, d).getDay() === Number(dia);
  });
}

// =========================================================
// CARREGAR MAPA DE SETORES
// =========================================================

async function carregarMapaSetores(){

  mapaSetores = {};

  Object.entries(SETORES_FIXOS).forEach(([setor, bairros]) => {
    bairros.forEach(b => {
      mapaSetores[b.toLowerCase().trim()] = Number(setor);
    });
  });

  const snap = await getDocs(collection(db, "setores"));

  snap.forEach(d => {
    const data = d.data();
    if(data.bairro && data.setor){
      mapaSetores[data.bairro.toLowerCase().trim()] = Number(data.setor);
    }
  });

}

// =========================================================
// SEÇÃO 1 — VISÃO GERAL
// =========================================================

function renderVisaoGeral(){

  // Aplica filtro global de data
  const _base = filtrarGlobal(todasOS);

  const dias   = document.getElementById("filtroGeralPeriodo").value;
  const corte  = cortarData(dias);
  const lista  = filtrarPorPeriodo(_base, corte);
  const total  = lista.length;

  const abertas    = lista.filter(o => (o.status || "aberta") === "aberta" || o.status === "execucao").length;
  const concluidas = lista.filter(o => o.status === "concluida").length;

  document.getElementById("mTotalOS").innerText    = total;
  document.getElementById("mAbertas").innerText    = abertas;
  document.getElementById("mConcluidas").innerText = concluidas;

  const mAbertasPct = document.getElementById("mAbertasPct");
  const mConcluidasPct = document.getElementById("mConcluidasPct");

  if(mAbertasPct)    mAbertasPct.innerText    = pct(abertas,    total);
  if(mConcluidasPct) mConcluidasPct.innerText = pct(concluidas, total);

  const sub = dias
    ? `últimos ${dias} dias`
    : "todo o período";

  const mTotalSubEl = document.getElementById("mTotalSub");
  if(mTotalSubEl) mTotalSubEl.innerText = sub;

}

// =========================================================
// SEÇÃO 2 — POR SETOR
// =========================================================

function renderSetores(){

  // Aplica filtro global de data
  const _base = filtrarGlobal(todasOS);

  const status = document.getElementById("filtroSetorStatus").value;
  const dias   = document.getElementById("filtroSetorPeriodo").value;
  const corte  = cortarData(dias);

  let lista = filtrarPorPeriodo(_base, corte);
  lista     = filtrarPorStatus(lista, status);

  const contagem = {};
  let naoRef = 0;

  lista.forEach(os => {
    const s = resolverSetor(os);
    if(s){ contagem[s] = (contagem[s] || 0) + 1; }
    else { naoRef++; }
  });

  const grid = document.getElementById("gridSetores");
  grid.innerHTML = "";

  Object.keys(contagem).map(Number).sort((a,b) => a-b)
    .forEach((setor, idx) => {

      const qtd = contagem[setor];
      const cor = CORES_SETOR[idx % CORES_SETOR.length];

      const bairros =
        Object.entries(mapaSetores)
          .filter(([,s]) => s === setor)
          .map(([b]) => b.charAt(0).toUpperCase() + b.slice(1))
          .slice(0,3).join(", ");

      grid.appendChild(criarCard(`Setor ${setor}`, qtd, bairros || "—", cor));

    });

  if(naoRef > 0){
    grid.appendChild(criarCard("Não referenciadas", naoRef, pct(naoRef, lista.length), "metrica-verme"));
  }

  if(grid.children.length === 0){
    grid.innerHTML = `<p style="color:#94a3b8;font-size:13px;">Nenhuma O.S para os filtros selecionados.</p>`;
  }

}

// =========================================================
// SEÇÃO 3 — POR MATERIAL
// =========================================================

function renderMateriais(){

  // Aplica filtro global de data
  const _base = filtrarGlobal(todasOS);

  const status = document.getElementById("filtroMatStatus").value;
  const setor  = document.getElementById("filtroMatSetor").value;

  let lista = filtrarPorStatus(_base, status);

  if(setor){
    lista = lista.filter(os => String(resolverSetor(os)) === setor);
  }

  const contagem = {};
  lista.forEach(os => {
    const m = os.material || "outros";
    contagem[m] = (contagem[m] || 0) + 1;
  });

  const total = lista.length;
  const grid  = document.getElementById("gridMateriais");
  grid.innerHTML = "";

  Object.entries(contagem).sort((a,b) => b[1]-a[1])
    .forEach(([mat, qtd], idx) => {
      grid.appendChild(
        criarCard(
          MATERIAL_LABELS[mat] || mat,
          qtd,
          pct(qtd, total),
          CORES_MATERIAL[idx % CORES_MATERIAL.length]
        )
      );
    });

  if(grid.children.length === 0){
    grid.innerHTML = `<p style="color:#94a3b8;font-size:13px;">Nenhuma O.S para os filtros selecionados.</p>`;
  }

}

// =========================================================
// SEÇÃO 4 — POR PERÍODO (MESES)
// =========================================================

function renderPeriodo(){

  // Aplica filtro global de data
  const _base = filtrarGlobal(todasOS);

  const status  = document.getElementById("filtroPeriodoStatus").value;
  const meses   = Number(document.getElementById("filtroPeriodoMeses").value || 6);
  const dia     = document.getElementById("filtroPeriodoDia").value;

  let lista = filtrarPorStatus(_base, status);
  lista     = filtrarPorDia(lista, dia !== "" ? dia : null);

  const agora = new Date();
  const contagem = {};

  for(let i = meses-1; i >= 0; i--){
    const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
    contagem[`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`] = 0;
  }

  lista.forEach(os => {
    if(!os.data) return;
    const chave = os.data.substring(0,7);
    if(chave in contagem) contagem[chave]++;
  });

  const mesesPT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
  const grid    = document.getElementById("gridPeriodo");
  grid.innerHTML = "";

  Object.entries(contagem).forEach(([chave, qtd]) => {
    const [ano, mes] = chave.split("-");
    const label    = `${mesesPT[parseInt(mes)-1]}/${ano}`;
    const ehAtual  = chave === `${agora.getFullYear()}-${String(agora.getMonth()+1).padStart(2,"0")}`;
    const cor      = ehAtual ? "metrica-teal" : "metrica-cinza";
    grid.appendChild(criarCard(label + (ehAtual ? " ★" : ""), qtd, "O.S registradas", cor));
  });

}

// =========================================================
// SEÇÃO 5 — POR DIA DA SEMANA
// =========================================================

function renderDias(){

  // Aplica filtro global de data
  const _base = filtrarGlobal(todasOS);

  const status   = document.getElementById("filtroDiaStatus").value;
  const material = document.getElementById("filtroDiaMaterial").value;

  let lista = filtrarPorStatus(_base, status);

  if(material){
    lista = lista.filter(os => (os.material || "outros") === material);
  }

  const contagem = {0:0,1:0,2:0,3:0,4:0,5:0,6:0};

  lista.forEach(os => {
    if(!os.data) return;
    const [a,m,d] = os.data.split("-").map(Number);
    const dia = new Date(a,m-1,d).getDay();
    contagem[dia]++;
  });

  const total = lista.length;
  const grid  = document.getElementById("gridDias");
  grid.innerHTML = "";

  [0,1,2,3,4,5,6].forEach(dia => {
    const qtd = contagem[dia];
    grid.appendChild(
      criarCard(
        DIAS_NOMES[dia],
        qtd,
        pct(qtd, total),
        CORES_DIAS[dia]
      )
    );
  });

}

// =========================================================
// SEÇÃO 6 — MAPA DE CALOR
// =========================================================

function inicializarMapa(){

  if(mapaLeaflet) return;

  mapaLeaflet = L.map("mapaCalor", { scrollWheelZoom: true })
    .setView([-25.5932, -49.4009], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 18
  }).addTo(mapaLeaflet);

}

// =========================================================
// ENCONTRAR COORDS DE BAIRRO COM BUSCA FUZZY
// Estratégia:
// 1. Match exato
// 2. Normaliza acentos e tenta novamente
// 3. Busca por substring de 4+ caracteres em comum
// =========================================================

function normalizarTexto(txt){

  return txt
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove acentos
    .replace(/\s+/g, " ")
    .trim();

}

function encontrarCoordsBairro(bairro){

  if(!bairro) return null;

  const chaves = Object.keys(COORDS_BAIRROS);

  // =====================================================
  // 1. Match exato (já normalizado no dicionário)
  // =====================================================

  if(COORDS_BAIRROS[bairro]) return COORDS_BAIRROS[bairro];

  // =====================================================
  // 2. Normaliza acentos e tenta match exato
  // =====================================================

  const bairroNorm = normalizarTexto(bairro);

  for(const chave of chaves){

    if(normalizarTexto(chave) === bairroNorm){
      return COORDS_BAIRROS[chave];
    }

  }

  // =====================================================
  // 3. Busca por substring de 4+ caracteres
  // Se o bairro digitado contém 4+ chars seguidos
  // de alguma chave conhecida (ou vice-versa), considera match
  // =====================================================

  const MIN = 4;

  for(const chave of chaves){

    const chaveNorm = normalizarTexto(chave);

    // Testa se bairroNorm contém substring de chaveNorm
    for(let i = 0; i <= chaveNorm.length - MIN; i++){

      const sub = chaveNorm.substring(i, i + MIN);

      if(bairroNorm.includes(sub)){
        return COORDS_BAIRROS[chave];
      }

    }

    // Testa se chaveNorm contém substring de bairroNorm
    for(let i = 0; i <= bairroNorm.length - MIN; i++){

      const sub = bairroNorm.substring(i, i + MIN);

      if(chaveNorm.includes(sub)){
        return COORDS_BAIRROS[chave];
      }

    }

  }

  return null;

}

function renderMapa(){

  if(!mapaLeaflet) return;

  const dia    = document.getElementById("diasPills").querySelector(".ativo").dataset.dia;
  const status = document.getElementById("mapaStatus").value;

  let lista = filtrarGlobal(todasOS);
  lista     = filtrarPorStatus(lista, status);
  lista     = filtrarPorDia(lista, dia !== "" ? dia : null);

  // =====================================================
  // REMOVE HEATMAP ANTERIOR
  // =====================================================

  if(heatLayer){
    mapaLeaflet.removeLayer(heatLayer);
    heatLayer = null;
  }

  // =====================================================
  // MONTA PONTOS DO HEATMAP
  // Cada bairro contribui com N pontos (um por OS)
  // para que a intensidade seja proporcional à quantidade
  // =====================================================

  // =====================================================
  // MONTA PONTOS — usa coords exatas do Firestore se
  // disponíveis, senão usa centroide do bairro
  // =====================================================

  const pontos = [];
  let plotados = 0;

  // Agrupa por bairro para fallback de centroide
  const porBairro = {};

  lista.forEach(os => {

    // ===================================================
    // PONTO EXATO — coords geocodificadas
    // ===================================================

    if(os.coords?.lat && os.coords?.lng){

      pontos.push([os.coords.lat, os.coords.lng, 0.8]);
      plotados++;
      return;

    }

    // ===================================================
    // FALLBACK — centroide do bairro
    // ===================================================

    const b = (os.bairro || "").toLowerCase().trim();
    if(!b) return;
    if(!porBairro[b]) porBairro[b] = { qtd:0, original: os.bairro };
    porBairro[b].qtd++;

  });

  // Processa fallbacks de bairro com busca fuzzy
  Object.entries(porBairro).forEach(([bairro, info]) => {

    const coords = encontrarCoordsBairro(bairro);

    if(!coords){
      // Bairro completamente desconhecido — ignora
      return;
    }

    const intensidade = Math.min(1, info.qtd / 10);
    pontos.push([coords[0], coords[1], intensidade]);
    plotados++;

  });



  // =====================================================
  // CRIA HEATMAP
  // =====================================================

  if(pontos.length > 0){

    heatLayer = L.heatLayer(pontos, {
      radius:  35,
      blur:    25,
      maxZoom: 17,
      max:     1.0,
      gradient: {
        0.0: "#3b82f6",
        0.3: "#10b981",
        0.6: "#f59e0b",
        1.0: "#ef4444"
      }
    }).addTo(mapaLeaflet);

  }

  // =====================================================
  // RESUMO
  // =====================================================

  const diasNomes = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const diaTexto  = dia !== "" ? ` · ${diasNomes[Number(dia)]}` : "";
  const stTexto   = { "":"todos os status", aberta:"abertas", execucao:"em execução", concluida:"concluídas" };

  document.getElementById("mapaResumo").innerHTML =
    `<strong>${lista.length}</strong> O.S (${stTexto[status]}${diaTexto}) · <strong>${plotados}</strong> OS mapeadas`;

}

// =========================================================
// POPULAR SELECT DE SETORES NO FILTRO DE MATERIAL
// =========================================================

function popularSelectSetores(){

  const sel = document.getElementById("filtroMatSetor");

  const setoresExistentes = new Set();
  todasOS.forEach(os => {
    const s = resolverSetor(os);
    if(s) setoresExistentes.add(s);
  });

  [...setoresExistentes].sort((a,b) => a-b).forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = `Setor ${s}`;
    sel.appendChild(opt);
  });

}

// =========================================================
// BIND EVENTOS DOS FILTROS
// =========================================================

function bindEventos(){

  // Visão geral
  document.getElementById("filtroGeralPeriodo")
    .addEventListener("change", renderVisaoGeral);

  // Setores
  document.getElementById("filtroSetorStatus")
    .addEventListener("change", renderSetores);
  document.getElementById("filtroSetorPeriodo")
    .addEventListener("change", renderSetores);

  // Materiais
  document.getElementById("filtroMatStatus")
    .addEventListener("change", renderMateriais);
  document.getElementById("filtroMatSetor")
    .addEventListener("change", renderMateriais);

  // Período
  document.getElementById("filtroPeriodoStatus")
    .addEventListener("change", renderPeriodo);
  document.getElementById("filtroPeriodoMeses")
    .addEventListener("change", renderPeriodo);
  document.getElementById("filtroPeriodoDia")
    .addEventListener("change", renderPeriodo);

  // Dias da semana
  document.getElementById("filtroDiaStatus")
    .addEventListener("change", renderDias);
  document.getElementById("filtroDiaMaterial")
    .addEventListener("change", renderDias);

  // Mapa — pills dia
  document.getElementById("diasPills").addEventListener("click", e => {
    const pill = e.target.closest(".pill-dia");
    if(!pill) return;
    document.querySelectorAll(".pill-dia").forEach(p => p.classList.remove("ativo"));
    pill.classList.add("ativo");
    renderMapa();
  });

  // Mapa — status
  document.getElementById("mapaStatus")
    .addEventListener("change", renderMapa);

  // =====================================================
  // FILTRO GLOBAL DE DATA
  // =====================================================

  function aplicarFiltroGlobal(){

    globalDe  = document.getElementById("globalDe")?.value  || "";
    globalAte = document.getElementById("globalAte")?.value || "";

    const info = document.getElementById("globalInfo");

    if(info){
      if(globalDe || globalAte){
        const de  = globalDe  ? globalDe.split("-").reverse().join("/")  : "início";
        const ate = globalAte ? globalAte.split("-").reverse().join("/") : "hoje";
        info.innerHTML = `Filtrando de <strong>${de}</strong> até <strong>${ate}</strong>`;
      } else {
        info.innerText = "Sem filtro de data — exibindo todo o período";
      }
    }

    renderVisaoGeral();
    renderSetores();
    renderMateriais();
    renderPeriodo();
    renderDias();
    renderMapa();

  }

  // =====================================================
  // DATE RANGE PICKER
  // =====================================================

  const dateRangeBtn      = document.getElementById("dateRangeBtn");
  const dateRangeDropdown = document.getElementById("dateRangeDropdown");
  const btnAplicarRange   = document.getElementById("btnAplicarRange");
  const btnLimparData     = document.getElementById("btnLimparData");

  if(dateRangeBtn){

    dateRangeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dateRangeDropdown.classList.toggle("show");
      dateRangeBtn.classList.toggle("ativo");
    });

    document.addEventListener("click", (e) => {
      if(!document.getElementById("dateRangeWrap")?.contains(e.target)){
        dateRangeDropdown?.classList.remove("show");
        dateRangeBtn.classList.remove("ativo");
      }
    });

  }

  function renderTudo(){
    renderVisaoGeral();
    renderSetores();
    renderMateriais();
    renderPeriodo();
    renderDias();
    renderMapa();
  }

  btnAplicarRange?.addEventListener("click", () => {
    globalDe  = document.getElementById("globalDe")?.value  || "";
    globalAte = document.getElementById("globalAte")?.value || "";
    if(globalDe || globalAte){
      const de  = globalDe  ? globalDe.split("-").reverse().join("/")  : "início";
      const ate = globalAte ? globalAte.split("-").reverse().join("/") : "hoje";
      if(dateRangeBtn) dateRangeBtn.innerHTML = `📅 ${de} → ${ate}`;
      const info = document.getElementById("globalInfo");
      if(info) info.innerHTML = `Filtrando de <strong>${de}</strong> até <strong>${ate}</strong>`;
    }
    dateRangeDropdown?.classList.remove("show");
    dateRangeBtn?.classList.remove("ativo");
    renderTudo();
  });

  btnLimparData?.addEventListener("click", () => {
    document.getElementById("globalDe").value  = "";
    document.getElementById("globalAte").value = "";
    globalDe = ""; globalAte = "";
    if(dateRangeBtn) dateRangeBtn.innerHTML = "📅 Selecionar período";
    dateRangeBtn?.classList.remove("ativo");
    const info = document.getElementById("globalInfo");
    if(info) info.innerText = "Sem filtro de data — exibindo todo o período";
    renderTudo();
  });

}

// =========================================================
// AGUARDAR USUÁRIO LOGADO
// =========================================================

function esperarUsuario(){

  return new Promise((resolve) => {

    if(window.usuarioLogado){
      resolve(window.usuarioLogado);
      return;
    }

    const iv = setInterval(() => {

      if(window.usuarioLogado){
        clearInterval(iv);
        resolve(window.usuarioLogado);
      }

    }, 100);

  });

}

// =========================================================
// INIT
// =========================================================

async function init(){

  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingGif     = document.getElementById("loadingGif");
  const loadingText    = document.getElementById("loadingText");

  loadingOverlay.classList.add("show");
  loadingGif.src        = "img/atualizando.gif";
  loadingText.innerText = "Carregando dados do banco...";

  await esperarUsuario();

  try {

    const [snapOS] = await Promise.all([
      getDocs(collection(db, "os")),
      carregarMapaSetores()
    ]);

    todasOS = [];
    snapOS.forEach(d => todasOS.push({ id: d.id, ...d.data() }));

    loadingOverlay.classList.remove("show");

    renderVisaoGeral();
    renderSetores();
    popularSelectSetores();
    renderMateriais();
    renderPeriodo();
    renderDias();

    bindEventos();

    setTimeout(() => {
      inicializarMapa();
      renderMapa();
    }, 300);

    document.getElementById("heroMeta").innerText =
      `Última atualização: ${new Date().toLocaleString("pt-BR")} · ${todasOS.length} O.S no banco`;

  } catch(err){

    console.error("BI erro:", err);
    loadingGif.src        = "img/erro.gif";
    loadingText.innerText = "Erro ao carregar dados.";
    setTimeout(() => loadingOverlay.classList.remove("show"), 3000);

  }

}

await init();

console.log("BI carregado.");
