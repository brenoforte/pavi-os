// =========================================================
// HISTÓRICO OPERACIONAL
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
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// REGISTRAR HISTÓRICO
// =========================================================

export async function registrarHistorico({

  osId,
  tipo,
  texto,
  usuario

}){

  try {

    // =====================================================
    // VALIDAÇÃO
    // =====================================================

    if(!osId){

      console.error(
        "osId não informado."
      );

      return;

    }

    // =====================================================
    // REF
    // =====================================================

    const historicoRef =
      collection(
        db,
        "os",
        osId,
        "historico"
      );

    // =====================================================
    // ADD
    // =====================================================

    await addDoc(historicoRef, {

      tipo:
        tipo || "evento",

      texto:
        texto || "",

      usuario:
        usuario || "Sistema",

      createdAt:
        serverTimestamp()

    });

    console.log(
      "Histórico registrado."
    );

  } catch (error) {

    console.error(
      "Erro ao registrar histórico:",
      error
    );

  }

}

// =========================================================
// CARREGAR HISTÓRICO
// =========================================================

export function carregarHistorico(osId){

  try {

    // =====================================================
    // CONTAINER
    // =====================================================

    const timelineContainer =
      document.getElementById(
        "timelineContainer"
      );

    // =====================================================
    // VALIDAÇÕES
    // =====================================================

    if(!timelineContainer){

      console.error(
        "timelineContainer não encontrado."
      );

      return;

    }

    if(!osId){

      console.error(
        "osId não informado."
      );

      return;

    }

    // =====================================================
    // REF
    // =====================================================

    const historicoRef =
      collection(
        db,
        "os",
        osId,
        "historico"
      );

    // =====================================================
    // QUERY
    // =====================================================

    const q =
      query(
        historicoRef,
        orderBy(
          "createdAt",
          "desc"
        )
      );

    // =====================================================
    // REALTIME
    // =====================================================

    onSnapshot(q, (snapshot) => {

      // ===================================================
      // LIMPA
      // ===================================================

      timelineContainer.innerHTML = "";

      // ===================================================
      // VAZIO
      // ===================================================

      if(snapshot.empty){

        timelineContainer.innerHTML = `

          <div class="timeline-item">

            <div class="timeline-text">

              Nenhum histórico operacional encontrado.

            </div>

          </div>

        `;

        return;

      }

      // ===================================================
      // LOOP
      // ===================================================

      // ===================================================
      // ROLE DO USUÁRIO LOGADO
      // Para cliente: exibe apenas abertura e finalização
      // Para admin: exibe tudo
      // ===================================================

      const isAdmin =
        window.usuarioLogado?.role === "admin";

      // ===================================================
      // COLETA ITEMS EM ARRAY PARA FILTRAR
      // ===================================================

      const todosItens = [];

      snapshot.forEach((docItem) => {
        todosItens.push(docItem.data());
      });

      // ===================================================
      // FILTRA PARA CLIENTE
      // snapshot vem desc → o último é o mais antigo (abertura)
      // ===================================================

      // Admin: só as 2 últimas entradas
      // Cliente: só abertura e finalização
      const itensVisiveis = isAdmin
        ? todosItens.slice(0, 2)
        : todosItens.filter((data, idx) => {

            const ehFinalizacao =
              data.tipo === "finalizacao";

            const ehAbertura =
              idx === todosItens.length - 1;

            return ehFinalizacao || ehAbertura;

          });

      // ===================================================
      // LOOP
      // ===================================================

      itensVisiveis.forEach((data) => {

        // ================================================
        // ÍCONE POR TIPO
        // ================================================

        const icones = {
          finalizacao: "✅",
          edicao:      "✏️",
          comentario:  "💬",
          anexo:       "📎",
          status:      "🔄",
          evento:      "📋"
        };

        const icone =
          icones[data.tipo] ||
          icones.evento;

        // ================================================
        // DATA
        // ================================================

        let dataFormatada =
          "--/--/----";

        let horaFormatada =
          "--:--";

        if(data.createdAt){

          const dataObj =
            data.createdAt.toDate();

          dataFormatada =
            dataObj.toLocaleDateString(
              "pt-BR"
            );

          horaFormatada =
            dataObj.toLocaleTimeString(
              "pt-BR",
              {
                hour: "2-digit",
                minute: "2-digit"
              }
            );

        }

        // ================================================
        // ITEM
        // ================================================

        const item =
          document.createElement("div");

        item.className =
          "timeline-item";

        item.innerHTML = `

          <div class="timeline-tipo-icon">
            ${icone}
          </div>

          <div class="timeline-corpo">

            <div class="timeline-date">
              ${dataFormatada} • ${horaFormatada}
            </div>

            <div class="timeline-usuario">
              ${data.usuario || "Sistema"}
            </div>

            <div class="timeline-text">
              ${data.texto || ""}
            </div>

          </div>

        `;

        timelineContainer.appendChild(
          item
        );

      });

    });

  } catch (error) {

    console.error(
      "Erro ao carregar histórico:",
      error
    );

  }

}