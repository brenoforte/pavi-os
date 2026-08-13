// =========================================================
// COMPONENTS
// PAVI OS
// =========================================================

// =========================================================
// LOAD COMPONENT
// =========================================================

export async function loadComponent(
  elementId,
  file
){

  try {

    // =====================================================
    // ELEMENTO
    // =====================================================

    const element =
      document.getElementById(elementId);

    // =====================================================
    // NÃO ENCONTRADO
    // =====================================================

    if(!element){

      console.error(
        `Elemento "${elementId}" não encontrado.`
      );

      return;

    }

    // =====================================================
    // FETCH
    // =====================================================

    const response =
      await fetch(file);

    // =====================================================
    // ERRO FETCH
    // =====================================================

    if(!response.ok){

      throw new Error(
        `Erro ao carregar componente: ${file}`
      );

    }

    // =====================================================
    // HTML
    // =====================================================

    const html =
      await response.text();

    // =====================================================
    // RENDERIZA
    // =====================================================

    element.innerHTML =
      html;

    // =====================================================
    // LOG
    // =====================================================

    console.log(
      `Componente carregado: ${file}`
    );

  } catch (error) {

    console.error(
      "Erro ao carregar componente:",
      error
    );

  }

}

// =========================================================
// LOAD MÚLTIPLOS COMPONENTES
// =========================================================

export async function loadComponents(
  components
){

  try {

    const promises =
      components.map(component =>

        loadComponent(
          component.elementId,
          component.file
        )

      );

    await Promise.all(promises);

    console.log(
      "Todos os componentes foram carregados."
    );

  } catch (error) {

    console.error(
      "Erro ao carregar componentes:",
      error
    );

  }

}