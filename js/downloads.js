// =========================================================
// DOWNLOADS
// =========================================================
console.log("DOWNLOADS NOVO CARREGADO");
// =========================================================
// RENDER DOWNLOADS
// =========================================================

export function renderDownloads({

  anexos,

  anexosLista,

  pdfAnexos

}){

  // =======================================================
  // EMPTY
  // =======================================================

  if(
    !anexos ||
    anexos.length === 0
  ){

    anexosLista.innerHTML = `

      <span
        style="
          color:#94a3b8;
          font-size:13px;
        "
      >

        Nenhum anexo enviado.

      </span>

    `;

    pdfAnexos.innerHTML = "";

    return;

  }

  // =======================================================
  // CLEAR
  // =======================================================

  anexosLista.innerHTML = "";

  pdfAnexos.innerHTML = "";

  // =======================================================
  // LOOP
  // =======================================================

  anexos.forEach((anexo) => {

    // =====================================================
    // WRAPPER
    // =====================================================

    const wrapper =
      document.createElement("div");

    wrapper.style.marginBottom =
      "14px";

    // =====================================================
    // BUTTON DOWNLOAD
    // =====================================================

    const button =
      document.createElement("button");

    button.type =
      "button";

    button.innerHTML = `

      📄 ${anexo.nome}

    `;

    button.style.width =
      "100%";

    button.style.display =
      "flex";

    button.style.alignItems =
      "center";

    button.style.gap =
      "10px";

    button.style.padding =
      "12px 14px";

    button.style.border =
      "1px solid #e2e8f0";

    button.style.borderRadius =
      "10px";

    button.style.background =
      "#ffffff";

    button.style.color =
      "#0f172a";

    button.style.fontSize =
      "14px";

    button.style.fontWeight =
      "600";

    button.style.cursor =
      "pointer";

    button.style.transition =
      "0.2s";

    button.style.textAlign =
      "left";

    // =====================================================
    // HOVER
    // =====================================================

    button.addEventListener(
      "mouseenter",
      () => {

        button.style.background =
          "#f8fafc";

        button.style.borderColor =
          "#cbd5e1";

      }
    );

    button.addEventListener(
      "mouseleave",
      () => {

        button.style.background =
          "#ffffff";

        button.style.borderColor =
          "#e2e8f0";

      }
    );

    // =====================================================
    // DOWNLOAD
    // =====================================================

    button.addEventListener(
      "click",
      () => {

        try{

          window.open(
            anexo.url,
            "_blank"
          );

        }catch(error){

          console.error(error);

          alert(
            "Erro ao abrir anexo."
          );

        }

      }
    );

    // =====================================================
    // APPEND
    // =====================================================

    wrapper.appendChild(
      button
    );

    anexosLista.appendChild(
      wrapper
    );

    // =====================================================
    // PDF LAUDO
    // =====================================================

    const pdfItem =
      document.createElement("div");

    pdfItem.style.marginBottom =
      "10px";

    pdfItem.style.padding =
      "10px";

    pdfItem.style.border =
      "1px solid #cbd5e1";

    pdfItem.style.borderRadius =
      "8px";

    pdfItem.style.background =
      "#ffffff";

    pdfItem.style.fontSize =
      "13px";

    pdfItem.style.fontWeight =
      "600";

    pdfItem.innerHTML = `

      📄 ${anexo.nome}

    `;

    pdfAnexos.appendChild(
      pdfItem
    );

  });

}