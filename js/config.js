/* ===== Configuración =====
   1) Pega aquí el bloque firebaseConfig que te da Firebase (Configuración del proyecto → Tus apps).
   2) admin: el correo de Google de quien administra (el mismo de firestore.rules).
      Los demás editores se agregan desde la página: botón "Editores" (solo lo ve el admin).
   Si apiKey queda vacío, la página funciona en modo local (guardado solo en el navegador). */
window.BERACA_CONFIG = {
  firebase: {
    apiKey: "AIzaSyCZJphlaRVx-b28OAcAvh7LpLxJMkLEJfc",
    authDomain: "alabanza-beraca.firebaseapp.com",
    projectId: "alabanza-beraca",
    storageBucket: "alabanza-beraca.firebasestorage.app",
    messagingSenderId: "478560729822",
    appId: "1:478560729822:web:a0d8ae78dfc5d7d0c3604f"
  },
  admin: "daniela.a.2006.r@gmail.com"
};
