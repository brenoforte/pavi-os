// =========================================================
// USER UI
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

// =========================================================
// INIT
// =========================================================

const usuario =
  await esperarUsuario();

// =========================================================
// ELEMENTOS
// =========================================================

const userName =
  document.getElementById(
    "userName"
  );

const userRole =
  document.getElementById(
    "userRole"
  );

// =========================================================
// NOME
// =========================================================

if(userName){

  userName.innerText =
    usuario.nome || "Usuário";

}

// =========================================================
// ROLE
// =========================================================

if(userRole){

  userRole.innerText =
    usuario.role === "admin"
      ? "Administrador"
      : "Cliente";

}