// =========================================================
// LAUDO PDF
// PAVI OS
// =========================================================

// =========================================================
// GERAR PDF — LAUDO + ANEXOS MESCLADOS
// =========================================================

export async function gerarPDF({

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

}){

  try{

    // =====================================================
    // PDF AREA
    // =====================================================

    const pdfArea =
      document.getElementById(
        "pdfArea"
      );

    // =====================================================
    // ELEMENTOS PDF
    // =====================================================

    const pdfNumero =
      document.getElementById("pdfNumero");

    const pdfStatus =
      document.getElementById("pdfStatus");

    const pdfNome =
      document.getElementById("pdfNome");

    const pdfTelefone =
      document.getElementById("pdfTelefone");

    const pdfEndereco =
      document.getElementById("pdfEndereco");

    const pdfBairro =
      document.getElementById("pdfBairro");

    const pdfMaterial =
      document.getElementById("pdfMaterial");

    const pdfObservacao =
      document.getElementById("pdfObservacao");

    const pdfTimeline =
      document.getElementById("pdfTimeline");

    const pdfAnexos =
      document.getElementById("pdfAnexos");

    // =====================================================
    // PREENCHER DADOS
    // =====================================================

    pdfNumero.innerText =
      osNumero.innerText || "-";

    pdfStatus.innerText =
      osStatus.innerText || "-";

    pdfNome.innerText =
      osNome.innerText || "-";

    pdfTelefone.innerText =
      osTelefone.innerText || "-";

    pdfEndereco.innerText =
      osEndereco.innerText || "-";

    pdfBairro.innerText =
      osBairro.innerText || "-";

    pdfMaterial.innerText =
      osMaterial.innerText || "-";

    pdfObservacao.innerText =
      observacaoColeta.value || "-";

    // =====================================================
    // DATA DE FINALIZAÇÃO
    // =====================================================

    const pdfDataColeta =
      document.getElementById("pdfDataColeta");

    if(pdfDataColeta){

      const dataVal = dataColeta?.value || "";

      if(dataVal){

        const [ano, mes, dia] =
          dataVal.split("-");

        pdfDataColeta.innerText =
          `${dia}/${mes}/${ano}`;

      } else {

        pdfDataColeta.innerText = "-";

      }

    }

    // =====================================================
    // HISTÓRICO
    // =====================================================

    const timelineContainer =
      document.getElementById(
        "timelineContainer"
      );

    if(timelineContainer){

      pdfTimeline.innerHTML =
        timelineContainer.innerHTML;

    }

    // =====================================================
    // ANEXOS
    // =====================================================

    pdfAnexos.innerHTML =
      anexosLista.innerHTML || "-";

    // =====================================================
    // ESPERA RENDER
    // =====================================================

    await new Promise(resolve =>
      setTimeout(resolve, 300)
    );

    // =====================================================
    // MOSTRAR PDF AREA
    // =====================================================

    pdfArea.classList.remove("pdf-hidden");
    pdfArea.classList.add("pdf-visible");

    await new Promise(resolve =>
      setTimeout(resolve, 500)
    );

    // =====================================================
    // GERAR LAUDO EM MEMÓRIA (SEM SALVAR)
    // =====================================================

    const opt = {

      margin: 0.5,

      image: {
        type: "jpeg",
        quality: 1
      },

      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false
      },

      jsPDF: {
        unit: "in",
        format: "a4",
        orientation: "portrait"
      }

    };

    const laudoBlob =
      await html2pdf()
        .set(opt)
        .from(pdfArea)
        .outputPdf("blob");

    // =====================================================
    // ESCONDER PDF AREA
    // =====================================================

    pdfArea.classList.remove("pdf-visible");
    pdfArea.classList.add("pdf-hidden");

    // =====================================================
    // SE NÃO TEM ANEXOS — SALVA SÓ O LAUDO
    // =====================================================

    const listaAnexos =
      Array.isArray(anexosExistentes)
        ? anexosExistentes.filter(a => a.url)
        : [];

    if(listaAnexos.length === 0){

      const url =
        URL.createObjectURL(laudoBlob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download = `laudo-${osId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() =>
        URL.revokeObjectURL(url),
        1000
      );

      return;

    }

    // =====================================================
    // MESCLAR COM PDF-LIB
    // =====================================================

    const { PDFDocument } = PDFLib;

    const docFinal =
      await PDFDocument.create();

    // =====================================================
    // ADICIONA LAUDO
    // =====================================================

    const laudoArrayBuffer =
      await laudoBlob.arrayBuffer();

    const laudoDoc =
      await PDFDocument.load(
        laudoArrayBuffer,
        { ignoreEncryption: true }
      );

    const laudoPaginas =
      await docFinal.copyPages(
        laudoDoc,
        laudoDoc.getPageIndices()
      );

    laudoPaginas.forEach(p =>
      docFinal.addPage(p)
    );

    // =====================================================
    // ADICIONA CADA ANEXO
    // =====================================================

    for(const anexo of listaAnexos){

      try {

        const response =
          await fetch(anexo.url);

        if(!response.ok){
          console.warn(
            `Anexo não carregado: ${anexo.nome}`
          );
          continue;
        }

        const anexoBuffer =
          await response.arrayBuffer();

        const anexoDoc =
          await PDFDocument.load(
            anexoBuffer,
            { ignoreEncryption: true }
          );

        const anexoPaginas =
          await docFinal.copyPages(
            anexoDoc,
            anexoDoc.getPageIndices()
          );

        anexoPaginas.forEach(p =>
          docFinal.addPage(p)
        );

      } catch(err){

        console.warn(
          `Erro ao carregar anexo "${anexo.nome}":`,
          err
        );

      }

    }

    // =====================================================
    // SALVA PDF MESCLADO
    // =====================================================

    const pdfBytes =
      await docFinal.save();

    const blob =
      new Blob(
        [pdfBytes],
        { type: "application/pdf" }
      );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download = `laudo-${osId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() =>
      URL.revokeObjectURL(url),
      1000
    );

  } catch(error){

    console.error("Erro PDF:", error);

    alert("Erro ao gerar PDF.");

  }

}
