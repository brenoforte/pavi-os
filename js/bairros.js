// =========================================================
// BAIRROS
// PAVI OS
// Módulo compartilhado — lista + normalização Levenshtein
// =========================================================

// =========================================================
// LISTA DE BAIRROS CONHECIDOS
// =========================================================

export const BAIRROS_CONHECIDOS = [

  // =======================================================
  // BAIRROS URBANOS
  // =======================================================

  "Barigui",
  "Boqueirão",
  "Cachoeira",
  "Campina da Barra",
  "Capela Velha",
  "Centro",
  "Chapada",
  "Costeira",
  "Estação",
  "Fazenda Velha",
  "Iguaçu",
  "Passaúna",
  "Porto das Laranjeiras",
  "Sabiá",
  "São Miguel",
  "Thomaz Coelho",
  "Tietê",
  "Tindiquera",
  "Vila Nova",

  // =======================================================
  // DISTRITOS E LOCALIDADES
  // =======================================================

  "Guajuvira",
  "Campestrinho",
  "Capinzal",
  "Colônia Cristina",
  "Área Rural de Araucária",

  // =======================================================
  // COMUNIDADES RURAIS
  // =======================================================

  "Mato Dentro",
  "Palmital",
  "Roça Nova",
  "Rio Verde",
  "Lagoa Grande",
  "Espigão Alto",
  "Faxinal",
  "Botiatuva",
  "Campina das Pedras",
  "Formigueiro"

];

// =========================================================
// NORMALIZAR TEXTO
// Remove acentos, lowercase, trim
// =========================================================

export function normalizarTexto(texto){

  return texto
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

}

// =========================================================
// LEVENSHTEIN
// Calcula distância de edição entre duas strings
// =========================================================

export function levenshtein(a, b){

  const m = a.length;
  const n = b.length;

  const dp = Array.from(
    { length: m + 1 },
    (_, i) => Array.from(
      { length: n + 1 },
      (_, j) => (i === 0 ? j : j === 0 ? i : 0)
    )
  );

  for(let i = 1; i <= m; i++){

    for(let j = 1; j <= n; j++){

      if(a[i - 1] === b[j - 1]){

        dp[i][j] = dp[i - 1][j - 1];

      } else {

        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // deleção
          dp[i][j - 1],     // inserção
          dp[i - 1][j - 1]  // substituição
        );

      }

    }

  }

  return dp[m][n];

}

// =========================================================
// ENCONTRAR BAIRRO MAIS SIMILAR
// Retorna o melhor match ou null se muito diferente
// =========================================================

export function encontrarBairroSimilar(texto){

  if(!texto || !texto.trim()) return null;

  const normalizado =
    normalizarTexto(texto);

  // =======================================================
  // MATCH EXATO PRIMEIRO
  // =======================================================

  const exato = BAIRROS_CONHECIDOS.find(
    b => normalizarTexto(b) === normalizado
  );

  if(exato) return { bairro: exato, distancia: 0, exato: true };

  // =======================================================
  // LEVENSHTEIN
  // =======================================================

  let melhor = null;
  let menorDistancia = Infinity;

  for(const bairro of BAIRROS_CONHECIDOS){

    const dist =
      levenshtein(
        normalizado,
        normalizarTexto(bairro)
      );

    if(dist < menorDistancia){

      menorDistancia = dist;
      melhor = bairro;

    }

  }

  // =======================================================
  // LIMIAR — aceita se distância <= 3
  // e se a diferença relativa não for muito grande
  // =======================================================

  const limiar = Math.max(
    3,
    Math.floor(normalizado.length * 0.35)
  );

  if(menorDistancia <= limiar){

    return {
      bairro: melhor,
      distancia: menorDistancia,
      exato: false
    };

  }

  return null;

}
