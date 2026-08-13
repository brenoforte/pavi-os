// =========================================================
// FIREBASE CONFIG
// PAVI OS
// =========================================================

// =========================================================
// FIREBASE SDK
// =========================================================

import {
  initializeApp,
  getApps,
  getApp
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

// =========================================================
// FIRESTORE
// =========================================================

import {
  getFirestore
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// AUTH
// =========================================================

import {
  getAuth
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =========================================================
// STORAGE
// =========================================================

import {
  getStorage
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// =========================================================
// CONFIG FIREBASE
// =========================================================

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCn010len1-VwM3JyQClfF4Sih2THcU2-E",
  authDomain: "pavi-os.firebaseapp.com",
  projectId: "pavi-os",
  storageBucket: "pavi-os.firebasestorage.app",
  messagingSenderId: "638450065810",
  appId: "1:638450065810:web:0ad8f15dee4533f2ab614b"
};

// =========================================================
// INIT APP
// EVITA DUPLICAÇÃO
// =========================================================

const app =
  getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApp();

// =========================================================
// DATABASE
// =========================================================

const db =
  getFirestore(app);

// =========================================================
// AUTH
// =========================================================

const auth =
  getAuth(app);

// =========================================================
// STORAGE
// =========================================================

const storage =
  getStorage(app);

// =========================================================
// EXPORTS
// =========================================================

export {

  app,

  db,

  auth,

  storage

};

export default app;