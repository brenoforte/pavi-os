// =========================================================
// GEOCODIFICAR OS
// PAVI OS — migração de coordenadas via Nominatim
// =========================================================

import { db }
from "./firebase-config.js";

import {
  collection,
  getDocs,
  doc,
  updateDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const btnIniciar     = document.getElementById("btnIniciar");
const cardProgresso  = document.getElementById("cardProgresso");
const progressBar    = document.getElementById("progressBar");
const progressTexto  = document.getElementById("progressTexto");
const logContainer   = document.getElementById("logContainer");
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingGif     = document.getElementById("loadingGif");
const loadingText    = document.getElementById("loadingText");

// =========================================================
// AGUARDAR USUÁRIO
// =========================================================

function esperarUsuario(){
  return new Promise(resolve => {
    const iv = setInterval(() => {
      if(window.usuarioLogado){
        clearInterval(iv);
        resolve(window.usuarioLogado);
      }
    }, 100);
  });
}

// =========================================================
// GEOCODIFICAR — NOMINATIM COM CASCATA
// =========================================================

// =========================================================
// LIMPAR ENDEREÇO
// Remove complementos e informações que confundem a Nominatim
// =========================================================

function limparEndereco(endereco){

  if(!endereco) return "";

  return endereco
    // Remove número de apartamento/casa após vírgula
    .replace(/,.*$/i, "")
    // Remove complementos comuns
    .replace(/(apto?|apartamento|casa|bloco|bl|sala|andar|lote|lt|quadra|qd|conj|conjunto|próximo|proximo|em frente|defronte|esquina|s\/n|sn).*/gi, "")
    // Remove parênteses e seu conteúdo
    .replace(/\(.*?\)/g, "")
    // Remove múltiplos espaços
    .replace(/\s+/g, " ")
    .trim();

}

// =========================================================
// EXTRAIR RUA — sem número
// =========================================================

function extrairRua(endereco){

  if(!endereco) return "";

  return endereco
    // Remove número no início (ex: "123" ou no meio "Rua X, 123")
    .replace(/,?\s*\d+\s*(-\s*\d+)?/g, "")
    .replace(/\s+/g, " ")
    .trim();

}

// =========================================================
// BUSCA NA NOMINATIM
// =========================================================

async function buscarNominatim(texto){

  if(!texto) return null;

  const query = encodeURIComponent(texto);

  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${query}&format=json&limit=1&countrycodes=br` +
    `&viewbox=-49.5,-25.7,-49.3,-25.5&bounded=0`;

  const resp = await fetch(url, {
    headers: {
      "Accept-Language": "pt-BR",
      "User-Agent":      "PAVI-OS/1.0 (sistema municipal Araucária-PR)"
    }
  });

  if(!resp.ok) throw new Error(`HTTP ${resp.status}`);

  const data = await resp.json();

  if(!data || data.length === 0) return null;

  return {
    lat:    parseFloat(data[0].lat),
    lng:    parseFloat(data[0].lon),
    nivel:  data[0].type || "unknown",
    nome:   data[0].display_name
  };

}

// =========================================================
// GEOCODIFICAR — ESTRATÉGIA EM CASCATA
// Nível 1: endereço completo limpo + bairro + cidade
// Nível 2: rua sem número + bairro + cidade
// Nível 3: somente rua + cidade
// Nível 4: somente bairro + cidade
// =========================================================

async function geocodificar(endereco, bairro){

  const enderecoLimpo = limparEndereco(endereco);
  const ruaSemNumero  = extrairRua(enderecoLimpo);
  const cidade        = "Araucária, Paraná, Brasil";
  const bairroLimpo   = (bairro || "").trim();

  // =====================================================
  // NÍVEL 1 — endereço completo + bairro
  // =====================================================

  if(enderecoLimpo && bairroLimpo){

    const res = await buscarNominatim(
      `${enderecoLimpo}, ${bairroLimpo}, ${cidade}`
    );

    if(res) return { lat: res.lat, lng: res.lng, nivel: 1 };

    await sleep(1100);

  }

  // =====================================================
  // NÍVEL 2 — rua sem número + bairro
  // =====================================================

  if(ruaSemNumero && bairroLimpo && ruaSemNumero !== enderecoLimpo){

    const res = await buscarNominatim(
      `${ruaSemNumero}, ${bairroLimpo}, ${cidade}`
    );

    if(res) return { lat: res.lat, lng: res.lng, nivel: 2 };

    await sleep(1100);

  }

  // =====================================================
  // NÍVEL 3 — somente rua + cidade
  // =====================================================

  if(ruaSemNumero){

    const res = await buscarNominatim(
      `${ruaSemNumero}, ${cidade}`
    );

    if(res) return { lat: res.lat, lng: res.lng, nivel: 3 };

    await sleep(1100);

  }

  // =====================================================
  // NÍVEL 4 — somente bairro
  // =====================================================

  if(bairroLimpo){

    const res = await buscarNominatim(
      `${bairroLimpo}, ${cidade}`
    );

    if(res) return { lat: res.lat, lng: res.lng, nivel: 4 };

  }

  return null;

}

// =========================================================
// SLEEP — respeitar 1 req/s da Nominatim
// =========================================================

function sleep(ms){
  return new Promise(resolve => setTimeout(resolve, ms));
}

// =========================================================
// LOG
// =========================================================

function log(msg, tipo = "info"){

  const item = document.createElement("div");
  item.className = `log-item ${tipo}`;

  const icones = {
    sucesso: "✅",
    erro:    "❌",
    aviso:   "⚠️",
    info:    "ℹ️",
    resumo:  "🎉"
  };

  item.innerHTML = `
    <span>${icones[tipo] || "ℹ️"}</span>
    <span>${msg}</span>
  `;

  logContainer.appendChild(item);
  logContainer.scrollTop = logContainer.scrollHeight;

}

// =========================================================
// CARREGAR STATS
// =========================================================

async function carregarStats(){

  loadingOverlay.classList.add("show");
  loadingGif.src        = "img/atualizando.gif";
  loadingText.innerText = "Verificando O.S...";

  await esperarUsuario();

  const snap = await getDocs(collection(db, "os"));

  let total = 0, comCoords = 0, semCoords = 0;

  snap.forEach(d => {
    total++;
    if(d.data().coords) comCoords++;
    else semCoords++;
  });

  document.getElementById("statTotal").innerText    = total;
  document.getElementById("statComCoords").innerText = comCoords;
  document.getElementById("statSemCoords").innerText = semCoords;

  loadingOverlay.classList.remove("show");

  if(semCoords === 0){
    btnIniciar.disabled    = true;
    btnIniciar.innerText   = "✅ Todas as O.S já possuem coordenadas";
  }

}

// =========================================================
// INICIAR GEOCODIFICAÇÃO
// =========================================================

btnIniciar.addEventListener("click", async () => {

  btnIniciar.disabled = true;

  cardProgresso.style.display = "block";
  cardProgresso.scrollIntoView({ behavior:"smooth", block:"start" });

  const snap = await getDocs(collection(db, "os"));

  const pendentes = [];

  snap.forEach(d => {
    const data = d.data();
    if(!data.coords){
      pendentes.push({ id: d.id, ...data });
    }
  });

  if(pendentes.length === 0){
    log("Nenhuma O.S pendente.", "aviso");
    return;
  }

  log(`${pendentes.length} O.S para geocodificar. Iniciando...`, "info");

  let sucesso = 0, falha = 0, idx = 0;

  for(const os of pendentes){

    idx++;

    const pct = Math.round((idx / pendentes.length) * 100);
    progressBar.style.width = `${pct}%`;
    progressTexto.innerText =
      `${idx} / ${pendentes.length} — ${pct}% concluído`;

    const enderecoCompleto =
      [os.endereco, os.bairro]
        .filter(Boolean)
        .join(", ");

    if(!enderecoCompleto){
      log(`O.S #${os.numeroOS} — sem endereço, pulada`, "aviso");
      falha++;
      continue;
    }

    try {

      const coords = await geocodificar(
        os.endereco || "",
        os.bairro   || ""
      );

      if(!coords){
        log(`O.S #${os.numeroOS} (${enderecoCompleto}) — não encontrada`, "aviso");
        falha++;
      } else {

        await updateDoc(doc(db, "os", os.id), { coords });

        const nivelTexto = {
          1: "endereço completo",
          2: "rua sem número",
          3: "somente rua",
          4: "centroide do bairro"
        };

        log(
          `O.S #${os.numeroOS} → ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} ` +
          `(via ${nivelTexto[coords.nivel] || "?"})`,
          coords.nivel <= 2 ? "sucesso" : "aviso"
        );

        sucesso++;

      }

    } catch(err){

      log(`O.S #${os.numeroOS} — erro: ${err.message}`, "erro");
      falha++;

    }

    // =====================================================
    // PAUSA ENTRE O.S — a função geocodificar já
    // faz sleep entre tentativas de nível
    // =====================================================

    await sleep(300);

  }

  // =====================================================
  // RESUMO FINAL
  // =====================================================

  progressBar.style.width = "100%";
  progressBar.style.background = "#059669";

  log(
    `Concluído! ✅ ${sucesso} geocodificadas · ⚠️ ${falha} não encontradas`,
    "resumo"
  );

  // Atualiza stats
  document.getElementById("statComCoords").innerText =
    parseInt(document.getElementById("statComCoords").innerText) + sucesso;
  document.getElementById("statSemCoords").innerText =
    Math.max(0, parseInt(document.getElementById("statSemCoords").innerText) - sucesso);

  btnIniciar.disabled  = false;
  btnIniciar.innerText = "🔄 Rodar novamente";

});

// =========================================================
// INIT
// =========================================================

await carregarStats();

console.log("Geocodificar OS carregado.");
