// =========================================================
// HISTÓRICO GLOBAL
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE
// =========================================================

import {
  db
}
from "./firebase-config.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  collection,
  getDocs,
  query,
  orderBy,
  onSnapshot
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// ELEMENTOS
// =========================================================

const searchInput =
  document.getElementById(
    "searchInput"
  );

const searchBtn =
  document.getElementById(
    "searchBtn"
  );

const osList =
  document.getElementById(
    "osList"
  );

const timelineContainer =
  document.getElementById(
    "timelineContainer"
  );

// =========================================================
// STATE
// =========================================================

let todasOS = [];

let unsubscribeTimeline =
  null;

// =========================================================
// STATUS
// =========================================================

function getStatusLabel(status){

  switch(status){

    case "aberta":
      return "Aberta";

    case "execucao":
      return "Em execução";

    case "concluida":
      return "Concluída";

    default:
      return "Aberta";

  }

}

// =========================================================
// STATUS COLOR
// =========================================================

function getStatusColor(status){

  switch(status){

    case "aberta":

      return {
        background:"#dbeafe",
        color:"#1e40af"
      };

    case "execucao":

      return {
        background:"#fef3c7",
        color:"#92400e"
      };

    case "concluida":

      return {
        background:"#dcfce7",
        color:"#166534"
      };

    default:

      return {
        background:"#e2e8f0",
        color:"#334155"
      };

  }

}

// =========================================================
// CARREGAR OS
// =========================================================

async function carregarOS(){

  try {

    osList.innerHTML = `

      <div
        style="
          padding:20px;
          text-align:center;
          color:#64748b;
          font-size:13px;
        "
      >

        Carregando ordens de serviço...

      </div>

    `;

    const osRef =
      collection(
        db,
        "os"
      );

    const snapshot =
      await getDocs(osRef);

    todasOS = [];

    snapshot.forEach((docItem) => {

      todasOS.push({

        id:
          docItem.id,

        ...docItem.data()

      });

    });

    renderizarOS(todasOS);

  } catch (error) {

    console.error(error);

    osList.innerHTML = `

      <div
        style="
          padding:20px;
          text-align:center;
          color:#ef4444;
          font-size:13px;
        "
      >

        Erro ao carregar ordens de serviço.

      </div>

    `;

  }

}

// =========================================================
// RENDERIZAR OS
// =========================================================

function renderizarOS(lista){

  osList.innerHTML = "";

  // =======================================================
  // VAZIO
  // =======================================================

  if(lista.length === 0){

    osList.innerHTML = `

      <div
        style="
          padding:20px;
          text-align:center;
          color:#64748b;
          font-size:13px;
        "
      >

        Nenhuma O.S encontrada.

      </div>

    `;

    return;

  }

  // =======================================================
  // LOOP
  // =======================================================

  lista.forEach((os) => {

    const item =
      document.createElement("div");

    item.className =
      "os-item";

    // =====================================================
    // STATUS
    // =====================================================

    const statusStyle =
      getStatusColor(os.status);

    item.innerHTML = `

      <div class="os-header">

        <div class="os-number">

          O.S ${os.numeroOS || "-"}

        </div>

        <div
          class="os-status"
          style="
            background:${statusStyle.background};
            color:${statusStyle.color};
          "
        >

          ${getStatusLabel(os.status)}

        </div>

      </div>

      <div class="os-name">

        ${os.nome || "-"}

      </div>

      <div class="os-address">

        ${os.bairro || "-"}
        •
        ${os.endereco || "-"}

      </div>

    `;

    // =====================================================
    // CLICK
    // =====================================================

    item.addEventListener(
      "click",
      async () => {

        document
          .querySelectorAll(".os-item")
          .forEach(card => {

            card.classList.remove(
              "active"
            );

          });

        item.classList.add(
          "active"
        );

        carregarTimeline(os.id);

      }
    );

    osList.appendChild(item);

  });

}

// =========================================================
// CARREGAR TIMELINE
// =========================================================

function carregarTimeline(osId){

  try {

    // =====================================================
    // LIMPA LISTENER ANTIGO
    // =====================================================

    if(unsubscribeTimeline){

      unsubscribeTimeline();

    }

    // =====================================================
    // LOADING
    // =====================================================

    timelineContainer.innerHTML = `

      <div class="empty">

        <div class="empty-icon">
          ⏳
        </div>

        <h3>
          Carregando histórico
        </h3>

      </div>

    `;

    // =====================================================
    // HISTÓRICO REF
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

    unsubscribeTimeline =
      onSnapshot(q, (snapshot) => {

        timelineContainer.innerHTML = "";

        // =================================================
        // VAZIO
        // =================================================

        if(snapshot.empty){

          timelineContainer.innerHTML = `

            <div class="empty">

              <div class="empty-icon">
                🕘
              </div>

              <h3>
                Nenhum histórico encontrado
              </h3>

              <p>
                Esta ordem de serviço ainda
                não possui eventos registrados.
              </p>

            </div>

          `;

          return;

        }

        // =================================================
        // LOOP
        // =================================================

        snapshot.forEach((docItem) => {

          const data =
            docItem.data();

          // ===============================================
          // DATA
          // ===============================================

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
                  hour:"2-digit",
                  minute:"2-digit"
                }
              );

          }

          // ===============================================
          // ITEM
          // ===============================================

          const item =
            document.createElement("div");

          item.className =
            "timeline-item";

          item.innerHTML = `

            <div class="timeline-dot"></div>

            <div class="timeline-date">

              ${dataFormatada}
              •
              ${horaFormatada}

            </div>

            <div class="timeline-text">

              <strong>
                ${data.usuario || "Sistema"}
              </strong>

              •

              ${data.texto || "-"}

            </div>

          `;

          timelineContainer.appendChild(
            item
          );

        });

      });

  } catch (error) {

    console.error(error);

    timelineContainer.innerHTML = `

      <div class="empty">

        <div class="empty-icon">
          ⚠️
        </div>

        <h3>
          Erro ao carregar histórico
        </h3>

        <p>
          Ocorreu um problema ao consultar
          os eventos operacionais.
        </p>

      </div>

    `;

  }

}

// =========================================================
// BUSCA
// =========================================================

function buscarOS(){

  const termo =
    searchInput.value
      .toLowerCase()
      .trim();

  // =======================================================
  // SEM FILTRO
  // =======================================================

  if(!termo){

    renderizarOS(todasOS);

    return;

  }

  // =======================================================
  // FILTRO
  // =======================================================

  const filtradas =
    todasOS.filter((os) => {

      const numero =
        String(
          os.numeroOS || ""
        ).toLowerCase();

      const nome =
        String(
          os.nome || ""
        ).toLowerCase();

      const bairro =
        String(
          os.bairro || ""
        ).toLowerCase();

      const endereco =
        String(
          os.endereco || ""
        ).toLowerCase();

      return (

        numero.includes(termo) ||
        nome.includes(termo) ||
        bairro.includes(termo) ||
        endereco.includes(termo)

      );

    });

  renderizarOS(filtradas);

}

// =========================================================
// EVENTOS
// =========================================================

searchBtn.addEventListener(
  "click",
  buscarOS
);

searchInput.addEventListener(
  "input",
  buscarOS
);

// =========================================================
// INIT
// =========================================================

await carregarOS();

console.log(
  "Histórico operacional realtime carregado."
);